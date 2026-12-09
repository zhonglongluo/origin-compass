import { MBTI_TYPES } from "@/lib/engine/cities";
import { FiveElement, MBTIType } from "@/lib/engine/types";
import { DAY_MASTER_KB, MBTI_COMPLEMENT_KB } from "@/lib/knowledge/datasets";

export interface DayMasterSeoMeta {
  slug: string;
  stem: string;
  pinyin: string;
  english: string;
  element: FiveElement;
  polarity: "Yang" | "Yin";
}

export const DAY_MASTERS_SEO: DayMasterSeoMeta[] = [
  { slug: "jia", stem: "甲", pinyin: "Jia", english: "Yang Wood", element: "Wood", polarity: "Yang" },
  { slug: "yi", stem: "乙", pinyin: "Yi", english: "Yin Wood", element: "Wood", polarity: "Yin" },
  { slug: "bing", stem: "丙", pinyin: "Bing", english: "Yang Fire", element: "Fire", polarity: "Yang" },
  { slug: "ding", stem: "丁", pinyin: "Ding", english: "Yin Fire", element: "Fire", polarity: "Yin" },
  { slug: "wu", stem: "戊", pinyin: "Wu", english: "Yang Earth", element: "Earth", polarity: "Yang" },
  { slug: "ji", stem: "己", pinyin: "Ji", english: "Yin Earth", element: "Earth", polarity: "Yin" },
  { slug: "geng", stem: "庚", pinyin: "Geng", english: "Yang Metal", element: "Metal", polarity: "Yang" },
  { slug: "xin", stem: "辛", pinyin: "Xin", english: "Yin Metal", element: "Metal", polarity: "Yin" },
  { slug: "ren", stem: "壬", pinyin: "Ren", english: "Yang Water", element: "Water", polarity: "Yang" },
  { slug: "gui", stem: "癸", pinyin: "Gui", english: "Yin Water", element: "Water", polarity: "Yin" },
];

export interface DayMasterMbtiInsight {
  slug: string;
  dm: DayMasterSeoMeta;
  mbti: MBTIType;
  frictionScore: number;
  titleEn: string;
  titleZh: string;
  coreGiftEn: string;
  coreGiftZh: string;
  shadowEn: string;
  shadowZh: string;
  wealthEn: string;
  wealthZh: string;
  complementEn: string;
  complementZh: string;
  rechargeEn: string;
  rechargeZh: string;
}

export function getAllDayMasterMbtiSlugs(): string[] {
  const slugs: string[] = [];
  for (const dm of DAY_MASTERS_SEO) {
    for (const mbti of MBTI_TYPES) {
      slugs.push(`${dm.slug}-${mbti.toLowerCase()}`);
    }
  }
  return slugs;
}

export function getDayMasterMbtiInsight(slug: string): DayMasterMbtiInsight | null {
  const parts = slug.toLowerCase().split("-");
  if (parts.length !== 2) return null;
  const dm = DAY_MASTERS_SEO.find((d) => d.slug === parts[0]);
  const mbti = parts[1].toUpperCase() as MBTIType;
  if (!dm || !MBTI_TYPES.includes(mbti)) return null;

  const kb = DAY_MASTER_KB[dm.stem];
  const comp = MBTI_COMPLEMENT_KB[mbti];

  const isE = mbti[0] === "E";
  const isN = mbti[1] === "N";
  const isT = mbti[2] === "T";
  const isJ = mbti[3] === "J";

  let score = 48;
  if (dm.element === "Fire" && !isE) score += 20;
  if (dm.element === "Water" && isT && isJ) score += 16;
  if (dm.element === "Wood" && !isN && isJ) score += 14;
  if (dm.element === "Earth" && !isJ) score += 18;
  if (dm.element === "Metal" && !isT) score += 16;
  if (dm.polarity === "Yang" && !isE) score += 8;
  if (dm.polarity === "Yin" && isE) score += 6;
  const frictionScore = Math.max(24, Math.min(86, score));

  return {
    slug: `${dm.slug}-${mbti.toLowerCase()}`,
    dm,
    mbti,
    frictionScore,
    titleEn: `${dm.pinyin} (${dm.english}) BaZi Day Master × ${mbti}`,
    titleZh: `${dm.stem}日主（${dm.english}）× ${mbti} 先天后天解码`,
    coreGiftEn: kb.coreGift.en,
    coreGiftZh: kb.coreGift.zh,
    shadowEn: kb.shadowPattern.en,
    shadowZh: kb.shadowPattern.zh,
    wealthEn: kb.wealthLeverage.en,
    wealthZh: kb.wealthLeverage.zh,
    complementEn: comp.en,
    complementZh: comp.zh,
    rechargeEn: kb.dailyRecharge.en,
    rechargeZh: kb.dailyRecharge.zh,
  };
}
