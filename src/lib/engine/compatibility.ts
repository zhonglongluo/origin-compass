import {
  AnalysisInput,
  BilingualText,
  FiveElement,
  FullAnalysisResult,
  WesternElement,
} from "./types";
import { runFullAnalysis } from "./index";

export type RelationType = "romantic" | "cofounder" | "friendship";

export interface CompatibilityInput {
  personA: AnalysisInput;
  personB: AnalysisInput;
  relationType: RelationType;
  nameA?: string;
  nameB?: string;
}

export interface CompatibilityDimension {
  key: "elemental" | "emotional" | "cognitive" | "timing";
  label: BilingualText;
  score: number; // 0 - 100
  note: BilingualText;
}

export interface CompatibilityResult {
  relationType: RelationType;
  nameA: string;
  nameB: string;
  overallScore: number;
  chemistryTag: BilingualText;
  dimensions: CompatibilityDimension[];
  strengths: BilingualText[];
  watchouts: BilingualText[];
  actionRule: BilingualText;
  profileA: {
    dayMaster: string;
    element: FiveElement;
    sun: string;
    moon: string;
    mbti: string;
    lifePath: number;
  };
  profileB: {
    dayMaster: string;
    element: FiveElement;
    sun: string;
    moon: string;
    mbti: string;
    lifePath: number;
  };
}

const GENERATES: Record<FiveElement, FiveElement> = {
  Wood: "Fire",
  Fire: "Earth",
  Earth: "Metal",
  Metal: "Water",
  Water: "Wood",
};

const CONTROLS: Record<FiveElement, FiveElement> = {
  Wood: "Earth",
  Earth: "Water",
  Water: "Fire",
  Fire: "Metal",
  Metal: "Wood",
};

function westernHarmony(a: WesternElement, b: WesternElement): number {
  if (a === b) return 86;
  const pair = [a, b].sort().join("-");
  if (pair === "Air-Fire" || pair === "Earth-Water") return 92;
  if (pair === "Air-Water" || pair === "Earth-Fire") return 66;
  return 74;
}

function clamp(n: number, min = 32, max = 97): number {
  return Math.max(min, Math.min(max, Math.round(n)));
}

function scoreBaZiSynergy(a: FullAnalysisResult, b: FullAnalysisResult): { score: number; note: BilingualText } {
  const elA = a.innate.bazi.dayMaster.element;
  const elB = b.innate.bazi.dayMaster.element;
  const favA = a.innate.bazi.favorableElements;
  const favB = b.innate.bazi.favorableElements;

  let score = 70;
  let relEn = "Parallel resonance";
  let relZh = "同频共振";

  if (GENERATES[elA] === elB || GENERATES[elB] === elA) {
    score += 14;
    relEn = "Generative nourishment (Five-Element 生 cycle)";
    relZh = "五行相生（天然滋养与托举）";
  } else if (CONTROLS[elA] === elB || CONTROLS[elB] === elA) {
    score -= 6;
    relEn = "Creative tension (Five-Element 克 cycle)";
    relZh = "五行相克（有磨合张力但也促成雕琢）";
  } else {
    score += 6;
  }

  // Huge bonus if Person B's dominant element is Person A's favorable balancing element (and vice versa)
  const bHelpsA = favA.includes(b.innate.bazi.dominantElement) || favA.includes(elB);
  const aHelpsB = favB.includes(a.innate.bazi.dominantElement) || favB.includes(elA);

  if (bHelpsA && aHelpsB) {
    score += 14;
  } else if (bHelpsA || aHelpsB) {
    score += 7;
  }

  const finalScore = clamp(score);
  return {
    score: finalScore,
    note: {
      en: `${elA} × ${elB}: ${relEn}. ${
        bHelpsA && aHelpsB
          ? "Mutual elemental complement — each supplies what the other lacks."
          : bHelpsA || aHelpsB
            ? "Asymmetric elemental support — one naturally steadies the other's energy."
            : "Shared baseline rhythm — align on clear division of roles."
      }`,
      zh: `${elA} × ${elB}：${relZh}。${
        bHelpsA && aHelpsB
          ? "双向喜用互补——彼此恰好补足对方最缺的底层能量。"
          : bHelpsA || aHelpsB
            ? "单向强滋养——其中一方天然能稳住另一方的能量起伏。"
            : "能量底色接近——舒适度高，但需要明确分工避免同质内耗。"
      }`,
    },
  };
}

function scoreEmotionalSynastry(a: FullAnalysisResult, b: FullAnalysisResult): { score: number; note: BilingualText } {
  const moonScore = westernHarmony(
    a.innate.astrology.moon.element,
    b.innate.astrology.moon.element
  );
  const venusMars =
    (westernHarmony(a.innate.astrology.venus.element, b.innate.astrology.mars.element) +
      westernHarmony(b.innate.astrology.venus.element, a.innate.astrology.mars.element)) /
    2;
  const sunScore = westernHarmony(
    a.innate.astrology.sun.element,
    b.innate.astrology.sun.element
  );

  const finalScore = clamp(moonScore * 0.45 + venusMars * 0.35 + sunScore * 0.2);

  return {
    score: finalScore,
    note: {
      en: `${a.innate.astrology.moon.sign} Moon × ${b.innate.astrology.moon.sign} Moon with ${a.innate.astrology.venus.sign}/${b.innate.astrology.venus.sign} Venus dynamics.`,
      zh: `月亮${a.innate.astrology.moon.signZh} × 月亮${b.innate.astrology.moon.signZh}，叠加金星${a.innate.astrology.venus.signZh}/${b.innate.astrology.venus.signZh}的情感与价值引力。`,
    },
  };
}

function scoreMBTICognitive(
  mbtiA: string,
  mbtiB: string,
  relationType: RelationType
): { score: number; note: BilingualText } {
  const sameN = mbtiA[1] === mbtiB[1];
  const compE = mbtiA[0] !== mbtiB[0];
  const sameT = mbtiA[2] === mbtiB[2];
  const compJ = mbtiA[3] !== mbtiB[3];

  let score = 64;
  // Shared N/S is the #1 communication bridge across all relationships
  if (sameN) score += 16;
  // Opposite E/I often balances pacing
  if (compE) score += 6;

  if (relationType === "cofounder") {
    // Co-founders thrive on complementary J/P (vision + execution) and shared T/F or balanced T
    if (compJ) score += 10;
    if (mbtiA[2] === "T" || mbtiB[2] === "T") score += 5;
  } else {
    if (sameT) score += 8;
    if (compJ) score += 6;
  }

  const finalScore = clamp(score);
  return {
    score: finalScore,
    note: {
      en: `${mbtiA} × ${mbtiB}: ${
        sameN
          ? "Shared perception channel (N/S) keeps communication effortless."
          : "Different perception lenses (N vs. S) — huge blind-spot coverage if you translate explicitly."
      }`,
      zh: `${mbtiA} × ${mbtiB}：${
        sameN
          ? "信息接收频道一致（同 N 或同 S），沟通几乎零翻译成本。"
          : "抽象与现实视角互补（N 与 S 搭配），只要把预期说透就能互相兜底盲区。"
      }`,
    },
  };
}

function scoreTimingSynergy(a: FullAnalysisResult, b: FullAnalysisResult): { score: number; note: BilingualText } {
  const pyA = a.innate.numerology.personalYear;
  const pyB = b.innate.numerology.personalYear;
  const diff = Math.abs(pyA - pyB);

  let score = 74;
  if (pyA === pyB) score = 88;
  else if (diff <= 2) score = 82;
  else if (diff >= 5) score = 62;

  return {
    score,
    note: {
      en: `${a.meta.targetYear} cycles: Personal Year ${pyA} vs. Year ${pyB} — ${
        score >= 80 ? "synchronized momentum window." : "offset life rhythms requiring explicit pacing."
      }`,
      zh: `${a.meta.targetYear} 个人周期：流年 ${pyA} vs 流年 ${pyB}——${
        score >= 80 ? "双方处于高度同步的推进窗口期。" : "当下所处人生节奏一快一慢，需要提前对齐步伐。"
      }`,
    },
  };
}

export function runCompatibilityAnalysis(input: CompatibilityInput): CompatibilityResult {
  const resA = runFullAnalysis(input.personA);
  const resB = runFullAnalysis(input.personB);
  const nameA = input.nameA?.trim() || "Person A";
  const nameB = input.nameB?.trim() || "Person B";

  const elDim = scoreBaZiSynergy(resA, resB);
  const emoDim = scoreEmotionalSynastry(resA, resB);
  const cogDim = scoreMBTICognitive(resA.acquired.mbti, resB.acquired.mbti, input.relationType);
  const timeDim = scoreTimingSynergy(resA, resB);

  const weights =
    input.relationType === "cofounder"
      ? { el: 0.3, emo: 0.15, cog: 0.35, time: 0.2 }
      : { el: 0.28, emo: 0.34, cog: 0.23, time: 0.15 };

  const overallScore = clamp(
    elDim.score * weights.el +
      emoDim.score * weights.emo +
      cogDim.score * weights.cog +
      timeDim.score * weights.time
  );

  const chemistryTag: BilingualText =
    overallScore >= 84
      ? { en: "High-Leverage Magnetic Match", zh: "高杠杆灵魂共振组合" }
      : overallScore >= 72
        ? { en: "Complementary Growth Partners", zh: "互补进阶型拍档" }
        : { en: "High-Friction Catalyst Pair", zh: "高张力磨合催化组合" };

  const dimensions: CompatibilityDimension[] = [
    { key: "elemental", label: { en: "Eastern Elemental Synergy", zh: "八字五行互补度" }, ...elDim },
    { key: "emotional", label: { en: "Emotional & Astro Synastry", zh: "星盘情绪共鸣度" }, ...emoDim },
    { key: "cognitive", label: { en: "MBTI Cognitive Alignment", zh: "MBTI 思维协作度" }, ...cogDim },
    { key: "timing", label: { en: "2026 Cycle Synchronization", zh: "2026 流年节奏同步度" }, ...timeDim },
  ];

  const sorted = [...dimensions].sort((x, y) => y.score - x.score);
  const strongest = sorted[0];
  const weakest = sorted[sorted.length - 1];

  return {
    relationType: input.relationType,
    nameA,
    nameB,
    overallScore,
    chemistryTag,
    dimensions,
    strengths: [
      {
        en: `Top Anchor — ${strongest.label.en} (${strongest.score}%): ${strongest.note.en}`,
        zh: `最大优势锚点——${strongest.label.zh}（${strongest.score}%）：${strongest.note.zh}`,
      },
      {
        en: `Combined Innate Spark: ${resA.innate.astrology.sun.sign} Sun + ${resB.innate.astrology.sun.sign} Sun with Life Paths ${resA.innate.numerology.lifePath} & ${resB.innate.numerology.lifePath}.`,
        zh: `先天双核配置：太阳${resA.innate.astrology.sun.signZh} × 太阳${resB.innate.astrology.sun.signZh}，叠加主命数 ${resA.innate.numerology.lifePath} 号与 ${resB.innate.numerology.lifePath} 号的势能交汇。`,
      },
    ],
    watchouts: [
      {
        en: `Friction Watch — ${weakest.label.en} (${weakest.score}%): ${weakest.note.en}`,
        zh: `头号磨合预警——${weakest.label.zh}（${weakest.score}%）：${weakest.note.zh}`,
      },
    ],
    actionRule:
      input.relationType === "cofounder"
        ? {
            en: `Divide ownership cleanly: let the higher-Structure partner own milestones & delivery while the higher-Exploration partner owns positioning & growth.`,
            zh: `合伙铁律：按五维优势彻底切分权责——高「秩序落地」的一方管交付与现金流，高「探索破局」的一方管产品增长与对外破圈，绝不在同一决策上反复内耗。`,
          }
        : {
            en: `Use a weekly 15-minute "needs check-in" so ${resA.innate.astrology.moon.sign} Moon and ${resB.innate.astrology.moon.sign} Moon emotional expectations never go unspoken.`,
            zh: `相处铁律：建立每周 15 分钟无评判对齐，让月亮${resA.innate.astrology.moon.signZh}与月亮${resB.innate.astrology.moon.signZh}的底层情绪需求被直接说出来，而不是靠对方猜。`,
          },
    profileA: {
      dayMaster: resA.innate.bazi.pillars.day.ganZhi,
      element: resA.innate.bazi.dayMaster.element,
      sun: resA.innate.astrology.sun.sign,
      moon: resA.innate.astrology.moon.sign,
      mbti: resA.acquired.mbti,
      lifePath: resA.innate.numerology.lifePath,
    },
    profileB: {
      dayMaster: resB.innate.bazi.pillars.day.ganZhi,
      element: resB.innate.bazi.dayMaster.element,
      sun: resB.innate.astrology.sun.sign,
      moon: resB.innate.astrology.moon.sign,
      mbti: resB.acquired.mbti,
      lifePath: resB.innate.numerology.lifePath,
    },
  };
}
