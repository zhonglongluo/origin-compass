import { BilingualText, FullAnalysisResult } from "./engine/types";

/**
 * Optional LLM Narrative Enhancer (OpenAI-compatible: DeepSeek / OpenAI / OpenRouter / Gemini).
 * Strictly fed ONLY verified deterministic calculation JSON so the LLM never hallucinates BaZi/Astrology math.
 */
export async function generateLLMNarrative(
  analysis: FullAnalysisResult
): Promise<BilingualText | null> {
  const apiKey = process.env.LLM_API_KEY;
  if (!apiKey) return null;

  const baseUrl = (process.env.LLM_BASE_URL || "https://api.deepseek.com/v1").replace(/\/$/, "");
  const model = process.env.LLM_MODEL || "deepseek-chat";

  const systemPrompt = `You are OriginCompass, an insightful modern self-discovery analyst bridging Eastern philosophy (BaZi, Five Elements, I Ching) and Western frameworks (Astrology, Numerology, MBTI).
Rules:
1. NEVER recalculate or contradict the verified chart JSON provided.
2. Frame everything as empowering self-reflection, psychological insight, and practical modern decision strategy (NEVER fatalistic fortune-telling or supernatural claims).
3. Focus specifically on the tension between INNATE wiring vs. ACQUIRED MBTI habits, and give concrete next moves for the user's stated focus area.
4. Return STRICT valid JSON: {"en": "140-180 word crisp insight in English", "zh": "160-220字犀利、温暖且有行动感的中文洞察"}.`;

  const compactPayload = {
    focusArea: analysis.acquired.focusArea,
    mbti: analysis.acquired.mbti,
    bazi: {
      pillars: analysis.innate.bazi.pillars,
      dayMaster: analysis.innate.bazi.dayMaster,
      elements: analysis.innate.bazi.elements,
      favorableElements: analysis.innate.bazi.favorableElements,
      annualPillar: analysis.innate.bazi.annualPillar.ganZhi,
    },
    astrology: {
      sun: analysis.innate.astrology.sun.sign,
      moon: analysis.innate.astrology.moon.sign,
      rising: analysis.innate.astrology.rising?.sign ?? "Unknown",
      solarGate: analysis.innate.astrology.solarGate,
    },
    numerology: {
      lifePath: analysis.innate.numerology.lifePath,
      personalYear: analysis.innate.numerology.personalYear,
    },
    alignmentScore: analysis.synthesis.alignmentScore,
    frictionIndex: analysis.synthesis.frictionIndex,
    primaryConflict: analysis.synthesis.primaryConflict.label.en,
  };

  try {
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.7,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: JSON.stringify(compactPayload) },
        ],
      }),
      signal: AbortSignal.timeout(15_000),
    });

    if (!res.ok) return null;
    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const raw = data.choices?.[0]?.message?.content;
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<BilingualText>;
    if (typeof parsed.en === "string" && typeof parsed.zh === "string") {
      return { en: parsed.en, zh: parsed.zh };
    }
    return null;
  } catch {
    return null;
  }
}
