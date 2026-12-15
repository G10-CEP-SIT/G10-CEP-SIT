import { NextResponse } from "next/server";
import { resolveModelChain } from "@/lib/gemma";
import { getLlmRateLimiter } from "@/lib/llm-rate-limiter";

export const dynamic = "force-dynamic";

export async function GET() {
  const snapshot = await getLlmRateLimiter().getSnapshot();
  const models = resolveModelChain();
  return NextResponse.json({
    ok: true,
    quota: snapshot,
    models,
    configured: Boolean(process.env.GEMMA_LLM?.trim()),
  });
}
