"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import {
  Check,
  Copy,
  Plus,
  Share2,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
} from "lucide-react";
import {
  ALLERGY_OPTIONS,
  TASTE_PREFERENCE_OPTIONS,
  type AllergyId,
  type FamilyProfile,
} from "@/data/nasu-catalog";
import { useApp } from "@/components/AppProvider";
import { t } from "@/lib/i18n";

export default function FamilyPage() {
  const router = useRouter();
  const { locale, session, setSession } = useApp();
  const [family, setFamily] = useState<FamilyProfile | null>(null);
  const [budget, setBudget] = useState<number>(2400);
  const [savingBudget, setSavingBudget] = useState(false);
  const [budgetSaved, setBudgetSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [origin, setOrigin] = useState("https://nasu-family-tables.vercel.app");

  // Add Kid / No-Phone Member state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newAgeGroup, setNewAgeGroup] = useState<"kid" | "adult">("kid");
  const [newAllergies, setNewAllergies] = useState<AllergyId[]>([]);
  const [newTastes, setNewTastes] = useState<string[]>(["Mild Curry"]);
  const [newDislikes, setNewDislikes] = useState("");
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const loadFamily = useCallback(async () => {
    const query = session?.familyId
      ? `?familyId=${encodeURIComponent(session.familyId)}`
      : "";
    const res = await fetch(`/api/family${query}`, { cache: "no-store" });
    const data = await res.json();
    if (data.ok && data.family) {
      setFamily(data.family);
      setBudget(data.family.budgetJpy);
    }
  }, [session?.familyId]);

  useEffect(() => {
    loadFamily();
  }, [loadFamily]);

  const handleSaveBudget = async () => {
    if (!family) return;
    setSavingBudget(true);
    try {
      const res = await fetch("/api/family", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_budget",
          familyId: family.id,
          budgetJpy: budget,
        }),
      });
      const data = await res.json();
      if (data.ok && data.family) {
        setFamily(data.family);
        setBudgetSaved(true);
        setTimeout(() => setBudgetSaved(false), 2000);
      }
    } finally {
      setSavingBudget(false);
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!family || !newName.trim()) return;
    setAdding(true);
    try {
      const res = await fetch("/api/family", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "upsert_member",
          familyId: family.id,
          member: {
            name: newName.trim(),
            roleLabel: {
              en: newName.trim(),
              ja: newName.trim(),
            },
            ageGroup: newAgeGroup,
            hasPhone: false,
            maxPrepMinutes: 20,
            allergies: newAllergies,
            likes: newTastes.join(", "),
            dislikes: newDislikes.trim(),
          },
        }),
      });
      const data = await res.json();
      if (data.ok && data.family) {
        setFamily(data.family);
        setNewName("");
        setNewAllergies([]);
        setNewDislikes("");
        setShowAddForm(false);
      }
    } finally {
      setAdding(false);
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!family || family.members.length <= 1) return;
    const res = await fetch("/api/family", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "remove_member",
        familyId: family.id,
        memberId,
      }),
    });
    const data = await res.json();
    if (data.ok && data.family) setFamily(data.family);
  };

  if (!family) {
    return (
      <div className="mx-auto max-w-md px-4 py-12 text-center text-sm text-[var(--color-muted)]">
        {locale === "ja" ? "家族プロフィールを読み込み中..." : "Loading family group..."}
      </div>
    );
  }

  const joinUrl = `${origin}/login?code=${encodeURIComponent(family.inviteCode)}`;
  const lineInviteHref = `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(
    joinUrl
  )}&text=${encodeURIComponent(
    locale === "ja"
      ? `家族の夕食メニューを一緒に決めよう！招待コード: ${family.inviteCode}`
      : `Join our family dinner group (code: ${family.inviteCode})!`
  )}`;

  const copyInvite = async () => {
    try {
      await navigator.clipboard.writeText(joinUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:py-10 space-y-6">
      {/* Active User & Group Header */}
      <div className="furrow-sheet p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="furrow-chip furrow-chip--accent">
              <Users className="w-3.5 h-3.5" />
              {family.familyName}
            </span>
            {session && (
              <span className="furrow-chip furrow-chip--green">
                <UserCheck className="w-3.5 h-3.5" />
                {session.memberName}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Link href="/login" className="furrow-btn furrow-btn--sm">
              {session
                ? locale === "ja"
                  ? "メンバー切替 / 再診断"
                  : "Switch / Quiz"
                : locale === "ja"
                ? "ログイン・家族参加"
                : "Sign in / Join"}
            </Link>
            {session && (
              <button
                type="button"
                onClick={() => {
                  setSession(null);
                  router.push("/login");
                }}
                className="furrow-btn furrow-btn--sm"
              >
                {locale === "ja" ? "ログアウト" : "Sign out"}
              </button>
            )}
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl">
          {locale === "ja"
            ? "家族の好み・アレルギー・夕食予算"
            : "Family tastes, allergies & dinner budget"}
        </h1>
        <p className="text-sm text-[var(--color-muted)]">
          {locale === "ja"
            ? "毎朝のAI献立提案は、登録された全員の好み・アレルギー・予算上限と当日の食材在庫をもとにメニューを提案します。"
            : "Morning AI suggestions automatically combine every member's tastes, allergies, and your dinner budget with today's surplus supply."}
        </p>
      </div>

      {/* Budget & Invite Split */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Per-Dinner Budget */}
        <div className="furrow-entry flex flex-col">
          <div className="bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-on-surface)] border-b border-[var(--md-sys-color-outline-variant)]/60 px-4 py-3 flex items-center justify-between">
            <span className="text-xs font-medium">
              {locale === "ja" ? "1回の夕食予算上限" : "Per-dinner family budget"}
            </span>
            <span className="furrow-num text-sm font-semibold text-[var(--md-sys-color-primary)]">
              ¥{budget.toLocaleString()}
            </span>
          </div>
          <div className="furrow-notebook p-4 flex-1 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="furrow-display text-3xl furrow-num">
                ¥{budget.toLocaleString()}
              </div>
              <input
                type="range"
                min={1500}
                max={4500}
                step={100}
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-full accent-[var(--color-accent)]"
              />
              <div className="flex justify-between furrow-num text-[11px] text-[var(--color-muted)]">
                <span>¥1,500</span>
                <span>¥3,000</span>
                <span>¥4,500</span>
              </div>
            </div>
            <button
              type="button"
              disabled={savingBudget}
              onClick={handleSaveBudget}
              className="furrow-btn furrow-btn--primary furrow-btn--sm w-full"
            >
              {budgetSaved ? <Check className="w-4 h-4" /> : null}
              {budgetSaved
                ? locale === "ja"
                  ? "保存しました"
                  : "Budget saved"
                : locale === "ja"
                ? "予算を保存"
                : "Save budget"}
            </button>
          </div>
        </div>

        {/* Invite Family Code + QR + Share to LINE */}
        <div className="furrow-entry flex flex-col">
          <div className="bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-on-surface)] border-b border-[var(--md-sys-color-outline-variant)]/60 px-4 py-3 flex items-center justify-between">
            <span className="text-xs font-medium">
              {locale === "ja" ? "家族を招待する" : "Invite family members"}
            </span>
            <span className="furrow-chip furrow-chip--accent furrow-num text-xs !py-0.5">
              {family.inviteCode}
            </span>
          </div>
          <div className="p-4 bg-[var(--color-sheet)] flex items-center gap-4 flex-1">
            <div className="p-2.5 rounded-2xl border border-[var(--color-rule)] bg-[var(--color-paper-2)] shrink-0">
              <QRCodeSVG
                value={joinUrl}
                size={96}
                bgColor="#fdfcf9"
                fgColor="#26221e"
                level="M"
              />
            </div>
            <div className="space-y-2 flex-1 min-w-0">
              <p className="text-xs text-[var(--color-muted)]">
                {locale === "ja"
                  ? "各自のスマホでスキャンして好みを登録"
                  : "Scan on another phone to join & take the taste quiz"}
              </p>
              <a
                href={lineInviteHref}
                target="_blank"
                rel="noopener noreferrer"
                className="furrow-btn furrow-btn--primary furrow-btn--sm w-full"
              >
                <Share2 className="w-3.5 h-3.5" />
                {locale === "ja" ? "LINEで招待" : "Share to LINE"}
              </a>
              <button
                type="button"
                onClick={copyInvite}
                className="furrow-btn furrow-btn--sm w-full"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                {copied
                  ? locale === "ja"
                    ? "コピー済み"
                    : "Copied"
                  : locale === "ja"
                  ? "招待リンクをコピー"
                  : "Copy invite link"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Registered Family Members */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl">
            {locale === "ja" ? "登録メンバー" : "Family members"}{" "}
            <span className="furrow-num text-sm text-[var(--color-muted)]">
              ({family.members.length})
            </span>
          </h2>
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="furrow-btn furrow-btn--sm"
          >
            <Plus className="w-4 h-4" />
            {locale === "ja" ? "子ども・家族を追加" : "Add kid / member"}
          </button>
        </div>

        {/* Add Member (No Phone) Form */}
        {showAddForm && (
          <form onSubmit={handleAddMember} className="furrow-entry">
            <div className="bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] px-4 py-2.5 border-b border-[var(--md-sys-color-outline-variant)]/60 text-xs font-medium">
              {locale === "ja"
                ? "スマホを持っていないお子さま・家族を追加"
                : "Add member without a phone"}
            </div>
            <div className="p-4 bg-[var(--color-sheet)] space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="furrow-field">
                  <label htmlFor="new-mem-name">
                    {locale === "ja" ? "お名前" : "Name"}
                  </label>
                  <input
                    id="new-mem-name"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder={locale === "ja" ? "例：はる（5歳）" : "e.g. Haru (5y)"}
                  />
                </div>
                <div className="furrow-field">
                  <label htmlFor="new-mem-age">
                    {locale === "ja" ? "区分" : "Group"}
                  </label>
                  <select
                    id="new-mem-age"
                    value={newAgeGroup}
                    onChange={(e) =>
                      setNewAgeGroup(e.target.value as "kid" | "adult")
                    }
                  >
                    <option value="kid">{locale === "ja" ? "子ども" : "Kid"}</option>
                    <option value="adult">{locale === "ja" ? "大人" : "Adult"}</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-medium text-[var(--color-muted)]">
                  {locale === "ja" ? "好きなメニュー傾向" : "Favorite styles"}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {TASTE_PREFERENCE_OPTIONS.map((opt) => {
                    const active = newTastes.includes(opt.label.en);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setNewTastes((prev) =>
                            prev.includes(opt.label.en)
                              ? prev.filter((x) => x !== opt.label.en)
                              : [...prev, opt.label.en]
                          )
                        }
                        className={`furrow-btn furrow-btn--sm !min-h-[32px] text-xs ${
                          active ? "furrow-btn--primary" : ""
                        }`}
                      >
                        {t(opt.label, locale)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-medium text-[var(--color-muted)]">
                  {locale === "ja" ? "アレルギー" : "Allergies"}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {ALLERGY_OPTIONS.map((al) => {
                    const active = newAllergies.includes(al.id);
                    return (
                      <button
                        key={al.id}
                        type="button"
                        onClick={() =>
                          setNewAllergies((prev) =>
                            prev.includes(al.id)
                              ? prev.filter((x) => x !== al.id)
                              : [...prev, al.id]
                          )
                        }
                        className={`furrow-btn furrow-btn--sm !min-h-[32px] text-xs ${
                          active ? "furrow-btn--ink" : ""
                        }`}
                      >
                        {t(al.label, locale)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="furrow-field">
                <label htmlFor="new-mem-dislikes">
                  {locale === "ja" ? "苦手な食材（任意）" : "Dislikes (optional)"}
                </label>
                <input
                  id="new-mem-dislikes"
                  value={newDislikes}
                  onChange={(e) => setNewDislikes(e.target.value)}
                  placeholder={locale === "ja" ? "例：辛いもの" : "e.g. spicy"}
                />
              </div>

              <button
                type="submit"
                disabled={adding}
                className="furrow-btn furrow-btn--primary w-full"
              >
                {adding
                  ? locale === "ja"
                    ? "追加中..."
                    : "Adding..."
                  : locale === "ja"
                  ? "家族リストに追加"
                  : "Save family member"}
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {family.members.map((m) => (
            <div key={m.id} className="furrow-sheet p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg">{t(m.roleLabel, locale)}</h3>
                    {session?.memberId === m.id && (
                      <span className="furrow-chip furrow-chip--accent !py-0 text-[11px]">
                        {locale === "ja" ? "あなた" : "You"}
                      </span>
                    )}
                  </div>
                  <p className="furrow-num text-[11px] text-[var(--color-muted)]">
                    {m.ageGroup === "kid"
                      ? locale === "ja"
                        ? "子ども"
                        : "Kid"
                      : locale === "ja"
                      ? "大人"
                      : "Adult"}
                    {m.maxPrepMinutes ? ` · ≤${m.maxPrepMinutes} min` : ""}
                  </p>
                </div>

                {family.members.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveMember(m.id)}
                    className="p-1.5 text-[var(--color-muted)] hover:text-[var(--color-error)] cursor-pointer"
                    aria-label={`Remove ${m.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="text-xs space-y-1.5">
                <div>
                  <span className="text-[var(--color-muted)]">
                    {locale === "ja" ? "好み：" : "Likes: "}
                  </span>
                  <span className="text-[var(--color-ink)]">
                    {m.likes || (locale === "ja" ? "未設定" : "Flexible")}
                  </span>
                </div>
                {m.dislikes && (
                  <div>
                    <span className="text-[var(--color-muted)]">
                      {locale === "ja" ? "苦手：" : "Avoid: "}
                    </span>
                    <span className="text-[var(--color-ink)]">{m.dislikes}</span>
                  </div>
                )}
                <div className="flex flex-wrap gap-1 pt-1">
                  {m.allergies.length === 0 ? (
                    <span className="furrow-chip furrow-chip--green !py-0.5 text-[11px]">
                      {locale === "ja" ? "アレルギーなし" : "No allergies"}
                    </span>
                  ) : (
                    m.allergies.map((al) => {
                      const opt = ALLERGY_OPTIONS.find((o) => o.id === al);
                      return (
                        <span
                          key={al}
                          className="furrow-chip furrow-chip--soft !py-0.5 text-[11px]"
                        >
                          {opt ? t(opt.label, locale) : al}
                        </span>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom Primary CTA: AI Dinner Suggestions */}
      <div className="furrow-sheet p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-xs sm:text-sm text-[var(--color-muted)]">
          {locale === "ja"
            ? "登録した好み・アレルギー・予算をもとに、AIが今日の献立を提案します。"
            : "Ready? Generate today's dinner options matched to your family."}
        </p>
        <Link href="/planner" className="furrow-btn furrow-btn--primary w-full sm:w-auto shrink-0">
          <Sparkles className="w-4 h-4" />
          {locale === "ja"
            ? "この家族条件でAI献立を見る"
            : "See today's AI dinner suggestions"}
        </Link>
      </div>
    </div>
  );
}
