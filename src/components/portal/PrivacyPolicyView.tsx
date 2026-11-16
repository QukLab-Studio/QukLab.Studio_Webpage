import { useState } from 'react';
import { ArrowLeft, Check, Copy } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { BrandLogo } from './BrandLogo';

export function PrivacyPolicyView() {
  const { siteContent, isAuthorizedOwner, notify } = usePortal();
  const [copied, setCopied] = useState(false);

  const handleCopyDirectUrl = async () => {
    const url = `${window.location.origin}${window.location.pathname}#privacy-policy`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      notify('success', 'Copied direct Privacy Policy URL.');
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
          Privacy Policy
        </h1>
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] font-mono tabular-nums">
          <BrandLogo className="h-7 w-auto" />
          <span aria-hidden="true">·</span>
          <span>Effective {siteContent.effectiveDate}</span>
          <span aria-hidden="true">·</span>
          <span>{siteContent.flagshipName} ({siteContent.flagshipPlatforms})</span>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          1. Scope &amp; Studio Commitment
        </h2>
        <p className="text-sm text-[#CBD5E1] leading-relaxed">
          QukLab.Studio (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;) builds
          high-utility mobile applications for Android and iOS, including{' '}
          <strong className="text-[#F8FAFC]">{siteContent.flagshipName}</strong>. This Privacy
          Policy governs information processed by our mobile software and compliance portal. We
          engineer applications around local-first execution and strict data minimization.
        </p>
      </section>

      <section className="space-y-3 pt-6 border-t border-[#1E293B]">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          2. Categories of Information Processed
        </h2>
        <ul className="space-y-2.5 text-sm text-[#CBD5E1] leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-[#F8FAFC]">Local Application State:</strong> Preferences, saved
            templates, and user-created utility files remain on your device unless you explicitly
            trigger an export or cloud sync action.
          </li>
          <li>
            <strong className="text-[#F8FAFC]">AI-Assisted Inputs:</strong> When you initiate an
            AI-powered feature inside an app, only the active prompt or input you submit is
            transmitted over encrypted HTTPS/TLS to generate the requested result.
          </li>
          <li>
            <strong className="text-[#F8FAFC]">Support Requests:</strong> If you email{' '}
            <a href="mailto:quklab.studio@gmail.com" className="text-[#22D3EE] hover:underline">
              quklab.studio@gmail.com
            </a>{' '}
            or submit a form via{' '}
            <a href="#support" className="text-[#22D3EE] hover:underline">
              Application Support
            </a>
            , we retain your email address and diagnostic notes solely to resolve your request.
          </li>
          <li>
            <strong className="text-[#F8FAFC]">Platform Diagnostics:</strong> Google Play and Apple
            App Store may share anonymized crash reports or aggregate install metrics when enabled
            in your device privacy settings.
          </li>
        </ul>
      </section>

      <section className="space-y-3 pt-6 border-t border-[#1E293B]">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          3. Zero Data Brokerage &amp; Advertising Policy
        </h2>
        <p className="text-sm text-[#CBD5E1] leading-relaxed">
          QukLab.Studio does not sell personal information, does not share user files with third-party
          data brokers, and does not build cross-app behavioral advertising profiles.
        </p>
      </section>

      <section className="space-y-3 pt-6 border-t border-[#1E293B]">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          4. Children&apos;s Privacy
        </h2>
        <p className="text-sm text-[#CBD5E1] leading-relaxed">
          Our utility applications are not directed toward children under 13 (or the applicable age
          of digital consent in your jurisdiction), and we do not knowingly collect personal data
          from children.
        </p>
      </section>

      <section className="space-y-3 pt-6 border-t border-[#1E293B]">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          5. Your Rights &amp; Data Deletion
        </h2>
        <p className="text-sm text-[#CBD5E1] leading-relaxed">
          You can erase on-device app data anytime via system settings, or request deletion of
          support or cloud records on the{' '}
          <a href="#data-deletion" className="text-[#22D3EE] hover:underline">
            User Data Governance &amp; Deletion
          </a>{' '}
          page.
        </p>
      </section>
    </article>
  );
}
