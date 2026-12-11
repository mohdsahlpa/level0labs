import { createMarkdownEndpoint, renderFieldLogMarkdown } from '../lib/markdown';

export function GET(): Response {
  return createMarkdownEndpoint(renderFieldLogMarkdown());
}
