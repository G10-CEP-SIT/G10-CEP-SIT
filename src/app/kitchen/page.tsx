"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Bell, CheckCircle2, Lock, Package, ShoppingBasket, Store, Truck } from "lucide-react";
import {
  getKitById,
  getKitSuppliers,
  getOrderDestinationLabel,
  resolveFulfillmentType,
} from "@/data/nasu-catalog";
import { useApp } from "@/components/AppProvider";
import { t, UI_COPY } from "@/lib/i18n";
import type { MealKitOrder, OrderStatus, SystemNotification } from "@/lib/store";

export default function KitchenBoardPage() {
  const { locale, markNotificationsRead, refreshNotifications } = useApp();
  const [orders, setOrders] = useState<MealKitOrder[]>([]);
  const [notifications, setNotifications] = useState<SystemNotification[]>([]);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    try {
      const ordRes = await fetch("/api/orders", { cache: "no-store" });
      if (ordRes.ok) {
        const d = await ordRes.json();
        if (d.ok) {
          setOrders(d.orders ?? []);
          setNotifications(d.notifications ?? []);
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
                  <div className="bg-[var(--color-ink)] text-[var(--color-paper-2)] px-5 py-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="furrow-num text-sm font-medium bg-[var(--color-accent)] text-[var(--color-ink)] px-2 py-0.5 rounded-[4px]">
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
                      </span>
                      {ord.lockerPin && (
                        <span className="furrow-num font-medium px-2 py-0.5 rounded bg-[var(--color-accent-soft)] border border-[var(--color-ink)]">
                          {ord.lockerBoxCode} · PIN {ord.lockerPin}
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
                          className={`furrow-chip !py-0.5 ${
                            sup.sourceType === "supermarket"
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
                          className={`furrow-btn furrow-btn--sm ${
                            ord.status === "received" ? "furrow-btn--primary" : ""
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {locale === "ja" ? "受付済" : "Received"}
                        </button>
                        <button
                          type="button"
                          disabled={updatingId === ord.id}
                          onClick={() => setStatus(ord.id, "collected")}
                          className={`furrow-btn furrow-btn--sm ${
                            ord.status === "collected" ? "furrow-btn--primary" : ""
                          }`}
                        >
                          <ShoppingBasket className="w-3.5 h-3.5" />
                          {locale === "ja" ? "食材回収済" : "Sourced"}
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
                          {locale === "ja" ? "小分け梱包中" : "Packing"}
                        </button>
                        {mode === "delivery" ? (
                          <button
                            type="button"
                            disabled={updatingId === ord.id}
                            onClick={() => setStatus(ord.id, "dispatched")}
                            className={`furrow-btn furrow-btn--sm ${
                              ord.status === "dispatched" ? "furrow-btn--primary" : ""
                            }`}
                          >
                            <Truck className="w-3.5 h-3.5" />
                            {locale === "ja" ? "クール便発送済" : "Dispatch courier"}
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={updatingId === ord.id}
                            onClick={() => setStatus(ord.id, "in_locker")}
                            className={`furrow-btn furrow-btn--sm ${
                              ord.status === "in_locker" ? "furrow-btn--primary" : ""
                            }`}
                          >
                            {mode === "locker" ? (
                              <Lock className="w-3.5 h-3.5" />
                            ) : (
                              <Store className="w-3.5 h-3.5" />
                            )}
                            {mode === "locker"
                              ? locale === "ja"
                                ? "冷蔵ロッカー収納"
                                : "Load locker"
                              : locale === "ja"
                              ? "店頭受取準備完了"
                              : "Ready at counter"}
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
