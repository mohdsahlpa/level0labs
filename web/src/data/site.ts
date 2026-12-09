import capacityData from '../../../ops/CAPACITY.json';

export const CAPACITY = capacityData;

export const SITE = {
  name: 'L⁰ labs',
  legalName: 'level0 labs',
  url: 'https://level0labs.com',
  email: 'brief@level0labs.com',
  whatsappNumber: '910000000000', // Replace with published business WhatsApp digits before production deploy
  motto: 'zero layers. pure signal.',
  cadence: 'diagnose the core. engineer the system. verify the proof.',
  secondaryStatement: 'quiet systems. undeniable proof.',
  title: 'L⁰ labs — independent engineering, security & industrial systems',
  description:
    'solo-principal engineering lab building fast commercial websites, security baselines, and offline-first industrial software. zero layers. pure signal.',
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

export interface Discipline {
  index: string;
  slug: string;
  name: string;
  status: 'active' | 'r&d';
  summary: string;
  idealFor: string;
  deliverables: string[];
  proofRef: string;
}

export const DISCIPLINES: Discipline[] = [
  {
    index: '00',
    slug: 'digital-infrastructure',
    name: 'digital infrastructure',
    status: 'active',
    summary:
      'high-craft commercial websites, conversion utilities, cloudflare edge performance, technical seo/aeo/geo, and policy-compliant google business profile systems.',
    idealFor: 'manufacturers, exporters, and high-trust b2b/retail businesses outgrowing slow templates.',
    deliverables: [
      'static-edge astro + cloudflare pages builds (sub-50kb target, zero plugin bloat)',
      'structured buyer spec sheets, live calculators, and low-friction whatsapp/rfq paths',
      'schema-complete seo, aeo, geo (/llms.txt + json-ld) & policy-compliant gbp setup',
    ],
    proofRef: 'L⁰-002',
  },
  {
    index: '01',
    slug: 'security',
    name: 'security',
    status: 'active',
    summary:
      'scoped web and infrastructure security baselines, architecture hardening sprints, access/header remediation, and reproducible threat-surface reduction.',
    idealFor: 'smbs and engineering teams wanting concrete fixes instead of 90-page compliance slide decks.',
    deliverables: [
      'level 0 security & architecture baseline with prioritized remediation plan',
      'csp, hsts, tls, access control, and deployment exposure hardening',
      'client-owned verification ledger with reproducible before-and-after checks',
    ],
    proofRef: 'L⁰-004',
  },
  {
    index: '02',
    slug: 'industrial-systems',
    name: 'industrial systems',
    status: 'active',
    summary:
      'offline-first shop-floor software, crockford base32 qr material traceability, direct thermal label printing, and cad workflow automation plugins.',
    idealFor: 'forging plants, manufacturing floors, and engineering teams operating under harsh physical constraints.',
    deliverables: [
      'offline-first android/flutter + local sqlite field trackers (wcag-aaa gloved touch ux)',
      'error-resistant crockford-32 qr encoding + direct tsc/zebra thermal label pipelines',
      'native c#/.net autocad plugins and custom legacy workflow bridges',
    ],
    proofRef: 'L⁰-001',
  },
  {
    index: '03',
    slug: 'applied-lab',
    name: 'applied lab',
    status: 'r&d',
    summary:
      'browser-native webassembly (wasm) instruments, local-first ai agents, and zero-cloud utilities engineered to run entirely on client hardware.',
    idealFor: 'internal ip development and select r&d collaborations requiring zero external data leakage.',
    deliverables: [
      'client-side duckdb-wasm / opfs data inspection and transformation tools',
      'local onnx / piper voice and inference agents with zero cloud dependency',
      'public zero-login utilities shipped directly inside the L⁰ lab drawer',
    ],
    proofRef: 'L⁰-004',
  },
];

export interface FieldLogItem {
  id: string;
  title: string;
  discipline: string;
  status: 'deployed' | 'field prototype' | 'prototype' | 'internal r&d';
  attribution: string;
  summary: string;
  constraints: string;
  verification: string;
  stack: string[];
  imageKey?: 'forging' | 'steel';
}

export const FIELD_LOG: FieldLogItem[] = [
  {
    id: 'L⁰-001',
    title: 'offline-first steel forging qr traceability',
    discipline: '02 / industrial systems',
    status: 'field prototype',
    attribution: 'industrial forging floor pilot',
    summary:
      'offline android material tracking and 2x2-inch thermal label pipeline engineered for spotty factory wi-fi and gloved operators.',
    constraints:
      'zero cloud dependency on shop floor, 56dp high-contrast dark ui targets, and unambiguous crockford base32 serial tags.',
    verification: 'tested live qr scan legibility, offline sqlite persistence, and direct tsc/zebra thermal print output.',
    stack: ['flutter', 'sqlite', 'crockford-32 qr', 'tsc / zebra print'],
    imageKey: 'forging',
  },
  {
    id: 'L⁰-002',
    title: 'live bullion rate & bilingual conversion architecture',
    discipline: '00 / digital infrastructure',
    status: 'deployed',
    attribution: 'regional precious metals & bullion desk (calicut)',
    summary:
      'conversion-engineered bullion and pledged-gold digital system combining instant rate visibility, bilingual en/malayalam clarity, and structured whatsapp rate-locks.',
    constraints:
      'sub-second mobile load for showroom/instagram traffic, transparent tabular pricing, and cloudflare edge seo/geo/aeo.',
    verification: 'verified zero-cls mobile calculator rendering, live edge headers, and google business profile alignment.',
    stack: ['cloudflare pages', 'live rate estimators', 'seo / geo / aeo', 'whatsapp funnel'],
    imageKey: 'steel',
  },
  {
    id: 'L⁰-003',
    title: 'generative floor-plan autocad .net plugin',
    discipline: '02 / industrial systems',
    status: 'prototype',
    attribution: 'cad workflow automation build',
    summary:
      'native autocad plugin reading closed plot-boundary polylines and generating structured room layouts directly as editable cad entities.',
    constraints:
      'multi-targeted across .net 8 and .net framework 4.8 to run cleanly across both modern and legacy autocad installations.',
    verification: 'validated native polyline ingestion, layer isolation, and deterministic mock/live api fallback inside autocad.',
    stack: ['c#', '.net 8 / net48', 'autocad .net api', 'wpf mvvm'],
  },
  {
    id: 'L⁰-004',
    title: 'browser-native wasm data & local onnx voice engines',
    discipline: '03 / applied lab',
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
  index: string;
  code: string;
  name: string;
  duration: string;
  cadenceStep: string;
  summary: string;
  deliverables: string[];
  boundary: string;
}

export const OFFERS: OfferTier[] = [
  {
    index: '00',
    code: 'L⁰ / diagnostic',
    name: 'technical teardown & architecture spec',
    duration: '3–5 days · fixed fee',
    cadenceStep: 'diagnose the core',
    summary:
      'measured inspection of your current website, security exposure, or shop-floor workflow before committing to a full build.',
    deliverables: [
      'archival chalk brief // L⁰-xxx with verified observed facts',
      'prioritized architecture, conversion, or hardening specification',
      'explicit in-scope / out-of-scope build estimate (credited if you proceed)',
    ],
    boundary: 'scoped technical review — distinct from formal third-party iso/soc2 certification.',
  },
  {
    index: '01',
    code: 'L⁰ / build',
    name: 'fixed-scope system delivery',
    duration: '2–4 weeks · fixed scope',
    cadenceStep: 'engineer the system',
    summary:
      'direct end-to-end engineering by the principal — commercial web infrastructure, security hardening sprint, or custom industrial software.',
    deliverables: [
      'production deployment on client-owned accounts (cloudflare pages / repo)',
      'zero-bloat performance, wcag 2.2 aa accessibility, and seo/aeo/geo baseline',
      'signed client verification ledger with reproducible before-and-after proof',
    ],
    boundary: '50% on acceptance to lock a build slot · 50% on verification ledger handoff.',
  },
  {
    index: '02',
    code: 'L⁰ / retainer',
    name: 'direct principal engineering partner',
    duration: 'monthly · max 2–3 clients',
    cadenceStep: 'verify the proof',
    summary:
      'quiet ongoing technical stewardship for completed build clients — security hygiene, iterative utilities, and priority engineering access.',
    deliverables: [
      'scheduled security header, dependency, and performance verification',
      'iterative feature builds, internal automations, and catalog updates',
      'direct principal communication with zero ticket queues or junior handoffs',
    ],
    boundary: 'available exclusively after completing a diagnostic or build engagement.',
  },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQS: FaqItem[] = [
  {
    question: 'what does L⁰ labs build?',
    answer:
      'L⁰ labs builds fast, hardened commercial websites and policy-compliant google business profile systems for manufacturers and b2b businesses, executes fixed-scope security baselines and hardening sprints, and engineers offline-first industrial software such as qr traceability apps and cad plugins.',
  },
  {
    question: 'why hire a solo-principal engineering lab instead of a larger agency?',
    answer:
      'larger agencies hand clients from sales account managers to junior developers, losing technical accuracy at every layer. at L⁰ labs, sahl handles diagnosis, architecture, implementation, and verification directly — capping active builds at two engagements at a time to protect craft.',
  },
  {
    question: 'who owns the code, domain, and hosting after launch?',
    answer:
      'you own 100% of the source repository, domain, and deployment accounts such as cloudflare pages. every engagement closes with a client verification ledger documenting before-and-after metrics and reproducible checks — with zero vendor lock-in.',
  },
  {
    question: 'do you guarantee google #1 rankings or a specific number of leads?',
    answer:
      'no. L⁰ labs engineers technically clean, fast, schema-complete websites and policy-compliant google business profiles backed by real facts, and never makes unverified ranking or lead-count guarantees.',
  },
  {
    question: 'where does L⁰ labs operate?',
    answer:
      'L⁰ labs is based in thrissur, kerala, india, working closely with manufacturers and commercial businesses across kerala, coimbatore, chennai, and bengaluru, alongside remote b2b engagements worldwide.',
  },
];

export const COMPARISON_ROWS = [
  {
    dimension: 'who does the work',
    agency: 'sales rep pitches; junior team builds',
    freelancer: 'solo generalist, ad-hoc process',
    l0: 'principal engineer (sahl) from day 1 to verification',
  },
  {
    dimension: 'stack & maintenance',
    agency: 'heavy cms plugins & recurring retainer lock-in',
    freelancer: 'inconsistent templates & fragile hosting',
    l0: 'static edge / offline-first systems you own outright',
  },
  {
    dimension: 'proof at handoff',
    agency: 'vanity slide deck & vague claims',
    freelancer: 'live link only',
    l0: 'signed verification ledger with reproducible checks',
  },
] as const;
