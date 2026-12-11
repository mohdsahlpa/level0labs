import { CAPACITY, DISCIPLINES, FAQS, FIELD_LOG, OFFERS, SITE } from '../data/site';

function frontmatter(fields: Record<string, string>): string {
  const lines = Object.entries(fields).map(([key, value]) => {
    const safe = value.replace(/\r?\n/g, ' ').trim();
    return `${key}: ${safe}`;
  });
  return ['---', ...lines, '---'].join('\n');
}

export function renderHomeMarkdown(): string {
  const header = frontmatter({
    title: SITE.title,
    description: SITE.description,
    url: `${SITE.url}/`,
    motto: SITE.motto,
    principal: SITE.principal.name,
    location: `${SITE.principal.city}, ${SITE.principal.region}, india`,
    capacity: `${CAPACITY.slots.build_open} of ${CAPACITY.slots.build_max} project slots open (${CAPACITY.quarter})`,
    response_sla: `${CAPACITY.response_sla_hours}h direct principal response`,
    contact: SITE.email,
  });

  const divisionBlocks = DISCIPLINES.map((d) => {
    const meta = d.href ? `[${d.status}] · route: ${SITE.url}${d.href}` : `[${d.status}]`;
    const bodyList =
      d.tracks && d.tracks.length > 0
        ? `\n${d.tracks.map((t) => `- **${t.code} ${t.name}** — ${t.outcome} (${t.deliverable})`).join('\n')}`
        : d.deliverables.length > 0
          ? `\n${d.deliverables.map((item) => `- ${item}`).join('\n')}`
          : '';
    return `### ${d.index} / ${d.name} (${meta})\n\n${d.summary}${bodyList}`;
  }).join('\n\n');

  const featuredIds = new Set(['L⁰-002', 'L⁰-003', 'L⁰-004']);
  const selectedBlocks = FIELD_LOG.filter((item) => featuredIds.has(item.id))
    .map((entry) => {
      const link = entry.liveUrl
        ? `live: ${entry.liveUrl}`
        : entry.repoUrl
          ? `source: ${entry.repoUrl}`
          : '';
      return `- **${entry.id} · ${entry.title}** (${entry.track} · [${entry.status}]): ${entry.outcome} problem: ${entry.problem}${link ? ` (${link})` : ''}`;
    })
    .join('\n');

  const offerBlocks = OFFERS.map(
    (offer) => `- **${offer.code}** (${offer.duration}) — **${offer.name}**: ${offer.summary}`
  ).join('\n');

  const faqBlocks = FAQS.map((f) => `### ${f.question}\n\n${f.answer}`).join('\n\n');

  return `${header}

# engineering software, systems and infrastructure.

> ${SITE.motto}

L⁰ labs (level0 labs) is a solo-principal engineering lab in ${SITE.principal.city}, ${SITE.principal.region} — shipping focused websites, online stores, custom software, workflow automations, and cloud/iot infrastructure alongside original browser-local and on-device products.

- **website:** ${SITE.url}/
- **principal:** ${SITE.principal.name} (${SITE.principal.title} · ${SITE.principal.city}, ${SITE.principal.region})
- **email:** ${SITE.email}
- **whatsapp:** [${SITE.whatsapp.display}](${SITE.whatsapp.url})
- **github:** ${SITE.social.github}
- **linkedin:** ${SITE.social.linkedin}
- **capacity:** ${CAPACITY.slots.build_open} of ${CAPACITY.slots.build_max} project slots open (${CAPACITY.quarter}) · ${CAPACITY.response_sla_hours}h principal response
- **archive:** [field log](${SITE.url}/field-log) · [llms.txt](${SITE.url}/llms.txt) · [llms-full.txt](${SITE.url}/llms-full.txt)

## 00 / divisions & commercial tracks

${divisionBlocks}

## 01 / selected proof

${selectedBlocks}

full archive with problem, approach, outcome, verification ledgers, and source links: [field log](${SITE.url}/field-log) ([markdown](${SITE.url}/field-log.md)).

## 02 / signed architecture & engagement tiers

L⁰ labs is run directly by ${SITE.principal.name} in ${SITE.principal.city}, ${SITE.principal.region}, combining direct client engineering with in-house product research. fixed-scope white-label and agency offload builds are supported. every build closes with 100% client ownership and a signed verification ledger.

${offerBlocks}

## 03 / frequently asked questions

${faqBlocks}

## 04 / initiate a briefing

1. **01 / scope:** free initial scoping & direct principal reply within ${CAPACITY.response_sla_hours}h.
2. **02 / brief:** fixed-scope build proposal or a 3–5 day \`L⁰ / diagnostic\` teardown.
3. **03 / handoff:** 100% client-owned repo, infra & signed verification ledger at close.

- direct email: [${SITE.email}](mailto:${SITE.email})
- direct whatsapp: [${SITE.whatsapp.display}](${SITE.whatsapp.url})
- web briefing intake: ${SITE.url}/#briefing (JSON POST endpoint: \`${SITE.url}/api/brief\`)
`;
}

export function renderFieldLogMarkdown(): string {
  const header = frontmatter({
    title: 'field log · client builds & lab products · L⁰ labs',
    description:
      'verified client builds and lab products by L⁰ labs across commercial websites, online stores, offline industrial systems, cad plugins, and local research.',
    url: `${SITE.url}/field-log`,
    records: String(FIELD_LOG.length),
    principal: SITE.principal.name,
    contact: SITE.email,
  });

  const entries = FIELD_LOG.map((entry) => {
    const links = [
      entry.liveUrl ? `- **live:** ${entry.liveUrl}` : '',
      entry.repoUrl ? `- **source:** ${entry.repoUrl}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    return `## ${entry.id} · ${entry.title}

- **track:** ${entry.track}
- **division:** ${entry.division}
- **status:** [${entry.status}]
- **attribution:** ${entry.attribution}
- **outcome:** ${entry.outcome}
- **problem:** ${entry.problem}
- **approach:** ${entry.approach}
- **constraints:** ${entry.constraints}
- **verification:** ${entry.verification}
- **stack:** ${entry.stack.join(', ')}${links ? `\n${links}` : ''}`;
  }).join('\n\n');

  return `${header}

# field log.

client deployments from L⁰ engineering alongside original product prototypes from L⁰ research, each documented with its honest lifecycle status and verification proof.

${entries}

---

direct principal contact: [${SITE.email}](mailto:${SITE.email}) · [home](${SITE.url}/)
`;
}

export function renderUpcomingDivisionMarkdown(options: {
  index: '02' | '03';
  slug: 'security' | 'intelligence';
  name: string;
  description: string;
  scopeNote: string;
}): string {
  const header = frontmatter({
    title: `${options.name} · upcoming division · L⁰ labs`,
    description: options.description,
    url: `${SITE.url}/${options.slug}`,
    status: 'upcoming division',
    robots: 'noindex, follow',
    principal: SITE.principal.name,
  });

  return `${header}

# ${options.name}.

\`${options.index} // [upcoming division]\`

${options.scopeNote}

active today:
- \`00 / L⁰ engineering\`: websites, online stores, custom software, automations, system design, infra & iot ([home](${SITE.url}/))
- \`01 / L⁰ research\`: applied ai and original lab products ([field log](${SITE.url}/field-log))

contact: [${SITE.email}](mailto:${SITE.email})
`;
}

export function createMarkdownEndpoint(body: string): Response {
  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
    },
  });
}
