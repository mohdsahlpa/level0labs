import capacityData from '../../../ops/CAPACITY.json';

export const CAPACITY = capacityData;

export const SITE = {
  name: 'L⁰ labs',
  legalName: 'level0 labs',
  url: 'https://level0labs.dev',
  email: 'brief@level0labs.dev',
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

export function fieldLogAnchorId(id: string): string {
  return id.toLowerCase().replace('⁰', '0');
}

export interface Division {
  index: string;
  name: string;
  shortTag: string;
  status: 'active' | 'upcoming';
  href?: string;
  summary: string;
  deliverables: string[];
  proofRef?: string;
}

export const DISCIPLINES: Division[] = [
  {
    index: '00',
    name: 'L⁰ engineering',
    shortTag: 'web & commerce · software · infra & networking · iot',
    status: 'active',
    summary:
      'full-stack client engineering from the browser down to servers, networks, and hardware: landing pages, online stores, custom software, system design, infra management, and electronics/iot builds.',
    deliverables: [
      'fast landing pages, company websites, and online stores (shopify or custom) on cloudflare edge',
      'custom web, desktop, mobile, and backend software with ai-assisted workflow automations & cad plugins',
      'system architecture design, server/cloud infra management, networking setup & hardened deployment pipelines',
      'electronics & iot project assistance, embedded/sensor pipelines, offline shop-floor apps & qr/thermal hardware',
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
    summary:
      'conversion-focused bullion and pledged-gold web storefront combining instant rate calculators, bilingual en/malayalam clarity, and structured whatsapp rate-locks.',
    constraints:
      'sub-second mobile load for showroom and social traffic, transparent tabular pricing, and cloudflare edge seo/geo/aeo.',
    verification:
      'live production deployment at serahgold.in with bilingual en/ml calculators, zero-cls mobile layout, cloudflare edge headers, and direct whatsapp rate-lock funnel.',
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
    summary:
      'native c# autocad .net plugin and python rule-engine backend reading closed plot-boundary polylines and generating editable room layouts inside autocad via an installable .bundle.',
    constraints:
      'dual-targeted across .net 8 and .net framework 4.8 with native palette ui hosting and deterministic rule-engine layout validation.',
    verification:
      'public github repository (mohdsahlpa/s2c) shipping dual-target .net 8 / net48 autocad plugin commands, geometry models, palette host, and python fastapi rule-engine backend.',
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
    summary:
      'native kotlin android application using a local vpnservice tunnel with an on-device domain blocklist and heuristic classifier to drop phishing domains and adware locally.',
    constraints:
      '100% on-device packet and domain inspection so user traffic is filtered locally with 0 external third-party vpn proxy servers.',
    verification:
      'public kotlin repository (mohdsahlpa/phishy) implementing android vpnservice, local domain blocklist, heuristic domain classifier, and jetpack compose ui.',
    stack: ['kotlin', 'android vpnservice', 'jetpack compose', 'local domain classifier'],
    repoUrl: 'https://github.com/mohdsahlpa/phishy',
    programmingLanguage: ['Kotlin'],
    runtimePlatform: 'Android (VpnService)',
  },
  {
    id: 'L⁰-004',
    title: 'local-vox · distributed local voice-ai microservices',
    track: 'lab product',
    division: '01 / L⁰ research',
    status: 'internal r&d',
    attribution: 'L⁰ research local ai architecture',
    summary:
      'dockerized 4-service voice inference pipeline (fastapi gateway :8000, stt :8001, local ollama llm :8002, and tts :8003) coordinated through redis job state and websockets.',
    constraints:
      '100% local execution over docker compose and local ollama with 0 cloud audio upload and 0 third-party voice api lock-in.',
    verification:
      'public multi-container repository (mohdsahlpa/voice-agent) with 4 fastapi microservices, shared pydantic schemas, redis orchestration, websocket harness, and swappable whisper/piper engines.',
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
    summary:
      'offline android material tracking and 2x2-inch thermal label pipeline built for spotty factory wi-fi and gloved operators.',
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
