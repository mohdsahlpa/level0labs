interface BriefEnv {
  RESEND_API_KEY?: string;
  RESEND_TO_EMAIL?: string;
  RESEND_FROM_EMAIL?: string;
}

interface BriefPayload {
  sender?: string;
  contact?: string;
  notes?: string;
  tier?: string;
  scopes?: string[];
  company_website?: string;
}

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
};

function respond(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}

export async function onRequestPost(context: {
  request: Request;
  env: BriefEnv;
}): Promise<Response> {
  let payload: BriefPayload;
  try {
    payload = (await context.request.json()) as BriefPayload;
  } catch {
    return respond({ ok: false, error: 'invalid request payload' }, 400);
  }

  // Silent honeypot trap for automated bots
  if (typeof payload.company_website === 'string' && payload.company_website.trim().length > 0) {
    return respond({ ok: true });
  }

  const sender = String(payload.sender || '')
    .trim()
    .slice(0, 140);
  const contact = String(payload.contact || '')
    .trim()
    .slice(0, 160);
  const notes = String(payload.notes || '')
    .trim()
    .slice(0, 4000);
  const tier = String(payload.tier || '')
    .trim()
    .slice(0, 60);
  const scopes = Array.isArray(payload.scopes)
    ? payload.scopes
        .map((s) =>
          String(s || '')
            .trim()
            .slice(0, 40)
        )
        .filter(Boolean)
        .slice(0, 6)
    : [];

  if (!sender || !contact || notes.length < 10) {
    return respond(
      { ok: false, error: 'complete all required fields (10+ characters in scope)' },
      400
    );
  }

  const apiKey = context.env.RESEND_API_KEY;
  if (!apiKey) {
    return respond({ ok: false, fallback: true, reason: 'mail_provider_not_configured' }, 503);
  }

  const toEmail = context.env.RESEND_TO_EMAIL || 'brief@level0labs.com';
  const fromEmail = context.env.RESEND_FROM_EMAIL || 'L⁰ labs <brief@level0labs.com>';

  const metaLines = [
    tier ? `tier: ${tier}` : '',
    scopes.length ? `focus: ${scopes.join(', ')}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const mailRes = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [toEmail],
      subject: `L⁰ briefing // ${sender.toLowerCase()}`,
      text: `from: ${sender}\nreply via: ${contact}${metaLines ? `\n${metaLines}` : ''}\n\nscope:\n${notes}\n\nsource: https://level0labs.com/#briefing`,
    }),
  });

  if (!mailRes.ok) {
    return respond({ ok: false, fallback: true, reason: 'upstream_delivery_failed' }, 502);
  }

  return respond({ ok: true });
}
