interface PagesEnv {
  ASSETS: {
    fetch: (input: Request | string, init?: RequestInit) => Promise<Response>;
  };
}

const ROUTE_MARKDOWN_MAP: Record<string, string> = {
  '/': '/index.md',
  '/index': '/index.md',
  '/index.html': '/index.md',
  '/field-log': '/field-log.md',
  '/field-log/': '/field-log.md',
  '/field-log/index.html': '/field-log.md',
  '/security': '/security.md',
  '/security/': '/security.md',
  '/security/index.html': '/security.md',
  '/intelligence': '/intelligence.md',
  '/intelligence/': '/intelligence.md',
  '/intelligence/index.html': '/intelligence.md',
};

const DIRECT_MARKDOWN_PATHS = new Set([
  '/index.md',
  '/field-log.md',
  '/security.md',
  '/intelligence.md',
]);

function parseAcceptQuality(paramPart: string | undefined): number {
  if (!paramPart) return 1;
  const match = /^q\s*=\s*(\d+(?:\.\d+)?)$/i.exec(paramPart.trim());
  if (!match) return 1;
  const parsed = Number.parseFloat(match[1]);
  if (Number.isNaN(parsed)) return 0;
  return Math.max(0, Math.min(1, parsed));
}

function prefersMarkdown(acceptHeader: string | null): boolean {
  if (!acceptHeader) return false;
  let markdownQuality = 0;
  let htmlQuality = 0;

  for (const rawRange of acceptHeader.split(',')) {
    const segments = rawRange.trim().split(';');
    const mediaType = segments[0]?.trim().toLowerCase();
    if (!mediaType) continue;

    let quality = 1;
    for (let i = 1; i < segments.length; i += 1) {
      const seg = segments[i]?.trim();
      if (seg?.toLowerCase().startsWith('q=')) {
        quality = parseAcceptQuality(seg);
        break;
      }
    }

    if (mediaType === 'text/markdown') {
      markdownQuality = Math.max(markdownQuality, quality);
    } else if (mediaType === 'text/html' || mediaType === 'application/xhtml+xml') {
      htmlQuality = Math.max(htmlQuality, quality);
    }
  }

  return markdownQuality > 0 && markdownQuality >= htmlQuality;
}

function estimateMarkdownTokens(markdown: string): number {
  return Math.max(1, Math.ceil(markdown.length / 4));
}

function appendVary(headers: Headers, token: string): void {
  const existing = headers.get('Vary');
  if (!existing) {
    headers.set('Vary', token);
    return;
  }
  const values = existing
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  if (!values.includes(token.toLowerCase())) {
    headers.set('Vary', `${existing}, ${token}`);
  }
}

export async function onRequest(context: {
  request: Request;
  env: PagesEnv;
  next: () => Promise<Response>;
}): Promise<Response> {
  const { request, env, next } = context;
  const method = request.method.toUpperCase();
  if (method !== 'GET' && method !== 'HEAD') {
    return next();
  }

  const url = new URL(request.url);
  const directMarkdown = DIRECT_MARKDOWN_PATHS.has(url.pathname);
  const mappedMarkdown = ROUTE_MARKDOWN_MAP[url.pathname];

  if (!directMarkdown && !mappedMarkdown) {
    return next();
  }

  if (directMarkdown || prefersMarkdown(request.headers.get('Accept'))) {
    const targetPath = directMarkdown ? url.pathname : mappedMarkdown;
    const assetUrl = new URL(targetPath, url.origin);
    const assetRes = await env.ASSETS.fetch(new Request(assetUrl.toString(), { method: 'GET' }));

    if (assetRes.ok) {
      const markdownBody = await assetRes.text();
      const tokenCount = estimateMarkdownTokens(markdownBody);
      const byteLength = new TextEncoder().encode(markdownBody).byteLength;

      return new Response(method === 'HEAD' ? null : markdownBody, {
        status: 200,
        headers: {
          'Content-Type': 'text/markdown; charset=utf-8',
          'Content-Length': String(byteLength),
          Vary: 'Accept',
          'x-markdown-tokens': String(tokenCount),
          'Content-Signal': 'ai-train=yes, search=yes, ai-input=yes',
          'Cache-Control': 'public, max-age=3600',
          'X-Frame-Options': 'DENY',
          'X-Content-Type-Options': 'nosniff',
          'Referrer-Policy': 'strict-origin-when-cross-origin',
          'Cross-Origin-Resource-Policy': 'cross-origin',
          'X-L0-Signal': 'zero layers. pure signal.',
          'X-L0-Architecture': 'signed / solo-principal',
          'X-L0-Principal': 'sahl',
          'X-L0-Trackers': '0',
        },
      });
    }
  }

  const htmlRes = await next();
  const headers = new Headers(htmlRes.headers);
  appendVary(headers, 'Accept');
  if (mappedMarkdown) {
    headers.append('Link', `<${mappedMarkdown}>; rel="alternate"; type="text/markdown"`);
  }

  return new Response(htmlRes.body, {
    status: htmlRes.status,
    statusText: htmlRes.statusText,
    headers,
  });
}
