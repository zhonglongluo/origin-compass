import { NextRequest, NextResponse } from "next/server";
import {
  CompatibilityInput,
  runCompatibilityAnalysis,
} from "@/lib/engine/compatibility";
import { MBTI_TYPES } from "@/lib/engine/cities";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Partial<CompatibilityInput>;

    if (!body.personA?.birthDate || !body.personB?.birthDate) {
      return NextResponse.json(
        { error: "Both birth dates are required." },
        { status: 400 }
      );
    }

    if (
      !MBTI_TYPES.includes(body.personA.mbti) ||
      !MBTI_TYPES.includes(body.personB.mbti)
    ) {
      return NextResponse.json({ error: "Invalid MBTI type." }, { status: 400 });
    }

    const result = runCompatibilityAnalysis({
      personA: { ...body.personA, targetYear: 2026 },
      personB: { ...body.personB, targetYear: 2026 },
      relationType:
        body.relationType === "cofounder" || body.relationType === "friendship"
          ? body.relationType
          : "romantic",
      nameA: body.nameA,
      nameB: body.nameB,
    });

    return NextResponse.json(result);
  } catch (err) {
    console.error("[/api/compatibility] error:", err);
    return NextResponse.json(
      { error: "Failed to run compatibility analysis." },
      { status: 500 }
    );
  }
}
