import { calculateAstrology } from "./astrology";
import { calculateBaZi } from "./bazi";
import { calculateNumerology } from "./numerology";
import { synthesizeProfile } from "./synthesis";
import { AnalysisInput, FullAnalysisResult } from "./types";

export * from "./types";
export * from "./cities";

export function runFullAnalysis(input: AnalysisInput): FullAnalysisResult {
  const targetYear = input.targetYear ?? new Date().getFullYear();
  const normalizedInput: AnalysisInput = {
    ...input,
    targetYear,
  };

  const bazi = calculateBaZi(normalizedInput);
  const astrology = calculateAstrology(normalizedInput);
  const numerology = calculateNumerology(normalizedInput);
  const synthesis = synthesizeProfile(normalizedInput, bazi, astrology, numerology);

  return {
    meta: {
      generatedAt: new Date().toISOString(),
      targetYear,
      unknownTime: Boolean(normalizedInput.unknownTime),
      cityLabel: normalizedInput.cityLabel || `${normalizedInput.lat.toFixed(2)}, ${normalizedInput.lng.toFixed(2)}`,
    },
    input: normalizedInput,
    innate: {
      bazi,
      astrology,
      numerology,
    },
    acquired: {
      mbti: normalizedInput.mbti,
      focusArea: normalizedInput.focusArea,
    },
    synthesis,
  };
}
