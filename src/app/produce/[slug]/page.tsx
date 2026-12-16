"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Clock, MessageCircle, Sparkles } from "lucide-react";
import {
  getFarmById,
  getKitById,
  getProduceBySlug,
  NASU_PRODUCE,
} from "@/data/nasu-catalog";
import { useApp } from "@/components/AppProvider";
import { t } from "@/lib/i18n";
import { NasuChatBox } from "@/components/NasuChatBox";

export default function ProduceDetailPage() {
  const params = useParams<{ slug: string }>();
  const { locale } = useApp();
  const produce = getProduceBySlug(params.slug) ?? NASU_PRODUCE[0];
  const farm = getFarmById(produce.farmId);
  const relatedKits = produce.relatedKitIds
    .map((id) => getKitById(id))
    .filter((k): k is NonNullable<typeof k> => Boolean(k));

  const starterPrompts = [
    {
      en: `My 6-year-old is picky—what's the easiest way to cook ${produce.name.en} in 15 min?`,
      ja: `6歳の子どもが野菜嫌いです。${produce.name.ja}を15分で甘く食べやすく作る方法は？`,
    },
    {
      en: `How should I store ${produce.name.en} after picking it up near Omiya?`,
      ja: `大宮周辺で受け取った後の${produce.name.ja}の上手な保存方法と使い切りレシピは？`,
    },
    {
      en: `Which Omiya ready-to-cook pack uses ${produce.name.en}?`,
      ja: `${produce.name.ja}を使ったおすすめの大宮半調理パックはどれですか？`,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/" className="furrow-btn furrow-btn--sm">
          <ArrowLeft className="w-4 h-4" />
          {locale === "ja" ? "産地マップへ戻る" : "Back to field map"}
        </Link>
        <span className="furrow-chip furrow-chip--accent">
          {locale === "ja"
            ? "Part 1 · 売場QRスキャン画面"
            : "Part 1 · On-site QR recipe guide"}
        </span>
      </div>

      {/* Top Split: Field Plate + Producer Story */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 furrow-entry">
          <div className="bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-on-surface)] border-b border-[var(--md-sys-color-outline-variant)]/60 px-5 py-3 flex items-center justify-between">
            <span className="furrow-num text-xs">
              {produce.code} · {t(produce.harvestNote, locale)}
            </span>
            <span className="furrow-chip furrow-chip--green !py-0.5 text-xs">
              {t(produce.seasonTag, locale)}
            </span>
          </div>
          <img
            src={produce.image}
            alt={t(produce.name, locale)}
            className="w-full h-64 sm:h-72 object-cover block border-b border-[var(--color-ink)]"
          />
          <div className="p-5 bg-[var(--color-sheet)] space-y-3">
            <p className="text-xs text-[var(--color-muted)]">
              {farm ? t(farm.name, locale) : ""}
            </p>
            <h1 className="text-2xl sm:text-3xl">{t(produce.name, locale)}</h1>
            <p className="text-sm text-[var(--color-ink-2)]">
              {t(produce.subtitle, locale)}
            </p>
            <div className="furrow-ruled pt-3 flex items-center justify-between">
              <span className="furrow-num text-sm text-[var(--color-muted)]">
                {t(produce.unit, locale)}
              </span>
              <span className="furrow-display text-2xl furrow-num">
                ¥{produce.priceJpy.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Producer Story + Cooking Barrier */}
        <div className="lg:col-span-6 space-y-5">
          <div className="furrow-entry">
            <div className="bg-[var(--color-accent)] text-[var(--color-accent-ink)] px-5 py-2.5 border-b border-[var(--color-ink)] text-xs font-medium">
              {locale === "ja" ? "生産者ストーリー" : "Producer story"} ·{" "}
              {t(produce.producerStory.farmerName, locale)}
            </div>
            <div className="furrow-notebook p-5 space-y-3">
              <h2 className="text-xl sm:text-2xl">
                {t(produce.producerStory.headline, locale)}
              </h2>
              <p className="text-sm text-[var(--color-ink-2)] leading-relaxed">
                {t(produce.producerStory.body, locale)}
              </p>
              <div className="furrow-sheet p-3.5 text-sm flex items-start gap-2.5">
                <MessageCircle className="w-4 h-4 shrink-0 mt-0.5 text-[var(--color-green)]" />
                <span className="font-medium text-[var(--color-ink)]">
                  {t(produce.producerStory.dinnerTalkPrompt, locale)}
                </span>
              </div>
            </div>
          </div>

          {/* Instant Kid-Friendly Recipes */}
          <div className="furrow-sheet p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl">
                {locale === "ja"
                  ? "売場ですぐ決まる・簡単レシピ"
                  : "Instant 10-min serving tips"}
              </h2>
              <span className="furrow-num text-xs text-[var(--color-muted)]">
                {produce.quickRecipes.length}{" "}
                {locale === "ja" ? "レシピ" : "recipes"}
              </span>
            </div>

            <div className="furrow-ruled space-y-4 pt-3">
              {produce.quickRecipes.map((rec) => (
                <div key={rec.id} className="pb-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base">{t(rec.title, locale)}</h3>
                    <span className="furrow-num text-xs inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--color-paper-3)]">
                      <Clock className="w-3 h-3" />
                      {rec.minutes} min
                    </span>
                  </div>
                  <p className="text-xs font-medium text-[var(--color-green)] bg-[var(--color-green-soft)] px-3 py-1.5 rounded-[6px]">
                    {t(rec.kidTip, locale)}
                  </p>
                  <ol className="list-decimal list-inside space-y-1 text-sm text-[var(--color-ink-2)]">
                    {rec.steps.map((s, idx) => (
                      <li key={idx}>{t(s, locale)}</li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Inline On-Site AI Chatbot */}
      <section className="space-y-3">
        <h2 className="text-2xl">
          {locale === "ja"
            ? "この食材についてAIに相談する"
            : "Ask the on-site AI cooking helper"}
        </h2>
        <NasuChatBox
          mode="onsite"
          produceSlug={produce.slug}
          starterPrompts={starterPrompts}
        />
      </section>

      {/* Bridge to Part 2: Home Meal Kits */}
      <section className="furrow-sheet p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="furrow-chip furrow-chip--green">
              {locale === "ja" ? "Part 2 · ご自宅の夕食パックへ" : "Part 2 · Ready-to-cook at home"}
            </span>
            <h2 className="text-2xl mt-2">
              {locale === "ja"
                ? "この食材を使ったおすすめパック"
                : "Ready-to-cook packs featuring this local ingredient"}
            </h2>
          </div>
          <Link href="/planner" className="furrow-btn furrow-btn--primary">
            <Sparkles className="w-4 h-4" />
            {locale === "ja" ? "AIで家族の献立を計画" : "Plan our family kit"}
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {relatedKits.map((kit) => (
            <div
              key={kit.id}
              className="flex items-center gap-4 p-3.5 rounded-[10px] border border-[var(--color-ink)] bg-[var(--color-paper)]"
            >
              <img
                src={kit.image}
                alt={t(kit.name, locale)}
                className="w-24 h-16 object-cover rounded-[6px] border border-[var(--color-rule)] shrink-0"
              />
              <div className="min-w-0 flex-1">
                <h3 className="text-base truncate">{t(kit.name, locale)}</h3>
                <p className="furrow-num text-xs text-[var(--color-muted)] mt-0.5">
                  ¥{kit.priceJpy.toLocaleString()} · {kit.prepMinutes} min ·{" "}
                  {kit.servings} serv
                </p>
              </div>
              <Link
                href={`/checkout?kits=${kit.id}`}
                className="furrow-btn furrow-btn--sm shrink-0"
              >
                {locale === "ja" ? "注文" : "Order"}
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
