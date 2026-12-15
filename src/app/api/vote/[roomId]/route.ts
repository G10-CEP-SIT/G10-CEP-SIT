import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { castVote, getVoteRoom } from "@/lib/store";

export const dynamic = "force-dynamic";

const castVoteSchema = z.object({
  kitId: z.string().min(1),
  role: z.string().min(1).max(24),
});

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ roomId: string }> }
) {
  const { roomId } = await context.params;
  const room = await getVoteRoom(roomId);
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
