import capacityData from '../../../ops/CAPACITY.json';

export const CAPACITY = capacityData;

export const SITE = {
  name: 'L⁰ labs',
  legalName: 'level0 labs',
  url: 'https://level0labs.com',
  email: 'brief@level0labs.com',
  motto: 'zero layers. pure signal.',
  secondaryStatement: 'quiet systems. undeniable proof.',
  title: 'L⁰ labs · websites, software, automation & security engineering',
  description:
    'solo-principal engineering lab building fast websites, online stores, custom software, automations, and security audits. built directly by one principal.',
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
export type FieldLogCategory = 'websites' | 'software' | 'industrial';

export const STATUS_COLOR_CLASS: Record<LifecycleStatus, string> = {
  deployed: 'text-status-deployed',
  'field prototype': 'text-status-prototype',
  prototype: 'text-status-prototype',
  'internal r&d': 'text-status-rd',
};

export function fieldLogAnchorId(id: string): string {
  return id.toLowerCase().replace('⁰', '0');
}

export interface Discipline {
  index: string;
  name: string;
  shortTag: string;
  status: 'active' | 'r&d';
  summary: string;
  deliverables: string[];
  proofRef: string;
}

export const DISCIPLINES: Discipline[] = [
  {
    index: '00',
    name: 'software & automation',
    shortTag: 'custom apps · internal tools · ai-assisted workflows',
    status: 'active',
    summary:
      'custom web, desktop, mobile, and backend software built around real operational workflows, apis, and internal automation.',
    deliverables: [
      'custom full-stack applications, internal operations tools, and api integrations',
      'ai-assisted workflow automations, data pipelines, and local agent systems',
      'automated build checks, typed schemas, and direct handoff to client-owned repos',
    ],
    proofRef: 'L⁰-004',
  },
  {
    index: '01',
    name: 'websites & commerce',
    shortTag: 'landing pages · business sites · online stores',
    status: 'active',
    summary:
      'fast landing pages, company websites, and online stores built with engineering precision for direct clients and partner agencies.',
    deliverables: [
      'focused landing pages and b2b/brand websites on astro, next.js, or cloudflare pages',
      'online commerce stores (shopify or custom) with live calculators and clean checkout flows',
      'schema-complete seo, aeo, geo (/llms.txt + json-ld) & policy-compliant gbp setup',
    ],
    proofRef: 'L⁰-002',
  },
  {
    index: '02',
    name: 'industrial & field systems',
    shortTag: 'offline mobile · qr traceability · cad & hardware',
    status: 'active',
    summary:
      'offline-first shop-floor software, crockford base32 qr material traceability, direct thermal label printing, and native desktop or cad plugins.',
    deliverables: [
      'offline-first android/flutter + local sqlite field trackers (wcag-aaa gloved touch ux)',
      'error-resistant crockford-32 qr encoding + direct tsc/zebra thermal print pipelines',
      'native c#/.net autocad plugins and custom bridges for legacy desktop software',
    ],
    proofRef: 'L⁰-001',
  },
  {
    index: '03',
    name: 'security & applied lab',
    shortTag: 'hardening baselines · audits · browser-local tools',
    status: 'active',
    summary:
      'scoped software and infrastructure security baselines, hardening sprints, and zero-cloud browser-native webassembly tools.',
    deliverables: [
      'level 0 security & architecture baseline with concrete prioritized fixes',
      'csp, hsts, tls, access boundary, and deployment exposure hardening',
      'browser-local duckdb-wasm / opfs instruments running with zero external data upload',
    ],
    proofRef: 'L⁰-004',
  },
];

export interface FieldLogItem {
  id: string;
  title: string;
  category: FieldLogCategory;
  discipline: string;
  status: LifecycleStatus;
  attribution: string;
  summary: string;
  constraints: string;
  verification: string;
  stack: string[];
}

export const FIELD_LOG: FieldLogItem[] = [
  {
    id: 'L⁰-002',
    title: 'live bullion commerce & bilingual conversion site',
    category: 'websites',
    discipline: '01 / websites & commerce',
    status: 'deployed',
    attribution: 'regional precious metals & bullion desk (calicut)',
    summary:
      'conversion-focused bullion and pledged-gold web storefront combining instant rate calculators, bilingual en/malayalam clarity, and structured whatsapp rate-locks.',
    constraints:
      'sub-second mobile load for showroom and social traffic, transparent tabular pricing, and cloudflare edge seo/geo/aeo.',
    verification: 'verified zero-cls mobile calculator rendering, live edge headers, and google business profile alignment.',
    stack: ['cloudflare pages', 'live rate calculators', 'seo / geo / aeo', 'whatsapp funnel'],
  },
  {
    id: 'L⁰-001',
    title: 'offline-first steel forging qr traceability',
    category: 'industrial',
    discipline: '02 / industrial & field systems',
    status: 'field prototype',
    attribution: 'industrial forging floor pilot',
    summary:
      'offline android material tracking and 2x2-inch thermal label pipeline built for spotty factory wi-fi and gloved operators.',
    constraints:
      'zero cloud dependency on shop floor, 56dp high-contrast dark ui targets, and unambiguous crockford base32 serial tags.',
    verification: 'tested live qr scan legibility, offline sqlite persistence, and direct tsc/zebra thermal print output.',
    stack: ['flutter', 'sqlite', 'crockford-32 qr', 'tsc / zebra print'],
  },
  {
    id: 'L⁰-003',
    title: 'generative floor-plan autocad .net plugin',
    category: 'industrial',
    discipline: '02 / industrial & field systems',
    status: 'prototype',
    attribution: 'cad workflow automation build',
    summary:
      'native autocad plugin reading closed plot-boundary polylines and generating structured room layouts directly as editable cad entities.',
    constraints:
      'multi-targeted across .net 8 and .net framework 4.8 to run across both modern and legacy autocad installations.',
    verification: 'validated native polyline ingestion, layer isolation, and deterministic mock/live api fallback inside autocad.',
    stack: ['c#', '.net 8 / net48', 'autocad .net api', 'wpf mvvm'],
  },
  {
    id: 'L⁰-004',
    title: 'browser-native wasm data & local onnx voice engines',
    category: 'software',
    discipline: '00 / software & automation',
    status: 'internal r&d',
    attribution: 'L⁰ labs internal ip',
    summary:
      'zero-backend browser data wrangling using duckdb-wasm/opfs alongside a local python voice agent powered by onnx runtime and piper tts.',
    constraints:
      'strict local execution so sensitive files and voice streams never touch third-party apis or incur recurring server costs.',
    verification: 'benchmarked client-side streaming i/o and local audio inference loops in isolated test environments.',
    stack: ['duckdb-wasm', 'opfs', 'onnx runtime', 'piper tts', 'litestar'],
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
    name: 'architecture teardown & technical blueprint',
    duration: '3–5 days · fixed fee',
    summary:
      'measured inspection of your website, store, software, or security posture before committing to a build.',
    slotKey: 'diagnostic_open',
  },
  {
    code: 'L⁰ / build',
    name: 'fixed-scope website, store & software delivery',
    duration: '5 days – 4 weeks · fixed scope',
    summary:
      'from focused landing pages and online stores to custom apps, automations, and industrial tools, shipped directly by the principal.',
    slotKey: 'build_open',
  },
  {
    code: 'L⁰ / retainer',
    name: 'direct principal engineering & automation partner',
    duration: 'monthly · max 2–3 clients',
    summary:
      'ongoing engineering support for completed build clients: new pages, store updates, automations, security hygiene, and direct principal access.',
    slotKey: 'retainer_open',
  },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQS: FaqItem[] = [
  {
    question: 'can L⁰ labs build a simple landing page or online store, not just complex software?',
    answer:
      'yes. L⁰ labs builds focused landing pages, company websites, and commerce stores (shopify or custom) alongside custom software and automations, bringing the same clean engineering and fast turnaround to both small and complex scopes.',
  },
  {
    question: 'what types of software and solutions does L⁰ labs build?',
    answer:
      'L⁰ labs builds across the full range: landing pages, business websites, online stores, internal business applications, ai-assisted workflow automations, offline-first mobile and industrial tools, desktop and cad plugins, and security hardening sprints.',
  },
  {
    question: 'how does one solo principal deliver polished work quickly?',
    answer:
      'there are no sales layers, project managers, or junior handoffs. one principal scopes the architecture, writes and tests the code with tight automation, and ships straight to your repo.',
  },
  {
    question: 'can L⁰ labs partner quietly with agencies offloading web or software builds?',
    answer:
      'yes. L⁰ labs works directly alongside design, branding, and marketing agencies on fixed-scope white-label or partner builds, from quick campaign landing pages to commerce stores and custom integrations.',
  },
  {
    question: 'who owns the code, domain, and store after launch?',
    answer:
      'you own 100% of the source code, domain, store accounts, and deployment pipelines. every build closes with a signed verification ledger listing exact changes and checks, with no vendor lock-in.',
  },
];
