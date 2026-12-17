"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Leaf, ShieldCheck, Users, Vote } from "lucide-react";
import {
  ALLERGY_OPTIONS,
  DEFAULT_FAMILY_PROFILE,
  DEFAULT_SUPPLY_ITEMS,
  NASU_MEAL_KITS,
  type AllergyId,
  type FamilyProfile,
} from "@/data/nasu-catalog";
import { useApp } from "@/components/AppProvider";
import { t } from "@/lib/i18n";
import { NasuChatBox } from "@/components/NasuChatBox";

export default function PlannerPage() {
  const { locale, session } = useApp();
  const router = useRouter();
  const [family, setFamily] = useState<FamilyProfile>(DEFAULT_FAMILY_PROFILE);
  const [selectedIds, setSelectedIds] = useState<string[]>([
    "leek-milk-gratin",
    "asparagus-pork-rolls",
    "tomato-shiitake-curry",
    "leek-teriyaki-bowl",
  ]);
  const [roomTitle, setRoomTitle] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    const query = session?.familyId
      ? `?familyId=${encodeURIComponent(session.familyId)}`
      : "";
    fetch(`/api/family${query}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d.ok && d.family) setFamily(d.family);
      })
      .catch(() => {});
  }, [session?.familyId]);

  const familyAllergies = useMemo(() => {
    const set = new Set<AllergyId>();
    family.members.forEach((m) => m.allergies.forEach((a) => set.add(a)));
    return Array.from(set);
  }, [family]);

  const starterPrompts = [
    {
      en: "Keep it under 15 min tonight for busy parents and kids.",
      ja: "今夜は忙しいので15分以内で作れる子ども向けメニューにして！",
    },
    {
      en: "Prioritize the biggest food-waste rescue from today's surplus.",
      ja: "本日の余剰食材を一番多く救えるメニューを優先して！",
    },
    {
      en: "Suggest a fun weekend meal we can cook together with the kids.",
      ja: "子どもと一緒に楽しく作れる週末向けメニューを提案して。",
    },
  ];

  const toggleKit = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const launchCustomVote = async () => {
    if (selectedIds.length < 2) return;
    setCreating(true);
    try {
      const res = await fetch("/api/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title:
            roomTitle.trim() ||
            (locale === "ja"
              ? `${family.familyName}・今夜の夕食投票`
              : `${family.familyName} · Tonight's Dinner Vote`),
          locale,
          kitIds: selectedIds,
        }),
      });
      const data = await res.json();
      if (data.ok && data.room?.id) {
        const q = new URLSearchParams({
          kits: (data.room.kitIds ?? selectedIds).join(","),
          t: data.room.title ?? "",
        });
        router.push(`/vote/${data.room.id}?${q.toString()}`);
      }
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-10 space-y-6">
      {/* Morning AI Brief Banner */}
      <div className="furrow-sheet p-5 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="furrow-chip furrow-chip--accent">
            {locale === "ja"
              ? "Step 3 · 毎朝のAI献立提案"
              : "Step 3 · Morning AI dinner brief"}
          </span>
          <Link href="/family" className="text-xs font-medium underline">
            {locale === "ja" ? "家族条件を変更 →" : "Edit family & budget →"}
          </Link>
        </div>

        <h1 className="text-2xl sm:text-4xl">
          {locale === "ja"
            ? "家族の好み × 余剰食材から、今夜の候補を提案"
            : "Morning AI dinner options matched to your family & surplus"}
        </h1>

        <div className="flex flex-wrap gap-2 pt-1">
          <span className="furrow-chip">
            <Users className="w-3.5 h-3.5" />
            {family.familyName} ({family.members.length}) ·{" "}
            <span className="furrow-num">¥{family.budgetJpy.toLocaleString()}</span>
          </span>

          <span className="furrow-chip furrow-chip--green">
            <Leaf className="w-3.5 h-3.5" />
            {DEFAULT_SUPPLY_ITEMS.length}{" "}
            {locale === "ja" ? "品の余剰・在庫連携中" : "live surplus items"}
          </span>

          <span className="furrow-chip furrow-chip--green">
            <ShieldCheck className="w-3.5 h-3.5" />
            {familyAllergies.length === 0
              ? locale === "ja"
                ? "アレルギー配慮：なし"
                : "Allergies: None"
              : `${locale === "ja" ? "除外アレルゲン：" : "Excluding: "}${familyAllergies
                  .map((a) => {
                    const opt = ALLERGY_OPTIONS.find((o) => o.id === a);
                    return opt ? t(opt.label, locale) : a;
                  })
                  .join(", ")}`}
          </span>
        </div>
      </div>

      {/* Main Dual-Column Layout: AI Chat + Manual Ballot Builder */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7">
          <NasuChatBox mode="planner" starterPrompts={starterPrompts} />
        </div>

        <div className="lg:col-span-5 furrow-entry">
          <div className="bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-on-surface)] border-b border-[var(--md-sys-color-outline-variant)]/60 px-5 py-3.5 flex items-center justify-between">
            <span className="text-sm font-medium">
              {locale === "ja" ? "投票候補を手動カスタム" : "Quick family vote builder"}
            </span>
            <span className="furrow-num text-xs">
              {selectedIds.length} {locale === "ja" ? "品選択中" : "selected"}
            </span>
          </div>

          <div className="p-5 bg-[var(--color-sheet)] space-y-4">
            <div className="furrow-field">
              <label htmlFor="vote-title">
                {locale === "ja" ? "投票ルーム名（任意）" : "Voting room title (optional)"}
              </label>
              <input
                id="vote-title"
                type="text"
                value={roomTitle}
                onChange={(e) => setRoomTitle(e.target.value)}
                placeholder={
                  locale === "ja"
                    ? "例：今夜の夕食ファミリー投票"
                    : "e.g. Tonight's Family Dinner Vote"
                }
              />
            </div>

            <div className="furrow-ruled max-h-[340px] overflow-y-auto">
              {NASU_MEAL_KITS.map((kit) => {
                const active = selectedIds.includes(kit.id);
                return (
                  <button
                    key={kit.id}
                    type="button"
                    onClick={() => toggleKit(kit.id)}
                    className={`w-full text-left py-3 px-2 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                      active ? "bg-[var(--color-accent-soft)]/60" : "hover:bg-[var(--color-paper)]"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[var(--color-ink)] truncate">
                        {t(kit.name, locale)}
                      </div>
                      <div className="furrow-num text-xs text-[var(--color-muted)]">
                        ¥{kit.priceJpy.toLocaleString()} · {kit.prepMinutes} min
                      </div>
                    </div>
                    <span
                      className={`w-6 h-6 rounded-md border flex items-center justify-center shrink-0 ${
                        active
                          ? "bg-[var(--md-sys-color-primary)] border-[var(--md-sys-color-primary)] text-white"
                          : "border-[var(--md-sys-color-outline)] bg-[var(--color-sheet)]"
                      }`}
                    >
                      {active && <Check className="w-4 h-4" />}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={selectedIds.length < 2 || creating}
              onClick={launchCustomVote}
              className="furrow-btn furrow-btn--primary w-full"
            >
              <Vote className="w-4 h-4" />
              {creating
                ? locale === "ja"
                  ? "作成中..."
                  : "Creating room..."
                : locale === "ja"
                ? `選択した${selectedIds.length}品で家族投票を開始`
                : `Launch family voting (${selectedIds.length} dishes)`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
