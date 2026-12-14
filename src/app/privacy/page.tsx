import Link from "next/link";

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-6 py-14 text-sm leading-relaxed text-stone-300">
      <Link href="/" className="text-xs text-amber-300 hover:underline">
        ← Back to OriginCompass / 返回本元罗盘
      </Link>

      <header className="border-b border-white/10 pb-4">
        <h1 className="text-2xl font-semibold text-stone-50">
          Privacy Policy / 隐私政策
        </h1>
        <p className="mt-1 text-xs text-stone-500">
          Last Updated: December 2026 · Zero-Database Local-First Privacy Architecture
        </p>
      </header>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-amber-200">
          1. Zero-Database Transient Processing / 无数据库瞬时计算
        </h2>
        <p>
          OriginCompass does <strong>not</strong> operate a user-profile database. Inputs you submit
          (birth date, birth time, birth city coordinates, gender polarity, and selected personality
          type) are processed transiently in server memory solely to compute your chart and are
          never stored permanently on our servers, never used to train AI models, and never sold or
          shared with advertisers.
        </p>
        <p className="text-stone-400">
          本元罗盘采用无数据库架构：您输入的出生日期、时间、城市经纬度与性格选项仅在内存中瞬时完成算法排盘，不会永久存储于我们的服务器，也不会用于训练任何 AI 模型或出售给第三方。
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-amber-200">
          2. Local Browser Storage & Cookies / 本地存储与 Cookie
        </h2>
        <p>
          We use your browser&apos;s local storage temporarily to preserve your chart across a
          payment redirect, and a strictly necessary HttpOnly cookie (<code>oc_unlocked</code>) to
          remember your verified paid unlock status on your device. You may clear your browser
          storage and cookies at any time to remove all local data immediately.
        </p>
        <p className="text-stone-400">
          我们仅在您的浏览器本地临时缓存排盘结果以防支付跳转丢失，并使用必要的安全 Cookie 记录已验证的解锁状态。您可随时清除浏览器缓存与 Cookie 以彻底删除本地数据。
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-amber-200">
          3. Third-Party Payment & Privacy-Friendly Analytics / 第三方支付与统计
        </h2>
        <p>
          Payments are handled directly by <strong>Creem</strong> (international cards / Apple Pay)
          or <strong>Afdian</strong> (WeChat Pay / Alipay). OriginCompass never sees or stores your
          credit card number or bank credentials. We use privacy-friendly, cookie-less{" "}
          <strong>Vercel Analytics</strong> to measure aggregate page views and feature usage.
        </p>
        <p className="text-stone-400">
          所有支付均跳转至 Creem 或爱发电官方收银台完成，本站绝不接触或存储您的银行卡与支付密码。本站使用无个人追踪 Cookie 的 Vercel Analytics 统计聚合访问量。
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-amber-200">
          4. Your Rights (GDPR / CCPA / PIPL) / 用户数据权利
        </h2>
        <p>
          Because we do not retain your personal birth inputs on any backend database, clearing your
          browser cookies/storage immediately erases your local session. For billing or receipt data
          held by our payment providers, you may exercise access or deletion rights directly through
          Creem or Afdian support.
        </p>
      </section>
    </div>
  );
}
