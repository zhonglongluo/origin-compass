import Link from "next/link";
import type { Metadata } from "next";
import { MBTI_TYPES } from "@/lib/engine/cities";
import { SUN_SIGNS_SEO } from "@/lib/seo/combinations";

export const metadata: Metadata = {
  alternates: {
    canonical: "/insights",
  },
  title: "MBTI × Zodiac Nature-Nurture Library (192 Blueprints) | OriginCompass",
  description:
    "Explore all 192 combinations of 16 MBTI types and 12 Sun Signs to understand Nature vs. Nurture tension, hidden burnout triggers, and career leverage.",
};

export default function InsightsIndexPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center justify-between border-b border-white/10 pb-5">
        <Link href="/" className="text-sm font-medium text-amber-300 hover:underline">
          ← Back to OriginCompass Calculator
        </Link>
        <span className="text-xs text-stone-400">192 Indexed Blueprints</span>
      </div>

      <h1 className="text-3xl font-semibold text-stone-50 sm:text-4xl">
        MBTI × Sun Sign Nature–Nurture Library
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-stone-400">
        Browse how each acquired MBTI operating style interacts with innate Western Solar energy—then
        layer your exact Eastern BaZi, Moon, Rising, and 2026 timing cycle in the main calculator.
      </p>

      <div className="mt-10 space-y-8">
        {MBTI_TYPES.map((mbti) => (
          <section key={mbti} className="glass-card rounded-2xl p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-amber-200">{mbti} Combinations</h2>
              <Link
                href={`/?mbti=${mbti}`}
                className="text-xs text-teal-300 hover:underline"
              >
                Run Full {mbti} + BaZi Chart →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-6">
              {SUN_SIGNS_SEO.map((sun) => (
                <Link
                  key={sun.slug}
                  href={`/insights/${mbti.toLowerCase()}-${sun.slug}`}
                  className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-stone-300 transition hover:border-amber-300/50 hover:text-amber-100"
                >
                  {sun.symbol} {mbti} · {sun.sign}
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
