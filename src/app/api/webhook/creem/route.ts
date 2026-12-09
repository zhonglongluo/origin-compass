import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

/**
 * Production Creem Webhook endpoint.
 * Configure webhook URL in Creem Dashboard: https://yourdomain.com/api/webhook/creem
 */
export async function POST(req: NextRequest) {
  const secret = process.env.CREEM_WEBHOOK_SECRET?.trim();
  const signature = req.headers.get("creem-signature");

  if (!secret) {
    return NextResponse.json(
      { error: "CREEM_WEBHOOK_SECRET is not configured." },
      { status: 500 }
    );
  }

  if (!signature) {
    return NextResponse.json({ error: "Missing creem-signature header." }, { status: 400 });
  }

  const rawBody = await req.text();
  const computed = crypto
    .createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");

  const sigBuf = Buffer.from(signature, "utf8");
  const compBuf = Buffer.from(computed, "utf8");
  if (sigBuf.length !== compBuf.length || !crypto.timingSafeEqual(sigBuf, compBuf)) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
  }

  try {
    const event = JSON.parse(rawBody) as {
      eventType?: string;
      object?: { id?: string; order?: { id?: string; customer?: string } };
    };

    if (event.eventType === "checkout.completed") {
      console.log("[Creem Webhook] checkout.completed:", event.object?.id);
      // Future enhancement: persist order record in Supabase / send confirmation email
    } else if (event.eventType === "refund.created") {
      console.log("[Creem Webhook] refund.created:", event.object?.id);
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("[Creem Webhook] JSON parse error:", err);
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }
}
