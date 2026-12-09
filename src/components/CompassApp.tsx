"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Compass,
  Sparkles,
  Flame,
  ShieldAlert,
  ArrowRight,
  Lock,
  Unlock,
  Copy,
  Check,
  Globe,
  RefreshCw,
  Printer,
  Users,
  BookOpen,
  Download,
} from "lucide-react";
import { downloadBlueprintPosterPng } from "@/lib/poster";
import { CITY_PRESETS, MBTI_TYPES } from "@/lib/engine/cities";
import {
  FiveElement,
  FocusArea,
  FullAnalysisResult,
  Gender,
  Locale,
  MBTIType,
} from "@/lib/engine/types";
import { RadarChart } from "./RadarChart";
import { CompatibilityPanel } from "./CompatibilityPanel";
import { DecisionOraclePanel } from "./DecisionOraclePanel";
import { QuickMbtiQuiz } from "./QuickMbtiQuiz";

const ELEMENT_COLORS: Record<FiveElement, string> = {
  Wood: "bg-emerald-400",
  Fire: "bg-rose-400",
  Earth: "bg-amber-400",
  Metal: "bg-slate-300",
  Water: "bg-sky-400",
};

const ELEMENT_ZH: Record<FiveElement, string> = {
  Wood: "木 Wood",
  Fire: "火 Fire",
  Earth: "土 Earth",
  Metal: "金 Metal",
  Water: "水 Water",
};

const FOCUS_OPTIONS: { id: FocusArea; en: string; zh: string }[] = [
  { id: "career", en: "Career & Pivot", zh: "事业与转行" },
  { id: "wealth", en: "Wealth & Leverage", zh: "搞钱与副业" },
  { id: "love", en: "Relationships", zh: "感情与合拍" },
  { id: "burnout", en: "Burnout & Clarity", zh: "内耗与迷茫" },
];

export function CompassApp() {
  const [locale, setLocale] = useState<Locale>("en");
  const [activeTab, setActiveTab] = useState<"personal" | "compatibility" | "oracle">("personal");
  const [showMbtiQuiz, setShowMbtiQuiz] = useState(false);
  const [quizResultBadge, setQuizResultBadge] = useState<MBTIType | null>(null);

  const [birthDate, setBirthDate] = useState("1996-08-15");
  const [birthTime, setBirthTime] = useState("14:30");
  const [unknownTime, setUnknownTime] = useState(false);
  const [cityId, setCityId] = useState("shanghai");
  const [gender, setGender] = useState<Gender>("male");
  const [mbti, setMbti] = useState<MBTIType>("ISTJ");
  const [focusArea, setFocusArea] = useState<FocusArea>("career");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<FullAnalysisResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const [unlocking, setUnlocking] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [demoUnlocked, setDemoUnlocked] = useState(false);
  const [paidVerified, setPaidVerified] = useState(false);
  const [showAlipayModal, setShowAlipayModal] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const alipayUrl =
    process.env.NEXT_PUBLIC_ALIPAY_URL ||
    "https://qr.alipay.com/2m6112208i0gdlau7w6npfb";

  // Pick up ?mbti=XXXX from SEO pages, restore chart after Creem redirect & verify payment on server
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paramMbti = params.get("mbti")?.toUpperCase() as MBTIType | undefined;
    if (paramMbti && MBTI_TYPES.includes(paramMbti)) {
      setMbti(paramMbti);
    }

    const checkoutId = params.get("checkout_id");
    if (params.get("payment") === "verify" && checkoutId) {
      // Restore the user's pre-checkout blueprint from localStorage
      try {
        const cached = window.localStorage.getItem("oc_last_result");
        if (cached) {
          setResult(JSON.parse(cached) as FullAnalysisResult);
        }
      } catch {
        // ignore storage errors
      }

      fetch(`/api/checkout/verify?${params.toString()}`)
        .then((r) => r.json())
        .then((data: { verified?: boolean; error?: string }) => {
          if (data.verified) {
            setIsUnlocked(true);
            setPaidVerified(true);
            window.history.replaceState({}, "", "/");
          } else {
            setCheckoutError(data.error || "Payment verification failed.");
          }
        })
        .catch(() => {
          setCheckoutError("Unable to verify payment status. Please contact support.");
        });
    }
  }, []);

  const selectedCity =
    CITY_PRESETS.find((c) => c.id === cityId) ?? CITY_PRESETS[0];

  const t = (en: string, zh: string) => (locale === "en" ? en : zh);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setCheckoutError(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          birthDate,
          birthTime,
          unknownTime,
          lat: selectedCity.lat,
          lng: selectedCity.lng,
          utcOffset: selectedCity.utcOffset,
          cityLabel: selectedCity.name[locale],
          gender,
          mbti,
          focusArea,
          targetYear: 2026,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");
      setResult(data as FullAnalysisResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  async function handleUnlockFullReport() {
    if (!result) return;
    setUnlocking(true);
    setCheckoutError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          blueprintSummary: `${result.synthesis.archetype.title.en} (${result.acquired.mbti})`,
        }),
      });
      const data = (await res.json()) as {
        demoMode?: boolean;
        unlocked?: boolean;
        checkoutUrl?: string;
        message?: string;
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || "Checkout failed");

      if (data.checkoutUrl) {
        try {
          window.localStorage.setItem("oc_last_result", JSON.stringify(result));
        } catch {
          // ignore storage errors
        }
        window.location.href = data.checkoutUrl;
        return;
      }
      if (data.demoMode && data.unlocked) {
        setIsUnlocked(true);
        setDemoUnlocked(true);
      }
    } catch (err) {
      setCheckoutError(err instanceof Error ? err.message : "Unable to start checkout");
    } finally {
      setUnlocking(false);
    }
  }

  function handleCopyShareCard() {
    if (!result) return;
    const { bazi, astrology, numerology } = result.innate;
    const { archetype, alignmentScore, frictionIndex } = result.synthesis;
    const text =
      locale === "en"
        ? `OriginCompass Blueprint | ${archetype.title.en}\nNature: ${bazi.pillars.day.ganZhi} (${bazi.dayMaster.element}) • ${astrology.sun.sign} Sun / ${astrology.moon.sign} Moon • Gate ${astrology.solarGate.gate} • Life Path ${numerology.lifePath}\nNurture: ${result.acquired.mbti}\nAlignment: ${alignmentScore}% | Friction Index: ${frictionIndex}%`
        : `本元罗盘 OriginCompass | ${archetype.title.zh}\n先天底盘：${bazi.pillars.day.ganZhi}日主(${bazi.dominantElement}旺) · 太阳${astrology.sun.signZh}/月亮${astrology.moon.signZh} · 第${astrology.solarGate.gate}卦「${astrology.solarGate.hexagramZh}」 · 灵数${numerology.lifePath}\n后天模式：${result.acquired.mbti}\n先天后天契合度：${alignmentScore}% | 隐性内耗指数：${frictionIndex}%`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleCopyMasterPrompt() {
    if (!result) return;
    navigator.clipboard.writeText(result.synthesis.fullReport.masterPrompt[locale]);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2200);
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-4 pb-20 pt-6 sm:px-6 lg:px-8">
      {/* Top Navbar */}
      <header className="no-print flex items-center justify-between gap-3 border-b border-white/10 pb-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-300/30 bg-amber-300/10 text-amber-200">
            <Compass className="h-5 w-5" />
          </div>
          <div className="truncate">
            <span className="text-base font-semibold tracking-tight text-stone-100">
              OriginCompass
            </span>
            <span className="ml-2 hidden text-xs text-stone-400 sm:inline">
              {t("Nature × Nurture Engine", "本元罗盘 · 先天×后天")}
            </span>
          </div>
        </div>

        <nav className="flex shrink-0 items-center gap-3 text-sm text-stone-300 sm:gap-5">
          <Link
            href="/insights"
            className="hidden items-center gap-1.5 whitespace-nowrap transition hover:text-amber-200 sm:inline-flex"
          >
            <BookOpen className="h-3.5 w-3.5" />
            {t("192 Insights", "192 人格库")}
          </Link>
          <Link href="/pricing" className="whitespace-nowrap transition hover:text-amber-200">
            {t("Pricing", "定价")}
          </Link>
          <button
            type="button"
            onClick={() => setLocale(locale === "en" ? "zh" : "en")}
            className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-stone-200 transition hover:border-amber-300/40 hover:text-amber-200"
          >
            <Globe className="h-3.5 w-3.5" />
            {locale === "en" ? "中文" : "EN"}
          </button>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="no-print mx-auto max-w-3xl pb-8 pt-10 text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-300/25 bg-amber-300/10 px-3.5 py-1 text-xs font-medium text-amber-200">
          <Sparkles className="h-3.5 w-3.5" />
          {t(
            "Eastern BaZi & I Ching × Western Astrology × MBTI",
            "东方八字易经 × 西方星盘三巨头 × 生命灵数 × MBTI"
          )}
        </div>
        <h1 className="text-3xl font-semibold tracking-tight text-stone-50 sm:text-5xl sm:leading-[1.15]">
          {t(
            "Decode Your Nature. Align Your Nurture.",
            "解码你的先天底盘，校准后天行动罗盘"
          )}
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-stone-400 sm:text-base">
          {t(
            "Our deterministic astronomical & BaZi engine cross-maps your innate blueprint against your acquired MBTI persona to pinpoint hidden burnout and clarify your next move.",
            "基于真太阳时八字、NASA 级天文星盘与 64 卦黄道算法，交叉量化你的先天配置与后天 MBTI 错位，一针见血找出内耗根源与下一步动作。"
          )}
        </p>

        {/* Mode Switcher */}
        <div className="mt-6 inline-flex flex-wrap justify-center gap-1 rounded-xl border border-white/10 bg-black/40 p-1">
          <button
            type="button"
            onClick={() => setActiveTab("personal")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              activeTab === "personal"
                ? "bg-amber-300 text-zinc-950"
                : "text-stone-300 hover:text-stone-100"
            }`}
          >
            <Compass className="h-3.5 w-3.5" />
            {t("Personal Blueprint", "个人人生罗盘")}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("compatibility")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              activeTab === "compatibility"
                ? "bg-amber-300 text-zinc-950"
                : "text-stone-300 hover:text-stone-100"
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            {t("2-Person Compatibility", "双人关系合盘")}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("oracle")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              activeTab === "oracle"
                ? "bg-amber-300 text-zinc-950"
                : "text-stone-300 hover:text-stone-100"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {t("I Ching Decision Oracle", "当下决策一卦")}
          </button>
        </div>
      </section>

      {activeTab === "compatibility" ? (
        <CompatibilityPanel locale={locale} />
      ) : activeTab === "oracle" ? (
        <DecisionOraclePanel locale={locale} />
      ) : (
        <>
          {/* Personal Input Card */}
          <section className="no-print glass-card mx-auto w-full max-w-4xl rounded-2xl p-6 shadow-2xl sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-stone-400">
                    {t("Birth Date (Gregorian)", "出生日期（阳历）")}
                  </label>
                  <input
                    type="date"
                    required
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-stone-100 outline-none transition focus:border-amber-300/60"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="text-xs font-medium uppercase tracking-wider text-stone-400">
                      {t("Birth Time", "出生时间")}
                    </label>
                    <label className="flex cursor-pointer items-center gap-1.5 text-xs text-stone-400">
                      <input
                        type="checkbox"
                        checked={unknownTime}
                        onChange={(e) => setUnknownTime(e.target.checked)}
                        className="rounded border-white/20 bg-black/50 accent-amber-300"
                      />
                      {t("Unknown", "不确定")}
                    </label>
                  </div>
                  <input
                    type="time"
                    disabled={unknownTime}
                    value={birthTime}
                    onChange={(e) => setBirthTime(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-stone-100 outline-none transition focus:border-amber-300/60 disabled:opacity-40"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-stone-400">
                    {t("Birth City (True Solar & Rising)", "出生城市（真太阳时 & 上升）")}
                  </label>
                  <select
                    value={cityId}
                    onChange={(e) => setCityId(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-stone-100 outline-none transition focus:border-amber-300/60"
                  >
                    {CITY_PRESETS.map((city) => (
                      <option key={city.id} value={city.id} className="bg-zinc-900">
                        {city.name[locale]} (UTC{city.utcOffset >= 0 ? `+${city.utcOffset}` : city.utcOffset})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-stone-400">
                    {t("Energy Polarity (For Bagua Ming Gua)", "性别（用于后天命卦方位）")}
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(["male", "female", "other"] as Gender[]).map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setGender(g)}
                        className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
                          gender === g
                            ? "border-amber-300/70 bg-amber-300/15 text-amber-100"
                            : "border-white/10 bg-white/5 text-stone-400 hover:border-white/25"
                        }`}
                      >
                        {g === "male"
                          ? t("Male", "男")
                          : g === "female"
                            ? t("Female", "女")
                            : t("Neutral", "中性")}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-stone-400">
                    {t("Primary Focus Right Now", "你当下最关注的方向")}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {FOCUS_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setFocusArea(opt.id)}
                        className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
                          focusArea === opt.id
                            ? "border-teal-300/70 bg-teal-300/15 text-teal-100"
                            : "border-white/10 bg-white/5 text-stone-400 hover:border-white/25"
                        }`}
                      >
                        {opt[locale]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-medium uppercase tracking-wider text-stone-400">
                    {t("Acquired Persona (Select Your MBTI)", "后天人格模式（选择你的 MBTI）")}
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowMbtiQuiz(true)}
                    className="inline-flex items-center gap-1 rounded-full border border-teal-300/40 bg-teal-400/10 px-3 py-1 text-[11px] font-medium text-teal-200 transition hover:bg-teal-400/20"
                  >
                    <Sparkles className="h-3 w-3" />
                    {t("Don't know? 30-sec Quick Test", "不知道 MBTI？30 秒极速快测")}
                  </button>
                </div>
                {quizResultBadge && (
                  <p className="mb-2 text-xs text-teal-200">
                    {t(
                      `Quick test matched you as ${quizResultBadge} — auto-selected below!`,
                      `30 秒快测结果：${quizResultBadge}，已为你自动选中！`
                    )}
                  </p>
                )}
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                  {MBTI_TYPES.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setMbti(type)}
                      className={`rounded-lg border py-2 text-xs font-semibold tracking-wide transition ${
                        mbti === type
                          ? "border-teal-300/80 bg-teal-400/20 text-teal-100 shadow-sm"
                          : "border-white/10 bg-white/[0.03] text-stone-400 hover:border-white/25 hover:text-stone-200"
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-300 via-amber-200 to-teal-200 px-6 py-3.5 text-sm font-semibold text-zinc-950 shadow-lg transition hover:opacity-95 disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    {t("Calculating Ephemeris & BaZi...", "正在精确推算真太阳时与星历...")}
                  </>
                ) : (
                  <>
                    {t("Generate My Nature × Nurture Blueprint", "立即生成我的先天×后天人生罗盘")}
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          </section>

          {/* Results Dashboard */}
          {result && (
            <main className="mt-10 space-y-6">
              {/* 1. Shareable Archetype Hero Card */}
              <section className="glass-card relative overflow-hidden rounded-2xl border-amber-300/25 p-6 sm:p-8">
                <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
                  <div className="max-w-2xl">
                    <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-full border border-amber-300/30 bg-amber-300/10 px-2.5 py-0.5 text-amber-200">
                        {t("Cross-System Archetype", "跨体系人生原型")}
                      </span>
                      <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-stone-300">
                        {t("True Solar", "真太阳时")}: {result.innate.bazi.trueSolarTime}
                      </span>
                      {result.synthesis.llmEnhanced && (
                        <span className="rounded-full border border-teal-300/30 bg-teal-300/10 px-2.5 py-0.5 text-teal-200">
                          AI Enhanced
                        </span>
                      )}
                    </div>
                    <h2 className="text-2xl font-semibold text-stone-50 sm:text-3xl">
                      {result.synthesis.archetype.title[locale]}
                    </h2>
                    <p className="mt-1.5 text-sm text-stone-300">
                      {result.synthesis.archetype.subtitle[locale]}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-4">
                    <div className="rounded-xl border border-teal-300/25 bg-teal-400/10 px-4 py-3 text-center">
                      <div className="text-2xl font-bold text-teal-200">
                        {result.synthesis.alignmentScore}%
                      </div>
                      <div className="text-[11px] text-teal-100/80">
                        {t("Alignment", "先后天契合度")}
                      </div>
                    </div>
                    <div className="rounded-xl border border-rose-300/25 bg-rose-400/10 px-4 py-3 text-center">
                      <div className="text-2xl font-bold text-rose-200">
                        {result.synthesis.frictionIndex}%
                      </div>
                      <div className="text-[11px] text-rose-100/80">
                        {t("Friction Index", "隐性内耗指数")}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                  <p className="text-sm leading-relaxed text-stone-200">
                    {result.synthesis.llmNarrative
                      ? result.synthesis.llmNarrative[locale]
                      : result.synthesis.freeTeaser[locale]}
                  </p>
                  <div className="no-print flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => downloadBlueprintPosterPng(result, locale)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300/40 bg-amber-300/15 px-3 py-1.5 text-xs font-semibold text-amber-100 transition hover:bg-amber-300/25"
                    >
                      <Download className="h-3.5 w-3.5" />
                      {t("Save Poster PNG", "保存高清卡片图 (4:5)")}
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyShareCard}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-stone-200 transition hover:border-amber-300/50 hover:text-amber-200"
                    >
                      {copied ? <Check className="h-3.5 w-3.5 text-teal-300" /> : <Copy className="h-3.5 w-3.5" />}
                      {copied
                        ? t("Copied!", "已复制文案！")
                        : t("Copy Summary", "复制摘要文案")}
                    </button>
                    {isUnlocked && (
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-teal-300/40 bg-teal-300/15 px-3 py-1.5 text-xs font-semibold text-teal-100 transition hover:bg-teal-300/25"
                      >
                        <Printer className="h-3.5 w-3.5" />
                        {t("Export PDF", "导出 PDF")}
                      </button>
                    )}
                  </div>
                </div>
              </section>

              {/* 2. Radar Chart + Conflict / Superpower */}
              <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="glass-card rounded-2xl p-6 lg:col-span-5">
                  <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-amber-200">
                    {t("5-Axis Nature vs. Nurture Map", "五维先天 × 后天对比雷达图")}
                  </h3>
                  <RadarChart data={result.synthesis.radar} locale={locale} />
                </div>

                <div className="flex flex-col gap-5 lg:col-span-7">
                  <div className="glass-card rounded-2xl border-rose-400/20 p-6">
                    <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-rose-300">
                      <ShieldAlert className="h-4 w-4" />
                      {t("Primary Tension Point", "头号内耗错位轴")} ·{" "}
                      {result.synthesis.primaryConflict.label[locale]}
                    </div>
                    <p className="text-sm leading-relaxed text-stone-200">
                      {result.synthesis.primaryConflict.diagnosis[locale]}
                    </p>
                  </div>

                  <div className="glass-card rounded-2xl border-teal-400/20 p-6">
                    <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-300">
                      <Flame className="h-4 w-4" />
                      {t("Aligned Compounding Superpower", "先后天共振王牌优势")} ·{" "}
                      {result.synthesis.superpower.label[locale]}
                    </div>
                    <p className="text-sm leading-relaxed text-stone-200">
                      {result.synthesis.superpower.summary[locale]}
                    </p>
                  </div>

                  <div className="glass-card rounded-2xl p-6">
                    <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-amber-200">
                      {t("Immediate Action Compass (Free Preview)", "近期行动罗盘（免费预览）")}
                    </h4>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <div className="mb-1.5 text-xs font-semibold text-teal-300">
                          {t("DO NEXT", "宜立刻推进")}
                        </div>
                        <ul className="space-y-2 text-xs leading-relaxed text-stone-300">
                          {result.synthesis.actionPreview.doNext.map((item, idx) => (
                            <li key={idx}>• {item[locale]}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <div className="mb-1.5 text-xs font-semibold text-rose-300">
                          {t("AVOID NOW", "忌盲目内耗")}
                        </div>
                        <ul className="space-y-2 text-xs leading-relaxed text-stone-300">
                          {result.synthesis.actionPreview.avoidNow.map((item, idx) => (
                            <li key={idx}>• {item[locale]}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                    <div className="mt-4 rounded-xl border border-white/10 bg-black/30 p-3 text-xs text-stone-300">
                      <span className="font-semibold text-amber-200">
                        {t("Decision Protocol: ", "最佳决策方式：")}
                      </span>
                      {result.synthesis.actionPreview.decisionStyle[locale]}
                    </div>
                  </div>
                </div>
              </section>

              {/* 3. Verified Deterministic Data */}
              <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="glass-card rounded-2xl p-6">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-sm font-semibold uppercase tracking-wider text-amber-200">
                      {t("Eastern Blueprint · BaZi & Bagua", "东方先天底盘 · 八字与后天命卦")}
                    </h3>
                    <span className="text-xs text-stone-400">
                      {result.innate.bazi.dayMaster.label[locale]}
                    </span>
                  </div>

                  <div className="grid grid-cols-4 gap-2.5">
                    {[
                      { label: t("Year", "年柱"), p: result.innate.bazi.pillars.year },
                      { label: t("Month", "月柱"), p: result.innate.bazi.pillars.month },
                      { label: t("Day", "日柱"), p: result.innate.bazi.pillars.day },
                      { label: t("Hour", "时柱"), p: result.innate.bazi.pillars.hour },
                    ].map((col, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-white/10 bg-black/35 p-3 text-center"
                      >
                        <div className="text-[11px] text-stone-400">{col.label}</div>
                        <div className="my-1.5 text-xl font-semibold tracking-widest text-amber-100">
                          {col.p ? col.p.ganZhi : "—"}
                        </div>
                        <div className="text-[10px] text-stone-400">
                          {col.p?.tenGod || t("Unknown", "未知")}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5">
                    <div className="mb-2 flex items-center justify-between text-xs text-stone-400">
                      <span>{t("Five Elements Weight", "五行能量占比（含藏干与月令）")}</span>
                      <span>
                        {t("Balancing", "喜用平衡")}: {result.innate.bazi.favorableElements.join(" / ")}
                      </span>
                    </div>
                    <div className="flex h-3 w-full overflow-hidden rounded-full bg-white/5">
                      {(Object.keys(result.innate.bazi.elements) as FiveElement[]).map((el) => (
                        <div
                          key={el}
                          style={{ width: `${result.innate.bazi.elements[el]}%` }}
                          className={ELEMENT_COLORS[el]}
                          title={`${el}: ${result.innate.bazi.elements[el]}%`}
                        />
                      ))}
                    </div>
                    <div className="mt-2 flex flex-wrap justify-between gap-2 text-[11px] text-stone-300">
                      {(Object.keys(result.innate.bazi.elements) as FiveElement[]).map((el) => (
                        <span key={el}>
                          {locale === "en" ? el : ELEMENT_ZH[el]} {result.innate.bazi.elements[el]}%
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3 text-xs">
                      <div className="text-stone-400">{t("Bagua Ming Gua", "后天命卦 & 吉方")}</div>
                      <div className="mt-1 font-semibold text-stone-100">
                        #{result.innate.bazi.mingGua.number} {result.innate.bazi.mingGua.trigram[locale]}
                      </div>
                      <div className="mt-0.5 text-stone-400">
                        {result.innate.bazi.mingGua.favorableDirections[locale]}
                      </div>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3 text-xs">
                      <div className="text-stone-400">
                        {result.innate.bazi.annualPillar.year} {t("Annual Pillar", "流年能量")}
                      </div>
                      <div className="mt-1 font-semibold text-stone-100">
                        {result.innate.bazi.annualPillar.ganZhi} ({result.innate.bazi.annualPillar.element})
                      </div>
                      <div className="mt-0.5 text-stone-400">
                        {result.innate.bazi.annualPillar.synergy[locale]}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="glass-card rounded-2xl p-6">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-sm font-semibold uppercase tracking-wider text-teal-200">
                      {t("Western Ephemeris, Solar Gate & Numerology", "西方星历 · 太阳卦象与生命灵数")}
                    </h3>
                    <span className="text-xs text-stone-400">
                      {t("Big Three + Inner Planets", "三巨头 + 内行星")}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {[
                      { label: t("Sun (Core)", "太阳 · 核心"), p: result.innate.astrology.sun },
                      { label: t("Moon (Emotion)", "月亮 · 情绪"), p: result.innate.astrology.moon },
                      { label: t("Rising (Mask)", "上升 · 面具"), p: result.innate.astrology.rising },
                    ].map((item, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-white/10 bg-black/35 p-3 text-center"
                      >
                        <div className="text-[11px] text-stone-400">{item.label}</div>
                        <div className="my-1 break-words text-base font-semibold text-teal-100 sm:text-lg">
                          {item.p
                            ? `${item.p.symbol} ${locale === "en" ? item.p.sign : item.p.signZh}`
                            : "—"}
                        </div>
                        <div className="text-[10px] text-stone-400">
                          {item.p ? `${item.p.degree}° · ${item.p.element}` : t("Need birth time", "需填出生时间")}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="rounded-lg border border-white/5 bg-white/[0.02] py-2">
                      <span className="text-stone-400">{t("Mercury", "水星")}: </span>
                      <span className="text-stone-200">
                        {locale === "en" ? result.innate.astrology.mercury.sign : result.innate.astrology.mercury.signZh}
                      </span>
                    </div>
                    <div className="rounded-lg border border-white/5 bg-white/[0.02] py-2">
                      <span className="text-stone-400">{t("Venus", "金星")}: </span>
                      <span className="text-stone-200">
                        {locale === "en" ? result.innate.astrology.venus.sign : result.innate.astrology.venus.signZh}
                      </span>
                    </div>
                    <div className="rounded-lg border border-white/5 bg-white/[0.02] py-2">
                      <span className="text-stone-400">{t("Mars", "火星")}: </span>
                      <span className="text-stone-200">
                        {locale === "en" ? result.innate.astrology.mars.sign : result.innate.astrology.mars.signZh}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div className="rounded-xl border border-amber-300/20 bg-amber-300/[0.05] p-3.5 text-xs">
                      <div className="text-amber-200/80">
                        {t("Personality Sun I Ching Gate (Human Design Wheel)", "太阳易经闸门（人类图 64 卦黄道映射）")}
                      </div>
                      <div className="mt-1 text-sm font-semibold text-stone-100">
                        Gate {result.innate.astrology.solarGate.gate} ·{" "}
                        {result.innate.astrology.solarGate.hexagramZh} ({result.innate.astrology.solarGate.hexagramEn})
                      </div>
                      <div className="mt-0.5 text-stone-300">
                        {result.innate.astrology.solarGate.keyword[locale]}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
                        <div className="text-stone-400">{t("Life Path Number", "主命生命灵数")}</div>
                        <div className="mt-1 font-semibold text-stone-100">
                          {result.innate.numerology.lifePathTheme[locale]}
                        </div>
                      </div>
                      <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
                        <div className="text-stone-400">
                          {result.innate.numerology.targetYear} {t("Personal Year", "个人流年周期")}
                        </div>
                        <div className="mt-1 font-semibold text-stone-100">
                          {result.innate.numerology.personalYearTheme[locale]}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* 4. Full Blueprint & Executive PDF Section */}
              <section className="glass-card rounded-2xl border-amber-300/30 p-6 sm:p-8">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-200">
                      {isUnlocked ? (
                        <Unlock className="h-3.5 w-3.5 text-teal-300" />
                      ) : (
                        <Lock className="h-3.5 w-3.5" />
                      )}
                      {t("Full Blueprint & 12-Month Action Compass", "完整版人生说明书 + 未来 12 个月行动罗盘")}
                    </div>
                    <h3 className="mt-1 text-xl font-semibold text-stone-50">
                      {isUnlocked
                        ? t("Unlocked Executive Playbook", "已解锁 · 完整行动说明书")
                        : t(
                            "Unlock Your Complete De-Friction & Timing Playbook",
                            "解锁你的深度反内耗方案与年度择时行动日历"
                          )}
                    </h3>
                  </div>

                  <div className="no-print flex flex-wrap shrink-0 items-center gap-2">
                    {!isUnlocked ? (
                      <>
                        <button
                          type="button"
                          disabled={unlocking}
                          onClick={handleUnlockFullReport}
                          className="rounded-xl bg-amber-300 px-5 py-3 text-sm font-semibold text-zinc-950 shadow-lg transition hover:bg-amber-200 disabled:opacity-60"
                        >
                          {unlocking
                            ? t("Initializing...", "正在连接...")
                            : t("Unlock Full Report · $12.90", "海外卡解锁 · $12.90")}
                        </button>
                        {locale === "zh" && (
                          <button
                            type="button"
                            onClick={() => setShowAlipayModal(true)}
                            className="rounded-xl border border-sky-400/50 bg-sky-500/20 px-4 py-3 text-sm font-semibold text-sky-100 shadow-lg transition hover:bg-sky-500/30"
                          >
                            支付宝快速解锁 · ¥19.9
                          </button>
                        )}
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-2 rounded-xl bg-teal-300 px-5 py-3 text-sm font-semibold text-zinc-950 shadow-lg transition hover:bg-teal-200"
                      >
                        <Printer className="h-4 w-4" />
                        {t("Save / Print Executive PDF", "一键导出 / 打印 PDF")}
                      </button>
                    )}
                  </div>
                </div>

                {paidVerified && (
                  <p className="no-print mt-4 rounded-xl border border-teal-300/40 bg-teal-400/15 px-4 py-2.5 text-xs text-teal-100">
                    {t(
                      "Payment verified! Your complete Nature × Nurture Executive Playbook & Master Prompt Kit are now unlocked.",
                      "支付已验证成功！你的完整先天×后天人生说明书与专属大师提示词包已解锁，可直接导出 PDF 保存。"
                    )}
                  </p>
                )}
                {demoUnlocked && (
                  <p className="no-print mt-4 rounded-xl border border-teal-300/30 bg-teal-400/10 px-4 py-2.5 text-xs text-teal-100">
                    {t(
                      "Local preview unlocked (Creem API key not set yet). You can now inspect all 4 chapters and export the Executive PDF.",
                      "本地演示已自动解锁（暂未配置 Creem 支付密钥）。现在可直接查看全部 4 大深度章节并一键导出精美 PDF 说明书。"
                    )}
                  </p>
                )}
                {checkoutError && (
                  <p className="no-print mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
                    {checkoutError}
                  </p>
                )}

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {result.synthesis.fullReport.chapters.map((chapter) => (
                    <div
                      key={chapter.id}
                      className={`rounded-xl border p-4 ${
                        isUnlocked
                          ? "border-teal-300/25 bg-black/45"
                          : "border-white/10 bg-black/35"
                      }`}
                    >
                      <div className="flex items-center justify-between text-sm font-medium text-stone-100">
                        <span>{chapter.title[locale]}</span>
                        {isUnlocked ? (
                          <Check className="h-4 w-4 shrink-0 text-teal-300" />
                        ) : (
                          <Lock className="h-3.5 w-3.5 shrink-0 text-amber-300/70" />
                        )}
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-stone-300">
                        {chapter.preview[locale]}
                      </p>
                      {isUnlocked && (
                        <div className="mt-3 space-y-2.5 border-t border-white/10 pt-3 text-xs leading-relaxed">
                          {chapter.highlights.map((hl, i) => (
                            <p key={i} className="font-medium text-amber-100">
                              {hl[locale]}
                            </p>
                          ))}
                          <ul className="space-y-1.5 text-stone-300">
                            {chapter.bullets.map((b, i) => (
                              <li key={i}>• {b[locale]}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Fixed Grounded Master Prompt Kit (Zero API Cost) */}
                {isUnlocked && (
                  <div className="no-print mt-6 rounded-xl border border-amber-300/25 bg-black/45 p-5">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div>
                        <h4 className="text-sm font-semibold text-amber-200">
                          {t(
                            "Reusable Grounded Master Prompt (Zero-API Bonus)",
                            "专属大师级结构化提示词（零 API 成本，一键复制到 DeepSeek / ChatGPT）"
                          )}
                        </h4>
                        <p className="mt-0.5 text-xs text-stone-400">
                          {t(
                            "Pre-loaded with your exact verified BaZi, Ephemeris, Solar Gate & Radar scores—paste into any AI chat for unlimited personal Q&A with zero chart hallucinations.",
                            "已自动填入你精确校验过的八字、真太阳时、星盘三巨头、64 卦与五维内耗分，复制粘贴到任意免费大模型即可无限追问，绝不排错盘。"
                          )}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyMasterPrompt}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-amber-300 px-4 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-amber-200"
                      >
                        {copiedPrompt ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        {copiedPrompt
                          ? t("Prompt Copied!", "已复制专属提示词！")
                          : t("Copy Master Prompt", "一键复制大师提示词")}
                      </button>
                    </div>
                    <pre className="mt-3 max-h-48 overflow-auto whitespace-pre-wrap rounded-lg border border-white/10 bg-zinc-950/80 p-3 font-mono text-[11px] leading-relaxed text-stone-300">
                      {result.synthesis.fullReport.masterPrompt[locale]}
                    </pre>
                  </div>
                )}
              </section>
            </main>
          )}
        </>
      )}

      {showMbtiQuiz && (
        <QuickMbtiQuiz
          locale={locale}
          onClose={() => setShowMbtiQuiz(false)}
          onComplete={(detected) => {
            setMbti(detected);
            setQuizResultBadge(detected);
            setShowMbtiQuiz(false);
          }}
        />
      )}

      {/* Alipay Quick Unlock Modal (Chinese Users / Pre-Creem Fast Validation) */}
      {showAlipayModal && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="glass-card w-full max-w-md rounded-2xl border-sky-400/30 p-6">
            <div className="flex items-center justify-between">
              <h4 className="text-lg font-semibold text-stone-50">
                支付宝快速支持解锁（¥19.9 买断）
              </h4>
              <button
                type="button"
                onClick={() => setShowAlipayModal(false)}
                className="text-xs text-stone-400 hover:text-stone-200"
              >
                关闭
              </button>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-stone-300">
              点击下方按钮跳转支付宝支持 ¥19.9（或扫码支付），即可立即解锁全部 4 大先天×后天深度章节、精美白底 PDF 导出与专属大师提示词包。
            </p>
            <div className="mt-4 flex flex-col items-center gap-3 rounded-xl border border-white/10 bg-white p-4">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(alipayUrl)}`}
                alt="支付宝收款二维码"
                width={180}
                height={180}
                className="rounded-lg"
              />
              <a
                href={alipayUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1677ff] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0958d9]"
              >
                手机端直接打开支付宝支付 →
              </a>
            </div>
            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsUnlocked(true);
                  setPaidVerified(true);
                  setShowAlipayModal(false);
                }}
                className="w-full rounded-xl bg-gradient-to-r from-amber-300 to-teal-300 py-3 text-sm font-semibold text-zinc-950 transition hover:opacity-95"
              >
                我已完成支付，立即解锁完整说明书
              </button>
              <p className="text-center text-[11px] text-stone-400">
                独立开发自律解锁通道 · 支持刷新后一键导出 PDF 永久保存
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Compliance Footer */}
      <footer className="no-print mt-auto border-t border-white/10 pt-8 text-center text-xs text-stone-500">
        <div className="mb-2 flex flex-wrap items-center justify-center gap-5 text-stone-400">
          <Link href="/insights" className="hover:text-stone-200">
            {t("192 MBTI × Zodiac Library", "192 人格×星座库")}
          </Link>
          <Link href="/bazi-mbti" className="hover:text-stone-200">
            {t("160 BaZi × MBTI Library", "160 日主×人格库")}
          </Link>
          <Link href="/pricing" className="hover:text-stone-200">
            {t("Pricing", "定价")}
          </Link>
          <Link href="/terms" className="hover:text-stone-200">
            {t("Terms of Service", "服务条款")}
          </Link>
          <Link href="/privacy" className="hover:text-stone-200">
            {t("Privacy Policy", "隐私政策")}
          </Link>
        </div>
        <p>
          {t(
            "OriginCompass is an automated self-discovery and personality analytics software tool. All reports are generated algorithmically for personal reflection, cultural exploration, and entertainment purposes only.",
            "OriginCompass（本元罗盘）是一款自动化性格与自我探索分析软件，所有内容仅供自我认知、传统文化探索与娱乐参考，不构成医疗、法律或财务建议。"
          )}
        </p>
      </footer>
    </div>
  );
}
