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
    default: "AZKAR — Halal Audit & Compliance Training",
    template: "%s · AZKAR",
  },
  description:
    "AZKAR is a Halal certification management platform covering certificates, audits, NCRs, HAS system, supply chain and traceability under MHMS 2020.",
  applicationName: "AZKAR",
  authors: [{ name: "Global Halal Supply Chain Limited HK" }],
  creator: "Global Halal Supply Chain Limited HK",
  publisher: "Global Halal Supply Chain Limited HK",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/brand/azkar-icon.png", type: "image/png", sizes: "256x256" },
    ],
    apple: "/apple-icon.png",
  },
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
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-screen bg-tq-bg text-tq-ink antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
