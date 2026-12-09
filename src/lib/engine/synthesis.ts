import { buildLocalFullReport } from "../knowledge/reportBuilder";
import {
  AnalysisInput,
  AstrologyResult,
  BaZiResult,
  BilingualText,
  FocusArea,
  MBTIType,
  NumerologyResult,
  RadarAxisKey,
  RadarPoint,
  SynthesisResult,
} from "./types";

const AXIS_LABELS: Record<RadarAxisKey, BilingualText> = {
  drive: { en: "Drive & Momentum", zh: "行动力与势能" },
  structure: { en: "Structure & Order", zh: "秩序与落地" },
  expression: { en: "Expression & Voice", zh: "表达与创造" },
  empathy: { en: "Empathy & Depth", zh: "共情与感知" },
  exploration: { en: "Exploration & Agility", zh: "探索与破局" },
};

function clamp(n: number, min = 18, max = 96): number {
  return Math.max(min, Math.min(max, Math.round(n)));
}

function computeInnateVector(
  bazi: BaZiResult,
  astro: AstrologyResult,
  num: NumerologyResult
): Record<RadarAxisKey, number> {
  const e = bazi.elements; // Wood, Fire, Earth, Metal, Water (0..100)
  const w = astro.elementBalance; // Fire, Earth, Air, Water (0..100)

  const lp = num.lifePath;
  const lpBonus: Record<RadarAxisKey, number> = {
    drive: lp === 1 || lp === 8 || lp === 22 ? 12 : lp === 2 || lp === 7 ? -6 : 0,
    structure: lp === 4 || lp === 8 || lp === 22 ? 12 : lp === 3 || lp === 5 ? -8 : 0,
    expression: lp === 3 || lp === 5 || lp === 33 ? 12 : lp === 4 || lp === 7 ? -6 : 0,
    empathy: lp === 2 || lp === 6 || lp === 9 || lp === 11 || lp === 33 ? 12 : lp === 1 || lp === 8 ? -6 : 0,
    exploration: lp === 5 || lp === 7 || lp === 9 || lp === 11 ? 12 : lp === 4 || lp === 6 ? -6 : 0,
  };

  // Baseline 35 + weighted Eastern BaZi + Western Astro elements + Life Path
  const drive =
    34 + e.Fire * 0.65 + e.Wood * 0.35 + e.Metal * 0.25 + w.Fire * 0.55 + lpBonus.drive;
  const structure =
    34 + e.Earth * 0.65 + e.Metal * 0.55 + w.Earth * 0.6 - w.Air * 0.1 + lpBonus.structure;
  const expression =
    34 + e.Fire * 0.55 + e.Wood * 0.45 + w.Fire * 0.35 + w.Air * 0.45 + lpBonus.expression;
  const empathy =
    34 + e.Water * 0.7 + e.Earth * 0.25 + w.Water * 0.65 + lpBonus.empathy;
  const exploration =
    34 + e.Wood * 0.6 + e.Water * 0.35 + w.Air * 0.55 + w.Fire * 0.25 + lpBonus.exploration;

  return {
    drive: clamp(drive),
    structure: clamp(structure),
    expression: clamp(expression),
    empathy: clamp(empathy),
    exploration: clamp(exploration),
  };
}

function computeAcquiredVector(mbti: MBTIType): Record<RadarAxisKey, number> {
  const isE = mbti[0] === "E";
  const isN = mbti[1] === "N";
  const isT = mbti[2] === "T";
  const isJ = mbti[3] === "J";

  return {
    drive: clamp(50 + (isE ? 16 : -10) + (isJ ? 14 : -8) + (isT ? 8 : -2)),
    structure: clamp(50 + (isJ ? 26 : -20) + (!isN ? 12 : -8) + (isT ? 6 : -4)),
    expression: clamp(50 + (isE ? 24 : -18) + (isN ? 8 : -4) + (!isJ ? 6 : -4)),
    empathy: clamp(50 + (!isT ? 26 : -18) + (!isE ? 6 : 2) + (isN ? 6 : -4)),
    exploration: clamp(50 + (isN ? 22 : -18) + (!isJ ? 18 : -14) + (isE ? 4 : 0)),
  };
}

function buildArchetype(
  bazi: BaZiResult,
  astro: AstrologyResult,
  mbti: MBTIType,
  frictionIndex: number
): { title: BilingualText; subtitle: BilingualText } {
  const dm = bazi.dayMaster.element;
  const sunSign = astro.sun.sign;
  const sunZh = astro.sun.signZh;

  if (frictionIndex >= 62) {
    const map: Record<string, { en: string; zh: string }> = {
      Wood: { en: "The Compressed Pioneer", zh: "蓄力待发的破界者" },
      Fire: { en: "The Caged Catalyst", zh: "被规训的燃火者" },
      Earth: { en: "The Overloaded Architect", zh: "超载的秩序筑造者" },
      Metal: { en: "The Unsheathed Strategist", zh: "藏锋的冷静执剑人" },
      Water: { en: "The Contained Current", zh: "深潜蓄势的暗流" },
    };
    const core = map[dm] ?? map.Wood;
    return {
      title: core,
      subtitle: {
        en: `${bazi.dayMaster.polarity} ${dm} × ${sunSign} Sun × ${mbti} — High creative tension between your innate fuel and acquired mask.`,
        zh: `${bazi.dayMaster.stem}（${dm}）× 太阳${sunZh} × ${mbti} — 先天底色与后天角色存在显著张力，蕴含极强转型势能。`,
      },
    };
  }

  if (frictionIndex <= 38) {
    const map: Record<string, { en: string; zh: string }> = {
      Wood: { en: "The Aligned Growth Engine", zh: "顺势生长的破局引擎" },
      Fire: { en: "The Radiant Amplifier", zh: "同频燃烧的聚光体" },
      Earth: { en: "The Grounded Empire Builder", zh: "稳步筑基的长期主义者" },
      Metal: { en: "The Precision Operator", zh: "精准切割的系统操盘手" },
      Water: { en: "The Fluid Navigator", zh: "顺流借势的直觉舵手" },
    };
    const core = map[dm] ?? map.Wood;
    return {
      title: core,
      subtitle: {
        en: `${bazi.dayMaster.polarity} ${dm} × ${sunSign} Sun × ${mbti} — Strong coherence between your innate blueprint and everyday persona.`,
        zh: `${bazi.dayMaster.stem}（${dm}）× 太阳${sunZh} × ${mbti} — 先天配置与后天习惯高度同频，适合直接放大核心优势。`,
      },
    };
  }

  const map: Record<string, { en: string; zh: string }> = {
    Wood: { en: "The Adaptive Weaver", zh: "柔韧演化的跨界织局者" },
    Fire: { en: "The Calibrated Spark", zh: "收放自如的控火者" },
    Earth: { en: "The Pragmatic Visionary", zh: "脚踏实地的务实造梦者" },
    Metal: { en: "The Sharp Alchemist", zh: "理性重塑的精炼师" },
    Water: { en: "The Deep Strategist", zh: "静水流深的跨维思考者" },
  };
  const core = map[dm] ?? map.Wood;
  return {
    title: core,
    subtitle: {
      en: `${bazi.dayMaster.polarity} ${dm} × ${sunSign} Sun × ${mbti} — Balanced adaptability with one clear leverage point to unlock.`,
      zh: `${bazi.dayMaster.stem}（${dm}）× 太阳${sunZh} × ${mbti} — 先后天具备弹性互补，找准单一杠杆即可跃迁。`,
    },
  };
}

function buildConflictDiagnosis(
  axis: RadarAxisKey,
  innate: number,
  acquired: number,
  mbti: MBTIType,
  bazi: BaZiResult,
  astro: AstrologyResult
): BilingualText {
  const suppressed = innate > acquired;
  const labelEn = AXIS_LABELS[axis].en;
  const labelZh = AXIS_LABELS[axis].zh;

  if (suppressed) {
    return {
      en: `Your innate chart (${bazi.dominantElement}-heavy BaZi + ${astro.sun.sign} Sun / ${astro.moon.sign} Moon) scores ${innate}/100 on ${labelEn}, yet your acquired ${mbti} mode operates at ${acquired}/100. You are unconsciously throttling one of your strongest natural engines to fit external expectations — this gap is the #1 source of quiet burnout.`,
      zh: `你的先天底盘（八字偏${bazi.dominantElement} + 太阳${astro.sun.signZh} / 月亮${astro.moon.signZh}）在「${labelZh}」上高达 ${innate} 分，但后天习惯的 ${mbti} 模式仅释放了 ${acquired} 分。你正在无意识地压抑自己最强的出厂引擎以迎合外界规则——这正是你近期隐性内耗的头号根源。`,
    };
  }

  return {
    en: `Your acquired ${mbti} habits push ${labelEn} to ${acquired}/100, while your innate baseline sits at ${innate}/100. You have trained yourself into high performance on this axis through willpower rather than natural fuel — sustainable only if you build recovery rituals around your ${bazi.favorableElements.join(" & ")} balance.`,
    zh: `你的后天 ${mbti} 模式将「${labelZh}」硬拉到了 ${acquired} 分，而先天基准仅为 ${innate} 分。这说明你正靠意志力长期超频运转这一维度，短期能出结果，但必须配合你的平衡能量（${bazi.favorableElements.join(" / ")}）建立泄压与借力机制，否则极易突然电量归零。`,
  };
}

function buildFocusAdvice(
  focus: FocusArea,
  bazi: BaZiResult,
  astro: AstrologyResult,
  num: NumerologyResult,
  frictionIndex: number
): { doNext: BilingualText[]; avoidNow: BilingualText[] } {
  const year = num.targetYear;
  const py = num.personalYear;
  const pyActionEn =
    py === 1 || py === 3 || py === 5
      ? "launch small public experiments rather than waiting for perfection"
      : py === 4 || py === 8
        ? "double down on one proven system and monetize relentlessly"
        : "prune low-ROI commitments and upgrade your core leverage";
  const pyActionZh =
    py === 1 || py === 3 || py === 5
      ? "用小步快跑的方式对外发布和试水，不要等 100% 完美"
      : py === 4 || py === 8
        ? "把精力收拢到 1 个已验证的赚钱/成长系统上持续放大"
        : "果断砍掉低回报消耗项，把时间留给高复利核心能力";

  const focusMap: Record<FocusArea, { doEn: string; doZh: string; avoidEn: string; avoidZh: string }> = {
    career: {
      doEn: `Position yourself in roles blending your ${bazi.dayMaster.element} core with Gate ${astro.solarGate.gate} (${astro.solarGate.keyword.en}); in Personal Year ${py} (${year}), ${pyActionEn}.`,
      doZh: `职业发力优先结合你的「${bazi.dayMaster.stem}」特质与太阳第 ${astro.solarGate.gate} 卦（${astro.solarGate.hexagramZh} · ${astro.solarGate.keyword.zh}）；${year} 流年 ${py} 期间，${pyActionZh}。`,
      avoidEn: "Staying in a high-friction role solely out of sunk-cost loyalty when your alignment score warns of energy leakage.",
      avoidZh: "因为沉没成本硬扛高内耗岗位，在明显能量错位的位置上盲目卷工时。",
    },
    wealth: {
      doEn: `Build leverage through your favorable elements (${bazi.favorableElements.join(" / ")}) and ${astro.venus.sign} Venus value lens; in Personal Year ${py}, ${pyActionEn}.`,
      doZh: `财富杠杆优先向喜用平衡方向（${bazi.favorableElements.join(" / ")}）与金星${astro.venus.signZh}审美/价值优势靠拢；流年 ${py} 阶段，${pyActionZh}。`,
      avoidEn: "Chasing short-term hype outside your competence circle or pricing your core skill too low.",
      avoidZh: "在情绪焦虑期盲目跟风追热点，或低估自己核心专业能力的定价。",
    },
    love: {
      doEn: `Honor your ${astro.moon.sign} Moon emotional safety needs first, and communicate boundaries cleanly through your ${astro.mercury.sign} Mercury style.`,
      doZh: `亲密关系里先满足月亮${astro.moon.signZh}的底层安全感需求，并用符合水星${astro.mercury.signZh}的方式把边界直接说清。`,
      avoidEn: "Performing your acquired MBTI persona in relationships while hiding your true emotional baseline.",
      avoidZh: "在感情里继续扮演后天社会面具，压抑真实情绪直到突然爆发或冷处理。",
    },
    burnout: {
      doEn: `Reclaim 30% of your weekly calendar for activities matching your innate ${bazi.dominantElement} & ${astro.sun.sign} rhythm, plus orient workspace toward ${bazi.mingGua.favorableDirections.en}.`,
      doZh: `每周刻意夺回 30% 的时间做顺应先天（${bazi.dominantElement} + 太阳${astro.sun.signZh}）节奏的事，工位/发力方位可参考命卦吉方（${bazi.mingGua.favorableDirections.zh}）。`,
      avoidEn: `Trying to cure ${frictionIndex}% structural friction with stricter productivity apps or self-criticism.`,
      avoidZh: `试图用更严苛的自律打卡来解决高达 ${frictionIndex}% 的结构性错位内耗——越逼自己越耗竭。`,
    },
  };

  const selected = focusMap[focus];

  return {
    doNext: [
      { en: selected.doEn, zh: selected.doZh },
      {
        en: `Use ${bazi.annualPillar.year} (${bazi.annualPillar.ganZhi}) momentum intentionally: pair one bold move per quarter with a strict recovery checkpoint.`,
        zh: `借势 ${bazi.annualPillar.year}（${bazi.annualPillar.ganZhi}）流年节奏：每季度只锁定 1 个关键破局动作，并配固定复盘回血期。`,
      },
    ],
    avoidNow: [
      { en: selected.avoidEn, zh: selected.avoidZh },
      {
        en: "Spreading attention across 4+ parallel tracks when your chart rewards concentrated momentum.",
        zh: "同时铺开过多毫无协同的战线，稀释掉你本该集中爆发的势能。",
      },
    ],
  };
}

export function synthesizeProfile(
  input: AnalysisInput,
  bazi: BaZiResult,
  astro: AstrologyResult,
  num: NumerologyResult
): SynthesisResult {
  const innateVec = computeInnateVector(bazi, astro, num);
  const acquiredVec = computeAcquiredVector(input.mbti);

  const axes: RadarAxisKey[] = ["drive", "structure", "expression", "empathy", "exploration"];
  const radar: RadarPoint[] = axes.map((key) => ({
    key,
    label: AXIS_LABELS[key],
    innate: innateVec[key],
    acquired: acquiredVec[key],
    gap: acquiredVec[key] - innateVec[key],
  }));

  const absGaps = radar.map((r) => Math.abs(r.gap));
  const avgGap = absGaps.reduce((a, b) => a + b, 0) / absGaps.length;
  const maxGap = Math.max(...absGaps);

  const alignmentScore = clamp(100 - avgGap * 1.15, 24, 95);
  const frictionIndex = clamp(avgGap * 0.85 + maxGap * 0.55, 12, 92);

  const primaryConflictPoint = [...radar].sort((a, b) => Math.abs(b.gap) - Math.abs(a.gap))[0];
  const superpowerPoint = [...radar].sort(
    (a, b) => Math.min(b.innate, b.acquired) - Math.min(a.innate, a.acquired)
  )[0];

  const archetype = buildArchetype(bazi, astro, input.mbti, frictionIndex);
  const conflictDiagnosis = buildConflictDiagnosis(
    primaryConflictPoint.key,
    primaryConflictPoint.innate,
    primaryConflictPoint.acquired,
    input.mbti,
    bazi,
    astro
  );

  const focusAdvice = buildFocusAdvice(input.focusArea, bazi, astro, num, frictionIndex);

  const decisionStyle: BilingualText =
    astro.moon.element === "Water" || input.mbti[2] === "F"
      ? {
          en: "Emotional Wave + 48-Hour Rule: Never commit at emotional peak or trough; let clarity settle across two sleep cycles.",
          zh: "情绪波峰冷静法（48 小时原则）：切忌在极度兴奋或极度焦虑当下拍板，睡两觉沉淀后的直觉最准。",
        }
      : {
          en: "Fast-Feedback Gut + Data Test: Run a 7-day micro-experiment before committing heavy time or capital.",
          zh: "直觉假设 + 7 天最小验证法：不要陷入无限纸上推演，先花 7 天做最小闭环拿真实反馈再加码。",
        };

  const freeTeaser: BilingualText = {
    en: `Across Eastern BaZi (${bazi.pillars.day.ganZhi} Day Master, ${bazi.dominantElement} dominant), Western Big Three (${astro.sun.sign} Sun / ${astro.moon.sign} Moon${astro.rising ? ` / ${astro.rising.sign} Rising` : ""}), I Ching Gate ${astro.solarGate.gate}, and Life Path ${num.lifePath}, your Nature vs. ${input.mbti} Nurture Alignment is ${alignmentScore}% with a ${frictionIndex}% Friction Index. ${conflictDiagnosis.en}`,
    zh: `综合东方八字（${bazi.pillars.day.ganZhi}日主 · ${bazi.dominantElement}最旺）、西方星盘（太阳${astro.sun.signZh} / 月亮${astro.moon.signZh}${astro.rising ? ` / 上升${astro.rising.signZh}` : ""}）、太阳第 ${astro.solarGate.gate} 卦「${astro.solarGate.hexagramZh}」与生命灵数 ${num.lifePath} 号：你的先天与后天（${input.mbti}）契合度为 ${alignmentScore}%，隐性内耗指数为 ${frictionIndex}%。${conflictDiagnosis.zh}`,
  };

  const localFullReport = buildLocalFullReport({
    input,
    bazi,
    astro,
    num,
    alignmentScore,
    frictionIndex,
    primaryConflictAxis: primaryConflictPoint.key,
    primaryConflictLabel: primaryConflictPoint.label,
    primaryConflictInnate: primaryConflictPoint.innate,
    primaryConflictAcquired: primaryConflictPoint.acquired,
  });

  return {
    archetype,
    alignmentScore,
    frictionIndex,
    radar,
    primaryConflict: {
      axis: primaryConflictPoint.key,
      label: primaryConflictPoint.label,
      innate: primaryConflictPoint.innate,
      acquired: primaryConflictPoint.acquired,
      diagnosis: conflictDiagnosis,
    },
    superpower: {
      axis: superpowerPoint.key,
      label: superpowerPoint.label,
      summary: {
        en: `Both your innate chart (${superpowerPoint.innate}) and acquired ${input.mbti} persona (${superpowerPoint.acquired}) reinforce ${superpowerPoint.label.en}. Lean into this axis for effortless compounding.`,
        zh: `你的先天配置（${superpowerPoint.innate} 分）与后天 ${input.mbti} 习惯（${superpowerPoint.acquired} 分）在「${superpowerPoint.label.zh}」上高度共振，这是你最省力、最容易出复利的王牌天赋。`,
      },
    },
    freeTeaser,
    actionPreview: {
      doNext: focusAdvice.doNext,
      avoidNow: focusAdvice.avoidNow,
      decisionStyle,
    },
    lockedOutline: localFullReport.chapters.map((ch) => ({
      title: ch.title,
      preview: ch.preview,
    })),
    fullReport: localFullReport,
  };
}
