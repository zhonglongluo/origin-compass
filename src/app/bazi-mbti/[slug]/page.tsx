import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  DAY_MASTERS_SEO,
  getAllDayMasterMbtiSlugs,
  getDayMasterMbtiInsight,
} from "@/lib/seo/daymasterCombinations";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllDayMasterMbtiSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = getDayMasterMbtiInsight(slug);
  if (!data) return { title: "Blueprint Not Found | OriginCompass" };

  return {
    alternates: {
      canonical: `/bazi-mbti/${data.slug}`,
    },
    title: `${data.titleEn} (${data.titleZh}) | OriginCompass`,
    description: `${data.coreGiftEn} ${data.wealthEn}`,
  };
}

export default async function BaZiMbtiDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const data = getDayMasterMbtiInsight(slug);
  if (!data) notFound();

  const relatedStems = DAY_MASTERS_SEO.filter((d) => d.slug !== data.dm.slug).slice(0, 6);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="mb-8 flex flex-wrap items-center gap-2 border-b border-white/10 pb-4 text-xs text-stone-400">
        <Link href="/" className="text-amber-300 hover:underline">
          OriginCompass
        </Link>
        <span>/</span>
        <Link href="/bazi-mbti" className="hover:text-stone-200">
          BaZi × MBTI (160)
        </Link>
        <span>/</span>
        <span className="text-stone-200">
          {data.dm.stem} ({data.dm.pinyin}) × {data.mbti}
        </span>
      </div>

      {/* Hero Card */}
      <div className="glass-card rounded-2xl border-amber-300/25 p-6 sm:p-8">
        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full border border-amber-300/30 bg-amber-300/10 px-3 py-0.5 text-amber-200">
            {data.dm.stem}日主 · {data.dm.english}
          </span>
          <span className="rounded-full border border-teal-300/30 bg-teal-300/10 px-3 py-0.5 text-teal-200">
            MBTI: {data.mbti}
          </span>
          <span className="rounded-full border border-white/15 bg-white/5 px-3 py-0.5 text-stone-300">
            Baseline Friction: {data.frictionScore}%
          </span>
        </div>
        <h1 className="text-2xl font-semibold text-stone-50 sm:text-3xl">
          {data.titleEn}
        </h1>
        <p className="mt-1 text-base text-amber-100/90">{data.titleZh}</p>

        <div className="mt-6">
          <Link
            href={`/?mbti=${data.mbti}`}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-300 to-teal-200 px-5 py-3 text-sm font-semibold text-zinc-950 transition hover:opacity-95"
          >
            Run Your Full {data.mbti} + True Solar BaZi + Astrology Chart →
          </Link>
        </div>
      </div>

      {/* Bilingual Insights Grid */}
      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="glass-card rounded-2xl border-teal-400/20 p-6 space-y-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-teal-300">
            Innate Core Gift · 先天核心天赋
          </h2>
          <p className="text-sm leading-relaxed text-stone-200">{data.coreGiftEn}</p>
          <p className="text-xs leading-relaxed text-stone-400">{data.coreGiftZh}</p>
        </div>

        <div className="glass-card rounded-2xl border-rose-400/20 p-6 space-y-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-rose-300">
            Burnout Shadow · 高压内耗盲区
          </h2>
          <p className="text-sm leading-relaxed text-stone-200">{data.shadowEn}</p>
          <p className="text-xs leading-relaxed text-stone-400">{data.shadowZh}</p>
        </div>

        <div className="glass-card rounded-2xl border-amber-300/20 p-6 space-y-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-amber-200">
            Wealth & Career Leverage · 事业与搞钱杠杆
          </h2>
          <p className="text-sm leading-relaxed text-stone-200">{data.wealthEn}</p>
          <p className="text-xs leading-relaxed text-stone-400">{data.wealthZh}</p>
        </div>

        <div className="glass-card rounded-2xl p-6 space-y-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-300">
            Ideal Partner & Daily Recharge · 最佳搭档与回血仪式
          </h2>
          <p className="text-sm leading-relaxed text-stone-200">
            {data.complementEn} {data.rechargeEn}
          </p>
          <p className="text-xs leading-relaxed text-stone-400">
            {data.complementZh} {data.rechargeZh}
          </p>
        </div>
      </div>

      {/* Cross-links */}
      <div className="mt-10 border-t border-white/10 pt-6">
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">
          Compare Other Day Masters With {data.mbti}
        </h3>
        <div className="flex flex-wrap gap-2">
          {relatedStems.map((s) => (
            <Link
              key={s.slug}
              href={`/bazi-mbti/${s.slug}-${data.mbti.toLowerCase()}`}
              className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-stone-300 hover:border-amber-300/40 hover:text-amber-100"
            >
              {s.stem} ({s.pinyin}) × {data.mbti}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
