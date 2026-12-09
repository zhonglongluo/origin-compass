import { NextRequest, NextResponse } from "next/server";
import { AnalysisInput, MBTI_TYPES, runFullAnalysis } from "@/lib/engine";

/**
 * 100% Zero-API deterministic analysis endpoint.
 * Zero LLM API costs, <20ms response time, zero hallucinations.
 */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Partial<AnalysisInput>;

    if (!body.birthDate || !/^\d{4}-\d{2}-\d{2}$/.test(body.birthDate)) {
      return NextResponse.json(
        { error: "Invalid birthDate format. Expected YYYY-MM-DD." },
        { status: 400 }
      );
    }

    if (!body.mbti || !MBTI_TYPES.includes(body.mbti)) {
      return NextResponse.json({ error: "Invalid MBTI type." }, { status: 400 });
    }

    const input: AnalysisInput = {
      birthDate: body.birthDate,
      birthTime: body.birthTime || "12:00",
      unknownTime: Boolean(body.unknownTime),
      lat: typeof body.lat === "number" ? body.lat : 31.2304,
      lng: typeof body.lng === "number" ? body.lng : 121.4737,
      utcOffset: typeof body.utcOffset === "number" ? body.utcOffset : 8,
      cityLabel: body.cityLabel || "Shanghai, China",
      gender: body.gender === "female" || body.gender === "other" ? body.gender : "male",
      mbti: body.mbti,
      focusArea:
        body.focusArea === "love" ||
        body.focusArea === "wealth" ||
        body.focusArea === "burnout"
          ? body.focusArea
          : "career",
      targetYear: typeof body.targetYear === "number" ? body.targetYear : 2026,
    };

    const result = runFullAnalysis(input);
    return NextResponse.json(result);
  } catch (err) {
    console.error("[/api/analyze] error:", err);
    return NextResponse.json(
      { error: "Failed to run blueprint analysis." },
      { status: 500 }
    );
  }
}
