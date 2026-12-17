import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { castVote, getVoteRoom } from "@/lib/store";

export const dynamic = "force-dynamic";

const castVoteSchema = z.object({
  kitId: z.string().min(1),
  role: z.string().min(1).max(40),
  kitIds: z.array(z.string()).max(6).optional(),
  title: z.string().max(120).optional(),
});

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ roomId: string }> }
) {
  const { roomId } = await context.params;
  const url = new URL(req.url);
  const rawKits = url.searchParams.get("kits");
  const kitIds = rawKits
    ? rawKits.split(",").map((s) => s.trim()).filter(Boolean)
    : undefined;
  const title = url.searchParams.get("t") ?? undefined;
  const room = await getVoteRoom(roomId, { kitIds, title });
  if (!room) {
    return NextResponse.json(
      { ok: false, message: "Voting room not found." },
      { status: 404 }
    );
  }
  return NextResponse.json({ ok: true, room });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ roomId: string }> }
) {
  const { roomId } = await context.params;
  try {
    const body = await req.json();
    const parsed = castVoteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, message: "Invalid vote input." },
        { status: 400 }
      );
    }

    const room = await castVote({
      roomId,
      kitId: parsed.data.kitId,
      role: parsed.data.role,
      kitIds: parsed.data.kitIds,
      title: parsed.data.title,
    });

    if (!room) {
      return NextResponse.json(
        { ok: false, message: "Voting room or kit not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, room });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        message: err instanceof Error ? err.message : "Vote failed",
      },
      { status: 500 }
    );
  }
}
