import { Solar } from "lunar-javascript";
import {
  AnalysisInput,
  BaZiPillar,
  BaZiResult,
  BilingualText,
  FiveElement,
} from "./types";

const STEM_ELEMENT: Record<string, FiveElement> = {
  甲: "Wood",
  乙: "Wood",
  丙: "Fire",
  丁: "Fire",
  戊: "Earth",
  己: "Earth",
  庚: "Metal",
  辛: "Metal",
  壬: "Water",
  癸: "Water",
};

const STEM_POLARITY: Record<string, "Yang" | "Yin"> = {
  甲: "Yang",
  乙: "Yin",
  丙: "Yang",
  丁: "Yin",
  戊: "Yang",
  己: "Yin",
  庚: "Yang",
  辛: "Yin",
  壬: "Yang",
  癸: "Yin",
};

const BRANCH_ELEMENT: Record<string, FiveElement> = {
  子: "Water",
  丑: "Earth",
  寅: "Wood",
  卯: "Wood",
  辰: "Earth",
  巳: "Fire",
  午: "Fire",
  未: "Earth",
  申: "Metal",
  酉: "Metal",
  戌: "Earth",
  亥: "Water",
};

const PRODUCER_OF: Record<FiveElement, FiveElement> = {
  Wood: "Water",
  Fire: "Wood",
  Earth: "Fire",
  Metal: "Earth",
  Water: "Metal",
};

const PRODUCED_BY: Record<FiveElement, FiveElement> = {
  Wood: "Fire",
  Fire: "Earth",
  Earth: "Metal",
  Metal: "Water",
  Water: "Wood",
};

const CONTROLLED_BY: Record<FiveElement, FiveElement> = {
  Wood: "Metal",
  Fire: "Water",
  Earth: "Wood",
  Metal: "Fire",
  Water: "Earth",
};

const DAY_MASTER_LABELS: Record<string, BilingualText> = {
  甲: { en: "Yang Wood · Towering Pine", zh: "甲木 · 参天之木（向上破局）" },
  乙: { en: "Yin Wood · Resilient Vine", zh: "乙木 · 柔韧藤萝（顺势链接）" },
  丙: { en: "Yang Fire · Radiant Sun", zh: "丙火 · 烈日骄阳（照亮驱动）" },
  丁: { en: "Yin Fire · Focused Candle", zh: "丁火 · 幽微烛火（洞察深耕）" },
  戊: { en: "Yang Earth · Steady Mountain", zh: "戊土 · 巍峨高山（承载守信）" },
  己: { en: "Yin Earth · Fertile Soil", zh: "己土 · 润物沃土（滋养统筹）" },
  庚: { en: "Yang Metal · Forged Steel", zh: "庚金 · 刚毅斧钺（果决革新）" },
  辛: { en: "Yin Metal · Refined Jewel", zh: "辛金 · 温润珠玉（精致挑剔）" },
  壬: { en: "Yang Water · Surging Ocean", zh: "壬水 · 奔腾江海（宏大流动）" },
  癸: { en: "Yin Water · Morning Dew", zh: "癸水 · 雨露灵泉（敏锐渗透）" },
};

const MING_GUA_MAP: Record<
  number,
  { trigram: BilingualText; group: "East" | "West"; directions: BilingualText }
> = {
  1: {
    trigram: { en: "Kan (Water)", zh: "坎卦 · 属水" },
    group: "East",
    directions: { en: "SE, E, S, N", zh: "东南、正东、正南、正北" },
  },
  2: {
    trigram: { en: "Kun (Earth)", zh: "坤卦 · 属土" },
    group: "West",
    directions: { en: "NE, W, NW, SW", zh: "东北、正西、西北、西南" },
  },
  3: {
    trigram: { en: "Zhen (Thunder)", zh: "震卦 · 属木" },
    group: "East",
    directions: { en: "S, N, SE, E", zh: "正南、正北、东南、正东" },
  },
  4: {
    trigram: { en: "Xun (Wind)", zh: "巽卦 · 属木" },
    group: "East",
    directions: { en: "N, S, E, SE", zh: "正北、正南、正东、东南" },
  },
  6: {
    trigram: { en: "Qian (Heaven)", zh: "乾卦 · 属金" },
    group: "West",
    directions: { en: "W, NE, SW, NW", zh: "正西、东北、西南、西北" },
  },
  7: {
    trigram: { en: "Dui (Lake)", zh: "兑卦 · 属金" },
    group: "West",
    directions: { en: "NW, SW, NE, W", zh: "西北、西南、东北、正西" },
  },
  8: {
    trigram: { en: "Gen (Mountain)", zh: "艮卦 · 属土" },
    group: "West",
    directions: { en: "SW, NW, W, NE", zh: "西南、西北、正西、东北" },
  },
  9: {
    trigram: { en: "Li (Fire)", zh: "离卦 · 属火" },
    group: "East",
    directions: { en: "E, SE, N, S", zh: "正东、东南、正北、正南" },
  },
};

function computeEquationOfTimeMinutes(year: number, month: number, day: number): number {
  const start = Date.UTC(year, 0, 0);
  const current = Date.UTC(year, month - 1, day);
  const dayOfYear = Math.floor((current - start) / 86_400_000);
  const b = ((2 * Math.PI) / 365) * (dayOfYear - 81);
  return 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
}

function reduceToSingleDigit(n: number): number {
  let val = Math.abs(n);
  while (val > 9) {
    val = String(val)
      .split("")
      .reduce((acc, ch) => acc + Number(ch), 0);
  }
  return val;
}

function computeMingGua(baziYear: number, gender: "male" | "female" | "other"): number {
  const sum = reduceToSingleDigit(baziYear);
  let gua: number;
  if (gender === "female") {
    gua = reduceToSingleDigit(sum + 4);
  } else {
    // Male & neutral default follow classic Qian-cycle formula
    gua = 11 - sum;
    if (gua > 9) gua = reduceToSingleDigit(gua);
  }
  if (gua === 5) {
    return gender === "female" ? 8 : 2;
  }
  return gua === 0 ? 9 : gua;
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function buildPillar(ganZhi: string, tenGod?: string): BaZiPillar {
  const stem = ganZhi.charAt(0);
  const branch = ganZhi.charAt(1);
  return {
    ganZhi,
    stem,
    branch,
    stemElement: STEM_ELEMENT[stem] ?? "Earth",
    branchElement: BRANCH_ELEMENT[branch] ?? "Earth",
    tenGod,
  };
}

export function calculateBaZi(input: AnalysisInput): BaZiResult {
  const [yStr, mStr, dStr] = input.birthDate.split("-");
  const year = Number(yStr);
  const month = Number(mStr);
  const day = Number(dStr);

  const [hStr, minStr] = (input.unknownTime ? "12:00" : input.birthTime || "12:00").split(":");
  const hour = Number(hStr) || 12;
  const minute = Number(minStr) || 0;

  // True Solar Time adjustment (longitude meridian difference + equation of time)
  const longitudeOffsetMin = (input.lng - input.utcOffset * 15) * 4;
  const eotMin = computeEquationOfTimeMinutes(year, month, day);
  const solarOffsetMinutes = input.unknownTime ? 0 : Math.round(longitudeOffsetMin + eotMin);

  const localUtcLikeMs = Date.UTC(year, month - 1, day, hour, minute, 0);
  const trueSolarDate = new Date(localUtcLikeMs + solarOffsetMinutes * 60_000);

  const tsYear = trueSolarDate.getUTCFullYear();
  const tsMonth = trueSolarDate.getUTCMonth() + 1;
  const tsDay = trueSolarDate.getUTCDate();
  const tsHour = trueSolarDate.getUTCHours();
  const tsMin = trueSolarDate.getUTCMinutes();

  const solar = Solar.fromYmdHms(tsYear, tsMonth, tsDay, tsHour, tsMin, 0);
  const lunar = solar.getLunar();
  const ec = lunar.getEightChar();
  ec.setSect(2);

  const yearPillar = buildPillar(ec.getYear(), ec.getYearShiShenGan());
  const monthPillar = buildPillar(ec.getMonth(), ec.getMonthShiShenGan());
  const dayPillar = buildPillar(ec.getDay(), "日主");
  const hourPillar = input.unknownTime
    ? null
    : buildPillar(ec.getTime(), ec.getTimeShiShenGan());

  // Weighted Five Elements scoring (Stems + Hidden Stems + Month Command seasonal weighting)
  const rawWeights: Record<FiveElement, number> = {
    Wood: 0,
    Fire: 0,
    Earth: 0,
    Metal: 0,
    Water: 0,
  };

  const addStem = (stem: string, weight: number) => {
    const el = STEM_ELEMENT[stem];
    if (el) rawWeights[el] += weight;
  };

  // Heavenly stems
  addStem(yearPillar.stem, 1.0);
  addStem(monthPillar.stem, 1.1);
  addStem(dayPillar.stem, 1.0);
  if (hourPillar) addStem(hourPillar.stem, 1.0);

  // Hidden stems inside earthly branches
  const hideWeights = [0.75, 0.35, 0.2];
  const branchGroups: { hides: string[]; multiplier: number }[] = [
    { hides: ec.getYearHideGan(), multiplier: 1.0 },
    { hides: ec.getMonthHideGan(), multiplier: 1.55 }, // Month Command (月令)
    { hides: ec.getDayHideGan(), multiplier: 1.1 },
  ];
  if (hourPillar) {
    branchGroups.push({ hides: ec.getTimeHideGan(), multiplier: 1.0 });
  }

  for (const grp of branchGroups) {
    grp.hides.forEach((hStem, idx) => {
      addStem(hStem, (hideWeights[idx] ?? 0.15) * grp.multiplier);
    });
  }

  const totalWeight = Object.values(rawWeights).reduce((a, b) => a + b, 0) || 1;
  const elements: Record<FiveElement, number> = {
    Wood: Math.round((rawWeights.Wood / totalWeight) * 100),
    Fire: Math.round((rawWeights.Fire / totalWeight) * 100),
    Earth: Math.round((rawWeights.Earth / totalWeight) * 100),
    Metal: Math.round((rawWeights.Metal / totalWeight) * 100),
    Water: Math.round((rawWeights.Water / totalWeight) * 100),
  };

  // Adjust rounding drift on dominant element so percentages sum cleanly to 100
  const sortedElements = (Object.keys(elements) as FiveElement[]).sort(
    (a, b) => rawWeights[b] - rawWeights[a]
  );
  const dominantElement = sortedElements[0];
  const weakestElement = sortedElements[sortedElements.length - 1];
  const diff = 100 - Object.values(elements).reduce((a, b) => a + b, 0);
  elements[dominantElement] += diff;

  const dmStem = dayPillar.stem;
  const dmElement = dayPillar.stemElement;
  const supportPct = elements[dmElement] + elements[PRODUCER_OF[dmElement]];
  const strength: "Strong" | "Balanced" | "Delicate" =
    supportPct >= 54 ? "Strong" : supportPct <= 36 ? "Delicate" : "Balanced";

  const favorableElements: FiveElement[] =
    strength === "Strong"
      ? [PRODUCED_BY[dmElement], CONTROLLED_BY[dmElement]]
      : strength === "Delicate"
        ? [PRODUCER_OF[dmElement], dmElement]
        : [weakestElement, PRODUCED_BY[dmElement]];

  // Annual pillar (targetYear, default 2026) using mid-year Solar date so it is unambiguously past Lichun
  const targetYear = input.targetYear ?? 2026;
  const targetLunar = Solar.fromYmdHms(targetYear, 6, 15, 12, 0, 0).getLunar();
  const annualGanZhi = targetLunar.getYearInGanZhi();
  const annualElement = STEM_ELEMENT[annualGanZhi.charAt(0)] ?? "Fire";
  const isFavorableAnnual = favorableElements.includes(annualElement);

  const synergy: BilingualText = isFavorableAnnual
    ? {
        en: `${targetYear} (${annualGanZhi}, ${annualElement}) aligns with your balancing elements — a strong window for visible execution and strategic moves.`,
        zh: `${targetYear} 年流年「${annualGanZhi}（${annualElement}）」契合你的平衡喜用能量，是适合主动出击、放大成果的窗口期。`,
      }
    : {
        en: `${targetYear} (${annualGanZhi}, ${annualElement}) amplifies your existing tension — prioritize pacing, leverage, and selective commitments over brute force.`,
        zh: `${targetYear} 年流年「${annualGanZhi}（${annualElement}）」会放大你原有的能量张力，宜稳节奏、重杠杆、做减法，忌盲目消耗。`,
      };

  // Ming Gua based on LiChun-adjusted BaZi year
  const baziYearNum = lunar.getYearByLiChun ? lunar.getYearByLiChun() : tsYear;
  const guaNum = computeMingGua(baziYearNum, input.gender);
  const guaInfo = MING_GUA_MAP[guaNum] ?? MING_GUA_MAP[1];

  return {
    trueSolarTime: `${tsYear}-${pad2(tsMonth)}-${pad2(tsDay)} ${pad2(tsHour)}:${pad2(tsMin)}`,
    solarOffsetMinutes,
    pillars: {
      year: yearPillar,
      month: monthPillar,
      day: dayPillar,
      hour: hourPillar,
    },
    dayMaster: {
      stem: dmStem,
      element: dmElement,
      polarity: STEM_POLARITY[dmStem] ?? "Yang",
      strength,
      label: DAY_MASTER_LABELS[dmStem] ?? { en: dmStem, zh: dmStem },
    },
    elements,
    dominantElement,
    weakestElement,
    favorableElements,
    mingGua: {
      number: guaNum,
      trigram: guaInfo.trigram,
      group: guaInfo.group,
      favorableDirections: guaInfo.directions,
    },
    annualPillar: {
      year: targetYear,
      ganZhi: annualGanZhi,
      element: annualElement,
      synergy,
    },
  };
}
