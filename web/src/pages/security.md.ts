import { createMarkdownEndpoint, renderUpcomingDivisionMarkdown } from '../lib/markdown';

export function GET(): Response {
  return createMarkdownEndpoint(
    renderUpcomingDivisionMarkdown({
      index: '02',
      slug: 'security',
      name: 'L⁰ cybersecurity',
      description:
        'L⁰ cybersecurity is an upcoming division of L⁰ labs. L⁰ engineering and L⁰ research are active today for client builds, software, and original products.',
      scopeNote:
        'upcoming division of L⁰ labs. dedicated capabilities and tooling for this division will be made functional in a later phase.',
    })
  );
}
