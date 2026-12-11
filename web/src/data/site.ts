import capacityData from '../../../ops/CAPACITY.json';

export const CAPACITY = capacityData;

export const SITE = {
  name: 'L⁰ labs',
  legalName: 'level0 labs',
  url: 'https://level0labs.dev',
  email: 'sahl@level0labs.dev',
  whatsapp: {
    display: '+91 9562684814',
    e164: '+91-9562684814',
    url: 'https://wa.me/919562684814',
  },
  social: {
    github: 'https://github.com/mohdsahlpa',
    linkedin: 'https://www.linkedin.com/in/mohdsahl/',
  },
  motto: 'zero layers. pure signal.',
  secondaryStatement: 'quiet systems. undeniable proof.',
  title: 'L⁰ labs (level0 labs) · software, systems, web & ai lab',
  description:
    'engineering-led technology lab for custom software, systems & infra, security engineering, websites, online stores, and original lab products.',
  principal: {
    name: 'sahl',
    title: 'principal & founder',
    city: 'thrissur',
    region: 'kerala',
    country: 'IN',
    coordinates: '10.5276°n 76.2144°e',
  },
  primaryCta: 'initiate a briefing',
} as const;

export type LifecycleStatus = 'deployed' | 'field prototype' | 'prototype' | 'internal r&d';
export type FieldLogTrack = 'client build' | 'lab product';

export const STATUS_COLOR_CLASS: Record<LifecycleStatus, string> = {
  deployed: 'text-status-deployed',
  'field prototype': 'text-status-prototype',
  prototype: 'text-status-prototype',
  'internal r&d': 'text-status-rd',
};

export const TRACK_BADGE_CLASS: Record<FieldLogTrack, string> = {
  'client build':
    'rounded-[2px] border border-oxide/55 bg-oxide/10 px-2 py-0.5 font-medium text-oxide',
  'lab product':
    'rounded-[2px] border border-border-dark-strong bg-graphite/70 px-2 py-0.5 text-ink-dark',
};

export function fieldLogAnchorId(id: string): string {
  return id.toLowerCase().replace('⁰', '0');
}

export interface CommercialTrack {
  code: string;
  name: string;
  outcome: string;
  deliverable: string;
  scopeTag: string;
}

export interface Division {
  index: string;
  name: string;
  shortTag: string;
  status: 'active' | 'upcoming';
  href?: string;
  summary: string;
  deliverables: string[];
  tracks?: CommercialTrack[];
  proofRef?: string;
}

export const DISCIPLINES: Division[] = [
  {
    index: '00',
    name: 'L⁰ engineering',
    shortTag: 'web & commerce · software · infra & networking · iot',
    status: 'active',
    summary:
      'direct client engineering packaged into four clear commercial tracks — from fast conversion websites and storefronts to custom operational software, cloud/network infrastructure, and iot hardware tools.',
    deliverables: [
      'fast landing pages, company websites, and online stores (shopify or custom) on cloudflare edge',
      'custom web, desktop, mobile, and backend software with ai-assisted workflow automations & cad plugins',
      'system architecture design, server/cloud infra management, networking setup & hardened deployment pipelines',
      'electronics & iot project assistance, embedded/sensor pipelines, offline shop-floor apps & qr/thermal hardware',
    ],
    tracks: [
      {
        code: '00.a',
        name: 'web & commerce',
        outcome:
          'conversion-ready sites & storefronts that load sub-second with zero tracker bloat.',
        deliverable: 'landing pages, company websites, shopify or custom stores on cloudflare edge',
        scopeTag: 'landing page',
      },
      {
        code: '00.b',
        name: 'software & automation',
        outcome: 'eliminate repetitive manual ops, spreadsheets, and multi-hour drafting work.',
        deliverable: 'custom web/desktop apps, ai-assisted workflows, apis & autocad .net plugins',
        scopeTag: 'custom software',
      },
      {
        code: '00.c',
        name: 'systems & infrastructure',
        outcome: 'resilient deployments, clean dns/tunnels, and hardened linux/cloud architecture.',
        deliverable: 'server/cloud infra management, networking setup, ci/cd & observability',
        scopeTag: 'infra & iot',
      },
      {
        code: '00.d',
        name: 'iot & field hardware',
        outcome:
          'reliable shop-floor & sensor systems built to work offline under real factory conditions.',
        deliverable: 'embedded/iot telemetry, offline android apps & qr/thermal label pipelines',
        scopeTag: 'infra & iot',
      },
    ],
    proofRef: 'L⁰-002',
  },
  {
    index: '01',
    name: 'L⁰ research',
    shortTag: 'applied ai · local-first engines · original lab products',
    status: 'active',
    summary:
      'internal research and original product development focused on browser-native webassembly engines, local voice/ai agents, and practical standalone software ip.',
    deliverables: [
      'browser-local duckdb-wasm and opfs streaming tools running with zero cloud data upload',
      'local python voice and workflow agents powered by onnx runtime and piper tts',
      'research-led product prototypes engineered in-house from first principles',
    ],
    proofRef: 'L⁰-004',
  },
  {
    index: '02',
    name: 'L⁰ cybersecurity',
    shortTag: 'upcoming division',
    status: 'upcoming',
    href: '/security',
    summary: 'upcoming division of L⁰ labs.',
    deliverables: [],
  },
  {
    index: '03',
    name: 'L⁰ intelligence',
    shortTag: 'upcoming division',
    status: 'upcoming',
    href: '/intelligence',
    summary: 'upcoming division of L⁰ labs.',
    deliverables: [],
  },
];

export interface FieldLogItem {
  id: string;
  title: string;
  track: FieldLogTrack;
  division: string;
  status: LifecycleStatus;
  attribution: string;
  problem: string;
  approach: string;
  outcome: string;
  summary: string;
  constraints: string;
  verification: string;
  stack: string[];
  repoUrl?: string;
  liveUrl?: string;
  programmingLanguage?: string[];
  runtimePlatform?: string;
}

export const FIELD_LOG: FieldLogItem[] = [
  {
    id: 'L⁰-002',
    title: 'serah gold · live bullion commerce & bilingual conversion site',
    track: 'client build',
    division: '00 / L⁰ engineering',
    status: 'deployed',
    attribution: 'serah gold · precious metals & bullion desk',
    problem:
      'bullion & pledged-gold buyers checking mobile prices needed instant rate clarity in english and malayalam and a frictionless way to lock desk quotes without calling blindly.',
    approach:
      'engineered a lightweight storefront with real-time weight/rate estimators, bilingual copy, structured whatsapp rate-lock slips, and cloudflare edge security headers.',
    outcome:
      'live commercial storefront handling bullion & pledged-gold inquiries directly over structured whatsapp quotes with zero tracker bloat.',
    summary:
      'live bullion & pledged-gold storefront solving mobile price ambiguity via instant en/malayalam rate estimators and structured whatsapp quote locks.',
    constraints:
      'fast mobile showroom load, transparent tabular pricing across scripts, and zero third-party ad/analytics bloat.',
    verification:
      'live production deployment at serahgold.in with bilingual en/ml calculators, cloudflare edge delivery, and active whatsapp rate-lock funnel.',
    stack: ['cloudflare pages', 'live rate calculators', 'seo / geo / aeo', 'whatsapp funnel'],
    liveUrl: 'https://serahgold.in/',
    runtimePlatform: 'Cloudflare Pages',
  },
  {
    id: 'L⁰-003',
    title: 'sketch2cad (s2c) · generative floor-plan autocad .net plugin',
    track: 'lab product',
    division: '00 / L⁰ engineering',
    status: 'prototype',
    attribution: 'L⁰ labs cad engineering prototype',
    problem:
      'architectural drafters repeatedly spend hours laying out repetitive preliminary room partitions inside closed site boundary polylines.',
    approach:
      'built a native c# autocad .net bundle paired with a python rule-engine api that reads plot boundaries and generates editable native cad room entities inside autocad.',
    outcome:
      'automates first-pass boundary-to-floorplan generation inside standard autocad workstations without cloud CAD lock-in.',
    summary:
      'turns closed autocad plot polylines into editable native room layouts via an installable .net bundle and deterministic layout rule engine.',
    constraints:
      'dual-targeted across .net 8 and .net framework 4.8 with native palette ui hosting and deterministic geometry validation.',
    verification:
      'public github repository (mohdsahlpa/s2c) shipping dual-target .net 8 / net48 autocad plugin commands, geometry models, palette host, and python fastapi backend.',
    stack: ['c#', '.net 8 / net48', 'autocad .net api', 'python api', 'rule engine'],
    repoUrl: 'https://github.com/mohdsahlpa/s2c',
    programmingLanguage: ['C#', 'Python'],
    runtimePlatform: 'AutoCAD .NET 8 / .NET Framework 4.8',
  },
  {
    id: 'L⁰-005',
    title: 'phishy · on-device android vpn phishing & adware filter',
    track: 'lab product',
    division: '01 / L⁰ research',
    status: 'prototype',
    attribution: 'L⁰ research mobile security prototype',
    problem:
      'conventional mobile content filters route every user dns/packet lookup through remote cloud vpn servers, trading privacy for blocking.',
    approach:
      'built a native kotlin android vpnservice loop running an on-device domain blocklist and heuristic classifier directly on the handset.',
    outcome:
      'drops phishing and adware domains locally at the device interface with zero external vpn servers or telemetry relays.',
    summary:
      'filters phishing domains and adware directly inside an on-device android vpnservice tunnel with zero third-party proxy servers.',
    constraints:
      '100% on-device packet and domain inspection so user traffic never leaves to external filtering relays.',
    verification:
      'public kotlin repository (mohdsahlpa/phishy) implementing android vpnservice, local domain blocklist, heuristic classifier, and jetpack compose ui.',
    stack: ['kotlin', 'android vpnservice', 'jetpack compose', 'local domain classifier'],
    repoUrl: 'https://github.com/mohdsahlpa/phishy',
    programmingLanguage: ['Kotlin'],
    runtimePlatform: 'Android (VpnService)',
  },
  {
    id: 'L⁰-004',
    title: 'local-vox · private offline voice-ai desk pipeline',
    track: 'lab product',
    division: '01 / L⁰ research',
    status: 'internal r&d',
    attribution: 'L⁰ research local ai architecture',
    problem:
      'teams wanting automated voice intake or support triage often avoid cloud voice apis due to per-minute fees and sensitive customer audio leaving premise.',
    approach:
      'separated speech-to-text, llm reasoning, and speech synthesis into a self-hosted dockerized microservice pipeline running on local ollama, whisper, and piper.',
    outcome:
      'enables full-duplex private voice agents on local hardware with zero per-minute api charges and zero audio leaving the network.',
    summary:
      'private self-hosted voice-ai agent pipeline keeping audio, llm reasoning, and speech synthesis 100% local with zero per-minute cloud voice billing.',
    constraints:
      '100% local execution over docker compose, redis job queues, and local ollama with zero third-party cloud voice api lock-in.',
    verification:
      'public multi-container repository (mohdsahlpa/voice-agent) with 4 fastapi microservices (:8000–:8003), shared pydantic schemas, redis orchestration, and websockets.',
    stack: ['python', 'fastapi', 'docker compose', 'redis', 'ollama', 'websockets'],
    repoUrl: 'https://github.com/mohdsahlpa/voice-agent',
    programmingLanguage: ['Python'],
    runtimePlatform: 'Docker Compose / FastAPI / Ollama',
  },
  {
    id: 'L⁰-001',
    title: 'offline-first steel forging qr traceability',
    track: 'lab product',
    division: '00 / L⁰ engineering',
    status: 'field prototype',
    attribution: 'L⁰ labs industrial product pilot',
    problem:
      'forging shop floors suffer spotty wi-fi and gloved handling, causing cloud-only erp tracking apps to stall and grease-smudged labels to fail scans.',
    approach:
      'built an offline sqlite android tracking app generating crockford base32 serial tags straight to 2x2-inch tsc/zebra thermal printers.',
    outcome:
      'keeps batch tracking operational during full plant network drops with high-contrast 56dp gloved controls and crisp durable tags.',
    summary:
      'eliminates shop-floor batch downtime during wi-fi drops via offline sqlite tracking, gloved ui targets, and direct 2x2-inch thermal qr labels.',
    constraints:
      '0 cloud dependency on shop floor, 56dp high-contrast dark ui targets, and unambiguous crockford base32 serial tags.',
    verification:
      'field-tested live qr scan legibility, offline sqlite persistence, 56dp gloved ui targets, and direct 2x2-inch tsc/zebra thermal print output.',
    stack: ['flutter', 'sqlite', 'crockford-32 qr', 'tsc / zebra print'],
  },
];

export interface OfferTier {
  code: string;
  name: string;
  duration: string;
  summary: string;
  slotKey: 'diagnostic_open' | 'build_open' | 'retainer_open';
}

export const OFFERS: OfferTier[] = [
  {
    code: 'L⁰ / diagnostic',
    name: 'system design, teardown & technical blueprint',
    duration: '3–5 days · fixed fee',
    summary:
      'measured inspection and system architecture blueprint for your website, software, infrastructure, networking, or iot build before committing.',
    slotKey: 'diagnostic_open',
  },
  {
    code: 'L⁰ / build',
    name: 'fixed-scope web, software, infra & iot delivery',
    duration: '5 days – 4 weeks · fixed scope',
    summary:
      'from focused landing pages and online stores to custom apps, automations, infra setups, and iot/industrial tools, shipped directly by the principal.',
    slotKey: 'build_open',
  },
  {
    code: 'L⁰ / retainer',
    name: 'direct principal engineering & infra partner',
    duration: 'monthly · max 2–3 clients',
    summary:
      'ongoing engineering and infrastructure management for completed build clients: new pages, store updates, server/network upkeep, and automations.',
    slotKey: 'retainer_open',
  },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQS: FaqItem[] = [
  {
    question: 'is L⁰ labs a services agency or a product lab?',
    answer:
      'both. L⁰ labs is an engineering-led technology lab operating two active divisions today: L⁰ engineering delivers client websites, online stores, custom software, and automations, while L⁰ research builds original local-first tools and product prototypes.',
  },
  {
    question: 'can L⁰ labs build a simple landing page or online store, not just complex software?',
    answer:
      'yes. L⁰ engineering builds focused landing pages, company websites, and commerce stores (shopify or custom) alongside custom software and industrial systems, bringing the same clean engineering and fast turnaround to both small and complex scopes.',
  },
  {
    question: 'what is the status of L⁰ cybersecurity and L⁰ intelligence?',
    answer:
      'L⁰ cybersecurity and L⁰ intelligence are upcoming divisions scheduled for activation in a later phase. today, all active client work and product development run under L⁰ engineering and L⁰ research.',
  },
  {
    question: 'can L⁰ labs partner quietly with agencies offloading web or software builds?',
    answer:
      'yes. L⁰ labs works directly alongside design, branding, and marketing agencies on fixed-scope white-label or partner builds, from quick campaign landing pages to commerce stores and custom integrations.',
  },
  {
    question: 'who owns the code, domain, and store after launch?',
    answer:
      'you own 100% of the source code, domain, store accounts, and deployment pipelines. every client build closes with a signed verification ledger listing exact changes and checks, with no vendor lock-in.',
  },
];
