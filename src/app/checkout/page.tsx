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
  calcFulfillmentFeeJpy,
  DELIVERY_INSTRUCTIONS,
  EVENING_LOCKER_SLOTS,
  FULFILLMENT_MODES,
  getKitSuppliers,
  getKitSupplyMeta,
  LOCKER_LOCATIONS,
  NASU_MEAL_KITS,
  TAKEAWAY_COUNTERS,
  TAKEAWAY_SLOTS,
  type FulfillmentType,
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
    const list = Array.from(
      new Set(
        raw
          .split(",")
          .map((s) => s.trim())
          .filter((id) => valid.has(id))
      )
    ).slice(0, 6);
    return list.length > 0 ? list : ["leek-milk-gratin"];
  }, [searchParams]);

  const roomId = searchParams.get("room") ?? undefined;

  const [selectedIds, setSelectedIds] = useState<string[]>(initialKits);
  const [fulfillmentMode, setFulfillmentMode] =
    useState<FulfillmentType>("delivery");
  const [selectedLockerId, setSelectedLockerId] = useState<string>(
    LOCKER_LOCATIONS[0].id
  );
  const [selectedCounterId, setSelectedCounterId] = useState<string>(
    TAKEAWAY_COUNTERS[0].id
  );
  const [customerName, setCustomerName] = useState("Sato Family / 佐藤ファミリー");
  const [familyBudget, setFamilyBudget] = useState<number | null>(null);
  const [deliveryDate, setDeliveryDate] = useState(() =>
    new Date().toLocaleDateString("en-CA")
  );
  const [deliverySlot, setDeliverySlot] = useState<string>(
    EVENING_LOCKER_SLOTS[0]
  );
  const [address, setAddress] = useState("Fukasaku 307, Minuma-ku, Saitama");
  const [deliveryInstructionId, setDeliveryInstructionId] = useState<string>(
    DELIVERY_INSTRUCTIONS[0].id
  );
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
        if (d.ok && d.family) {
          if (d.family.familyName) setCustomerName(d.family.familyName);
          if (typeof d.family.budgetJpy === "number") {
            setFamilyBudget(d.family.budgetJpy);
          }
        }
      })
      .catch(() => { });
  }, [session?.familyId]);

  const switchMode = (mode: FulfillmentType) => {
    setFulfillmentMode(mode);
    const nextSlots =
      mode === "takeaway" ? TAKEAWAY_SLOTS : EVENING_LOCKER_SLOTS;
    if (!(nextSlots as readonly string[]).includes(deliverySlot)) {
      setDeliverySlot(nextSlots[0]);
    }
  };

  const chosenKits = useMemo(
    () =>
      selectedIds
        .map((id) => NASU_MEAL_KITS.find((k) => k.id === id))
        .filter((k): k is (typeof NASU_MEAL_KITS)[number] => Boolean(k)),
    [selectedIds]
  );

  const subtotal = chosenKits.reduce((sum, k) => sum + k.priceJpy, 0);
  const deliveryFee = calcFulfillmentFeeJpy(fulfillmentMode);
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
      return prev.length >= 6 ? prev : [...prev, id];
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
          fulfillmentType: fulfillmentMode,
          address: fulfillmentMode === "delivery" ? address : undefined,
          deliveryInstruction:
            fulfillmentMode === "delivery"
              ? DELIVERY_INSTRUCTIONS.find(
                  (i) => i.id === deliveryInstructionId
                )?.[locale] ?? DELIVERY_INSTRUCTIONS[0][locale]
              : undefined,
          lockerId: fulfillmentMode === "locker" ? selectedLockerId : undefined,
          takeawayCounterId:
            fulfillmentMode === "takeaway" ? selectedCounterId : undefined,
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

  const activeMode =
    FULFILLMENT_MODES.find((m) => m.id === fulfillmentMode) ??
    FULFILLMENT_MODES[0];

  const pickupCards =
    fulfillmentMode === "locker"
      ? LOCKER_LOCATIONS.map((loc) => ({
        id: loc.id,
        icon: loc.type === "station" ? TrainFront : Store,
        badgeClass: "furrow-chip--green",
        badgeText:
          loc.type === "station"
            ? locale === "ja"
              ? "駅ロッカー"
              : "Train station"
            : locale === "ja"
              ? "店舗・大学ロッカー"
              : "Market / Campus locker",
        metaText: `${loc.hours} · ${loc.availableLockers} ${locale === "ja" ? "枠空き" : "open"
          }`,
        name: t(loc.name, locale),
        area: t(loc.area, locale),
      }))
      : TAKEAWAY_COUNTERS.map((ctr) => ({
        id: ctr.id,
        icon: Store,
        badgeClass: "furrow-chip--soft",
        badgeText: locale === "ja" ? "提携カウンター" : "Partner counter",
        metaText: ctr.hours,
        name: t(ctr.name, locale),
        area: t(ctr.area, locale),
      }));

  const selectedPickupId =
    fulfillmentMode === "locker" ? selectedLockerId : selectedCounterId;
  const setSelectedPickupId =
    fulfillmentMode === "locker" ? setSelectedLockerId : setSelectedCounterId;
  const activeSlots =
    fulfillmentMode === "takeaway" ? TAKEAWAY_SLOTS : EVENING_LOCKER_SLOTS;

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-10 space-y-6">
      <div className="furrow-sheet p-5 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="furrow-chip furrow-chip--accent">
            {locale === "ja"
              ? "Step 3 · 受取・配送方法の選択"
              : "Step 3 · Delivery, locker, or supermarket"}
          </span>
          <span className="furrow-chip furrow-chip--green">
            <Leaf className="w-3.5 h-3.5" />
            {totalWasteSavedG} g {locale === "ja" ? "フードロス削減" : "surplus rescued"}
          </span>
        </div>

        <h1 className="text-2xl sm:text-4xl">
          {locale === "ja"
            ? "決まった献立の配送・受取方法を選ぶ"
            : "Choose delivery, locker pickup, or supermarket take-away"}
        </h1>

        <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-[var(--md-sys-color-secondary-container)]/65 text-xs text-[var(--md-sys-color-on-secondary-container)]">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{t(UI_COPY.checkout.demoNotice, locale)}</span>
        </div>
      </div>

      <form
        onSubmit={handleConfirm}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        <div className="lg:col-span-7 space-y-6">
          {/* 1. Fulfillment Mode Selector (Exact order: Delivery -> Locker -> Supermarket Take-away) */}
          <div className="furrow-entry">
            <div className="bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-on-surface)] border-b border-[var(--md-sys-color-outline-variant)]/60 px-5 py-3.5 text-sm font-semibold">
              {locale === "ja"
                ? "1. 配送・受取サービスを選択"
                : "1. Choose fulfillment service"}
            </div>

            <div className="p-4 sm:p-5 bg-[var(--color-sheet)] space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {FULFILLMENT_MODES.map((m, idx) => {
                  const active = fulfillmentMode === m.id;
                  const Icon =
                    m.id === "delivery"
                      ? Truck
                      : m.id === "locker"
                        ? Lock
                        : Store;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      data-testid={`fulfillment-${m.id}`}
                      onClick={() => switchMode(m.id)}
                      className={`furrow-btn !rounded-2xl flex-col !items-start !text-left !h-auto py-3.5 px-4 ${active ? "furrow-btn--primary" : ""
                        }`}
                    >
                      <span className="flex items-center gap-1.5 text-sm font-medium">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>
                          {idx + 1}. {t(m.label, locale)}
                        </span>
                      </span>
                      <span className="furrow-num text-xs opacity-80">
                        ¥{m.feeJpy.toLocaleString()} · {t(m.subLabel, locale)}
                      </span>
                    </button>
                  );
                })}
              </div>

              {fulfillmentMode === "delivery" ? (
                <div className="pt-2 space-y-3">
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
                  <div className="furrow-field">
                    <label htmlFor="del-inst">
                      {locale === "ja" ? "受取方法・配達メモ" : "Delivery preference"}
                    </label>
                    <select
                      id="del-inst"
                      value={deliveryInstructionId}
                      onChange={(e) => setDeliveryInstructionId(e.target.value)}
                    >
                      {DELIVERY_INSTRUCTIONS.map((inst) => (
                        <option key={inst.id} value={inst.id}>
                          {inst[locale]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 pt-2">
                  <div className="text-xs font-medium text-[var(--color-muted)]">
                    {fulfillmentMode === "locker"
                      ? locale === "ja"
                        ? "最寄りの駅・キャンパス冷蔵ロッカーを選択"
                        : "Select nearest station or partner refrigerated locker"
                      : locale === "ja"
                        ? "ご自身で受け取る提携スーパー・拠点を選択（手数料¥0）"
                        : "Select a partner supermarket or campus counter to pick up in person (¥0 fee)"}
                  </div>

                  <div className="space-y-2.5">
                    {pickupCards.map((opt) => {
                      const active = selectedPickupId === opt.id;
                      const Icon = opt.icon;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setSelectedPickupId(opt.id)}
                          className={`w-full text-left p-3.5 rounded-2xl border transition-colors cursor-pointer flex items-start justify-between gap-3 ${active
                            ? "bg-[var(--md-sys-color-primary-container)]/45 border-[var(--md-sys-color-primary)] ring-1 ring-[var(--md-sys-color-primary)]"
                            : "bg-[var(--md-sys-color-surface-container-lowest)] border-[var(--color-rule)] hover:bg-[var(--md-sys-color-surface-container-low)]"
                            }`}
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <span className="w-10 h-10 rounded-xl bg-[var(--md-sys-color-surface-container)] text-[var(--md-sys-color-on-surface-variant)] flex items-center justify-center shrink-0 mt-0.5">
                              <Icon className="w-4 h-4" />
                            </span>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className={`furrow-chip ${opt.badgeClass} !py-0 text-[11px]`}
                                >
                                  {opt.badgeText}
                                </span>
                                <span className="furrow-num text-[11px] text-[var(--color-muted)]">
                                  {opt.metaText}
                                </span>
                              </div>
                              <div className="text-sm font-medium text-[var(--color-ink)] mt-1">
                                {opt.name}
                              </div>
                              <div className="text-xs text-[var(--color-muted)] flex items-center gap-1 mt-0.5">
                                <MapPin className="w-3 h-3 shrink-0" />
                                {opt.area}
                              </div>
                            </div>
                          </div>
                          <span
                            className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-1 ${active
                              ? "bg-[var(--md-sys-color-primary)] border-[var(--md-sys-color-primary)] text-white"
                              : "border-[var(--md-sys-color-outline)] bg-white"
                              }`}
                          >
                            {active && <Check className="w-3 h-3" />}
                          </span>
                        </button>
                      );
                    })}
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
                    {fulfillmentMode === "delivery"
                      ? locale === "ja"
                        ? "配送時間帯"
                        : "Delivery window"
                      : locale === "ja"
                        ? "夕方受取時間帯"
                        : "Evening pickup window"}
                  </label>
                  <select
                    id="del-slot"
                    value={deliverySlot}
                    onChange={(e) => setDeliverySlot(e.target.value)}
                  >
                    {activeSlots.map((slot) => (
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
                    className={`w-full text-left py-3 px-2.5 flex items-center justify-between gap-3 cursor-pointer transition-colors ${active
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
                      className={`w-6 h-6 rounded-md border flex items-center justify-center shrink-0 ${active
                        ? "bg-[var(--md-sys-color-primary)] border-[var(--md-sys-color-primary)] text-white"
                        : "border-[var(--md-sys-color-outline)] bg-[var(--color-sheet)]"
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
          <div className="bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-on-surface)] border-b border-[var(--md-sys-color-outline-variant)]/60 px-5 py-3.5 flex items-center justify-between">
            <span className="text-sm font-medium flex items-center gap-2">
              <Package className="w-4 h-4" />
              {t(activeMode.label, locale)}
            </span>
            <span className="furrow-num text-xs">
              {chosenKits.length} {locale === "ja" ? "キット" : "kit(s)"}
            </span>
          </div>

          <div className="p-5 space-y-4 bg-[var(--color-sheet)]">
            <div className="furrow-ruled">
              {chosenKits.map((k) => {
                const sources = getKitSuppliers(k.id).map((s) =>
                  t(s.sourceName, locale)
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
                  {fulfillmentMode === "delivery"
                    ? t(UI_COPY.checkout.chilledFee, locale)
                    : `${t(activeMode.label, locale)} (${pickupCards.find((p) => p.id === selectedPickupId)?.name ?? ""
                    })`}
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

            {familyBudget !== null && (
              <div className="text-xs flex items-center justify-between text-[var(--color-muted)]">
                <span>
                  {locale === "ja" ? "ご家族の夕食予算" : "Family dinner budget"}
                </span>
                <span
                  className={`furrow-chip !py-0.5 text-[11px] ${total <= familyBudget ? "furrow-chip--green" : "furrow-chip--soft"
                    }`}
                >
                  ¥{familyBudget.toLocaleString()} ·{" "}
                  {total <= familyBudget
                    ? locale === "ja"
                      ? "予算内"
                      : "Within budget"
                    : locale === "ja"
                      ? "超過"
                      : "Over budget"}
                </span>
              </div>
            )}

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
                : locale === "ja"
                  ? `${t(activeMode.label, locale)}を確定`
                  : `Confirm ${t(activeMode.label, locale).toLowerCase()}`}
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
