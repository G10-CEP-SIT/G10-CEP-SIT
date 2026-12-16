"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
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
  Users,
} from "lucide-react";
import {
  ALLERGY_OPTIONS,
  DEFAULT_SUPPLY_ITEMS,
  DELIVERY_INSTRUCTIONS,
  EVENING_LOCKER_SLOTS,
  getKitSupplyMeta,
  LOCAL_DELIVERY_FEE_JPY,
  LOCKER_LOCATIONS,
  NASU_MEAL_KITS,
  TAKEAWAY_COUNTERS,
  TAKEAWAY_SLOTS,
  type AllergyId,
  type FamilyProfile,
  type FulfillmentMethod,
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
  const [family, setFamily] = useState<FamilyProfile | null>(null);
  const [fulfillmentMethod, setFulfillmentMethod] =
    useState<FulfillmentMethod>("locker");
  const [selectedLockerId, setSelectedLockerId] = useState<string>(
    LOCKER_LOCATIONS[0].id
  );
  const [selectedCounterId, setSelectedCounterId] = useState<string>(
    TAKEAWAY_COUNTERS[0].id
  );
  const [customerName, setCustomerName] = useState(
    "Tanaka Family / 田中ファミリー"
  );
  const [deliveryDate, setDeliveryDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [deliverySlot, setDeliverySlot] = useState<string>(
    EVENING_LOCKER_SLOTS[0]
  );
  const [address, setAddress] = useState(
    "Fukasaku 307, Minuma-ku, Saitama (near SIT Omiya)"
  );
  const [deliveryInstruction, setDeliveryInstruction] = useState<string>(
    DELIVERY_INSTRUCTIONS[0].en
  );
  const [familyNote, setFamilyNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const query = session?.familyId
      ? `?familyId=${encodeURIComponent(session.familyId)}`
      : "";
    fetch(`/api/family${query}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d.ok && d.family) {
          setFamily(d.family);
          if (d.family.familyName) setCustomerName(d.family.familyName);
        }
      })
      .catch(() => {});
  }, [session?.familyId]);

  const familyAllergies = useMemo(() => {
    const set = new Set<AllergyId>();
    family?.members.forEach((m) => m.allergies.forEach((a) => set.add(a)));
    return Array.from(set);
  }, [family]);

  const chosenKits = useMemo(
    () =>
      selectedIds
        .map((id) => NASU_MEAL_KITS.find((k) => k.id === id))
        .filter((k): k is (typeof NASU_MEAL_KITS)[number] => Boolean(k)),
    [selectedIds]
  );

  const subtotal = chosenKits.reduce((sum, k) => sum + k.priceJpy, 0);
  const fulfillmentFee =
    fulfillmentMethod === "delivery" ? LOCAL_DELIVERY_FEE_JPY : 0;
  const total = subtotal + fulfillmentFee;
  const totalWasteSavedG = chosenKits.reduce(
    (sum, k) => sum + getKitSupplyMeta(k.id).wasteSavedG,
    0
  );

  const activeSlots =
    fulfillmentMethod === "takeaway" ? TAKEAWAY_SLOTS : EVENING_LOCKER_SLOTS;

  const switchMethod = (method: FulfillmentMethod) => {
    setFulfillmentMethod(method);
    const nextSlots =
      method === "takeaway" ? TAKEAWAY_SLOTS : EVENING_LOCKER_SLOTS;
    if (!(nextSlots as readonly string[]).includes(deliverySlot)) {
      setDeliverySlot(nextSlots[0]);
    }
  };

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
          fulfillmentMethod,
          lockerId: fulfillmentMethod === "locker" ? selectedLockerId : undefined,
          takeawayCounterId:
            fulfillmentMethod === "takeaway" ? selectedCounterId : undefined,
          address: fulfillmentMethod === "delivery" ? address : undefined,
          deliveryInstruction:
            fulfillmentMethod === "delivery" ? deliveryInstruction : undefined,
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
  const activeCounter =
    TAKEAWAY_COUNTERS.find((c) => c.id === selectedCounterId) ??
    TAKEAWAY_COUNTERS[0];
  const overBudget = family ? total > family.budgetJpy : false;

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-10 space-y-6">
      {/* Header + Saved Family Preferences Check */}
      <div className="furrow-sheet p-5 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="furrow-chip furrow-chip--accent">
              {locale === "ja"
                ? "Step 06 · 受取方法の選択＆注文確定"
                : "Step 06 · Choose Pickup or Delivery"}
            </span>
            <span className="furrow-chip furrow-chip--green furrow-num">
              <Leaf className="w-3.5 h-3.5" />
              -{totalWasteSavedG} g {locale === "ja" ? "ロス削減" : "food waste saved"}
            </span>
          </div>
          <Link
            href="/family"
            className="text-xs font-medium underline underline-offset-2 flex items-center gap-1 text-[var(--color-ink)]"
          >
            <Users className="w-3.5 h-3.5" />
            {locale === "ja"
              ? "家族の好み・予算を変更 →"
              : "Edit saved preferences →"}
          </Link>
        </div>

        <h1 className="text-2xl sm:text-4xl">
          {locale === "ja"
            ? "食材確定後の受け取り方法を選択"
            : "Choose how to receive today's ready-to-cook pack"}
        </h1>

        {family && (
          <div className="flex flex-wrap items-center gap-2 text-xs pt-1">
            <span className="font-medium text-[var(--color-ink)]">
              {family.familyName}
            </span>
            <span className="furrow-chip furrow-num">
              {locale === "ja" ? "予算" : "Budget"} ¥{family.budgetJpy.toLocaleString()}
            </span>
            {familyAllergies.length > 0 ? (
              familyAllergies.map((aid) => {
                const opt = ALLERGY_OPTIONS.find((o) => o.id === aid);
                return (
                  <span key={aid} className="furrow-chip furrow-chip--accent">
                    {locale === "ja" ? "除外：" : "No "}
                    {opt ? t(opt.label, locale) : aid}
                  </span>
                );
              })
            ) : (
              <span className="text-[var(--color-muted)]">
                {locale === "ja" ? "登録アレルゲンなし" : "No registered allergies"}
              </span>
            )}
          </div>
        )}

        <div className="flex items-start gap-2.5 p-3 rounded-[8px] bg-[var(--color-accent-soft)] border border-[var(--color-ink)] text-xs text-[var(--color-ink)]">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{t(UI_COPY.checkout.demoNotice, locale)}</span>
        </div>
      </div>

      <form
        onSubmit={handleConfirm}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        {/* Left: Confirmed Packs + 3 Parallel Fulfillment Branches */}
        <div className="lg:col-span-7 space-y-6">
          {/* 1. Confirmed Ready-to-Cook Packs & Rescued Ingredients */}
          <div className="furrow-sheet p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xl">
                {locale === "ja"
                  ? "1. 確定した半調理パック・食材"
                  : "1. Confirmed ready-to-cook packs"}
              </h2>
              <Link href="/supply" className="text-xs underline text-[var(--color-muted)]">
                {locale === "ja" ? "余剰在庫を見る →" : "Live supply →"}
              </Link>
            </div>

            <div className="furrow-ruled">
              {NASU_MEAL_KITS.map((kit) => {
                const active = selectedIds.includes(kit.id);
                const meta = getKitSupplyMeta(kit.id);
                const allergenHit = meta.allergenIds.some((a) =>
                  familyAllergies.includes(a)
                );
                const supplyNames = Array.from(
                  new Set(
                    meta.supplyIds
                      .map((sid) =>
                        DEFAULT_SUPPLY_ITEMS.find((s) => s.id === sid)
                      )
                      .filter(Boolean)
                      .map((s) => t(s!.sourceName, locale))
                  )
                );
                return (
                  <button
                    key={kit.id}
                    type="button"
                    onClick={() => toggleKit(kit.id)}
                    className={`w-full py-3.5 px-2 -mx-2 rounded-[8px] flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                      active
                        ? "bg-[var(--color-accent-soft)]/60"
                        : "hover:bg-[var(--color-paper-2)]"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-5 h-5 rounded-[4px] border border-[var(--color-ink)] flex items-center justify-center shrink-0 ${
                          active
                            ? "bg-[var(--color-ink)] text-[var(--color-paper-2)]"
                            : "bg-[var(--color-sheet)]"
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5" />}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-medium text-sm text-[var(--color-ink)]">
                            {t(kit.name, locale)}
                          </span>
                          {allergenHit && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 rounded bg-[#fce8e6] border border-[var(--color-ink)] text-[var(--color-ink)]">
                              <AlertTriangle className="w-3 h-3" />
                              {locale === "ja" ? "アレルゲン注意" : "Allergy alert"}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-[var(--color-muted)] truncate">
                          {kit.prepMinutes} min · -{meta.wasteSavedG}g ·{" "}
                          {supplyNames.join(" + ")}
                        </div>
                      </div>
                    </div>
                    <span className="furrow-num text-sm font-medium shrink-0">
                      ¥{kit.priceJpy.toLocaleString()}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. 3 Parallel Fulfillment Branches (Major Delivery App Style) */}
          <div className="furrow-sheet p-5 space-y-5">
            <h2 className="text-xl">
              {locale === "ja"
                ? "2. 受取・配送方法を選択（3つのプラン）"
                : "2. Pick 1 of 3 fulfillment options"}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {/* Branch A: Refrigerated Locker Pickup */}
              <button
                type="button"
                onClick={() => switchMethod("locker")}
                className={`p-3.5 rounded-[10px] border text-left transition-colors cursor-pointer space-y-1 ${
                  fulfillmentMethod === "locker"
                    ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)] border-[var(--color-ink)] shadow-sm"
                    : "bg-[var(--color-paper-2)] border-[var(--color-rule)] hover:border-[var(--color-ink)]"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <Lock className="w-4 h-4 shrink-0" />
                  <span className="furrow-num text-[11px] font-semibold">¥0</span>
                </div>
                <div className="text-sm font-semibold leading-tight pt-1">
                  {locale === "ja" ? "冷蔵ロッカー受取" : "Locker Pickup"}
                </div>
                <div className="text-[11px] opacity-80">
                  {locale === "ja"
                    ? "駅・スーパー（PIN/QR）"
                    : "Station / market PIN"}
                </div>
              </button>

              {/* Branch B: Chilled Delivery Service */}
              <button
                type="button"
                onClick={() => switchMethod("delivery")}
                className={`p-3.5 rounded-[10px] border text-left transition-colors cursor-pointer space-y-1 ${
                  fulfillmentMethod === "delivery"
                    ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)] border-[var(--color-ink)] shadow-sm"
                    : "bg-[var(--color-paper-2)] border-[var(--color-rule)] hover:border-[var(--color-ink)]"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <Truck className="w-4 h-4 shrink-0" />
                  <span className="furrow-num text-[11px] font-semibold">
                    +¥{LOCAL_DELIVERY_FEE_JPY}
                  </span>
                </div>
                <div className="text-sm font-semibold leading-tight pt-1">
                  {locale === "ja" ? "冷蔵宅配サービス" : "Delivery Service"}
                </div>
                <div className="text-[11px] opacity-80">
                  {locale === "ja"
                    ? "自宅へチルド配達・置き配可"
                    : "To your door / Oki-hai"}
                </div>
              </button>

              {/* Branch C: Take Away from Supplier / Hub */}
              <button
                type="button"
                onClick={() => switchMethod("takeaway")}
                className={`p-3.5 rounded-[10px] border text-left transition-colors cursor-pointer space-y-1 ${
                  fulfillmentMethod === "takeaway"
                    ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)] border-[var(--color-ink)] shadow-sm"
                    : "bg-[var(--color-paper-2)] border-[var(--color-rule)] hover:border-[var(--color-ink)]"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <Store className="w-4 h-4 shrink-0" />
                  <span className="furrow-num text-[11px] font-semibold">¥0</span>
                </div>
                <div className="text-sm font-semibold leading-tight pt-1">
                  {locale === "ja" ? "店舗・拠点で直接受取" : "Supplier Take-away"}
                </div>
                <div className="text-[11px] opacity-80">
                  {locale === "ja"
                    ? "最短16:30〜 窓口で受取"
                    : "Direct counter pickup"}
                </div>
              </button>
            </div>

            {/* Branch-specific Location / Address Selector */}
            {fulfillmentMethod === "locker" && (
              <div className="space-y-2.5">
                <p className="text-xs font-medium text-[var(--color-muted)]">
                  {locale === "ja"
                    ? "駅・スーパーの冷蔵ロッカーを選択"
                    : "Select refrigerated pickup locker"}
                </p>
                {LOCKER_LOCATIONS.map((locker) => {
                  const selected = locker.id === selectedLockerId;
                  return (
                    <button
                      key={locker.id}
                      type="button"
                      onClick={() => setSelectedLockerId(locker.id)}
                      className={`w-full p-3.5 rounded-[8px] border text-left flex items-start justify-between gap-3 cursor-pointer transition-colors ${
                        selected
                          ? "border-[var(--color-ink)] bg-[var(--color-green-soft)]"
                          : "border-[var(--color-rule)] bg-[var(--color-paper-2)]"
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        {locker.type === "station" ? (
                          <TrainFront className="w-4 h-4 shrink-0 mt-0.5 text-[var(--color-ink)]" />
                        ) : (
                          <Store className="w-4 h-4 shrink-0 mt-0.5 text-[var(--color-ink)]" />
                        )}
                        <div>
                          <div className="text-sm font-medium text-[var(--color-ink)]">
                            {t(locker.name, locale)}
                          </div>
                          <div className="text-xs text-[var(--color-muted)] flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3" />
                            {t(locker.area, locale)} · {locker.hours}
                          </div>
                        </div>
                      </div>
                      <span className="furrow-num text-[11px] px-2 py-0.5 rounded bg-[var(--color-sheet)] border border-[var(--color-rule)] shrink-0">
                        {locker.availableLockers} {locale === "ja" ? "空き" : "open"}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {fulfillmentMethod === "delivery" && (
              <div className="space-y-4">
                <div className="furrow-field">
                  <label htmlFor="del-addr">
                    {locale === "ja" ? "お届け先住所" : "Delivery street address"}
                  </label>
                  <input
                    id="del-addr"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <span className="block text-xs font-medium text-[var(--color-muted)]">
                    {locale === "ja" ? "受け取り方法" : "Drop-off preference"}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {DELIVERY_INSTRUCTIONS.map((inst) => {
                      const val = inst.en;
                      const active = deliveryInstruction === val;
                      return (
                        <button
                          key={inst.id}
                          type="button"
                          onClick={() => setDeliveryInstruction(val)}
                          className={`px-3 py-1.5 rounded-[6px] border text-xs cursor-pointer transition-colors ${
                            active
                              ? "bg-[var(--color-ink)] text-[var(--color-paper-2)] border-[var(--color-ink)]"
                              : "bg-[var(--color-paper-2)] border-[var(--color-rule)]"
                          }`}
                        >
                          {locale === "ja" ? inst.ja : inst.en}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {fulfillmentMethod === "takeaway" && (
              <div className="space-y-2.5">
                <p className="text-xs font-medium text-[var(--color-muted)]">
                  {locale === "ja"
                    ? "提携店・調理拠点カウンターを選択（最短・送料¥0）"
                    : "Select partner store or prep hub counter (fastest · ¥0)"}
                </p>
                {TAKEAWAY_COUNTERS.map((counter) => {
                  const selected = counter.id === selectedCounterId;
                  return (
                    <button
                      key={counter.id}
                      type="button"
                      onClick={() => setSelectedCounterId(counter.id)}
                      className={`w-full p-3.5 rounded-[8px] border text-left flex items-start justify-between gap-3 cursor-pointer transition-colors ${
                        selected
                          ? "border-[var(--color-ink)] bg-[var(--color-green-soft)]"
                          : "border-[var(--color-rule)] bg-[var(--color-paper-2)]"
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <Store className="w-4 h-4 shrink-0 mt-0.5 text-[var(--color-ink)]" />
                        <div>
                          <div className="text-sm font-medium text-[var(--color-ink)]">
                            {t(counter.name, locale)}
                          </div>
                          <div className="text-xs text-[var(--color-muted)] flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3" />
                            {t(counter.area, locale)}
                          </div>
                        </div>
                      </div>
                      <span className="furrow-num text-[11px] px-2 py-0.5 rounded bg-[var(--color-sheet)] border border-[var(--color-rule)] shrink-0">
                        {counter.hours}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Shared Recipient, Date, Slot & Kitchen Note */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[var(--color-rule)]">
              <div className="furrow-field">
                <label htmlFor="cust-name">
                  {locale === "ja" ? "ご家族名・受取人" : "Family / recipient"}
                </label>
                <input
                  id="cust-name"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>

              <div className="furrow-field">
                <label htmlFor="del-date">
                  {locale === "ja" ? "受取・配達日" : "Date"}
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
                <label htmlFor="del-slot">
                  {locale === "ja" ? "時間帯" : "Time window"}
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
            </div>

            <div className="furrow-field">
              <label htmlFor="fam-note">
                {locale === "ja"
                  ? "キッチン・配達員へのメモ（任意）"
                  : "Note to Omiya Shared Kitchen / courier (optional)"}
              </label>
              <input
                id="fam-note"
                value={familyNote}
                onChange={(e) => setFamilyNote(e.target.value)}
                placeholder={
                  locale === "ja"
                    ? "例：子どもの好みに合わせて薄味希望"
                    : "e.g. Ring bell gently, kids asleep after 20:00"
                }
              />
            </div>
          </div>
        </div>

        {/* Right: Furrow Ruled Order Summary */}
        <div className="lg:col-span-5 furrow-entry lg:sticky lg:top-24">
          <div className="bg-[var(--color-ink)] text-[var(--color-paper-2)] px-5 py-3 flex items-center justify-between">
            <span className="text-sm font-medium flex items-center gap-2">
              <Package className="w-4 h-4" />
              {fulfillmentMethod === "locker"
                ? locale === "ja"
                  ? "ロッカー受取サマリー"
                  : "Locker pickup summary"
                : fulfillmentMethod === "takeaway"
                ? locale === "ja"
                  ? "店頭受取サマリー"
                  : "Supplier take-away summary"
                : locale === "ja"
                ? "冷蔵宅配サマリー"
                : "Delivery summary"}
            </span>
            <span className="furrow-num text-xs">
              {chosenKits.length} {locale === "ja" ? "キット" : "pack(s)"}
            </span>
          </div>

          <div className="furrow-notebook p-5 space-y-4">
            <div className="furrow-ruled">
              {chosenKits.map((k) => {
                const meta = getKitSupplyMeta(k.id);
                return (
                  <div
                    key={k.id}
                    className="py-2.5 flex items-start justify-between gap-3 text-sm"
                  >
                    <div>
                      <div className="font-medium text-[var(--color-ink)]">
                        {t(k.name, locale)}
                      </div>
                      <div className="text-xs text-[var(--color-muted)]">
                        -{meta.wasteSavedG}g {locale === "ja" ? "ロス削減" : "saved"}
                      </div>
                    </div>
                    <span className="furrow-num font-medium shrink-0">
                      ¥{k.priceJpy.toLocaleString()}
                    </span>
                  </div>
                );
              })}

              <div className="py-2.5 flex items-start justify-between gap-2 text-xs text-[var(--color-muted)]">
                <span className="min-w-0">
                  {fulfillmentMethod === "locker"
                    ? `${locale === "ja" ? "ロッカー：" : "Locker: "}${t(activeLocker.name, locale)}`
                    : fulfillmentMethod === "takeaway"
                    ? `${locale === "ja" ? "店頭：" : "Counter: "}${t(activeCounter.name, locale)}`
                    : `${locale === "ja" ? "宅配：" : "Delivery: "}${address}`}
                </span>
                <span className="furrow-num shrink-0 font-medium text-[var(--color-ink)]">
                  ¥{fulfillmentFee.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="furrow-total pt-3 flex items-baseline justify-between">
              <div>
                <span className="font-medium text-sm block">
                  {locale === "ja" ? "合計金額" : "Total"}
                </span>
                {family && (
                  <span
                    className={`text-[11px] font-medium ${
                      overBudget
                        ? "text-[#b45309]"
                        : "text-[var(--color-green)]"
                    }`}
                  >
                    {overBudget
                      ? locale === "ja"
                        ? `予算（¥${family.budgetJpy.toLocaleString()}）超過`
                        : `Over ¥${family.budgetJpy.toLocaleString()} budget`
                      : locale === "ja"
                      ? `予算内（¥${family.budgetJpy.toLocaleString()}）`
                      : `Within ¥${family.budgetJpy.toLocaleString()} budget`}
                  </span>
                )}
              </div>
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
                : fulfillmentMethod === "locker"
                ? locale === "ja"
                  ? "当日調理・ロッカー予約を確定"
                  : "Confirm locker pickup order"
                : fulfillmentMethod === "takeaway"
                ? locale === "ja"
                  ? "店頭・拠点テイクアウトを確定"
                  : "Confirm supplier take-away"
                : locale === "ja"
                ? "チルド宅配サービスを確定"
                : "Confirm chilled delivery order"}
            </button>

            <p className="text-xs text-[var(--color-muted)] text-center">
              {locale === "ja"
                ? "確定すると大宮シェアキッチンへ即時通知され、追跡パス画面が開きます。"
                : "Notifies Omiya Shared Kitchen immediately and opens your live order pass."}
            </p>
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
        <div className="mx-auto max-w-5xl px-4 py-12 text-sm text-[var(--color-muted)]">
          Loading checkout...
        </div>
      }
    >
      <CheckoutInner />
    </Suspense>
  );
}
