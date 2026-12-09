"use client";

import React, { useState } from "react";
import { Users, Heart, Briefcase, Sparkles, RefreshCw, ArrowRight } from "lucide-react";
import { CITY_PRESETS, MBTI_TYPES } from "@/lib/engine/cities";
import { CompatibilityResult, RelationType } from "@/lib/engine/compatibility";
import { Locale, MBTIType } from "@/lib/engine/types";

interface CompatibilityPanelProps {
  locale: Locale;
}

export function CompatibilityPanel({ locale }: CompatibilityPanelProps) {
  const t = (en: string, zh: string) => (locale === "en" ? en : zh);

  const [relationType, setRelationType] = useState<RelationType>("romantic");

  const [nameA, setNameA] = useState("Alex");
  const [dateA, setDateA] = useState("1996-08-15");
  const [cityA, setCityA] = useState("shanghai");
  const [mbtiA, setMbtiA] = useState<MBTIType>("ISTJ");

  const [nameB, setNameB] = useState("Maya");
  const [dateB, setDateB] = useState("1997-11-22");
  const [cityB, setCityB] = useState("sf");
  const [mbtiB, setMbtiB] = useState<MBTIType>("ENFP");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CompatibilityResult | null>(null);

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const cA = CITY_PRESETS.find((c) => c.id === cityA) ?? CITY_PRESETS[0];
      const cB = CITY_PRESETS.find((c) => c.id === cityB) ?? CITY_PRESETS[0];

      const res = await fetch("/api/compatibility", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          relationType,
          nameA,
          nameB,
          personA: {
            birthDate: dateA,
            unknownTime: true,
            lat: cA.lat,
            lng: cA.lng,
            utcOffset: cA.utcOffset,
            gender: "other",
            mbti: mbtiA,
            focusArea: relationType === "cofounder" ? "career" : "love",
          },
          personB: {
            birthDate: dateB,
            unknownTime: true,
            lat: cB.lat,
            lng: cB.lng,
            utcOffset: cB.utcOffset,
            gender: "other",
            mbti: mbtiB,
            focusArea: relationType === "cofounder" ? "career" : "love",
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Compatibility analysis failed");
      setResult(data as CompatibilityResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="glass-card mx-auto w-full max-w-4xl rounded-2xl p-6 shadow-2xl sm:p-8">
        <form onSubmit={handleAnalyze} className="space-y-6">
          {/* Relation Type Selector */}
          <div>
            <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-stone-400">
              {t("Relationship Mode", "合盘关系场景")}
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {(
                [
                  { id: "romantic", en: "Romantic", zh: "恋爱 / 伴侣", Icon: Heart },
                  { id: "cofounder", en: "Co-Founder", zh: "合伙 / 搭档", Icon: Briefcase },
                  { id: "friendship", en: "Close Friend", zh: "挚友 / 搭子", Icon: Users },
                ] as const
              ).map(({ id, en, zh, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setRelationType(id)}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium transition ${
                    relationType === id
                      ? "border-amber-300/70 bg-amber-300/15 text-amber-100"
                      : "border-white/10 bg-white/5 text-stone-400 hover:border-white/25"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {t(en, zh)}
                </button>
              ))}
            </div>
          </div>

          {/* Side-by-side Person A & Person B */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* Person A */}
            <div className="rounded-xl border border-amber-300/20 bg-black/30 p-4 space-y-3.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-amber-200">
                {t("Person A", "甲方信息")}
              </div>
              <input
                type="text"
                value={nameA}
                onChange={(e) => setNameA(e.target.value)}
                placeholder={t("Name or Nickname", "昵称")}
                className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm text-stone-100 outline-none focus:border-amber-300/60"
              />
              <input
                type="date"
                required
                value={dateA}
                onChange={(e) => setDateA(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm text-stone-100 outline-none focus:border-amber-300/60"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={cityA}
                  onChange={(e) => setCityA(e.target.value)}
                  className="rounded-lg border border-white/15 bg-black/40 px-2.5 py-2 text-xs text-stone-100 outline-none"
                >
                  {CITY_PRESETS.map((c) => (
                    <option key={c.id} value={c.id} className="bg-zinc-900">
                      {c.name[locale]}
                    </option>
                  ))}
                </select>
                <select
                  value={mbtiA}
                  onChange={(e) => setMbtiA(e.target.value as MBTIType)}
                  className="rounded-lg border border-white/15 bg-black/40 px-2.5 py-2 text-xs text-stone-100 outline-none"
                >
                  {MBTI_TYPES.map((m) => (
                    <option key={m} value={m} className="bg-zinc-900">
                      MBTI: {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Person B */}
            <div className="rounded-xl border border-teal-300/20 bg-black/30 p-4 space-y-3.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-teal-200">
                {t("Person B", "乙方信息")}
              </div>
              <input
                type="text"
                value={nameB}
                onChange={(e) => setNameB(e.target.value)}
                placeholder={t("Name or Nickname", "昵称")}
                className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm text-stone-100 outline-none focus:border-teal-300/60"
              />
              <input
                type="date"
                required
                value={dateB}
                onChange={(e) => setDateB(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm text-stone-100 outline-none focus:border-teal-300/60"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={cityB}
                  onChange={(e) => setCityB(e.target.value)}
                  className="rounded-lg border border-white/15 bg-black/40 px-2.5 py-2 text-xs text-stone-100 outline-none"
                >
                  {CITY_PRESETS.map((c) => (
                    <option key={c.id} value={c.id} className="bg-zinc-900">
                      {c.name[locale]}
                    </option>
                  ))}
                </select>
                <select
                  value={mbtiB}
                  onChange={(e) => setMbtiB(e.target.value as MBTIType)}
                  className="rounded-lg border border-white/15 bg-black/40 px-2.5 py-2 text-xs text-stone-100 outline-none"
                >
                  {MBTI_TYPES.map((m) => (
                    <option key={m} value={m} className="bg-zinc-900">
                      MBTI: {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {error && (
            <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs text-rose-200">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-300 via-rose-200 to-teal-200 px-6 py-3.5 text-sm font-semibold text-zinc-950 shadow-lg transition hover:opacity-95 disabled:opacity-60"
          >
            {loading ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" />
                {t("Cross-Mapping Synastry & BaZi...", "正在交叉计算双人八字、星盘与 MBTI...")}
              </>
            ) : (
              <>
                {t("Run Cross-System Compatibility Blueprint", "生成双人跨体系合盘报告")}
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>
      </section>

      {result && (
        <main className="mx-auto max-w-4xl space-y-5">
          {/* Score Header */}
          <div className="glass-card rounded-2xl border-amber-300/30 p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-amber-300/10 px-3 py-0.5 text-xs text-amber-200">
                  <Sparkles className="h-3 w-3" />
                  {result.chemistryTag[locale]}
                </div>
                <h2 className="mt-2 text-2xl font-semibold text-stone-50">
                  {result.nameA} × {result.nameB}
                </h2>
                <p className="mt-1 text-xs text-stone-400">
                  {result.profileA.dayMaster} ({result.profileA.sun} / {result.profileA.mbti}) ↔{" "}
                  {result.profileB.dayMaster} ({result.profileB.sun} / {result.profileB.mbti})
                </p>
              </div>
              <div className="rounded-2xl border border-amber-300/30 bg-amber-300/10 px-6 py-3 text-center">
                <div className="text-3xl font-bold text-amber-200">{result.overallScore}%</div>
                <div className="text-[11px] text-amber-100/80">
                  {t("Synergy Index", "综合共振指数")}
                </div>
              </div>
            </div>

            {/* 4 Dimension Bars */}
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {result.dimensions.map((dim) => (
                <div key={dim.key} className="rounded-xl border border-white/10 bg-black/30 p-4">
                  <div className="flex items-center justify-between text-xs font-medium text-stone-200">
                    <span>{dim.label[locale]}</span>
                    <span className="text-amber-200">{dim.score}%</span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      style={{ width: `${dim.score}%` }}
                      className="h-full rounded-full bg-gradient-to-r from-amber-300 to-teal-300"
                    />
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-stone-400">{dim.note[locale]}</p>
                </div>
              ))}
            </div>

            {/* Action Rule */}
            <div className="mt-5 rounded-xl border border-teal-300/25 bg-teal-400/10 p-4 text-xs leading-relaxed text-teal-100">
              <strong className="uppercase tracking-wider text-teal-200">
                {t("Golden Operating Rule: ", "双人相处/协作铁律：")}
              </strong>
              {result.actionRule[locale]}
            </div>
          </div>
        </main>
      )}
    </div>
  );
}
