import { createMarkdownEndpoint, renderHomeMarkdown } from '../lib/markdown';

export function GET(): Response {
  return createMarkdownEndpoint(renderHomeMarkdown());
}
