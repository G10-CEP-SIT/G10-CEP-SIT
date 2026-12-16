"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Vote } from "lucide-react";
import { NASU_MEAL_KITS } from "@/data/nasu-catalog";
import { useApp } from "@/components/AppProvider";
import { t } from "@/lib/i18n";
import { NasuChatBox } from "@/components/NasuChatBox";

export default function PlannerPage() {
  const { locale } = useApp();
  const router = useRouter();
  const [selectedIds, setSelectedIds] = useState<string[]>([
    "leek-milk-gratin",
    "asparagus-pork-rolls",
    "tomato-shiitake-curry",
    "leek-teriyaki-bowl",
  ]);
  const [roomTitle, setRoomTitle] = useState("");
  const [creating, setCreating] = useState(false);

  const starterPrompts = [
    {
      en: "Family of 4 (kids ages 5 & 8, picky about veggies). Recommend 4 Omiya packs under 20 min!",
      ja: "4人家族（5歳と8歳、野菜が少し苦手）。20分以内で作れる大宮パックを4つ提案して！",
    },
    {
      en: "We need dairy-free, mild kid-friendly Omiya dinners for this week.",
      ja: "乳製品アレルギー対応で、子ども向けのまろやかな大宮ミールキットを選んでください。",
    },
    {
      en: "Match near-expiry Seiyu Higashi-Omiya dairy & Minuma veggies for tonight's dinner!",
      ja: "西友東大宮店の期限間近ミルクと見沼の野菜で、今夜のおすすめメニューを組んでください。",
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
              ? "今週の大宮ファミリー献立投票"
              : "This Week's Omiya Family Vote"),
          locale,
          kitIds: selectedIds,
        }),
      });
      const data = await res.json();
      if (data.ok && data.room?.id) {
        router.push(`/vote/${data.room.id}`);
      }
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-10 space-y-10">
      <div className="furrow-sheet p-6 sm:p-8">
        <span className="furrow-chip furrow-chip--accent">
          {locale === "ja"
            ? "Step 03 · AI献立相談＆家族投票モード"
            : "Step 03 · Morning AI meal kit planner"}
        </span>
        <h1 className="text-3xl sm:text-4xl mt-3">
          {locale === "ja"
            ? "AIと大宮パックを選んで、家族投票へ"
            : "Plan your Omiya family pack with AI, then vote together"}
        </h1>
        <p className="text-sm text-[var(--color-muted)] mt-2 max-w-2xl">
          {locale === "ja"
            ? "Gemma AIが家族の好みに合わせて見沼野菜・東大宮提携店の余剰食材パックを厳選します。ボタン1タップでLINE共有やQR対応の「家族投票モード」が起動します。"
            : "Chat with our guarded Gemma chef to match Minuma produce and Higashi-Omiya store surplus to your family's tastes—then launch 1-tap Family Voting Mode."}
        </p>
      </div>

      {/* Main Dual-Column Layout: AI Chat + Manual Ballot Builder */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7">
          <NasuChatBox mode="planner" starterPrompts={starterPrompts} />
        </div>

        {/* Instant Manual Family Mode Launcher (great backup & fast stage control) */}
        <div className="lg:col-span-5 furrow-entry">
          <div className="bg-[var(--color-ink)] text-[var(--color-paper-2)] px-5 py-3 flex items-center justify-between">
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
                    ? "例：金曜日の大宮ディナー投票"
                    : "e.g. Friday Omiya Family Dinner"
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
                      className={`w-6 h-6 rounded-[5px] border border-[var(--color-ink)] flex items-center justify-center shrink-0 ${
                        active
                          ? "bg-[var(--color-accent)] text-[var(--color-ink)]"
                          : "bg-[var(--color-sheet)]"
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
