"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Send, Sparkles, Vote, AlertTriangle, Leaf } from "lucide-react";
import { getKitById, getKitSupplyMeta, NASU_MEAL_KITS } from "@/data/nasu-catalog";
import { useApp } from "@/components/AppProvider";
import { t, UI_COPY } from "@/lib/i18n";

interface MessageItem {
  id: string;
  role: "user" | "assistant";
  content: string;
  suggestedKitIds?: string[];
}

interface NasuChatBoxProps {
  mode: "onsite" | "planner";
  produceSlug?: string;
  starterPrompts: { en: string; ja: string }[];
}

export function NasuChatBox({
  mode,
  produceSlug,
  starterPrompts,
}: NasuChatBoxProps) {
  const { locale, session } = useApp();
  const router = useRouter();
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [launchingVote, setLaunchingVote] = useState(false);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);
  const [cooldownSec, setCooldownSec] = useState(0);

  useEffect(() => {
    if (cooldownSec <= 0) return;
    const timer = setInterval(() => {
      setCooldownSec((s) => (s <= 1 ? 0 : s - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldownSec]);

  const sendMessage = async (textOverride?: string) => {
    const content = (textOverride ?? input).trim();
    if (!content || loading || cooldownSec > 0) return;

    setNoticeMsg(null);
    const userMsg: MessageItem = {
      id: `u-${Date.now()}`,
      role: "user",
      content,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          locale,
          produceSlug,
          familyId: session?.familyId,
          messages: nextHistory.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.ok) {
        if (res.status === 429) {
          setCooldownSec(Number(data.retryAfterSec ?? 20));
        }
        setNoticeMsg(
          data.message ||
            (locale === "ja"
              ? "一時的に応答できませんでした。下のメニューや投票はそのまま使えます。"
              : "Could not reach the AI chef right now. Recipes and voting remain available.")
        );
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: data.reply,
          suggestedKitIds:
            Array.isArray(data.suggestedKitIds) && data.suggestedKitIds.length > 0
              ? data.suggestedKitIds
              : undefined,
        },
      ]);
    } catch {
      setNoticeMsg(
        locale === "ja"
          ? "通信エラーが発生しました。少し待ってから再度お試しください。"
          : "Network error reaching the AI chef. Please retry shortly."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLaunchVote = async (kitIds: string[]) => {
    setLaunchingVote(true);
    try {
      const ids =
        kitIds.length >= 2
          ? kitIds
          : NASU_MEAL_KITS.slice(0, 4).map((k) => k.id);

      const res = await fetch("/api/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title:
            locale === "ja"
              ? "AI提案・今週の那須ファミリー投票"
              : "AI-Planned Nasu Family Vote",
          locale,
          kitIds: ids,
        }),
      });
      const data = await res.json();
      if (data.ok && data.room?.id) {
        const q = new URLSearchParams({
          kits: (data.room.kitIds ?? ids).join(","),
          t: data.room.title ?? "",
        });
        router.push(`/vote/${data.room.id}?${q.toString()}`);
      }
    } finally {
      setLaunchingVote(false);
    }
  };

  return (
    <div className="furrow-entry flex flex-col">
      <div className="bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-on-surface)] border-b border-[var(--md-sys-color-outline-variant)]/60 px-4 sm:px-5 py-3.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[var(--color-accent)]" />
          <span className="font-medium text-sm">
            {mode === "onsite"
              ? t(UI_COPY.chat.onSiteTitle, locale)
              : t(UI_COPY.chat.plannerTitle, locale)}
          </span>
        </div>
        <span className="text-xs opacity-75">
          {locale === "ja" ? "EN / 日本語対応" : "Nasu Kitchen Chef"}
        </span>
      </div>

      <div className="furrow-notebook p-4 sm:p-5 space-y-4 min-h-[280px] max-h-[520px] overflow-y-auto">
        {messages.length === 0 && (
          <div className="furrow-sheet p-4 space-y-3">
            <p className="text-sm font-medium text-[var(--color-ink)]">
              {mode === "onsite"
                ? locale === "ja"
                  ? "売場で見つけた那須食材の食べ方を何でも聞いてください。"
                  : "Ask how to cook this specialty for busy weeknights or picky kids."
                : locale === "ja"
                ? "家族の好み・アレルギー・予算と本日の余剰食材をもとに、今夜の夕食候補を提案します。"
                : "Generate tonight's dinner options from your family's preferences, allergies, budget, and today's local surplus."}
            </p>
            {mode === "planner" && (
              <button
                type="button"
                disabled={loading || cooldownSec > 0}
                onClick={() =>
                  sendMessage(
                    locale === "ja"
                      ? "登録済みの家族全員の好み・アレルギー・予算と、本日の余剰食材から今夜の献立候補を3〜4品提案して！"
                      : "Generate today's morning dinner suggestions matching our family's preferences, allergies, budget, and today's surplus supply."
                  )
                }
                className="furrow-btn furrow-btn--primary w-full"
              >
                <Sparkles className="w-4 h-4" />
                {locale === "ja"
                  ? "今朝のAI献立を自動生成"
                  : "Generate today's morning menu"}
              </button>
            )}
            <div className="flex flex-wrap gap-2">
              {starterPrompts.map((sp, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => sendMessage(sp[locale])}
                  className="furrow-btn furrow-btn--sm text-left !h-auto py-1.5"
                >
                  {sp[locale]}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${
              msg.role === "user" ? "items-end" : "items-start"
            }`}
          >
            <div
              className={`max-w-[92%] px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                msg.role === "user"
                  ? "rounded-2xl rounded-tr-sm bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)]"
                  : "rounded-2xl rounded-tl-sm furrow-sheet text-[var(--color-ink)]"
              }`}
            >
              {msg.content}
            </div>

            {msg.suggestedKitIds && msg.suggestedKitIds.length > 0 && (
              <div className="mt-2.5 w-full furrow-sheet p-3.5 border border-[var(--color-rule)]">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                  <span className="text-xs font-medium text-[var(--color-muted)]">
                    {t(UI_COPY.chat.suggestedKits, locale)}
                  </span>
                  <button
                    type="button"
                    disabled={launchingVote}
                    onClick={() => handleLaunchVote(msg.suggestedKitIds ?? [])}
                    className="furrow-btn furrow-btn--primary furrow-btn--sm"
                  >
                    <Vote className="w-4 h-4" />
                    {launchingVote
                      ? t(UI_COPY.chat.launching, locale)
                      : t(UI_COPY.chat.launchVote, locale)}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {msg.suggestedKitIds.map((kid) => {
                    const kit = getKitById(kid);
                    if (!kit) return null;
                    const meta = getKitSupplyMeta(kit.id);
                    return (
                      <div
                        key={kit.id}
                        className="flex items-center gap-3 p-2 rounded-[8px] bg-[var(--color-paper)] border border-[var(--color-rule)]"
                      >
                        <img
                          src={kit.image}
                          alt={t(kit.name, locale)}
                          className="w-16 h-12 object-cover rounded-[6px] border border-[var(--color-rule)] shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-[var(--color-ink)] truncate">
                            {t(kit.name, locale)}
                          </div>
                          <div className="furrow-num text-[11px] text-[var(--color-muted)]">
                            ¥{kit.priceJpy.toLocaleString()} · {kit.prepMinutes} min
                          </div>
                          <div className="inline-flex items-center gap-1 text-[11px] text-[var(--color-green)] font-medium">
                            <Leaf className="w-3 h-3" />
                            {meta.wasteSavedG} g {locale === "ja" ? "ロス削減" : "saved"}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="furrow-sheet inline-flex items-center gap-2 px-4 py-2.5 text-sm text-[var(--color-muted)]">
            <span className="w-2 h-2 rounded-full bg-[var(--color-accent)] animate-pulse" />
            {t(UI_COPY.chat.thinking, locale)}
          </div>
        )}

        {noticeMsg && (
          <div className="rounded-[8px] border border-[var(--color-rule)] bg-[var(--color-accent-soft)] p-3.5 text-xs text-[var(--color-ink)] flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <div className="font-medium">
                {locale === "ja" ? "ご案内" : "Notice"}
                {cooldownSec > 0 ? ` (${cooldownSec}s)` : ""}
              </div>
              <p className="mt-0.5 text-[var(--color-ink-2)]">{noticeMsg}</p>
            </div>
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
        className="p-3 sm:p-4 bg-[var(--color-paper-2)] border-t border-[var(--color-rule)] flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={500}
          placeholder={t(UI_COPY.chat.placeholder, locale)}
          disabled={loading || cooldownSec > 0}
          className="flex-1 min-h-[48px] px-3.5 rounded-full border border-[var(--md-sys-color-outline)] bg-[var(--color-sheet)] text-sm text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-rule)] focus:ring-2 focus:ring-[var(--color-focus)]"
        />
        <button
          type="submit"
          disabled={loading || cooldownSec > 0 || !input.trim()}
          className="furrow-btn furrow-btn--primary shrink-0"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">{t(UI_COPY.chat.send, locale)}</span>
        </button>
      </form>
    </div>
  );
}
