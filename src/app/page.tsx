"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Leaf,
  Lock,
  Sparkles,
  Users,
  Vote,
} from "lucide-react";
import {
  DEFAULT_FAMILY_PROFILE,
  DEFAULT_SUPPLY_ITEMS,
  getKitSupplyMeta,
  NASU_MEAL_KITS,
  type FamilyProfile,
} from "@/data/nasu-catalog";
import { useApp } from "@/components/AppProvider";
import { t } from "@/lib/i18n";
import { NasuSurveyMap } from "@/components/NasuSurveyMap";

export default function HomePage() {
  const router = useRouter();
  const { locale, session, sessionReady } = useApp();
  const [family, setFamily] = useState<FamilyProfile>(DEFAULT_FAMILY_PROFILE);

  useEffect(() => {
    if (sessionReady && !session) {
      router.replace("/login");
    }
  }, [sessionReady, session, router]);

  useEffect(() => {
    if (!session) return;
    const query = session.familyId
      ? `?familyId=${encodeURIComponent(session.familyId)}`
      : "";
    fetch(`/api/family${query}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d.ok && d.family) setFamily(d.family);
      })
      .catch(() => { });
  }, [session]);

  if (!sessionReady || !session) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center text-sm text-[var(--color-muted)]">
        {locale === "ja" ? "ログイン画面へ移動中..." : "Opening sign-in..."}
      </div>
    );
  }

  const totalRescuableG = DEFAULT_SUPPLY_ITEMS.reduce(
    (sum, item) => sum + item.wasteSavedG,
    0
  );

  const dailyLoop = [
    {
      num: "01",
      title: { en: "Family & budget", ja: "家族の好み＆予算" },
      desc: {
        en: "Each member registers tastes, allergies, and ¥ dinner budget.",
        ja: "各自の好み・アレルギーと夕食予算を登録。",
      },
      href: session ? "/family" : "/login",
    },
    {
      num: "02",
      title: { en: "Surplus & stock", ja: "余剰・在庫データ" },
      desc: {
        en: "Matches supermarket stock & farmer imperfect produce.",
        ja: "スーパー在庫と農家の規格外野菜をリアルタイム連携。",
      },
      href: "/supply",
    },
    {
      num: "03",
      title: { en: "Morning AI & vote", ja: "朝のAI提案＆投票" },
      desc: {
        en: "AI suggests today's options; everyone votes in 1 tap.",
        ja: "朝のAI提案から家族みんなで1タップ投票。",
      },
      href: "/planner",
    },
    {
      num: "04",
      title: { en: "Step 3 · Receive dinner", ja: "Step 3・配送／受取" },
      desc: {
        en: "Choose delivery, refrigerated locker pickup, or supermarket take-away.",
        ja: "宅配・駅や店舗の冷蔵ロッカー・スーパー店頭受取から選択。",
      },
      href: "/checkout",
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-5 sm:py-10 space-y-8">
      {/* 1. Phone-First Today's Dinner Card */}
      <section className="furrow-entry">
        <div className="bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-on-surface)] border-b border-[var(--md-sys-color-outline-variant)]/60 px-4 sm:px-6 py-3 flex items-center justify-between gap-2">
          <span className="text-xs sm:text-sm font-medium truncate">
            {family.familyName}
          </span>
          <span className="furrow-chip furrow-chip--accent furrow-num text-xs shrink-0">
            {locale === "ja" ? "予算" : "Budget"} ¥{family.budgetJpy.toLocaleString()}
          </span>
        </div>

        <div className="furrow-notebook p-5 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="furrow-chip furrow-chip--green">
              <Leaf className="w-3.5 h-3.5" />
              {locale === "ja"
                ? `本日のロス削減候補 ${(totalRescuableG / 1000).toFixed(1)} kg`
                : `${(totalRescuableG / 1000).toFixed(1)} kg local surplus ready today`}
            </span>
            <span className="furrow-chip">
              {family.members.length}{" "}
              {locale === "ja"
                ? "人登録済"
                : family.members.length === 1
                  ? "member"
                  : "members"}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl max-w-2xl">
            {locale === "ja"
              ? "家族みんなで今夜の夕食を決めて、好きな方法で受け取る。"
              : "Choose dinner together, rescue local surplus, receive it your way."}
          </h1>

          <p className="text-sm sm:text-base text-[var(--color-muted)] max-w-2xl">
            {locale === "ja"
              ? "毎朝AIが家族の好み・アレルギーと地元スーパー＆農家の余剰食材をマッチング。投票で決まった分だけ当日調理し、宅配・駅や店舗の冷蔵ロッカー・スーパー店頭受取でお届けします。"
              : "Every morning AI matches your family's preferences and budget with local surplus produce, everyone votes, and your same-day kit arrives via home delivery, refrigerated locker pickup, or supermarket take-away."}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
            <Link href="/planner" className="furrow-btn furrow-btn--primary">
              <Sparkles className="w-4 h-4" />
              {locale === "ja" ? "今日のAI献立を見る" : "Morning AI menu"}
            </Link>
            <Link href="/vote/nasu-demo" className="furrow-btn">
              <Vote className="w-4 h-4" />
              {locale === "ja" ? "家族投票に参加" : "Family vote"}
            </Link>
            <Link href={session ? "/family" : "/login"} className="furrow-btn">
              <Users className="w-4 h-4" />
              {session
                ? locale === "ja"
                  ? "家族・予算設定"
                  : "Family & budget"
                : locale === "ja"
                  ? "ログイン / 好み診断"
                  : "Sign in / Quiz"}
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Daily 4-Step Flow (Compact 2x2 on Phone, 4-col on Desktop) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xl sm:text-2xl">
            {locale === "ja" ? "毎日の流れ" : "How today works"}
          </h2>
          <Link
            href="/kitchen"
            className="text-xs font-medium underline text-[var(--color-muted)] hover:text-[var(--color-ink)]"
          >
            {locale === "ja" ? "工場・ロッカー配送管理 →" : "Factory & locker ops →"}
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {dailyLoop.map((step) => (
            <Link
              key={step.num}
              href={step.href}
              className="furrow-sheet p-4 flex flex-col justify-between gap-2.5 hover:bg-[var(--md-sys-color-surface-container-low)] hover:border-[var(--md-sys-color-primary)] transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="furrow-chip furrow-chip--accent furrow-num text-xs !px-2.5 !py-0.5">
                  {step.num}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[var(--color-muted)]" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base">{t(step.title, locale)}</h3>
                <p className="text-xs text-[var(--color-muted)] mt-1 leading-snug">
                  {t(step.desc, locale)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Surplus-Matched Family Meal Kits */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl">
              {locale === "ja"
                ? "本日の余剰食材マッチ・ミールキット"
                : "Today's surplus-matched meal kits"}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--color-muted)] mt-0.5">
              {locale === "ja"
                ? "注文確定分のみ当日製造 · 宅配／冷蔵ロッカー（¥0）／スーパー受取"
                : "Made-to-order same day · Delivery, ¥0 locker pickup, or supermarket take-away"}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {NASU_MEAL_KITS.map((kit) => {
            const meta = getKitSupplyMeta(kit.id);
            const underBudget = kit.priceJpy <= family.budgetJpy;
            return (
              <article
                key={kit.id}
                className="furrow-sheet overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <img
                    src={kit.image}
                    alt={t(kit.name, locale)}
                    className="w-full h-44 object-cover border-b border-[var(--color-rule)]"
                  />
                  <div className="p-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="furrow-chip furrow-chip--green !py-0.5 text-[11px]">
                        <Leaf className="w-3 h-3" />
                        {meta.wasteSavedG} g{" "}
                        {locale === "ja" ? "ロス削減" : "saved"}
                      </span>
                      <span className="furrow-num text-xs text-[var(--color-muted)]">
                        {kit.prepMinutes} min · {kit.servings} serv
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg leading-snug">
                      {t(kit.name, locale)}
                    </h3>
                    <p className="text-xs text-[var(--color-muted)]">
                      {t(kit.shortPitch, locale)}
                    </p>
                  </div>
                </div>

                <div className="px-4 py-3 border-t border-[var(--color-rule)] bg-[var(--color-paper-2)] flex items-center justify-between gap-2">
                  <div>
                    <span className="furrow-display text-xl furrow-num">
                      ¥{kit.priceJpy.toLocaleString()}
                    </span>
                    {underBudget && (
                      <span className="ml-2 text-[11px] text-[var(--color-green)] font-medium">
                        {locale === "ja" ? "予算内" : "In budget"}
                      </span>
                    )}
                  </div>
                  <Link
                    href={`/checkout?kits=${kit.id}`}
                    className="furrow-btn furrow-btn--sm"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    {locale === "ja" ? "配送・受取を選ぶ" : "Order"}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 4. Local Supply & Pickup Locker Survey Map */}
      <section id="local-hubs" className="space-y-3 scroll-mt-20">
        <h2 className="text-xl sm:text-2xl">
          {locale === "ja"
            ? "地元農家・スーパー・受取ロッカー拠点"
            : "Partner farms, supermarkets & pickup lockers"}
        </h2>
        <NasuSurveyMap />
      </section>
    </div>
  );
}
