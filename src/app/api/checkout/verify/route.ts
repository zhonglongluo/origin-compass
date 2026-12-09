import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

function getCreemBaseUrl(apiKey: string): string {
  if (process.env.CREEM_TEST_MODE === "true" || apiKey.startsWith("creem_test_")) {
    return "https://test-api.creem.io/v1";
  }
  return "https://api.creem.io/v1";
}

function verifyCreemRedirectSignature(
  params: Record<string, string | null>,
  signature: string,
  apiKey: string
): boolean {
  const orderedKeys = [
    "request_id",
    "checkout_id",
    "order_id",
    "customer_id",
    "subscription_id",
    "product_id",
  ];
  const segments: string[] = [];
  for (const key of orderedKeys) {
    const val = params[key];
    if (val) segments.push(`${key}=${val}`);
  }
  segments.push(`salt=${apiKey}`);
  const expected = crypto.createHash("sha256").update(segments.join("|")).digest("hex");

  const sigBuf = Buffer.from(signature, "utf8");
  const expBuf = Buffer.from(expected, "utf8");
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
}

/**
 * Verifies a completed Creem redirect return safely on the server.
 * Checks either Creem's official redirect SHA-256 signature OR queries Creem's Checkouts API.
 */
export async function GET(req: NextRequest) {
  const apiKey = process.env.CREEM_API_KEY?.trim();
  const url = req.nextUrl;
  const checkoutId = url.searchParams.get("checkout_id");
  const orderId = url.searchParams.get("order_id");
  const customerId = url.searchParams.get("customer_id");
  const subscriptionId = url.searchParams.get("subscription_id");
  const productId = url.searchParams.get("product_id");
  const requestId = url.searchParams.get("request_id");
  const signature = url.searchParams.get("signature");

  if (!apiKey) {
    return NextResponse.json({ verified: false, error: "Creem API key not configured." }, { status: 400 });
  }

  if (!checkoutId) {
    return NextResponse.json({ verified: false, error: "Missing checkout_id." }, { status: 400 });
  }

  // 1. Verify redirect signature if provided
  let verified = false;
  if (signature) {
    verified = verifyCreemRedirectSignature(
      {
        request_id: requestId,
        checkout_id: checkoutId,
        order_id: orderId,
        customer_id: customerId,
        subscription_id: subscriptionId,
        product_id: productId,
      },
      signature,
      apiKey
    );
  }

  // 2. Authoritative fallback: verify checkout status directly via Creem API
  if (!verified) {
    try {
      const baseUrl = getCreemBaseUrl(apiKey);
      const res = await fetch(
        `${baseUrl}/checkouts?checkout_id=${encodeURIComponent(checkoutId)}`,
        {
          headers: { "x-api-key": apiKey },
          cache: "no-store",
        }
      );
      if (res.ok) {
        const data = (await res.json()) as { status?: string };
        if (data.status === "completed") {
          verified = true;
        }
      }
    } catch (err) {
      console.error("[/api/checkout/verify] Creem API error:", err);
    }
  }

  if (!verified) {
    return NextResponse.json({ verified: false, error: "Payment not verified." }, { status: 403 });
  }

  const response = NextResponse.json({ verified: true, checkoutId, orderId });
  response.cookies.set("oc_unlocked", "1", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 30, // 30 days
    path: "/",
  });
  return response;
}
