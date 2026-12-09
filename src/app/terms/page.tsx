import Link from "next/link";

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-4 px-6 py-16 text-sm leading-relaxed text-stone-300">
      <Link href="/" className="text-xs text-amber-300 hover:underline">
        ← Back to OriginCompass
      </Link>
      <h1 className="text-2xl font-semibold text-stone-50">Terms of Service</h1>
      <p>
        OriginCompass provides automated digital self-discovery reports combining astronomical
        calculations, traditional Eastern calendar frameworks, and personality typology models.
      </p>
      <p>
        <strong>No Professional Advice:</strong> All outputs are algorithmic digital content
        provided strictly for personal reflection, educational exploration, and entertainment
        purposes. They do not constitute medical, psychological, financial, or legal advice.
      </p>
      <p>
        <strong>Digital Goods & Refunds:</strong> Paid blueprint reports are delivered immediately
        in digital format. If you are unsatisfied with your purchase or encounter a technical
        issue, contact support within 14 days for a full refund.
      </p>
    </div>
  );
}
