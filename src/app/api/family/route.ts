import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  createFamilyGroup,
  getFamilyProfile,
  joinFamilyGroup,
  removeFamilyMember,
  updateFamilyBudget,
  upsertFamilyMember,
} from "@/lib/store";

export const dynamic = "force-dynamic";

const allergySchema = z.enum(["dairy", "egg", "wheat", "soy", "peanut"]);

const memberInputSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1).max(40),
  roleLabel: z.object({
    en: z.string().min(1).max(40),
    ja: z.string().min(1).max(40),
  }),
  ageGroup: z.enum(["adult", "kid"]),
  hasPhone: z.boolean().optional(),
  maxPrepMinutes: z.number().int().min(10).max(60).optional(),
  allergies: z.array(allergySchema).default([]),
  likes: z.string().max(200).default(""),
  dislikes: z.string().max(200).default(""),
});

const postSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("create_family"),
    familyName: z.string().min(1).max(60),
    budgetJpy: z.number().int().min(800).max(20000),
    founder: memberInputSchema,
  }),
  z.object({
    action: z.literal("join_family"),
    inviteCode: z.string().min(2).max(24),
    member: memberInputSchema,
  }),
  z.object({
    action: z.literal("upsert_member"),
    familyId: z.string().min(1),
    member: memberInputSchema,
  }),
  z.object({
    action: z.literal("remove_member"),
    familyId: z.string().min(1),
    memberId: z.string().min(1),
  }),
  z.object({
    action: z.literal("update_budget"),
    familyId: z.string().min(1),
    budgetJpy: z.number().int().min(800).max(20000),
  }),
]);

export async function GET(req: NextRequest) {
  const familyId = req.nextUrl.searchParams.get("familyId") ?? undefined;
  const inviteCode = req.nextUrl.searchParams.get("inviteCode") ?? undefined;
  const family = await getFamilyProfile(familyId || inviteCode);
  return NextResponse.json({ ok: true, family });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = postSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, message: "Invalid family request." },
        { status: 400 }
      );
    }

    const payload = parsed.data;

    if (payload.action === "create_family") {
      const res = await createFamilyGroup(payload);
      return NextResponse.json({ ok: true, ...res }, { status: 201 });
    }

    if (payload.action === "join_family") {
      const res = await joinFamilyGroup(payload);
      if (!res) {
        return NextResponse.json(
          {
            ok: false,
            message: "Family invite code not found. Try TANAKA-42 or create a new family.",
          },
          { status: 404 }
        );
      }
      return NextResponse.json({ ok: true, ...res });
    }

    if (payload.action === "upsert_member") {
      const family = await upsertFamilyMember(payload.familyId, payload.member);
      return NextResponse.json({ ok: true, family });
    }

    if (payload.action === "remove_member") {
      const family = await removeFamilyMember(payload.familyId, payload.memberId);
      return NextResponse.json({ ok: true, family });
    }

    const family = await updateFamilyBudget(payload.familyId, payload.budgetJpy);
    return NextResponse.json({ ok: true, family });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        message: err instanceof Error ? err.message : "Family update failed",
      },
      { status: 500 }
    );
  }
}
