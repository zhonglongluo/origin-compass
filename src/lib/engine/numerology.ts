import { AnalysisInput, BilingualText, NumerologyResult } from "./types";

const MASTER_NUMBERS = new Set([11, 22, 33]);

function reduceNumber(n: number, keepMaster: boolean): number {
  let val = Math.abs(Math.floor(n));
  while (val > 9) {
    if (keepMaster && MASTER_NUMBERS.has(val)) return val;
    val = String(val)
      .split("")
      .reduce((acc, ch) => acc + Number(ch), 0);
  }
  return val;
}

const LIFE_PATH_THEMES: Record<number, BilingualText> = {
  1: { en: "The Pioneer · Independent Initiator", zh: "1 号开创者 · 独立引领与破冰" },
  2: { en: "The Diplomat · Intuitive Connector", zh: "2 号协调者 · 深度共情与协作" },
  3: { en: "The Communicator · Creative Catalyst", zh: "3 号表达者 · 创意输出与感染力" },
  4: { en: "The Builder · Systems Architect", zh: "4 号建构者 · 稳健秩序与落地" },
  5: { en: "The Explorer · Adaptive Freedom Seeker", zh: "5 号探索者 · 自由迭代与破界" },
  6: { en: "The Steward · Harmony & Responsibility", zh: "6 号守护者 · 审美平衡与担当" },
  7: { en: "The Seeker · Analytical Truth Finder", zh: "7 号求真者 · 深度研究与洞察" },
  8: { en: "The Strategist · Execution & Abundance", zh: "8 号掌局者 · 商业势能与掌控" },
  9: { en: "The Visionary · Synthesis & Impact", zh: "9 号宏观者 · 格局整合与利他" },
  11: { en: "Master 11 · Intuitive Illuminator", zh: "11 号大师数 · 高频直觉与启发" },
  22: { en: "Master 22 · Master Builder of Scale", zh: "22 号大师数 · 宏大愿景落地者" },
  33: { en: "Master 33 · Creative Mentor", zh: "33 号大师数 · 影响力与赋能者" },
};

const PERSONAL_YEAR_THEMES: Record<number, BilingualText> = {
  1: { en: "Year 1 · Planting & Fresh Launches", zh: "流年 1 · 播种开启期（宜启动新局）" },
  2: { en: "Year 2 · Partnerships & Patience", zh: "流年 2 · 协同蓄力期（宜结盟打磨）" },
  3: { en: "Year 3 · Visibility & Expression", zh: "流年 3 · 曝光表达期（宜发声破圈）" },
  4: { en: "Year 4 · Foundation & Discipline", zh: "流年 4 · 夯实基建期（宜建体系落地）" },
  5: { en: "Year 5 · Pivoting & Breakthroughs", zh: "流年 5 · 变动突破期（宜换轨试错）" },
  6: { en: "Year 6 · Commitment & Consolidation", zh: "流年 6 · 责任沉淀期（宜经营核心关系）" },
  7: { en: "Year 7 · Deep Strategy & Recalibration", zh: "流年 7 · 复盘升级期（宜深修内功）" },
  8: { en: "Year 8 · Harvest & Scale", zh: "流年 8 · 变现收获期（宜放大商业结果）" },
  9: { en: "Year 9 · Decluttering & Completion", zh: "流年 9 · 断舍离清盘期（宜收尾腾空间）" },
};

export function calculateNumerology(input: AnalysisInput): NumerologyResult {
  const [yStr, mStr, dStr] = input.birthDate.split("-");
  const year = Number(yStr);
  const month = Number(mStr);
  const day = Number(dStr);
  const targetYear = input.targetYear ?? 2026;

  // Classic method: reduce each component, then sum & reduce preserving Master Numbers
  const yRed = reduceNumber(year, true);
  const mRed = reduceNumber(month, true);
  const dRed = reduceNumber(day, true);
  const lifePath = reduceNumber(yRed + mRed + dRed, true);

  const birthdayNumber = reduceNumber(day, false);
  const personalYear = reduceNumber(
    reduceNumber(month, false) + reduceNumber(day, false) + reduceNumber(targetYear, false),
    false
  );

  return {
    lifePath,
    birthdayNumber,
    personalYear,
    targetYear,
    lifePathTheme: LIFE_PATH_THEMES[lifePath] ?? LIFE_PATH_THEMES[1],
    personalYearTheme: PERSONAL_YEAR_THEMES[personalYear] ?? PERSONAL_YEAR_THEMES[1],
  };
}
