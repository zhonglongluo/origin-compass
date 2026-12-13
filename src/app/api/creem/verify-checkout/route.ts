import { NextRequest, NextResponse } from "next/server";

const VAULTSHEET_PRODUCT_IDS = new Set([
  "prod_11wa2wpyLVx159ZvNtTjZx",
  "prod_2PAs8eupsvqDKgFG0ZeZW9",
]);

const ALLOWED_ORIGINS = new Set([
  "https://getvaultsheet.com",
  "http://localhost:5173",
]);

function getCorsHeaders(req: NextRequest): Record<string, string> {
  const origin = req.headers.get("origin");
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    return {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      Vary: "Origin",
    };
  }
  return { Vary: "Origin" };
}

function getCreemBaseUrl(apiKey: string): string {
  if (process.env.CREEM_TEST_MODE === "true" || apiKey.startsWith("creem_test_")) {
    return "https://test-api.creem.io/v1";
  }
  return "https://api.creem.io/v1";
}

function readProductId(data: Record<string, unknown>): string | null {
  const product = data.product as Record<string, unknown> | undefined;
  const productId = data.product_id || product?.id;
  return typeof productId === "string" && productId ? productId : null;
}

export async function OPTIONS(req: NextRequest) {
  return new Response(null, {
    status: 204,
    headers: getCorsHeaders(req),
  });
}

/**
 * Server-side Creem checkout verification used by VaultSheet's static success page.
 * The Creem API key stays on this server; only paid VaultSheet checkouts are accepted.
 */
export async function GET(req: NextRequest) {
  const cors = getCorsHeaders(req);
  const apiKey = process.env.CREEM_API_KEY?.trim();
  const checkoutRef = req.nextUrl.searchParams.get("checkout_id");

  if (!apiKey) {
    return NextResponse.json(
      { paid: false, error: "Payment verification service is not configured." },
      { status: 503, headers: cors }
    );
  }

  if (!checkoutRef) {
    return NextResponse.json(
      { paid: false, error: "Missing checkout_id." },
      { status: 400, headers: cors }
    );
  }

  const baseUrl = getCreemBaseUrl(apiKey);
  let checkout: Record<string, unknown> | null = null;

  try {
    const res = await fetch(`${baseUrl}/checkouts?checkout_id=${encodeURIComponent(checkoutRef)}`, {
      headers: { "x-api-key": apiKey },
      cache: "no-store",
    });

    if (res.ok) {
      const data = (await res.json()) as Record<string, unknown>;
      checkout = (data.object === "list" && Array.isArray(data.data) ? data.data[0] : data) as Record<string, unknown>;
    } else {
      const fallback = await fetch(`${baseUrl}/checkouts/${encodeURIComponent(checkoutRef)}`, {
        headers: { "x-api-key": apiKey },
        cache: "no-store",
      });
      if (fallback.ok) {
        checkout = (await fallback.json()) as Record<string, unknown>;
      }
    }
  } catch (err) {
    console.error("[/api/creem/verify-checkout] Creem API error:", err);
    return NextResponse.json(
      { paid: false, error: "Unable to verify checkout status." },
      { status: 502, headers: cors }
    );
  }

  const status = typeof checkout?.status === "string" ? checkout.status : "";
  const productId = checkout ? readProductId(checkout) : null;

  if (status !== "completed" || !productId || !VAULTSHEET_PRODUCT_IDS.has(productId)) {
    return NextResponse.json(
      { paid: false, error: "Payment not verified." },
      { status: 403, headers: cors }
    );
  }

  const plan = productId === "prod_2PAs8eupsvqDKgFG0ZeZW9" ? "monthly" : "tax_pass";
  const orderId = typeof checkout?.order_id === "string" ? checkout.order_id : checkoutRef;

  return NextResponse.json(
    { paid: true, plan, productId, orderId },
    { headers: cors }
  );
}
