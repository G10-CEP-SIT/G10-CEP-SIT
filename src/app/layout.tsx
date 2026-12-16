import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/components/AppProvider";
import { SiteHeader } from "@/components/SiteHeader";
import { MobileNav } from "@/components/MobileNav";

export const metadata: Metadata = {
  title: "Sorotte (そろって) · SIT Omiya B2B2C Ready-to-Cook Mockup",
  description:
    "Choose dinner together with morning AI, rescue near-expiry supermarket/konbini & Minuma surplus around SIT Omiya Campus, and choose locker pickup, delivery, or supplier take-away.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;600&family=Plus+Jakarta+Sans:wght@600;700&family=Roboto+Mono:wght@400;500&family=Roboto:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col">
        <AppProvider>
          <SiteHeader />
          <main className="flex-1 pb-24 md:pb-0">{children}</main>
          <footer className="mt-16 pb-24 md:pb-8 border-t border-[var(--color-rule)] bg-[var(--md-sys-color-surface-container-low)]">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-sm text-[var(--color-muted)]">
              <div>
                <span className="font-medium text-[var(--color-ink)]">
                  Sorotte (そろって) · CEP@SIT Group 10
                </span>{" "}
                — SIT Omiya Campus Pilot (Minuma-ku, Saitama · Higashi-Omiya)
              </div>
              <div className="text-xs">
                Family Co-Decision · Surplus Matching · Evening Refrigerated Lockers
              </div>
            </div>
          </footer>
          <MobileNav />
        </AppProvider>
      </body>
    </html>
  );
}
