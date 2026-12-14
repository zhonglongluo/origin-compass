import type { Metadata } from "next";
import { CompassApp } from "@/components/CompassApp";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

const HOME_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: "OriginCompass",
      url: "https://origin-compass-one.vercel.app/",
      applicationCategory: "LifestyleApplication",
      operatingSystem: "Any",
      description:
        "Deterministic Nature vs. Nurture self-discovery platform combining True Solar Time Eastern BaZi, NASA-grade Western Astrology, 64-Gate Solar I Ching, Numerology, and MBTI.",
      offers: [
        { "@type": "Offer", price: "0", priceCurrency: "USD" },
        { "@type": "Offer", price: "12.90", priceCurrency: "USD" },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "How does OriginCompass combine Eastern BaZi, Western Astrology, and MBTI?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "OriginCompass uses deterministic astronomical and lunar calendar algorithms to compute your True Solar Time Four Pillars (BaZi), NASA-grade Sun/Moon/Rising placements, 64-Gate Solar I Ching hexagram, and Numerology Life Path, then maps them onto five standardized axes alongside your acquired MBTI persona to quantify Alignment Score and Hidden Friction Index.",
          },
        },
        {
          "@type": "Question",
          name: "Does OriginCompass store my birth date or personal data?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "No. OriginCompass uses a zero-database, transient calculation architecture. Your birth inputs are processed in memory solely to generate your blueprint and are never stored in a backend database.",
          },
        },
        {
          "@type": "Question",
          name: "What if I do not know my exact birth time or MBTI type?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "You can check 'Unknown' for birth time to compute a 3-pillar BaZi and Sun/Moon chart, and use our built-in 30-second 8-question Quick MBTI Finder to estimate your 4-letter type.",
          },
        },
      ],
    },
  ],
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(HOME_JSON_LD) }}
      />
      <CompassApp />
      {/* Static SSR SEO Methodology & FAQ Section for Search Engine Indexing */}
      <section className="no-print mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="glass-card rounded-2xl p-6 sm:p-8">
          <h2 className="text-lg font-semibold text-stone-100">
            How the OriginCompass Nature × Nurture Framework Works
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-6 text-xs leading-relaxed text-stone-400 md:grid-cols-3">
            <div>
              <h3 className="font-semibold text-amber-200">
                1. Deterministic Eastern BaZi &amp; I Ching
              </h3>
              <p className="mt-1.5">
                Unlike generic AI chatbots that hallucinate lunar dates, OriginCompass adjusts your
                birth clock to astronomical True Solar Time using city longitude and the Equation of
                Time, computing your Four Pillars, Day Master strength, weighted Five Elements,
                Bagua Ming Gua directions, and Rave Mandala 64-Gate Solar I Ching hexagram.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-teal-200">
                2. NASA-Grade Western Ephemeris &amp; Numerology
              </h3>
              <p className="mt-1.5">
                Using precision ephemeris calculations, we compute exact ecliptic longitudes for
                your Sun, Moon, Ascendant (Rising), Mercury, Venus, and Mars alongside your Life
                Path number (preserving Master Numbers 11, 22, and 33) and Personal Year timing
                cycle.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-stone-200">
                3. Quantified Nature vs. Nurture Radar
              </h3>
              <p className="mt-1.5">
                Both your innate blueprint and acquired MBTI operating habits are projected onto
                five axes—Drive, Structure, Expression, Empathy, and Exploration—pinpointing whether
                burnout stems from suppressing natural strengths or overclocking on willpower.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
