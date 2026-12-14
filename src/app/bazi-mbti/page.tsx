import Link from "next/link";
import type { Metadata } from "next";
import { MBTI_TYPES } from "@/lib/engine/cities";
import { DAY_MASTERS_SEO } from "@/lib/seo/daymasterCombinations";

export const metadata: Metadata = {
  alternates: {
    canonical: "/bazi-mbti",
  },
  title: "BaZi 10 Day Masters × 16 MBTI Library (160 Blueprints) | OriginCompass",
  description:
    "Explore all 160 combinations of Eastern BaZi Day Masters (甲乙丙丁戊己庚辛壬癸) and 16 MBTI types—career leverage, burnout patterns, and ideal co-founder matches.",
};

export default function BaZiMbtiIndexPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
        <Link href="/" className="text-sm font-medium text-amber-300 hover:underline">
          ← Back to OriginCompass Calculator / 返回本元罗盘
        </Link>
        <div className="flex items-center gap-4 text-xs text-stone-400">
          <Link href="/insights" className="text-teal-300 hover:underline">
            192 MBTI × Zodiac Library →
          </Link>
          <span>160 BaZi × MBTI Blueprints</span>
        </div>
      </div>

      <h1 className="text-3xl font-semibold text-stone-50 sm:text-4xl">
        BaZi 10 Day Masters × 16 MBTI Library
      </h1>
      <p className="mt-2 text-sm text-stone-400">
        十天干日主（甲乙丙丁戊己庚辛壬癸）× 16 型人格深度交叉图谱 — 查看先天日主与后天 MBTI 的天赋共振与反内耗指南。
      </p>

      <div className="mt-10 space-y-6">
        {DAY_MASTERS_SEO.map((dm) => (
          <section key={dm.slug} className="glass-card rounded-2xl p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-amber-200">
                {dm.stem} · {dm.pinyin} ({dm.english})
              </h2>
              <span className="text-xs text-stone-400">{dm.element}</span>
            </div>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
              {MBTI_TYPES.map((mbti) => (
                <Link
                  key={mbti}
                  href={`/bazi-mbti/${dm.slug}-${mbti.toLowerCase()}`}
                  className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-2 text-center text-xs font-medium text-stone-300 transition hover:border-amber-300/50 hover:text-amber-100"
                >
                  {dm.stem} × {mbti}
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
