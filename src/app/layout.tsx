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
          <main className="flex-1 pb-24 md:pb-8">{children}</main>
          <MobileNav />
        </AppProvider>
      </body>
    </html>
  );
}
