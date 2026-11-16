import { useState } from 'react';
import { ArrowLeft, Check, Copy } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { BrandLogo } from './BrandLogo';

export function TermsView() {
  const { siteContent, isAuthorizedOwner, notify } = usePortal();
  const [copied, setCopied] = useState(false);

  const handleCopyDirectUrl = async () => {
    const url = `${window.location.origin}${window.location.pathname}#terms`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      notify('success', 'Copied direct Terms URL.');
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
                  <span>Copy Direct URL</span>
                </>
              )}
            </button>
          )}
        </div>

        <h1 className="font-display text-3xl font-bold tracking-tight text-[#F8FAFC]">
          Terms of Service &amp; EULA
        </h1>
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] font-mono tabular-nums">
          <BrandLogo className="h-7 w-auto" />
          <span aria-hidden="true">·</span>
          <span>Effective {siteContent.effectiveDate}</span>
          <span aria-hidden="true">·</span>
          <span>{siteContent.flagshipPlatforms}</span>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          1. Acceptance &amp; Platform Terms
        </h2>
        <p className="text-sm text-[#CBD5E1] leading-relaxed">
          By downloading, installing, or using {siteContent.flagshipName} or any application
          published by QukLab.Studio, you agree to these Terms of Service alongside the Google Play
          Terms of Service or Apple Licensed Application End User License Agreement, as applicable.
        </p>
      </section>

      <section className="space-y-3 pt-6 border-t border-[#1E293B]">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          2. Software License &amp; Acceptable Use
        </h2>
        <p className="text-sm text-[#CBD5E1] leading-relaxed">
          QukLab.Studio grants you a personal, non-exclusive, non-transferable, revocable license to
          use our mobile applications for lawful personal or commercial utility tasks. You agree not
          to decompile, disrupt API endpoints, or automate abusive traffic against our services.
        </p>
      </section>

      <section className="space-y-3 pt-6 border-t border-[#1E293B]">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          3. AI-Assisted Features Disclaimer
        </h2>
        <p className="text-sm text-[#CBD5E1] leading-relaxed">
          AI-generated summaries, alerts, or drafts are provided as informational productivity aids.
          You are responsible for verifying critical information before relying on outputs for
          safety, legal, medical, or financial decisions.
        </p>
      </section>

      <section className="space-y-3 pt-6 border-t border-[#1E293B]">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          4. Subscriptions, Billing &amp; Refunds
        </h2>
        <p className="text-sm text-[#CBD5E1] leading-relaxed">
          In-app purchases and recurring subscriptions are billed through Google Play or Apple App
          Store. Subscriptions renew automatically unless cancelled at least 24 hours before the end
          of the active billing cycle inside your store account settings.
        </p>
      </section>

      <section className="space-y-3 pt-6 border-t border-[#1E293B]">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          5. Contact &amp; Notices
        </h2>
        <p className="text-sm text-[#CBD5E1] leading-relaxed">
          Legal inquiries and notices may be sent to{' '}
          <a href="mailto:quklab.studio@gmail.com" className="text-[#22D3EE] hover:underline">
            quklab.studio@gmail.com
          </a>
          .
        </p>
      </section>
    </article>
  );
}
