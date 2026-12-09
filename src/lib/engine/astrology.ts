import * as Astronomy from "astronomy-engine";
import {
  AnalysisInput,
  AstrologyResult,
  SolarGate,
  WesternElement,
  ZodiacPlacement,
} from "./types";

interface SignMeta {
  sign: string;
  signZh: string;
  symbol: string;
  element: WesternElement;
}

const ZODIAC_SIGNS: SignMeta[] = [
  { sign: "Aries", signZh: "白羊座", symbol: "♈", element: "Fire" },
  { sign: "Taurus", signZh: "金牛座", symbol: "♉", element: "Earth" },
  { sign: "Gemini", signZh: "双子座", symbol: "♊", element: "Air" },
  { sign: "Cancer", signZh: "巨蟹座", symbol: "♋", element: "Water" },
  { sign: "Leo", signZh: "狮子座", symbol: "♌", element: "Fire" },
  { sign: "Virgo", signZh: "处女座", symbol: "♍", element: "Earth" },
  { sign: "Libra", signZh: "天秤座", symbol: "♎", element: "Air" },
  { sign: "Scorpio", signZh: "天蝎座", symbol: "♏", element: "Water" },
  { sign: "Sagittarius", signZh: "射手座", symbol: "♐", element: "Fire" },
  { sign: "Capricorn", signZh: "摩羯座", symbol: "♑", element: "Earth" },
  { sign: "Aquarius", signZh: "水瓶座", symbol: "♒", element: "Air" },
  { sign: "Pisces", signZh: "双鱼座", symbol: "♓", element: "Water" },
];

// Authentic Human Design / Rave Mandala 64-gate ecliptic sequence starting at 302.0° (2° Aquarius)
const MANDALA_GATE_ORDER: number[] = [
  41, 19, 13, 49, 30, 55, 37, 63, 22, 36, 25, 17, 21, 51, 42, 3,
  27, 24, 2, 23, 8, 20, 16, 35, 45, 12, 15, 52, 39, 53, 62, 56,
  31, 33, 7, 4, 29, 59, 40, 64, 47, 6, 46, 18, 48, 57, 32, 50,
  28, 44, 1, 43, 14, 34, 9, 5, 26, 11, 10, 58, 38, 54, 61, 60,
];

const HEXAGRAM_META: Record<number, { zh: string; en: string; kwEn: string; kwZh: string }> = {
  1: { zh: "乾为天", en: "The Creative", kwEn: "Self-Expression & Originality", kwZh: "原创创造与自我彰显" },
  2: { zh: "坤为地", en: "The Receptive", kwEn: "Direction & Higher Knowing", kwZh: "承载定向与直觉导航" },
  3: { zh: "水雷屯", en: "Ordering", kwEn: "Innovation Through Chaos", kwZh: "破局创新与秩序重塑" },
  4: { zh: "山水蒙", en: "Formulization", kwEn: "Mental Answers & Logic", kwZh: "逻辑推演与求解答案" },
  5: { zh: "水天需", en: "Fixed Rhythms", kwEn: "Flow & Natural Timing", kwZh: "顺应节律与耐心等待" },
  6: { zh: "天水讼", en: "Friction", kwEn: "Emotional Diplomacy", kwZh: "情绪张力与边界调和" },
  7: { zh: "地水师", en: "Role of the Self", kwEn: "Strategic Leadership", kwZh: "战略统筹与引领方向" },
  8: { zh: "水地比", en: "Contribution", kwEn: "Creative Influence", kwZh: "独特表达与社群凝聚" },
  9: { zh: "风天小畜", en: "Focus", kwEn: "Micro-Detail Mastery", kwZh: "极度专注与细节深耕" },
  10: { zh: "天泽履", en: "Behavior of Self", kwEn: "Authenticity & Self-Love", kwZh: "真实自洽与行为典范" },
  11: { zh: "地天泰", en: "Ideas", kwEn: "Conceptual Vision", kwZh: "灵感丰沛与宏观构想" },
  12: { zh: "天地否", en: "Caution", kwEn: "Articulate Timing", kwZh: "审时度势与精准表达" },
  13: { zh: "天火同人", en: "The Listener", kwEn: "Empathy & Story Keeping", kwZh: "深度倾听与同频共鸣" },
  14: { zh: "火天大有", en: "Power Skills", kwEn: "Resource & Wealth Engine", kwZh: "资源赋能与财富引擎" },
  15: { zh: "地山谦", en: "Extremes", kwEn: "Magnetic Humility", kwZh: "包容多元与顺应众生" },
  16: { zh: "雷地豫", en: "Skills", kwEn: "Enthusiastic Mastery", kwZh: "热忱精进与技艺演绎" },
  17: { zh: "泽雷随", en: "Opinions", kwEn: "Structured Foresight", kwZh: "体系洞见与理性预判" },
  18: { zh: "山风蛊", en: "Correction", kwEn: "Pattern Optimization", kwZh: "纠偏优化与精益求精" },
  19: { zh: "地泽临", en: "Wanting", kwEn: "Sensitivity & Needs", kwZh: "敏锐感知与联结需求" },
  20: { zh: "风地观", en: "The Now", kwEn: "Present-Moment Action", kwZh: "立足当下与直觉行动" },
  21: { zh: "火雷噬嗑", en: "Hunter / Control", kwEn: "Autonomy & Resource Command", kwZh: "掌控资源与自主决断" },
  22: { zh: "山火贲", en: "Openness", kwEn: "Grace & Social Charisma", kwZh: "优雅魅力与情绪感染" },
  23: { zh: "山地剥", en: "Assimilation", kwEn: "Translating Breakthroughs", kwZh: "化繁为简与独到洞见" },
  24: { zh: "地雷复", en: "Rationalization", kwEn: "Deep Cyclical Reflection", kwZh: "反复推敲与顿悟回归" },
  25: { zh: "天雷无妄", en: "Spirit of Self", kwEn: "Universal Integrity", kwZh: "赤子初心与无畏真诚" },
  26: { zh: "山天大畜", en: "The Egoist", kwEn: "Persuasion & Leverage", kwZh: "杠杆博弈与高维说服" },
  27: { zh: "山雷颐", en: "Caring", kwEn: "Nurturing & Stewardship", kwZh: "滋养守护与责任担当" },
  28: { zh: "泽风大过", en: "The Game Player", kwEn: "Purpose & Risk-Taking", kwZh: "意义追寻与迎难破局" },
  29: { zh: "坎为水", en: "Perseverance", kwEn: "Wholehearted Commitment", kwZh: "全力投入与笃定坚持" },
  30: { zh: "离为火", en: "Feelings", kwEn: "Passionate Experience", kwZh: "炽热渴望与鲜活体验" },
  31: { zh: "泽山咸", en: "Leading", kwEn: "Democratic Influence", kwZh: "感召引领与公信发声" },
  32: { zh: "雷风恒", en: "Continuity", kwEn: "Instinct for Longevity", kwZh: "长期主义与价值甄别" },
  33: { zh: "天山遁", en: "Privacy", kwEn: "Wisdom Through Retreat", kwZh: "沉淀复盘与抽离洞察" },
  34: { zh: "雷天大壮", en: "Power", kwEn: "Pure Independent Momentum", kwZh: "独立驱动与澎湃动能" },
  35: { zh: "火地晋", en: "Change", kwEn: "Progress & Exploration", kwZh: "多维尝鲜与跃迁进化" },
  36: { zh: "地火明夷", en: "Crisis", kwEn: "Emotional Resilience", kwZh: "穿越低谷与淬炼成熟" },
  37: { zh: "风火家人", en: "Friendship", kwEn: "Community & Trust", kwZh: "团队契约与温情归属" },
  38: { zh: "火泽睽", en: "The Fighter", kwEn: "Purposeful Opposition", kwZh: "坚守立场与逆流突破" },
  39: { zh: "水山蹇", en: "Provocation", kwEn: "Catalyzing Energy", kwZh: "打破僵局与激发潜能" },
  40: { zh: "雷水解", en: "Aloneness", kwEn: "Willpower & Boundaries", kwZh: "独立交付与劳逸边界" },
  41: { zh: "山泽损", en: "Contraction", kwEn: "Imagination & New Cycles", kwZh: "聚焦想象与开启新章" },
  42: { zh: "风雷益", en: "Growth", kwEn: "Completion & Scaling", kwZh: "闭环推进与复利增长" },
  43: { zh: "泽天夬", en: "Insight", kwEn: "Original Breakthroughs", kwZh: "灵光突围与独立思考" },
  44: { zh: "天风姤", en: "Alertness", kwEn: "Talent & Pattern Radar", kwZh: "识人辨势与敏锐直觉" },
  45: { zh: "泽地萃", en: "Gatherer", kwEn: "Material Leadership", kwZh: "资源整合与统筹大局" },
  46: { zh: "地风升", en: "Determination", kwEn: "Embodied Serendipity", kwZh: "顺势笃行与身心合一" },
  47: { zh: "泽水困", en: "Realization", kwEn: "Making Sense of Complexity", kwZh: "梳理混沌与淬炼洞见" },
  48: { zh: "水风井", en: "Depth", kwEn: "Deep Competency", kwZh: "专业深井与底气沉淀" },
  49: { zh: "泽火革", en: "Principles", kwEn: "Principled Revolution", kwZh: "原则革新与价值重塑" },
  50: { zh: "火风鼎", en: "Values", kwEn: "Stewardship & Standards", kwZh: "建立标准与价值守护" },
  51: { zh: "震为雷", en: "Shock", kwEn: "Bold Initiation", kwZh: "果敢破冰与唤醒突破" },
  52: { zh: "艮为山", en: "Stillness", kwEn: "Grounded Concentration", kwZh: "静定蓄力与专注沉潜" },
  53: { zh: "风山渐", en: "Beginnings", kwEn: "Cycle Starting Momentum", kwZh: "循序起步与开启势能" },
  54: { zh: "雷泽归妹", en: "Ambition", kwEn: "Drive & Upward Climb", kwZh: "雄心进阶与向上攀登" },
  55: { zh: "雷火丰", en: "Spirit", kwEn: "Emotional Abundance", kwZh: "精神丰盈与情绪觉察" },
  56: { zh: "火山旅", en: "Stimulation", kwEn: "Storytelling & Discovery", kwZh: "游历叙事与观点启发" },
  57: { zh: "巽为风", en: "Intuitive Clarity", kwEn: "Sharp Present Instinct", kwZh: "敏锐直觉与瞬间洞察" },
  58: { zh: "兑为泽", en: "Vitality", kwEn: "Joyful Optimization", kwZh: "愉悦生命力与持续迭代" },
  59: { zh: "风水涣", en: "Intimacy", kwEn: "Breaking Barriers", kwZh: "破冰融通与深度链接" },
  60: { zh: "水泽节", en: "Acceptance", kwEn: "Innovation Within Limits", kwZh: "在约束中孕育突变" },
  61: { zh: "风泽中孚", en: "Mystery", kwEn: "Inner Truth & Inquiry", kwZh: "追问本质与内在真知" },
  62: { zh: "雷山小过", en: "Detail", kwEn: "Precision Communication", kwZh: "严谨细节与清晰表达" },
  63: { zh: "水火既济", en: "Doubt", kwEn: "Critical Verification", kwZh: "批判质疑与逻辑校验" },
  64: { zh: "火水未济", en: "Confusion", kwEn: "Abstract Pattern Synthesis", kwZh: "整合过往与宏观顿悟" },
};

function normalizeDeg(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

function longitudeToPlacement(lon: number): ZodiacPlacement {
  const norm = normalizeDeg(lon);
  const idx = Math.floor(norm / 30) % 12;
  const meta = ZODIAC_SIGNS[idx];
  return {
    sign: meta.sign,
    signZh: meta.signZh,
    symbol: meta.symbol,
    degree: Number((norm % 30).toFixed(2)),
    longitude: Number(norm.toFixed(2)),
    element: meta.element,
  };
}

function computeAscendantLongitude(time: Astronomy.AstroTime, latDeg: number, lngDeg: number): number {
  const gastHours = Astronomy.SiderealTime(time);
  const lstDeg = normalizeDeg(gastHours * 15 + lngDeg);
  const lstRad = (lstDeg * Math.PI) / 180;
  const latRad = (latDeg * Math.PI) / 180;
  const epsDeg = Astronomy.e_tilt(time).tobl;
  const epsRad = (epsDeg * Math.PI) / 180;

  const y = Math.cos(lstRad);
  const x = -(Math.sin(lstRad) * Math.cos(epsRad) + Math.tan(latRad) * Math.sin(epsRad));
  const ascDeg = (Math.atan2(y, x) * 180) / Math.PI;
  return normalizeDeg(ascDeg);
}

function sunLongitudeToSolarGate(sunLon: number): SolarGate {
  const offset = normalizeDeg(sunLon - 302.0);
  const idx = Math.floor(offset / 5.625) % 64;
  const gateNum = MANDALA_GATE_ORDER[idx] ?? 1;
  const meta = HEXAGRAM_META[gateNum] ?? HEXAGRAM_META[1];
  return {
    gate: gateNum,
    hexagramZh: meta.zh,
    hexagramEn: meta.en,
    keyword: { en: meta.kwEn, zh: meta.kwZh },
  };
}

export function calculateAstrology(input: AnalysisInput): AstrologyResult {
  const [yStr, mStr, dStr] = input.birthDate.split("-");
  const year = Number(yStr);
  const month = Number(mStr);
  const day = Number(dStr);

  const [hStr, minStr] = (input.unknownTime ? "12:00" : input.birthTime || "12:00").split(":");
  const hour = Number(hStr) || 12;
  const minute = Number(minStr) || 0;

  const utcMs = Date.UTC(year, month - 1, day, hour, minute, 0) - input.utcOffset * 3_600_000;
  const utcDate = new Date(utcMs);
  const astroTime = Astronomy.MakeTime(utcDate);

  const sunLon = Astronomy.SunPosition(astroTime).elon;
  const moonLon = Astronomy.EclipticGeoMoon(astroTime).lon;
  const mercuryLon = Astronomy.Ecliptic(
    Astronomy.GeoVector(Astronomy.Body.Mercury, astroTime, true)
  ).elon;
  const venusLon = Astronomy.Ecliptic(
    Astronomy.GeoVector(Astronomy.Body.Venus, astroTime, true)
  ).elon;
  const marsLon = Astronomy.Ecliptic(
    Astronomy.GeoVector(Astronomy.Body.Mars, astroTime, true)
  ).elon;

  const sun = longitudeToPlacement(sunLon);
  const moon = longitudeToPlacement(moonLon);
  const mercury = longitudeToPlacement(mercuryLon);
  const venus = longitudeToPlacement(venusLon);
  const mars = longitudeToPlacement(marsLon);
  const rising = input.unknownTime
    ? null
    : longitudeToPlacement(computeAscendantLongitude(astroTime, input.lat, input.lng));

  const elementWeights: Record<WesternElement, number> = {
    Fire: 0,
    Earth: 0,
    Air: 0,
    Water: 0,
  };
  const weightedPlacements: { p: ZodiacPlacement; w: number }[] = [
    { p: sun, w: 3 },
    { p: moon, w: 3 },
    { p: mercury, w: 1.5 },
    { p: venus, w: 1.5 },
    { p: mars, w: 1.5 },
  ];
  if (rising) weightedPlacements.push({ p: rising, w: 2.5 });

  const sumW = weightedPlacements.reduce((acc, item) => acc + item.w, 0);
  for (const item of weightedPlacements) {
    elementWeights[item.p.element] += item.w;
  }

  const elementBalance: Record<WesternElement, number> = {
    Fire: Math.round((elementWeights.Fire / sumW) * 100),
    Earth: Math.round((elementWeights.Earth / sumW) * 100),
    Air: Math.round((elementWeights.Air / sumW) * 100),
    Water: Math.round((elementWeights.Water / sumW) * 100),
  };

  return {
    utcTimestamp: utcDate.toISOString(),
    sun,
    moon,
    rising,
    mercury,
    venus,
    mars,
    elementBalance,
    solarGate: sunLongitudeToSolarGate(sun.longitude),
  };
}
