"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Bell,
  CheckCircle2,
  Lock,
  Package,
  ShoppingBasket,
  Sprout,
  Store,
  Truck,
} from "lucide-react";
import {
  DEFAULT_SUPPLY_ITEMS,
  getKitById,
  getKitSuppliers,
  getKitSupplyMeta,
  getOrderDestinationLabel,
  resolveFulfillmentType,
  type SupplyItem,
} from "@/data/nasu-catalog";
import { useApp } from "@/components/AppProvider";
import { t, UI_COPY } from "@/lib/i18n";
import type { MealKitOrder, OrderStatus, SystemNotification } from "@/lib/store";

export default function KitchenBoardPage() {
  const { locale, markNotificationsRead, refreshNotifications } = useApp();
  const [orders, setOrders] = useState<MealKitOrder[]>([]);
  const [notifications, setNotifications] = useState<SystemNotification[]>([]);
  const [supplyItems, setSupplyItems] = useState<SupplyItem[]>(DEFAULT_SUPPLY_ITEMS);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    try {
      const [ordRes, supRes] = await Promise.all([
        fetch("/api/orders", { cache: "no-store" }),
        fetch("/api/supply", { cache: "no-store" }),
      ]);
      if (ordRes.ok) {
        const d = await ordRes.json();
        if (d.ok) {
          setOrders(d.orders ?? []);
          setNotifications(d.notifications ?? []);
        }
      }
      if (supRes.ok) {
        const s = await supRes.json();
        if (s.ok && Array.isArray(s.items)) {
          setSupplyItems(s.items);
        }
      }
    } catch {
      // ignore poll error
    }
  }, []);

  useEffect(() => {
    loadAll();
    markNotificationsRead();
    const timer = setInterval(loadAll, 2500);
    return () => clearInterval(timer);
  }, [loadAll, markNotificationsRead]);

  const setStatus = async (orderId: string, status: OrderStatus) => {
    setUpdatingId(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        await loadAll();
        await refreshNotifications();
      }
    } finally {
      setUpdatingId(null);
    }
  };

  // Aggregate confirmed active orders into Partner Store vs Farmer sourcing picklists
  const picklists = useMemo(() => {
    const counts = new Map<string, number>();
    const activeOrders = orders.filter(
      (o) =>
        o.status === "received" ||
        o.status === "collected" ||
        o.status === "packing"
    );
    activeOrders.forEach((ord) => {
      ord.kitIds.forEach((kid) => {
        getKitSupplyMeta(kid).supplyIds.forEach((sid) => {
          counts.set(sid, (counts.get(sid) ?? 0) + 1);
        });
      });
    });

    const farmerList: { item: SupplyItem; qty: number }[] = [];
    const storeList: { item: SupplyItem; qty: number }[] = [];

    counts.forEach((qty, sid) => {
      const item = supplyItems.find((s) => s.id === sid);
      if (!item) return;
      if (item.sourceType === "farmer_surplus") farmerList.push({ item, qty });
      else storeList.push({ item, qty });
    });

    return { farmerList, storeList };
  }, [orders, supplyItems]);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <div className="furrow-sheet p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="furrow-chip furrow-chip--accent">
              {locale === "ja" ? "市場スタッフ＆シェアキッチン" : "Shared kitchen & staff ops"}
            </span>
            <span className="furrow-chip furrow-chip--green">
              {locale === "ja" ? "システム通知モード" : "In-app system notifications"}
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl mt-3">{t(UI_COPY.kitchen.title, locale)}</h1>
          <p className="text-sm text-[var(--color-muted)] mt-1.5 max-w-2xl">
            {t(UI_COPY.kitchen.sub, locale)}
          </p>
        </div>

        <Link href="/checkout" className="furrow-btn furrow-btn--primary shrink-0 self-start">
          {locale === "ja" ? "テスト注文を作成" : "Place test order"}
        </Link>
      </div>

      {/* Aggregated Sourcing Picklists (Stores vs Farmers) */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          {
            titleEn: "Supermarket & Konbini Pickup (Near-Expiry)",
            titleJa: "スーパー・コンビニ回収リスト（期限間近）",
            emptyEn: "No active store items queued.",
            emptyJa: "現在回収待ちの店舗食材はありません。",
            icon: Store,
            rows: picklists.storeList,
          },
          {
            titleEn: "Local Farmer Surplus Pickup",
            titleJa: "地元農家・直売所からの規格外野菜回収",
            emptyEn: "No active farm surplus items queued.",
            emptyJa: "現在回収待ちの農家食材はありません。",
            icon: Sprout,
            rows: picklists.farmerList,
          },
        ].map((panel) => {
          const Icon = panel.icon;
          return (
            <div key={panel.titleEn} className="furrow-entry">
              <div className="bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-on-surface)] border-b border-[var(--md-sys-color-outline-variant)]/60 px-4 py-2.5 flex items-center justify-between text-xs font-medium">
                <span className="flex items-center gap-1.5">
                  <Icon className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                  {locale === "ja" ? panel.titleJa : panel.titleEn}
                </span>
                <span className="furrow-num">{panel.rows.length} items</span>
              </div>
              <div className="p-4 bg-[var(--color-sheet)] furrow-ruled text-xs">
                {panel.rows.length === 0 ? (
                  <p className="text-[var(--color-muted)]">
                    {locale === "ja" ? panel.emptyJa : panel.emptyEn}
                  </p>
                ) : (
                  panel.rows.map(({ item, qty }) => (
                    <div
                      key={item.id}
                      className="py-2 flex items-center justify-between gap-2"
                    >
                      <div>
                        <span className="font-medium text-[var(--color-ink)]">
                          {t(item.name, locale)}
                        </span>
                        <span className="block text-[11px] text-[var(--color-muted)]">
                          {t(item.sourceName, locale)} · {item.unit}
                        </span>
                      </div>
                      <span className="furrow-chip furrow-chip--accent furrow-num">
                        ×{qty} {locale === "ja" ? "パック" : "packs"}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-4">
          <h2 className="text-2xl">
            {locale === "ja" ? "チルド発送キュー" : "Chilled meal kit queue"}{" "}
            <span className="furrow-num text-base text-[var(--color-muted)]">
              ({orders.length})
            </span>
          </h2>

          {orders.length === 0 ? (
            <div className="furrow-sheet p-6 text-sm text-[var(--color-muted)]">
              {t(UI_COPY.kitchen.empty, locale)}
            </div>
          ) : (
            orders.map((ord) => {
              const kits = ord.kitIds
                .map((id) => getKitById(id))
                .filter((k): k is NonNullable<typeof k> => Boolean(k));
              const suppliers = Array.from(
                new Map(
                  kits
                    .flatMap((k) => getKitSuppliers(k.id))
                    .map((s) => [s.id, s])
                ).values()
              );
              const mode = resolveFulfillmentType(ord);
              const destinationLabel = getOrderDestinationLabel(ord, locale);
              const modeLabel =
                mode === "locker"
                  ? locale === "ja"
                    ? "冷蔵ロッカー受取"
                    : "Locker pickup"
                  : mode === "takeaway"
                    ? locale === "ja"
                      ? "スーパー店頭受取"
                      : "Supermarket take-away"
                    : locale === "ja"
                      ? "宅配サービス"
                      : "Delivery service";

              return (
                <article key={ord.id} className="furrow-entry">
                  <div className="bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-on-surface)] border-b border-[var(--md-sys-color-outline-variant)]/60 px-5 py-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="furrow-chip furrow-chip--accent furrow-num text-xs font-semibold whitespace-nowrap">
                        {ord.orderCode}
                      </span>
                      <span className="text-sm font-medium">{ord.customerName}</span>
                    </div>
                    <span className="furrow-num text-xs">
                      ¥{ord.totalJpy.toLocaleString()} · {ord.deliveryDate}{" "}
                      {ord.deliverySlot}
                    </span>
                  </div>

                  <div className="p-5 bg-[var(--color-sheet)] space-y-4">
                    <div className="furrow-ruled">
                      {kits.map((k) => (
                        <div
                          key={k.id}
                          className="py-2 flex items-center justify-between text-sm"
                        >
                          <span className="font-medium">{t(k.name, locale)}</span>
                          <span className="furrow-num text-xs text-[var(--color-muted)]">
                            {k.code} · {k.servings} serv
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="furrow-chip furrow-chip--accent !py-0.5">
                        {modeLabel}
                      </span>
                      <span className="text-[var(--color-muted)]">
                        {destinationLabel}
                        {ord.deliveryInstruction ? ` (${ord.deliveryInstruction})` : ""}
                      </span>
                      {ord.lockerPin && (
                        <span className="furrow-num font-medium px-2 py-0.5 rounded bg-[var(--color-accent-soft)] border border-[var(--color-rule)]">
                          {ord.lockerBoxCode} · PIN {ord.lockerPin}
                        </span>
                      )}
                      {ord.pickupCode && (
                        <span className="furrow-num font-medium px-2 py-0.5 rounded bg-[var(--color-accent-soft)] border border-[var(--color-rule)]">
                          {ord.pickupCode}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="text-[var(--color-muted)] font-medium">
                        {locale === "ja"
                          ? "食材回収先（農家・スーパー）："
                          : "Source farmers & supermarkets:"}
                      </span>
                      {suppliers.map((sup) => (
                        <span
                          key={sup.id}
                          className={`furrow-chip !py-0.5 ${sup.sourceType === "supermarket"
                            ? "furrow-chip--soft"
                            : "furrow-chip--green"
                            }`}
                        >
                          {t(sup.sourceName, locale)} ({t(sup.name, locale)})
                        </span>
                      ))}
                    </div>

                    {ord.familyNote && (
                      <p className="text-xs bg-[var(--color-paper)] p-3 rounded-[6px] border border-[var(--color-rule)]">
                        {locale === "ja" ? "メモ：" : "Family note: "}
                        {ord.familyNote}
                      </p>
                    )}

                    <div className="pt-2 border-t border-[var(--color-rule)] flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={updatingId === ord.id}
                          onClick={() => setStatus(ord.id, "received")}
                          className={`furrow-btn furrow-btn--sm ${ord.status === "received" ? "furrow-btn--primary" : ""
                            }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {locale === "ja" ? "受付済" : "Received"}
                        </button>
                        <button
                          type="button"
                          disabled={updatingId === ord.id}
                          onClick={() => setStatus(ord.id, "collected")}
                          className={`furrow-btn furrow-btn--sm ${ord.status === "collected" ? "furrow-btn--primary" : ""
                            }`}
                        >
                          <ShoppingBasket className="w-3.5 h-3.5" />
                          {locale === "ja" ? "食材回収済" : "Sourced"}
                        </button>
                        <button
                          type="button"
                          disabled={updatingId === ord.id}
                          onClick={() => setStatus(ord.id, "packing")}
                          className={`furrow-btn furrow-btn--sm ${ord.status === "packing" ? "furrow-btn--primary" : ""
                            }`}
                        >
                          <Package className="w-3.5 h-3.5" />
                          {locale === "ja" ? "小分け梱包中" : "Packing"}
                        </button>
                        {mode === "delivery" ? (
                          <>
                            <button
                              type="button"
                              disabled={updatingId === ord.id}
                              onClick={() => setStatus(ord.id, "dispatched")}
                              className={`furrow-btn furrow-btn--sm ${ord.status === "dispatched" ? "furrow-btn--primary" : ""
                                }`}
                            >
                              <Truck className="w-3.5 h-3.5" />
                              {locale === "ja" ? "クール便発送済" : "Dispatch courier"}
                            </button>
                            <button
                              type="button"
                              disabled={updatingId === ord.id}
                              onClick={() => setStatus(ord.id, "delivered")}
                              className={`furrow-btn furrow-btn--sm ${ord.status === "delivered" ? "furrow-btn--primary" : ""
                                }`}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              {locale === "ja" ? "配達完了" : "Delivered"}
                            </button>
                          </>
                        ) : mode === "locker" ? (
                          <button
                            type="button"
                            disabled={updatingId === ord.id}
                            onClick={() => setStatus(ord.id, "in_locker")}
                            className={`furrow-btn furrow-btn--sm ${ord.status === "in_locker" ? "furrow-btn--primary" : ""
                              }`}
                          >
                            <Lock className="w-3.5 h-3.5" />
                            {locale === "ja" ? "冷蔵ロッカー収納" : "Load locker"}
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={updatingId === ord.id}
                            onClick={() => setStatus(ord.id, "ready_pickup")}
                            className={`furrow-btn furrow-btn--sm ${ord.status === "ready_pickup" || ord.status === "in_locker"
                              ? "furrow-btn--primary"
                              : ""
                              }`}
                          >
                            <Store className="w-3.5 h-3.5" />
                            {locale === "ja" ? "店頭受取準備完了" : "Ready at counter"}
                          </button>
                        )}
                      </div>

                      <Link
                        href={`/order/${ord.id}`}
                        className="text-xs font-medium underline"
                      >
                        {locale === "ja" ? "家族用ページ →" : "Family tracker →"}
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>

        <aside className="lg:col-span-4 space-y-4">
          <h2 className="text-2xl flex items-center gap-2">
            <Bell className="w-5 h-5" />
            {locale === "ja" ? "通知ログ" : "Alert stream"}
          </h2>

          <div className="furrow-sheet p-4 space-y-3">
            {notifications.length === 0 ? (
              <p className="text-xs text-[var(--color-muted)]">
                {locale === "ja"
                  ? "まだイベントはありません。"
                  : "No system events recorded yet."}
              </p>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className="p-3 rounded-[8px] bg-[var(--color-paper)] border border-[var(--color-rule)] border-l-4 border-l-[var(--color-accent)]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[var(--color-ink)]">
                      {locale === "ja" ? n.titleJa : n.titleEn}
                    </span>
                    <span className="furrow-num text-[10px] text-[var(--color-muted)]">
                      {new Date(n.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--color-muted)] mt-1">
                    {locale === "ja" ? n.bodyJa : n.bodyEn}
                  </p>
                </div>
              ))
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
