import type { Metadata } from "next";
import { Geist_Mono, Instrument_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { ThemeProvider, ThemeScript, type Theme } from "@/components/ui/theme-provider";
import "./globals.css";

const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

export const metadata: Metadata = {
  metadataBase: new URL("https://ui.rivier.ai"),
  title: { default: "Rivier UI: React components for AI-native products", template: "%s | Rivier UI" },
  description: "A component library for AI-native development: controls, layout, motion, 3D and charts from one theme.",
  openGraph: { siteName: "Rivier UI", type: "website", images: [{ url: "https://rivier.ai/opengraph-image", width: 1200, height: 630, alt: "Rivier" }] },
  twitter: { card: "summary_large_image", images: ["https://rivier.ai/opengraph-image"] },
  robots: { index: true, follow: true, googleBot: { "max-snippet": -1, "max-image-preview": "large" } },
};

const defaults: Partial<Theme> = { mode: "light", radius: "full", accent: "aqua" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <ThemeScript defaults={defaults} />
      </head>
      <body>
        <ThemeProvider defaults={defaults}>{children}</ThemeProvider>
      </body>
    </html>
  );
}
