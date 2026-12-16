"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Leaf, Store, Sparkles } from "lucide-react";
import type { SupplyItem, SupplyStockLevel } from "@/data/nasu-catalog";
import { useApp } from "@/components/AppProvider";
import { NasuSurveyMap } from "@/components/NasuSurveyMap";
import { t } from "@/lib/i18n";

const STOCK_OPTIONS: {
  value: SupplyStockLevel;
  en: string;
  ja: string;
  activeClass: string;
}[] = [
  {
    value: "in_stock",
    en: "In Stock",
    ja: "在庫あり",
    activeClass: "bg-[var(--color-accent)] text-[var(--color-accent-ink)] font-semibold",
  },
  {
    value: "low",
    en: "Low",
    ja: "残りわずか",
    activeClass: "bg-[#f5d08a] text-[var(--color-ink)] font-semibold",
  },
  {
    value: "sold_out",
    en: "Sold Out",
    ja: "売切",
    activeClass:
      "bg-[var(--md-sys-color-error-container)] text-[var(--md-sys-color-error)] font-semibold",
  },
];

export default function SupplyFeedPage() {
  const { locale } = useApp();
  const [items, setItems] = useState<SupplyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadSupply = useCallback(async () => {
    try {
      const res = await fetch("/api/supply", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (data.ok && Array.isArray(data.items)) {
        setItems(data.items);
      }
    } catch {
      setError(locale === "ja" ? "在庫の取得に失敗しました" : "Could not load supply feed.");
    } finally {
      setLoading(false);
    }
  }, [locale]);

  useEffect(() => {
    loadSupply();
  }, [loadSupply]);

  const handleStockChange = async (itemId: string, stock: SupplyStockLevel) => {
    setUpdatingId(itemId);
    setError(null);
    // Optimistic update so 1-tap demo toggles feel instant
    setItems((prev) => prev.map((it) => (it.id === itemId ? { ...it, stock } : it)));
    try {
      const res = await fetch("/api/supply", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId, stock }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.message || "Update failed");
        await loadSupply();
        return;
      }
      if (Array.isArray(data.items)) {
        setItems(data.items);
      }
    } catch {
      setError(locale === "ja" ? "通信エラーが発生しました" : "Network error updating stock.");
      await loadSupply();
    } finally {
      setUpdatingId(null);
    }
  };

  const farmerItems = items.filter((i) => i.sourceType === "farmer_surplus");
  const marketItems = items.filter((i) => i.sourceType === "supermarket");
  const activeCount = items.filter((i) => i.stock !== "sold_out").length;
  const totalRescuedG = items
    .filter((i) => i.stock !== "sold_out")
    .reduce((sum, i) => sum + i.wasteSavedG, 0);

  const renderSection = (
    titleEn: string,
    titleJa: string,
    icon: React.ReactNode,
    list: SupplyItem[]
  ) => (
    <section className="furrow-entry">
      <div className="bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-on-surface)] border-b border-[var(--md-sys-color-outline-variant)]/60 px-5 py-3.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-medium">
          {icon}
          <span>{locale === "ja" ? titleJa : titleEn}</span>
        </div>
        <span className="furrow-num text-xs opacity-80">
          {list.filter((i) => i.stock !== "sold_out").length}/{list.length}{" "}
          {locale === "ja" ? "利用可" : "active"}
        </span>
      </div>

      <div className="p-4 sm:p-5 bg-[var(--color-sheet)] furrow-ruled">
        {list.map((item) => {
          const soldOut = item.stock === "sold_out";
          return (
            <div
              key={item.id}
              className={`py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                soldOut ? "opacity-60" : ""
              }`}
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`font-medium text-sm sm:text-base ${soldOut ? "line-through" : ""}`}>
                    {t(item.name, locale)}
                  </span>
                  <span className="furrow-chip furrow-chip--accent furrow-num text-[11px]">
                    -{item.discountPct}%
                  </span>
                  <span className="furrow-chip furrow-chip--green furrow-num text-[11px]">
                    -{item.wasteSavedG}g {locale === "ja" ? "ロス削減" : "waste"}
                  </span>
                </div>
                <p className="text-xs text-[var(--color-muted)]">
                  {t(item.sourceName, locale)} · <span className="furrow-num">{item.unit}</span> ·{" "}
                  {t(item.reasonTag, locale)}
                </p>
              </div>

              <div
                className="inline-flex rounded-[8px] border border-[var(--color-rule)] overflow-hidden shrink-0 self-start sm:self-center"
                role="group"
                aria-label={t(item.name, locale)}
              >
                {STOCK_OPTIONS.map((opt) => {
                  const isActive = item.stock === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      disabled={updatingId === item.id}
                      onClick={() => handleStockChange(item.id, opt.value)}
                      className={`px-2.5 py-1.5 text-xs border-r last:border-r-0 border-[var(--color-rule)] transition-colors cursor-pointer ${
                        isActive
                          ? opt.activeClass
                          : "bg-[var(--color-paper-2)] text-[var(--color-ink)] hover:bg-[var(--color-paper)]"
                      }`}
                    >
                      {locale === "ja" ? opt.ja : opt.en}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-10 space-y-6">
      <div className="furrow-sheet p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="furrow-chip furrow-chip--accent">
              {locale === "ja" ? "Step 02 · リアルタイム在庫＆規格外" : "Step 02 · Live Surplus & Stock"}
            </span>
            <span className="furrow-chip furrow-chip--green furrow-num">
              {activeCount}/{items.length} {locale === "ja" ? "品目供給中" : "active"} ·{" "}
              {totalRescuedG.toLocaleString()}g {locale === "ja" ? "救済可能" : "rescuable"}
            </span>
          </div>
          <h1 className="text-2xl sm:text-4xl">
            {locale === "ja"
              ? "芝浦工大 大宮周辺 · 期限間近＆規格外フィード"
              : "SIT Omiya Area · Near-Expiry & Surplus Feed"}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--color-muted)] max-w-2xl">
            {locale === "ja"
              ? "周辺スーパー・コンビニの期限2〜3日以内の食材と見沼田んぼ農家の規格外野菜をリアルタイム連携。在庫切替はTrack AのAI献立に即時反映されます。"
              : "Connects supermarkets & konbini near-expiry (≤2–3 days) stock and Minuma farm surplus around SIT Omiya Campus. Toggles update Track A's Morning AI."}
          </p>
        </div>

        <Link href="/planner" className="furrow-btn furrow-btn--primary shrink-0 self-start">
          <Sparkles className="w-4 h-4" />
          <span>{locale === "ja" ? "AI献立で確認 →" : "Test in Morning AI →"}</span>
        </Link>
      </div>

      {error && (
        <div className="p-3 rounded-[8px] border border-[var(--color-rule)] bg-[#fce8e6] text-xs text-[var(--color-ink)]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="furrow-sheet p-8 text-center text-sm text-[var(--color-muted)]">
          {locale === "ja" ? "供給フィードを読み込み中..." : "Loading live surplus feed..."}
        </div>
      ) : (
        <div className="space-y-6">
          {renderSection(
            "Minuma Local Farmers · Imperfect & Surplus Produce",
            "見沼田んぼ 地元農家の規格外・余剰野菜",
            <Leaf className="w-4 h-4 text-[var(--color-accent)]" />,
            farmerItems
          )}

          {renderSection(
            "Supermarkets & Konbini · Near-Expiry (≤2–3 Days) Stock",
            "周辺スーパー・コンビニの期限間近品（2〜3日以内）",
            <Store className="w-4 h-4 text-[var(--color-accent)]" />,
            marketItems
          )}
        </div>
      )}

      <section className="space-y-3 pt-2">
        <h2 className="text-xl sm:text-2xl">
          {locale === "ja"
            ? "芝浦工大 大宮キャンパス・提携店・駅ロッカー配置図"
            : "SIT Omiya Campus, Partner Stores & Station Lockers"}
        </h2>
        <NasuSurveyMap supplyItems={items} />
      </section>
    </div>
  );
}
