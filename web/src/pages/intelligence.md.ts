import { createMarkdownEndpoint, renderUpcomingDivisionMarkdown } from '../lib/markdown';

export function GET(): Response {
  return createMarkdownEndpoint(
    renderUpcomingDivisionMarkdown({
      index: '03',
      slug: 'intelligence',
      name: 'L⁰ intelligence',
      description:
        'L⁰ intelligence is an upcoming division of L⁰ labs. L⁰ engineering and L⁰ research are active today for client builds, software, and original products.',
      scopeNote:
        'upcoming division of L⁰ labs. dedicated analytics, modeling, and intelligence systems for this division will be made functional in a later phase.',
    })
  );
}
