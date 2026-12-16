"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, PackageCheck, Sparkles, Users } from "lucide-react";
import { useApp } from "@/components/AppProvider";

const TABS = [
  { href: "/", match: (p: string) => p === "/", en: "Today", ja: "今日", icon: Home },
  {
    href: "/family",
    match: (p: string) => p.startsWith("/family"),
    en: "Family",
    ja: "家族",
    icon: Users,
  },
  {
    href: "/planner",
    match: (p: string) => p.startsWith("/planner") || p.startsWith("/vote"),
    en: "Menu AI",
    ja: "AI献立",
    icon: Sparkles,
  },
  {
    href: "/checkout",
    match: (p: string) => p.startsWith("/checkout") || p.startsWith("/order"),
    en: "Order",
    ja: "受取・配送",
    icon: PackageCheck,
  },
] as const;

export function MobileNav() {
  const pathname = usePathname();
  const { locale, session } = useApp();

  if (!session || pathname === "/login") return null;

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[var(--md-sys-color-surface-container)] border-t border-[var(--md-sys-color-outline-variant)]/50 pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-4 h-20 max-w-md mx-auto px-1">
        {TABS.map((tab) => {
          const active = tab.match(pathname);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className="group flex flex-col items-center justify-center gap-1 text-xs font-medium transition-colors"
            >
              <span
                className={`inline-flex items-center justify-center w-16 h-8 rounded-full transition-colors duration-200 ${
                  active
                    ? "bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]"
                    : "text-[var(--md-sys-color-on-surface-variant)] group-hover:bg-[var(--md-sys-color-surface-container-high)]"
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={active ? 2.3 : 1.9} />
              </span>
              <span
                className={
                  active
                    ? "text-[var(--md-sys-color-on-surface)] font-semibold"
                    : "text-[var(--md-sys-color-on-surface-variant)]"
                }
              >
                {locale === "ja" ? tab.ja : tab.en}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
