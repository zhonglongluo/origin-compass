import { runFullAnalysis } from "../src/lib/engine";

const sample = runFullAnalysis({
  birthDate: "1996-08-15",
  birthTime: "14:30",
  unknownTime: false,
  lat: 31.2304,
  lng: 121.4737,
  utcOffset: 8,
  cityLabel: "Shanghai, China",
  gender: "male",
  mbti: "ISTJ",
  focusArea: "career",
  targetYear: 2026,
});

console.log("=== OriginCompass Engine Verification ===");
console.log("True Solar Time:", sample.innate.bazi.trueSolarTime, `(offset ${sample.innate.bazi.solarOffsetMinutes} min)`);
console.log(
  "BaZi Pillars:",
  sample.innate.bazi.pillars.year.ganZhi,
  sample.innate.bazi.pillars.month.ganZhi,
  sample.innate.bazi.pillars.day.ganZhi,
  sample.innate.bazi.pillars.hour?.ganZhi
);
console.log("Day Master:", sample.innate.bazi.dayMaster.label.en, "| Strength:", sample.innate.bazi.dayMaster.strength);
console.log("Five Elements %:", sample.innate.bazi.elements);
console.log("Ming Gua:", sample.innate.bazi.mingGua.number, sample.innate.bazi.mingGua.trigram.zh);
console.log(
  "Astrology Big Three:",
  `Sun ${sample.innate.astrology.sun.sign} ${sample.innate.astrology.sun.degree}°`,
  `| Moon ${sample.innate.astrology.moon.sign} ${sample.innate.astrology.moon.degree}°`,
  `| Rising ${sample.innate.astrology.rising?.sign} ${sample.innate.astrology.rising?.degree}°`
);
console.log("Solar Gate:", `#${sample.innate.astrology.solarGate.gate}`, sample.innate.astrology.solarGate.hexagramZh, sample.innate.astrology.solarGate.keyword.en);
console.log("Numerology:", `Life Path ${sample.innate.numerology.lifePath} | Personal Year ${sample.innate.numerology.personalYear}`);
console.log("Archetype:", sample.synthesis.archetype.title.en, "/", sample.synthesis.archetype.title.zh);
console.log("Alignment Score:", `${sample.synthesis.alignmentScore}% | Friction Index: ${sample.synthesis.frictionIndex}%`);
console.log("Primary Conflict:", sample.synthesis.primaryConflict.label.en, `(innate ${sample.synthesis.primaryConflict.innate} vs acquired ${sample.synthesis.primaryConflict.acquired})`);
