import { useState } from 'react';
import { ArrowLeft, Check, Copy } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import {
  DEVELOPER_NAME,
  GEOVIGIL_WEB_URL,
  LIABILITY_STATEMENT,
  OWNER_EMAIL,
  SITE_URL,
} from '../../lib/siteContent';
import { BrandLogo } from './BrandLogo';

export function TermsView() {
  const { siteContent, isAuthorizedOwner, notify } = usePortal();
  const [copied, setCopied] = useState(false);

  const handleCopyDirectUrl = async () => {
    const url = `${window.location.origin}/terms.html`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      notify('success', 'Copied static Terms of Service URL.');
      setTimeout(() => setCopied(false), 1600);
    } catch {
      notify('error', 'Clipboard unavailable.');
    }
  };

  return (
    <article className="max-w-3xl space-y-8">
      <div className="space-y-3 pb-6 border-b border-[#1E293B]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <a
            href="#home"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#94A3B8] hover:text-[#22D3EE] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Overview</span>
          </a>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/terms.html"
              className="px-3 py-1.5 text-xs font-medium text-[#CBD5E1] bg-[#0F172A] border border-[#1E293B] hover:border-[#334155] rounded-md"
            >
              Standalone HTML
            </a>
            {isAuthorizedOwner && (
              <button
                type="button"
                onClick={handleCopyDirectUrl}
                className="px-3 py-1.5 text-xs font-medium text-[#F8FAFC] bg-[#0F172A] border border-[#1E293B] hover:border-[#334155] rounded-md inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#22C55E]" aria-hidden="true" />
                    <span className="text-[#22C55E]">Copied URL</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy Static URL</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        <h1 className="font-display text-3xl font-bold tracking-tight text-[#F8FAFC]">
          Terms of Service
        </h1>
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] font-mono tabular-nums">
          <BrandLogo className="h-8 sm:h-9 w-auto" />
          <span aria-hidden="true">·</span>
          <span>Developer: {DEVELOPER_NAME}</span>
          <span aria-hidden="true">·</span>
          <span>Republic of Singapore</span>
          <span aria-hidden="true">·</span>
          <span>Effective {siteContent.effectiveDate}</span>
          <span aria-hidden="true">·</span>
          <span>{siteContent.flagshipPlatforms}</span>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          1. Scope &amp; Free Access
        </h2>
        <p className="text-sm text-[#CBD5E1] leading-relaxed">
          These Terms govern your use of the <strong className="text-[#F8FAFC]">QukLab.Studio</strong>{' '}
          website (
          <a href={SITE_URL} className="text-[#22D3EE] hover:underline">
            {SITE_URL}
          </a>
          ) and <strong className="text-[#F8FAFC]">{siteContent.flagshipName}</strong> (
          <a
            href={GEOVIGIL_WEB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#22D3EE] hover:underline"
          >
            {GEOVIGIL_WEB_URL}
          </a>
          ) on Web and Android. {siteContent.flagshipName} is completely free of charge with no ads,
          no paid features, no in-app payments, and no user accounts. You agree not to disrupt,
          overload, scrape abusively, or misuse our servers or public forms.
        </p>
      </section>

      <section className="space-y-3 pt-6 border-t border-[#1E293B]">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          2. Reference Use &amp; Limitation of Liability
        </h2>
        <div className="rounded-lg border border-[#1E293B] bg-[#0F172A] p-4">
          <p className="text-sm text-[#F8FAFC] leading-relaxed">{LIABILITY_STATEMENT}</p>
        </div>
      </section>

      <section className="space-y-3 pt-6 border-t border-[#1E293B]">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          3. Intellectual Property &amp; Third-Party Licences
        </h2>
        <p className="text-sm text-[#CBD5E1] leading-relaxed">
          The <strong className="text-[#F8FAFC]">QukLab.Studio</strong> name, logo, and original
          content remain reserved by QukLab.Studio (Developer: {DEVELOPER_NAME}). Third-party data,
          map, font, and open-source software components—including Open-Meteo, ipwho.is, GeoJS,
          OpenFreeMap, OpenStreetMap, USGS, GDACS, NASA EONET, NOAA, UN News, and Google
          Fonts—remain under their own licences and terms.
        </p>
      </section>

      <section className="space-y-3 pt-6 border-t border-[#1E293B]">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          4. Privacy, Support &amp; Governing Law
        </h2>
        <p className="text-sm text-[#CBD5E1] leading-relaxed">
          Data handling is described in our{' '}
          <a href="#privacy-policy" className="text-[#22D3EE] hover:underline">
            Privacy Policy
          </a>
          . Support is available via{' '}
          <a href="#support" className="text-[#22D3EE] hover:underline">
            Dedicated Application Support
          </a>{' '}
          and{' '}
          <a href={`mailto:${OWNER_EMAIL}`} className="text-[#22D3EE] hover:underline">
            {OWNER_EMAIL}
          </a>{' '}
          ({siteContent.operatingHours}), with replies within 3 business days. These Terms are
          governed by the laws of the{' '}
          <strong className="text-[#F8FAFC]">Republic of Singapore</strong>, without limiting any
          mandatory consumer rights applicable under your local law.
        </p>
      </section>
    </article>
  );
}
