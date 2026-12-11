import { NextResponse } from "next/server";

/**
 * Afdian Webhook health & acknowledgement endpoint.
 * Always returns {"ec":200,"em":""} as required by Afdian developer console.
 */
export async function POST() {
  return NextResponse.json({ ec: 200, em: "" });
}

export async function GET() {
  return NextResponse.json({ ec: 200, em: "" });
}
