import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  getAllCombinationSlugs,
  getCombinationInsight,
  SUN_SIGNS_SEO,
} from "@/lib/seo/combinations";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllCombinationSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const insight = getCombinationInsight(slug);
  if (!insight) return { title: "Blueprint Not Found | OriginCompass" };

  return {
    alternates: {
      canonical: `/insights/${insight.slug}`,
    },
    title: `${insight.mbti} + ${insight.sun.sign} Sun: Hidden Friction, Career & BaZi Insight | OriginCompass`,
    description: `${insight.tensionAnalysis.slice(0, 155)}...`,
  };
}

export default async function CombinationInsightPage({ params }: PageProps) {
  const { slug } = await params;
  const insight = getCombinationInsight(slug);
  if (!insight) notFound();

  const relatedSigns = SUN_SIGNS_SEO.filter((s) => s.slug !== insight.sun.slug).slice(0, 6);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: `Why do ${insight.mbti} with a ${insight.sun.sign} Sun experience burnout?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `${insight.burnoutTrigger} Baseline Nature-vs-Nurture friction for ${insight.mbti} × ${insight.sun.sign} is ${insight.frictionScore}% (${insight.frictionLevel}).`,
        },
      },
      {
        "@type": "Question",
        name: `What careers suit an ${insight.mbti} ${insight.sun.sign} best?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: insight.careerLeverage,
        },
      },
      {
        "@type": "Question",
        name: `How should an ${insight.mbti} ${insight.sun.sign} make big decisions?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: insight.decisionRule,
        },
      },
    ],
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <div className="mb-8 flex items-center justify-between border-b border-white/10 pb-4 text-xs text-stone-400">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-amber-300 hover:underline">
            OriginCompass
          </Link>
          <span>/</span>
          <Link href="/insights" className="hover:text-stone-200">
            Insights Library
          </Link>
          <span>/</span>
          <span className="text-stone-200">
            {insight.mbti} × {insight.sun.sign}
          </span>
        </div>
      </div>

      {/* Header */}
      <div className="glass-card rounded-2xl border-amber-300/25 p-6 sm:p-8">
        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full border border-amber-300/30 bg-amber-300/10 px-3 py-0.5 text-amber-200">
            {insight.sun.symbol} {insight.sun.sign} ({insight.sun.element}) × {insight.mbti}
          </span>
          <span className="rounded-full border border-white/15 bg-white/5 px-3 py-0.5 text-stone-300">
            Baseline Friction: {insight.frictionScore}% ({insight.frictionLevel})
          </span>
        </div>
        <h1 className="text-2xl font-semibold text-stone-50 sm:text-3xl">
          {insight.headline}
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-stone-300">
          {insight.tensionAnalysis}
        </p>

        <div className="mt-6">
          <Link
            href={`/?mbti=${insight.mbti}`}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-300 to-teal-200 px-5 py-3 text-sm font-semibold text-zinc-950 transition hover:opacity-95"
          >
            Calculate Your Full {insight.mbti} + BaZi + Moon/Rising Blueprint →
          </Link>
        </div>
      </div>

      {/* Insight Blocks */}
      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="glass-card rounded-2xl border-rose-400/20 p-6">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-rose-300">
            Hidden Burnout Trigger
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-stone-200">
            {insight.burnoutTrigger}
          </p>
        </div>

        <div className="glass-card rounded-2xl border-teal-400/20 p-6">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-teal-300">
            Career & Leverage Edge
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-stone-200">
            {insight.careerLeverage}
          </p>
        </div>

        <div className="glass-card rounded-2xl p-6">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-amber-200">
            Action & Decision Rule
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-stone-200">
            {insight.decisionRule}
          </p>
        </div>

        <div className="glass-card rounded-2xl p-6">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-300">
            Why Add Eastern BaZi & 2026 Timing?
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-stone-300">
            {insight.baziBridge}
          </p>
        </div>
      </div>

      {/* Deep FAQ & Bilingual Summary for SEO Richness */}
      <section className="glass-card mt-6 rounded-2xl p-6 space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-amber-200">
          Key Questions: {insight.mbti} × {insight.sun.sign} ({insight.sun.signZh})
        </h2>
        <div className="space-y-3 text-xs leading-relaxed text-stone-300">
          <div>
            <h3 className="font-semibold text-stone-100">
              How rare or intense is the {insight.mbti} + {insight.sun.sign} combination?
            </h3>
            <p className="mt-1 text-stone-400">
              With a {insight.sun.modality} {insight.sun.element} solar core driving {insight.sun.coreDrive}, pairing it with {insight.mbti} produces a {insight.frictionScore}% baseline friction rating ({insight.frictionLevel}). Knowing your Moon sign, Rising sign, and Eastern BaZi Five Elements refines this further into a personalized 5-axis radar.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-stone-100">
              中文核心速览（{insight.mbti} × 太阳{insight.sun.signZh}）
            </h3>
            <p className="mt-1 text-stone-400">
              太阳{insight.sun.signZh}（{insight.sun.element}象）的先天核心驱动力偏重「{insight.sun.coreDriveZh}」，与后天 {insight.mbti} 人格叠加后基础张力指数为 {insight.frictionScore}%。点击上方按钮填入出生时间与城市，即可免费叠加真太阳时八字、月亮/上升星座与 2026–2027 流年周期，生成完整五维反内耗雷达图。
            </p>
          </div>
        </div>
      </section>

      {/* Internal linking for SEO crawlability */}
      <div className="mt-10 border-t border-white/10 pt-6">
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">
          More {insight.mbti} × Sun Sign Blueprints
        </h3>
        <div className="flex flex-wrap gap-2">
          {relatedSigns.map((s) => (
            <Link
              key={s.slug}
              href={`/insights/${insight.mbti.toLowerCase()}-${s.slug}`}
              className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-stone-300 hover:border-amber-300/40 hover:text-amber-100"
            >
              {s.symbol} {insight.mbti} + {s.sign}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
