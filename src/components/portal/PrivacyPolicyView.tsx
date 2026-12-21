import { useState } from 'react';
import { ArrowLeft, Check, Copy } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { OWNER_EMAIL } from '../../lib/siteContent';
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
          <BrandLogo className="h-8 sm:h-9 w-auto" />
          <span aria-hidden="true">·</span>
          <span>Republic of Singapore</span>
          <span aria-hidden="true">·</span>
          <span>Effective {siteContent.effectiveDate}</span>
          <span aria-hidden="true">·</span>
          <span>
            {siteContent.flagshipName} ({siteContent.flagshipPlatforms})
          </span>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          1. Scope, Data Controller &amp; Jurisdiction
        </h2>
        <p className="text-sm text-[#CBD5E1] leading-relaxed">
          QukLab.Studio, an independent software studio operating in the Republic of Singapore
          (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;), serves as the Data Controller
          for <strong className="text-[#F8FAFC]">{siteContent.flagshipName}</strong> and our
          companion Android, iOS, and web portal services. We design applications around local-first
          execution and strict data minimization in alignment with Singapore&apos;s Personal Data
          Protection Act (PDPA), Google Play User Data Policy, and Apple App Store Privacy
          Guidelines. For privacy inquiries, contact{' '}
          <a href={`mailto:${OWNER_EMAIL}`} className="text-[#22D3EE] hover:underline">
            {OWNER_EMAIL}
          </a>
          .
        </p>
      </section>

      <section className="space-y-3 pt-6 border-t border-[#1E293B]">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          2. Categories of Information Processed &amp; Legal Bases
        </h2>
        <ul className="space-y-2.5 text-sm text-[#CBD5E1] leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-[#F8FAFC]">Local Application State:</strong> Preferences, saved
            templates, and user-created utility data remain locally on your device unless you
            explicitly initiate an export or optional backup.
          </li>
          <li>
            <strong className="text-[#F8FAFC]">
              On-Demand AI Processing &amp; Third-Party AI Providers:
            </strong>{' '}
            AI-assisted summaries execute solely when triggered by your explicit action and consent.
            Only the active query or prompt you submit is transmitted over encrypted HTTPS/TLS to
            vetted AI inference providers strictly to return your requested output—never to construct
            behavioral advertising profiles or train unrelated public models.
          </li>
          <li>
            <strong className="text-[#F8FAFC]">Optional Device Permissions:</strong> Where{' '}
            {siteContent.flagshipName} offers proximity hazard overlays or regional alerts,
            approximate or precise location and push notification permissions are requested via
            standard Android/iOS runtime prompts and can be revoked anytime in device settings.
          </li>
          <li>
            <strong className="text-[#F8FAFC]">
              General &amp; Business Inquiries (Zero Database Retention):
            </strong>{' '}
            The{' '}
            <a href="#contact" className="text-[#22D3EE] hover:underline">
              Contact Us
            </a>{' '}
            composer operates strictly in browser memory to format an email for your chosen mail
            client (Gmail, Outlook, or your default mail app). QukLab.Studio stores zero Contact Us
            form entries in our web database.
          </li>
          <li>
            <strong className="text-[#F8FAFC]">
              Application Support &amp; Data Governance Requests:
            </strong>{' '}
            When you submit a technical ticket on{' '}
            <a href="#support" className="text-[#22D3EE] hover:underline">
              Application Support
            </a>{' '}
            or a deletion/export request on{' '}
            <a href="#data-deletion" className="text-[#22D3EE] hover:underline">
              Data Governance
            </a>
            , we store your contact email, platform selection, and request notes in encrypted Google
            Cloud Firestore solely to resolve your request and satisfy regulatory audit obligations.
          </li>
          <li>
            <strong className="text-[#F8FAFC]">
              Platform Diagnostics &amp; Essential Portal Session Storage:
            </strong>{' '}
            Google Play and Apple App Store may provide anonymized crash or ANR telemetry if enabled
            in your device privacy settings. This public compliance portal sets zero advertising
            cookies; authentication storage is restricted strictly to the administrative console.
          </li>
        </ul>
      </section>

      <section className="space-y-3 pt-6 border-t border-[#1E293B]">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          3. Data Retention Windows
        </h2>
        <ul className="space-y-2 text-sm text-[#CBD5E1] leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-[#F8FAFC]">General Contact Us Drafts (#contact):</strong>{' '}
            <span className="font-mono text-xs text-[#22D3EE]">0 days</span> retained on any server;
            held solely in browser memory until you click Clear or Another Inquiry or close the tab.
          </li>
          <li>
            <strong className="text-[#F8FAFC]">AI Inference Payloads:</strong>{' '}
            <span className="font-mono text-xs text-[#22D3EE]">0 days</span> retained by studio
            databases after the active response is delivered.
          </li>
          <li>
            <strong className="text-[#F8FAFC]">Support Tickets &amp; Data Requests:</strong> Retained
            for up to <span className="font-mono text-xs text-[#22D3EE]">180 days</span> after
            resolution, or permanently deleted within{' '}
            <span className="font-mono text-xs text-[#22D3EE]">7 business days</span> upon verified
            deletion request.
          </li>
        </ul>
      </section>

      <section className="space-y-3 pt-6 border-t border-[#1E293B]">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          4. Zero Data Brokerage &amp; Advertising Policy
        </h2>
        <p className="text-sm text-[#CBD5E1] leading-relaxed">
          QukLab.Studio does not sell personal information, does not rent or trade contact details
          with third-party data brokers, and does not embed third-party behavioral ad SDKs or
          cross-app tracking identifiers.
        </p>
      </section>

      <section className="space-y-3 pt-6 border-t border-[#1E293B]">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          5. Children&apos;s Privacy
        </h2>
        <p className="text-sm text-[#CBD5E1] leading-relaxed">
          Our utility and situational intelligence applications are not directed toward children under
          13 (or the applicable age of digital consent in your jurisdiction), and we do not knowingly
          collect personal data from children. If you believe a child has submitted personal
          information via support channels, email{' '}
          <a href={`mailto:${OWNER_EMAIL}`} className="text-[#22D3EE] hover:underline">
            {OWNER_EMAIL}
          </a>{' '}
          for immediate erasure.
        </p>
      </section>

      <section className="space-y-3 pt-6 border-t border-[#1E293B]">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          6. International Data Transfers &amp; Security Safeguards
        </h2>
        <p className="text-sm text-[#CBD5E1] leading-relaxed">
          Support and governance records are protected in transit using HTTPS/TLS encryption and at
          rest on Google Cloud infrastructure with strict owner-only access controls. Where data is
          processed outside your country of residence, appropriate technical and contractual
          safeguards apply in accordance with Singapore PDPA and international data protection
          standards.
        </p>
      </section>

      <section className="space-y-3 pt-6 border-t border-[#1E293B]">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          7. Your Privacy Rights &amp; Data Deletion
        </h2>
        <p className="text-sm text-[#CBD5E1] leading-relaxed">
          Subject to applicable law (including Singapore PDPA, EU/UK GDPR, and California CCPA/CPRA),
          you have the right to request access to, correction of, portability export of, restriction
          of, or permanent deletion of any personal records held by QukLab.Studio, and to withdraw
          optional device permissions anytime. Erase local app data in your device settings or
          submit a tracked cloud deletion/export request on our{' '}
          <a href="#data-deletion" className="text-[#22D3EE] hover:underline">
            User Data Governance &amp; Deletion
          </a>{' '}
          page.
        </p>
      </section>
    </article>
  );
}
