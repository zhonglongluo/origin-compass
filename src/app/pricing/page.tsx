import Link from "next/link";

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-16 text-stone-200">
      <Link href="/" className="text-xs text-amber-300 hover:underline">
        ← Back to OriginCompass
      </Link>
      <h1 className="mt-4 text-3xl font-semibold text-stone-50">
        Simple, Transparent Pricing
      </h1>
      <p className="mt-2 text-sm text-stone-400">
        Automated personality analytics & self-discovery software. Instant digital delivery.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="glass-card rounded-2xl p-6">
          <div className="text-xs uppercase tracking-wider text-stone-400">Free Explorer</div>
          <div className="mt-2 text-3xl font-bold text-stone-50">$0</div>
          <ul className="mt-4 space-y-2 text-sm text-stone-300">
            <li>• True Solar Time BaZi Four Pillars & Five Elements</li>
            <li>• NASA-grade Sun, Moon, Rising & Inner Planets</li>
            <li>• Solar I Ching Gate & Numerology Life Path</li>
            <li>• 5-Axis Nature vs. Nurture Radar & Friction Score</li>
          </ul>
        </div>

        <div className="glass-card rounded-2xl border-amber-300/40 p-6">
          <div className="text-xs uppercase tracking-wider text-amber-200">
            Full Blueprint · One-Time
          </div>
          <div className="mt-2 text-3xl font-bold text-stone-50">$12.90</div>
          <ul className="mt-4 space-y-2 text-sm text-stone-300">
            <li>• Complete Nature × Nurture De-Friction Playbook</li>
            <li>• 12-Month Quarterly Timing & Action Calendar</li>
            <li>• Career, Leverage & Environment Alignment Guide</li>
            <li>• Downloadable Bilingual Executive PDF</li>
          </ul>
          <p className="mt-5 text-xs text-stone-400">
            14-day hassle-free digital refund policy. Processed securely via Merchant of Record.
          </p>
        </div>
      </div>
    </div>
  );
}
