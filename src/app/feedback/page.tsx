"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, MessageSquareHeart, Sparkles, ThumbsDown, ThumbsUp } from "lucide-react";
import {
  DEFAULT_FAMILY_PROFILE,
  getKitById,
  NASU_MEAL_KITS,
  TASTE_FEEDBACK_OPTIONS,
  type FamilyProfile,
  type MealFeedback,
  type TasteFeedbackTag,
} from "@/data/nasu-catalog";
import { useApp } from "@/components/AppProvider";
import { t } from "@/lib/i18n";

function FeedbackInner() {
  const searchParams = useSearchParams();
  const { locale, session } = useApp();

  const [family, setFamily] = useState<FamilyProfile>(DEFAULT_FAMILY_PROFILE);
  const [kitId, setKitId] = useState<string>(
    () =>
      searchParams.get("kit") ||
      searchParams.get("kits")?.split(",")[0]?.trim() ||
      NASU_MEAL_KITS[0].id
  );
  const orderId = searchParams.get("order") ?? undefined;

  const [memberName, setMemberName] = useState<string>("Mom");
  const [tags, setTags] = useState<TasteFeedbackTag[]>(["just_right"]);
  const [cookAgain, setCookAgain] = useState<boolean>(true);
  const [note, setNote] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);
  const [history, setHistory] = useState<MealFeedback[]>([]);

  const loadData = useCallback(async () => {
    const famQuery = session?.familyId
      ? `?familyId=${encodeURIComponent(session.familyId)}`
      : "";
    const [famRes, fbRes] = await Promise.all([
      fetch(`/api/family${famQuery}`, { cache: "no-store" }),
      fetch(`/api/feedback${famQuery}`, { cache: "no-store" }),
    ]);
    const famJson = await famRes.json();
    if (famJson.ok && famJson.family) {
      setFamily(famJson.family);
      if (session?.memberName) {
        setMemberName(session.memberName);
      } else if (famJson.family.members?.[0]?.name) {
        setMemberName(famJson.family.members[0].name);
      }
    }
    const fbJson = await fbRes.json();
    if (fbJson.ok && Array.isArray(fbJson.feedbacks)) {
      setHistory(fbJson.feedbacks);
    }
  }, [session?.familyId, session?.memberName]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const toggleTag = (id: TasteFeedbackTag) => {
    setTags((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((x) => x !== id)
          : prev
        : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSavedBanner(false);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          familyId: family.id,
          memberName,
          kitId,
          orderId,
          tags,
          cookAgain,
          note,
        }),
      });
      const data = await res.json();
      if (data.ok && data.feedback) {
        setHistory((prev) => [data.feedback, ...prev]);
        setNote("");
        setSavedBanner(true);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const selectedKit = getKitById(kitId) ?? NASU_MEAL_KITS[0];

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:py-10 space-y-6">
      <div className="furrow-sheet p-5 sm:p-6 space-y-2">
        <span className="furrow-chip furrow-chip--accent">
          <MessageSquareHeart className="w-3.5 h-3.5" />
          {locale === "ja" ? "食後の家族フィードバック" : "Post-meal family feedback"}
        </span>
        <h1 className="text-2xl sm:text-3xl">
          {locale === "ja"
            ? "今夜の夕食の味はいかがでしたか？"
            : "How did tonight's dinner taste?"}
        </h1>
        <p className="text-xs sm:text-sm text-[var(--color-muted)]">
          {locale === "ja"
            ? "「甘め」「しょっぱすぎた」「子どもが完食」などの感想が、明日の朝のAI献立提案に反映されます。"
            : "Your family's taste notes (sweet, salty, mild, kid-approved) teach tomorrow morning's AI menu suggestions."}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="furrow-entry">
        <div className="bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-on-surface)] border-b border-[var(--md-sys-color-outline-variant)]/60 px-5 py-3.5 flex items-center justify-between">
          <span className="text-sm font-medium">{t(selectedKit.name, locale)}</span>
          <span className="furrow-num text-xs">{selectedKit.code}</span>
        </div>

        <div className="furrow-notebook p-5 space-y-5">
          {/* Dish Selector */}
          <div className="furrow-field">
            <label htmlFor="fb-kit">
              {locale === "ja" ? "食べたミールキット" : "Meal kit eaten"}
            </label>
            <select
              id="fb-kit"
              value={kitId}
              onChange={(e) => setKitId(e.target.value)}
            >
              {NASU_MEAL_KITS.map((k) => (
                <option key={k.id} value={k.id}>
                  {t(k.name, locale)}
                </option>
              ))}
            </select>
          </div>

          {/* Family Member Chips */}
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-[var(--color-muted)]">
              {locale === "ja" ? "回答する家族" : "Who is rating?"}
            </div>
            <div className="flex flex-wrap gap-2">
              {family.members.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMemberName(m.name)}
                  className={`furrow-btn furrow-btn--sm ${
                    memberName === m.name ? "furrow-btn--ink" : ""
                  }`}
                >
                  {t(m.roleLabel, locale)}
                </button>
              ))}
            </div>
          </div>

          {/* Taste Tags (Sweet, Salty, Just Right, Mild...) */}
          <div className="space-y-2">
            <div className="text-xs font-medium text-[var(--color-muted)]">
              {locale === "ja"
                ? "味のバランス（複数選択可）"
                : "Taste balance (tap all that apply)"}
            </div>
            <div className="flex flex-wrap gap-2">
              {TASTE_FEEDBACK_OPTIONS.map((opt) => {
                const active = tags.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => toggleTag(opt.id)}
                    className={`furrow-btn furrow-btn--sm ${
                      active ? "furrow-btn--primary" : ""
                    }`}
                  >
                    {t(opt.label, locale)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Cook Again? */}
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-[var(--color-muted)]">
              {locale === "ja" ? "また作りたいですか？" : "Order & cook again?"}
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setCookAgain(true)}
                className={`furrow-btn furrow-btn--sm ${
                  cookAgain ? "furrow-btn--primary" : ""
                }`}
              >
                <ThumbsUp className="w-4 h-4" />
                {locale === "ja" ? "また食べたい" : "Yes, again"}
              </button>
              <button
                type="button"
                onClick={() => setCookAgain(false)}
                className={`furrow-btn furrow-btn--sm ${
                  !cookAgain ? "furrow-btn--ink" : ""
                }`}
              >
                <ThumbsDown className="w-4 h-4" />
                {locale === "ja" ? "次回は別メニュー" : "Try something else"}
              </button>
            </div>
          </div>

          <div className="furrow-field">
            <label htmlFor="fb-note">
              {locale === "ja" ? "ひとことメモ（任意）" : "Quick note (optional)"}
            </label>
            <input
              id="fb-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={
                locale === "ja"
                  ? "例：ねぎが甘くて子どもがおかわりした！"
                  : "e.g. Leeks were super sweet, kids asked for seconds!"
              }
            />
          </div>

          {savedBanner && (
            <div className="p-3 rounded-[8px] bg-[var(--color-green-soft)] border border-[var(--color-green)] text-xs font-medium flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5">
                <Check className="w-4 h-4 text-[var(--color-green)]" />
                {locale === "ja"
                  ? "記録しました！明日のAI提案に反映されます。"
                  : "Saved! Tomorrow morning's AI menu will learn from this."}
              </span>
              <Link href="/planner" className="underline shrink-0">
                {locale === "ja" ? "AI献立を試す →" : "Test AI →"}
              </Link>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="furrow-btn furrow-btn--primary w-full"
          >
            <Sparkles className="w-4 h-4" />
            {submitting
              ? locale === "ja"
                ? "送信中..."
                : "Saving..."
              : locale === "ja"
              ? "味のフィードバックを保存"
              : "Save family taste feedback"}
          </button>
        </div>
      </form>

      {/* Recent Family Feedback History */}
      {history.length > 0 && (
        <section className="furrow-sheet p-5 space-y-3">
          <h2 className="text-lg">
            {locale === "ja" ? "家族の味ログ" : "Recent family taste log"}
          </h2>
          <div className="furrow-ruled">
            {history.map((fb) => {
              const kit = getKitById(fb.kitId);
              return (
                <div key={fb.id} className="py-3 space-y-1.5 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium">
                      {fb.memberName} · {kit ? t(kit.name, locale) : fb.kitId}
                    </span>
                    <span className="furrow-chip !py-0.5 text-[11px]">
                      {fb.cookAgain
                        ? locale === "ja"
                          ? "リピート希望"
                          : "Cook again"
                        : locale === "ja"
                        ? "変更希望"
                        : "Switch next time"}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {fb.tags.map((tid) => {
                      const opt = TASTE_FEEDBACK_OPTIONS.find((o) => o.id === tid);
                      return (
                        <span
                          key={tid}
                          className="furrow-chip furrow-chip--green !py-0.5 text-[11px]"
                        >
                          {opt ? t(opt.label, locale) : tid}
                        </span>
                      );
                    })}
                  </div>
                  {fb.note && (
                    <p className="text-xs text-[var(--color-muted)]">{fb.note}</p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

export default function FeedbackPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl px-4 py-12 text-center text-sm text-[var(--color-muted)]">
          Loading feedback...
        </div>
      }
    >
      <FeedbackInner />
    </Suspense>
  );
}
