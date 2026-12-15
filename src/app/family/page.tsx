"use client";

import React from "react";
import Link from "next/link";
import { DEFAULT_FAMILY_PROFILE } from "@/data/nasu-catalog";
import { useApp } from "@/components/AppProvider";

export default function FamilyPlaceholderPage() {
  const { locale } = useApp();
  return (
    <div className="mx-auto max-w-md px-4 py-8 space-y-5">
      <div className="furrow-sheet p-5 space-y-3">
        <span className="furrow-chip furrow-chip--accent">Issue #3 · Track A</span>
        <h1 className="text-2xl">
          {locale === "ja" ? "家族プロフィール＆予算" : "Family profiles & budget"}
        </h1>
        <p className="text-sm text-[var(--color-muted)]">
          {locale === "ja"
            ? "各家族メンバーの好み・アレルギー・1回の夕食予算を登録する画面です（#3 で本実装予定）。"
            : "Per-member preferences, allergies, and daily dinner budget editor (full interactive CRUD implemented in Issue #3)."}
        </p>
        <div className="furrow-ruled pt-2 text-sm">
          <div className="py-2 flex justify-between">
            <span>{DEFAULT_FAMILY_PROFILE.familyName}</span>
            <span className="furrow-num font-medium">
              ¥{DEFAULT_FAMILY_PROFILE.budgetJpy.toLocaleString()}
            </span>
          </div>
          {DEFAULT_FAMILY_PROFILE.members.map((m) => (
            <div key={m.id} className="py-2 flex justify-between text-xs text-[var(--color-muted)]">
              <span className="text-[var(--color-ink)] font-medium">{m.roleLabel[locale]}</span>
              <span>{m.likes}</span>
            </div>
          ))}
        </div>
        <Link href="/planner" className="furrow-btn furrow-btn--primary w-full">
          {locale === "ja" ? "AI献立へ進む" : "Go to Morning AI"}
        </Link>
      </div>
    </div>
  );
}
