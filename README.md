# OriginCompass (本元罗盘)

**Live Demo:** https://origin-compass-one.vercel.app/

**Nature × Nurture Life Blueprint & Decision Compass** — 100% Zero-LLM-API bilingual (EN / 中文) web application.

## Core Features

- **Deterministic Cross-System Engine (<20ms, $0 API cost)**:
  - **Eastern BaZi & Bagua** (`lunar-javascript`): True Solar Time calibration, Four Pillars, Ten Gods, weighted Five Elements, Day Master strength, Ming Gua directions, and 2026 Annual Pillar synergy.
  - **Western Ephemeris & 64-Gate Solar I Ching** (`astronomy-engine`): NASA-grade Sun, Moon, Rising, Mercury, Venus, Mars, plus Rave Mandala 64-Gate Solar I Ching hexagram.
  - **Numerology**: Life Path (preserving 11/22/33) and Personal Year cycle (1–9).
  - **Nature vs. Nurture 5-Axis Radar**: Quantifies Alignment Score, Hidden Friction Index, Primary Tension diagnosis, and generates a 4-chapter Executive Playbook + printable PDF + Grounded Master Prompt.
- **30-Second Quick MBTI Quiz**: Built-in 8-question bilingual test for visitors who don't know their MBTI yet.
- **2-Person Compatibility Mode**: Romantic, Co-Founder, and Friendship cross-system synastry.
- **I Ching Decision Oracle**: Plum Blossom (梅花易数) 64-Hexagram casting with Ti-Yong momentum reading.
- **371 Pre-rendered Pages & SEO**: 192 MBTI × Zodiac pages (`/insights`), 160 BaZi Day Master × MBTI pages (`/bazi-mbti`), automatic `/sitemap.xml`, `/robots.txt`, and `/opengraph-image`.
- **Dual Automatic Payments**:
  - **Afdian (爱发电 · WeChat Pay & Alipay)**: `/api/afdian/status` stateless OpenAPI auto-verification (zero card keys).
  - **Creem (International Cards & Apple Pay)**: `/api/checkout`, `/api/checkout/verify`, and `/api/webhook/creem`.

## Local Development

```bash
export PATH="$HOME/.local/node/bin:$PATH"
npm install
npm run test:engine
npm run dev
```
