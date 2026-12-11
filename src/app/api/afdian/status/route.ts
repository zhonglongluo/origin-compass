import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

interface AfdianOrder {
  out_trade_no?: string;
  custom_order_id?: string;
  plan_id?: string;
  total_amount?: string | number;
  show_amount?: string | number;
  remark?: string;
  status?: number;
}

async function queryAfdianOrders(
  userId: string,
  token: string,
  paramsObj: Record<string, unknown>
): Promise<AfdianOrder[]> {
  const ts = Math.floor(Date.now() / 1000);
  const paramsStr = JSON.stringify(paramsObj);
  const raw = `${token}params${paramsStr}ts${ts}user_id${userId}`;
  const sign = crypto.createHash("md5").update(raw, "utf8").digest("hex");

  const res = await fetch("https://afdian.com/api/open/query-order", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "User-Agent": "OriginCompass/1.0",
    },
    body: JSON.stringify({
      user_id: userId,
      params: paramsStr,
      ts,
      sign,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });

  if (!res.ok) {
    throw new Error(`Afdian HTTP ${res.status}`);
  }
  const data = (await res.json()) as {
    ec?: number;
    em?: string;
    data?: { list?: AfdianOrder[] };
  };
  if (data.ec !== 200) {
    throw new Error(`Afdian error ec=${data.ec} em=${data.em}`);
  }
  return data.data?.list ?? [];
}

function isOrderAmountValid(order: AfdianOrder, minAmount: number): boolean {
  const amount = Number(order.total_amount ?? order.show_amount ?? 0);
  // Afdian status === 2 means paid/completed
  const statusOk = order.status === undefined || Number(order.status) === 2;
  return statusOk && Number.isFinite(amount) && amount >= minAmount;
}

/**
 * Stateless, zero-database Afdian (爱发电) payment verifier for Vercel Serverless.
 * Supports:
 *   GET  /api/afdian/status?orderRef=OC-1211-4821
 *   POST /api/afdian/status  { outTradeNo: "20261211..." }
 */
export async function GET(req: NextRequest) {
  const userId = process.env.AFDIAN_USER_ID?.trim();
  const token = process.env.AFDIAN_TOKEN?.trim();
  const planId = process.env.NEXT_PUBLIC_AFDIAN_PLAN_ID?.trim() || "";
  const minAmount = Number(process.env.AFDIAN_MIN_AMOUNT || "9.9");
  const orderRef = req.nextUrl.searchParams.get("orderRef")?.trim() || "";

  if (!userId || !token) {
    return NextResponse.json(
      {
        configured: false,
        paid: false,
        error: "AFDIAN_USER_ID / AFDIAN_TOKEN not configured on server yet.",
      },
      { status: 503 }
    );
  }

  if (!/^OC-\d{4}-\d{4}$/i.test(orderRef)) {
    return NextResponse.json(
      { configured: true, paid: false, error: "Invalid orderRef format." },
      { status: 400 }
    );
  }

  try {
    const orders = await queryAfdianOrders(userId, token, { page: 1, per_page: 50 });
    const targetUpper = orderRef.toUpperCase();

    const matched = orders.find((o) => {
      if (!isOrderAmountValid(o, minAmount)) return false;
      if (planId && o.plan_id && o.plan_id !== planId) return false;
      const customId = String(o.custom_order_id || "").toUpperCase();
      const remark = String(o.remark || "").toUpperCase();
      return customId === targetUpper || remark.includes(targetUpper);
    });

    if (!matched) {
      return NextResponse.json({ configured: true, paid: false });
    }

    const res = NextResponse.json({
      configured: true,
      paid: true,
      outTradeNo: matched.out_trade_no,
    });
    res.cookies.set("oc_unlocked", "1", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 30,
      path: "/",
    });
    return res;
  } catch (err) {
    console.error("[/api/afdian/status GET] error:", err);
    return NextResponse.json(
      { configured: true, paid: false, error: "Temporary Afdian query error." },
      { status: 502 }
    );
  }
}

export async function POST(req: NextRequest) {
  const userId = process.env.AFDIAN_USER_ID?.trim();
  const token = process.env.AFDIAN_TOKEN?.trim();
  const planId = process.env.NEXT_PUBLIC_AFDIAN_PLAN_ID?.trim() || "";
  const minAmount = Number(process.env.AFDIAN_MIN_AMOUNT || "9.9");

  if (!userId || !token) {
    return NextResponse.json(
      {
        configured: false,
        paid: false,
        error: "AFDIAN_USER_ID / AFDIAN_TOKEN not configured on server yet.",
      },
      { status: 503 }
    );
  }

  try {
    const body = (await req.json()) as { outTradeNo?: string };
    const outTradeNo = String(body.outTradeNo || "").trim();
    if (!/^[0-9A-Za-z_-]{10,48}$/.test(outTradeNo)) {
      return NextResponse.json(
        { paid: false, error: "订单号格式不正确，请输入完整爱发电订单号。" },
        { status: 400 }
      );
    }

    const orders = await queryAfdianOrders(userId, token, {
      page: 1,
      per_page: 20,
      out_trade_no: outTradeNo,
    });

    const matched = orders.find((o) => {
      if (String(o.out_trade_no || "") !== outTradeNo) return false;
      if (!isOrderAmountValid(o, minAmount)) return false;
      if (planId && o.plan_id && o.plan_id !== planId) return false;
      return true;
    });

    if (!matched) {
      return NextResponse.json({
        paid: false,
        error: "未查到该爱发电订单的已付记录，请确认订单号或稍等 3 秒重试。",
      });
    }

    const res = NextResponse.json({
      paid: true,
      outTradeNo: matched.out_trade_no,
    });
    res.cookies.set("oc_unlocked", "1", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 30,
      path: "/",
    });
    return res;
  } catch (err) {
    console.error("[/api/afdian/status POST] error:", err);
    return NextResponse.json(
      { paid: false, error: "核验接口暂时波动，请稍后再试。" },
      { status: 502 }
    );
  }
}
