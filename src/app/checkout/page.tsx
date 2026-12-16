"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Bell,
  Check,
  Leaf,
  Lock,
  MapPin,
  Package,
  ShieldAlert,
  Store,
  TrainFront,
  Truck,
} from "lucide-react";
import {
  DEFAULT_SUPPLY_ITEMS,
  EVENING_LOCKER_SLOTS,
  getKitSupplyMeta,
  LOCKER_LOCATIONS,
  NASU_MEAL_KITS,
} from "@/data/nasu-catalog";
import { useApp } from "@/components/AppProvider";
import { t, UI_COPY } from "@/lib/i18n";

function CheckoutInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale, session, refreshNotifications } = useApp();

  const initialKits = useMemo(() => {
    const raw = searchParams.get("kits");
    if (!raw) return ["leek-milk-gratin"];
    const valid = new Set(NASU_MEAL_KITS.map((k) => k.id));
    const list = raw
      .split(",")
      .map((s) => s.trim())
      .filter((id) => valid.has(id));
    return list.length > 0 ? list : ["leek-milk-gratin"];
  }, [searchParams]);

  const roomId = searchParams.get("room") ?? undefined;

  const [selectedIds, setSelectedIds] = useState<string[]>(initialKits);
  const [fulfillmentMode, setFulfillmentMode] = useState<"pickup" | "delivery">(
    "pickup"
  );
  const [selectedLockerId, setSelectedLockerId] = useState<string>(
    LOCKER_LOCATIONS[0].id
  );
  const [customerName, setCustomerName] = useState("Tanaka Family / 田中ファミリー");
  const [deliveryDate, setDeliveryDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [deliverySlot, setDeliverySlot] = useState<string>(
    EVENING_LOCKER_SLOTS[0]
  );
  const [address, setAddress] = useState("Setagaya-ku, Tokyo 154-0004");
  const [familyNote, setFamilyNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!session?.familyId) return;
    fetch(`/api/family?familyId=${encodeURIComponent(session.familyId)}`, {
      cache: "no-store",
    })
      .then((r) => r.json())
      .then((d) => {
        if (d.ok && d.family?.familyName) {
          setCustomerName(d.family.familyName);
        }
      })
      .catch(() => {});
  }, [session?.familyId]);

  const chosenKits = useMemo(
    () =>
      selectedIds
        .map((id) => NASU_MEAL_KITS.find((k) => k.id === id))
        .filter((k): k is (typeof NASU_MEAL_KITS)[number] => Boolean(k)),
    [selectedIds]
  );

  const subtotal = chosenKits.reduce((sum, k) => sum + k.priceJpy, 0);
  const deliveryFee = fulfillmentMode === "pickup" ? 0 : 650;
  const total = subtotal + deliveryFee;
  const totalWasteSavedG = chosenKits.reduce(
    (sum, k) => sum + getKitSupplyMeta(k.id).wasteSavedG,
    0
  );

  const toggleKit = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((x) => x !== id) : prev;
      }
      return [...prev, id];
    });
  };

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId,
          kitIds: selectedIds,
          customerName,
          familyNote,
          deliveryDate,
          deliverySlot,
          lockerId: fulfillmentMode === "pickup" ? selectedLockerId : undefined,
          address: fulfillmentMode === "delivery" ? address : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.message || "Order failed");
        return;
      }
      await refreshNotifications();
      router.push(`/order/${data.order.id}`);
    } catch {
      setError("Network error submitting order.");
    } finally {
      setSubmitting(false);
    }
  };

  const activeLocker =
    LOCKER_LOCATIONS.find((l) => l.id === selectedLockerId) ??
    LOCKER_LOCATIONS[0];

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-10 space-y-6">
      <div className="furrow-sheet p-5 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="furrow-chip furrow-chip--accent">
            {locale === "ja"
              ? "Step 6 · 受取方法・ロッカー予約"
              : "Step 6 · Pickup or delivery checkout"}
          </span>
          <span className="furrow-chip furrow-chip--green">
            <Leaf className="w-3.5 h-3.5" />
            {totalWasteSavedG} g {locale === "ja" ? "フードロス削減" : "surplus rescued"}
          </span>
        </div>

        <h1 className="text-2xl sm:text-4xl">
          {locale === "ja"
            ? "冷蔵ロッカー受取または自宅配送を選択"
            : "Choose evening locker pickup or home delivery"}
        </h1>

        <div className="flex items-start gap-2.5 p-3 rounded-[8px] bg-[var(--color-accent-soft)] border border-[var(--color-ink)] text-xs text-[var(--color-ink)]">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{t(UI_COPY.checkout.demoNotice, locale)}</span>
        </div>
      </div>

      <form
        onSubmit={handleConfirm}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        <div className="lg:col-span-7 space-y-6">
          {/* 1. Fulfillment Mode Toggle: Locker Pickup vs Home Delivery */}
          <div className="furrow-entry">
            <div className="bg-[var(--color-ink)] text-[var(--color-paper-2)] px-5 py-3 text-sm font-medium">
              {locale === "ja" ? "1. 受け取り方法" : "1. Pickup or delivery"}
            </div>

            <div className="p-4 sm:p-5 bg-[var(--color-sheet)] space-y-4">
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setFulfillmentMode("pickup")}
                  className={`furrow-btn flex-col !h-auto py-3 ${
                    fulfillmentMode === "pickup" ? "furrow-btn--primary" : ""
                  }`}
                >
                  <span className="flex items-center gap-1.5 text-sm font-medium">
                    <Lock className="w-4 h-4" />
                    {locale === "ja" ? "冷蔵ロッカー受取" : "Locker pickup"}
                  </span>
                  <span className="furrow-num text-xs opacity-80">
                    ¥0 · {locale === "ja" ? "駅・スーパー" : "Station / Market"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setFulfillmentMode("delivery")}
                  className={`furrow-btn flex-col !h-auto py-3 ${
                    fulfillmentMode === "delivery" ? "furrow-btn--primary" : ""
                  }`}
                >
                  <span className="flex items-center gap-1.5 text-sm font-medium">
                    <Truck className="w-4 h-4" />
                    {locale === "ja" ? "自宅チルド配送" : "Home delivery"}
                  </span>
                  <span className="furrow-num text-xs opacity-80">
                    ¥650 · {locale === "ja" ? "クール便" : "Chilled courier"}
                  </span>
                </button>
              </div>

              {fulfillmentMode === "pickup" ? (
                <div className="space-y-3 pt-2">
                  <div className="text-xs font-medium text-[var(--color-muted)]">
                    {locale === "ja"
                      ? "最寄りの駅・スーパー冷蔵ロッカーを選択"
                      : "Select nearest station or supermarket refrigerated locker"}
                  </div>

                  <div className="space-y-2.5">
                    {LOCKER_LOCATIONS.map((loc) => {
                      const active = selectedLockerId === loc.id;
                      const Icon = loc.type === "station" ? TrainFront : Store;
                      return (
                        <button
                          key={loc.id}
                          type="button"
                          onClick={() => setSelectedLockerId(loc.id)}
                          className={`w-full text-left p-3.5 rounded-[10px] border transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                            active
                              ? "bg-[var(--color-accent-soft)]/70 border-[var(--color-ink)] ring-1 ring-[var(--color-ink)]"
                              : "bg-[var(--color-paper)] border-[var(--color-rule)] hover:border-[var(--color-ink)]"
                          }`}
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <span className="w-9 h-9 rounded-[6px] bg-[var(--color-sheet)] border border-[var(--color-ink)] flex items-center justify-center shrink-0 mt-0.5">
                              <Icon className="w-4 h-4" />
                            </span>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="furrow-chip furrow-chip--green !py-0 text-[11px]">
                                  {loc.type === "station"
                                    ? locale === "ja"
                                      ? "駅ロッカー"
                                      : "Train station"
                                    : locale === "ja"
                                    ? "スーパー受取"
                                    : "Supermarket"}
                                </span>
                                <span className="furrow-num text-[11px] text-[var(--color-muted)]">
                                  {loc.hours} · {loc.availableLockers}{" "}
                                  {locale === "ja" ? "枠空き" : "open"}
                                </span>
                              </div>
                              <div className="text-sm font-medium text-[var(--color-ink)] mt-1">
                                {t(loc.name, locale)}
                              </div>
                              <div className="text-xs text-[var(--color-muted)] flex items-center gap-1 mt-0.5">
                                <MapPin className="w-3 h-3 shrink-0" />
                                {t(loc.area, locale)}
                              </div>
                            </div>
                          </div>
                          <span
                            className={`w-5 h-5 rounded-full border border-[var(--color-ink)] flex items-center justify-center shrink-0 mt-1 ${
                              active ? "bg-[var(--color-accent)]" : "bg-white"
                            }`}
                          >
                            {active && <Check className="w-3 h-3" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="pt-2">
                  <div className="furrow-field">
                    <label htmlFor="del-addr">
                      {locale === "ja" ? "お届け先住所" : "Home delivery address"}
                    </label>
                    <input
                      id="del-addr"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                    />
                  </div>
                </div>
              )}

              {/* Evening Time Window & Recipient */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[var(--color-rule)]">
                <div className="furrow-field">
                  <label htmlFor="cust-name">
                    {locale === "ja" ? "ご家族名・お名前" : "Family / recipient name"}
                  </label>
                  <input
                    id="cust-name"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                </div>

                <div className="furrow-field">
                  <label htmlFor="del-slot">
                    {fulfillmentMode === "pickup"
                      ? locale === "ja"
                        ? "夕方ピックアップ時間帯"
                        : "Evening pickup window"
                      : locale === "ja"
                      ? "配送時間帯"
                      : "Delivery window"}
                  </label>
                  <select
                    id="del-slot"
                    value={deliverySlot}
                    onChange={(e) => setDeliverySlot(e.target.value)}
                  >
                    {EVENING_LOCKER_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="furrow-field">
                  <label htmlFor="del-date">
                    {locale === "ja" ? "受取・調理日" : "Dinner date"}
                  </label>
                  <input
                    id="del-date"
                    type="date"
                    className="furrow-num"
                    required
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                  />
                </div>

                <div className="furrow-field">
                  <label htmlFor="fam-note">
                    {locale === "ja" ? "工場へのメモ（任意）" : "Kitchen note (optional)"}
                  </label>
                  <input
                    id="fam-note"
                    value={familyNote}
                    onChange={(e) => setFamilyNote(e.target.value)}
                    placeholder={
                      locale === "ja" ? "例：薄味希望" : "e.g. Mild seasoning"
                    }
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 2. Meal Kit Selector */}
          <div className="furrow-sheet p-5 space-y-3">
            <h2 className="text-lg">
              {locale === "ja" ? "2. 注文するミールキット" : "2. Selected meal kit(s)"}
            </h2>
            <div className="furrow-ruled">
              {NASU_MEAL_KITS.map((kit) => {
                const active = selectedIds.includes(kit.id);
                const meta = getKitSupplyMeta(kit.id);
                return (
                  <button
                    key={kit.id}
                    type="button"
                    onClick={() => toggleKit(kit.id)}
                    className={`w-full text-left py-3 px-2.5 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                      active
                        ? "bg-[var(--color-accent-soft)]/55"
                        : "hover:bg-[var(--color-paper)]"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={kit.image}
                        alt={t(kit.name, locale)}
                        className="w-16 h-11 object-cover rounded-[5px] border border-[var(--color-rule)] shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-[var(--color-ink)] truncate">
                          {t(kit.name, locale)}
                        </div>
                        <div className="furrow-num text-xs text-[var(--color-muted)]">
                          {kit.prepMinutes} min · ¥{kit.priceJpy.toLocaleString()} ·{" "}
                          {meta.wasteSavedG} g saved
                        </div>
                      </div>
                    </div>
                    <span
                      className={`w-6 h-6 rounded-[5px] border border-[var(--color-ink)] flex items-center justify-center shrink-0 ${
                        active
                          ? "bg-[var(--color-accent)] text-[var(--color-ink)]"
                          : "bg-[var(--color-sheet)]"
                      }`}
                    >
                      {active && <Check className="w-4 h-4" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Furrow Ruled Bill & Confirm Trigger */}
        <div className="lg:col-span-5 furrow-entry lg:sticky lg:top-24">
          <div className="bg-[var(--color-ink)] text-[var(--color-paper-2)] px-5 py-3 flex items-center justify-between">
            <span className="text-sm font-medium flex items-center gap-2">
              <Package className="w-4 h-4" />
              {fulfillmentMode === "pickup"
                ? locale === "ja"
                  ? "ロッカー受取サマリー"
                  : "Locker pickup summary"
                : locale === "ja"
                ? "チルド配送サマリー"
                : "Delivery summary"}
            </span>
            <span className="furrow-num text-xs">
              {chosenKits.length} {locale === "ja" ? "キット" : "kit(s)"}
            </span>
          </div>

          <div className="furrow-notebook p-5 space-y-4">
            <div className="furrow-ruled">
              {chosenKits.map((k) => {
                const meta = getKitSupplyMeta(k.id);
                const sources = Array.from(
                  new Set(
                    meta.supplyIds
                      .map((sid) => DEFAULT_SUPPLY_ITEMS.find((s) => s.id === sid))
                      .filter(Boolean)
                      .map((s) => t(s!.sourceName, locale))
                  )
                );
                return (
                  <div
                    key={k.id}
                    className="py-3 flex items-start justify-between gap-3 text-sm"
                  >
                    <div>
                      <div className="font-medium text-[var(--color-ink)]">
                        {t(k.name, locale)}
                      </div>
                      <div className="text-xs text-[var(--color-muted)] mt-0.5">
                        {sources.join(" + ")}
                      </div>
                    </div>
                    <span className="furrow-num font-medium shrink-0">
                      ¥{k.priceJpy.toLocaleString()}
                    </span>
                  </div>
                );
              })}

              <div className="py-3 flex items-center justify-between text-sm text-[var(--color-muted)]">
                <span>
                  {fulfillmentMode === "pickup"
                    ? locale === "ja"
                      ? `冷蔵ロッカー（${t(activeLocker.name, locale)}）`
                      : `Locker (${activeLocker.type === "station" ? "Station" : "Market"})`
                    : t(UI_COPY.checkout.chilledFee, locale)}
                </span>
                <span className="furrow-num">¥{deliveryFee.toLocaleString()}</span>
              </div>
            </div>

            <div className="furrow-total pt-3 flex items-baseline justify-between">
              <span className="font-medium text-sm">
                {locale === "ja" ? "合計金額" : "Total"}
              </span>
              <span className="furrow-display text-3xl furrow-num">
                ¥{total.toLocaleString()}
              </span>
            </div>

            {error && (
              <p className="text-xs text-[var(--color-error)] font-medium">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="furrow-btn furrow-btn--primary w-full"
            >
              <Bell className="w-4 h-4" />
              {submitting
                ? t(UI_COPY.checkout.submitting, locale)
                : fulfillmentMode === "pickup"
                ? locale === "ja"
                  ? "当日調理・ロッカー予約を確定"
                  : "Confirm same-day locker pickup"
                : locale === "ja"
                ? "チルド自宅配送を確定"
                : "Confirm chilled home delivery"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-[var(--color-muted)]">
          Loading checkout...
        </div>
      }
    >
      <CheckoutInner />
    </Suspense>
  );
}
