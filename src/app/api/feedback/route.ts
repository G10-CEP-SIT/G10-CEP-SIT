import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { addMealFeedback, listMealFeedbacks } from "@/lib/store";

export const dynamic = "force-dynamic";

const tagSchema = z.enum([
  "too_sweet",
  "sweet",
  "just_right",
  "salty",
  "too_salty",
  "mild",
  "kid_loved",
]);

const postSchema = z.object({
  familyId: z.string().min(1),
  memberName: z.string().min(1).max(40),
  kitId: z.string().min(1),
  orderId: z.string().optional(),
  tags: z.array(tagSchema).min(1).max(7),
  cookAgain: z.boolean().default(true),
  note: z.string().max(240).optional().default(""),
});

export async function GET(req: NextRequest) {
  const familyId = req.nextUrl.searchParams.get("familyId") ?? undefined;
  const feedbacks = await listMealFeedbacks(familyId);
  return NextResponse.json({ ok: true, feedbacks });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = postSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, message: "Please select at least one taste tag." },
        { status: 400 }
      );
    }

    const feedback = await addMealFeedback(parsed.data);
    return NextResponse.json({ ok: true, feedback }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        message: err instanceof Error ? err.message : "Could not save feedback",
      },
      { status: 500 }
    );
  }
}
