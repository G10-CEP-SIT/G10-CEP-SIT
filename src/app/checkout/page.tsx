"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Bell, Check, Package, ShieldAlert } from "lucide-react";
import { NASU_MEAL_KITS, getFarmById } from "@/data/nasu-catalog";
import { useApp } from "@/components/AppProvider";
import { t, UI_COPY } from "@/lib/i18n";

function CheckoutInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale, refreshNotifications } = useApp();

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
  const [customerName, setCustomerName] = useState("Tanaka Family / 田中ファミリー");
  const [deliveryDate, setDeliveryDate] = useState(() =>
    new Date(Date.now() + 3 * 86_400_000).toISOString().slice(0, 10)
  );
  const [deliverySlot, setDeliverySlot] = useState("18:00–20:00 (Chilled)");
  const [address, setAddress] = useState("Fukasaku 307, Minuma-ku, Saitama (SIT Omiya)");
  const [familyNote, setFamilyNote] = useState(
    "Kids ages 5 & 8 — include Omiya producer story card!"
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const chosenKits = useMemo(
    () =>
      selectedIds
        .map((id) => NASU_MEAL_KITS.find((k) => k.id === id))
        .filter((k): k is (typeof NASU_MEAL_KITS)[number] => Boolean(k)),
    [selectedIds]
  );

  const subtotal = chosenKits.reduce((sum, k) => sum + k.priceJpy, 0);
  const chilledFee = 650;
  const total = subtotal + chilledFee;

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
          address,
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

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <div className="furrow-sheet p-6 space-y-3">
        <span className="furrow-chip furrow-chip--accent">
          {locale === "ja" ? "Step 03 · 単発ミールキット注文" : "Step 03 · Pay-per-order kit"}
        </span>
        <h1 className="text-3xl sm:text-4xl">{t(UI_COPY.checkout.title, locale)}</h1>
        <div className="flex items-start gap-2.5 p-3.5 rounded-[8px] bg-[var(--color-accent-soft)] border border-[var(--color-ink)] text-xs sm:text-sm text-[var(--color-ink)]">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{t(UI_COPY.checkout.demoNotice, locale)}</span>
        </div>
      </div>

      <form
        onSubmit={handleConfirm}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        {/* Left: Kit selector + Chilled delivery details */}
        <div className="lg:col-span-7 space-y-6">
          <div className="furrow-sheet p-5 space-y-4">
            <h2 className="text-xl">
              {locale === "ja" ? "注文する大宮パックを選択" : "Select Omiya ready-to-cook pack(s)"}
            </h2>
            <div className="furrow-ruled">
              {NASU_MEAL_KITS.map((kit) => {
                const active = selectedIds.includes(kit.id);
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
                          {kit.prepMinutes} min · {kit.servings} serv · ¥
                          {kit.priceJpy.toLocaleString()}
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

          <div className="furrow-sheet p-5 space-y-4">
            <h2 className="text-xl">
              {locale === "ja" ? "チルド配送先・希望日時" : "Chilled courier delivery"}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                <label htmlFor="del-date">
                  {locale === "ja" ? "お届け希望日" : "Delivery date"}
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
                  {locale === "ja" ? "冷蔵便 時間帯" : "Chilled time slot"}
                </label>
                <select
                  id="del-slot"
                  value={deliverySlot}
                  onChange={(e) => setDeliverySlot(e.target.value)}
                >
                  <option value="14:00–16:00 (Chilled)">14:00–16:00 (Chilled)</option>
                  <option value="16:00–18:00 (Chilled)">16:00–18:00 (Chilled)</option>
                  <option value="18:00–20:00 (Chilled)">18:00–20:00 (Chilled)</option>
                  <option value="19:00–21:00 (Chilled)">19:00–21:00 (Chilled)</option>
                </select>
              </div>

              <div className="furrow-field">
                <label htmlFor="del-addr">
                  {locale === "ja" ? "お届け先住所" : "Delivery address"}
                </label>
                <input
                  id="del-addr"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
            </div>

            <div className="furrow-field">
              <label htmlFor="fam-note">
                {locale === "ja"
                  ? "キッチンへのメモ（お子さまの好み等）"
                  : "Note to Omiya Shared Kitchen"}
              </label>
              <input
                id="fam-note"
                value={familyNote}
                onChange={(e) => setFamilyNote(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Right: Furrow Ruled Bill & Confirm Trigger */}
        <div className="lg:col-span-5 furrow-entry lg:sticky lg:top-24">
          <div className="bg-[var(--color-ink)] text-[var(--color-paper-2)] px-5 py-3 flex items-center justify-between">
            <span className="text-sm font-medium flex items-center gap-2">
              <Package className="w-4 h-4" />
              {locale === "ja" ? "注文明細書（都度注文）" : "Chilled box summary"}
            </span>
            <span className="furrow-num text-xs">
              {chosenKits.length} {locale === "ja" ? "キット" : "kit(s)"}
            </span>
          </div>

          <div className="furrow-notebook p-5 space-y-4">
            <div className="furrow-ruled">
              {chosenKits.map((k) => (
                <div
                  key={k.id}
                  className="py-3 flex items-start justify-between gap-3 text-sm"
                >
                  <div>
                    <div className="font-medium text-[var(--color-ink)]">
                      {t(k.name, locale)}
                    </div>
                    <div className="text-xs text-[var(--color-muted)] mt-0.5">
                      {k.farmIds
                        .map((fid) => {
                          const f = getFarmById(fid);
                          return f ? t(f.name, locale) : fid;
                        })
                        .join(" + ")}
                    </div>
                  </div>
                  <span className="furrow-num font-medium shrink-0">
                    ¥{k.priceJpy.toLocaleString()}
                  </span>
                </div>
              ))}

              <div className="py-3 flex items-center justify-between text-sm text-[var(--color-muted)]">
                <span>{t(UI_COPY.checkout.chilledFee, locale)}</span>
                <span className="furrow-num">¥{chilledFee.toLocaleString()}</span>
              </div>
            </div>

            <div className="furrow-total pt-3 flex items-baseline justify-between">
              <span className="font-medium text-sm">
                {t(UI_COPY.checkout.total, locale)}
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
                : t(UI_COPY.checkout.confirm, locale)}
            </button>

            <p className="text-xs text-[var(--color-muted)] text-center">
              {locale === "ja"
                ? "確定すると大宮シェアキッチンへシステム通知が飛び、受取パス画面へ進みます。"
                : "Triggers an instant system notification on the Omiya Kitchen board and opens your Pickup Pass."}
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
        <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-[var(--color-muted)]">
          Loading checkout...
        </div>
      }
    >
      <CheckoutInner />
    </Suspense>
  );
}
