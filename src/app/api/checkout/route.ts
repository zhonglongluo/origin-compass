import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

function getCreemBaseUrl(apiKey: string): string {
  if (process.env.CREEM_TEST_MODE === "true" || apiKey.startsWith("creem_test_")) {
    return "https://test-api.creem.io/v1";
  }
  return "https://api.creem.io/v1";
}

/**
 * Creates a real Creem hosted checkout session (supports both Test Mode & Production).
 * Falls back to local demo unlock only when CREEM_API_KEY / CREEM_PRODUCT_ID are unset.
 */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      email?: string;
      blueprintSummary?: string;
    };

    const apiKey = process.env.CREEM_API_KEY?.trim();
    const productId = process.env.CREEM_PRODUCT_ID?.trim();
    const siteUrl = (
      process.env.NEXT_PUBLIC_SITE_URL ||
      req.nextUrl.origin ||
      "http://localhost:3030"
    ).replace(/\/$/, "");

    if (!apiKey || !productId) {
      return NextResponse.json({
        demoMode: true,
        unlocked: true,
        message:
          "Demo mode active (CREEM_API_KEY not configured). Full report unlocked locally for preview.",
      });
    }

    const requestId = `oc_${Date.now()}_${crypto.randomBytes(4).toString("hex")}`;
    const baseUrl = getCreemBaseUrl(apiKey);

    const creemRes = await fetch(`${baseUrl}/checkouts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
      },
      body: JSON.stringify({
        product_id: productId,
        request_id: requestId,
        success_url: `${siteUrl}/?payment=verify`,
        metadata: {
          blueprintSummary: body.blueprintSummary?.slice(0, 180) || "OriginCompass Full Report",
        },
        ...(body.email ? { customer: { email: body.email } } : {}),
      }),
    });

    if (!creemRes.ok) {
      const text = await creemRes.text();
      return NextResponse.json(
        { error: `Creem checkout error: ${text}` },
        { status: 502 }
      );
    }

    const data = (await creemRes.json()) as { id?: string; checkout_url?: string };
    return NextResponse.json({
      demoMode: false,
      checkoutId: data.id,
      checkoutUrl: data.checkout_url,
    });
  } catch (err) {
    console.error("[/api/checkout] error:", err);
    return NextResponse.json(
      { error: "Unable to initialize checkout." },
      { status: 500 }
    );
  }
}
