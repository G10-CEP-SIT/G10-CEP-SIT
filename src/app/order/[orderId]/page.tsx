"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import {
  BookOpen,
  CheckCircle2,
  Leaf,
  Lock,
  MessageCircle,
  Package,
  ShoppingBasket,
  Sparkles,
  Store,
  Truck,
  Users,
} from "lucide-react";
import {
  ALLERGY_OPTIONS,
  getKitById,
  getProduceBySlug,
  type FamilyProfile,
  type FulfillmentMethod,
} from "@/data/nasu-catalog";
import { useApp } from "@/components/AppProvider";
import { t } from "@/lib/i18n";
import type { MealKitOrder, OrderStatus } from "@/lib/store";

function inferMethod(ord: MealKitOrder): FulfillmentMethod {
  if (ord.fulfillmentMethod) return ord.fulfillmentMethod;
  if (ord.lockerId) return "locker";
  if (ord.takeawayCounterId) return "takeaway";
  return "delivery";
}

export default function OrderDinnerStoryPage() {
  const params = useParams<{ orderId: string }>();
  const { locale, session } = useApp();
  const [order, setOrder] = useState<MealKitOrder | null>(null);
  const [family, setFamily] = useState<FamilyProfile | null>(null);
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

  useEffect(() => {
    const query = session?.familyId
      ? `?familyId=${encodeURIComponent(session.familyId)}`
      : "";
    fetch(`/api/family${query}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d.ok && d.family) setFamily(d.family);
      })
      .catch(() => {});
  }, [session?.familyId]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-[var(--color-muted)]">
        {locale === "ja" ? "注文記録を読み込み中..." : "Loading your Sorotte pickup pass..."}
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

  const method = inferMethod(order);
  const kits = order.kitIds
    .map((id) => getKitById(id))
    .filter((k): k is NonNullable<typeof k> => Boolean(k));

  const stages: { key: OrderStatus; label: { en: string; ja: string }; icon: typeof CheckCircle2 }[] =
    method === "locker"
      ? [
          {
            key: "received",
            label: { en: "Order confirmed", ja: "注文確定" },
            icon: CheckCircle2,
          },
          {
            key: "collected",
            label: { en: "Collected from stores & farms", ja: "店舗・農家回収済" },
            icon: ShoppingBasket,
          },
          {
            key: "packing",
            label: { en: "Prepped at Omiya Hub", ja: "大宮拠点で調理パック化" },
            icon: Package,
          },
          {
            key: "in_locker",
            label: { en: "Ready in Refrigerated Locker", ja: "冷蔵ロッカー受取可" },
            icon: Lock,
          },
        ]
      : method === "takeaway"
      ? [
          {
            key: "received",
            label: { en: "Order confirmed", ja: "注文確定" },
            icon: CheckCircle2,
          },
          {
            key: "collected",
            label: { en: "Collected from stores & farms", ja: "店舗・農家回収済" },
            icon: ShoppingBasket,
          },
          {
            key: "packing",
            label: { en: "Prepped at Omiya Hub", ja: "大宮拠点で調理パック化" },
            icon: Package,
          },
          {
            key: "ready_pickup",
            label: { en: "Ready at Supplier Counter", ja: "店頭カウンター受取可" },
            icon: Store,
          },
        ]
      : [
          {
            key: "received",
            label: { en: "Order confirmed", ja: "注文確定" },
            icon: CheckCircle2,
          },
          {
            key: "collected",
            label: { en: "Collected from stores & farms", ja: "店舗・農家回収済" },
            icon: ShoppingBasket,
          },
          {
            key: "packing",
            label: { en: "Prepped at Omiya Hub", ja: "大宮拠点で調理パック化" },
            icon: Package,
          },
          {
            key: "dispatched",
            label: { en: "Out for Chilled Delivery", ja: "冷蔵宅配で配達中" },
            icon: Truck,
          },
          {
            key: "delivered",
            label: { en: "Delivered to Door", ja: "ご自宅へ配達完了" },
            icon: CheckCircle2,
          },
        ];

  const activeStageIdx = Math.max(
    0,
    stages.findIndex((s) => s.key === order.status)
  );

  const familyAllergies = Array.from(
    new Set(family?.members.flatMap((m) => m.allergies) ?? [])
  );

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-6 sm:py-10 space-y-8">
      {/* Live Pass & Fulfillment Tracker */}
      <section className="furrow-entry">
        <div className="bg-[var(--color-ink)] text-[var(--color-paper-2)] px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="furrow-num text-xs bg-[var(--color-accent)] text-[var(--color-ink)] px-2 py-0.5 rounded-[4px] font-medium">
              {order.orderCode}
            </span>
            <span className="text-sm font-medium">
              {method === "locker"
                ? locale === "ja"
                  ? "Step 07 · 冷蔵ロッカー受取パス"
                  : "Step 07 · Refrigerated Locker Pass"
                : method === "takeaway"
                ? locale === "ja"
                  ? "Step 07 · 店舗・拠点受取チケット"
                  : "Step 07 · Supplier Take-away Pass"
                : locale === "ja"
                ? "Step 07 · 冷蔵宅配リアルタイム追跡"
                : "Step 07 · Chilled Delivery Tracker"}
            </span>
          </div>
          <Link
            href="/kitchen"
            className="text-xs underline underline-offset-2 opacity-90 hover:opacity-100"
          >
            {locale === "ja"
              ? "スタッフ画面でステータス更新 →"
              : "Update status in Kitchen board →"}
          </Link>
        </div>

        <div className="p-5 sm:p-6 bg-[var(--color-sheet)] space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                {typeof order.wasteSavedG === "number" && (
                  <span className="furrow-chip furrow-chip--green furrow-num">
                    <Leaf className="w-3.5 h-3.5" />
                    -{order.wasteSavedG}g{" "}
                    {locale === "ja" ? "食品ロス削減" : "food waste rescued"}
                  </span>
                )}
                <span className="furrow-chip furrow-num">
                  {order.deliveryDate} · {order.deliverySlot}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl">
                {locale === "ja"
                  ? `${order.customerName}様の半調理パック`
                  : `Ready-to-cook pack for ${order.customerName}`}
              </h1>
              <p className="furrow-num text-xs text-[var(--color-muted)]">
                ¥{order.totalJpy.toLocaleString()} · {order.address}
                {order.deliveryInstruction ? ` (${order.deliveryInstruction})` : ""}
              </p>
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

          {/* Branch-Specific Hero Card: Locker PIN/QR | Delivery Courier | Takeaway Ticket */}
          {method === "locker" && (
            <div className="rounded-[12px] border border-[var(--color-ink)] bg-[var(--color-paper)] p-5 flex flex-col sm:flex-row items-center justify-between gap-5">
              <div className="space-y-2 text-center sm:text-left">
                <span className="furrow-chip furrow-chip--accent">
                  <Lock className="w-3.5 h-3.5" />
                  {locale === "ja" ? "駅・店舗 冷蔵ロッカー" : "Refrigerated Self-Service Locker"}
                </span>
                <div className="text-lg font-medium text-[var(--color-ink)]">
                  {order.lockerName ?? order.address}
                </div>
                {order.status === "in_locker" && order.lockerPin ? (
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 pt-1">
                    <div className="px-3.5 py-2 rounded-[8px] bg-[var(--color-ink)] text-[var(--color-paper-2)]">
                      <span className="text-[10px] uppercase tracking-wider block opacity-75">
                        {locale === "ja" ? "ロッカー番号" : "Box"}
                      </span>
                      <span className="furrow-display text-2xl furrow-num">
                        {order.lockerBoxCode ?? "B-01"}
                      </span>
                    </div>
                    <div className="px-4 py-2 rounded-[8px] bg-[var(--color-accent)] text-[var(--color-accent-ink)] border border-[var(--color-ink)]">
                      <span className="text-[10px] uppercase tracking-wider block opacity-80">
                        {locale === "ja" ? "6桁 解錠PIN" : "6-Digit Unlock PIN"}
                      </span>
                      <span className="furrow-display text-2xl furrow-num tracking-widest">
                        {order.lockerPin}
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-[var(--color-muted)]">
                    {locale === "ja"
                      ? "大宮拠点で調理・ロッカー格納が完了すると、6桁の解錠PINとQRコードがここに表示されます。"
                      : "Your 6-digit unlock PIN and locker box # will appear here automatically once loaded by Kitchen ops."}
                  </p>
                )}
              </div>

              <div className="bg-[var(--color-sheet)] p-3 rounded-[10px] border border-[var(--color-ink)] shrink-0">
                <QRCodeSVG
                  value={`SOROTTE|LOCKER|${order.orderCode}|${order.lockerBoxCode ?? "PENDING"}|${order.lockerPin ?? "000000"}`}
                  size={120}
                  bgColor="#fdfcf9"
                  fgColor="#26221e"
                  level="M"
                />
              </div>
            </div>
          )}

          {method === "takeaway" && (
            <div className="rounded-[12px] border border-[var(--color-ink)] bg-[var(--color-paper)] p-5 flex flex-col sm:flex-row items-center justify-between gap-5">
              <div className="space-y-2 text-center sm:text-left">
                <span className="furrow-chip furrow-chip--accent">
                  <Store className="w-3.5 h-3.5" />
                  {locale === "ja" ? "提携店・拠点テイクアウト" : "Supplier Counter Take-away"}
                </span>
                <div className="text-lg font-medium text-[var(--color-ink)]">
                  {order.takeawayCounterName ?? order.address}
                </div>
                {order.status === "ready_pickup" && order.pickupCode ? (
                  <div className="inline-block px-4 py-2 rounded-[8px] bg-[var(--color-accent)] text-[var(--color-accent-ink)] border border-[var(--color-ink)]">
                    <span className="text-[10px] uppercase tracking-wider block opacity-80">
                      {locale === "ja" ? "店頭受取番号" : "Counter Claim Code"}
                    </span>
                    <span className="furrow-display text-2xl furrow-num tracking-wider">
                      {order.pickupCode}
                    </span>
                  </div>
                ) : (
                  <p className="text-xs text-[var(--color-muted)]">
                    {locale === "ja"
                      ? "カウンターでの受取準備が整うと、ここに受取番号とQRが表示されます。"
                      : "Your counter claim code will appear here once packed and ready at the supplier stand."}
                  </p>
                )}
              </div>

              <div className="bg-[var(--color-sheet)] p-3 rounded-[10px] border border-[var(--color-ink)] shrink-0">
                <QRCodeSVG
                  value={`SOROTTE|TAKEAWAY|${order.orderCode}|${order.pickupCode ?? "PENDING"}`}
                  size={120}
                  bgColor="#fdfcf9"
                  fgColor="#26221e"
                  level="M"
                />
              </div>
            </div>
          )}

          {method === "delivery" && (
            <div className="rounded-[12px] border border-[var(--color-ink)] bg-[var(--color-paper)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <span className="furrow-chip furrow-chip--accent">
                  <Truck className="w-3.5 h-3.5" />
                  {locale === "ja" ? "冷蔵宅配サービス" : "Chilled Local Delivery"}
                </span>
                <div className="text-lg font-medium text-[var(--color-ink)]">
                  {order.address}
                </div>
                <p className="text-xs text-[var(--color-muted)]">
                  {locale === "ja" ? "受取指定：" : "Drop-off: "}
                  <strong className="text-[var(--color-ink)]">
                    {order.deliveryInstruction || "Leave at door (Oki-hai)"}
                  </strong>{" "}
                  · {order.deliverySlot}
                </p>
              </div>
              <span className="furrow-chip furrow-chip--green shrink-0">
                {order.status === "delivered"
                  ? locale === "ja"
                    ? "配達完了"
                    : "Delivered"
                  : order.status === "dispatched"
                  ? locale === "ja"
                    ? "配達員が向かっています"
                    : "Courier en route"
                  : locale === "ja"
                  ? "調理・発送準備中"
                  : "Preparing chilled courier"}
              </span>
            </div>
          )}

          {/* Live 4/5-Step Progress Bar Synced with /kitchen */}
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
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="text-xs sm:text-sm font-medium">{t(st.label, locale)}</span>
                </div>
              );
            })}
          </div>

          {/* Saved Family Preferences Reminder & Quick Edit */}
          {family && (
            <div className="p-3.5 rounded-[8px] border border-[var(--color-rule)] bg-[var(--color-paper-2)] flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <Users className="w-3.5 h-3.5 text-[var(--color-muted)]" />
                <span className="text-[var(--color-muted)]">
                  {locale === "ja" ? "適用中の家族設定：" : "Saved family preferences:"}
                </span>
                <span className="font-medium text-[var(--color-ink)]">
                  {family.familyName}
                </span>
                {familyAllergies.map((aid) => {
                  const opt = ALLERGY_OPTIONS.find((o) => o.id === aid);
                  return (
                    <span key={aid} className="furrow-chip !py-0">
                      {locale === "ja" ? "除外 " : "No "}
                      {opt ? t(opt.label, locale) : aid}
                    </span>
                  );
                })}
              </div>
              <Link href="/family" className="font-medium underline">
                {locale === "ja" ? "好みを編集 →" : "Edit preferences →"}
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Dinner Story Cards + Step-by-Step Recipe Sheets + Source References */}
      {kits.map((kit) => {
        const refProduce = kit.produceSlugs
          .map((slug) => getProduceBySlug(slug))
          .filter((p): p is NonNullable<typeof p> => Boolean(p));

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

            {/* Pre-Portioned Ingredients, Recipe References & 4-Step Guide */}
            <div className="lg:col-span-7 furrow-sheet p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-2xl">{t(kit.name, locale)}</h2>
                <span className="furrow-num text-xs px-2.5 py-1 rounded bg-[var(--color-paper-3)]">
                  {kit.prepMinutes} min · {kit.servings} serv
                </span>
              </div>

              <div>
                <h3 className="text-sm font-medium text-[var(--color-muted)] mb-2">
                  {locale === "ja" ? "同梱されている大宮・見沼食材" : "Included in your ready-to-cook pack"}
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

              {refProduce.length > 0 && (
                <div className="pt-3 border-t border-[var(--color-rule)] space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-muted)]">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>
                      {locale === "ja"
                        ? "レシピ参考資料・食材ストーリー"
                        : "Recipe source & ingredient reference"}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {refProduce.map((prod) => (
                      <Link
                        key={prod.slug}
                        href={`/produce/${prod.slug}`}
                        className="furrow-btn furrow-btn--sm"
                      >
                        {prod.code} · {t(prod.name, locale)} →
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
