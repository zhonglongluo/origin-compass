import Link from "next/link";

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-4 px-6 py-16 text-sm leading-relaxed text-stone-300">
      <Link href="/" className="text-xs text-amber-300 hover:underline">
        ← Back to OriginCompass
      </Link>
      <h1 className="text-2xl font-semibold text-stone-50">Privacy Policy</h1>
      <p>
        We collect only the inputs you explicitly submit (birth date, time, city coordinates, and
        selected MBTI type) to compute your personalized analytics report.
      </p>
      <p>
        We never sell personal data to third parties. Payment processing and tax compliance are
        handled directly by our Merchant of Record payment provider; OriginCompass never stores
        your credit card details.
      </p>
    </div>
  );
}
