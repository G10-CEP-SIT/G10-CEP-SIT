"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, QrCode, Sparkles, Vote } from "lucide-react";
import { NASU_MEAL_KITS, NASU_PRODUCE, getFarmById } from "@/data/nasu-catalog";
import { useApp } from "@/components/AppProvider";
import { t, UI_COPY } from "@/lib/i18n";
import { NasuSurveyMap } from "@/components/NasuSurveyMap";

export default function HomePage() {
  const { locale } = useApp();

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-12 space-y-16">
      {/* 1. Furrow Hero Sheet */}
      <section className="space-y-8">
        <div className="furrow-sheet p-6 sm:p-10">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="furrow-chip furrow-chip--green">
              {t(UI_COPY.hero.eyebrow, locale)}
            </span>
            <span className="furrow-chip">
              {locale === "ja" ? "都度注文 · 冷蔵便" : "Pay-per-order · Chilled courier"}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl max-w-4xl">
            {t(UI_COPY.hero.title, locale)}
          </h1>

          <p className="mt-4 text-base sm:text-lg text-[var(--color-muted)] max-w-3xl">
            {t(UI_COPY.hero.lead, locale)}
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/planner" className="furrow-btn furrow-btn--primary">
              <Sparkles className="w-4 h-4" />
              {t(UI_COPY.hero.ctaPrimary, locale)}
            </Link>
            <Link href="/qr-hub" className="furrow-btn">
              <QrCode className="w-4 h-4" />
              {t(UI_COPY.hero.ctaSecondary, locale)}
            </Link>
            <Link href="/vote/nasu-demo" className="furrow-btn">
              <Vote className="w-4 h-4" />
              {t(UI_COPY.hero.ctaVote, locale)}
            </Link>
          </div>
        </div>

        {/* 2. Signature Furrow Topographic Survey Map of Nasu */}
        <NasuSurveyMap />
      </section>

      {/* 3. Four-Step Connected Pipeline */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-2xl sm:text-3xl">{t(UI_COPY.journey.heading, locale)}</h2>
          <span className="furrow-num text-xs text-[var(--color-muted)]">
            01 → 04
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {UI_COPY.journey.steps.map((step) => (
            <Link
              key={step.num}
              href={step.href}
              className="furrow-sheet p-5 flex flex-col justify-between gap-4 hover:border-[var(--color-ink)] transition-colors group"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="furrow-num text-xs font-medium px-2 py-0.5 rounded-[4px] bg-[var(--color-accent)] text-[var(--color-accent-ink)] border border-[var(--color-ink)]">
                    {step.num}
                  </span>
                  <ArrowRight className="w-4 h-4 text-[var(--color-muted)] group-hover:translate-x-0.5 transition-transform" />
                </div>
                <h3 className="text-lg">{t(step.title, locale)}</h3>
                <p className="text-sm text-[var(--color-muted)] mt-2">
                  {t(step.desc, locale)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Part 1 — On-Site Produce Ruled Index */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl sm:text-3xl">
              {t(UI_COPY.produceSection.heading, locale)}
            </h2>
            <p className="text-sm text-[var(--color-muted)] mt-1">
              {t(UI_COPY.produceSection.sub, locale)}
            </p>
          </div>
          <Link href="/qr-hub" className="furrow-btn furrow-btn--sm self-start">
            <QrCode className="w-4 h-4" />
            {locale === "ja" ? "印刷用QRタグへ" : "Printable QR cards"}
          </Link>
        </div>

        <div className="furrow-sheet overflow-hidden">
          <div className="furrow-ruled divide-y divide-[var(--color-rule)]">
            {NASU_PRODUCE.map((item) => {
              const farm = getFarmById(item.farmId);
              return (
                <div
                  key={item.slug}
                  className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[var(--color-paper)]/55 transition-colors"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <img
                      src={item.image}
                      alt={t(item.name, locale)}
                      className="w-20 h-14 object-cover rounded-[8px] border border-[var(--color-ink)] shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="furrow-num text-xs text-[var(--color-muted)]">
                          {item.code}
                        </span>
                        <span className="furrow-chip furrow-chip--green !py-0.5 text-xs">
                          {t(item.seasonTag, locale)}
                        </span>
                      </div>
                      <h3 className="text-base sm:text-lg mt-0.5 truncate">
                        {t(item.name, locale)}
                      </h3>
                      <p className="text-xs text-[var(--color-muted)] truncate">
                        {farm ? t(farm.name, locale) : ""} ·{" "}
                        <span className="furrow-num">{t(item.unit, locale)}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                    <span className="furrow-num text-base font-medium text-[var(--color-ink)]">
                      ¥{item.priceJpy.toLocaleString()}
                    </span>
                    <Link
                      href={`/produce/${item.slug}`}
                      className="furrow-btn furrow-btn--sm"
                    >
                      {t(UI_COPY.produceSection.openGuide, locale)}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Part 2 — Nasu Family Meal Kits */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl sm:text-3xl">
              {t(UI_COPY.kitsSection.heading, locale)}
            </h2>
            <p className="text-sm text-[var(--color-muted)] mt-1">
              {t(UI_COPY.kitsSection.sub, locale)}
            </p>
          </div>
          <Link href="/planner" className="furrow-btn furrow-btn--primary furrow-btn--sm self-start">
            <Sparkles className="w-4 h-4" />
            {locale === "ja" ? "AIで選ぶ" : "Match with AI"}
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {NASU_MEAL_KITS.map((kit) => (
            <article
              key={kit.id}
              className="furrow-sheet overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="border-b border-[var(--color-rule)] bg-[var(--color-paper)]">
                  <img
                    src={kit.image}
                    alt={t(kit.name, locale)}
                    className="w-full h-44 object-cover"
                  />
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="furrow-num text-xs text-[var(--color-muted)]">
                      {kit.code} · {kit.prepMinutes} min · {kit.servings} serv
                    </span>
                    <span className="furrow-chip furrow-chip--green !py-0.5 text-xs">
                      {locale === "ja" ? "子ども人気" : "Kid-friendly"} {kit.kidScore}/5
                    </span>
                  </div>
                  <h3 className="text-lg leading-snug">{t(kit.name, locale)}</h3>
                  <p className="text-sm text-[var(--color-muted)] mt-2">
                    {t(kit.shortPitch, locale)}
                  </p>
                </div>
              </div>

              <div className="px-5 py-3.5 border-t border-[var(--color-rule)] bg-[var(--color-paper-2)] flex items-center justify-between">
                <span className="furrow-display text-xl furrow-num">
                  ¥{kit.priceJpy.toLocaleString()}
                </span>
                <Link
                  href={`/checkout?kits=${kit.id}`}
                  className="furrow-btn furrow-btn--sm"
                >
                  {locale === "ja" ? "単発注文" : "Order kit"}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
