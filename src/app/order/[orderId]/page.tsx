"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import {
  CheckCircle2,
  Leaf,
  Lock,
  MapPin,
  MessageCircle,
  Package,
  ShoppingBasket,
  Sparkles,
  Store,
  Truck,
} from "lucide-react";
import {
  getKitById,
  getKitSuppliers,
  getLockerById,
  getOrderDestinationLabel,
  getSupermarketById,
  resolveFulfillmentType,
} from "@/data/nasu-catalog";
import { useApp } from "@/components/AppProvider";
import { t } from "@/lib/i18n";
import type { MealKitOrder } from "@/lib/store";

export default function OrderDinnerStoryPage() {
  const params = useParams<{ orderId: string }>();
  const { locale } = useApp();
  const [order, setOrder] = useState<MealKitOrder | null>(null);
  const [loading, setLoading] = useState(true);

  const loadOrder = useCallback(async () => {
    try {
      const res = await fetch(`/api/orders/${params.orderId}`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const d = await res.json();
      if (d.ok && d.order) setOrder(d.order);
    } finally {
      setLoading(false);
    }
  }, [params.orderId]);

  useEffect(() => {
    loadOrder();
    const timer = setInterval(loadOrder, 2500);
    return () => clearInterval(timer);
  }, [loadOrder]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-[var(--color-muted)]">
        {locale === "ja" ? "注文記録を読み込み中..." : "Loading your Nasu kit sheet..."}
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="furrow-sheet p-8 space-y-4">
          <h1 className="text-2xl">
            {locale === "ja" ? "注文が見つかりません" : "Order not found"}
          </h1>
          <Link href="/planner" className="furrow-btn furrow-btn--primary">
            {locale === "ja" ? "AIプランナーへ" : "Go to AI Planner"}
          </Link>
        </div>
      </div>
    );
  }

  const kits = order.kitIds
    .map((id) => getKitById(id))
    .filter((k): k is NonNullable<typeof k> => Boolean(k));

  const mode = resolveFulfillmentType(order);
  const locker = order.lockerId ? getLockerById(order.lockerId) : undefined;
  const supermarket = order.supermarketId
    ? getSupermarketById(order.supermarketId)
    : undefined;
  const destinationLabel = getOrderDestinationLabel(order, locale);

  const finalStage =
    mode === "delivery"
      ? {
          key: "dispatched" as const,
          label: { en: "Chilled courier on the way", ja: "クール冷蔵便で配送中" },
          icon: Truck,
        }
      : mode === "locker"
      ? {
          key: "in_locker" as const,
          label: { en: "Ready in refrigerated locker", ja: "冷蔵ロッカーで受取可能" },
          icon: Lock,
        }
      : {
          key: "in_locker" as const,
          label: { en: "Ready at supermarket counter", ja: "スーパー店頭で受取可能" },
          icon: Store,
        };

  const stages = [
    {
      key: "received",
      label: { en: "Order received", ja: "注文受付済" },
      icon: CheckCircle2,
    },
    {
      key: "collected",
      label: { en: "Farmers & markets sourced", ja: "農家・スーパーから食材回収" },
      icon: ShoppingBasket,
    },
    {
      key: "packing",
      label: { en: "Same-day factory packing", ja: "当日工場で梱包・下ごしらえ" },
      icon: Package,
    },
    finalStage,
  ] as const;

  const matchedIdx = stages.findIndex((s) => s.key === order.status);
  const activeStageIdx =
    matchedIdx >= 0
      ? matchedIdx
      : order.status === "dispatched" || order.status === "in_locker"
      ? stages.length - 1
      : 0;

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      {/* Live Chilled Delivery Tracker */}
      <section className="furrow-entry">
        <div className="bg-[var(--color-ink)] text-[var(--color-paper-2)] px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="furrow-num text-xs bg-[var(--color-accent)] text-[var(--color-ink)] px-2 py-0.5 rounded-[4px] font-medium whitespace-nowrap shrink-0">
              {order.orderCode}
            </span>
            <span className="text-sm font-medium">
              {locale === "ja"
                ? "Step 04 · 調理＆食卓ストーリーシート"
                : "Step 04 · Cook, dinner stories & reorder"}
            </span>
          </div>
          <Link
            href="/kitchen"
            className="text-xs underline underline-offset-2 opacity-90 hover:opacity-100"
          >
            {locale === "ja"
              ? "スタッフ画面でステータス変更 →"
              : "Update status in Kitchen board →"}
          </Link>
        </div>

        <div className="p-6 bg-[var(--color-sheet)] space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h1 className="text-2xl sm:text-3xl">
                {locale === "ja"
                  ? `${order.customerName}様の那須ボックスを受け付けました`
                  : `Nasu box confirmed for ${order.customerName}`}
              </h1>
              <p className="furrow-num text-xs text-[var(--color-muted)] mt-1">
                {order.deliveryDate} · {order.deliverySlot} · ¥
                {order.totalJpy.toLocaleString()} ({destinationLabel})
              </p>
              {typeof order.wasteSavedG === "number" && (
                <span className="furrow-chip furrow-chip--green mt-2 text-xs">
                  <Leaf className="w-3.5 h-3.5" />
                  {order.wasteSavedG} g{" "}
                  {locale === "ja" ? "フードロス削減達成" : "surplus rescued"}
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href={`/feedback?kit=${encodeURIComponent(order.kitIds[0] ?? "")}&order=${order.id}`}
                className="furrow-btn furrow-btn--primary furrow-btn--sm"
              >
                {locale === "ja" ? "食後の感想を送る →" : "Finished eating? Rate taste →"}
              </Link>
              <Link href="/planner" className="furrow-btn furrow-btn--sm">
                <Sparkles className="w-4 h-4" />
                {locale === "ja" ? "次の献立を相談" : "Plan next dinner"}
              </Link>
            </div>
          </div>

          {/* 4-Step Live Progress Synced with /kitchen */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {stages.map((st, idx) => {
              const Icon = st.icon;
              const done = idx <= activeStageIdx;
              return (
                <div
                  key={st.key}
                  className={`p-3.5 rounded-[8px] border flex items-center gap-3 ${
                    done
                      ? "bg-[var(--color-green-soft)] border-[var(--color-green)] text-[var(--color-ink)]"
                      : "bg-[var(--color-paper)] border-[var(--color-rule)] text-[var(--color-muted)]"
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  <span className="text-sm font-medium">{t(st.label, locale)}</span>
                </div>
              );
            })}
          </div>

          {/* Mode-Specific Pickup / Unlock PIN & Location Card */}
          <div className="p-4 sm:p-5 rounded-[10px] border border-[var(--color-ink)] bg-[var(--color-paper)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="furrow-chip furrow-chip--accent text-xs">
                  {mode === "delivery"
                    ? locale === "ja"
                      ? "1. 宅配サービス"
                      : "1. Delivery service"
                    : mode === "locker"
                    ? locale === "ja"
                      ? "2. 冷蔵ロッカー受取"
                      : "2. Locker pickup service"
                    : locale === "ja"
                    ? "3. スーパー店頭受取"
                    : "3. Supermarket take-away"}
                </span>
                {(locker || supermarket) && (
                  <span className="furrow-num text-xs text-[var(--color-muted)]">
                    {(locker ?? supermarket)!.hours}
                  </span>
                )}
              </div>
              <h2 className="text-lg sm:text-xl font-medium">
                {locker
                  ? t(locker.name, locale)
                  : supermarket
                  ? t(supermarket.name, locale)
                  : order.address}
              </h2>
              <p className="text-xs text-[var(--color-muted)] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                {locker
                  ? t(locker.area, locale)
                  : supermarket
                  ? t(supermarket.area, locale)
                  : locale === "ja"
                  ? "クール冷蔵便でお届け先住所へ直接配送します。"
                  : "Delivered chilled straight to your home address."}
              </p>

              {mode !== "delivery" &&
                (order.status !== "in_locker" || !order.lockerPin) && (
                <p className="text-xs text-[var(--color-ink-2)] pt-1">
                  {locale === "ja"
                    ? "梱包後にキッチン画面で「冷蔵ロッカー収納／店頭準備完了」にすると、受取用QRと6桁番号が表示されます。"
                    : "Your 6-digit pickup code and QR unlock pass will appear once Kitchen ops marks the order ready."}
                </p>
              )}
            </div>

            {mode !== "delivery" &&
              order.status === "in_locker" &&
              order.lockerPin && (
              <div
                data-testid="pickup-pass-card"
                className="flex items-center gap-4 p-3.5 rounded-[8px] bg-[var(--color-sheet)] border border-[var(--color-ink)] shrink-0"
              >
                <QRCodeSVG
                  value={`sorotte:${order.orderCode}:${order.lockerPin}`}
                  size={84}
                  bgColor="#fdfcf9"
                  fgColor="#26221e"
                  level="M"
                />
                <div className="space-y-1">
                  <div className="text-xs text-[var(--color-muted)]">
                    {mode === "locker"
                      ? locale === "ja"
                        ? "ロッカー番号 / 解錠PIN"
                        : "Locker Box / Unlock PIN"
                      : locale === "ja"
                      ? "カウンター / 受取番号"
                      : "Counter / Pickup Code"}
                  </div>
                  <div className="furrow-num text-sm font-medium">
                    {order.lockerBoxCode}
                  </div>
                  <div className="furrow-num text-2xl font-medium tracking-wider text-[var(--color-ink)]">
                    {order.lockerPin}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Dinner Story Cards + Step-by-Step Recipe Sheets */}
      {kits.map((kit) => {
        const suppliers = getKitSuppliers(kit.id);
        return (
        <section key={kit.id} className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Dinner Table Producer Story Card */}
          <div className="lg:col-span-5 furrow-entry">
            <div className="bg-[var(--color-accent)] text-[var(--color-accent-ink)] px-5 py-2.5 border-b border-[var(--color-ink)] text-xs font-medium">
              {locale === "ja" ? "食卓ストーリーカード" : "Dinner table producer story"}
            </div>
            <div className="furrow-notebook p-5 space-y-4">
              <img
                src={kit.image}
                alt={t(kit.name, locale)}
                className="w-full h-40 object-cover rounded-[8px] border border-[var(--color-ink)]"
              />
              <h2 className="text-xl">{t(kit.dinnerTalk.storyTitle, locale)}</h2>
              <p className="text-sm text-[var(--color-ink-2)] leading-relaxed">
                {t(kit.dinnerTalk.storyBody, locale)}
              </p>
              <div className="furrow-sheet p-4 flex items-start gap-2.5">
                <MessageCircle className="w-5 h-5 shrink-0 text-[var(--color-green)] mt-0.5" />
                <div>
                  <div className="text-xs font-medium text-[var(--color-muted)]">
                    {locale === "ja"
                      ? "今夜の親子トークテーマ"
                      : "Dinner talk prompt for kids"}
                  </div>
                  <p className="text-sm font-medium text-[var(--color-ink)] mt-0.5">
                    {t(kit.dinnerTalk.questionForKids, locale)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Pre-Portioned Ingredients & 4-Step Recipe Sheet */}
          <div className="lg:col-span-7 furrow-sheet p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-2xl">{t(kit.name, locale)}</h2>
              <span className="furrow-num text-xs px-2.5 py-1 rounded bg-[var(--color-paper-3)]">
                {kit.prepMinutes} min · {kit.servings} serv
              </span>
            </div>

            {suppliers.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-[var(--color-muted)] mb-2">
                  {locale === "ja"
                    ? "食材の連携元（農家・スーパー）"
                    : "Sourced from local farmers & supermarkets"}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {suppliers.map((sup) => (
                    <span
                      key={sup.id}
                      className={`furrow-chip text-xs ${
                        sup.sourceType === "supermarket"
                          ? "furrow-chip--soft"
                          : "furrow-chip--green"
                      }`}
                    >
                      {t(sup.sourceName, locale)} · {t(sup.name, locale)}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h3 className="text-sm font-medium text-[var(--color-muted)] mb-2">
                {locale === "ja" ? "同梱されている那須食材" : "Included in your chilled box"}
              </h3>
              <div className="furrow-ruled">
                {kit.ingredientsIncluded.map((ing, i) => (
                  <div
                    key={i}
                    className="py-2 flex items-center justify-between gap-2 text-sm"
                  >
                    <span>
                      {t(ing.item, locale)}
                      {ing.origin && (
                        <span className="ml-2 furrow-chip furrow-chip--green !py-0 text-[11px]">
                          {t(ing.origin, locale)}
                        </span>
                      )}
                    </span>
                    <span className="furrow-num text-xs text-[var(--color-muted)] shrink-0">
                      {ing.amount}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-[var(--color-muted)] mb-2">
                {locale === "ja" ? "作り方（4ステップ）" : "4-step cooking guide"}
              </h3>
              <ol className="space-y-2.5">
                {kit.steps.map((step, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm">
                    <span className="furrow-num text-xs w-6 h-6 rounded-[4px] bg-[var(--color-ink)] text-[var(--color-paper-2)] flex items-center justify-center shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <span className="text-[var(--color-ink-2)]">{t(step, locale)}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>
        );
      })}
    </div>
  );
}
