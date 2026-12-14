import Link from "next/link";

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-6 py-14 text-sm leading-relaxed text-stone-300">
      <Link href="/" className="text-xs text-amber-300 hover:underline">
        ← Back to OriginCompass / 返回本元罗盘
      </Link>

      <header className="border-b border-white/10 pb-4">
        <h1 className="text-2xl font-semibold text-stone-50">
          Terms of Service & Legal Disclaimer / 服务条款与免责声明
        </h1>
        <p className="mt-1 text-xs text-stone-500">
          Last Updated: December 2026 · Applies to OriginCompass (origin-compass-one.vercel.app)
        </p>
      </header>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-amber-200">
          1. Nature of Service — Entertainment & Self-Reflection Only / 服务性质说明
        </h2>
        <p>
          OriginCompass (&ldquo;the Service&rdquo;) is an independent, automated software tool that
          combines astronomical ephemeris calculations, traditional Eastern calendar frameworks
          (BaZi, Five Elements, Bagua, I Ching), numerology, and general personality typology into
          visual self-reflection reports.
        </p>
        <p className="text-stone-400">
          本元罗盘（OriginCompass）是一款独立开发的自动化个人自我探索与传统文化算法展示工具。站内所有报告、雷达图、合盘与卦象内容均由程序基于公开历法、天文星历与性格模型自动生成，
          <strong className="text-stone-200">
            仅供自我反思、传统文化兴趣探索与休闲娱乐参考，不构成任何形式的命运断言或结果保证。
          </strong>
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-amber-200">
          2. No Professional Advice / 非专业建议声明
        </h2>
        <p>
          Nothing on this website or in any downloadable PDF report constitutes medical, mental
          health, psychological, financial, investment, career, relationship, or legal advice. You
          are solely responsible for all real-world decisions you make. If you are experiencing
          severe distress, burnout, or medical/mental health concerns, please consult a licensed
          professional.
        </p>
        <p className="text-stone-400">
          本网站及导出的 PDF 说明书中的所有文字与图表均不构成医疗、心理诊疗、财务投资、法律或职业决策建议。用户应结合客观现实独立做出判断并自行承担相应决策责任。
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-amber-200">
          3. Eligibility (18+ Only) / 年龄限制
        </h2>
        <p>
          By accessing or purchasing from OriginCompass, you confirm that you are at least 18 years
          of age (or the age of majority in your jurisdiction).
        </p>
        <p className="text-stone-400">
          使用或购买本服务即表示您已年满 18 周岁且具备完全民事行为能力。
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-amber-200">
          4. Trademark & Non-Affiliation Notice / 商标与独立声明
        </h2>
        <p>
          OriginCompass is an independent project and is not affiliated with, endorsed by, or
          sponsored by The Myers-Briggs Company (owner of the MBTI® trademark), Jovian Archive, or
          any third-party organization. References to 4-letter personality typologies and our
          8-question quick finder are informal self-reflection frameworks, not an official MBTI®
          assessment.
        </p>
        <p className="text-stone-400">
          本项目为独立开发者作品，与 The Myers-Briggs Company（MBTI® 商标持有人）或任何第三方商业机构无隶属或背书关系；站内 8 题极速快测仅为趣味性格参考，非官方认证测评。
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-amber-200">
          5. Digital Goods, Payments & Refund Policy / 支付主体与退款规则
        </h2>
        <p>
          International card and Apple Pay transactions are processed by our third-party Merchant of
          Record (<strong>Creem</strong>), which handles payment processing, invoicing, and global
          sales tax/VAT compliance. CNY WeChat Pay and Alipay transactions are processed via{" "}
          <strong>Afdian (爱发电)</strong>. Paid digital blueprints are delivered immediately upon
          verified payment. If you experience a technical error or are unsatisfied with your
          purchase, you may request a refund within <strong>14 days</strong> via the official order
          receipt link provided by Creem or via Afdian order support.
        </p>
        <p className="text-stone-400">
          海外美元支付由第三方代收转售商（Creem）负责收款与税务合规，人民币微信/支付宝支付由爱发电（Afdian）平台代收。付费数字报告支付核验后即刻解锁交付；如遇技术故障或不满意，可在付款后 14 天内通过 Creem 订单回执或爱发电订单售后通道申请退款。
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-semibold text-amber-200">
          6. Disclaimer of Warranties & Limitation of Liability / 责任限制
        </h2>
        <p>
          THE SERVICE IS PROVIDED &ldquo;AS IS&rdquo; AND &ldquo;AS AVAILABLE&rdquo; WITHOUT
          WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED. TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE
          LAW, THE INDEPENDENT OPERATOR OF ORIGINCOMPASS SHALL NOT BE LIABLE FOR ANY INDIRECT,
          INCIDENTAL, CONSEQUENTIAL, OR PERSONAL DECISION DAMAGES ARISING FROM USE OF THE SERVICE.
          IN ALL CASES, OUR TOTAL AGGREGATE LIABILITY SHALL NOT EXCEED THE EXACT AMOUNT YOU PAID FOR
          THE APPLICABLE DIGITAL REPORT.
        </p>
        <p className="text-stone-400">
          本服务按“现状”提供，不作任何明示或默示担保。在适用法律允许的最大范围内，本产品运营者不对用户基于报告内容作出的任何个人、情感、职业或财务决定所产生的间接损失承担责任；在任何情况下，运营者承担的累计赔偿责任上限不超过用户就该单次数字报告实际支付的费用金额。
        </p>
      </section>
    </div>
  );
}
