import { BilingualText, FiveElement, MBTIType, RadarAxisKey } from "../engine/types";

export interface DayMasterProfile {
  archetype: BilingualText;
  coreGift: BilingualText;
  shadowPattern: BilingualText;
  wealthLeverage: BilingualText;
  dailyRecharge: BilingualText;
}

export const DAY_MASTER_KB: Record<string, DayMasterProfile> = {
  甲: {
    archetype: { en: "Upward Pioneer (Yang Wood)", zh: "甲木 · 参天破局者" },
    coreGift: {
      en: "Natural builder who thrives when growing something from zero to one with clear ownership and long-term visibility.",
      zh: "天生的从 0 到 1 拓荒者，只要方向清晰且掌握主导权，就能持续向上生长并撑起大局。",
    },
    shadowPattern: {
      en: "Rigid pride under stress—refusing to pivot or delegate even when the current soil has gone dry.",
      zh: "高压下容易死扛硬撑、不愿低头借力，明知当前赛道已枯竭仍因责任感或面子拒绝及时转向。",
    },
    wealthLeverage: {
      en: "Own equity, IP, or flagship products rather than selling fragmented hourly labor.",
      zh: "适合做自有产品、个人 IP、长期股权或核心资产积累，极不适合靠出卖零散工时换小钱。",
    },
    dailyRecharge: {
      en: "Morning sunlight walks, solo strategic journaling, and pruning 1 low-value obligation every Friday.",
      zh: "晨间户外快走、独立复盘写作，以及每周五主动砍掉 1 件低回报消耗项。",
    },
  },
  乙: {
    archetype: { en: "Strategic Connector (Yin Wood)", zh: "乙木 · 柔韧织网者" },
    coreGift: {
      en: "High adaptability, aesthetic sensitivity, and the rare ability to grow rapidly by partnering with stronger platforms or ecosystems.",
      zh: "极强的顺势借力与生态链接能力，审美敏锐，懂得依托大平台或优质搭档实现四两拨千斤的跃迁。",
    },
    shadowPattern: {
      en: "Over-accommodating others' agendas until you lose sight of your own core root.",
      zh: "容易为了维持体面或照顾他人情绪而过度妥协，导致精力被无数小事缠绕、失去主线。",
    },
    wealthLeverage: {
      en: "Ecosystem curation, advisory, content/brand bridges, and affiliate or partnership-driven revenue.",
      zh: "适合做生态整合、内容/品牌赋能、高净值连接、代理分销或轻资产合伙变现。",
    },
    dailyRecharge: {
      en: "Protected quiet evenings with zero social obligations and clear written boundaries on scope.",
      zh: "每周留出完全免打扰的独处夜晚，并用书面规则提前界定合作边界。",
    },
  },
  丙: {
    archetype: { en: "Radiant Catalyst (Yang Fire)", zh: "丙火 · 烈日点燃者" },
    coreGift: {
      en: "Magnetic visibility, rapid momentum, and the power to rally people and markets around a vivid narrative.",
      zh: "自带聚光灯与感染力，擅长用鲜明观点、故事和热情迅速点燃市场与团队势能。",
    },
    shadowPattern: {
      en: "Boom-and-bust burnout—sprinting at 120% in public while neglecting quiet backend systems and sleep.",
      zh: "典型脉冲式耗竭：台前 120% 疯狂燃烧，忽视后台系统搭建与睡眠恢复，容易突然情绪宕机。",
    },
    wealthLeverage: {
      en: "Public-facing distribution, media/creator leverage, high-energy launches, and brand storytelling.",
      zh: "最适合做公域流量放大、自媒体/内容杠杆、产品首发造势与高传播度品牌。",
    },
    dailyRecharge: {
      en: "Strict screen-off cooldown 60 minutes before sleep and partnering with a calm systems-minded finisher.",
      zh: "睡前 60 分钟强制断屏降温，并寻找冷静细致的执行搭档承接你的创意落地。",
    },
  },
  丁: {
    archetype: { en: "Focused Alchemist (Yin Fire)", zh: "丁火 · 幽微洞察师" },
    coreGift: {
      en: "Laser-sharp psychological perception, taste, and the ability to illuminate niche problems others overlook.",
      zh: "拥有手术刀般的洞察力与高级审美，擅长在细分冷门赛道里点燃精准需求，直击人心。",
    },
    shadowPattern: {
      en: "Internalized rumination—absorbing unspoken tension and overthinking small signals late at night.",
      zh: "思虑过重且习惯向内消化，深夜容易反复咀嚼细节和他人微表情，造成隐性精神内耗。",
    },
    wealthLeverage: {
      en: "High-margin niche products, specialized consulting, design/craftsmanship, and deep analytical content.",
      zh: "适合高毛利细分小众产品、深度专业写作、设计/体验打磨或高客单精品服务。",
    },
    dailyRecharge: {
      en: "Low-noise deep-work blocks and externalizing thoughts onto paper instead of looping mentally.",
      zh: "保持低噪音深度工作块，把脑中反复盘旋的念头直接写下来外化清空。",
    },
  },
  戊: {
    archetype: { en: "Mountain Architect (Yang Earth)", zh: "戊土 · 稳重筑局者" },
    coreGift: {
      en: "Unshakable credibility, big-picture containment, and the patience to build durable platforms that compound over years.",
      zh: "极强的信用背书与承载格局，沉得住气，擅长搭建经得起周期考验的稳健平台与资产。",
    },
    shadowPattern: {
      en: "Inertia and slow reaction—waiting too long for total certainty while agile competitors test the market.",
      zh: "容易陷入惯性与迟缓，总想等万事俱备才出手，结果错过窗口期或被小步快跑的对手抢先。",
    },
    wealthLeverage: {
      en: "Trust-based platforms, recurring infrastructure, real-world assets, and long-horizon B2B systems.",
      zh: "适合重信任沉淀的长期生意、稳定现金流订阅系统、实体/供应链整合或高复利基建。",
    },
    dailyRecharge: {
      en: "Time-boxed 7-day micro-experiments to break perfectionism and regular physical strength training.",
      zh: "强迫自己用“7 天最小试错”打破观望惯性，配合规律力量训练激活行动力。",
    },
  },
  己: {
    archetype: { en: "Fertile Synthesizer (Yin Earth)", zh: "己土 · 细腻统筹者" },
    coreGift: {
      en: "Nuanced resource orchestration, practical empathy, and turning messy raw ideas into usable everyday value.",
      zh: "极佳的精细统筹与落地转化力，能把天马行空的想法揉成普通人真正用得上的实用方案。",
    },
    shadowPattern: {
      en: "Becoming everyone's emotional or operational dumping ground while underpricing your own contribution.",
      zh: "容易沦为团队或关系里的“万能兜底人”，操心太多琐事却严重低估自己的核心报价。",
    },
    wealthLeverage: {
      en: "Curated toolkits, community operations, workflow optimization, and practical consumer micro-SaaS.",
      zh: "适合实用型效率工具、精细化社群运营、流程托管与高频刚需的消费级产品。",
    },
    dailyRecharge: {
      en: "Weekly scope audit: stop doing invisible favors that aren't tied to your top 2 goals.",
      zh: "每周做一次精力审计，果断停掉与你前 2 个核心目标无关的隐形杂事。",
    },
  },
  庚: {
    archetype: { en: "Forged Strategist (Yang Metal)", zh: "庚金 · 果决破冰者" },
    coreGift: {
      en: "Decisive execution, structural clarity, and the courage to cut dead weight and overhaul broken systems.",
      zh: "自带锋芒与决断力，擅长快刀斩乱麻、重构低效流程，在竞争激烈的战场里杀出重围。",
    },
    shadowPattern: {
      en: "Treating nuance and human pacing like obstacles—creating avoidable friction with overly blunt delivery.",
      zh: "容易把人情与节奏当成低效障碍，表达过于直接锋利，在不需要硬碰硬的地方树敌或内耗。",
    },
    wealthLeverage: {
      en: "Turnaround execution, competitive sales/trading, engineering tools, and high-stakes decision systems.",
      zh: "适合硬核工程工具、效率降本增效产品、强结果导向的商业变现与博弈型赛道。",
    },
    dailyRecharge: {
      en: "High-intensity physical release plus deliberately adding 10 seconds of empathy before tough feedback.",
      zh: "规律高强度运动释放锋芒，给出犀利建议前刻意留 10 秒换位缓冲。",
    },
  },
  辛: {
    archetype: { en: "Precision Refiner (Yin Metal)", zh: "辛金 · 极致精雕师" },
    coreGift: {
      en: "Exquisite taste, high standards, and the eye to spot subtle flaws and polish products into premium gems.",
      zh: "拥有极高审美标准与品控嗅觉，能把平庸产品打磨出令人一眼惊艳的精致溢价感。",
    },
    shadowPattern: {
      en: "Perfectionist paralysis and hypersensitivity to criticism—delaying launch because it isn't flawless.",
      zh: "完美主义拖延与对差评过度敏感，常因为细节还没到 100 分而迟迟不敢上线收钱。",
    },
    wealthLeverage: {
      en: "Premium boutique brands, UI/UX excellence, curated luxury/aesthetic niches, and quality-first SaaS.",
      zh: "适合走高颜值精品路线、体验溢价型独立产品、审美消费品或高客单垂直工具。",
    },
    dailyRecharge: {
      en: "Ship v1 at 80% polish on a fixed deadline, then iterate based on real paying user feedback.",
      zh: "给自己设死线：做到 80 分就先上线收反馈，把打磨热情留给已经验证付费的功能。",
    },
  },
  壬: {
    archetype: { en: "Oceanic Visionary (Yang Water)", zh: "壬水 · 宏大奔流者" },
    coreGift: {
      en: "Expansive intelligence, cross-border perspective, and the agility to spot macro waves before others notice.",
      zh: "格局开阔、思维跳跃且极具全球视野，擅长敏锐捕捉跨领域大势与信息差红利。",
    },
    shadowPattern: {
      en: "Scattered momentum—starting 5 ambitious rivers at once and abandoning them before building a dam.",
      zh: "势能容易发散失控：同时开 5 个宏大坑却缺乏收口与留存机制，导致流量和精力白白流失。",
    },
    wealthLeverage: {
      en: "Cross-border arbitrage, scalable digital distribution, AI/information leverage, and multi-market products.",
      zh: "天生适合出海业务、跨市场信息差、全球化数字产品与高杠杆流量分发。",
    },
    dailyRecharge: {
      en: "Enforce a strict 'max 2 active projects' dam so your ideas actually compound into cash flow.",
      zh: "给自己筑一道“同时最多推进 2 个项目”的堤坝，把澎湃灵感锁成真实复利现金流。",
    },
  },
  癸: {
    archetype: { en: "Intuitive Strategist (Yin Water)", zh: "癸水 · 灵动渗透者" },
    coreGift: {
      en: "Subtle pattern recognition, quiet persistence, and effortlessly reading between the lines of people and trends.",
      zh: "润物细无声的顶级感知力，善于从细微线索洞察人性与趋势，以柔克刚、精准渗透。",
    },
    shadowPattern: {
      en: "Over-analyzing from the sidelines and absorbing surrounding anxiety without clear energetic boundaries.",
      zh: "容易在场外过度推演却迟迟不下场，且极易被环境和他人的负面情绪悄悄吸干电量。",
    },
    wealthLeverage: {
      en: "Psychology/insight products, research-backed niches, subtle persuasion copy, and quiet high-margin SaaS.",
      zh: "适合洞察/心理/认知类数字产品、深度调研驱动的小众刚需工具与高转化文案变现。",
    },
    dailyRecharge: {
      en: "Information fasting (limit doomscrolling) and turning 1 intuition per week into a shipped asset.",
      zh: "定期信息断食减少焦虑吸收，并强迫自己每周把 1 个直觉落地成可见的上线资产。",
    },
  },
};

export const ELEMENT_CAREER_KB: Record<FiveElement, BilingualText> = {
  Wood: {
    en: "Growth, education, publishing, product building, wellness, sustainability, and early-stage ventures.",
    zh: "增长破局、教育知识、内容出版、0-1 产品创造、大健康与早期创新项目。",
  },
  Fire: {
    en: "AI/media visibility, marketing, creator economy, entertainment, branding, community leadership, and public speaking.",
    zh: "AI/内容传播、视觉与品牌营销、自媒体杠杆、情绪娱乐产品与聚光灯型业务。",
  },
  Earth: {
    en: "Platforms, operations, trust-driven marketplaces, real assets, data storage, consulting frameworks, and community stewardship.",
    zh: "平台搭建、供应链与运营沉淀、重信任服务、数据库/知识库与长期复利资产。",
  },
  Metal: {
    en: "Software engineering, fintech, analytics, legal/compliance tools, precision hardware, and high-margin efficiency SaaS.",
    zh: "硬核软件工程、金融/效率分析工具、规则系统、自动化降本 SaaS 与精品品控。",
  },
  Water: {
    en: "Cross-border commerce, global SaaS, research, psychology, logistics, strategy, and fluid information networks.",
    zh: "跨境出海、全球化数字产品、深度咨询/心理学、流量分发与高流动性信息网络。",
  },
};

export interface QuarterlyPlan {
  q1: BilingualText;
  q2: BilingualText;
  q3: BilingualText;
  q4: BilingualText;
}

export const PERSONAL_YEAR_QUARTERLY_KB: Record<number, QuarterlyPlan> = {
  1: {
    q1: { en: "Define your flagship bet and ship a minimal v1 in public.", zh: "Q1（立局）：锁定全年头号主线，用最小成本把 v1 推向真实市场。" },
    q2: { en: "Collect brutally honest user feedback and refine positioning.", zh: "Q2（校准）：密集收集首批用户真实反馈，果断砍掉伪需求、锐化卖点。" },
    q3: { en: "Double down on the single acquisition channel showing organic pull.", zh: "Q3（放量）：把精力全压在已经跑出自然流量的那 1 个获客渠道。" },
    q4: { en: "Lock in recurring revenue habits and document your repeatable playbook.", zh: "Q4（定型）：固化收款与交付流程，为明年扩张打好底座。" },
  },
  2: {
    q1: { en: "Audit key relationships, mentors, and complementary partners.", zh: "Q1（结盟）：盘点能与你优势互补的核心搭档、渠道或贵人资源。" },
    q2: { en: "Polish product quality, onboarding, and retention without rushing.", zh: "Q2（打磨）：沉心优化产品体验与留存，不盲目追求表面热闹。" },
    q3: { en: "Co-create or cross-promote with adjacent creators and communities.", zh: "Q3（借势）：通过联名合作、社区共建或互推实现低成本破圈。" },
    q4: { en: "Harvest trust-based referrals and prepare for next year's visibility spike.", zh: "Q4（蓄势）：沉淀口碑复购与私域资产，迎接下一年的高曝光周期。" },
  },
  3: {
    q1: { en: "Commit to a visible public publishing cadence (content = distribution).", zh: "Q1（发声）：建立高频公域输出节奏（小红书/X/Reddit），用内容换精准流量。" },
    q2: { en: "Package your core insight into shareable cards, templates, or mini-tools.", zh: "Q2（裂变）：把核心价值做成一眼想转发的卡片、模板或轻工具。" },
    q3: { en: "Avoid shiny-object distraction—monetize the attention you already earned.", zh: "Q3（变现）：克制开太多新坑的冲动，先把已经吸引来的流量做成付费闭环。" },
    q4: { en: "Archive your top-performing narratives into evergreen SEO/lead magnets.", zh: "Q4（沉淀）：把爆款内容沉淀为长期自动吸客的 SEO 页面或引流钩子。" },
  },
  4: {
    q1: { en: "Build disciplined weekly operating rhythms and clean technical/financial foundations.", zh: "Q1（筑基）：建立稳定的周节奏，理顺技术架构、合规与收款底座。" },
    q2: { en: "Automate repetitive bottlenecks so output no longer depends on willpower.", zh: "Q2（提效）：把重复劳动自动化/模板化，不再靠硬熬维持运转。" },
    q3: { en: "Test pricing tiers and upsells with structured A/B discipline.", zh: "Q3（增厚）：系统性测试客单价与加购项（如合盘/进阶包），抬高单客毛利。" },
    q4: { en: "Review unit economics and enter next year's expansion cycle debt-free.", zh: "Q4（验收）：核算投入产出比，轻装迎接明年的变动突破期。" },
  },
  5: {
    q1: { en: "Run 2–3 bold, time-boxed experiments in new markets or formats.", zh: "Q1（破界）：在出海/新形式上发起 2~3 个有明确止损线的快速试水。" },
    q2: { en: "Kill the weakest experiment quickly and pivot capital/time to the breakout winner.", zh: "Q2（换轨）：果断放弃数据平平的方向，把全部火力转向已现爆相的赢家。" },
    q3: { en: "Embrace geographic, audience, or channel expansion—break out of your comfort bubble.", zh: "Q3（拓维）：主动打破舒适圈，尝试跨语种、跨平台或新人群破圈。" },
    q4: { en: "Stabilize your biggest breakthrough so freedom turns into durable leverage.", zh: "Q4（收拢）：把今年最大的突破固化成稳定系统，避免变动过头失去根基。" },
  },
  6: {
    q1: { en: "Focus on depth over breadth: serve your highest-conviction audience deeply.", zh: "Q1（深耕）：重质不重量，把最核心那一撮高付费人群服务到极致。" },
    q2: { en: "Upgrade brand aesthetics, trust signals, and customer experience.", zh: "Q2（提质）：升级视觉高级感、信任背书与交付细节，拉高溢价空间。" },
    q3: { en: "Rebalance work and personal commitments before fatigue erodes judgment.", zh: "Q3（平衡）：主动校准工作与家庭/健康边界，防止因过度承担而透支。" },
    q4: { en: "Turn satisfied buyers into ambassadors through referral or bundle offers.", zh: "Q4（复利）：用组合包或推荐机制把老客户转化为长期口碑引擎。" },
  },
  7: {
    q1: { en: "Step back from noise to audit what truly compounds vs. what merely looks busy.", zh: "Q1（复盘）：抽离外界喧嚣，冷静分辨哪些事真有复利、哪些只是伪忙碌。" },
    q2: { en: "Invest deeply in one high-moat skill, algorithm, or proprietary dataset.", zh: "Q2（修内功）：把核心精力投入到 1 项别人抄不走的硬核壁垒或专属数据资产上。" },
    q3: { en: "Publish authoritative, high-depth insights rather than chasing viral fluff.", zh: "Q3（立权威）：输出高密度深度内容建立专业话语权，吸引高价值精准客户。" },
    q4: { en: "Design your bold commercial blueprint for next year's Harvest (Year 8) cycle.", zh: "Q4（布大局）：为明年“8 号收获变现大年”提前排好产品与变现矩阵。" },
  },
  8: {
    q1: { en: "Set clear revenue targets and optimize conversion funnels from day one.", zh: "Q1（冲营收）：直接以现金流和转化率为北极星，打通高转化付费漏斗。" },
    q2: { en: "Raise prices or introduce premium tiers backed by undeniable value.", zh: "Q2（提客单）：敢于上调定价或推出高毛利旗舰包，放大商业杠杆。" },
    q3: { en: "Scale proven acquisition systematically while guarding cash reserves.", zh: "Q3（扩规模）：在验证正 ROI 的前提下系统放大流量，同时严守现金流安全垫。" },
    q4: { en: "Secure tangible gains and decide what legacy projects to sunset next year.", zh: "Q4（落袋）：把年度红利真正落袋为安，提前列好明年需要断舍离的清单。" },
  },
  9: {
    q1: { en: "Audit every active project, subscription, and draining obligation—start sunsetting.", zh: "Q1（清盘）：全面盘点手头项目与消耗关系，果断关停跑不出来的鸡肋项。" },
    q2: { en: "Package past experience into reusable templates, open-source assets, or courses.", zh: "Q2（提炼）：把过往踩过的坑与积累打包成可复用资产，让旧周期发挥余热。" },
    q3: { en: "Give yourself space to imagine the next 9-year chapter without rushing to fill the void.", zh: "Q3（留白）：刻意留出空白期，允许新灵感自然浮现，别因焦虑胡乱填满日程。" },
    q4: { en: "Quietly prototype the flagship seed you will launch in next year's Year 1.", zh: "Q4（备种）：悄悄打磨下一轮 9 年新周期的头号种子项目，蓄满势能。" },
  },
};

export interface FrictionProtocol {
  suppressedSteps: BilingualText[];
  overclockedSteps: BilingualText[];
}

export const FRICTION_PLAYBOOKS_KB: Record<RadarAxisKey, FrictionProtocol> = {
  drive: {
    suppressedSteps: [
      { en: "Claim one autonomous 90-minute 'owner sprint' every morning before checking messages.", zh: "每天早上看消息前，先锁定 90 分钟完全由你拍板的「主权推进块」。" },
      { en: "Replace passive consensus-seeking with a concrete proposal + 48-hour default-yes deadline.", zh: "停止反复征求所有人同意，改成“给出具体方案 + 48 小时默认执行”。" },
      { en: "Track shipped outputs per week instead of hours spent pleasing stakeholders.", zh: "用“每周真实上线交付数”替代“每天坐班时长”来衡量成就感。" },
    ],
    overclockedSteps: [
      { en: "Schedule 2 non-negotiable zero-goal evenings per week to downshift nervous-system tension.", zh: "每周强制留出 2 个“无目标、无打卡”的彻底放空夜晚，给神经系统降频。" },
      { en: "Delegate or automate 1 recurring operational chore every two weeks.", zh: "每两周强制外包或自动化 1 项重复琐事，别把意志力耗在低杠杆杂活上。" },
      { en: "Filter new goals through a strict 'hell yes or no' rule—cap active projects at 2.", zh: "对新机会执行严苛减法：同时推进的项目死锁在 2 个以内。" },
    ],
  },
  structure: {
    suppressedSteps: [
      { en: "Install one lightweight weekly scoreboard (3 KPIs max) so your natural order has a home.", zh: "只建 1 张极简周记分牌（最多 3 个核心指标），给你的先天秩序感一个安放处。" },
      { en: "Batch creative chaos into specific days and protect one 'systems & cleanup' afternoon.", zh: "把发散探索集中到固定几天，每周留 1 个下午专门整理系统与复盘。" },
      { en: "Document repeatable checklists for tasks you do more than twice.", zh: "凡是重复做超过 2 次的动作，立刻沉淀成 SOP 清单减少心智摩擦。" },
    ],
    overclockedSteps: [
      { en: "Deliberately ship one 'imperfect 80% draft' per week to break rigid over-planning.", zh: "每周刻意发布 1 个“80 分不完美版本”，打破过度规划带来的窒息感。" },
      { en: "Leave 20% of your weekly calendar completely unscheduled for serendipity and recovery.", zh: "每周日程强行留白 20% 不排任何任务，给灵感和意外留呼吸缝隙。" },
      { en: "Ask 'what if this were easy?' whenever your to-do list grows past 5 items.", zh: "当待办清单超过 5 条时停下来问自己：如果这件事只能花 1/3 力气，核心动作是什么？" },
    ],
  },
  expression: {
    suppressedSteps: [
      { en: "Publish 2 short, unfiltered ideas per week (notes, visuals, or micro-demos) without waiting for permission.", zh: "每周公开发布 2 条不加过度修饰的真实观点或小作品，重新接通你的表达阀门。" },
      { en: "Carve out a side canvas (blog, indie product, or visual journal) where your natural voice sets the rules.", zh: "开辟一块完全由你定规则的自留地（独立项目/专栏/小红书），不再只按外界模板说话。" },
      { en: "Notice when you self-censor out of habit—speak the core truth in 1 clean sentence.", zh: "觉察自己习惯性“算了不说了”的瞬间，试着用 1 句克制但真实的话表达立场。" },
    ],
    overclockedSteps: [
      { en: "Switch from constant real-time posting to batched creation so you aren't performing 24/7.", zh: "把实时高频刷存在感改成“集中批量创作 + 定时发布”，拒绝 24 小时在线表演。" },
      { en: "Protect silent intake hours (reading, walking, solitude) to refill creative depth.", zh: "保护高质量静默输入时间（深读、散步、独处），防止只输出不进货导致掏空。" },
      { en: "Measure resonance and conversion quality rather than vanity impressions.", zh: "关注真实共鸣与付费转化，不再被表层点赞波动绑架情绪。" },
    ],
  },
  empathy: {
    suppressedSteps: [
      { en: "Do a 3-minute somatic check-in before big choices: 'Does my body expand or tighten around this?'", zh: "重大决策前花 3 分钟感受身体直觉：想到这个选项时，胸口是舒展还是发紧？" },
      { en: "Invest time in 1–2 high-trust relationships where you can drop the purely rational mask.", zh: "维护 1~2 段无需端着理性面具的深度关系，让被压抑的情感需求有出口。" },
      { en: "Use your hidden sensitivity as a product/user-research superpower rather than hiding it.", zh: "把你敏锐的共情力转化为洞察用户痛点的武器，而不是当成软肋藏起来。" },
    ],
    overclockedSteps: [
      { en: "Pause before absorbing someone else's urgency: ask 'Is this actually mine to carry?'", zh: "在接住别人焦虑前先停 5 秒问自己：这真是我的责任，还是我在习惯性过度共情？" },
      { en: "Set clear response windows for messages so you stop bleeding attention all day.", zh: "给消息回复设固定时间窗，不再全天候秒回消耗情绪电量。" },
      { en: "Pair every empathetic 'yes' with a concrete boundary on time, scope, or compensation.", zh: "每一次出于善意答应帮忙，都明确附上时间、范围或回报边界。" },
    ],
  },
  exploration: {
    suppressedSteps: [
      { en: "Run a dedicated 'Discovery Friday' block (2 hours) to test new tools, markets, or wild hypotheses.", zh: "每周五固定划出 2 小时“探索窗口”，专用来试玩新工具、看新市场或验证大胆脑洞。" },
      { en: "Change your physical environment once a week—novel inputs rapidly unlock dormant creativity.", zh: "每周至少换 1 次工作/散步环境，新鲜感官输入能瞬间唤醒沉睡的破局力。" },
      { en: "Treat career moves as reversible experiments rather than permanent life sentences.", zh: "把职业或副业尝试当成可逆的“小实验”，卸下“一步错步步错”的沉重包袱。" },
    ],
    overclockedSteps: [
      { en: "Impose a 30-day 'no new ideas' freeze until your current top bet reaches real users.", zh: "给自己设 30 天“禁止开新坑”冷静期，直到手头头号项目真正送到用户手里。" },
      { en: "Keep a 'Parking Lot' doc for exciting ideas so your brain lets go without switching tracks.", zh: "建一个“灵感停车场”文档，好点子先记下来不立刻开工，保住主线推进深度。" },
      { en: "Pair up with an execution-oriented partner or strict milestone calendar.", zh: "为每个探索项目绑死里程碑日期，或与偏 J 型执行搭档合作收口。" },
    ],
  },
};

export const MBTI_COMPLEMENT_KB: Record<MBTIType, BilingualText> = {
  INTJ: { en: "Best paired with ENFP/ENTP catalysts for distribution, or ESTJ operators for heavy execution.", zh: "最佳互补搭档：ENFP/ENTP 破圈传播型，或 ESTJ 强落地执行型。" },
  INTP: { en: "Best paired with ENTJ/ESTJ finishers who turn your sharp frameworks into shipped revenue.", zh: "最佳互补搭档：ENTJ/ESTJ 强收口型，把你的绝妙框架变成真实营收。" },
  ENTJ: { en: "Best paired with INFP/INFJ human-insight partners or INTP deep-research architects.", zh: "最佳互补搭档：INFP/INFJ 深度洞察型，或 INTP 底层架构研究型。" },
  ENTP: { en: "Best paired with ISTJ/INTJ anchors who stabilize operations while you open new markets.", zh: "最佳互补搭档：ISTJ/INTJ 稳健锚定型，在你对外破局时稳住交付底盘。" },
  INFJ: { en: "Best paired with ENTP/ESTP action sparks who pull vision rapidly into real-world testing.", zh: "最佳互补搭档：ENTP/ESTP 快速行动派，把你的深邃洞见迅速推入现实验证。" },
  INFP: { en: "Best paired with ENTJ/ESTJ builders who structure and monetize your original taste.", zh: "最佳互补搭档：ENTJ/ESTJ 商业建构派，帮你把独特审美与同理心做成高变现系统。" },
  ENFJ: { en: "Best paired with ISTP/INTJ calm strategists who keep decisions objective and lean.", zh: "最佳互补搭档：ISTP/INTJ 冷静策略派，帮你在高频链接中守住利润与理性边界。" },
  ENFP: { en: "Best paired with ISTJ/INTJ systems builders who turn your viral energy into recurring assets.", zh: "最佳互补搭档：ISTJ/INTJ 系统建构派，把你的爆款感染力沉淀为持续复利资产。" },
  ISTJ: { en: "Best paired with ENFP/ENTP storytellers who amplify your rock-solid delivery to wider markets.", zh: "最佳互补搭档：ENFP/ENTP 创意叙事派，把你极靠谱的交付能力放大到更大市场。" },
  ISFJ: { en: "Best paired with ENTP/ENTJ growth drivers who help you price boldly and scale beyond manual care.", zh: "最佳互补搭档：ENTP/ENTJ 增长驱动派，带你跳出纯手工苦干、勇敢提升商业杠杆。" },
  ESTJ: { en: "Best paired with INFP/INTP lateral thinkers who spot non-obvious product innovations.", zh: "最佳互补搭档：INFP/INTP 跨界创新派，为你提供跳出传统套路的差异化破局点。" },
  ESFJ: { en: "Best paired with INTJ/ISTP technical architects who automate what your community loves.", zh: "最佳互补搭档：INTJ/ISTP 技术架构派，把你最懂的人情与社群需求做成自动化产品。" },
  ISTP: { en: "Best paired with ENFJ/ENTJ communicators who package and market your hands-on mastery.", zh: "最佳互补搭档：ENFJ/ENTJ 商业包装派，把你极强的动手硬实力卖成高溢价产品。" },
  ISFP: { en: "Best paired with ENTJ/ESTJ commercial organizers who scale your authentic craft and aesthetic.", zh: "最佳互补搭档：ENTJ/ESTJ 商业统筹派，把你独一无二的审美手感放大成品牌。" },
  ESTP: { en: "Best paired with INFJ/INTJ long-horizon planners who convert fast wins into compounding moats.", zh: "最佳互补搭档：INFJ/INTJ 长期规划派，帮你把快节奏胜仗沉淀成长期护城河。" },
  ESFP: { en: "Best paired with ISTJ/INTJ backend builders who capture and monetize the attention you attract.", zh: "最佳互补搭档：ISTJ/INTJ 后台基建派，承接并变现你天然吸引来的海量注意力。" },
};
