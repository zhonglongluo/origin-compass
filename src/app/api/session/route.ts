import { NextRequest, NextResponse } from "next/server";

/**
 * Reports whether the current browser holds the HttpOnly unlock cookie issued
 * after a verified payment. The cookie itself is set only by payment-verifying
 * server routes; this endpoint does not issue or refresh it.
 */
export async function GET(req: NextRequest) {
  const unlocked = req.cookies.get("oc_unlocked")?.value === "1";
  return NextResponse.json({ unlocked }, { headers: { "cache-control": "no-store" } });
}
