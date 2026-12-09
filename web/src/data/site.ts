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
  title: 'L⁰ labs — custom software, automation, security & industrial systems',
  description:
    'solo-principal engineering lab building custom software, ai-assisted automations, industrial tools, and hardened platforms with fast execution. zero layers. pure signal.',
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
  shortTag: string;
  status: 'active' | 'r&d';
  summary: string;
  idealFor: string;
  deliverables: string[];
  proofRef: string;
}

export const DISCIPLINES: Discipline[] = [
  {
    index: '00',
    slug: 'software-and-automation',
    name: 'software & automation',
    shortTag: 'custom apps · internal tools · ai-assisted workflows',
    status: 'active',
    summary:
      'end-to-end custom software across web, desktop, mobile, and backend pipelines — combining polished architecture with ai-assisted execution and automated workflows.',
    idealFor: 'founders, agencies, and businesses needing custom software or operational automation shipped fast without agency bloat.',
    deliverables: [
      'custom full-stack applications, internal operations dashboards, and api integrations',
      'ai-assisted workflow automations, deterministic data pipelines, and local agent systems',
      'rapid, polished delivery managed directly by one principal with automated verification',
    ],
    proofRef: 'L⁰-004',
  },
  {
    index: '01',
    slug: 'industrial-systems',
    name: 'industrial & field systems',
    shortTag: 'offline mobile · qr traceability · cad & hardware',
    status: 'active',
    summary:
      'offline-first shop-floor software, crockford base32 qr material traceability, direct thermal label printing, and native desktop/cad workflow plugins.',
    idealFor: 'manufacturers, forging plants, and engineering teams operating under harsh physical or legacy constraints.',
    deliverables: [
      'offline-first android/flutter + local sqlite field trackers (wcag-aaa gloved touch ux)',
      'error-resistant crockford-32 qr encoding + direct tsc/zebra thermal print pipelines',
      'native c#/.net autocad plugins and custom bridges for existing desktop software',
    ],
    proofRef: 'L⁰-001',
  },
  {
    index: '02',
    slug: 'security-hardening',
    name: 'security & hardening',
    shortTag: 'baselines · architecture audits · threat reduction',
    status: 'active',
    summary:
      'scoped software and infrastructure security baselines, architecture hardening sprints, access/header remediation, and reproducible threat-surface reduction.',
    idealFor: 'smbs and technical teams wanting engineered fixes instead of unimplemented 90-page audit slide decks.',
    deliverables: [
      'level 0 security & architecture baseline with concrete prioritized remediation',
      'csp, hsts, tls, access boundary, and deployment exposure hardening',
      'client-owned verification ledger with reproducible before-and-after checks',
    ],
    proofRef: 'L⁰-002',
  },
  {
    index: '03',
    slug: 'platforms-and-lab',
    name: 'digital platforms & lab',
    shortTag: 'commercial web · edge performance · browser wasm',
    status: 'active',
    summary:
      'high-craft commercial web platforms, conversion calculators, cloudflare edge seo/aeo/geo systems, and zero-cloud browser-native webassembly utilities.',
    idealFor: 'b2b manufacturers, high-trust retail brands, and teams demanding sub-second digital presence or client-side tools.',
    deliverables: [
      'static-edge astro + cloudflare pages platforms (sub-50kb target, zero tracker bloat)',
      'interactive calculators, schema-complete seo/aeo/geo, and policy-compliant gbp setup',
      'browser-local duckdb-wasm / opfs instruments running with zero external data upload',
    ],
    proofRef: 'L⁰-002',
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
    discipline: '01 / industrial & field systems',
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
    title: 'live bullion rate & bilingual conversion system',
    discipline: '03 / digital platforms & lab',
    status: 'deployed',
    attribution: 'regional precious metals & bullion desk (calicut)',
    summary:
      'conversion-engineered bullion and pledged-gold digital platform combining instant rate calculators, bilingual en/malayalam clarity, and structured whatsapp rate-locks.',
    constraints:
      'sub-second mobile load for showroom/social traffic, transparent tabular pricing, and cloudflare edge seo/geo/aeo.',
    verification: 'verified zero-cls mobile calculator rendering, live edge headers, and google business profile alignment.',
    stack: ['cloudflare pages', 'live rate estimators', 'seo / geo / aeo', 'whatsapp funnel'],
    imageKey: 'steel',
  },
  {
    id: 'L⁰-003',
    title: 'generative floor-plan autocad .net plugin',
    discipline: '01 / industrial & field systems',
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
    name: 'architecture teardown & technical blueprint',
    duration: '3–5 days · fixed fee',
    cadenceStep: 'diagnose the core',
    summary:
      'measured inspection of your software, operational bottleneck, security posture, or digital presence before committing to a build.',
    deliverables: [
      'archival chalk brief // L⁰-xxx with verified observed facts',
      'prioritized software, automation, or hardening specification',
      'explicit in-scope / out-of-scope fixed build plan (credited if you proceed)',
    ],
    boundary: 'scoped technical review — distinct from formal third-party iso/soc2 certification.',
  },
  {
    index: '01',
    code: 'L⁰ / build',
    name: 'fast fixed-scope software & system delivery',
    duration: '1–4 weeks · fixed scope',
    cadenceStep: 'engineer the system',
    summary:
      'end-to-end engineering executed rapidly by the principal using ai-assisted workflows — custom apps, automations, desktop/mobile tools, security hardening, or commercial platforms.',
    deliverables: [
      'production deployment on client-owned accounts, repositories, or hardware',
      'polished ux, strict performance/accessibility standards, and automated qa checks',
      'signed client verification ledger with reproducible before-and-after proof',
    ],
    boundary: '50% on acceptance to lock a build slot · 50% on verification ledger handoff.',
  },
  {
    index: '02',
    code: 'L⁰ / retainer',
    name: 'direct principal engineering & automation partner',
    duration: 'monthly · max 2–3 clients',
    cadenceStep: 'verify the proof',
    summary:
      'quiet ongoing technical execution for completed build clients — new automations, iterative features, security hygiene, and priority principal access.',
    deliverables: [
      'continuous workflow automation, internal tooling, and feature iterations',
      'scheduled security header, dependency, and performance verification',
      'direct principal execution with zero ticket queues or junior handoffs',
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
    question: 'what types of software and solutions does L⁰ labs build?',
    answer:
      'L⁰ labs engineers custom software across the full stack: internal business applications, ai-assisted workflow automations, offline-first mobile and industrial tools, desktop/cad plugins, security hardening sprints, browser-local wasm utilities, and high-craft commercial web platforms.',
  },
  {
    question: 'how does one solo principal deliver polished software quickly?',
    answer:
      'by eliminating agency middle-layers and combining principal-level systems architecture with custom ai-assisted engineering workflows, strict workspace contracts, and deterministic verification scripts — producing senior-grade software fast with zero handoff loss.',
  },
  {
    question: 'who owns the source code, infrastructure, and automations after delivery?',
    answer:
      'you own 100% of the source repositories, cloud/edge accounts, domains, and deployment pipelines. every engagement closes with a signed client verification ledger documenting exact outcomes and reproducible checks — with zero vendor lock-in.',
  },
  {
    question: 'can L⁰ labs partner quietly with agencies or existing technical teams?',
    answer:
      'yes. L⁰ labs regularly supports founders, agencies, and b2b teams needing a dedicated principal architect to ship complex software, custom automations, or security baselines cleanly and on schedule.',
  },
  {
    question: 'where does L⁰ labs operate?',
    answer:
      'L⁰ labs is anchored in thrissur, kerala, india, working directly with manufacturers, agencies, and commercial businesses across india as well as remote b2b clients worldwide.',
  },
];
