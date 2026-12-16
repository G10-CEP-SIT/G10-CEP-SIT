"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { RefreshCw, ShieldCheck } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { t, UI_COPY } from "@/lib/i18n";
import type { QuotaSnapshot } from "@/lib/llm-rate-limiter";

export default function AdminPage() {
  const { locale } = useApp();
  const [quota, setQuota] = useState<QuotaSnapshot | null>(null);
  const [models, setModels] = useState<{ primary: string; secondary: string } | null>(null);
  const [configured, setConfigured] = useState<boolean>(false);
  const [storageMode, setStorageMode] = useState<string>("memory");
  const [orderCount, setOrderCount] = useState<number>(0);
  const [notifCount, setNotifCount] = useState<number>(0);

  const loadAdmin = useCallback(async () => {
    try {
      const [qRes, nRes] = await Promise.all([
        fetch("/api/llm-quota", { cache: "no-store" }),
        fetch("/api/notifications", { cache: "no-store" }),
      ]);
      if (qRes.ok) {
        const q = await qRes.json();
        if (q.ok) {
          setQuota(q.quota);
          setModels(q.models);
          setConfigured(Boolean(q.configured));
        }
      }
      if (nRes.ok) {
        const n = await nRes.json();
        if (n.ok) {
          setStorageMode(n.storageMode ?? "memory");
          setOrderCount(Number(n.orderCount ?? 0));
          setNotifCount((n.notifications ?? []).length);
        }
      }
    } catch {
      // ignore poll errors
    }
  }, []);

  useEffect(() => {
    loadAdmin();
    const timer = setInterval(loadAdmin, 2500);
    return () => clearInterval(timer);
  }, [loadAdmin]);

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <div className="furrow-sheet p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="furrow-chip furrow-chip--accent">Admin only · /admin</span>
          <h1 className="text-3xl mt-2">
            {locale === "ja" ? "システム管理・LLM上限モニター" : "Admin · LLM guard & system status"}
          </h1>
          <p className="text-sm text-[var(--color-muted)] mt-1">
            {locale === "ja"
              ? "一般ユーザー画面には表示されない内部クォータ監視画面です。"
              : "Internal telemetry hidden from customer-facing routes."}
          </p>
        </div>
        <button type="button" onClick={loadAdmin} className="furrow-btn furrow-btn--sm">
          <RefreshCw className="w-4 h-4" />
          {locale === "ja" ? "更新" : "Refresh"}
        </button>
      </div>

      {/* Strict LLM Quota Guard Monitor */}
      <section className="furrow-entry">
        <div className="bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-on-surface)] border-b border-[var(--md-sys-color-outline-variant)]/60 px-5 py-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-medium flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[var(--color-accent)]" />
            {t(UI_COPY.kitchen.quotaTitle, locale)}
          </span>
          <span className="furrow-num text-xs opacity-85">
            key: {configured ? "configured" : "missing"} · main: {models?.primary ?? "—"} → sub:{" "}
            {models?.secondary ?? "—"}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[var(--color-rule)] bg-[var(--color-sheet)]">
          <div className="p-5">
            <div className="text-xs text-[var(--color-muted)]">Requests / minute (RPM)</div>
            <div className="furrow-display text-3xl furrow-num mt-1">
              {quota ? `${quota.rpm} / ${quota.maxRpm}` : "0 / 30"}
            </div>
            <div className="furrow-num text-xs text-[var(--color-muted)] mt-1">
              Hard cap · resets in {quota?.minuteResetInSec ?? 60} s
            </div>
          </div>
          <div className="p-5">
            <div className="text-xs text-[var(--color-muted)]">Tokens / minute (TPM)</div>
            <div className="furrow-display text-3xl furrow-num mt-1">
              {quota ? `${quota.tpm.toLocaleString()} / 16,000` : "0 / 16,000"}
            </div>
            <div className="furrow-num text-xs text-[var(--color-muted)] mt-1">
              Pre-reserved + reconciled
            </div>
          </div>
          <div className="p-5">
            <div className="text-xs text-[var(--color-muted)]">Requests / day (RPD)</div>
            <div className="furrow-display text-3xl furrow-num mt-1">
              {quota ? `${quota.rpd.toLocaleString()} / 14,400` : "0 / 14,400"}
            </div>
            <div className="furrow-num text-xs text-[var(--color-muted)] mt-1">
              Backend: {quota?.backend ?? "memory"}
            </div>
          </div>
        </div>
      </section>

      {/* Ops Summary */}
      <section className="furrow-sheet p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 text-sm">
          <div className="font-medium">
            {locale === "ja" ? "共有ステート・注文サマリー" : "Shared state & order summary"}
          </div>
          <div className="furrow-num text-xs text-[var(--color-muted)]">
            storage: {storageMode} · orders: {orderCount} · notifications: {notifCount}
          </div>
        </div>
        <Link href="/kitchen" className="furrow-btn furrow-btn--sm">
          {locale === "ja" ? "キッチンボードへ" : "Open kitchen board"}
        </Link>
      </section>
    </div>
  );
}
