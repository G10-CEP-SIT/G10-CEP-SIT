"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Menu, QrCode, Sparkles, X } from "lucide-react";
import { useApp } from "@/components/AppProvider";
import { t, UI_COPY } from "@/lib/i18n";

export function SiteHeader() {
  const {
    locale,
    setLocale,
    session,
    notifications,
    unreadCount,
    markNotificationsRead,
    latestToast,
    dismissToast,
  } = useApp();
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const navLinks = [
    { href: "/", label: t(UI_COPY.nav.home, locale) },
    { href: "/planner", label: t(UI_COPY.nav.planner, locale) },
    { href: "/qr-hub", label: t(UI_COPY.nav.qrHub, locale) },
    { href: "/kitchen", label: t(UI_COPY.nav.kitchen, locale) },
  ];

  const handleOpenDrawer = () => {
    setMobileNavOpen(false);
    setDrawerOpen((prev) => !prev);
    if (!drawerOpen && unreadCount > 0) {
      markNotificationsRead();
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-[var(--color-paper)]/95 backdrop-blur border-b border-[var(--color-ink)]">
        {/* Top Furrow announcement strip */}
        <div className="bg-[var(--color-ink)] text-[var(--color-paper-2)] text-xs py-1.5 px-4">
          <div className="mx-auto max-w-6xl flex items-center justify-between gap-2">
            <span className="truncate">{t(UI_COPY.banner, locale)}</span>
            <Link
              href="/vote/nasu-demo"
              className="shrink-0 underline underline-offset-2 hover:opacity-80"
            >
              {locale === "ja" ? "デモ投票室 →" : "Live vote room →"}
            </Link>
          </div>
        </div>

        {/* Main Navigation Bar */}
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5 min-w-0">
            <span
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] bg-[var(--color-accent)] text-[var(--color-ink)] border border-[var(--color-ink)] furrow-num text-xs font-medium"
              aria-hidden="true"
            >
              NS
            </span>
            <span className="truncate">
              <span className="furrow-display text-lg sm:text-xl block leading-none">
                {t(UI_COPY.brandTitle, locale)}
              </span>
              <span className="text-xs text-[var(--color-muted)] hidden sm:block">
                {t(UI_COPY.brandSub, locale)}
              </span>
            </span>
          </Link>

          {/* Desktop links */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Main">
            {navLinks.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-1.5 rounded-[6px] text-sm font-medium transition-colors ${
                    active
                      ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)] border border-[var(--color-ink)]"
                      : "text-[var(--color-ink-2)] hover:bg-[var(--color-paper-3)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right controls: Login/Member + EN/JP toggle + System Notification Bell */}
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="furrow-btn furrow-btn--sm !px-2.5 text-xs hidden sm:inline-flex"
            >
              {session ? session.memberName : locale === "ja" ? "ログイン" : "Sign in"}
            </Link>
            <div
              className="inline-flex rounded-[6px] border border-[var(--color-ink)] overflow-hidden bg-[var(--color-paper-2)]"
              role="group"
              aria-label="Language"
            >
              <button
                type="button"
                onClick={() => setLocale("en")}
                className={`px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors ${
                  locale === "en"
                    ? "bg-[var(--color-accent)] text-[var(--color-ink)]"
                    : "text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLocale("ja")}
                className={`px-2.5 py-1 text-xs font-medium cursor-pointer border-l border-[var(--color-rule)] transition-colors ${
                  locale === "ja"
                    ? "bg-[var(--color-accent)] text-[var(--color-ink)]"
                    : "text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                }`}
              >
                日本語
              </button>
            </div>

            <button
              type="button"
              onClick={handleOpenDrawer}
              className="relative furrow-btn furrow-btn--sm !px-2.5"
              aria-label="System notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-[var(--color-accent)] text-[var(--color-ink)] border border-[var(--color-ink)] furrow-num text-[11px] font-medium flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              className="md:hidden furrow-btn furrow-btn--sm !px-2.5"
              aria-label="Toggle menu"
            >
              {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Dropdown */}
        {mobileNavOpen && (
          <div className="md:hidden border-t border-[var(--color-rule)] bg-[var(--color-paper-2)] px-4 py-3 flex flex-col gap-2">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileNavOpen(false)}
                className="px-3 py-2 rounded-[6px] text-sm font-medium bg-[var(--color-paper)] border border-[var(--color-rule)]"
              >
                {item.label}
              </Link>
            ))}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Link
                href="/planner"
                onClick={() => setMobileNavOpen(false)}
                className="furrow-btn furrow-btn--primary furrow-btn--sm"
              >
                <Sparkles className="w-4 h-4" />
                {locale === "ja" ? "AI献立" : "AI Planner"}
              </Link>
              <Link
                href="/qr-hub"
                onClick={() => setMobileNavOpen(false)}
                className="furrow-btn furrow-btn--sm"
              >
                <QrCode className="w-4 h-4" />
                {locale === "ja" ? "QRタグ" : "QR Tags"}
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Live System Notification Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/25">
          <div className="w-full max-w-md bg-[var(--color-paper)] border-l border-[var(--color-ink)] h-full flex flex-col shadow-2xl">
            <div className="px-5 py-4 bg-[var(--color-ink)] text-[var(--color-paper-2)] flex items-center justify-between">
              <div>
                <h2 className="!text-[var(--color-paper-2)] text-base">
                  {locale === "ja" ? "システム通知（キッチン連携）" : "System notifications"}
                </h2>
                <p className="text-xs opacity-80">
                  {locale === "ja"
                    ? "新規ミールキット注文と発送状況"
                    : "Live meal kit orders & kitchen status events"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 rounded-[6px] hover:bg-white/10 cursor-pointer"
                aria-label="Close notifications"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {notifications.length === 0 ? (
                <div className="furrow-sheet p-5 text-sm text-[var(--color-muted)]">
                  {locale === "ja"
                    ? "まだ通知はありません。注文を確定すると、ここにリアルタイム通知が届きます。"
                    : "No system notifications yet. Place a simulated order to trigger a live kitchen alert."}
                </div>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    className="furrow-sheet p-4 border-l-4 border-l-[var(--color-accent)]"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-medium text-sm text-[var(--color-ink)]">
                        {locale === "ja" ? n.titleJa : n.titleEn}
                      </span>
                      <span className="furrow-num text-[11px] text-[var(--color-muted)]">
                        {new Date(n.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--color-muted)] mb-2">
                      {locale === "ja" ? n.bodyJa : n.bodyEn}
                    </p>
                    {n.orderId && (
                      <div className="flex gap-2">
                        <Link
                          href={`/order/${n.orderId}`}
                          onClick={() => setDrawerOpen(false)}
                          className="text-xs font-medium underline"
                        >
                          {locale === "ja" ? "家族用ストーリー画面" : "Family tracker"}
                        </Link>
                        <Link
                          href="/kitchen"
                          onClick={() => setDrawerOpen(false)}
                          className="text-xs font-medium underline"
                        >
                          {locale === "ja" ? "キッチン管理" : "Kitchen board"}
                        </Link>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            <div className="p-4 border-t border-[var(--color-rule)] bg-[var(--color-paper-2)]">
              <Link
                href="/kitchen"
                onClick={() => setDrawerOpen(false)}
                className="furrow-btn furrow-btn--primary w-full"
              >
                {locale === "ja" ? "シェアキッチン通知ボードを開く" : "Open Nasu Kitchen board"}
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Live Incoming System Notification Toast */}
      {latestToast && (
        <div className="fixed bottom-4 right-4 z-50 max-w-sm w-[calc(100%-2rem)] furrow-entry">
          <div className="bg-[var(--color-accent)] text-[var(--color-accent-ink)] px-4 py-2 flex items-center justify-between border-b border-[var(--color-ink)]">
            <span className="text-xs font-medium flex items-center gap-1.5">
              <Bell className="w-3.5 h-3.5" />
              {locale === "ja" ? "システム通知" : "Live kitchen alert"}
            </span>
            <button
              type="button"
              onClick={dismissToast}
              className="p-0.5 hover:opacity-70 cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-4 bg-[var(--color-paper-2)]">
            <p className="font-medium text-sm text-[var(--color-ink)]">
              {locale === "ja" ? latestToast.titleJa : latestToast.titleEn}
            </p>
            <p className="text-xs text-[var(--color-muted)] mt-1">
              {locale === "ja" ? latestToast.bodyJa : latestToast.bodyEn}
            </p>
            <div className="mt-3 flex items-center gap-2">
              <Link
                href="/kitchen"
                onClick={dismissToast}
                className="furrow-btn furrow-btn--sm furrow-btn--primary"
              >
                {locale === "ja" ? "キッチンで確認" : "View in kitchen"}
              </Link>
              {latestToast.orderId && (
                <Link
                  href={`/order/${latestToast.orderId}`}
                  onClick={dismissToast}
                  className="furrow-btn furrow-btn--sm"
                >
                  {locale === "ja" ? "注文詳細" : "Order sheet"}
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
