"use client";

import React, { useState } from "react";
import { Sparkles, Clock, Hash, ArrowRight, Copy, Check } from "lucide-react";
import { castDecisionOracle, OracleResult } from "@/lib/engine/oracle";
import { Locale } from "@/lib/engine/types";

interface DecisionOraclePanelProps {
  locale: Locale;
}

function HexagramSvg({
  lines,
  movingLine,
}: {
  lines: number[];
  movingLine?: number;
}) {
  // Display top (index 5) down to bottom (index 0)
  const ordered = [5, 4, 3, 2, 1, 0];
  return (
    <div className="flex flex-col items-center gap-2 py-2">
      {ordered.map((idx) => {
        const isYang = lines[idx] === 1;
        const isMoving = movingLine === idx + 1;
        const barColor = isMoving ? "bg-amber-300 shadow-[0_0_10px_rgba(252,211,77,0.6)]" : "bg-stone-200/85";
        return (
          <div key={idx} className="flex items-center gap-2">
            <div className="flex w-28 items-center justify-between">
              {isYang ? (
                <span className={`h-2.5 w-full rounded-sm ${barColor}`} />
              ) : (
                <>
                  <span className={`h-2.5 w-[44%] rounded-sm ${barColor}`} />
                  <span className={`h-2.5 w-[44%] rounded-sm ${barColor}`} />
                </>
              )}
            </div>
            <span className="w-4 text-[10px] font-semibold text-amber-300">
              {isMoving ? "●" : ""}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function DecisionOraclePanel({ locale }: DecisionOraclePanelProps) {
  const t = (en: string, zh: string) => (locale === "en" ? en : zh);

  const [question, setQuestion] = useState("");
  const [mode, setMode] = useState<"numbers" | "time">("numbers");
  const [n1, setN1] = useState("18");
  const [n2, setN2] = useState("42");
  const [n3, setN3] = useState("7");
  const [result, setResult] = useState<OracleResult | null>(null);
  const [copied, setCopied] = useState(false);

  function handleCast(e: React.FormEvent) {
    e.preventDefault();
    let a = Number(n1) || 1;
    let b = Number(n2) || 1;
    let c = Number(n3) || 1;

    if (mode === "time") {
      const now = new Date();
      a = now.getMonth() + 1 + now.getDate();
      b = now.getHours() + 1;
      c = now.getMinutes() + now.getSeconds() + 1;
    }

    const res = castDecisionOracle({
      question:
        question.trim() ||
        t("Should I launch my next move now?", "我现在应该立刻推进这件事吗？"),
      n1: a,
      n2: b,
      n3: c,
    });
    setResult(res);
  }

  function handleCopyPrompt() {
    if (!result) return;
    navigator.clipboard.writeText(result.oraclePrompt[locale]);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const badgeStyles = {
    green: "border-teal-300/40 bg-teal-400/15 text-teal-200",
    amber: "border-amber-300/40 bg-amber-300/15 text-amber-200",
    rose: "border-rose-300/40 bg-rose-400/15 text-rose-200",
  };

  return (
    <div className="space-y-6">
      <section className="glass-card mx-auto w-full max-w-4xl rounded-2xl p-6 shadow-2xl sm:p-8">
        <form onSubmit={handleCast} className="space-y-5">
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-stone-400">
              {t("Your Concrete Decision Question", "写下你当下正在纠结的 1 件具体事")}
            </label>
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={t(
                "e.g. Should I take this new offer / launch my side project this month?",
                "例如：这个月要不要跳槽？/ 这个新项目现在适不适合上线？"
              )}
              className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-3 text-sm text-stone-100 outline-none transition focus:border-amber-300/60"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setMode("numbers")}
              className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-medium transition ${
                mode === "numbers"
                  ? "border-amber-300/70 bg-amber-300/15 text-amber-100"
                  : "border-white/10 bg-white/5 text-stone-400 hover:border-white/25"
              }`}
            >
              <Hash className="h-3.5 w-3.5" />
              {t("3 Intuition Numbers", "直觉报三数起卦")}
            </button>
            <button
              type="button"
              onClick={() => setMode("time")}
              className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-medium transition ${
                mode === "time"
                  ? "border-teal-300/70 bg-teal-300/15 text-teal-100"
                  : "border-white/10 bg-white/5 text-stone-400 hover:border-white/25"
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              {t("Current Moment (Auto)", "当下时辰自动起卦")}
            </button>
          </div>

          {mode === "numbers" && (
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: t("Number 1 (Upper)", "第一数（上卦）"), val: n1, set: setN1 },
                { label: t("Number 2 (Lower)", "第二数（下卦）"), val: n2, set: setN2 },
                { label: t("Number 3 (Shift)", "第三数（动爻）"), val: n3, set: setN3 },
              ].map((item, idx) => (
                <div key={idx}>
                  <label className="mb-1 block text-[11px] text-stone-400">{item.label}</label>
                  <input
                    type="number"
                    min={1}
                    max={999}
                    required
                    value={item.val}
                    onChange={(e) => item.set(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2.5 text-center text-sm font-semibold text-stone-100 outline-none focus:border-amber-300/60"
                  />
                </div>
              ))}
            </div>
          )}

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-300 via-amber-200 to-teal-200 px-6 py-3.5 text-sm font-semibold text-zinc-950 shadow-lg transition hover:opacity-95"
          >
            <Sparkles className="h-4 w-4" />
            {t("Cast I Ching Decision Compass", "立即起卦 · 获取现代行动决策参考")}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </section>

      {result && (
        <main className="mx-auto max-w-4xl space-y-5">
          <div className="glass-card rounded-2xl border-amber-300/25 p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span
                className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${
                  badgeStyles[result.verdictLevel]
                }`}
              >
                {result.verdictBadge[locale]}
              </span>
              <span className="text-xs text-stone-400">
                {t(`Moving Line #${result.movingLine}`, `第 ${result.movingLine} 爻动`)} ·{" "}
                {t("Numbers", "起卦数")}: {result.seedNumbers.join(" / ")}
              </span>
            </div>

            <p className="mt-3 text-sm text-stone-300">
              <span className="text-stone-500">{t("Question: ", "所问之事：")}</span>
              {result.question}
            </p>

            {/* Primary -> Transformed Hexagram Visual */}
            <div className="mt-6 grid grid-cols-1 items-center gap-4 sm:grid-cols-11">
              <div className="rounded-xl border border-white/10 bg-black/35 p-4 text-center sm:col-span-5">
                <div className="text-[11px] uppercase tracking-wider text-stone-400">
                  {t("Current State (Primary)", "当下现状 · 本卦")}
                </div>
                <HexagramSvg lines={result.primary.lines} movingLine={result.movingLine} />
                <div className="mt-1 text-base font-semibold text-amber-100">
                  #{result.primary.number} {result.primary.zh} · {result.primary.en}
                </div>
                <div className="mt-1 text-xs text-stone-400">
                  {result.primary.theme[locale]}
                </div>
              </div>

              <div className="text-center text-lg font-bold text-amber-300 sm:col-span-1">
                →
              </div>

              <div className="rounded-xl border border-white/10 bg-black/35 p-4 text-center sm:col-span-5">
                <div className="text-[11px] uppercase tracking-wider text-stone-400">
                  {t("Trajectory (Transformed)", "趋势演变 · 变卦")}
                </div>
                <HexagramSvg lines={result.transformed.lines} />
                <div className="mt-1 text-base font-semibold text-teal-100">
                  #{result.transformed.number} {result.transformed.zh} · {result.transformed.en}
                </div>
                <div className="mt-1 text-xs text-stone-400">
                  {result.transformed.theme[locale]}
                </div>
              </div>
            </div>

            {/* Ti-Yong Momentum + 3 Action Steps */}
            <div className="mt-6 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm leading-relaxed text-stone-200">
              <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-amber-200">
                {t("Ti-Yong Momentum Reading", "体用五行势能研判")}
              </div>
              {result.tiYongAnalysis[locale]}
            </div>

            <div className="mt-4 rounded-xl border border-teal-300/20 bg-teal-400/[0.06] p-4">
              <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-teal-200">
                {t("Recommended Next Actions", "未来 7 天建议动作")}
              </div>
              <ul className="space-y-2 text-xs leading-relaxed text-stone-200">
                {result.actionSteps.map((step, i) => (
                  <li key={i}>• {step[locale]}</li>
                ))}
              </ul>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] text-stone-500">
                {t(
                  "For reflective brainstorming & cultural interest only — not a prediction or professional advice.",
                  "仅供传统文化启发与理性思考参考，不构成命运断言或专业建议。"
                )}
              </span>
              <button
                type="button"
                onClick={handleCopyPrompt}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-stone-200 transition hover:border-amber-300/50 hover:text-amber-200"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-teal-300" /> : <Copy className="h-3.5 w-3.5" />}
                {copied
                  ? t("Copied Oracle Prompt!", "已复制卦象追问提示词！")
                  : t("Copy Grounded AI Prompt", "复制卦象大师提示词")}
              </button>
            </div>
          </div>
        </main>
      )}
    </div>
  );
}
