import { FullAnalysisResult, Locale } from "./engine/types";

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const lines: string[] = [];
  const hasSpaces = text.includes(" ");
  const tokens = hasSpaces ? text.split(" ") : Array.from(text);
  let current = "";

  for (const token of tokens) {
    const test = current ? (hasSpaces ? `${current} ${token}` : `${current}${token}`) : token;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = token;
      if (lines.length >= maxLines - 1) break;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  if (lines.length === maxLines && tokens.length > 0) {
    const last = lines[maxLines - 1];
    if (last.length > 3 && ctx.measureText(last).width > maxWidth - 20) {
      lines[maxLines - 1] = last.slice(0, -2) + "…";
    }
  }
  return lines;
}

/**
 * Generates a high-resolution 1080x1350 (4:5 Xiaohongshu / Instagram ratio) PNG Blueprint Card
 * entirely client-side with zero backend or API cost.
 */
export function downloadBlueprintPosterPng(
  result: FullAnalysisResult,
  locale: Locale
) {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const fontSans =
    '-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", "Inter", sans-serif';

  // Background gradient
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, "#0b0d17");
  bgGrad.addColorStop(0.5, "#111424");
  bgGrad.addColorStop(1, "#08090f");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Celestial radial glows
  const glowGold = ctx.createRadialGradient(220, 140, 20, 220, 140, 480);
  glowGold.addColorStop(0, "rgba(230, 198, 124, 0.22)");
  glowGold.addColorStop(1, "rgba(230, 198, 124, 0)");
  ctx.fillStyle = glowGold;
  ctx.fillRect(0, 0, W, H);

  const glowJade = ctx.createRadialGradient(880, 960, 20, 880, 960, 500);
  glowJade.addColorStop(0, "rgba(56, 217, 185, 0.16)");
  glowJade.addColorStop(1, "rgba(56, 217, 185, 0)");
  ctx.fillStyle = glowJade;
  ctx.fillRect(0, 0, W, H);

  // Outer editorial frame
  drawRoundedRect(ctx, 44, 44, W - 88, H - 88, 36);
  ctx.strokeStyle = "rgba(230, 198, 124, 0.28)";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Brand header
  ctx.fillStyle = "#e6c67c";
  ctx.font = `600 24px ${fontSans}`;
  ctx.fillText(
    locale === "en"
      ? "ORIGINCOMPASS · NATURE × NURTURE BLUEPRINT"
      : "本元罗盘 ORIGINCOMPASS · 先天×后天人生说明书",
    88,
    112
  );

  ctx.fillStyle = "rgba(255,255,255,0.45)";
  ctx.font = `500 20px ${fontSans}`;
  ctx.fillText(
    `${result.innate.bazi.trueSolarTime} · ${result.acquired.mbti}`,
    88,
    148
  );

  // Archetype Title
  ctx.fillStyle = "#faf8f2";
  ctx.font = `700 54px ${fontSans}`;
  ctx.fillText(result.synthesis.archetype.title[locale], 88, 232);

  // Subtitle wrapped
  ctx.fillStyle = "#c8c4b8";
  ctx.font = `400 24px ${fontSans}`;
  const subLines = wrapLines(
    ctx,
    result.synthesis.archetype.subtitle[locale],
    W - 176,
    2
  );
  subLines.forEach((line, i) => {
    ctx.fillText(line, 88, 276 + i * 34);
  });

  // Two Score Badges (Alignment & Friction)
  const badgeY = 360;
  // Alignment box
  drawRoundedRect(ctx, 88, badgeY, 434, 128, 22);
  ctx.fillStyle = "rgba(56, 217, 185, 0.12)";
  ctx.fill();
  ctx.strokeStyle = "rgba(56, 217, 185, 0.35)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = "#5eead4";
  ctx.font = `700 52px ${fontSans}`;
  ctx.fillText(`${result.synthesis.alignmentScore}%`, 120, badgeY + 70);
  ctx.fillStyle = "#d1fae5";
  ctx.font = `500 22px ${fontSans}`;
  ctx.fillText(
    locale === "en" ? "Nature × Nurture Alignment" : "先天与后天契合度",
    120,
    badgeY + 104
  );

  // Friction box
  drawRoundedRect(ctx, 558, badgeY, 434, 128, 22);
  ctx.fillStyle = "rgba(251, 113, 133, 0.12)";
  ctx.fill();
  ctx.strokeStyle = "rgba(251, 113, 133, 0.35)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = "#fda4af";
  ctx.font = `700 52px ${fontSans}`;
  ctx.fillText(`${result.synthesis.frictionIndex}%`, 590, badgeY + 70);
  ctx.fillStyle = "#ffe4e6";
  ctx.font = `500 22px ${fontSans}`;
  ctx.fillText(
    locale === "en" ? "Hidden Friction Index" : "隐性结构内耗指数",
    590,
    badgeY + 104
  );

  // Draw 5-Axis Radar Chart (Left) + Core Placements (Right)
  const cx = 310;
  const cy = 715;
  const maxR = 148;
  const radar = result.synthesis.radar;
  const angleFor = (idx: number) => -Math.PI / 2 + (idx * 2 * Math.PI) / radar.length;
  const pt = (idx: number, val: number) => {
    const r = (val / 100) * maxR;
    const a = angleFor(idx);
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  };

  // Web rings
  for (const lvl of [25, 50, 75, 100]) {
    ctx.beginPath();
    radar.forEach((_, i) => {
      const p = pt(i, lvl);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Innate polygon (Gold)
  ctx.beginPath();
  radar.forEach((d, i) => {
    const p = pt(i, d.innate);
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.closePath();
  ctx.fillStyle = "rgba(230, 198, 124, 0.25)";
  ctx.fill();
  ctx.strokeStyle = "#e6c67c";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Acquired polygon (Jade)
  ctx.beginPath();
  radar.forEach((d, i) => {
    const p = pt(i, d.acquired);
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.closePath();
  ctx.fillStyle = "rgba(56, 217, 185, 0.2)";
  ctx.fill();
  ctx.strokeStyle = "#38d9b9";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Radar axis labels
  ctx.font = `600 18px ${fontSans}`;
  ctx.fillStyle = "#e7e5e4";
  radar.forEach((d, i) => {
    const p = pt(i, i === 0 ? 126 : 122);
    ctx.textAlign = Math.abs(p.x - cx) < 12 ? "center" : p.x > cx ? "left" : "right";
    ctx.fillText(d.label[locale], p.x, p.y + (i === 0 ? -4 : 4));
  });
  ctx.textAlign = "left";

  // Right-side Key Blueprint Specs Card
  drawRoundedRect(ctx, 558, 535, 434, 360, 24);
  ctx.fillStyle = "rgba(255,255,255,0.035)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.1)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const bazi = result.innate.bazi;
  const astro = result.innate.astrology;
  const num = result.innate.numerology;

  const rows: { k: string; v: string }[] = [
    {
      k: locale === "en" ? "BaZi Four Pillars" : "八字四柱",
      v: `${bazi.pillars.year.ganZhi} ${bazi.pillars.month.ganZhi} ${bazi.pillars.day.ganZhi} ${bazi.pillars.hour?.ganZhi ?? "—"}`,
    },
    {
      k: locale === "en" ? "Day Master & Gua" : "日主与命卦",
      v:
        locale === "en"
          ? `${bazi.dayMaster.polarity} ${bazi.dayMaster.element} · Gua #${bazi.mingGua.number}`
          : `${bazi.dayMaster.stem}（${bazi.dayMaster.element}）· ${bazi.mingGua.trigram.zh}`,
    },
    {
      k: locale === "en" ? "Western Big Three" : "星盘三巨头",
      v:
        locale === "en"
          ? `${astro.sun.sign} / ${astro.moon.sign}${astro.rising ? ` / ${astro.rising.sign}` : ""}`
          : `日${astro.sun.signZh} · 月${astro.moon.signZh}${astro.rising ? ` · 升${astro.rising.signZh}` : ""}`,
    },
    {
      k: locale === "en" ? "Solar I Ching Gate" : "太阳易经卦象",
      v: `Gate ${astro.solarGate.gate} · ${astro.solarGate.hexagramZh}`,
    },
    {
      k: locale === "en" ? "Numerology & Cycle" : "灵数与年度周期",
      v:
        locale === "en"
          ? `Life Path ${num.lifePath} · ${num.targetYear} Year ${num.personalYear}`
          : `主命数 ${num.lifePath} 号 · ${num.targetYear} 流年 ${num.personalYear}`,
    },
  ];

  rows.forEach((row, idx) => {
    const ry = 576 + idx * 64;
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.font = `500 17px ${fontSans}`;
    ctx.fillText(row.k, 588, ry);
    ctx.fillStyle = "#f5f5f4";
    ctx.font = `600 22px ${fontSans}`;
    ctx.fillText(row.v, 588, ry + 28);
  });

  // Primary Conflict Diagnosis Card
  drawRoundedRect(ctx, 88, 938, W - 176, 252, 24);
  ctx.fillStyle = "rgba(251, 113, 133, 0.08)";
  ctx.fill();
  ctx.strokeStyle = "rgba(251, 113, 133, 0.28)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = "#fda4af";
  ctx.font = `600 21px ${fontSans}`;
  ctx.fillText(
    locale === "en"
      ? `PRIMARY TENSION · ${result.synthesis.primaryConflict.label.en.toUpperCase()}`
      : `头号内耗错位轴 · ${result.synthesis.primaryConflict.label.zh}`,
    120,
    984
  );

  ctx.fillStyle = "#f3f1ea";
  ctx.font = `400 24px ${fontSans}`;
  const diagLines = wrapLines(
    ctx,
    result.synthesis.primaryConflict.diagnosis[locale],
    W - 240,
    4
  );
  diagLines.forEach((line, idx) => {
    ctx.fillText(line, 120, 1028 + idx * 36);
  });

  // Footer Watermark
  const host =
    typeof window !== "undefined" ? window.location.host : "origincompass.vercel.app";
  ctx.fillStyle = "rgba(230, 198, 124, 0.85)";
  ctx.font = `600 22px ${fontSans}`;
  ctx.fillText(`OriginCompass · ${host}`, 88, 1262);

  ctx.fillStyle = "rgba(255,255,255,0.4)";
  ctx.font = `400 18px ${fontSans}`;
  ctx.textAlign = "right";
  ctx.fillText(
    locale === "en" ? "Decode Your Nature × Align Your Nurture" : "测测你的先天底盘与后天内耗指数",
    W - 88,
    1262
  );

  // Trigger download
  const link = document.createElement("a");
  link.download = `OriginCompass-${result.acquired.mbti}-${result.innate.astrology.sun.sign}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}
