"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Sparkles, Users } from "lucide-react";
import {
  ALLERGY_OPTIONS,
  DISLIKE_OPTIONS,
  PREP_TIME_OPTIONS,
  TASTE_PREFERENCE_OPTIONS,
  type AllergyId,
} from "@/data/nasu-catalog";
import { useApp } from "@/components/AppProvider";
import { t } from "@/lib/i18n";

const ROLE_PRESETS = [
  { id: "Mom", ageGroup: "adult" as const, en: "Mom", ja: "ママ" },
  { id: "Dad", ageGroup: "adult" as const, en: "Dad", ja: "パパ" },
  { id: "Kid", ageGroup: "kid" as const, en: "Kid", ja: "子ども" },
  { id: "Grandparent", ageGroup: "adult" as const, en: "Grandparent", ja: "祖父母" },
];

function LoginWizardInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale, setSession } = useApp();

  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [mode, setMode] = useState<"join" | "create">("join");

  // Step 0: Identity & Family Group
  const [name, setName] = useState("");
  const [roleIdx, setRoleIdx] = useState(0);
  const [inviteCode, setInviteCode] = useState("TANAKA-42");
  const [familyName, setFamilyName] = useState("");

  // Step 1: Tastes
  const [selectedTastes, setSelectedTastes] = useState<string[]>([
    "Creamy & Gratin",
    "Warm Soup & Chowder",
  ]);

  // Step 2: Allergies & Dislikes
  const [allergies, setAllergies] = useState<AllergyId[]>([]);
  const [dislikes, setDislikes] = useState<string[]>([]);
  const [customDislike, setCustomDislike] = useState("");

  // Step 3: Prep Time & Family Budget
  const [maxPrepMinutes, setMaxPrepMinutes] = useState<number>(20);
  const [budgetJpy, setBudgetJpy] = useState<number>(2400);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const codeParam = searchParams.get("code");
    if (codeParam) {
      setMode("join");
      setInviteCode(codeParam.toUpperCase());
    }
  }, [searchParams]);

  const toggleItem = <T,>(list: T[], val: T, setter: (next: T[]) => void) => {
    setter(list.includes(val) ? list.filter((x) => x !== val) : [...list, val]);
  };

  const handleFinish = async () => {
    setSubmitting(true);
    setError(null);

    const rolePreset = ROLE_PRESETS[roleIdx] ?? ROLE_PRESETS[0];
    const cleanName = name.trim() || rolePreset[locale];
    const likesText = selectedTastes.join(", ");
    const dislikesList = [...dislikes];
    if (customDislike.trim()) dislikesList.push(customDislike.trim());

    const memberPayload = {
      name: cleanName,
      roleLabel: {
        en: cleanName === rolePreset.en ? rolePreset.en : `${cleanName} (${rolePreset.en})`,
        ja: cleanName === rolePreset.ja ? rolePreset.ja : `${cleanName}（${rolePreset.ja}）`,
      },
      ageGroup: rolePreset.ageGroup,
      hasPhone: true,
      maxPrepMinutes,
      allergies,
      likes: likesText,
      dislikes: dislikesList.join(", "),
    };

    try {
      const res = await fetch("/api/family", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "create"
            ? {
                action: "create_family",
                familyName: familyName.trim() || `${cleanName}'s Family`,
                budgetJpy,
                founder: memberPayload,
              }
            : {
                action: "join_family",
                inviteCode: inviteCode.trim() || "TANAKA-42",
                member: memberPayload,
              }
        ),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.message || "Could not sign in.");
        setStep(0);
        return;
      }

      setSession({
        familyId: data.family.id,
        memberId: data.memberId,
        memberName: cleanName,
      });
      router.push("/");
    } catch {
      setError(
        locale === "ja"
          ? "通信エラーが発生しました。"
          : "Network error saving your profile."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const quickDemoLogin = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/family?inviteCode=TANAKA-42");
      const data = await res.json();
      if (data.ok && data.family) {
        const first = data.family.members[0];
        setSession({
          familyId: data.family.id,
          memberId: first?.id ?? "mem-mom",
          memberName: first?.name ?? "Mom",
        });
        router.push("/");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-6 sm:py-10 space-y-5">
      {/* Progress Header */}
      <div className="furrow-sheet p-5 space-y-3">
        <div className="flex items-center justify-between">
          <span
            className={`furrow-chip ${
              step === 0
                ? "furrow-chip--accent"
                : "!bg-[#141210] !text-white"
            }`}
          >
            {step === 0
              ? locale === "ja"
                ? "ログイン · 家族参加"
                : "Sign in · Family group"
              : locale === "ja"
              ? `好み設定 ${step} / 3`
              : `Preference quiz ${step} / 3`}
          </span>
          <span className="furrow-num text-xs text-[var(--color-muted)]">
            {step}/3
          </span>
        </div>

        <div className="h-2 rounded-full bg-[var(--color-paper-3)] overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              step === 0 ? "bg-[var(--color-accent)]" : "bg-[#141210]"
            }`}
            style={{ width: `${Math.max(15, (step / 3) * 100)}%` }}
          />
        </div>
      </div>

      {/* Step 0: Name + Create or Join Family Group */}
      {step === 0 && (
        <div className="furrow-entry">
          <div className="bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-on-surface)] border-b border-[var(--md-sys-color-outline-variant)]/60 px-5 py-3 flex items-center justify-between">
            <span className="text-sm font-medium flex items-center gap-2">
              <Users className="w-4 h-4 text-[var(--color-accent)]" />
              {locale === "ja" ? "家族グループに入る" : "Join or create a family"}
            </span>
          </div>

          <div className="p-5 bg-[var(--color-sheet)] space-y-4">
            <div className="furrow-field">
              <label htmlFor="member-name">
                {locale === "ja" ? "あなたのお名前（ニックネーム）" : "Your name"}
              </label>
              <input
                id="member-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={locale === "ja" ? "例：ゆき / ママ" : "e.g. Yuki"}
              />
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-medium text-[var(--color-muted)]">
                {locale === "ja" ? "家族での役割" : "Role in family"}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {ROLE_PRESETS.map((r, idx) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRoleIdx(idx)}
                    className={`furrow-btn furrow-btn--sm ${
                      roleIdx === idx ? "furrow-btn--primary" : ""
                    }`}
                  >
                    {locale === "ja" ? r.ja : r.en}
                  </button>
                ))}
              </div>
            </div>

            {/* Join vs Create Toggle */}
            <div className="pt-2 border-t border-[var(--color-rule)] space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setMode("join")}
                  className={`furrow-btn furrow-btn--sm ${
                    mode === "join" ? "furrow-btn--ink" : ""
                  }`}
                >
                  {locale === "ja" ? "招待コードで参加" : "Join with code"}
                </button>
                <button
                  type="button"
                  onClick={() => setMode("create")}
                  className={`furrow-btn furrow-btn--sm ${
                    mode === "create" ? "furrow-btn--ink" : ""
                  }`}
                >
                  {locale === "ja" ? "新しい家族を作る" : "Create new family"}
                </button>
              </div>

              {mode === "join" ? (
                <div className="furrow-field">
                  <label htmlFor="invite-code">
                    {locale === "ja" ? "家族招待コード" : "Family invite code"}
                  </label>
                  <input
                    id="invite-code"
                    className="furrow-num uppercase"
                    value={inviteCode}
                    onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                    placeholder="TANAKA-42"
                  />
                </div>
              ) : (
                <div className="furrow-field">
                  <label htmlFor="family-name">
                    {locale === "ja" ? "家族グループ名" : "Family group name"}
                  </label>
                  <input
                    id="family-name"
                    value={familyName}
                    onChange={(e) => setFamilyName(e.target.value)}
                    placeholder={
                      locale === "ja" ? "例：佐藤ファミリー" : "e.g. Sato Family"
                    }
                  />
                </div>
              )}
            </div>

            {error && (
              <p className="text-xs font-medium text-[var(--color-error)]">{error}</p>
            )}

            <button
              type="button"
              onClick={() => setStep(1)}
              className="furrow-btn furrow-btn--primary w-full"
            >
              {locale === "ja" ? "好みの質問へ（3問）" : "Next: 3 preference questions"}
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              disabled={submitting}
              onClick={quickDemoLogin}
              className="furrow-btn furrow-btn--sm w-full"
            >
              {locale === "ja"
                ? "デモ家族（TANAKA-42）ですぐ試す"
                : "Instant demo: sign in as Tanaka Family (TANAKA-42)"}
            </button>
          </div>
        </div>
      )}

      {/* Step 1: Taste Preferences */}
      {step === 1 && (
        <div className="furrow-entry">
          <div className="bg-[var(--md-sys-color-surface-container-high)] text-[#141210] border-b border-[var(--md-sys-color-outline-variant)]/60 px-5 py-3">
            <h1 className="!text-[#141210] text-base font-semibold">
              {locale === "ja"
                ? "Q1. 好きな味や夕食のスタイルは？"
                : "Q1. What dinner styles do you enjoy?"}
            </h1>
          </div>
          <div className="furrow-notebook p-5 space-y-4">
            <p className="text-xs text-[var(--color-muted)]">
              {locale === "ja"
                ? "あてはまるものをすべてタップしてください。"
                : "Tap all that sound good for weeknights."}
            </p>
            <div className="grid grid-cols-1 gap-2.5">
              {TASTE_PREFERENCE_OPTIONS.map((opt) => {
                const active = selectedTastes.includes(opt.label.en);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      toggleItem(selectedTastes, opt.label.en, setSelectedTastes)
                    }
                    className={`furrow-btn justify-between ${
                      active ? "!bg-[#141210] !text-white !border-[#141210]" : ""
                    }`}
                  >
                    <span>{t(opt.label, locale)}</span>
                    {active && <Check className="w-4 h-4" />}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                type="button"
                onClick={() => setStep(0)}
                className="furrow-btn furrow-btn--sm"
              >
                <ArrowLeft className="w-4 h-4" />
                {locale === "ja" ? "戻る" : "Back"}
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="furrow-btn furrow-btn--sm !bg-[#141210] !text-white !border-[#141210]"
              >
                {locale === "ja" ? "次へ" : "Next"}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Allergies & Dislikes */}
      {step === 2 && (
        <div className="furrow-entry">
          <div className="bg-[var(--md-sys-color-surface-container-high)] text-[#141210] border-b border-[var(--md-sys-color-outline-variant)]/60 px-5 py-3">
            <h1 className="!text-[#141210] text-base font-semibold">
              {locale === "ja"
                ? "Q2. アレルギーや苦手な食材は？"
                : "Q2. Any allergies or ingredients to avoid?"}
            </h1>
          </div>
          <div className="furrow-notebook p-5 space-y-4">
            <div className="space-y-2">
              <div className="text-xs font-medium text-[var(--color-muted)]">
                {locale === "ja" ? "食物アレルギー（任意）" : "Allergies (optional)"}
              </div>
              <div className="flex flex-wrap gap-2">
                {ALLERGY_OPTIONS.map((al) => {
                  const active = allergies.includes(al.id);
                  return (
                    <button
                      key={al.id}
                      type="button"
                      onClick={() => toggleItem(allergies, al.id, setAllergies)}
                      className={`furrow-btn furrow-btn--sm ${
                        active ? "!bg-[#141210] !text-white !border-[#141210]" : ""
                      }`}
                    >
                      {t(al.label, locale)}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-medium text-[var(--color-muted)]">
                {locale === "ja" ? "避けたい味・食感" : "Dislikes to avoid"}
              </div>
              <div className="flex flex-wrap gap-2">
                {DISLIKE_OPTIONS.map((dl) => {
                  const active = dislikes.includes(dl.label.en);
                  return (
                    <button
                      key={dl.id}
                      type="button"
                      onClick={() => toggleItem(dislikes, dl.label.en, setDislikes)}
                      className={`furrow-btn furrow-btn--sm ${
                        active ? "furrow-btn--ink" : ""
                      }`}
                    >
                      {t(dl.label, locale)}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="furrow-field">
              <label htmlFor="custom-dislike">
                {locale === "ja" ? "その他メモ（任意）" : "Other avoid note (optional)"}
              </label>
              <input
                id="custom-dislike"
                value={customDislike}
                onChange={(e) => setCustomDislike(e.target.value)}
                placeholder={locale === "ja" ? "例：ピーマン" : "e.g. bell peppers"}
              />
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="furrow-btn furrow-btn--sm"
              >
                <ArrowLeft className="w-4 h-4" />
                {locale === "ja" ? "戻る" : "Back"}
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="furrow-btn furrow-btn--sm !bg-[#141210] !text-white !border-[#141210]"
              >
                {locale === "ja" ? "次へ" : "Next"}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Prep Time & Family Budget */}
      {step === 3 && (
        <div className="furrow-entry">
          <div className="bg-[var(--md-sys-color-surface-container-high)] text-[#141210] border-b border-[var(--md-sys-color-outline-variant)]/60 px-5 py-3">
            <h1 className="!text-[#141210] text-base font-semibold">
              {locale === "ja"
                ? "Q3. 調理時間の目安と家族予算"
                : "Q3. Prep time & family budget"}
            </h1>
          </div>
          <div className="furrow-notebook p-5 space-y-5">
            <div className="space-y-2">
              <div className="text-xs font-medium text-[var(--color-muted)]">
                {locale === "ja" ? "平日の希望調理時間" : "Preferred weeknight prep time"}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {PREP_TIME_OPTIONS.map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setMaxPrepMinutes(mins)}
                    className={`furrow-btn furrow-btn--sm furrow-num ${
                      maxPrepMinutes === mins
                        ? "!bg-[#141210] !text-white !border-[#141210]"
                        : ""
                    }`}
                  >
                    {mins} min
                  </button>
                ))}
              </div>
            </div>

            {mode === "create" && (
              <div className="space-y-2 pt-2 border-t border-[var(--color-rule)]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[var(--color-muted)]">
                    {locale === "ja" ? "1回の夕食予算上限" : "Per-dinner family budget"}
                  </span>
                  <span className="furrow-display text-xl furrow-num">
                    ¥{budgetJpy.toLocaleString()}
                  </span>
                </div>
                <input
                  type="range"
                  min={1500}
                  max={4500}
                  step={100}
                  value={budgetJpy}
                  onChange={(e) => setBudgetJpy(Number(e.target.value))}
                  className="w-full accent-[var(--color-accent)]"
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="furrow-btn furrow-btn--sm"
              >
                <ArrowLeft className="w-4 h-4" />
                {locale === "ja" ? "戻る" : "Back"}
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleFinish}
                className="furrow-btn furrow-btn--sm !bg-[#141210] !text-white !border-[#141210]"
              >
                <Sparkles className="w-4 h-4" />
                {submitting
                  ? locale === "ja"
                    ? "保存中..."
                    : "Saving..."
                  : locale === "ja"
                  ? "登録して家族画面へ"
                  : "Save & open family"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-12 text-center text-sm text-[var(--color-muted)]">
          Loading sign-in...
        </div>
      }
    >
      <LoginWizardInner />
    </Suspense>
  );
}
