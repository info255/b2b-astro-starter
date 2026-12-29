import { useEffect, useRef, useState } from 'react';
import Icon from 'astro-iconset/react';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: Record<string, unknown>[];
  }
}

interface AttributionSnapshot {
  source_page_url: string;
  first_touch_landing: string;
  first_touch_referrer: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
}

export interface RfqFormLabels {
  fullNameLabel: string;
  fullNamePlaceholder: string;
  workEmailLabel: string;
  workEmailPlaceholder: string;
  marketLabel: string;
  marketPlaceholder: string;
  scopeLabel: string;
  companyLabel: string;
  companyPlaceholder: string;
  whatsappLabel: string;
  whatsappPlaceholder: string;
  briefLabel: string;
  briefPlaceholder: string;
  privacyPrefix: string;
  privacyLinkText: string;
  privacySuffix: string;
  submitIdle: string;
  submitBusy: string;
  ndaNote: string;
  cooldownError: string;
  defaultError: string;
  fallbackPrefix: string;
  prefillBanner: string;
}

const DEFAULT_LABELS: RfqFormLabels = {
  fullNameLabel: 'Full Name',
  fullNamePlaceholder: 'Your full name',
  workEmailLabel: 'Work Email',
  workEmailPlaceholder: 'name@company.com',
  marketLabel: 'Destination Market',
  marketPlaceholder: 'e.g. United States, Germany, UK, Canada',
  scopeLabel: 'Program Scope',
  companyLabel: 'Company / Brand Name',
  companyPlaceholder: 'Company or brand name (optional)',
  whatsappLabel: 'Tel / WhatsApp',
  whatsappPlaceholder: 'Tel / WhatsApp number (optional)',
  briefLabel: 'Project Brief & Technical Requirements',
  briefPlaceholder:
    'Share target part category, CAD/STEP download link or reference SKU, alloy/material, surface finish, test needs (RoHS/REACH/mill certs), and estimated batch volume.',
  privacyPrefix: 'I confirm this business inquiry is covered by the',
  privacyLinkText: 'Privacy Policy',
  privacySuffix: 'and request a direct engineering review.',
  submitIdle: 'Submit Project Brief',
  submitBusy: 'Sending Project Brief...',
  ndaNote: 'NDA available on request before sharing proprietary CAD files.',
  cooldownError: 'Please wait a few seconds before sending another submission.',
  defaultError: 'Unable to deliver your project brief right now. Please email us directly.',
  fallbackPrefix: 'Direct fallback:',
  prefillBanner:
    'Project scope pre-filled below. Add your CAD link, material grade, and batch volume.',
};

interface RFQFormProps {
  endpoint: string;
  programScopes: readonly string[];
  defaultScope?: string;
  formLocation?: string;
  cooldownSeconds?: number;
  privacyPath?: string;
  thankYouPath?: string;
  fallbackEmail: string;
  fallbackWhatsappUrl: string;
  fallbackWhatsappDisplay: string;
  siteLocale?: string;
  labels?: RfqFormLabels;
}

const STORAGE_KEY = 'b2b_first_touch_v1';

function readFirstTouch(): AttributionSnapshot {
  if (typeof window === 'undefined') {
    return {
      source_page_url: '',
      first_touch_landing: '',
      first_touch_referrer: '',
      utm_source: '',
      utm_medium: '',
      utm_campaign: '',
    };
  }

  const currentUrl = window.location.href;
  let stored: Partial<AttributionSnapshot> = {};

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as {
        expiresAt?: number;
        data?: Partial<AttributionSnapshot>;
      };
      if (parsed && (!parsed.expiresAt || parsed.expiresAt > Date.now())) {
        stored = parsed.data || {};
      }
    }
  } catch {
    stored = {};
  }

  const params = new URLSearchParams(window.location.search);

  return {
    source_page_url: currentUrl,
    first_touch_landing: stored.first_touch_landing || currentUrl,
    first_touch_referrer: stored.first_touch_referrer || document.referrer || '(direct)',
    utm_source: stored.utm_source || params.get('utm_source') || '',
    utm_medium: stored.utm_medium || params.get('utm_medium') || '',
    utm_campaign: stored.utm_campaign || params.get('utm_campaign') || '',
  };
}

export default function RFQForm({
  endpoint,
  programScopes,
  defaultScope,
  formLocation = 'embedded_rfq',
  cooldownSeconds = 6,
  privacyPath = '/privacy/',
  thankYouPath = '/thank-you/',
  fallbackEmail,
  fallbackWhatsappUrl,
  fallbackWhatsappDisplay,
  siteLocale = 'en',
  labels = DEFAULT_LABELS,
}: RFQFormProps) {
  const [attribution, setAttribution] = useState<AttributionSnapshot>({
    source_page_url: '',
    first_touch_landing: '',
    first_touch_referrer: '',
    utm_source: '',
    utm_medium: '',
    utm_campaign: '',
  });
  const [selectedScope, setSelectedScope] = useState<string>(
    defaultScope && programScopes.includes(defaultScope)
      ? defaultScope
      : programScopes[0] || ''
  );
  const [briefText, setBriefText] = useState<string>('');
  const [prefillBanner, setPrefillBanner] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const lastSubmitAt = useRef<number>(0);

  useEffect(() => {
    setAttribution(readFirstTouch());

    const handlePrefill = (event: Event) => {
      const custom = event as CustomEvent<{ scope?: string; briefNote?: string }>;
      const detail = custom.detail;
      if (!detail) return;
      if (detail.scope && programScopes.includes(detail.scope)) {
        setSelectedScope(detail.scope);
      }
      if (detail.briefNote) {
        setBriefText((prev) =>
          prev.trim().length > 0 &&
          !prev.startsWith('[Selector Scope]') &&
          !prev.startsWith('[Alcance Seleccionado]') &&
          !prev.startsWith('[Document Request]') &&
          !prev.startsWith('[Solicitud de Documento]')
            ? `${detail.briefNote}\n\n${prev}`
            : detail.briefNote || prev
        );
        setPrefillBanner(labels.prefillBanner);
      }
    };

    window.addEventListener('b2b:prefill-rfq', handlePrefill);
    return () => {
      window.removeEventListener('b2b:prefill-rfq', handlePrefill);
    };
  }, [programScopes, labels.prefillBanner]);

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg('');

    const now = Date.now();
    if (now - lastSubmitAt.current < cooldownSeconds * 1000) {
      setErrorMsg(labels.cooldownError);
      return;
    }

    const form = e.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());

    lastSubmitAt.current = now;
    setSubmitting(true);

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          ...payload,
          form_location: formLocation,
          site_locale: siteLocale,
        }),
      });

      const result = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!response.ok || result.ok === false) {
        throw new Error(result.error || labels.defaultError);
      }

      // Fire GA4 / GTM generate_lead only after confirmed 2xx response
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'generate_lead', {
          form_location: formLocation,
          site_locale: siteLocale,
          program_scope: String(payload.program_scope || ''),
          destination_market: String(payload.destination_market || ''),
        });
      }
      if (Array.isArray(window.dataLayer)) {
        window.dataLayer.push({
          event: 'generate_lead',
          form_location: formLocation,
          site_locale: siteLocale,
          program_scope: String(payload.program_scope || ''),
          destination_market: String(payload.destination_market || ''),
        });
      }

      window.location.assign(thankYouPath);
    } catch (err) {
      const message = err instanceof Error ? err.message : labels.defaultError;
      setErrorMsg(message);
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
      noValidate={false}
    >
      {/* Honeypot against automated bots (visually hidden, never filled by humans) */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor={`hp-${formLocation}`}>Leave this field empty</label>
        <input
          id={`hp-${formLocation}`}
          type="text"
          name="company_website"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      {/* First-Touch & Page Attribution Hidden Fields */}
      <input type="hidden" name="site_locale" value={siteLocale} />
      <input type="hidden" name="source_page_url" value={attribution.source_page_url} />
      <input
        type="hidden"
        name="first_touch_landing"
        value={attribution.first_touch_landing}
      />
      <input
        type="hidden"
        name="first_touch_referrer"
        value={attribution.first_touch_referrer}
      />
      <input type="hidden" name="utm_source" value={attribution.utm_source} />
      <input type="hidden" name="utm_medium" value={attribution.utm_medium} />
      <input type="hidden" name="utm_campaign" value={attribution.utm_campaign} />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`full_name_${formLocation}`}
            className="mb-1.5 block text-sm font-semibold text-slate-800"
          >
            {labels.fullNameLabel} <span className="text-red-600">*</span>
          </label>
          <input
            id={`full_name_${formLocation}`}
            type="text"
            name="full_name"
            required
            placeholder={labels.fullNamePlaceholder}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:border-brand-600"
          />
        </div>

        <div>
          <label
            htmlFor={`work_email_${formLocation}`}
            className="mb-1.5 block text-sm font-semibold text-slate-800"
          >
            {labels.workEmailLabel} <span className="text-red-600">*</span>
          </label>
          <input
            id={`work_email_${formLocation}`}
            type="email"
            name="work_email"
            required
            placeholder={labels.workEmailPlaceholder}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:border-brand-600"
          />
        </div>

        <div>
          <label
            htmlFor={`destination_market_${formLocation}`}
            className="mb-1.5 block text-sm font-semibold text-slate-800"
          >
            {labels.marketLabel} <span className="text-red-600">*</span>
          </label>
          <input
            id={`destination_market_${formLocation}`}
            type="text"
            name="destination_market"
            required
            placeholder={labels.marketPlaceholder}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:border-brand-600"
          />
        </div>

        <div>
          <label
            htmlFor={`program_scope_${formLocation}`}
            className="mb-1.5 block text-sm font-semibold text-slate-800"
          >
            {labels.scopeLabel} <span className="text-red-600">*</span>
          </label>
          <select
            id={`program_scope_${formLocation}`}
            name="program_scope"
            required
            value={selectedScope}
            onChange={(e) => setSelectedScope(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-600"
          >
            {programScopes.map((scope) => (
              <option key={scope} value={scope}>
                {scope}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor={`company_name_${formLocation}`}
            className="mb-1.5 block text-sm font-semibold text-slate-800"
          >
            {labels.companyLabel}
          </label>
          <input
            id={`company_name_${formLocation}`}
            type="text"
            name="company_name"
            placeholder={labels.companyPlaceholder}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:border-brand-600"
          />
        </div>

        <div>
          <label
            htmlFor={`whatsapp_${formLocation}`}
            className="mb-1.5 block text-sm font-semibold text-slate-800"
          >
            {labels.whatsappLabel}
          </label>
          <input
            id={`whatsapp_${formLocation}`}
            type="text"
            name="whatsapp"
            placeholder={labels.whatsappPlaceholder}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:border-brand-600"
          />
        </div>
      </div>

      <div className="mt-5">
        {prefillBanner && (
          <div className="mb-3 rounded-lg border border-brand-200 bg-brand-50 px-3.5 py-2 text-xs font-medium text-brand-900">
            {prefillBanner}
          </div>
        )}
        <label
          htmlFor={`project_brief_${formLocation}`}
          className="mb-1.5 block text-sm font-semibold text-slate-800"
        >
          {labels.briefLabel} <span className="text-red-600">*</span>
        </label>
        <textarea
          id={`project_brief_${formLocation}`}
          name="project_brief"
          required
          rows={5}
          value={briefText}
          onChange={(e) => setBriefText(e.target.value)}
          placeholder={labels.briefPlaceholder}
          className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:border-brand-600"
        />
      </div>

      <div className="mt-4 flex items-start gap-2.5">
        <input
          id={`privacy_agree_${formLocation}`}
          type="checkbox"
          name="privacy_agree"
          required
          className="mt-1 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
        />
        <label
          htmlFor={`privacy_agree_${formLocation}`}
          className="text-xs leading-relaxed text-slate-600"
        >
          {labels.privacyPrefix}{' '}
          <a href={privacyPath} className="font-semibold text-brand-700 underline">
            {labels.privacyLinkText}
          </a>{' '}
          {labels.privacySuffix}
        </label>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <p className="font-medium">{errorMsg}</p>
          <p className="mt-1 text-xs text-red-700">
            {labels.fallbackPrefix}{' '}
            <a href={`mailto:${fallbackEmail}`} className="underline">
              {fallbackEmail}
            </a>{' '}
            /{' '}
            <a
              href={fallbackWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              WhatsApp {fallbackWhatsappDisplay}
            </a>
            .
          </p>
        </div>
      )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Icon name="lucide:send" className="h-4 w-4" />
          <span>{submitting ? labels.submitBusy : labels.submitIdle}</span>
        </button>
        <p className="text-xs text-slate-500">{labels.ndaNote}</p>
      </div>
    </form>
  );
}
