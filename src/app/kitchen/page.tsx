"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Bell,
  CheckCircle2,
  Leaf,
  Lock,
  Package,
  ShoppingBasket,
  Store,
  Truck,
} from "lucide-react";
import {
  DEFAULT_SUPPLY_ITEMS,
  getKitById,
  getKitSupplyMeta,
  type FulfillmentMethod,
  type SupplyItem,
} from "@/data/nasu-catalog";
import { useApp } from "@/components/AppProvider";
import { t, UI_COPY } from "@/lib/i18n";
import type { MealKitOrder, OrderStatus, SystemNotification } from "@/lib/store";

function inferMethod(ord: MealKitOrder): FulfillmentMethod {
  if (ord.fulfillmentMethod) return ord.fulfillmentMethod;
  if (ord.lockerId) return "locker";
  if (ord.takeawayCounterId) return "takeaway";
  return "delivery";
}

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
        const sd = await supRes.json();
        if (sd.ok && Array.isArray(sd.items)) {
          setSupplyItems(sd.items);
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

  // Aggregate confirmed active orders into Partner Store vs Minuma Farmer picklists
  const picklists = useMemo(() => {
    const counts = new Map<string, number>();
    const activeOrders = orders.filter(
      (o) => o.status === "received" || o.status === "collected" || o.status === "packing"
    );
    activeOrders.forEach((ord) => {
      ord.kitIds.forEach((kid) => {
        const meta = getKitSupplyMeta(kid);
        meta.supplyIds.forEach((sid) => {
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

    return { farmerList, storeList, activeCount: activeOrders.length };
  }, [orders, supplyItems]);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <div className="furrow-sheet p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="furrow-chip furrow-chip--accent">
              {locale === "ja"
                ? "大宮拠点 · 当日仕分け＆3形態出荷"
                : "SIT Omiya Hub · Same-day prep & 3-way dispatch"}
            </span>
            <span className="furrow-chip furrow-chip--green">
              {locale === "ja" ? "2.5秒ライブ同期" : "2.5s live sync"}
            </span>
          </div>
          <h1 className="text-2xl sm:text-4xl mt-3">{t(UI_COPY.kitchen.title, locale)}</h1>
          <p className="text-xs sm:text-sm text-[var(--color-muted)] mt-1.5 max-w-2xl">
            {t(UI_COPY.kitchen.sub, locale)}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0 self-start">
          <Link href="/supply" className="furrow-btn furrow-btn--sm">
            {locale === "ja" ? "仕入れ在庫" : "Supply feed"}
          </Link>
          <Link href="/checkout" className="furrow-btn furrow-btn--primary furrow-btn--sm">
            {locale === "ja" ? "テスト注文を作成" : "Place test order"}
          </Link>
        </div>
      </div>

      {/* Aggregated Sourcing Picklists (Stores/Konbini vs Minuma Farmers) */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="furrow-entry">
          <div className="bg-[var(--color-ink)] text-[var(--color-paper-2)] px-4 py-2.5 flex items-center justify-between text-xs font-medium">
            <span className="flex items-center gap-1.5">
              <Store className="w-3.5 h-3.5 text-[var(--color-accent)]" />
              {locale === "ja"
                ? "スーパー・コンビニ回収リスト（期限間近）"
                : "Supermarket & Konbini Pickup (Near-Expiry)"}
            </span>
            <span className="furrow-num">{picklists.storeList.length} items</span>
          </div>
          <div className="p-4 bg-[var(--color-sheet)] furrow-ruled text-xs">
            {picklists.storeList.length === 0 ? (
              <p className="text-[var(--color-muted)]">
                {locale === "ja"
                  ? "現在回収待ちの店舗食材はありません。"
                  : "No active store items queued."}
              </p>
            ) : (
              picklists.storeList.map(({ item, qty }) => (
                <div key={item.id} className="py-2 flex items-center justify-between gap-2">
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

        <div className="furrow-entry">
          <div className="bg-[var(--color-ink)] text-[var(--color-paper-2)] px-4 py-2.5 flex items-center justify-between text-xs font-medium">
            <span className="flex items-center gap-1.5">
              <Leaf className="w-3.5 h-3.5 text-[var(--color-accent)]" />
              {locale === "ja"
                ? "見沼農家 回収リスト（規格外・余剰）"
                : "Minuma Farmer Surplus Pickup List"}
            </span>
            <span className="furrow-num">{picklists.farmerList.length} items</span>
          </div>
          <div className="p-4 bg-[var(--color-sheet)] furrow-ruled text-xs">
            {picklists.farmerList.length === 0 ? (
              <p className="text-[var(--color-muted)]">
                {locale === "ja"
                  ? "現在回収待ちの農家野菜はありません。"
                  : "No active farm surplus queued."}
              </p>
            ) : (
              picklists.farmerList.map(({ item, qty }) => (
                <div key={item.id} className="py-2 flex items-center justify-between gap-2">
                  <div>
                    <span className="font-medium text-[var(--color-ink)]">
                      {t(item.name, locale)}
                    </span>
                    <span className="block text-[11px] text-[var(--color-muted)]">
                      {t(item.sourceName, locale)} · {item.unit}
                    </span>
                  </div>
                  <span className="furrow-chip furrow-chip--green furrow-num">
                    ×{qty} {locale === "ja" ? "パック" : "packs"}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-4">
          <h2 className="text-2xl">
            {locale === "ja" ? "当日調理＆出荷キュー" : "Same-day prep & dispatch queue"}{" "}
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
              const method = inferMethod(ord);
              const kits = ord.kitIds
                .map((id) => getKitById(id))
                .filter((k): k is NonNullable<typeof k> => Boolean(k));

              return (
                <article key={ord.id} className="furrow-entry">
                  <div className="bg-[var(--color-ink)] text-[var(--color-paper-2)] px-5 py-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="furrow-num text-sm font-medium bg-[var(--color-accent)] text-[var(--color-ink)] px-2 py-0.5 rounded-[4px]">
                        {ord.orderCode}
                      </span>
                      <span className="text-sm font-medium">{ord.customerName}</span>
                      <span className="text-[11px] px-2 py-0.5 rounded bg-white/15">
                        {method === "locker"
                          ? locale === "ja"
                            ? "🧊 ロッカー受取"
                            : "🧊 Locker"
                          : method === "takeaway"
                          ? locale === "ja"
                            ? "🏪 店頭受取"
                            : "🏪 Take-away"
                          : locale === "ja"
                          ? "🛵 冷蔵宅配"
                          : "🛵 Delivery"}
                      </span>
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
                      <span className="furrow-chip furrow-chip--green !py-0.5">
                        {ord.address}
                      </span>
                      {ord.deliveryInstruction && (
                        <span className="furrow-chip !py-0.5">
                          {ord.deliveryInstruction}
                        </span>
                      )}
                      {ord.lockerPin && (
                        <span className="furrow-chip furrow-chip--accent furrow-num !py-0.5">
                          {ord.lockerBoxCode} · PIN {ord.lockerPin}
                        </span>
                      )}
                      {ord.pickupCode && (
                        <span className="furrow-chip furrow-chip--accent furrow-num !py-0.5">
                          Code {ord.pickupCode}
                        </span>
                      )}
                    </div>

                    {ord.familyNote && (
                      <p className="text-xs bg-[var(--color-paper)] p-3 rounded-[6px] border border-[var(--color-rule)]">
                        {locale === "ja" ? "メモ：" : "Note: "}
                        {ord.familyNote}
                      </p>
                    )}

                    <div className="pt-2 border-t border-[var(--color-rule)] flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={updatingId === ord.id}
                          onClick={() => setStatus(ord.id, "collected")}
                          className={`furrow-btn furrow-btn--sm ${
                            ord.status === "collected" ? "furrow-btn--primary" : ""
                          }`}
                        >
                          <ShoppingBasket className="w-3.5 h-3.5" />
                          {locale === "ja" ? "1. 食材回収済" : "1. Collected"}
                        </button>
                        <button
                          type="button"
                          disabled={updatingId === ord.id}
                          onClick={() => setStatus(ord.id, "packing")}
                          className={`furrow-btn furrow-btn--sm ${
                            ord.status === "packing" ? "furrow-btn--primary" : ""
                          }`}
                        >
                          <Package className="w-3.5 h-3.5" />
                          {locale === "ja" ? "2. 工場小分け" : "2. Factory prep"}
                        </button>

                        {method === "locker" && (
                          <button
                            type="button"
                            disabled={updatingId === ord.id}
                            onClick={() => setStatus(ord.id, "in_locker")}
                            className={`furrow-btn furrow-btn--sm ${
                              ord.status === "in_locker" ? "furrow-btn--primary" : ""
                            }`}
                          >
                            <Lock className="w-3.5 h-3.5" />
                            {locale === "ja"
                              ? "3. ロッカー格納（PIN発行）"
                              : "3. Load in locker (PIN)"}
                          </button>
                        )}

                        {method === "delivery" && (
                          <>
                            <button
                              type="button"
                              disabled={updatingId === ord.id}
                              onClick={() => setStatus(ord.id, "dispatched")}
                              className={`furrow-btn furrow-btn--sm ${
                                ord.status === "dispatched" ? "furrow-btn--primary" : ""
                              }`}
                            >
                              <Truck className="w-3.5 h-3.5" />
                              {locale === "ja" ? "3. 配達出発" : "3. Out for delivery"}
                            </button>
                            <button
                              type="button"
                              disabled={updatingId === ord.id}
                              onClick={() => setStatus(ord.id, "delivered")}
                              className={`furrow-btn furrow-btn--sm ${
                                ord.status === "delivered" ? "furrow-btn--primary" : ""
                              }`}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              {locale === "ja" ? "4. 配達完了" : "4. Delivered"}
                            </button>
                          </>
                        )}

                        {method === "takeaway" && (
                          <button
                            type="button"
                            disabled={updatingId === ord.id}
                            onClick={() => setStatus(ord.id, "ready_pickup")}
                            className={`furrow-btn furrow-btn--sm ${
                              ord.status === "ready_pickup" ? "furrow-btn--primary" : ""
                            }`}
                          >
                            <Store className="w-3.5 h-3.5" />
                            {locale === "ja"
                              ? "3. 店頭準備完了"
                              : "3. Ready at counter"}
                          </button>
                        )}
                      </div>

                      <Link
                        href={`/order/${ord.id}`}
                        className="text-xs font-medium underline"
                      >
                        {locale === "ja" ? "受取パスを見る →" : "Customer pass →"}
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
