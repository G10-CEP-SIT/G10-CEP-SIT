"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Menu, PackageCheck, Sparkles, X } from "lucide-react";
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
  const showAppNav = Boolean(session) && pathname !== "/login";

  const navLinks = [
    { href: "/", label: locale === "ja" ? "今日" : "Today" },
    { href: "/family", label: locale === "ja" ? "家族" : "Family" },
    { href: "/supply", label: locale === "ja" ? "余剰在庫" : "Supply" },
    { href: "/planner", label: locale === "ja" ? "AI献立" : "Menu AI" },
    { href: "/checkout", label: locale === "ja" ? "配送・受取" : "Order" },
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
      <header className="sticky top-0 z-40 bg-[var(--md-sys-color-surface)]/92 backdrop-blur-md border-b border-[var(--md-sys-color-outline-variant)]/60">
        {/* M3 Top App Bar */}
        <div className="mx-auto max-w-6xl px-3.5 sm:px-6 h-16 flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center gap-2 sm:gap-3 min-w-0">
            <span
              className="inline-flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] furrow-num text-xs font-semibold"
              aria-hidden="true"
            >
              SR
            </span>
            <span className="min-w-0">
              <span className="furrow-display text-base sm:text-xl block leading-tight whitespace-nowrap">
                {t(UI_COPY.brandTitle, locale)}
              </span>
              <span className="text-xs text-[var(--color-muted)] hidden sm:block truncate">
                {t(UI_COPY.brandSub, locale)}
              </span>
            </span>
          </Link>

          {/* Desktop M3 Tonal Navigation Pills */}
          {showAppNav && (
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
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                      active
                        ? "bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]"
                        : "text-[var(--color-ink-2)] hover:bg-[var(--md-sys-color-surface-container-high)]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          )}

          {/* Right controls: Member chip + M3 Segmented Language Button + Icon Buttons */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {showAppNav && (
              <Link
                href="/family"
                className="furrow-btn furrow-btn--sm !px-3.5 text-xs hidden sm:inline-flex"
              >
                {session?.memberName}
              </Link>
            )}
            <div
              className="inline-flex rounded-full border border-[var(--md-sys-color-outline)] overflow-hidden bg-[var(--md-sys-color-surface-container-lowest)] shrink-0"
              role="group"
              aria-label="Language"
            >
              <button
                type="button"
                onClick={() => setLocale("en")}
                className={`px-2.5 sm:px-3 py-1 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                  locale === "en"
                    ? "bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]"
                    : "text-[var(--color-muted)] hover:bg-[var(--md-sys-color-surface-container)]"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLocale("ja")}
                className={`px-2.5 sm:px-3 py-1 text-xs font-medium whitespace-nowrap cursor-pointer border-l border-[var(--md-sys-color-outline)] transition-colors ${
                  locale === "ja"
                    ? "bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]"
                    : "text-[var(--color-muted)] hover:bg-[var(--md-sys-color-surface-container)]"
                }`}
              >
                日本語
              </button>
            </div>

            {showAppNav && (
              <>
                <button
                  type="button"
                  onClick={handleOpenDrawer}
                  className="relative inline-flex items-center justify-center w-10 h-10 rounded-full hover:bg-[var(--md-sys-color-surface-container-high)] transition-colors cursor-pointer"
                  aria-label="System notifications"
                >
                  <Bell className="w-5 h-5 text-[var(--md-sys-color-on-surface-variant)]" />
                  {unreadCount > 0 && (
                    <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--md-sys-color-error)] text-white furrow-num text-[10px] font-semibold flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setMobileNavOpen((v) => !v)}
                  className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full hover:bg-[var(--md-sys-color-surface-container-high)] transition-colors cursor-pointer"
                  aria-label="Toggle menu"
                >
                  {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Mobile Nav Dropdown */}
        {mobileNavOpen && (
          <div className="md:hidden border-t border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] px-4 py-3 flex flex-col gap-1.5">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileNavOpen(false)}
                className="px-4 py-2.5 rounded-full text-sm font-medium bg-[var(--md-sys-color-surface-container-lowest)] hover:bg-[var(--md-sys-color-secondary-container)]"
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
                href="/checkout"
                onClick={() => setMobileNavOpen(false)}
                className="furrow-btn furrow-btn--sm"
              >
                <PackageCheck className="w-4 h-4" />
                {locale === "ja" ? "配送・受取" : "Step 3 Order"}
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* M3 Modal Side Sheet: Live System Notifications */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/32">
          <div className="w-full max-w-md bg-[var(--md-sys-color-surface-container-low)] rounded-l-[28px] h-full flex flex-col shadow-2xl overflow-hidden">
            <div className="px-6 py-5 bg-[var(--md-sys-color-surface-container)] border-b border-[var(--md-sys-color-outline-variant)] flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-[var(--md-sys-color-on-surface)]">
                  {locale === "ja" ? "システム通知（キッチン連携）" : "System notifications"}
                </h2>
                <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
                  {locale === "ja"
                    ? "新規ミールキット注文と発送状況"
                    : "Live meal kit orders & kitchen status events"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="inline-flex items-center justify-center w-10 h-10 rounded-full hover:bg-[var(--md-sys-color-surface-container-high)] cursor-pointer"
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
                {locale === "ja" ? "大宮シェアキッチンを開く" : "Open Omiya Kitchen board"}
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* M3 Elevated Alert Card */}
      {latestToast && (
        <div className="fixed bottom-24 md:bottom-4 right-4 z-50 max-w-sm w-[calc(100%-2rem)] furrow-entry shadow-xl">
          <div className="bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] px-4 py-2.5 flex items-center justify-between border-b border-[var(--md-sys-color-outline-variant)]/50">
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
