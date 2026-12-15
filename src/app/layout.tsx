import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/components/AppProvider";
import { SiteHeader } from "@/components/SiteHeader";
import { MobileNav } from "@/components/MobileNav";

export const metadata: Metadata = {
  title: "Nasu Family Tables · Bringing Nasu Foods to Family Tables",
  description:
    "Connecting on-site recipe guidance at Yuai no Mori & Minamigaoka Farm with AI-planned, family-voted chilled Nasu meal kits.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;600&family=Red+Hat+Display:wght@600&family=Red+Hat+Mono:wght@400;500&family=Red+Hat+Text:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col">
        <AppProvider>
          <SiteHeader />
          <main className="flex-1 pb-20 md:pb-0">{children}</main>
          <footer className="mt-16 pb-20 md:pb-8 border-t border-[var(--color-ink)] bg-[var(--color-paper-2)]">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-sm text-[var(--color-muted)]">
              <div>
                <span className="font-medium text-[var(--color-ink)]">
                  Nasu Family Tables · CEP@SIT Group 10
                </span>{" "}
                — Problem #4 Agriculture (Yuai no Mori &amp; Minamigaoka Farm)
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
