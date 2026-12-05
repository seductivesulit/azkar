import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "AZKAR — Halal certification management",
    template: "%s · AZKAR",
  },
  description:
    "AZKAR is a Halal certification management platform covering certificates, audits, NCRs, HAS system, supply chain and traceability under MHMS 2020.",
  applicationName: "AZKAR",
  robots: { index: true, follow: true },
};

/**
 * Every route renders per request so the per-request CSP nonce can be attached
 * to the framework scripts and styles; a prerendered page cannot carry it.
 */
export const dynamic = "force-dynamic";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} min-h-screen bg-tq-bg text-tq-ink antialiased`}>
        {children}
      </body>
    </html>
  );
}
