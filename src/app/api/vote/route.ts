import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createVoteRoom } from "@/lib/store";

const createRoomSchema = z.object({
  title: z.string().max(120).optional(),
  locale: z.enum(["en", "ja"]).default("en"),
  kitIds: z.array(z.string()).default([]),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createRoomSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, message: "Invalid vote room payload." },
        { status: 400 }
      );
    }

    const room = await createVoteRoom(parsed.data);
    return NextResponse.json({ ok: true, room }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        message: err instanceof Error ? err.message : "Could not create room",
      },
      { status: 500 }
    );
  }
}
