# OriginCompass (本元罗盘)

**Nature × Nurture Life Blueprint & Decision Compass** — Route A Overseas Bilingual (EN / 中文) MVP.

Combines deterministic **Eastern BaZi & Bagua** (`lunar-javascript`), **NASA-grade Western Astrology & 64-Gate Solar I Ching** (`astronomy-engine`), and **Numerology** against **Acquired MBTI** to quantify internal friction and output an actionable compass.

## Quick Start

```bash
# If Node is installed locally in ~/.local/node:
export PATH="$HOME/.local/node/bin:$PATH"

npm install
npm run test:engine   # Verify deterministic BaZi + Astrology + Synthesis engine
npm run dev           # Open http://localhost:3000
```

## Optional AI Narrative Enhancement

Copy `.env.example` to `.env.local` and fill in any OpenAI-compatible API key (DeepSeek, OpenAI, OpenRouter, Gemini):

```env
LLM_API_KEY=your-key
LLM_BASE_URL=https://api.deepseek.com/v1
LLM_MODEL=deepseek-chat
```

Without an API key, the app runs 100% locally using the built-in deterministic synthesis engine.

## Architecture

- `src/lib/engine/bazi.ts` — True Solar Time correction, Four Pillars, Weighted Five Elements, Day Master strength, Ming Gua Bagua directions, 2026 Annual Pillar synergy
- `src/lib/engine/astrology.ts` — Geocentric Sun, Moon, Ascendant (Rising), Mercury, Venus, Mars + Rave Mandala 64-Gate Solar I Ching mapping
- `src/lib/engine/numerology.ts` — Life Path (preserving 11/22/33), Birthday Number, Personal Year cycle
- `src/lib/engine/synthesis.ts` — 5-Axis Nature vs. Nurture projection, Alignment Score, Friction Index, Conflict Diagnosis & Action Compass
- `src/app/api/analyze/route.ts` — Validation, deterministic calculation, optional grounded LLM narrative
- `src/app/pricing`, `/terms`, `/privacy` — MoR compliance pages ready for Creem / Paddle review
