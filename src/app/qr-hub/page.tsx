"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { Printer, ExternalLink } from "lucide-react";
import { NASU_PRODUCE, getFarmById } from "@/data/nasu-catalog";
import { useApp } from "@/components/AppProvider";
import { t } from "@/lib/i18n";

export default function QrHubPage() {
  const { locale } = useApp();
  const [origin, setOrigin] = useState("https://nasu-family-tables.vercel.app");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const specialQrCards = [
    {
      code: "DEMO-01",
      title: {
        en: "At-Home AI Meal Kit Planner",
        ja: "自宅用 AIミールキット相談",
      },
      sub: {
        en: "Chat with Gemma AI & launch Family Voting Mode",
        ja: "AIと献立相談してそのまま家族投票モードへ",
      },
      path: `/planner?lang=${locale}`,
    },
    {
      code: "DEMO-02",
      title: {
        en: "Live Family Voting Room (Audience Test)",
        ja: "ライブ家族投票ルーム（会場体験用）",
      },
      sub: {
        en: "Scan on multiple phones to see votes update live",
        ja: "複数スマホでスキャンしてリアルタイム投票を体験",
      },
      path: `/vote/nasu-demo?lang=${locale}`,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-12 space-y-10">
      <div className="furrow-sheet p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="furrow-chip furrow-chip--accent">
            {locale === "ja" ? "現地売場＆プレゼン用QR" : "On-site display & slide QR tags"}
          </span>
          <h1 className="text-3xl sm:text-4xl mt-3">
            {locale === "ja"
              ? "大宮エリア店舗・直売所 印刷用QRタグ"
              : "Printable Omiya store & farm QR tags"}
          </h1>
          <p className="text-sm text-[var(--color-muted)] mt-2 max-w-2xl">
            {locale === "ja"
              ? "東大宮の提携スーパーや見沼田んぼの直売所にそのまま置けるQRカードです。発表スライドに貼れば、審査員が自分のスマホから即座にレシピとAI相談を体験できます。"
              : "Designed to sit beside near-expiry shelves at Higashi-Omiya stores and Minuma farm stands—or drop onto pitch slides so judges can scan live."}
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="furrow-btn shrink-0 self-start"
        >
          <Printer className="w-4 h-4" />
          {locale === "ja" ? "タグを印刷" : "Print tags"}
        </button>
      </div>

      {/* Live Demo Stage Shortcuts */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl">
          {locale === "ja" ? "プレゼン実演用ショートカットQR" : "Live pitch demo QR cards"}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {specialQrCards.map((card) => {
            const url = `${origin}${card.path}`;
            return (
              <div key={card.code} className="furrow-entry flex flex-col sm:flex-row">
                <div className="bg-[var(--color-sheet)] p-5 flex items-center justify-center border-b sm:border-b-0 sm:border-r border-[var(--color-ink)]">
                  <QRCodeSVG
                    value={url}
                    size={136}
                    bgColor="#fdfcf9"
                    fgColor="#26221e"
                    level="M"
                  />
                </div>
                <div className="furrow-notebook p-5 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <span className="furrow-num text-xs px-2 py-0.5 rounded bg-[var(--color-accent)] text-[var(--color-ink)] border border-[var(--color-ink)]">
                      {card.code}
                    </span>
                    <h3 className="text-lg mt-2">{t(card.title, locale)}</h3>
                    <p className="text-xs text-[var(--color-muted)] mt-1">
                      {t(card.sub, locale)}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--color-rule)]">
                    <span className="furrow-num text-[11px] text-[var(--color-muted)] truncate">
                      {card.path}
                    </span>
                    <Link href={card.path} className="furrow-btn furrow-btn--sm shrink-0">
                      <ExternalLink className="w-3.5 h-3.5" />
                      {locale === "ja" ? "開く" : "Open"}
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* On-Site Produce Crate Tags */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl">
          {locale === "ja"
            ? "売場用・大宮＆見沼食材QRカード"
            : "Store shelf & market crate QR cards (Omiya & Minuma)"}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {NASU_PRODUCE.map((p) => {
            const farm = getFarmById(p.farmId);
            const path = `/produce/${p.slug}?lang=${locale}`;
            const url = `${origin}${path}`;
            return (
              <div key={p.slug} className="furrow-entry flex flex-col">
                <div className="bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-on-surface)] border-b border-[var(--md-sys-color-outline-variant)]/60 px-4 py-2.5 flex items-center justify-between">
                  <span className="furrow-num text-xs">{p.code}</span>
                  <span className="text-xs truncate">
                    {farm ? t(farm.name, locale) : ""}
                  </span>
                </div>
                <div className="p-5 bg-[var(--color-sheet)] flex flex-col items-center text-center gap-3 flex-1">
                  <QRCodeSVG
                    value={url}
                    size={140}
                    bgColor="#fdfcf9"
                    fgColor="#26221e"
                    level="M"
                  />
                  <div>
                    <h3 className="text-lg">{t(p.name, locale)}</h3>
                    <p className="furrow-num text-xs text-[var(--color-muted)] mt-1">
                      {t(p.unit, locale)} · ¥{p.priceJpy.toLocaleString()}
                    </p>
                    <p className="text-xs text-[var(--color-ink-2)] mt-2">
                      {locale === "ja"
                        ? "スキャンして10分子ども向けレシピ＆AI相談を見る"
                        : "Scan for 10-min kid recipes & AI cooking Q&A"}
                    </p>
                  </div>
                </div>
                <div className="px-4 py-3 bg-[var(--color-paper-2)] border-t border-[var(--color-ink)] flex justify-between items-center">
                  <span className="furrow-chip furrow-chip--green !py-0.5 text-xs">
                    {t(p.seasonTag, locale)}
                  </span>
                  <Link href={path} className="furrow-btn furrow-btn--sm">
                    {locale === "ja" ? "画面プレビュー" : "Preview"}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
