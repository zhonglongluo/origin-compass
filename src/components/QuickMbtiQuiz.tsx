"use client";

import React, { useState } from "react";
import { Sparkles, Check, X } from "lucide-react";
import { Locale, MBTIType } from "@/lib/engine/types";

interface QuizQuestion {
  axis: "EI" | "NS" | "TF" | "JP";
  weight: number; // Q1=1.2, Q2=1.0 so ties never happen
  prompt: { en: string; zh: string };
  optionA: { letter: string; en: string; zh: string };
  optionB: { letter: string; en: string; zh: string };
}

const QUESTIONS: QuizQuestion[] = [
  {
    axis: "EI",
    weight: 1.2,
    prompt: {
      en: "After an intense week, how do you recharge fastest?",
      zh: "高强度忙完一周后，哪种方式让你回血最快？",
    },
    optionA: {
      letter: "E",
      en: "Talking ideas out with friends or being in lively spaces",
      zh: "找人聊透想法、聚会互动或在热闹环境里释放能量",
    },
    optionB: {
      letter: "I",
      en: "Protected solitude, quiet walks, or deep solo focus",
      zh: "完全独处、安静散步或沉浸在自己的小世界里",
    },
  },
  {
    axis: "EI",
    weight: 1.0,
    prompt: {
      en: "When a new idea hits you, your first instinct is to:",
      zh: "脑子里冒出一个好点子时，你的第一反应通常是：",
    },
    optionA: {
      letter: "E",
      en: "Share it aloud right away to see how others react",
      zh: "马上找人聊出来，在碰撞和反馈中越聊越清晰",
    },
    optionB: {
      letter: "I",
      en: "Think it through privately until it feels solid",
      zh: "先自己在心里或笔记里推演成熟，再决定说不说",
    },
  },
  {
    axis: "NS",
    weight: 1.2,
    prompt: {
      en: "What naturally grabs your attention first?",
      zh: "面对新事物或新项目时，你更先关注哪一类信息？",
    },
    optionA: {
      letter: "N",
      en: "Hidden patterns, future potential, and 'what could be'",
      zh: "底层规律、未来趋势，以及“它还能变成什么样”",
    },
    optionB: {
      letter: "S",
      en: "Concrete facts, proven steps, and what works right now",
      zh: "具体事实、靠谱步骤，以及“当下怎么立刻落地”",
    },
  },
  {
    axis: "NS",
    weight: 1.0,
    prompt: {
      en: "Which kind of conversation feels more energizing?",
      zh: "哪一种聊天会让你觉得更有意思、更有收获？",
    },
    optionA: {
      letter: "N",
      en: "Big-picture theories, analogies, and unconventional concepts",
      zh: "聊宏观趋势、抽象灵感、脑洞和底层逻辑",
    },
    optionB: {
      letter: "S",
      en: "Real experiences, practical tips, and vivid life details",
      zh: "聊真实经历、实用干货、具体操作和生活细节",
    },
  },
  {
    axis: "TF",
    weight: 1.2,
    prompt: {
      en: "When making a hard career or life call, you weigh more heavily:",
      zh: "面临艰难的职业或人生抉择时，你最终更听从：",
    },
    optionA: {
      letter: "T",
      en: "Objective logic, ROI, and long-term structural fairness",
      zh: "客观逻辑、投入产出比以及长期利弊推演",
    },
    optionB: {
      letter: "F",
      en: "Personal values, emotional resonance, and impact on people",
      zh: "内心真实感受、价值认同以及对重要的人的影响",
    },
  },
  {
    axis: "TF",
    weight: 1.0,
    prompt: {
      en: "A friend comes to you stressed about a mistake. You naturally:",
      zh: "朋友搞砸了一件事来向你倾诉，你本能更倾向于：",
    },
    optionA: {
      letter: "T",
      en: "Help diagnose the root cause and map out fixes",
      zh: "迅速帮他拆解根因，列出最有效的补救方案",
    },
    optionB: {
      letter: "F",
      en: "Validate their feelings first so they feel understood",
      zh: "先稳住情绪、共情安抚，等他舒服了再谈解决",
    },
  },
  {
    axis: "JP",
    weight: 1.2,
    prompt: {
      en: "How do you feel most comfortable managing your week?",
      zh: "哪种安排方式让你心里最踏实、效率最高？",
    },
    optionA: {
      letter: "J",
      en: "Clear plan, decided milestones, and checking things off early",
      zh: "计划清晰、节点明确，喜欢提前搞定落袋为安",
    },
    optionB: {
      letter: "P",
      en: "Flexible flow, keeping options open, and adapting on the fly",
      zh: "保持弹性、保留选择权，顺着灵感和变化灵活推进",
    },
  },
  {
    axis: "JP",
    weight: 1.0,
    prompt: {
      en: "How do you usually approach a big deadline?",
      zh: "面对一个重要截止日期，你的真实节奏更像：",
    },
    optionA: {
      letter: "J",
      en: "Break it into steady chunks and finish ahead of time",
      zh: "拆成固定小块稳步推进，尽量提前收尾避免焦虑",
    },
    optionB: {
      letter: "P",
      en: "Explore angles freely, then sprint sharply when pressure peaks",
      zh: "前期发散吸收素材，临近节点在高压下高效爆发",
    },
  },
];

interface QuickMbtiQuizProps {
  locale: Locale;
  onComplete: (mbti: MBTIType) => void;
  onClose: () => void;
}

export function QuickMbtiQuiz({ locale, onComplete, onClose }: QuickMbtiQuizProps) {
  const [step, setStep] = useState(0);
  const [scores, setScores] = useState<Record<string, number>>({
    E: 0,
    I: 0,
    N: 0,
    S: 0,
    T: 0,
    F: 0,
    J: 0,
    P: 0,
  });

  const q = QUESTIONS[step];
  const progress = Math.round(((step + 1) / QUESTIONS.length) * 100);
  const t = (en: string, zh: string) => (locale === "en" ? en : zh);

  function choose(letter: string, weight: number) {
    const next = { ...scores, [letter]: (scores[letter] || 0) + weight };
    if (step + 1 < QUESTIONS.length) {
      setScores(next);
      setStep(step + 1);
    } else {
      const result = (
        (next.E >= next.I ? "E" : "I") +
        (next.N >= next.S ? "N" : "S") +
        (next.T >= next.F ? "T" : "F") +
        (next.J >= next.P ? "J" : "P")
      ) as MBTIType;
      onComplete(result);
    }
  }

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="glass-card w-full max-w-lg rounded-2xl border-teal-300/30 p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-teal-200">
            <Sparkles className="h-3.5 w-3.5" />
            {t("30-Second MBTI Quick Finder", "30 秒极速 MBTI 快测")} · {step + 1}/{QUESTIONS.length}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-stone-400 hover:bg-white/10 hover:text-stone-100"
            aria-label="Close quiz"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Progress bar */}
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            style={{ width: `${progress}%` }}
            className="h-full rounded-full bg-gradient-to-r from-amber-300 to-teal-300 transition-all duration-300"
          />
        </div>

        <h3 className="mt-5 text-base font-semibold leading-snug text-stone-50 sm:text-lg">
          {q.prompt[locale]}
        </h3>

        <div className="mt-5 space-y-3">
          {[q.optionA, q.optionB].map((opt) => (
            <button
              key={opt.letter}
              type="button"
              onClick={() => choose(opt.letter, q.weight)}
              className="group flex w-full items-center justify-between gap-3 rounded-xl border border-white/15 bg-black/40 p-4 text-left text-sm text-stone-200 transition hover:border-teal-300/70 hover:bg-teal-400/10 hover:text-stone-50"
            >
              <span>{opt[locale]}</span>
              <Check className="h-4 w-4 shrink-0 text-teal-300 opacity-0 transition group-hover:opacity-100" />
            </button>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between text-xs text-stone-500">
          <span>
            {step > 0 ? (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="text-stone-400 hover:text-stone-200"
              >
                ← {t("Previous", "上一题")}
              </button>
            ) : (
              t("Go with your first instinct", "凭第一直觉选择即可")
            )}
          </span>
          <span>{t("Auto-fills your blueprint", "测完自动填入罗盘")}</span>
        </div>
        <p className="mt-3 border-t border-white/10 pt-2.5 text-[10px] text-stone-500">
          {t(
            "Informal self-reflection finder only; not an official MBTI® assessment or affiliated with The Myers-Briggs Company.",
            "本快测为独立趣味性格参考工具，非官方 MBTI® 认证测评，与 The Myers-Briggs Company 无关。"
          )}
        </p>
      </div>
    </div>
  );
}
