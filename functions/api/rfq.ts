interface Env {
  RESEND_API_KEY?: string;
  RFQ_TO_EMAIL?: string;
  RFQ_FROM_EMAIL?: string;
  WEBHOOK_URL?: string;
  FEISHU_WEBHOOK_URL?: string;
}

interface PagesContext {
  request: Request;
  env: Env;
}

interface RfqPayload {
  full_name: string;
  work_email: string;
  destination_market: string;
  program_scope: string;
  company_name?: string;
  whatsapp?: string;
  project_brief: string;
  company_website?: string;
  source_page_url?: string;
  first_touch_landing?: string;
  first_touch_referrer?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  form_location?: string;
  site_locale?: string;
}

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function cleanStr(val: unknown, maxLen = 2000): string {
  return typeof val === 'string' ? val.trim().slice(0, maxLen) : '';
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export const onRequestPost = async (context: PagesContext): Promise<Response> => {
  const { request, env } = context;

  let raw: Record<string, unknown> = {};
  const contentType = request.headers.get('content-type') || '';

  try {
    if (contentType.includes('application/json')) {
      raw = (await request.json()) as Record<string, unknown>;
    } else if (
      contentType.includes('multipart/form-data') ||
      contentType.includes('application/x-www-form-urlencoded')
    ) {
      const formData = await request.formData();
      formData.forEach((value, key) => {
        if (typeof value === 'string') {
          raw[key] = value;
        }
      });
    } else {
      return jsonResponse({ ok: false, error: 'Unsupported Content-Type' }, 415);
    }
  } catch {
    return jsonResponse({ ok: false, error: 'Malformed request payload' }, 400);
  }

  // Silent drop for honeypot triggers
  if (cleanStr(raw.company_website, 200).length > 0) {
    return jsonResponse({ ok: true, filtered: true }, 200);
  }

  const payload: RfqPayload = {
    full_name: cleanStr(raw.full_name, 120),
    work_email: cleanStr(raw.work_email, 160),
    destination_market: cleanStr(raw.destination_market, 160),
    program_scope: cleanStr(raw.program_scope, 160),
    company_name: cleanStr(raw.company_name, 160),
    whatsapp: cleanStr(raw.whatsapp, 80),
    project_brief: cleanStr(raw.project_brief, 4000),
    source_page_url: cleanStr(raw.source_page_url, 500),
    first_touch_landing: cleanStr(raw.first_touch_landing, 500),
    first_touch_referrer: cleanStr(raw.first_touch_referrer, 500),
    utm_source: cleanStr(raw.utm_source, 120),
    utm_medium: cleanStr(raw.utm_medium, 120),
    utm_campaign: cleanStr(raw.utm_campaign, 120),
    form_location: cleanStr(raw.form_location, 100),
    site_locale: cleanStr(raw.site_locale, 16) || 'en',
  };

  if (
    !payload.full_name ||
    !payload.work_email ||
    !payload.destination_market ||
    !payload.program_scope ||
    !payload.project_brief
  ) {
    return jsonResponse(
      { ok: false, error: 'Please complete all required inquiry fields.' },
      400
    );
  }

  if (!isValidEmail(payload.work_email)) {
    return jsonResponse(
      { ok: false, error: 'Please enter a valid business email address.' },
      400
    );
  }

  const deliveredChannels: string[] = [];
  const errors: string[] = [];
  const submittedAt = new Date().toISOString();

  // 1. Resend Email Notification
  if (env.RESEND_API_KEY && env.RFQ_TO_EMAIL) {
    const fromEmail = env.RFQ_FROM_EMAIL || 'RFQ Desk <onboarding@resend.dev>';
    const textBody = [
      `New B2B Project Brief (${submittedAt})`,
      `----------------------------------------`,
      `Full Name: ${payload.full_name}`,
      `Work Email: ${payload.work_email}`,
      `Company: ${payload.company_name || '-'}`,
      `Destination Market: ${payload.destination_market}`,
      `Program Scope: ${payload.program_scope}`,
      `WhatsApp / Tel: ${payload.whatsapp || '-'}`,
      ``,
      `Project Brief:`,
      payload.project_brief,
      ``,
      `Attribution & Source:`,
      `- Site Locale: ${payload.site_locale || 'en'}`,
      `- Form Location: ${payload.form_location || '-'}`,
      `- Source Page: ${payload.source_page_url || '-'}`,
      `- First-Touch Landing: ${payload.first_touch_landing || '-'}`,
      `- First-Touch Referrer: ${payload.first_touch_referrer || '-'}`,
      `- UTM: ${payload.utm_source || '-'} / ${payload.utm_medium || '-'} / ${payload.utm_campaign || '-'}`,
    ].join('\n');

    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [env.RFQ_TO_EMAIL],
          reply_to: payload.work_email,
          subject: `[RFQ] ${payload.program_scope} - ${payload.company_name || payload.full_name} (${payload.destination_market})`,
          text: textBody,
        }),
      });
      if (res.ok) {
        deliveredChannels.push('resend');
      } else {
        errors.push(`resend:${res.status}`);
      }
    } catch {
      errors.push('resend:network_error');
    }
  }

  // 2. Feishu Custom Bot Webhook
  if (env.FEISHU_WEBHOOK_URL) {
    const feishuText = [
      `New B2B RFQ Lead (${payload.site_locale || 'en'})`,
      `Name: ${payload.full_name} (${payload.company_name || 'No company'})`,
      `Email: ${payload.work_email}`,
      `Market: ${payload.destination_market}`,
      `Scope: ${payload.program_scope}`,
      `WhatsApp: ${payload.whatsapp || '-'}`,
      `Brief: ${payload.project_brief}`,
      `Source Page: ${payload.source_page_url || '-'}`,
      `First Touch: ${payload.first_touch_landing || '-'} (ref: ${payload.first_touch_referrer || '-'})`,
      `UTM: ${payload.utm_source || '-'} / ${payload.utm_medium || '-'} / ${payload.utm_campaign || '-'}`,
    ].join('\n');

    try {
      const res = await fetch(env.FEISHU_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          msg_type: 'text',
          content: { text: feishuText },
        }),
      });
      if (res.ok) {
        deliveredChannels.push('feishu');
      } else {
        errors.push(`feishu:${res.status}`);
      }
    } catch {
      errors.push('feishu:network_error');
    }
  }

  // 3. Generic JSON Webhook (Zapier / Make / CRM / n8n)
  if (env.WEBHOOK_URL) {
    try {
      const res = await fetch(env.WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submitted_at: submittedAt,
          ...payload,
        }),
      });
      if (res.ok) {
        deliveredChannels.push('webhook');
      } else {
        errors.push(`webhook:${res.status}`);
      }
    } catch {
      errors.push('webhook:network_error');
    }
  }

  const configuredChannels =
    Boolean(env.RESEND_API_KEY && env.RFQ_TO_EMAIL) ||
    Boolean(env.FEISHU_WEBHOOK_URL) ||
    Boolean(env.WEBHOOK_URL);

  if (configuredChannels && deliveredChannels.length === 0) {
    return jsonResponse(
      {
        ok: false,
        error:
          'Inquiry delivery channels failed temporarily. Please email our engineering desk directly.',
        details: errors,
      },
      502
    );
  }

  if (!configuredChannels) {
    console.warn('[RFQ DRY-RUN] No notification env vars configured. Received:', {
      email: payload.work_email,
      market: payload.destination_market,
      scope: payload.program_scope,
    });
    return jsonResponse({
      ok: true,
      mode: 'dry-run',
      note: 'Configure RESEND_API_KEY + RFQ_TO_EMAIL, FEISHU_WEBHOOK_URL, or WEBHOOK_URL in Cloudflare Pages settings.',
    });
  }

  return jsonResponse({
    ok: true,
    channels: deliveredChannels,
  });
};
