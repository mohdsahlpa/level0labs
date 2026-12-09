import capacityData from '../../../ops/CAPACITY.json';

export const CAPACITY = capacityData;

export const SITE = {
  name: 'L⁰ Labs',
  legalName: 'Level0 Labs',
  url: 'https://level0labs.com',
  email: 'brief@level0labs.com',
  whatsappNumber: '910000000000', // Replace with published business WhatsApp digits before production deploy
  motto: 'Zero layers. Pure signal.',
  cadence: 'Diagnose the core. Engineer the system. Verify the proof.',
  secondaryStatement: 'Quiet systems. Undeniable proof.',
  title: 'L⁰ Labs — Independent Engineering, Security & Industrial Systems',
  description:
    'Solo-principal engineering lab building fast commercial websites, security baselines, and offline-first industrial software. Zero layers. Pure signal.',
  principal: {
    name: 'Sahl',
    title: 'Principal & Founder',
    city: 'Thrissur',
    region: 'Kerala',
    country: 'IN',
    coordinates: '10.5276°N 76.2144°E',
  },
  primaryCta: 'Initiate a briefing',
} as const;

export interface Discipline {
  index: string;
  slug: string;
  name: string;
  status: 'ACTIVE' | 'R&D';
  summary: string;
  idealFor: string;
  deliverables: string[];
  proofRef: string;
}

export const DISCIPLINES: Discipline[] = [
  {
    index: '00',
    slug: 'digital-infrastructure',
    name: 'Digital Infrastructure',
    status: 'ACTIVE',
    summary:
      'High-craft commercial websites, conversion utilities, Cloudflare edge performance, technical SEO/AEO/GEO, and policy-compliant Google Business Profile systems.',
    idealFor: 'Manufacturers, exporters, and high-trust B2B/retail businesses outgrowing slow templates.',
    deliverables: [
      'Static-edge Astro + Cloudflare Pages builds (sub-50KB target, zero plugin bloat)',
      'Structured buyer spec sheets, live calculators, and low-friction WhatsApp/RFQ paths',
      'Schema-complete SEO, AEO, GEO (/llms.txt + JSON-LD) & policy-compliant GBP setup',
    ],
    proofRef: 'L0-002',
  },
  {
    index: '01',
    slug: 'security',
    name: 'Security',
    status: 'ACTIVE',
    summary:
      'Scoped web and infrastructure security baselines, architecture hardening sprints, access/header remediation, and reproducible threat-surface reduction.',
    idealFor: 'SMBs and engineering teams wanting concrete fixes instead of 90-page compliance slide decks.',
    deliverables: [
      'Level 0 Security & Architecture Baseline with prioritized remediation plan',
      'CSP, HSTS, TLS, access control, and deployment exposure hardening',
      'Client-owned Verification Ledger with reproducible before-and-after checks',
    ],
    proofRef: 'L0-004',
  },
  {
    index: '02',
    slug: 'industrial-systems',
    name: 'Industrial Systems',
    status: 'ACTIVE',
    summary:
      'Offline-first shop-floor software, Crockford Base32 QR material traceability, direct thermal label printing, and CAD workflow automation plugins.',
    idealFor: 'Forging plants, manufacturing floors, and engineering teams operating under harsh physical constraints.',
    deliverables: [
      'Offline-first Android/Flutter + local SQLite field trackers (WCAG-AAA gloved touch UX)',
      'Error-resistant Crockford-32 QR encoding + direct TSC/Zebra thermal label pipelines',
      'Native C#/.NET AutoCAD plugins and custom legacy workflow bridges',
    ],
    proofRef: 'L0-001',
  },
  {
    index: '03',
    slug: 'applied-lab',
    name: 'Applied Lab',
    status: 'R&D',
    summary:
      'Browser-native WebAssembly (WASM) instruments, local-first AI agents, and zero-cloud utilities engineered to run entirely on client hardware.',
    idealFor: 'Internal IP development and select R&D collaborations requiring zero external data leakage.',
    deliverables: [
      'Client-side DuckDB-WASM / OPFS data inspection and transformation tools',
      'Local ONNX / Piper voice and inference agents with zero cloud dependency',
      'Public zero-login utilities shipped directly inside the L⁰ Lab drawer',
    ],
    proofRef: 'L0-004',
  },
];

export interface FieldLogItem {
  id: string;
  title: string;
  discipline: string;
  status: 'DEPLOYED' | 'FIELD PROTOTYPE' | 'PROTOTYPE' | 'INTERNAL R&D';
  attribution: string;
  summary: string;
  constraints: string;
  verification: string;
  stack: string[];
  imageKey?: 'forging' | 'steel';
}

export const FIELD_LOG: FieldLogItem[] = [
  {
    id: 'L0-001',
    title: 'Offline-First Steel Forging QR Traceability',
    discipline: '02 / INDUSTRIAL SYSTEMS',
    status: 'FIELD PROTOTYPE',
    attribution: 'Industrial Forging Floor Pilot',
    summary:
      'Offline Android material tracking and 2x2-inch thermal label pipeline engineered for spotty factory Wi-Fi and gloved operators.',
    constraints:
      'Zero cloud dependency on shop floor, 56dp high-contrast dark UI targets, and unambiguous Crockford Base32 serial tags.',
    verification: 'Tested live QR scan legibility, offline SQLite persistence, and direct TSC/Zebra thermal print output.',
    stack: ['Flutter', 'SQLite', 'Crockford-32 QR', 'TSC / Zebra Print'],
    imageKey: 'forging',
  },
  {
    id: 'L0-002',
    title: 'Live Bullion Rate & Bilingual Conversion Architecture',
    discipline: '00 / DIGITAL INFRASTRUCTURE',
    status: 'DEPLOYED',
    attribution: 'Regional Precious Metals & Bullion Desk (Calicut)',
    summary:
      'Conversion-engineered bullion and pledged-gold digital system combining instant rate visibility, bilingual EN/Malayalam clarity, and structured WhatsApp rate-locks.',
    constraints:
      'Sub-second mobile load for showroom/Instagram traffic, transparent tabular pricing, and Cloudflare edge SEO/GEO/AEO.',
    verification: 'Verified zero-CLS mobile calculator rendering, live edge headers, and Google Business Profile alignment.',
    stack: ['Cloudflare Pages', 'Live Rate Estimators', 'SEO / GEO / AEO', 'WhatsApp Funnel'],
    imageKey: 'steel',
  },
  {
    id: 'L0-003',
    title: 'Generative Floor-Plan AutoCAD .NET Plugin',
    discipline: '02 / INDUSTRIAL SYSTEMS',
    status: 'PROTOTYPE',
    attribution: 'CAD Workflow Automation Build',
    summary:
      'Native AutoCAD plugin reading closed plot-boundary polylines and generating structured room layouts directly as editable CAD entities.',
    constraints:
      'Multi-targeted across .NET 8 and .NET Framework 4.8 to run cleanly across both modern and legacy AutoCAD installations.',
    verification: 'Validated native polyline ingestion, layer isolation, and deterministic mock/live API fallback inside AutoCAD.',
    stack: ['C#', '.NET 8 / net48', 'AutoCAD .NET API', 'WPF MVVM'],
  },
  {
    id: 'L0-004',
    title: 'Browser-Native WASM Data & Local ONNX Voice Engines',
    discipline: '03 / APPLIED LAB',
    status: 'INTERNAL R&D',
    attribution: 'L⁰ Labs Internal IP',
    summary:
      'Zero-backend browser data wrangling using DuckDB-WASM/OPFS alongside a local Python voice agent powered by ONNX Runtime and Piper TTS.',
    constraints:
      'Strict local execution so sensitive files and voice streams never touch third-party APIs or incur recurring server costs.',
    verification: 'Benchmarked client-side streaming I/O and local audio inference loops in isolated test environments.',
    stack: ['DuckDB-WASM', 'OPFS', 'ONNX Runtime', 'Piper TTS', 'Litestar'],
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
    code: 'L⁰ / DIAGNOSTIC',
    name: 'Technical Teardown & Architecture Spec',
    duration: '3–5 Days · Fixed Fee',
    cadenceStep: 'Diagnose the core',
    summary:
      'Measured inspection of your current website, security exposure, or shop-floor workflow before committing to a full build.',
    deliverables: [
      'Archival Chalk BRIEF // L⁰-XXX with verified observed facts',
      'Prioritized architecture, conversion, or hardening specification',
      'Explicit In-Scope / Out-of-Scope build estimate (credited if you proceed)',
    ],
    boundary: 'Scoped technical review—distinct from formal third-party ISO/SOC2 certification.',
  },
  {
    index: '01',
    code: 'L⁰ / BUILD',
    name: 'Fixed-Scope System Delivery',
    duration: '2–4 Weeks · Fixed Scope',
    cadenceStep: 'Engineer the system',
    summary:
      'Direct end-to-end engineering by the principal—commercial web infrastructure, security hardening sprint, or custom industrial software.',
    deliverables: [
      'Production deployment on client-owned accounts (Cloudflare Pages / Repo)',
      'Zero-bloat performance, WCAG 2.2 AA accessibility, and SEO/AEO/GEO baseline',
      'Signed Client Verification Ledger with reproducible before-and-after proof',
    ],
    boundary: '50% on acceptance to lock a build slot · 50% on Verification Ledger handoff.',
  },
  {
    index: '02',
    code: 'L⁰ / RETAINER',
    name: 'Direct Principal Engineering Partner',
    duration: 'Monthly · Max 2–3 Clients',
    cadenceStep: 'Verify the proof',
    summary:
      'Quiet ongoing technical stewardship for completed build clients—security hygiene, iterative utilities, and priority engineering access.',
    deliverables: [
      'Scheduled security header, dependency, and performance verification',
      'Iterative feature builds, internal automations, and catalog updates',
      'Direct principal communication with zero ticket queues or junior handoffs',
    ],
    boundary: 'Available exclusively after completing a Diagnostic or Build engagement.',
  },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQS: FaqItem[] = [
  {
    question: 'What does L⁰ Labs build?',
    answer:
      'L⁰ Labs builds fast, hardened commercial websites and policy-compliant Google Business Profile systems for manufacturers and B2B businesses, executes fixed-scope security baselines and hardening sprints, and engineers offline-first industrial software such as QR traceability apps and CAD plugins.',
  },
  {
    question: 'Why hire a solo-principal engineering lab instead of a larger agency?',
    answer:
      'Larger agencies hand clients from sales account managers to junior developers, losing technical accuracy at every layer. At L⁰ Labs, Sahl handles diagnosis, architecture, implementation, and verification directly—capping active builds at two engagements at a time to protect craft.',
  },
  {
    question: 'Who owns the code, domain, and hosting after launch?',
    answer:
      'You own 100% of the source repository, domain, and deployment accounts such as Cloudflare Pages. Every engagement closes with a Client Verification Ledger documenting before-and-after metrics and reproducible checks—with zero vendor lock-in.',
  },
  {
    question: 'Do you guarantee Google #1 rankings or a specific number of leads?',
    answer:
      'No. L⁰ Labs engineers technically clean, fast, schema-complete websites and policy-compliant Google Business Profiles backed by real facts, and never makes unverified ranking or lead-count guarantees.',
  },
  {
    question: 'Where does L⁰ Labs operate?',
    answer:
      'L⁰ Labs is based in Thrissur, Kerala, India, working closely with manufacturers and commercial businesses across Kerala, Coimbatore, Chennai, and Bengaluru, alongside remote B2B engagements worldwide.',
  },
];

export const COMPARISON_ROWS = [
  {
    dimension: 'Who does the work',
    agency: 'Sales rep pitches; junior team builds',
    freelancer: 'Solo generalist, ad-hoc process',
    l0: 'Principal engineer (Sahl) from Day 1 to verification',
  },
  {
    dimension: 'Stack & maintenance',
    agency: 'Heavy CMS plugins & recurring retainer lock-in',
    freelancer: 'Inconsistent templates & fragile hosting',
    l0: 'Static edge / offline-first systems you own outright',
  },
  {
    dimension: 'Proof at handoff',
    agency: 'Vanity slide deck & vague claims',
    freelancer: 'Live link only',
    l0: 'Signed Verification Ledger with reproducible checks',
  },
] as const;
