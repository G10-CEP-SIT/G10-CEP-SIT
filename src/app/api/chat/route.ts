import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { runGuardedGemmaChat } from "@/lib/gemma";

const chatSchema = z.object({
  mode: z.enum(["onsite", "planner"]).default("planner"),
  locale: z.enum(["en", "ja"]).default("en"),
  produceSlug: z.string().optional(),
  familyId: z.string().optional(),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(1200),
      })
    )
    .min(1)
    .max(20),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = chatSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, code: "INVALID_REQUEST", message: "Invalid chat payload." },
        { status: 400 }
      );
    }

    const result = await runGuardedGemmaChat(parsed.data);

    if (!result.ok) {
      const headers: Record<string, string> = {};
      if (result.retryAfterSec) {
        headers["Retry-After"] = String(result.retryAfterSec);
      }
      return NextResponse.json(result, {
        status: result.status,
        headers,
      });
    }

    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        code: "SERVER_ERROR",
        message: err instanceof Error ? err.message : "Unexpected error",
      },
      { status: 500 }
    );
  }
}
