export type Locale = "en" | "zh";

export type Gender = "male" | "female" | "other";

export type FocusArea = "career" | "love" | "wealth" | "burnout";

export type FiveElement = "Wood" | "Fire" | "Earth" | "Metal" | "Water";

export type WesternElement = "Fire" | "Earth" | "Air" | "Water";

export type MBTIType =
  | "INTJ"
  | "INTP"
  | "ENTJ"
  | "ENTP"
  | "INFJ"
  | "INFP"
  | "ENFJ"
  | "ENFP"
  | "ISTJ"
  | "ISFJ"
  | "ESTJ"
  | "ESFJ"
  | "ISTP"
  | "ISFP"
  | "ESTP"
  | "ESFP";

export interface BilingualText {
  en: string;
  zh: string;
}

export interface CityPreset {
  id: string;
  name: BilingualText;
  lat: number;
  lng: number;
  utcOffset: number; // hours, e.g. 8 for UTC+8, -5 for EST
}

export interface AnalysisInput {
  birthDate: string; // YYYY-MM-DD
  birthTime?: string; // HH:mm
  unknownTime?: boolean;
  lat: number;
  lng: number;
  utcOffset: number;
  cityLabel?: string;
  gender: Gender;
  mbti: MBTIType;
  focusArea: FocusArea;
  targetYear?: number;
}

export interface BaZiPillar {
  ganZhi: string;
  stem: string;
  branch: string;
  stemElement: FiveElement;
  branchElement: FiveElement;
  tenGod?: string;
}

export interface BaZiResult {
  trueSolarTime: string;
  solarOffsetMinutes: number;
  pillars: {
    year: BaZiPillar;
    month: BaZiPillar;
    day: BaZiPillar;
    hour: BaZiPillar | null;
  };
  dayMaster: {
    stem: string;
    element: FiveElement;
    polarity: "Yang" | "Yin";
    strength: "Strong" | "Balanced" | "Delicate";
    label: BilingualText;
  };
  elements: Record<FiveElement, number>; // percentages summing to 100
  dominantElement: FiveElement;
  weakestElement: FiveElement;
  favorableElements: FiveElement[];
  mingGua: {
    number: number;
    trigram: BilingualText;
    group: "East" | "West";
    favorableDirections: BilingualText;
  };
  annualPillar: {
    year: number;
    ganZhi: string;
    element: FiveElement;
    synergy: BilingualText;
  };
}

export interface ZodiacPlacement {
  sign: string;
  signZh: string;
  symbol: string;
  degree: number; // 0 - 29.99 within sign
  longitude: number; // 0 - 359.99 ecliptic
  element: WesternElement;
}

export interface SolarGate {
  gate: number;
  hexagramZh: string;
  hexagramEn: string;
  keyword: BilingualText;
}

export interface AstrologyResult {
  utcTimestamp: string;
  sun: ZodiacPlacement;
  moon: ZodiacPlacement;
  rising: ZodiacPlacement | null;
  mercury: ZodiacPlacement;
  venus: ZodiacPlacement;
  mars: ZodiacPlacement;
  elementBalance: Record<WesternElement, number>;
  solarGate: SolarGate;
}

export interface NumerologyResult {
  lifePath: number;
  birthdayNumber: number;
  personalYear: number;
  targetYear: number;
  lifePathTheme: BilingualText;
  personalYearTheme: BilingualText;
}

export type RadarAxisKey =
  | "drive"
  | "structure"
  | "expression"
  | "empathy"
  | "exploration";

export interface RadarPoint {
  key: RadarAxisKey;
  label: BilingualText;
  innate: number; // 0-100
  acquired: number; // 0-100
  gap: number; // signed: acquired - innate
}

export interface FullReportChapter {
  id: string;
  title: BilingualText;
  preview: BilingualText;
  highlights: BilingualText[];
  bullets: BilingualText[];
}

export interface SynthesisResult {
  archetype: {
    title: BilingualText;
    subtitle: BilingualText;
  };
  alignmentScore: number; // 0-100
  frictionIndex: number; // 0-100
  radar: RadarPoint[];
  primaryConflict: {
    axis: RadarAxisKey;
    label: BilingualText;
    innate: number;
    acquired: number;
    diagnosis: BilingualText;
  };
  superpower: {
    axis: RadarAxisKey;
    label: BilingualText;
    summary: BilingualText;
  };
  freeTeaser: BilingualText;
  actionPreview: {
    doNext: BilingualText[];
    avoidNow: BilingualText[];
    decisionStyle: BilingualText;
  };
  lockedOutline: {
    title: BilingualText;
    preview: BilingualText;
  }[];
  fullReport: {
    chapters: FullReportChapter[];
    masterPrompt: BilingualText;
  };
  llmEnhanced?: boolean;
  llmNarrative?: BilingualText;
}

export interface FullAnalysisResult {
  meta: {
    generatedAt: string;
    targetYear: number;
    unknownTime: boolean;
    cityLabel: string;
  };
  input: AnalysisInput;
  innate: {
    bazi: BaZiResult;
    astrology: AstrologyResult;
    numerology: NumerologyResult;
  };
  acquired: {
    mbti: MBTIType;
    focusArea: FocusArea;
  };
  synthesis: SynthesisResult;
}
