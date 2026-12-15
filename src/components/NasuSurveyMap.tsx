"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  DEFAULT_SUPPLY_ITEMS,
  LOCKER_LOCATIONS,
  NASU_FARMS,
  NASU_PRODUCE,
  type LockerLocation,
  type NasuFarm,
  type SupplyItem,
} from "@/data/nasu-catalog";
import { useApp } from "@/components/AppProvider";
import { t } from "@/lib/i18n";

type SelectedPin =
  | { kind: "farm"; item: NasuFarm }
  | { kind: "locker"; item: LockerLocation }
  | { kind: "supply"; item: SupplyItem };

/**
 * Furrow-authentic generated topographic survey map of Nasu Highland.
 * Draws contour rings in sienna, river in slate water, hedges in grass green,
 * holding edge in tangerine, subtle paper grain + fold creases restricted to map canvas,
 * and interactive farm, surplus supply, and refrigerated locker pins.
 */
export function NasuSurveyMap({ supplyItems }: { supplyItems?: SupplyItem[] }) {
  const { locale } = useApp();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [selectedPin, setSelectedPin] = useState<{
    kind: "farm" | "locker" | "supply";
    id: string;
  }>({ kind: "farm", id: NASU_FARMS[0].id });

  const activeSupply = supplyItems && supplyItems.length > 0 ? supplyItems : DEFAULT_SUPPLY_ITEMS;

  const resolvedPin: SelectedPin = (() => {
    if (selectedPin.kind === "locker") {
      const l = LOCKER_LOCATIONS.find((x) => x.id === selectedPin.id);
      if (l) return { kind: "locker", item: l };
    }
    if (selectedPin.kind === "supply") {
      const s = activeSupply.find((x) => x.id === selectedPin.id);
      if (s) return { kind: "supply", item: s };
    }
    return {
      kind: "farm",
      item: NASU_FARMS.find((f) => f.id === selectedPin.id) ?? NASU_FARMS[0],
    };
  })();

  const selectedFarm = resolvedPin.kind === "farm" ? resolvedPin.item : NASU_FARMS[0];
  const farmProduce =
    resolvedPin.kind === "farm"
      ? NASU_PRODUCE.filter((p) => p.farmId === resolvedPin.item.id)
      : [];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(320, Math.floor(rect.width));
      const h = Math.max(300, Math.floor(rect.height));
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // 1. Warm manila map ground
      ctx.fillStyle = "#f4efe2";
      ctx.fillRect(0, 0, w, h);

      // 2. Subtle paper fibre grain (strictly inside the map)
      ctx.fillStyle = "rgba(44, 36, 28, 0.03)";
      for (let i = 0; i < 420; i++) {
        const gx = ((i * 73) % 997) / 997;
        const gy = ((i * 151) % 991) / 991;
        ctx.fillRect(gx * w, gy * h, 1.4, 1.4);
      }

      // 3. Topographic contour rings radiating from Mt. Nasu (top-right highland)
      const peakX = w * 0.78;
      const peakY = h * 0.14;
      for (let level = 1; level <= 12; level++) {
        const rx = level * (w * 0.088);
        const ry = level * (h * 0.082);
        const isMajor = level % 3 === 0;
        ctx.beginPath();
        for (let a = 0; a <= Math.PI * 2 + 0.08; a += 0.12) {
          const wobble =
            1 +
            0.09 * Math.sin(a * 3 + level * 0.6) +
            0.05 * Math.cos(a * 5 - level * 0.4);
          const x = peakX + Math.cos(a) * rx * wobble;
          const y = peakY + Math.sin(a) * ry * wobble;
          if (a === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = isMajor
          ? "rgba(145, 108, 76, 0.52)"
          : "rgba(164, 128, 94, 0.28)";
        ctx.lineWidth = isMajor ? 1.35 : 0.85;
        ctx.stroke();

        // Elevation labels on major contours
        if (isMajor && level <= 9) {
          const elev = 950 - level * 50;
          ctx.fillStyle = "rgba(110, 84, 58, 0.78)";
          ctx.font = "500 10px ui-monospace, Menlo, monospace";
          ctx.fillText(
            `${elev} m`,
            Math.max(12, peakX - rx * 0.66),
            Math.min(h - 14, peakY + ry * 0.68)
          );
        }
      }

      // 4. Slate Nasu stream (Naka River tributary)
      ctx.beginPath();
      ctx.moveTo(w * 0.08, h * 0.26);
      ctx.bezierCurveTo(w * 0.28, h * 0.34, w * 0.42, h * 0.56, w * 0.64, h * 0.92);
      ctx.strokeStyle = "rgba(105, 134, 153, 0.65)";
      ctx.lineWidth = 3.2;
      ctx.stroke();

      // 5. Dotted highland hedges / field lines
      ctx.save();
      ctx.setLineDash([3, 5]);
      ctx.strokeStyle = "rgba(74, 124, 92, 0.58)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(w * 0.16, h * 0.68);
      ctx.lineTo(w * 0.48, h * 0.62);
      ctx.lineTo(w * 0.66, h * 0.42);
      ctx.stroke();
      ctx.restore();

      // 6. Holding title-plan boundary edged in tangerine
      ctx.beginPath();
      ctx.moveTo(w * 0.21, h * 0.46);
      ctx.lineTo(w * 0.69, h * 0.18);
      ctx.lineTo(w * 0.82, h * 0.58);
      ctx.lineTo(w * 0.54, h * 0.84);
      ctx.lineTo(w * 0.24, h * 0.72);
      ctx.closePath();
      ctx.fillStyle = "rgba(235, 122, 52, 0.07)";
      ctx.fill();
      ctx.strokeStyle = "#e0722d";
      ctx.lineWidth = 2;
      ctx.stroke();

      // 7. Dashed chilled delivery route between farms & shared kitchen
      const [yuai, minami, kitchen] = NASU_FARMS;
      ctx.save();
      ctx.setLineDash([6, 5]);
      ctx.strokeStyle = "#26221e";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(yuai.mapX * w, yuai.mapY * h);
      ctx.lineTo(kitchen.mapX * w, kitchen.mapY * h);
      ctx.lineTo(minami.mapX * w, minami.mapY * h);
      ctx.stroke();
      ctx.restore();

      // 8. Two faint map fold creases
      ctx.strokeStyle = "rgba(38, 34, 30, 0.08)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(w * 0.5, 0);
      ctx.lineTo(w * 0.5, h);
      ctx.moveTo(0, h * 0.52);
      ctx.lineTo(w, h * 0.52);
      ctx.stroke();

      // 9. Scale bar (bottom left)
      ctx.fillStyle = "#26221e";
      ctx.fillRect(16, h - 22, 54, 2);
      ctx.fillRect(16, h - 26, 2, 6);
      ctx.fillRect(68, h - 26, 2, 6);
      ctx.font = "500 10px ui-monospace, Menlo, monospace";
      ctx.fillText("2.5 km · NASU HIGHLAND", 16, h - 30);
    };

    draw();
    window.addEventListener("resize", draw);
    return () => window.removeEventListener("resize", draw);
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      {/* Survey Map Canvas + Interactive Pins */}
      <div className="lg:col-span-7 relative rounded-[14px] border border-[var(--color-ink)] overflow-hidden min-h-[340px] sm:min-h-[400px] bg-[#f4efe2]">
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full block"
          aria-label="Generated Nasu Highland topographic survey map"
        />

        {/* Map Legend Tag */}
        <div className="absolute top-3 left-3 bg-[var(--color-paper-2)]/95 border border-[var(--color-ink)] rounded-[6px] px-2.5 py-1.5 text-xs flex items-center gap-3">
          <span className="font-medium text-[var(--color-ink)]">
            {locale === "ja" ? "那須高原 産地サーベイ図" : "Nasu Highland survey"}
          </span>
          <span className="furrow-num text-[11px] text-[var(--color-muted)]">
            37.09°N · 140.00°E
          </span>
        </div>

        {/* Interactive Farm Pins (Disc / Diamond / Triangle) */}
        {NASU_FARMS.map((farm) => {
          const isOpen = resolvedPin.kind === "farm" && farm.id === resolvedPin.item.id;
          return (
            <button
              key={farm.id}
              type="button"
              onClick={() => setSelectedPin({ kind: "farm", id: farm.id })}
              style={{
                left: `${farm.mapX * 100}%`,
                top: `${farm.mapY * 100}%`,
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer focus:outline-none z-10"
            >
              <div className="flex items-center gap-1.5">
                <span
                  className={`flex items-center justify-center w-6 h-6 border-[1.5px] border-[var(--color-ink)] transition-transform group-hover:scale-110 ${
                    isOpen
                      ? "bg-[var(--color-accent)] scale-110 shadow-md"
                      : "bg-[var(--color-paper-2)]"
                  } ${
                    farm.pinShape === "disc"
                      ? "rounded-full"
                      : farm.pinShape === "diamond"
                      ? "rotate-45 rounded-[3px]"
                      : "rounded-[4px]"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 bg-[var(--color-ink)] ${
                      farm.pinShape === "disc" ? "rounded-full" : ""
                    }`}
                  />
                </span>
                <span
                  className={`px-2 py-0.5 rounded-[4px] border border-[var(--color-ink)] text-xs font-medium whitespace-nowrap shadow-sm ${
                    isOpen
                      ? "bg-[var(--color-ink)] text-[var(--color-paper-2)]"
                      : "bg-[var(--color-paper-2)]/95 text-[var(--color-ink)]"
                  }`}
                >
                  {farm.id === "yuai-no-mori"
                    ? locale === "ja"
                      ? "友愛の森"
                      : "Yuai no Mori"
                    : farm.id === "minamigaoka-farm"
                    ? locale === "ja"
                      ? "南ヶ丘牧場"
                      : "Minamigaoka"
                    : locale === "ja"
                    ? "那須キッチン"
                    : "Shared Kitchen"}
                  <span className="furrow-num ml-1.5 opacity-75 text-[10px]">
                    {farm.elevationM} m
                  </span>
                </span>
              </div>
            </button>
          );
        })}

        {/* Refrigerated Station & Supermarket Locker Pins */}
        {LOCKER_LOCATIONS.map((locker) => {
          const isOpen = resolvedPin.kind === "locker" && locker.id === resolvedPin.item.id;
          return (
            <button
              key={locker.id}
              type="button"
              onClick={() => setSelectedPin({ kind: "locker", id: locker.id })}
              style={{ left: `${locker.mapX * 100}%`, top: `${locker.mapY * 100}%` }}
              title={t(locker.name, locale)}
              className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer focus:outline-none z-20"
            >
              <span
                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[4px] border border-[var(--color-ink)] text-[10px] font-semibold shadow-sm transition-transform group-hover:scale-105 ${
                  isOpen
                    ? "bg-[var(--color-ink)] text-[var(--color-paper-2)] scale-105"
                    : "bg-[#d9ecff] text-[var(--color-ink)]"
                }`}
              >
                <span>{locker.type === "station" ? "🚉" : "🛒"}</span>
                <span className="hidden sm:inline">
                  {locker.type === "station"
                    ? locale === "ja"
                      ? "駅ロッカー"
                      : "Station"
                    : locale === "ja"
                    ? "スーパー"
                    : "Market"}
                </span>
              </span>
            </button>
          );
        })}

        {/* Live Farmer Surplus & Supermarket Stock Pins */}
        {activeSupply.map((sup) => {
          const isOpen = resolvedPin.kind === "supply" && sup.id === resolvedPin.item.id;
          const isSoldOut = sup.stock === "sold_out";
          return (
            <button
              key={sup.id}
              type="button"
              onClick={() => setSelectedPin({ kind: "supply", id: sup.id })}
              style={{ left: `${sup.mapX * 100}%`, top: `${sup.mapY * 100}%` }}
              title={t(sup.name, locale)}
              className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer focus:outline-none z-10"
            >
              <span
                className={`block w-3.5 h-3.5 rounded-full border border-[var(--color-ink)] transition-transform hover:scale-125 ${
                  isOpen ? "scale-125 ring-2 ring-[var(--color-accent)]" : ""
                } ${
                  isSoldOut
                    ? "bg-[var(--color-muted)] opacity-50"
                    : sup.sourceType === "farmer_surplus"
                    ? "bg-[#5a9e6f]"
                    : "bg-[#e0722d]"
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Furrow Waterproof Notebook Card for the Selected Pin */}
      <div className="lg:col-span-5 furrow-entry flex flex-col">
        <div className="bg-[var(--color-ink)] text-[var(--color-paper-2)] px-5 py-3.5 flex items-center justify-between gap-2">
          <span className="text-sm font-medium">
            {resolvedPin.kind === "locker"
              ? locale === "ja"
                ? "冷蔵ロッカー拠点"
                : "Refrigerated locker hub"
              : resolvedPin.kind === "supply"
              ? locale === "ja"
                ? "リアルタイム余剰在庫"
                : "Live surplus & stock pin"
              : locale === "ja"
              ? "産地フィールド記録"
              : "Holding field record"}
          </span>
          <span className="furrow-num text-xs bg-[var(--color-accent)] text-[var(--color-accent-ink)] px-2 py-0.5 rounded-[4px] font-medium">
            {resolvedPin.kind === "locker"
              ? `${resolvedPin.item.availableLockers} ${locale === "ja" ? "空き" : "open"}`
              : resolvedPin.kind === "supply"
              ? `-${resolvedPin.item.wasteSavedG}g`
              : `${selectedFarm.elevationM} m`}
          </span>
        </div>

        <div className="furrow-notebook flex-1 p-5 flex flex-col justify-between gap-4">
          {resolvedPin.kind === "locker" ? (
            <div>
              <p className="text-xs font-medium text-[var(--color-muted)]">
                {t(resolvedPin.item.area, locale)}
              </p>
              <h3 className="text-2xl mt-1">{t(resolvedPin.item.name, locale)}</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                <span className="furrow-chip furrow-chip--green furrow-num">
                  {resolvedPin.item.hours}
                </span>
                <span className="furrow-chip furrow-chip--accent">¥0 Pickup</span>
              </div>
              <p className="text-sm text-[var(--color-ink-2)] mt-3 leading-relaxed">
                {locale === "ja"
                  ? "夕方17:30〜22:00の帰宅途中に、6桁PINまたはQRコードで非対面受取できます。"
                  : "Pick up chilled meal kits on your commute home using a 6-digit unlock PIN or QR code."}
              </p>
            </div>
          ) : resolvedPin.kind === "supply" ? (
            <div>
              <p className="text-xs font-medium text-[var(--color-muted)]">
                {t(resolvedPin.item.sourceName, locale)} · {resolvedPin.item.unit}
              </p>
              <h3 className="text-2xl mt-1">{t(resolvedPin.item.name, locale)}</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                <span className="furrow-chip furrow-chip--accent furrow-num">
                  -{resolvedPin.item.discountPct}%
                </span>
                <span className="furrow-chip furrow-chip--green furrow-num">
                  {resolvedPin.item.stock.replace("_", " ")}
                </span>
              </div>
              <p className="text-sm text-[var(--color-ink-2)] mt-3 leading-relaxed">
                {t(resolvedPin.item.reasonTag, locale)} —{" "}
                {locale === "ja"
                  ? `${resolvedPin.item.wasteSavedG}gの食品ロス削減に貢献します。`
                  : `Rescues ${resolvedPin.item.wasteSavedG}g of food waste when matched to tonight's dinner.`}
              </p>
            </div>
          ) : (
            <div>
              <p className="text-xs font-medium text-[var(--color-muted)]">
                {t(selectedFarm.area, locale)}
              </p>
              <h3 className="text-2xl mt-1">{t(selectedFarm.name, locale)}</h3>
              <div className="mt-2">
                <span className="furrow-chip furrow-chip--green">
                  {t(selectedFarm.role, locale)}
                </span>
              </div>
              <p className="text-sm text-[var(--color-ink-2)] mt-3 leading-relaxed">
                {t(selectedFarm.summary, locale)}
              </p>

              {/* Farm produce quick links */}
              {farmProduce.length > 0 && (
                <div className="mt-4 furrow-ruled">
                  {farmProduce.map((p) => (
                    <Link
                      key={p.slug}
                      href={`/produce/${p.slug}`}
                      className="flex items-center justify-between py-2.5 text-sm hover:bg-[var(--color-paper)]/70 px-1.5 -mx-1.5 rounded transition-colors"
                    >
                      <span className="font-medium text-[var(--color-ink)]">
                        {t(p.name, locale)}
                      </span>
                      <span className="furrow-num text-xs text-[var(--color-muted)]">
                        ¥{p.priceJpy} · {locale === "ja" ? "QR案内 →" : "QR →"}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[var(--color-ink)]">
            <Link href="/supply" className="furrow-btn furrow-btn--primary furrow-btn--sm">
              {locale === "ja" ? "在庫・余剰を見る" : "Live supply feed"}
            </Link>
            <Link href="/checkout" className="furrow-btn furrow-btn--sm">
              {locale === "ja" ? "ロッカー受取へ" : "Pick locker"}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
