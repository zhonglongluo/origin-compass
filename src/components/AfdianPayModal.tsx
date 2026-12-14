"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Check, ExternalLink, RefreshCw, ShieldCheck, X } from "lucide-react";
import { Locale } from "@/lib/engine/types";

interface AfdianPayModalProps {
  locale: Locale;
  onUnlocked: () => void;
  onClose: () => void;
}

function getOrCreateOrderRef(): string {
  if (typeof window !== "undefined") {
    const existing = window.sessionStorage.getItem("oc_afdian_order_ref");
    if (existing && /^OC-\d{4}-\d{4}$/.test(existing)) return existing;
  }
  const now = new Date();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const rand = String(Math.floor(1000 + Math.random() * 9000));
  const ref = `OC-${mm}${dd}-${rand}`;
  if (typeof window !== "undefined") {
    window.sessionStorage.setItem("oc_afdian_order_ref", ref);
  }
  return ref;
}

function buildAfdianCheckoutUrl(orderRef: string): string {
  const planId =
    process.env.NEXT_PUBLIC_AFDIAN_PLAN_ID ||
    "be6d1bfaf48511f192fd525400c8052f";
  const skuId =
    process.env.NEXT_PUBLIC_AFDIAN_SKU_ID ||
    "be6fb87ef48511f18911525400c8052f";

  const params = [
    "product_type=1",
    `plan_id=${encodeURIComponent(planId)}`,
  ];
  if (skuId) {
    params.push(
      `sku=${encodeURIComponent(JSON.stringify([{ sku_id: skuId, count: 1 }]))}`
    );
  }
  params.push(`custom_order_id=${encodeURIComponent(orderRef)}`);
  params.push(`remark=${encodeURIComponent(orderRef)}`);
  return `https://afdian.com/order/create?${params.join("&")}`;
}

export function AfdianPayModal({
  locale,
  onUnlocked,
  onClose,
}: AfdianPayModalProps) {
  const t = (en: string, zh: string) => (locale === "en" ? en : zh);
  const priceLabel = process.env.NEXT_PUBLIC_AFDIAN_PRICE_CNY || "9.9";

  const [orderRef] = useState<string>(() => getOrCreateOrderRef());
  const [polling, setPolling] = useState(false);
  const [checking, setChecking] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [tradeNoInput, setTradeNoInput] = useState("");
  const [claiming, setClaiming] = useState(false);
  const [claimError, setClaimError] = useState<string | null>(null);

  const inFlightRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const checkoutUrl = buildAfdianCheckoutUrl(orderRef);

  const stopPolling = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setPolling(false);
  }, []);

  const checkOrderStatus = useCallback(
    async (userTriggered: boolean) => {
      if (inFlightRef.current) return;
      inFlightRef.current = true;
      if (userTriggered) {
        setChecking(true);
        setStatusMsg(
          t(
            "Checking payment status with Afdian...",
            "正在向爱发电实时查单，请稍候..."
          )
        );
      }
      try {
        const res = await fetch(
          `/api/afdian/status?orderRef=${encodeURIComponent(orderRef)}`,
          { cache: "no-store" }
        );
        const data = (await res.json()) as {
          configured?: boolean;
          paid?: boolean;
          error?: string;
        };

        if (data.paid) {
          stopPolling();
          if (typeof window !== "undefined") {
            window.sessionStorage.removeItem("oc_afdian_order_ref");
          }
          onUnlocked();
          return;
        }

        if (userTriggered) {
          if (data.configured === false) {
            setStatusMsg(
              t(
                "Server Afdian credentials are not set in Vercel yet.",
                "服务端尚未在 Vercel 填入爱发电密钥（AFDIAN_USER_ID / AFDIAN_TOKEN），填好后即自动核验。"
              )
            );
          } else {
            setStatusMsg(
              t(
                "Payment not detected yet. Wait 3 seconds after paying and tap again, or paste your Afdian order number below.",
                "暂未查到该单号的付款记录：刚付完请等 3 秒再点一次，或在下方粘贴爱发电订单号秒解。"
              )
            );
          }
        }
      } catch {
        if (userTriggered) {
          setStatusMsg(
            t(
              "Network hiccup while verifying. Please tap Sync again.",
              "查单网络波动，请稍后再点一次「我已付款 · 立即同步解锁」。"
            )
          );
        }
      } finally {
        inFlightRef.current = false;
        if (userTriggered) setChecking(false);
      }
    },
    [orderRef, onUnlocked, stopPolling, locale]
  );

  const startAutoPoll = useCallback(() => {
    if (timerRef.current) return;
    setPolling(true);
    setStatusMsg(
      t(
        `Waiting for payment (${orderRef}) — return to this tab after paying to unlock automatically.`,
        `已自动绑定本页订单号 ${orderRef}，在爱发电付完切回本页即可 1 秒自动解锁…`
      )
    );
    timerRef.current = setInterval(() => {
      void checkOrderStatus(false);
    }, 4000);
  }, [checkOrderStatus, orderRef, locale]);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible" && polling) {
        void checkOrderStatus(false);
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
      stopPolling();
    };
  }, [polling, checkOrderStatus, stopPolling]);

  async function handleClaimByTradeNo(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = tradeNoInput.trim();
    if (!cleaned) return;
    setClaiming(true);
    setClaimError(null);
    try {
      const res = await fetch("/api/afdian/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ outTradeNo: cleaned }),
      });
      const data = (await res.json()) as { paid?: boolean; error?: string };
      if (data.paid) {
        stopPolling();
        onUnlocked();
        return;
      }
      setClaimError(
        data.error ||
          t("Order not found yet. Double-check the number.", "未查到该订单的已付记录，请核对订单号。")
      );
    } catch {
      setClaimError(t("Network error. Please retry.", "网络波动，请稍后重试。"));
    } finally {
      setClaiming(false);
    }
  }

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="glass-card w-full max-w-md rounded-2xl border-amber-300/35 p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-teal-200">
            <ShieldCheck className="h-4 w-4" />
            {t("Instant WeChat & Alipay Unlock", "微信 / 支付宝全自动秒解锁")}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-stone-400 hover:bg-white/10 hover:text-stone-100"
            aria-label="Close payment modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 flex items-baseline justify-between rounded-xl border border-white/10 bg-black/35 px-4 py-3">
          <div>
            <div className="text-xs text-stone-400">
              {t("One-Time Full Blueprint + PDF", "一次买断 · 永久解锁全套 4 章 + PDF + 提示词")}
            </div>
            <div className="mt-0.5 text-xs text-stone-500">
              {t("Order Ref", "专属自动识别单号")}: <code className="text-amber-200">{orderRef}</code>
            </div>
          </div>
          <div className="text-2xl font-bold text-amber-200">¥{priceLabel}</div>
        </div>

        {/* Primary 1-Click Payment Button */}
        <div className="mt-4 space-y-2.5">
          <a
            href={checkoutUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={startAutoPoll}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-300 via-amber-200 to-teal-200 px-5 py-3.5 text-sm font-semibold text-zinc-950 shadow-lg transition hover:opacity-95"
          >
            {t(
              `Pay ¥${priceLabel} via WeChat / Alipay (Auto-Unlock)`,
              `前往微信 / 支付宝付款 ¥${priceLabel}（付完自动解锁）`
            )}
            <ExternalLink className="h-4 w-4" />
          </a>

          <button
            type="button"
            disabled={checking}
            onClick={() => {
              startAutoPoll();
              void checkOrderStatus(true);
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-medium text-stone-200 transition hover:border-teal-300/50 hover:text-teal-100 disabled:opacity-60"
          >
            {checking ? (
              <RefreshCw className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Check className="h-3.5 w-3.5 text-teal-300" />
            )}
            {t("I've Paid · Sync & Unlock Now", "我已付款 · 立即同步解锁")}
          </button>
        </div>

        {statusMsg && (
          <p className="mt-3 rounded-xl border border-teal-300/25 bg-teal-400/10 px-3.5 py-2.5 text-xs leading-relaxed text-teal-100">
            {statusMsg}
          </p>
        )}

        {/* Fallback: Manual Afdian Order Number Claim */}
        <details className="mt-4 rounded-xl border border-white/10 bg-black/30 p-3 text-xs">
          <summary className="cursor-pointer select-none text-stone-400 hover:text-stone-200">
            {t(
              "Paid on another device? Paste Afdian Order No.",
              "换了设备或未自动弹出？输入爱发电订单号激活"
            )}
          </summary>
          <form onSubmit={handleClaimByTradeNo} className="mt-3 flex gap-2">
            <input
              type="text"
              value={tradeNoInput}
              onChange={(e) => setTradeNoInput(e.target.value)}
              placeholder={t("Paste Afdian out_trade_no", "粘贴爱发电订单号（2026...）")}
              className="min-w-0 flex-1 rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-xs text-stone-100 outline-none focus:border-amber-300/60"
            />
            <button
              type="submit"
              disabled={claiming}
              className="shrink-0 rounded-lg bg-amber-300 px-3 py-2 text-xs font-semibold text-zinc-950 hover:bg-amber-200 disabled:opacity-60"
            >
              {claiming ? "..." : t("Verify", "核验")}
            </button>
          </form>
          {claimError && <p className="mt-2 text-rose-300">{claimError}</p>}
        </details>

        <p className="mt-3 text-center text-[11px] leading-relaxed text-stone-500">
          {t(
            "18+ only. By purchasing, you agree to our Terms of Service (automated self-reflection & entertainment software; non-advisory). Secured via Afdian.",
            "仅限 18 周岁以上使用 · 付款即表示同意服务条款（仅供自我探索与娱乐参考，非专业建议）。由爱发电官方收银台收款。"
          )}
        </p>
      </div>
    </div>
  );
}
