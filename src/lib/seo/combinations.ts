import { MBTI_TYPES } from "@/lib/engine/cities";
import { MBTIType, WesternElement } from "@/lib/engine/types";

export interface SunSignSeoMeta {
  slug: string;
  sign: string;
  signZh: string;
  symbol: string;
  element: WesternElement;
  modality: "Cardinal" | "Fixed" | "Mutable";
  coreDrive: string;
  coreDriveZh: string;
}

export const SUN_SIGNS_SEO: SunSignSeoMeta[] = [
  { slug: "aries", sign: "Aries", signZh: "白羊座", symbol: "♈", element: "Fire", modality: "Cardinal", coreDrive: "fast initiation, autonomy, and visible momentum", coreDriveZh: "快速破冰、高度自主与直接冲击力" },
  { slug: "taurus", sign: "Taurus", signZh: "金牛座", symbol: "♉", element: "Earth", modality: "Fixed", coreDrive: "tangible stability, craftsmanship, and compounding security", coreDriveZh: "稳健积累、质感体验与确定性安全感" },
  { slug: "gemini", sign: "Gemini", signZh: "双子座", symbol: "♊", element: "Air", modality: "Mutable", coreDrive: "mental agility, cross-pollination, and expressive curiosity", coreDriveZh: "信息穿梭、多元探索与灵动表达" },
  { slug: "cancer", sign: "Cancer", signZh: "巨蟹座", symbol: "♋", element: "Water", modality: "Cardinal", coreDrive: "emotional resonance, protective belonging, and intuitive pacing", coreDriveZh: "情绪深流、归属守护与直觉护城河" },
  { slug: "leo", sign: "Leo", signZh: "狮子座", symbol: "♌", element: "Fire", modality: "Fixed", coreDrive: "creative sovereignty, recognition, and bold self-expression", coreDriveZh: "舞台光芒、原创表达与核心主导权" },
  { slug: "virgo", sign: "Virgo", signZh: "处女座", symbol: "♍", element: "Earth", modality: "Mutable", coreDrive: "precision, systems optimization, and practical mastery", coreDriveZh: "极致细节、系统优化与务实精进" },
  { slug: "libra", sign: "Libra", signZh: "天秤座", symbol: "♎", element: "Air", modality: "Cardinal", coreDrive: "aesthetic equilibrium, strategic diplomacy, and relational synergy", coreDriveZh: "审美平衡、关系斡旋与高维协同" },
  { slug: "scorpio", sign: "Scorpio", signZh: "天蝎座", symbol: "♏", element: "Water", modality: "Fixed", coreDrive: "deep transformation, psychological truth, and focused intensity", coreDriveZh: "深度洞察、穿透本质与高浓度专注" },
  { slug: "sagittarius", sign: "Sagittarius", signZh: "射手座", symbol: "♐", element: "Fire", modality: "Mutable", coreDrive: "expansive freedom, big-picture vision, and unfiltered truth", coreDriveZh: "广阔视野、绝对自由与高维探索" },
  { slug: "capricorn", sign: "Capricorn", signZh: "摩羯座", symbol: "♑", element: "Earth", modality: "Cardinal", coreDrive: "long-horizon ambition, structural mastery, and earned authority", coreDriveZh: "长期攀登、秩序掌控与结果交付" },
  { slug: "aquarius", sign: "Aquarius", signZh: "水瓶座", symbol: "♒", element: "Air", modality: "Fixed", coreDrive: "unconventional innovation, systems thinking, and intellectual independence", coreDriveZh: "跳脱常规、系统重构与独立清醒" },
  { slug: "pisces", sign: "Pisces", signZh: "双鱼座", symbol: "♓", element: "Water", modality: "Mutable", coreDrive: "imaginative empathy, fluid synthesis, and symbolic intuition", coreDriveZh: "无界共情、艺术想象与灵感直觉" },
];

export interface CombinationInsight {
  slug: string;
  mbti: MBTIType;
  sun: SunSignSeoMeta;
  frictionLevel: "High Tension" | "Balanced Synergy" | "High Alignment";
  frictionScore: number;
  headline: string;
  tensionAnalysis: string;
  burnoutTrigger: string;
  careerLeverage: string;
  decisionRule: string;
  baziBridge: string;
}

export function getAllCombinationSlugs(): string[] {
  const slugs: string[] = [];
  for (const mbti of MBTI_TYPES) {
    for (const sun of SUN_SIGNS_SEO) {
      slugs.push(`${mbti.toLowerCase()}-${sun.slug}`);
    }
  }
  return slugs;
}

export function getCombinationInsight(slug: string): CombinationInsight | null {
  const parts = slug.toLowerCase().split("-");
  if (parts.length !== 2) return null;
  const mbtiUpper = parts[0].toUpperCase() as MBTIType;
  if (!MBTI_TYPES.includes(mbtiUpper)) return null;
  const sun = SUN_SIGNS_SEO.find((s) => s.slug === parts[1]);
  if (!sun) return null;

  const isE = mbtiUpper[0] === "E";
  const isN = mbtiUpper[1] === "N";
  const isT = mbtiUpper[2] === "T";
  const isJ = mbtiUpper[3] === "J";

  // Deterministic friction score based on Zodiac element vs MBTI wiring
  let tension = 46;
  if (sun.element === "Fire") {
    if (!isE) tension += 18;
    if (isJ && !isN) tension += 14;
    if (isE && !isJ) tension -= 14;
  } else if (sun.element === "Earth") {
    if (!isJ) tension += 18;
    if (isN) tension += 10;
    if (!isN && isJ) tension -= 16;
  } else if (sun.element === "Air") {
    if (!isN) tension += 18;
    if (!isT && isJ) tension += 10;
    if (isN && !isJ) tension -= 14;
  } else if (sun.element === "Water") {
    if (isT) tension += 20;
    if (isE && isJ) tension += 8;
    if (!isT && !isE) tension -= 14;
  }

  const frictionScore = Math.max(22, Math.min(88, tension));
  const frictionLevel: CombinationInsight["frictionLevel"] =
    frictionScore >= 64
      ? "High Tension"
      : frictionScore <= 40
        ? "High Alignment"
        : "Balanced Synergy";

  const headline =
    frictionLevel === "High Tension"
      ? `${mbtiUpper} × ${sun.sign} Sun: Creative Friction Between Innate Fire and Acquired Structure`
      : frictionLevel === "High Alignment"
        ? `${mbtiUpper} × ${sun.sign} Sun: Naturally Coherent Blueprint With High Compounding Speed`
        : `${mbtiUpper} × ${sun.sign} Sun: Adaptive Cross-Current With Unique Strategic Range`;

  const tensionAnalysis =
    frictionLevel === "High Tension"
      ? `Your ${sun.sign} (${sun.element}) core naturally seeks ${sun.coreDrive}, while your acquired ${mbtiUpper} operating system filters decisions through ${isE ? "external engagement" : "internal processing"}, ${isN ? "pattern abstraction" : "concrete verification"}, and ${isT ? "detached logic" : "value resonance"}. That ${frictionScore}% Nature-vs-Nurture tension creates remarkable depth—but leaves you exhausted when your environment only rewards one side.`
      : `Your ${sun.sign} (${sun.element}) Sun gravitates toward ${sun.coreDrive}, which pairs cleanly with your ${mbtiUpper} cognitive preferences (${isN ? "intuitive synthesis" : "grounded pragmatism"} + ${isJ ? "decisive closure" : "flexible exploration"}). Because internal drag stays moderate (${frictionScore}%), your biggest upside comes from picking a bold enough arena rather than over-analyzing yourself.`;

  const burnoutTrigger =
    sun.element === "Fire" && !isE
      ? `Hiding bold ${sun.sign} creative ambition behind a quiet ${mbtiUpper} mask until resentment builds.`
      : sun.element === "Water" && isT
        ? `Over-intellectualizing genuine ${sun.sign} emotional signals through a hyper-rational ${mbtiUpper} lens.`
        : sun.element === "Earth" && !isJ
          ? `Craving ${sun.sign} stability while resisting rigid schedules in ${mbtiUpper} mode, creating stop-start guilt.`
          : sun.element === "Air" && !isN
            ? `Feeling trapped in repetitive details when your ${sun.sign} curiosity craves fresh mental territory.`
            : `Over-committing to low-leverage obligations that dilute your natural ${sun.sign} × ${mbtiUpper} focus.`;

  const careerLeverage = `You thrive in roles that combine ${sun.coreDrive} with ${mbtiUpper}'s ${
    isN && isT
      ? "systems architecture and strategic problem-solving"
      : isN && !isT
        ? "meaning-driven narrative, design, or advisory leadership"
        : !isN && isT
          ? "operational excellence, quantitative execution, and crisp standards"
          : "trust-centered stewardship, community building, and tangible care"
  }.`;

  const decisionRule = isJ
    ? `Audit before locking in: give your ${sun.sign} instinct 24 hours to surface non-obvious options before your ${mbtiUpper} Judging drive finalizes the plan.`
    : `Ship a 7-day micro-test: counter ${mbtiUpper} open-endedness by tying your ${sun.sign} impulse to one measurable weekly deliverable.`;

  const baziBridge = `Sun Sign + MBTI reveals roughly 40% of your Nature × Nurture picture. Adding your exact birth time unlocks your True Solar Time Eastern BaZi Day Master, Five Elements balance, Moon/Rising placements, and 2026 Annual Pillar timing—often explaining why two ${mbtiUpper} ${sun.sign} individuals experience completely different career and burnout cycles.`;

  return {
    slug: `${mbtiUpper.toLowerCase()}-${sun.slug}`,
    mbti: mbtiUpper,
    sun,
    frictionLevel,
    frictionScore,
    headline,
    tensionAnalysis,
    burnoutTrigger,
    careerLeverage,
    decisionRule,
    baziBridge,
  };
}
