import {
  buildCompactCatalogContext,
  getProduceBySlug,
  NASU_MEAL_KITS,
  type Locale,
} from "@/data/nasu-catalog";
import {
  estimateTokens,
  getLlmRateLimiter,
  LLM_LIMITS,
  type RateLimitBlockReason,
} from "@/lib/llm-rate-limiter";

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface GemmaChatRequest {
  mode: "onsite" | "planner";
  locale: Locale;
  produceSlug?: string;
  messages: ChatTurn[];
}

export interface GemmaChatSuccess {
  ok: true;
  reply: string;
  suggestedKitIds: string[];
}

export interface GemmaChatError {
  ok: false;
  status: number;
  code: RateLimitBlockReason | "MISSING_API_KEY" | "UPSTREAM_ERROR";
  message: string;
  retryAfterSec?: number;
}

/**
 * Normalizes human-readable model labels from .env (e.g. "Gemma 4 31B", "Gemma-4-31B")
 * into exact Google AI Studio API model IDs.
 */
export function normalizeGemmaModelId(
  raw: string | undefined,
  fallback: string
): string {
  if (!raw || !raw.trim()) return fallback;
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/^models\//, "")
    .replace(/[\s_]+/g, "-");

  if (cleaned === "gemma-4-31b" || cleaned === "gemma4-31b") {
    return "gemma-4-31b-it";
  }
  if (
    cleaned === "gemma-4-26b" ||
    cleaned === "gemma-4-26b-a4b" ||
    cleaned === "gemma4-26b"
  ) {
    return "gemma-4-26b-a4b-it";
  }
  if (cleaned === "gemma-3-27b") return "gemma-3-27b-it";
  if (cleaned === "gemma-3-12b") return "gemma-3-12b-it";
  if (cleaned === "gemma-3-4b") return "gemma-3-4b-it";

  return cleaned;
}

export function resolveModelChain(): { primary: string; secondary: string } {
  // Support both GEMMA_* and GENMA_* env keys seamlessly
  const rawMain = process.env.GEMMA_MODEL ?? process.env.GENMA_MODEL;
  const rawSub = process.env.GEMMA_SUB ?? process.env.GENMA_SUB;

  const primary = normalizeGemmaModelId(rawMain, "gemma-4-31b-it");
  let secondary = normalizeGemmaModelId(rawSub, "gemma-4-26b-a4b-it");

  if (secondary === primary) {
    secondary =
      primary === "gemma-4-31b-it" ? "gemma-4-26b-a4b-it" : "gemma-4-31b-it";
  }

  return { primary, secondary };
}

function buildSystemPreamble(
  mode: "onsite" | "planner",
  locale: Locale,
  produceSlug?: string
): string {
  const langRule =
    locale === "ja"
      ? "Reply strictly in natural, warm, plain Japanese (日本語). Keep responses concise (under 180 Japanese characters + short bullet tips)."
      : "Reply strictly in warm, plain, concise English (under 110 words + short bullet tips). Use clear units (min, g, ¥).";

  const catalog = buildCompactCatalogContext(locale);

  if (mode === "onsite" && produceSlug) {
    const produce = getProduceBySlug(produceSlug);
    const focus = produce
      ? `FOCUS PRODUCE: ${produce.name[locale]} (${produce.unit[locale]}, ¥${produce.priceJpy}). Farmer tip: ${produce.producerStory.headline[locale]}.`
      : "";
    return [
      "You are the Omiya Family Tables in-store cooking helper around SIT Omiya Campus, Higashi-Omiya supermarkets, and Minuma farms.",
      langRule,
      focus,
      "Help shoppers cook this local specialty easily for busy families & kids, and suggest 1-2 matching Omiya ready-to-cook packs from the catalog.",
      "At the very end of your reply, if relevant meal kits match, output one tag with exact kit IDs: [[KITS:id1,id2]]",
      catalog,
    ].join("\n");
  }

  return [
    "You are the Omiya Family Tables at-home AI meal kit planner (SIT Omiya Campus, Minuma Farms & Higashi-Omiya near-expiry stores).",
    langRule,
    "Ask or use the family's preferences (kid ages, picky eaters, allergies, prep time) and recommend 3 to 4 matching meal kits from MEAL_KITS so the family can launch 1-tap Family Voting Mode.",
    "Always respect dairy-free or allergy requests strictly using the allergens listed.",
    "At the very end of your reply, output exact matching kit IDs on a single line: [[KITS:id1,id2,id3]]",
    catalog,
  ].join("\n");
}

function extractSuggestedKits(
  rawText: string,
  mode: "onsite" | "planner"
): {
  cleanText: string;
  kitIds: string[];
} {
  const validIds = new Set(NASU_MEAL_KITS.map((k) => k.id));
  const match = rawText.match(/\[\[KITS:([^\]]+)\]\]/i);
  let kitIds = match
    ? match[1]
        .split(",")
        .map((s) => s.trim())
        .filter((id) => validIds.has(id))
    : [];

  const cleanText = rawText.replace(/\[\[KITS:[^\]]*\]\]/gi, "").trim();

  if (kitIds.length === 0 && mode === "planner") {
    const lower = cleanText.toLowerCase();
    kitIds = NASU_MEAL_KITS.filter(
      (k) =>
        lower.includes(k.id) ||
        lower.includes(k.name.en.toLowerCase()) ||
        cleanText.includes(k.name.ja)
    ).map((k) => k.id);
  }

  return {
    cleanText,
    kitIds: Array.from(new Set(kitIds)),
  };
}

interface RawGeminiResponse {
  candidates?: {
    content?: {
      parts?: { text?: string; thought?: boolean }[];
    };
  }[];
  usageMetadata?: {
    totalTokenCount?: number;
  };
  error?: {
    message?: string;
  };
}

async function invokeGemmaOnce(params: {
  apiKey: string;
  model: string;
  preamble: string;
  history: ChatTurn[];
  estimatedInputTokens: number;
}): Promise<{ text: string; totalTokens: number }> {
  const contents = params.history.map((turn, idx) => ({
    role: turn.role === "assistant" ? ("model" as const) : ("user" as const),
    parts: [
      {
        text:
          idx === 0 && turn.role === "user"
            ? `${params.preamble}\n\nUSER MESSAGE:\n${turn.content}`
            : turn.content,
      },
    ],
  }));

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    params.model
  )}:generateContent?key=${encodeURIComponent(params.apiKey)}`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents,
      generationConfig: {
        temperature: 0.6,
        maxOutputTokens: LLM_LIMITS.MAX_OUTPUT_TOKENS,
        thinkingConfig: { thinkingLevel: "MINIMAL" },
      },
    }),
    signal: AbortSignal.timeout(25_000),
  });

  const data = (await response.json()) as RawGeminiResponse;
  if (!response.ok || data.error) {
    throw new Error(
      `Gemma(${params.model}) HTTP ${response.status}: ${
        data.error?.message ?? "Upstream error"
      }`
    );
  }

  // Never expose internal thought monologue; require visible answer text.
  const parts = data.candidates?.[0]?.content?.parts ?? [];
  const text = parts
    .filter((p) => !p.thought && typeof p.text === "string")
    .map((p) => p.text ?? "")
    .join("")
    .trim();

  if (!text) {
    throw new Error(`Gemma(${params.model}) returned empty content`);
  }

  const totalTokens =
    data.usageMetadata?.totalTokenCount ??
    params.estimatedInputTokens + estimateTokens(text);

  return { text, totalTokens };
}

function buildCatalogFallback(
  req: GemmaChatRequest,
  lastUserText: string
): GemmaChatSuccess {
  const lower = lastUserText.toLowerCase();
  const wantsDairyFree =
    lower.includes("dairy") ||
    lower.includes("milk-free") ||
    lower.includes("乳") ||
    lower.includes("アレルギー");
  const wantsQuick =
    lower.includes("15") ||
    lower.includes("quick") ||
    lower.includes("fast") ||
    lower.includes("時短") ||
    lower.includes("早");

  if (req.mode === "onsite" && req.produceSlug) {
    const prod = getProduceBySlug(req.produceSlug);
    if (prod) {
      const topRec = prod.quickRecipes[0];
      return {
        ok: true,
        reply:
          req.locale === "ja"
            ? `${prod.name.ja}は「${prod.producerStory.headline.ja}」のが特長です。\n\nおすすめ時短メニュー：${topRec.title.ja}（${topRec.minutes}分）\n・コツ：${topRec.kidTip.ja}\n\nご自宅で楽しめる連携パックも下から選べます。`
            : `${prod.name.en}: ${prod.producerStory.headline.en}.\n\nQuick family tip — ${topRec.title.en} (${topRec.minutes} min):\n• ${topRec.kidTip.en}\n\nYou can also order matching Omiya ready-to-cook packs below.`,
        suggestedKitIds: prod.relatedKitIds,
      };
    }
  }

  let matched = wantsDairyFree
    ? NASU_MEAL_KITS.filter((k) => k.tags.includes("dairy-free"))
    : [...NASU_MEAL_KITS];

  if (wantsQuick) {
    const fast = matched.filter((k) => k.prepMinutes <= 20);
    if (fast.length >= 2) matched = fast;
  }

  const chosen = matched.slice(0, 4);
  const bullets = chosen
    .map((k) =>
      req.locale === "ja"
        ? `・${k.name.ja}（${k.prepMinutes}分・¥${k.priceJpy.toLocaleString()}）`
        : `• ${k.name.en} (${k.prepMinutes} min · ¥${k.priceJpy.toLocaleString()})`
    )
    .join("\n");

  return {
    ok: true,
    reply:
      req.locale === "ja"
        ? `ご希望に合う大宮パックを${chosen.length}品選びました：\n${bullets}\n\n下の「家族投票モードを開始」を押すと、LINE共有やQRですぐ投票できます！`
        : `Here are ${chosen.length} family-friendly Omiya ready-to-cook packs matching your request:\n${bullets}\n\nTap "Launch family voting mode" below to let kids & family vote in 1 tap!`,
    suggestedKitIds: chosen.map((k) => k.id),
  };
}

export async function runGuardedGemmaChat(
  req: GemmaChatRequest
): Promise<GemmaChatSuccess | GemmaChatError> {
  const limiter = getLlmRateLimiter();
  const apiKey = process.env.GEMMA_LLM?.trim();

  if (!apiKey) {
    return {
      ok: false,
      status: 503,
      code: "MISSING_API_KEY",
      message:
        req.locale === "ja"
          ? "現在チャット設定を確認中です。下のキット一覧はそのまま使えます。"
          : "Chat assistant is temporarily unavailable. Meal kits and voting remain available.",
    };
  }

  const trimmedHistory: ChatTurn[] = req.messages
    .slice(-LLM_LIMITS.MAX_HISTORY_MESSAGES)
    .map((m) => ({
      role: m.role,
      content: m.content.slice(0, LLM_LIMITS.MAX_USER_MESSAGE_CHARS).trim(),
    }))
    .filter((m) => m.content.length > 0);

  while (trimmedHistory.length > 0 && trimmedHistory[0].role !== "user") {
    trimmedHistory.shift();
  }

  if (trimmedHistory.length === 0) {
    trimmedHistory.push({
      role: "user",
      content:
        req.locale === "ja"
          ? "家族におすすめの大宮ミールキットを教えてください。"
          : "Please recommend family-friendly Omiya ready-to-cook packs.",
    });
  }

  const preamble = buildSystemPreamble(req.mode, req.locale, req.produceSlug);
  const estimatedInputTokens = estimateTokens(
    preamble + "\n" + trimmedHistory.map((m) => m.content).join("\n")
  );

  const { primary, secondary } = resolveModelChain();

  // Try GEMMA_MODEL first, then GEMMA_SUB; each attempt passes the strict RPM/TPM/RPD gate.
  for (const model of [primary, secondary]) {
    const gate = await limiter.checkAndReserve(
      estimatedInputTokens,
      LLM_LIMITS.MAX_OUTPUT_TOKENS
    );

    if (!gate.allowed || !gate.reservation) {
      return {
        ok: false,
        status: 429,
        code: gate.reason ?? "RPM_EXCEEDED",
        message:
          req.locale === "ja"
            ? `ただいまアクセスが集中しています（${gate.retryAfterSec ?? 30}秒後に再開できます）。`
            : `Our kitchen chef is busy right now. Please try again in ${gate.retryAfterSec ?? 30}s.`,
        retryAfterSec: gate.retryAfterSec,
      };
    }

    try {
      const result = await invokeGemmaOnce({
        apiKey,
        model,
        preamble,
        history: trimmedHistory,
        estimatedInputTokens,
      });
      await limiter.reconcile(gate.reservation, result.totalTokens);
      const { cleanText, kitIds } = extractSuggestedKits(result.text, req.mode);
      return { ok: true, reply: cleanText, suggestedKitIds: kitIds };
    } catch {
      await limiter.reconcile(gate.reservation, estimatedInputTokens);
    }
  }

  // If both Gemma models return transient upstream errors (e.g. 503 high demand),
  // seamlessly fall back to deterministic Nasu catalog matching so live demos never stall.
  const lastUserText = trimmedHistory[trimmedHistory.length - 1]?.content ?? "";
  return buildCatalogFallback(req, lastUserText);
}
