import { BilingualText, FiveElement } from "./types";

/**
 * Deterministic Plum Blossom I Ching (梅花易数) Decision Oracle Engine.
 * Uses Xiantian Bagua numbers (1=乾, 2=兑, 3=离, 4=震, 5=巽, 6=坎, 7=艮, 8=坤)
 * and King Wen 64-Hexagram lookup matrix + Ti/Yong Five-Element momentum verdict.
 */

export interface TrigramInfo {
  num: number; // 1..8 Xiantian
  nameZh: string;
  nameEn: string;
  symbol: string;
  element: FiveElement;
  lines: [number, number, number]; // bottom to top: 1 = Yang (solid), 0 = Yin (broken)
}

const TRIGRAMS: Record<number, TrigramInfo> = {
  1: { num: 1, nameZh: "乾 (天)", nameEn: "Qian (Heaven)", symbol: "☰", element: "Metal", lines: [1, 1, 1] },
  2: { num: 2, nameZh: "兑 (泽)", nameEn: "Dui (Lake)", symbol: "☱", element: "Metal", lines: [1, 1, 0] },
  3: { num: 3, nameZh: "离 (火)", nameEn: "Li (Fire)", symbol: "☲", element: "Fire", lines: [1, 0, 1] },
  4: { num: 4, nameZh: "震 (雷)", nameEn: "Zhen (Thunder)", symbol: "☳", element: "Wood", lines: [1, 0, 0] },
  5: { num: 5, nameZh: "巽 (风)", nameEn: "Xun (Wind)", symbol: "☴", element: "Wood", lines: [0, 1, 1] },
  6: { num: 6, nameZh: "坎 (水)", nameEn: "Kan (Water)", symbol: "☵", element: "Water", lines: [0, 1, 0] },
  7: { num: 7, nameZh: "艮 (山)", nameEn: "Gen (Mountain)", symbol: "☶", element: "Earth", lines: [0, 0, 1] },
  8: { num: 8, nameZh: "坤 (地)", nameEn: "Kun (Earth)", symbol: "☷", element: "Earth", lines: [0, 0, 0] },
};

// Matrix [upperTrigram 1..8][lowerTrigram 1..8] -> King Wen Hexagram number (1..64)
const KING_WEN_MATRIX: Record<number, Record<number, number>> = {
  1: { 1: 1, 2: 10, 3: 13, 4: 25, 5: 44, 6: 6, 7: 33, 8: 12 },
  2: { 1: 43, 2: 58, 3: 49, 4: 17, 5: 28, 6: 47, 7: 31, 8: 45 },
  3: { 1: 14, 2: 38, 3: 30, 4: 21, 5: 50, 6: 64, 7: 56, 8: 35 },
  4: { 1: 34, 2: 54, 3: 55, 4: 51, 5: 32, 6: 40, 7: 62, 8: 16 },
  5: { 1: 9, 2: 61, 3: 37, 4: 42, 5: 57, 6: 59, 7: 53, 8: 20 },
  6: { 1: 5, 2: 60, 3: 63, 4: 3, 5: 48, 6: 29, 7: 39, 8: 8 },
  7: { 1: 26, 2: 41, 3: 22, 4: 27, 5: 18, 6: 4, 7: 52, 8: 23 },
  8: { 1: 11, 2: 19, 3: 36, 4: 24, 5: 46, 6: 7, 7: 15, 8: 2 },
};

const HEXAGRAM_NAMES: Record<number, { zh: string; en: string; theme: BilingualText }> = {
  1: { zh: "乾为天", en: "The Creative", theme: { en: "Bold leadership & full initiative", zh: "刚健主动，宜果断领跑" } },
  2: { zh: "坤为地", en: "The Receptive", theme: { en: "Support, patience & steady execution", zh: "厚德承载，宜顺势借力" } },
  3: { zh: "水雷屯", en: "Difficulty at the Beginning", theme: { en: "Early friction—organize before scaling", zh: "万事开头难，宜先理清秩序再发力" } },
  4: { zh: "山水蒙", en: "Youthful Folly", theme: { en: "Gather missing facts before committing", zh: "信息未全，宜先调研求教再拍板" } },
  5: { zh: "水天需", en: "Waiting", theme: { en: "Right direction, wait for the right timing", zh: "方向正确但火候未到，宜蓄力待机" } },
  6: { zh: "天水讼", en: "Conflict", theme: { en: "Avoid zero-sum battles; settle boundaries cleanly", zh: "易生口舌博弈，宜以契约和妥协止损" } },
  7: { zh: "地水师", en: "The Army", theme: { en: "Disciplined focus with one clear commander", zh: "宜收拢战线、严明纪律、集中突破" } },
  8: { zh: "水地比", en: "Holding Together", theme: { en: "Win through alliances and high-trust partners", zh: "亲密结盟，借助靠谱搭档事半功倍" } },
  9: { zh: "风天小畜", en: "Small Taming", theme: { en: "Accumulate small wins rather than forcing a giant leap", zh: "积微成著，宜小步迭代切忌急躁" } },
  10: { zh: "天泽履", en: "Treading", theme: { en: "High-stakes path—move with calm precision and respect", zh: "如履薄冰但可通关，宜克制专业、守规推进" } },
  11: { zh: "地天泰", en: "Peace", theme: { en: "Rare flow window—communication and timing align", zh: "天地交泰，上下通畅，极佳推进窗口" } },
  12: { zh: "天地否", en: "Standstill", theme: { en: "External blockage—preserve energy and build internally", zh: "外部滞塞，宜守内功、避开无效内卷" } },
  13: { zh: "天火同人", en: "Fellowship", theme: { en: "Open collaboration and shared vision unlock scale", zh: "同频共创，打开圈层找志同道合者" } },
  14: { zh: "火天大有", en: "Great Possession", theme: { en: "Abundant leverage—execute generously and visibly", zh: "资源与势能丰沛，宜大气出击放大成果" } },
  15: { zh: "地山谦", en: "Modesty", theme: { en: "Stay low-ego, let real results speak loudest", zh: "低调务实，不争虚名反而赢得全局" } },
  16: { zh: "雷地豫", en: "Enthusiasm", theme: { en: "Prepare early and ride collective momentum", zh: "顺势而动、借情绪与传播势能起飞" } },
  17: { zh: "泽雷随", en: "Following", theme: { en: "Adapt swiftly to market feedback instead of stubborn pride", zh: "灵活顺应真实市场反馈，不要硬拧" } },
  18: { zh: "山风蛊", en: "Work on What Has Been Spoiled", theme: { en: "Fix root structural bugs before adding new features", zh: "先清理历史遗留问题与坏习惯，再谈扩张" } },
  19: { zh: "地泽临", en: "Approach", theme: { en: "Momentum is rising—step forward while the window is open", zh: "势能渐长，宜抓住当下窗口主动推进" } },
  20: { zh: "风地观", en: "Contemplation", theme: { en: "Step back to observe the bigger pattern before acting", zh: "冷静登高望远，看清全局再落子" } },
  21: { zh: "火雷噬嗑", en: "Biting Through", theme: { en: "Confront the single obstacle directly and remove it", zh: "直面卡点果断切割，不可继续拖延" } },
  22: { zh: "山火贲", en: "Grace", theme: { en: "Polish presentation, narrative, and aesthetics—but keep substance", zh: "优化包装与体验能显著提转化，切忌华而不实" } },
  23: { zh: "山地剥", en: "Splitting Apart", theme: { en: "Let dying structures go; do not throw good money after bad", zh: "旧局已衰，宜果断止损保本，静待新芽" } },
  24: { zh: "地雷复", en: "Return", theme: { en: "A turning point—start small on a fresh cycle", zh: "一阳来复，低谷转折期，宜轻装重启" } },
  25: { zh: "天雷无妄", en: "Innocence", theme: { en: "Act with clean intent; avoid shortcuts or over-engineering", zh: "守正去伪，踏实做真价值，忌投机取巧" } },
  26: { zh: "山天大畜", en: "Great Taming", theme: { en: "Deep reserve of capability—channel it into one big move", zh: "厚积薄发，能量已蓄足，适合攻坚大事" } },
  27: { zh: "山雷颐", en: "Nourishment", theme: { en: "Watch what you consume and promise—protect your energy", zh: "慎言节耗，先滋养好自己的身心与现金流" } },
  28: { zh: "泽风大过", en: "Preponderance of the Great", theme: { en: "Heavy load—make a decisive unconventional pivot now", zh: "负荷过重不可久撑，宜非常手段果断破局" } },
  29: { zh: "坎为水", en: "The Abysmal", theme: { en: "Navigate uncertainty with steady habits and zero panic", zh: "险中求稳，保持定力与持续现金流底线" } },
  30: { zh: "离为火", en: "The Clinging", theme: { en: "Clarity & visibility—attach your talent to a strong carrier", zh: "明亮绽放，找准依附平台把光芒放大" } },
  31: { zh: "泽山咸", en: "Influence", theme: { en: "Mutual resonance—trust genuine chemistry and pull", zh: "双向感应，真诚共鸣比硬推销更有力量" } },
  32: { zh: "雷风恒", en: "Duration", theme: { en: "Consistency beats intensity—stick with your core rhythm", zh: "长期主义，稳住节奏比一时爆发更值钱" } },
  33: { zh: "天山遁", en: "Retreat", theme: { en: "Strategic withdrawal preserves strength for a better arena", zh: "战略撤退不是认输，抽身才能保全胜算" } },
  34: { zh: "雷天大壮", en: "Great Power", theme: { en: "Strong force—channel it through discipline, not brute ego", zh: "势能极猛，宜守正发力，防用力过猛折损" } },
  35: { zh: "火地晋", en: "Progress", theme: { en: "Rapid visible advancement—step into the spotlight", zh: "明出地上，晋升与曝光加速，宜大方亮相" } },
  36: { zh: "地火明夷", en: "Darkening of the Light", theme: { en: "Keep your best cards quiet until the environment improves", zh: "韬光养晦，暂避锋芒、暗中打磨核心武器" } },
  37: { zh: "风火家人", en: "The Family", theme: { en: "Stabilize your inner circle and core base first", zh: "先稳住后方与核心小团队，内稳则外兴" } },
  38: { zh: "火泽睽", en: "Opposition", theme: { en: "Accept differences—solve small concrete things, not big ideologies", zh: "求同存异，宜处理小事合作，忌在大事上硬拗" } },
  39: { zh: "水山蹇", en: "Obstruction", theme: { en: "Pause before the steep climb—seek an ally or alternate route", zh: "前方遇阻，宜停下复盘、找贵人或换条路绕行" } },
  40: { zh: "雷水解", en: "Deliverance", theme: { en: "Tension breaks—move quickly once the bottleneck clears", zh: "困局松动化解，宜轻装快跑、迅速推进" } },
  41: { zh: "山泽损", en: "Decrease", theme: { en: "Subtract noise to fund what matters most", zh: "先做减法舍弃冗余，反而换来长期增值" } },
  42: { zh: "风雷益", en: "Increase", theme: { en: "High-leverage upside—invest decisively while tailwinds hold", zh: "风雷增益，难得的顺风扩张与复利窗口" } },
  43: { zh: "泽天夬", en: "Breakthrough", theme: { en: "Decide cleanly and communicate transparently", zh: "果断决裂旧拖累，坦诚公布决定以绝后患" } },
  44: { zh: "天风姤", en: "Coming to Meet", theme: { en: "Unexpected encounter or temptation—vet carefully before committing", zh: "突发机遇或诱惑，宜冷静甄别勿轻易重仓" } },
  45: { zh: "泽地萃", en: "Gathering Together", theme: { en: "Rally community, traffic, and resources around one clear anchor", zh: "汇聚人气与资源，适合做社群、发布与联名" } },
  46: { zh: "地风升", en: "Pushing Upward", theme: { en: "Step-by-step upward climb—seek mentors and stay persistent", zh: "稳步攀升，积小步成大步，宜主动链接前辈" } },
  47: { zh: "泽水困", en: "Oppression", theme: { en: "Temporary squeeze—stay calm, conserve cash, prove through action", zh: "暂时受困，少说多做、守住底线静待破晓" } },
  48: { zh: "水风井", en: "The Well", theme: { en: "Deepen your core craft—value draws people back repeatedly", zh: "深挖专业井口，打磨硬核价值自然源源不断" } },
  49: { zh: "泽火革", en: "Revolution", theme: { en: "Time for a real upgrade—replace outdated models cleanly", zh: "顺势革新换代，旧方法已见顶，宜彻底升级" } },
  50: { zh: "火风鼎", en: "The Cauldron", theme: { en: "Stabilize your flagship offering into a lasting asset", zh: "革故鼎新，把核心产品沉淀成稳固招牌" } },
  51: { zh: "震为雷", en: "The Arousing", theme: { en: "Sudden shake-up—stay composed and turn disruption into fuel", zh: "突发震动反而打破僵局，临危不乱即获先机" } },
  52: { zh: "艮为山", en: "Keeping Still", theme: { en: "Stop overreacting—hold your boundary and let noise settle", zh: "知止而后定，先按兵不动，等杂音自己退去" } },
  53: { zh: "风山渐", en: "Development", theme: { en: "Orderly gradual progress—skip zero steps for lasting results", zh: "循序渐进，按节奏一步步推进最稳最久" } },
  54: { zh: "雷泽归妹", en: "The Marrying Maiden", theme: { en: "Watch imbalanced terms—do not rush into subordinate deals", zh: "警惕不对等条件，切忌因心急签下委屈条款" } },
  55: { zh: "雷火丰", en: "Abundance", theme: { en: "Peak visibility—capitalize decisively before the crest passes", zh: "盛大高光期，宜趁势变现落袋、忌盲目自满" } },
  56: { zh: "火山旅", en: "The Wanderer", theme: { en: "Light-footed exploration—stay adaptable in unfamiliar territory", zh: "轻装游历试水，适合出海/跨界小步探索" } },
  57: { zh: "巽为风", en: "The Gentle", theme: { en: "Subtle persistent influence outperforms loud confrontation", zh: "柔性渗透、持续触达，润物细无声地拿下结果" } },
  58: { zh: "兑为泽", en: "The Joyous", theme: { en: "Win-win communication, delight, and word-of-mouth spread", zh: "愉悦交流、互利共赢，极利于口碑传播与成交" } },
  59: { zh: "风水涣", en: "Dispersion", theme: { en: "Dissolve rigid walls and open fresh channels", zh: "打破僵化壁垒，换渠道或跨圈层立刻盘活" } },
  60: { zh: "水泽节", en: "Limitation", theme: { en: "Healthy constraints create focus—set a clear budget & scope", zh: "适度设限反而出精品，先定死预算与时间线" } },
  61: { zh: "风泽中孚", en: "Inner Truth", theme: { en: "Sincerity and transparency win deep trust", zh: "以诚立信，把真实价值摊开讲最能打动人" } },
  62: { zh: "雷山小过", en: "Preponderance of the Small", theme: { en: "Focus on micro-execution and details; avoid giant gambles", zh: "宜做精细小事、小步快跑，忌好高骛远豪赌" } },
  63: { zh: "水火既济", en: "After Completion", theme: { en: "Close to the finish line—guard against carelessness at 95%", zh: "大局将成，越到收尾越要防松懈与细节翻车" } },
  64: { zh: "火水未济", en: "Before Completion", theme: { en: "One last bridge remains—stay patient and cross carefully", zh: "临门一脚尚未完全闭环，稳住心态完成最后一步" } },
};

const GENERATES: Record<FiveElement, FiveElement> = {
  Wood: "Fire",
  Fire: "Earth",
  Earth: "Metal",
  Metal: "Water",
  Water: "Wood",
};

const CONTROLS: Record<FiveElement, FiveElement> = {
  Wood: "Earth",
  Earth: "Water",
  Water: "Fire",
  Fire: "Metal",
  Metal: "Wood",
};

function linesToTrigram(lines: [number, number, number]): TrigramInfo {
  const found = Object.values(TRIGRAMS).find(
    (t) => t.lines[0] === lines[0] && t.lines[1] === lines[1] && t.lines[2] === lines[2]
  );
  return found ?? TRIGRAMS[1];
}

export interface OracleResult {
  question: string;
  seedNumbers: [number, number, number];
  movingLine: number; // 1 (bottom) .. 6 (top)
  primary: {
    number: number;
    zh: string;
    en: string;
    theme: BilingualText;
    upper: TrigramInfo;
    lower: TrigramInfo;
    lines: number[]; // length 6, bottom to top
  };
  transformed: {
    number: number;
    zh: string;
    en: string;
    theme: BilingualText;
    upper: TrigramInfo;
    lower: TrigramInfo;
    lines: number[];
  };
  verdictLevel: "green" | "amber" | "rose";
  verdictBadge: BilingualText;
  tiYongAnalysis: BilingualText;
  actionSteps: BilingualText[];
  oraclePrompt: BilingualText;
}

export function castDecisionOracle(params: {
  question: string;
  n1: number;
  n2: number;
  n3: number;
}): OracleResult {
  const safeN1 = Math.max(1, Math.floor(Math.abs(params.n1)) || 1);
  const safeN2 = Math.max(1, Math.floor(Math.abs(params.n2)) || 1);
  const safeN3 = Math.max(1, Math.floor(Math.abs(params.n3)) || 1);

  const upperNum = ((safeN1 - 1) % 8) + 1;
  const lowerNum = ((safeN2 - 1) % 8) + 1;
  const movingLine = ((safeN1 + safeN2 + safeN3 - 1) % 6) + 1; // 1..6

  const upper = TRIGRAMS[upperNum];
  const lower = TRIGRAMS[lowerNum];
  const primaryLines = [...lower.lines, ...upper.lines]; // index 0 = line 1 (bottom)

  const transformedLines = primaryLines.map((val, idx) =>
    idx === movingLine - 1 ? (val === 1 ? 0 : 1) : val
  );

  const tLower = linesToTrigram([
    transformedLines[0],
    transformedLines[1],
    transformedLines[2],
  ]);
  const tUpper = linesToTrigram([
    transformedLines[3],
    transformedLines[4],
    transformedLines[5],
  ]);

  const primaryNum = KING_WEN_MATRIX[upper.num][lower.num];
  const transformedNum = KING_WEN_MATRIX[tUpper.num][tLower.num];
  const pMeta = HEXAGRAM_NAMES[primaryNum] ?? HEXAGRAM_NAMES[1];
  const tMeta = HEXAGRAM_NAMES[transformedNum] ?? HEXAGRAM_NAMES[1];

  // Ti (Self / static trigram) vs Yong (Situation / moving trigram)
  const ti = movingLine <= 3 ? upper : lower;
  const yong = movingLine <= 3 ? lower : upper;

  let verdictLevel: "green" | "amber" | "rose" = "amber";
  let verdictBadge: BilingualText;
  let tiYongAnalysis: BilingualText;
  let actionSteps: BilingualText[];

  if (GENERATES[yong.element] === ti.element) {
    verdictLevel = "green";
    verdictBadge = { en: "GREEN LIGHT · Strong Tailwind", zh: "大吉顺风 · 用生体（天时助力）" };
    tiYongAnalysis = {
      en: `Situation (${yong.nameEn}, ${yong.element}) actively nourishes Self (${ti.nameEn}, ${ti.element}). Momentum flows toward you—say yes cleanly and capture the upside.`,
      zh: `外局用卦「${yong.nameZh}·${yong.element}」生助自身体卦「${ti.nameZh}·${ti.element}」，属于典型顺势托举局，外部条件偏向于你，适合果断推进。`,
    };
    actionSteps = [
      { en: `Act within 72 hours while the "${pMeta.en}" opening holds, steering toward "${tMeta.en}".`, zh: `抓住「${pMeta.zh}」当下的窗口期，72 小时内迈出实质第一步，顺势走向「${tMeta.zh}」。` },
      { en: "Keep the pitch or ask simple—over-negotiating risks cooling natural momentum.", zh: "沟通与推进保持爽快直接，无需过度试探反而拖慢顺风节奏。" },
      { en: "Lock in one concrete deliverable so the tailwind turns into a lasting gain.", zh: "尽快把口头共识落成书面/线上实质节点，把顺风势能落袋为安。" },
    ];
  } else if (yong.element === ti.element) {
    verdictLevel = "green";
    verdictBadge = { en: "ALIGNED · Smooth Co-Creation", zh: "顺遂比和 · 同频共振" };
    tiYongAnalysis = {
      en: `Self (${ti.nameEn}) and Situation (${yong.nameEn}) share ${ti.element} energy. Low resistance, high mutual fit—ideal for collaboration and steady execution.`,
      zh: `体卦「${ti.nameZh}」与用卦「${yong.nameZh}」同属 ${ti.element}，称为「比和」，阻力极小、沟通顺畅，非常利于平等合作与稳步推进。`,
    };
    actionSteps = [
      { en: `Embody "${pMeta.en}" now and let "${tMeta.en}" guide your medium-term outcome.`, zh: `当下按「${pMeta.zh}」的节奏稳步走，结果自然会演进到「${tMeta.zh}」。` },
      { en: "Invite a trusted partner or peer review—aligned collaboration multiplies results here.", zh: "主动链接同频搭档或征求核心人意见，这一局靠协同比单打独斗更强。" },
      { en: "Maintain consistent weekly cadence rather than erratic sprints.", zh: "重节奏、轻豪赌，保持稳定持续推进即可自然水到渠成。" },
    ];
  } else if (CONTROLS[ti.element] === yong.element) {
    verdictLevel = "amber";
    verdictBadge = { en: "WINNABLE WITH EFFORT · Take Initiative", zh: "克局可成 · 体克用（主动争取）" };
    tiYongAnalysis = {
      en: `Self (${ti.element}) overcomes Situation (${yong.element}). Success will not fall into your lap automatically, but you hold the leverage if you push proactively.`,
      zh: `体卦（${ti.element}）克制用卦（${yong.element}），属于「体克用」：这件事不会躺赢，但主动权和筹码在你手里，只要主动出手并耐住磨合就能拿下。`,
    };
    actionSteps = [
      { en: `Expect initial friction in "${pMeta.en}"—prepare a clear fallback before negotiating.`, zh: `提前做好遇到小阻力的心理预期（${pMeta.zh}），带着底牌去谈更能掌握主动。` },
      { en: "Set a 14-day test boundary so you win cleanly without draining energy.", zh: "设定 14 天阶段验收点，拿到正反馈再追加投入，避免拉锯消耗。" },
      { en: `Keep your eye on the transformed direction: "${tMeta.en}" (${tMeta.theme.en}).`, zh: `盯紧变卦演化方向「${tMeta.zh}」（${tMeta.theme.zh}），以此调整策略细节。` },
    ];
  } else if (GENERATES[ti.element] === yong.element) {
    verdictLevel = "amber";
    verdictBadge = { en: "ENERGY INVESTMENT · Guard Your Margin", zh: "耗力投入 · 体生用（先防透支）" };
    tiYongAnalysis = {
      en: `Self (${ti.element}) feeds Situation (${yong.element}). This path demands upfront effort or cost from you—worth doing only if the long-term payoff is explicitly capped and clear.`,
      zh: `体卦（${ti.element}）去生用卦（${yong.element}），属于「体生用」：这件事需要你先付出较多心力、时间或成本，必须先算清回报率，防止白白被消耗。`,
    };
    actionSteps = [
      { en: "Cut scope by 50%: test a lean version before committing full budget or emotion.", zh: "先砍掉 50% 冗余投入，用最小成本试水，切忌一开始就情绪上头重仓。" },
      { en: "Ask clearly what tangible return you receive before saying yes.", zh: "在答应之前，把你能拿到的明确回报、边界或时间表讲清楚。" },
      { en: `Use "${tMeta.en}" as your exit/rebalance signal if effort outweighs results.`, zh: `把变卦「${tMeta.zh}」当成止损校准线，若持续单向耗电就果断收手。` },
    ];
  } else {
    verdictLevel = "rose";
    verdictBadge = { en: "HIGH RESISTANCE · Pause & Pivot", zh: "阻力偏大 · 用克体（宜缓宜变）" };
    tiYongAnalysis = {
      en: `Situation (${yong.element}) presses against Self (${ti.element}). External timing or terms currently work against you—forcing this right now risks avoidable friction.`,
      zh: `外局用卦（${yong.element}）克制自身体卦（${ti.element}），属于「用克体」：当下时机、条件或对手盘对你不利，硬冲容易吃亏或陷入内耗，建议暂缓或换个切法。`,
    };
    actionSteps = [
      { en: "Delay irreversible commitments for 7–14 days and gather hidden information.", zh: "至少暂缓 7~14 天再做不可逆决定，把还没浮出水面的风险先摸透。" },
      { en: `Reframe the approach around "${tMeta.en}" instead of pushing head-on through "${pMeta.en}".`, zh: "不要在「${pMeta.zh}」的正面硬撞，改从变卦「${tMeta.zh}」的侧面思路切入。" },
      { en: "Protect your core cash, reputation, and emotional bandwidth above all else.", zh: "优先守住现金流、口碑与情绪底线，不签条件不对等的协议。" },
    ];
  }

  const cleanQ = params.question.trim() || "My next strategic decision";
  const oraclePrompt: BilingualText = {
    en: `Act as a strategic modern I Ching advisor. Interpret this verified Plum Blossom hexagram cast for my decision without fatalism:
- Question: "${cleanQ}"
- Primary Hexagram (本卦): #${primaryNum} ${pMeta.en} (${pMeta.zh}) — Upper ${upper.nameEn}, Lower ${lower.nameEn}
- Moving Line (动爻): Line ${movingLine} (from bottom)
- Transformed Hexagram (变卦): #${transformedNum} ${tMeta.en} (${tMeta.zh})
- Ti/Yong Balance: Self=${ti.element} vs Situation=${yong.element} (${verdictBadge.en})
Give me a crisp 3-bullet action recommendation for the next 7 days.`,
    zh: `请作为一位精通《易经》梅花易数与现代决策策略的顾问，基于以下精确起卦结果给我理性、可落地的行动建议（不要宿命论）：
- 纠结的问题：「${cleanQ}」
- 本卦：第 ${primaryNum} 卦「${pMeta.zh}」（上${upper.nameZh}、下${lower.nameZh}）
- 动爻：第 ${movingLine} 爻动（自下而上）
- 变卦：第 ${transformedNum} 卦「${tMeta.zh}」
- 体用生克：体卦 ${ti.element} vs 用卦 ${yong.element}（${verdictBadge.zh}）
请给出未来 7 天最具体的 3 条可执行动作和 1 个避坑提醒。`,
  };

  return {
    question: cleanQ,
    seedNumbers: [safeN1, safeN2, safeN3],
    movingLine,
    primary: {
      number: primaryNum,
      zh: pMeta.zh,
      en: pMeta.en,
      theme: pMeta.theme,
      upper,
      lower,
      lines: primaryLines,
    },
    transformed: {
      number: transformedNum,
      zh: tMeta.zh,
      en: tMeta.en,
      theme: tMeta.theme,
      upper: tUpper,
      lower: tLower,
      lines: transformedLines,
    },
    verdictLevel,
    verdictBadge,
    tiYongAnalysis,
    actionSteps,
    oraclePrompt,
  };
}
