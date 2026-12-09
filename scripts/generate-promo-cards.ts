import fs from "fs";
import path from "path";
import { execFileSync } from "child_process";
import { runFullAnalysis } from "../src/lib/engine";
import { AnalysisInput } from "../src/lib/engine/types";

interface SampleSpec {
  filename: string;
  tag: string;
  input: AnalysisInput;
}

const SAMPLES: SampleSpec[] = [
  {
    filename: "01-ISTJ-Leo.png",
    tag: "高反差职场内耗样本 · 太阳狮子 × ISTJ",
    input: {
      birthDate: "1996-08-15",
      birthTime: "14:30",
      lat: 31.2304,
      lng: 121.4737,
      utcOffset: 8,
      cityLabel: "上海",
      gender: "male",
      mbti: "ISTJ",
      focusArea: "career",
      targetYear: 2026,
    },
  },
  {
    filename: "02-INFP-Capricorn.png",
    tag: "理想与现实撕裂样本 · 太阳摩羯 × INFP",
    input: {
      birthDate: "1998-01-09",
      birthTime: "21:15",
      lat: 39.9042,
      lng: 116.4074,
      utcOffset: 8,
      cityLabel: "北京",
      gender: "female",
      mbti: "INFP",
      focusArea: "burnout",
      targetYear: 2026,
    },
  },
  {
    filename: "03-ENTP-Cancer.png",
    tag: "嘴硬心软脑洞样本 · 太阳巨蟹 × ENTP",
    input: {
      birthDate: "1995-07-06",
      birthTime: "09:40",
      lat: 22.5431,
      lng: 114.0579,
      utcOffset: 8,
      cityLabel: "深圳",
      gender: "female",
      mbti: "ENTP",
      focusArea: "love",
      targetYear: 2026,
    },
  },
  {
    filename: "04-INTJ-Sagittarius.png",
    tag: "自由灵魂装进理性框架 · 太阳射手 × INTJ",
    input: {
      birthDate: "1994-12-03",
      birthTime: "16:20",
      lat: 37.7749,
      lng: -122.4194,
      utcOffset: -8,
      cityLabel: "旧金山",
      gender: "male",
      mbti: "INTJ",
      focusArea: "wealth",
      targetYear: 2026,
    },
  },
  {
    filename: "05-ENFP-Virgo.png",
    tag: "快乐小狗背后的完美主义 · 太阳处女 × ENFP",
    input: {
      birthDate: "1999-09-12",
      birthTime: "11:10",
      lat: 40.7128,
      lng: -74.006,
      utcOffset: -5,
      cityLabel: "纽约",
      gender: "female",
      mbti: "ENFP",
      focusArea: "career",
      targetYear: 2026,
    },
  },
];

function buildRadarSvg(radar: { label: { zh: string }; innate: number; acquired: number }[]): string {
  const size = 420;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 104;
  const count = radar.length;
  const angleFor = (idx: number) => -Math.PI / 2 + (idx * 2 * Math.PI) / count;
  const pt = (idx: number, val: number) => {
    const r = (val / 100) * maxR;
    const a = angleFor(idx);
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  };
  const poly = (vals: number[]) =>
    vals.map((v, i) => {
      const p = pt(i, v);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    }).join(" ");

  const rings = [25, 50, 75, 100]
    .map(
      (l) =>
        `<polygon points="${poly(radar.map(() => l))}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="1.2" />`
    )
    .join("");

  const labels = radar
    .map((d, i) => {
      const p = pt(i, i === 0 ? 128 : 118);
      const anchor = Math.abs(p.x - cx) < 12 ? "middle" : p.x > cx ? "start" : "end";
      const yOff = i === 0 ? -6 : 0;
      return `<text x="${p.x.toFixed(1)}" y="${(p.y + yOff).toFixed(1)}" text-anchor="${anchor}" fill="#e7e5e4" font-size="16" font-weight="600">${d.label.zh}</text>
              <text x="${p.x.toFixed(1)}" y="${(p.y + yOff + 20).toFixed(1)}" text-anchor="${anchor}" fill="#a8a29e" font-size="14">${d.innate} / ${d.acquired}</text>`;
    })
    .join("");

  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="overflow:visible" xmlns="http://www.w3.org/2000/svg">
    ${rings}
    <polygon points="${poly(radar.map((d) => d.innate))}" fill="rgba(230,198,124,0.25)" stroke="#e6c67c" stroke-width="3" />
    <polygon points="${poly(radar.map((d) => d.acquired))}" fill="rgba(56,217,185,0.20)" stroke="#38d9b9" stroke-width="3" stroke-dasharray="7 4" />
    ${labels}
  </svg>`;
}

function zhEl(s: string): string {
  return s
    .replace(/\bWood\b/g, "木")
    .replace(/\bFire\b/g, "火")
    .replace(/\bEarth\b/g, "土")
    .replace(/\bMetal\b/g, "金")
    .replace(/\bWater\b/g, "水");
}

function renderCardHtml(spec: SampleSpec): string {
  const res = runFullAnalysis(spec.input);
  const { bazi, astrology, numerology } = res.innate;
  const { archetype, alignmentScore, frictionIndex, primaryConflict, radar } = res.synthesis;

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1080px; height: 1350px; overflow: hidden;
    background: radial-gradient(ellipse 80% 50% at 20% 8%, rgba(230,198,124,0.22), transparent 55%),
                radial-gradient(ellipse 65% 50% at 85% 75%, rgba(56,217,185,0.16), transparent 55%),
                linear-gradient(160deg, #090b13 0%, #121526 55%, #07080e 100%);
    color: #f5f3ec;
    font-family: "PingFang SC", -apple-system, BlinkMacSystemFont, "Microsoft YaHei", sans-serif;
    padding: 46px;
  }
  .frame {
    width: 100%; height: 100%;
    border: 2px solid rgba(230,198,124,0.32);
    border-radius: 36px;
    padding: 46px 52px;
    display: flex; flex-direction: column; justify-content: space-between;
    background: rgba(10,12,20,0.45);
  }
  .eyebrow { color: #e6c67c; font-size: 22px; font-weight: 600; letter-spacing: 1.5px; }
  .pill {
    display: inline-block; margin-top: 12px;
    padding: 8px 18px; border-radius: 999px;
    border: 1px solid rgba(56,217,185,0.35); background: rgba(56,217,185,0.12);
    color: #5eead4; font-size: 20px; font-weight: 500;
  }
  h1 { margin-top: 22px; font-size: 56px; font-weight: 800; color: #faf8f2; line-height: 1.15; }
  .sub { margin-top: 10px; font-size: 23px; color: #c7c3b8; line-height: 1.45; }
  .scores { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-top: 26px; }
  .score-box {
    border-radius: 22px; padding: 22px 28px;
    display: flex; align-items: baseline; justify-content: space-between;
  }
  .score-box.align { background: rgba(56,217,185,0.12); border: 1.5px solid rgba(56,217,185,0.35); }
  .score-box.fric { background: rgba(251,113,133,0.12); border: 1.5px solid rgba(251,113,133,0.35); }
  .score-num { font-size: 54px; font-weight: 800; }
  .align .score-num { color: #5eead4; }
  .fric .score-num { color: #fda4af; }
  .score-lbl { font-size: 22px; color: #e7e5e4; }
  .mid { display: grid; grid-template-columns: 420px 1fr; gap: 28px; align-items: center; margin-top: 14px; }
  .specs {
    border-radius: 24px; border: 1.5px solid rgba(255,255,255,0.1);
    background: rgba(255,255,255,0.035); padding: 26px 28px;
    display: flex; flex-direction: column; gap: 18px;
  }
  .spec-k { font-size: 17px; color: rgba(255,255,255,0.48); }
  .spec-v { font-size: 24px; font-weight: 600; color: #f5f5f4; margin-top: 3px; }
  .conflict {
    border-radius: 24px; border: 1.5px solid rgba(251,113,133,0.32);
    background: rgba(251,113,133,0.09); padding: 26px 32px;
  }
  .conflict-title { font-size: 21px; font-weight: 700; color: #fda4af; }
  .conflict-body { margin-top: 10px; font-size: 23px; line-height: 1.55; color: #f3f1ea; }
  .foot {
    display: flex; justify-content: space-between; align-items: center;
    border-top: 1px solid rgba(255,255,255,0.12); padding-top: 20px;
  }
  .url { font-size: 23px; font-weight: 700; color: #e6c67c; }
  .cta { font-size: 20px; color: rgba(255,255,255,0.65); }
</style>
</head>
<body>
  <div class="frame">
    <div>
      <div class="eyebrow">✦ 本元罗盘 ORIGINCOMPASS · 先天×后天人生说明书</div>
      <div class="pill">${spec.tag}</div>
      <h1>${archetype.title.zh}</h1>
      <div class="sub">${zhEl(archetype.subtitle.zh)}</div>

      <div class="scores">
        <div class="score-box align">
          <span class="score-lbl">先后天契合度</span>
          <span class="score-num">${alignmentScore}%</span>
        </div>
        <div class="score-box fric">
          <span class="score-lbl">隐性内耗指数</span>
          <span class="score-num">${frictionIndex}%</span>
        </div>
      </div>
    </div>

    <div class="mid">
      <div style="display:flex;flex-direction:column;align-items:center;">
        ${buildRadarSvg(radar)}
        <div style="font-size:16px;color:#d6d3d1;margin-top:-8px;">
          <span style="color:#e6c67c;">● 先天底盘</span> &nbsp;&nbsp;
          <span style="color:#38d9b9;">● 后天 ${res.acquired.mbti}</span>
        </div>
      </div>

      <div class="specs">
        <div>
          <div class="spec-k">东方八字四柱（真太阳时 ${bazi.trueSolarTime}）</div>
          <div class="spec-v">${bazi.pillars.year.ganZhi} · ${bazi.pillars.month.ganZhi} · ${bazi.pillars.day.ganZhi} · ${bazi.pillars.hour?.ganZhi ?? "—"}</div>
        </div>
        <div>
          <div class="spec-k">日主与后天命卦</div>
          <div class="spec-v">${bazi.dayMaster.label.zh.split("（")[0]} · ${bazi.mingGua.trigram.zh}</div>
        </div>
        <div>
          <div class="spec-k">西方星盘三巨头</div>
          <div class="spec-v">日${astrology.sun.signZh.replace("座", "")} · 月${astrology.moon.signZh.replace("座", "")} · 升${astrology.rising?.signZh.replace("座", "") ?? "—"}</div>
        </div>
        <div>
          <div class="spec-k">人类图太阳易经卦象</div>
          <div class="spec-v">第 ${astrology.solarGate.gate} 卦「${astrology.solarGate.hexagramZh}」</div>
        </div>
        <div>
          <div class="spec-k">生命灵数 × 2026 流年周期</div>
          <div class="spec-v">主命数 ${numerology.lifePath} 号 · 流年 ${numerology.personalYear}（${bazi.annualPillar.ganZhi}）</div>
        </div>
      </div>
    </div>

    <div class="conflict">
      <div class="conflict-title">头号内耗错位轴 · ${primaryConflict.label.zh}（先天 ${primaryConflict.innate} 分 vs 后天 ${primaryConflict.acquired} 分）</div>
      <div class="conflict-body">${zhEl(primaryConflict.diagnosis.zh)}</div>
    </div>

    <div class="foot">
      <div class="url">origin-compass-one.vercel.app</div>
      <div class="cta">30秒免费测出你的先天×后天五维雷达图 ↗</div>
    </div>
  </div>
</body>
</html>`;
}

const outDir = path.resolve(process.cwd(), "promo-cards");
fs.mkdirSync(outDir, { recursive: true });
const chromeBin = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

for (const spec of SAMPLES) {
  const htmlPath = path.join(outDir, spec.filename.replace(".png", ".html"));
  const pngPath = path.join(outDir, spec.filename);
  fs.writeFileSync(htmlPath, renderCardHtml(spec), "utf8");
  execFileSync(chromeBin, [
    "--headless=new",
    "--disable-gpu",
    "--hide-scrollbars",
    "--window-size=1080,1350",
    `--screenshot=${pngPath}`,
    `file://${htmlPath}`,
  ]);
  fs.unlinkSync(htmlPath);
  console.log("Generated:", pngPath);
}
