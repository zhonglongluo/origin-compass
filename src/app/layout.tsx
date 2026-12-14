import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/react";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://origin-compass-one.vercel.app"
  ),
  verification: {
    google: "HcpsAqabXFVhwu8snje9kEWXY1vQTKyPewn77uUCnxM",
  },
  title: "OriginCompass | Nature × Nurture Life Blueprint & Decision Compass",
  description:
    "Decode your innate Eastern BaZi, I Ching & Western Astrology blueprint against your acquired MBTI persona. Quantify internal friction and clarify your next move.",
  openGraph: {
    title: "OriginCompass | Nature × Nurture Life Blueprint & Decision Compass",
    description:
      "Eastern BaZi & I Ching × Western Astrology × Numerology × MBTI — Quantify hidden burnout and clarify your next move.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "OriginCompass | Nature × Nurture Life Blueprint",
    description:
      "Cross-map your innate BaZi & Astrology against acquired MBTI to pinpoint hidden burnout.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="celestial-bg min-h-screen antialiased selection:bg-amber-300/30 selection:text-amber-100">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
