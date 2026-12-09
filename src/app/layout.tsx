import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OriginCompass | Nature × Nurture Life Blueprint & Decision Compass",
  description:
    "Decode your innate Eastern BaZi, I Ching & Western Astrology blueprint against your acquired MBTI persona. Quantify internal friction and clarify your next move.",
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
      </body>
    </html>
  );
}
