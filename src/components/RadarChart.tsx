"use client";

import React from "react";
import { Locale, RadarPoint } from "@/lib/engine/types";

interface RadarChartProps {
  data: RadarPoint[];
  locale: Locale;
}

export function RadarChart({ data, locale }: RadarChartProps) {
  const size = 320;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 104;
  const levels = [25, 50, 75, 100];
  const count = data.length;

  const angleFor = (idx: number) => -Math.PI / 2 + (idx * 2 * Math.PI) / count;

  const pointAt = (idx: number, value: number) => {
    const r = (Math.max(0, Math.min(100, value)) / 100) * maxR;
    const a = angleFor(idx);
    return {
      x: cx + r * Math.cos(a),
      y: cy + r * Math.sin(a),
    };
  };

  const polygonPoints = (values: number[]) =>
    values
      .map((v, i) => {
        const p = pointAt(i, v);
        return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      })
      .join(" ");

  const innatePoints = polygonPoints(data.map((d) => d.innate));
  const acquiredPoints = polygonPoints(data.map((d) => d.acquired));

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="h-auto w-full max-w-[330px] overflow-visible"
        role="img"
        aria-label="Nature vs Nurture 5-axis radar chart"
      >
        {/* Concentric web polygons */}
        {levels.map((lvl) => (
          <polygon
            key={lvl}
            points={polygonPoints(data.map(() => lvl))}
            fill="none"
            stroke="rgba(255,255,255,0.09)"
            strokeWidth="1"
          />
        ))}

        {/* Radial spokes */}
        {data.map((item, i) => {
          const outer = pointAt(i, 100);
          return (
            <line
              key={item.key}
              x1={cx}
              y1={cy}
              x2={outer.x}
              y2={outer.y}
              stroke="rgba(255,255,255,0.09)"
              strokeWidth="1"
            />
          );
        })}

        {/* Innate layer (Gold) */}
        <polygon
          points={innatePoints}
          fill="rgba(230, 198, 124, 0.22)"
          stroke="#e6c67c"
          strokeWidth="2.2"
        />

        {/* Acquired layer (Jade) */}
        <polygon
          points={acquiredPoints}
          fill="rgba(56, 217, 185, 0.18)"
          stroke="#38d9b9"
          strokeWidth="2.2"
          strokeDasharray="5 3"
        />

        {/* Data dots */}
        {data.map((d, i) => {
          const pIn = pointAt(i, d.innate);
          const pAc = pointAt(i, d.acquired);
          return (
            <g key={d.key}>
              <circle cx={pIn.x} cy={pIn.y} r="3.5" fill="#e6c67c" />
              <circle cx={pAc.x} cy={pAc.y} r="3.5" fill="#38d9b9" />
            </g>
          );
        })}

        {/* Axis labels */}
        {data.map((d, i) => {
          const p = pointAt(i, i === 0 ? 132 : 124);
          const anchor =
            Math.abs(p.x - cx) < 10 ? "middle" : p.x > cx ? "start" : "end";
          const yOffset = i === 0 ? -6 : 0;
          return (
            <g key={`${d.key}-lbl`}>
              <text
                x={p.x}
                y={p.y + yOffset}
                textAnchor={anchor}
                dominantBaseline="middle"
                className="fill-stone-200 text-[11px] font-medium"
              >
                {d.label[locale]}
              </text>
              <text
                x={p.x}
                y={p.y + yOffset + 13}
                textAnchor={anchor}
                dominantBaseline="middle"
                className="fill-stone-400 text-[10px]"
              >
                {d.innate} / {d.acquired}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Legend */}
      <div className="mt-2 flex items-center gap-5 text-xs text-stone-300">
        <span className="flex items-center gap-2">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#e6c67c]" />
          {locale === "en" ? "Innate Blueprint (Nature)" : "先天底盘（八字+星盘+灵数）"}
        </span>
        <span className="flex items-center gap-2">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#38d9b9]" />
          {locale === "en" ? "Acquired Persona (MBTI)" : "后天模式（MBTI）"}
        </span>
      </div>
    </div>
  );
}
