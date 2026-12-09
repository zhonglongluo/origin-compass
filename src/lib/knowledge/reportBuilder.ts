import {
  AnalysisInput,
  AstrologyResult,
  BaZiResult,
  BilingualText,
  FiveElement,
  NumerologyResult,
  RadarAxisKey,
} from "../engine/types";
import {
  DAY_MASTER_KB,
  ELEMENT_CAREER_KB,
  FRICTION_PLAYBOOKS_KB,
  MBTI_COMPLEMENT_KB,
  PERSONAL_YEAR_QUARTERLY_KB,
} from "./datasets";

const ELEMENT_ZH_SHORT: Record<FiveElement, string> = {
  Wood: "木",
  Fire: "火",
  Earth: "土",
  Metal: "金",
  Water: "水",
};

export interface FullReportChapter {
  id: string;
  title: BilingualText;
  preview: BilingualText;
  highlights: BilingualText[];
  bullets: BilingualText[];
}

export interface LocalFullReport {
  chapters: FullReportChapter[];
  masterPrompt: BilingualText;
}

export function buildLocalFullReport(params: {
  input: AnalysisInput;
  bazi: BaZiResult;
  astro: AstrologyResult;
  num: NumerologyResult;
  alignmentScore: number;
  frictionIndex: number;
  primaryConflictAxis: RadarAxisKey;
  primaryConflictLabel: BilingualText;
  primaryConflictInnate: number;
  primaryConflictAcquired: number;
}): LocalFullReport {
  const {
    input,
    bazi,
    astro,
    num,
    alignmentScore,
    frictionIndex,
    primaryConflictAxis,
    primaryConflictLabel,
    primaryConflictInnate,
    primaryConflictAcquired,
  } = params;

  const dm = DAY_MASTER_KB[bazi.dayMaster.stem] ?? DAY_MASTER_KB["甲"];
  const favPrimary = bazi.favorableElements[0] ?? "Water";
  const favSecondary = bazi.favorableElements[1] ?? "Wood";
  const favCareer1 = ELEMENT_CAREER_KB[favPrimary];
  const favCareer2 = ELEMENT_CAREER_KB[favSecondary];
  const quarterly = PERSONAL_YEAR_QUARTERLY_KB[num.personalYear] ?? PERSONAL_YEAR_QUARTERLY_KB[1];
  const frictionBook = FRICTION_PLAYBOOKS_KB[primaryConflictAxis];
  const isSuppressed = primaryConflictInnate >= primaryConflictAcquired;
  const frictionSteps = isSuppressed
    ? frictionBook.suppressedSteps
    : frictionBook.overclockedSteps;
  const mbtiComp = MBTI_COMPLEMENT_KB[input.mbti];

  const favZh = bazi.favorableElements.map((e) => ELEMENT_ZH_SHORT[e]).join(" / ");
  const favEn = bazi.favorableElements.join(" & ");

  const chapters: FullReportChapter[] = [
    {
      id: "de-friction",
      title: {
        en: "1. Deep Nature × Nurture De-Friction Playbook",
        zh: "一、先天×后天深度反内耗调频方案",
      },
      preview: {
        en: `Targeted 3-step protocol to resolve your ${Math.abs(primaryConflictInnate - primaryConflictAcquired)}-point tension on ${primaryConflictLabel.en} (${isSuppressed ? "Innate Suppressed" : "Acquired Overclocked"}).`,
        zh: `针对你在「${primaryConflictLabel.zh}」上 ${Math.abs(primaryConflictInnate - primaryConflictAcquired)} 分的结构错位（${isSuppressed ? "先天能量被压抑" : "后天意志长期超频"}），提供可直接照做的 3 步止血与调频动作。`,
      },
      highlights: [
        {
          en: `Innate Core Gift (${dm.archetype.en}): ${dm.coreGift.en}`,
          zh: `先天核心天赋（${dm.archetype.zh}）：${dm.coreGift.zh}`,
        },
        {
          en: `Primary Shadow Under Stress: ${dm.shadowPattern.en}`,
          zh: `高压下的典型内耗模式：${dm.shadowPattern.zh}`,
        },
      ],
      bullets: [
        ...frictionSteps,
        {
          en: `Daily Recharge Ritual: ${dm.dailyRecharge.en}`,
          zh: `每日回血仪式：${dm.dailyRecharge.zh}`,
        },
      ],
    },
    {
      id: "quarterly-timing",
      title: {
        en: `2. ${num.targetYear}–${num.targetYear + 1} Quarterly Action & Timing Calendar`,
        zh: `二、${num.targetYear}–${num.targetYear + 1} 四季度行动与择时日历`,
      },
      preview: {
        en: `Combines ${bazi.annualPillar.ganZhi} (${bazi.annualPillar.element}) annual energy with Personal Year ${num.personalYear} to map your Q1–Q4 rhythm.`,
        zh: `融合 ${num.targetYear} 流年「${bazi.annualPillar.ganZhi}」能量与个人流年灵数 ${num.personalYear} 号周期，拆解四个季度的进攻与蓄力节奏。`,
      },
      highlights: [
        {
          en: `Annual Cycle Theme: ${num.personalYearTheme.en} × ${bazi.annualPillar.ganZhi} (${bazi.annualPillar.element}).`,
          zh: `年度主旋律：${num.personalYearTheme.zh} × 流年「${bazi.annualPillar.ganZhi}（${ELEMENT_ZH_SHORT[bazi.annualPillar.element]}）」。`,
        },
      ],
      bullets: [quarterly.q1, quarterly.q2, quarterly.q3, quarterly.q4],
    },
    {
      id: "career-wealth",
      title: {
        en: "3. Career, Wealth Leverage & Partner Matrix",
        zh: "三、事业搞钱杠杆、方位与合伙互补矩阵",
      },
      preview: {
        en: `Best-fit wealth models, ${favEn} industry arenas, Bagua Ming Gua #${bazi.mingGua.number} directions, and ideal ${input.mbti} collaborator profile.`,
        zh: `结合日主变现模型、喜用五行（${favZh}）高胜率行业、后天命卦 ${bazi.mingGua.number} 号吉方，以及最适合 ${input.mbti} 的互补搭档画像。`,
      },
      highlights: [
        {
          en: `Wealth Leverage Model: ${dm.wealthLeverage.en}`,
          zh: `核心搞钱杠杆：${dm.wealthLeverage.zh}`,
        },
      ],
      bullets: [
        {
          en: `Primary Balancing Arena (${favPrimary}): ${favCareer1.en}`,
          zh: `首选顺势赛道（喜用${ELEMENT_ZH_SHORT[favPrimary]}）：${favCareer1.zh}`,
        },
        {
          en: `Secondary Balancing Arena (${favSecondary}): ${favCareer2.en}`,
          zh: `次选增厚赛道（喜用${ELEMENT_ZH_SHORT[favSecondary]}）：${favCareer2.zh}`,
        },
        {
          en: `Partner / Co-Founder Complement (${input.mbti}): ${mbtiComp.en}`,
          zh: `合伙与关系互补建议（${input.mbti}）：${mbtiComp.zh}`,
        },
        {
          en: `Bagua Environment Anchor: Ming Gua #${bazi.mingGua.number} (${bazi.mingGua.trigram.en}) favors ${bazi.mingGua.favorableDirections.en}.`,
          zh: `环境与方位锚点：后天命卦「${bazi.mingGua.trigram.zh}」，工位或发展方向优先参考 ${bazi.mingGua.favorableDirections.zh}。`,
        },
      ],
    },
    {
      id: "cross-system-kit",
      title: {
        en: "4. Cross-System Synthesis & Zero-Cost AI Prompt Kit",
        zh: "四、跨体系深层解码 & 零成本专属大师提示词包",
      },
      preview: {
        en: `Integrates Solar I Ching Gate ${astro.solarGate.gate} (${astro.solarGate.hexagramEn}), ${astro.moon.sign} Moon, and a pre-grounded Master Prompt you can paste into any AI.`,
        zh: `整合太阳第 ${astro.solarGate.gate} 卦「${astro.solarGate.hexagramZh}」、月亮${astro.moon.signZh}与水金火内行星，并附赠一份零幻觉结构化大师提示词，可一键复制到任意大模型免费追问。`,
      },
      highlights: [
        {
          en: `Solar I Ching Gate #${astro.solarGate.gate} (${astro.solarGate.hexagramEn}): ${astro.solarGate.keyword.en} — your signature thematic gift.`,
          zh: `太阳易经第 ${astro.solarGate.gate} 卦「${astro.solarGate.hexagramZh}」：${astro.solarGate.keyword.zh}——这是你最容易形成辨识度的核心议题。`,
        },
      ],
      bullets: [
        {
          en: `Emotional Safety Anchor (${astro.moon.sign} Moon): Respect your inner emotional pacing before making high-stakes commitments.`,
          zh: `情绪安全底座（月亮${astro.moon.signZh}）：任何重大决定前，先确认是否违背月亮${astro.moon.signZh}的底层安心感。`,
        },
        {
          en: `Communication & Value Lens: ${astro.mercury.sign} Mercury (how you frame ideas) + ${astro.venus.sign} Venus (what attracts wealth & affection) + ${astro.mars.sign} Mars (how you execute).`,
          zh: `表达与执行组合：水星${astro.mercury.signZh}（思维沟通）+ 金星${astro.venus.signZh}（审美与吸金磁铁）+ 火星${astro.mars.signZh}（行动力风格）。`,
        },
        {
          en: `Zero-Hallucination Follow-Up: Click "Copy Grounded Master Prompt" below to paste all verified astronomical & BaZi data into ChatGPT, DeepSeek, or Claude for unlimited personal Q&A.`,
          zh: `零成本无限追问法：点击下方「复制专属大师提示词」，把已精确算好的八字/星盘/内耗数据直接粘贴到 DeepSeek / ChatGPT / 豆包，即可免费获得极准的深度追问！`,
        },
      ],
    },
  ];

  const masterPrompt: BilingualText = {
    en: `Act as an insightful modern Life Strategist who bridges Eastern BaZi/I Ching philosophy and Western Astrology/MBTI psychology.
DO NOT recalculate my birth chart—trust these verified astronomical & calendar facts below:

[VERIFIED INNATE BLUEPRINT]
- True Solar Time: ${bazi.trueSolarTime}
- BaZi Four Pillars: Year ${bazi.pillars.year.ganZhi} | Month ${bazi.pillars.month.ganZhi} | Day ${bazi.pillars.day.ganZhi} (${bazi.dayMaster.label.en}, ${bazi.dayMaster.strength}) | Hour ${bazi.pillars.hour?.ganZhi ?? "Unknown"}
- Five Elements %: Wood ${bazi.elements.Wood}%, Fire ${bazi.elements.Fire}%, Earth ${bazi.elements.Earth}%, Metal ${bazi.elements.Metal}%, Water ${bazi.elements.Water}%
- Balancing Elements: ${favEn} | Bagua Ming Gua: #${bazi.mingGua.number} (${bazi.mingGua.trigram.en}, Favorable: ${bazi.mingGua.favorableDirections.en})
- Western Astrology: Sun ${astro.sun.sign} (${astro.sun.degree}°), Moon ${astro.moon.sign} (${astro.moon.degree}°), Rising ${astro.rising ? `${astro.rising.sign} (${astro.rising.degree}°)` : "Unknown"}, Mercury ${astro.mercury.sign}, Venus ${astro.venus.sign}, Mars ${astro.mars.sign}
- Personality Solar I Ching Gate: Gate ${astro.solarGate.gate} (${astro.solarGate.hexagramEn} - ${astro.solarGate.keyword.en})
- Numerology: Life Path ${num.lifePath} | ${num.targetYear} Personal Year ${num.personalYear} (${bazi.annualPillar.ganZhi})

[ACQUIRED PERSONA & DIAGNOSTICS]
- MBTI: ${input.mbti} | Current Focus: ${input.focusArea}
- Nature vs. Nurture Alignment: ${alignmentScore}% | Friction Index: ${frictionIndex}%
- Primary Conflict Axis: ${primaryConflictLabel.en} (Innate ${primaryConflictInnate}/100 vs Acquired ${primaryConflictAcquired}/100)

[MY QUESTION]
Based strictly on the cross-system tension above (avoiding vague platitudes or fatalism), give me:
1. A sharp diagnosis of why I experience friction in "${input.focusArea}".
2. Three concrete 30-day actions aligned with both my innate blueprint and ${input.mbti} strengths.
3. One specific trap I must avoid during ${num.targetYear}.`,

    zh: `请你扮演一位精通「东方八字易经哲学 + 西方星盘与心理学（MBTI）」的现代人生策略顾问。
请不要重新排盘或质疑以下已由专业天文历算库验证的精确数据，直接基于这份数据做交叉推理：

【已验证的先天底盘】
- 真太阳时：${bazi.trueSolarTime}
- 八字四柱：年柱 ${bazi.pillars.year.ganZhi} | 月柱 ${bazi.pillars.month.ganZhi} | 日柱 ${bazi.pillars.day.ganZhi}（${bazi.dayMaster.label.zh}，身${bazi.dayMaster.strength === "Strong" ? "偏旺" : bazi.dayMaster.strength === "Delicate" ? "偏弱" : "中和"}）| 时柱 ${bazi.pillars.hour?.ganZhi ?? "未知"}
- 五行占比（含藏干月令）：木 ${bazi.elements.Wood}%、火 ${bazi.elements.Fire}%、土 ${bazi.elements.Earth}%、金 ${bazi.elements.Metal}%、水 ${bazi.elements.Water}%
- 平衡喜用：${favZh} | 后天命卦：${bazi.mingGua.number} 号「${bazi.mingGua.trigram.zh}」（吉方：${bazi.mingGua.favorableDirections.zh}）
- 西方星盘：太阳${astro.sun.signZh}(${astro.sun.degree}°)、月亮${astro.moon.signZh}(${astro.moon.degree}°)、上升${astro.rising ? `${astro.rising.signZh}(${astro.rising.degree}°)` : "未知"}；水星${astro.mercury.signZh}、金星${astro.venus.signZh}、火星${astro.mars.signZh}
- 太阳易经闸门（人类图64卦）：第 ${astro.solarGate.gate} 卦「${astro.solarGate.hexagramZh}」（${astro.solarGate.keyword.zh}）
- 生命灵数：主命数 ${num.lifePath} 号 | ${num.targetYear} 个人流年 ${num.personalYear} 号（流年干支：${bazi.annualPillar.ganZhi}）

【后天模式与量化诊断】
- MBTI：${input.mbti} | 当前最关注领域：${input.focusArea}
- 先天后天契合度：${alignmentScore}% | 隐性内耗指数：${frictionIndex}%
- 头号错位冲突轴：${primaryConflictLabel.zh}（先天 ${primaryConflictInnate} 分 vs 后天 ${primaryConflictAcquired} 分）

【我的具体问题】
请避免空泛鸡汤和宿命论恐吓，直接结合我的“先天与后天反差”，为我输出：
1. 我在当前关注领域（${input.focusArea}）产生内耗或卡点的真正深层原因；
2. 未来 30 天内最顺应我先天势能的 3 个可执行动作；
3. ${num.targetYear} 年我最需要避开的 1 个核心陷阱与最佳合作搭档特征。`,
  };

  return { chapters, masterPrompt };
}
