import { useState } from 'react';
import { ArrowLeft, Check, Copy } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { DEVELOPER_NAME, GEOVIGIL_WEB_URL, OWNER_EMAIL, SITE_URL } from '../../lib/siteContent';
import { BrandLogo } from './BrandLogo';

export function PrivacyPolicyView() {
  const { siteContent, isAuthorizedOwner, notify } = usePortal();
  const [copied, setCopied] = useState(false);

  const handleCopyDirectUrl = async () => {
    const url = `${window.location.origin}/privacy-policy.html`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      notify('success', 'Copied static Privacy Policy URL.');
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
              href="/privacy-policy.html"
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
          Privacy Policy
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
          <span>
            {siteContent.flagshipName} ({siteContent.flagshipPlatforms})
          </span>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          1. Publisher &amp; Data Protection Contact
        </h2>
        <p className="text-sm text-[#CBD5E1] leading-relaxed">
          <strong className="text-[#F8FAFC]">QukLab.Studio</strong> (Developer: {DEVELOPER_NAME}),
          based in the Republic of Singapore (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;),
          publishes <strong className="text-[#F8FAFC]">{siteContent.flagshipName}</strong> (
          <a
            href={GEOVIGIL_WEB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#22D3EE] hover:underline"
          >
            {GEOVIGIL_WEB_URL}
          </a>
          ) for Web and Android, and operates the companion QukLab.Studio website (
          <a href={SITE_URL} className="text-[#22D3EE] hover:underline">
            {SITE_URL}
          </a>
          ). {siteContent.flagshipName} is completely free with no ads, no paid features, no in-app
          payments, and no user accounts. For privacy inquiries or data protection requests, contact{' '}
          <a href={`mailto:${OWNER_EMAIL}`} className="text-[#22D3EE] hover:underline">
            {OWNER_EMAIL}
          </a>
          .
        </p>
      </section>

      <section className="space-y-3 pt-6 border-t border-[#1E293B]">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          2. {siteContent.flagshipName} Data Flows &amp; What Each Service Receives
        </h2>
        <ul className="space-y-2.5 text-sm text-[#CBD5E1] leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-[#F8FAFC]">Open-Meteo (via our Netlify Server):</strong> Map
            coordinates and place searches are sent through our Netlify server to Open-Meteo solely
            to return weather forecasts, air quality readings, and place search results.
          </li>
          <li>
            <strong className="text-[#F8FAFC]">
              ipwho.is &amp; GeoJS (Fallback Approximate Location):
            </strong>{' '}
            If you explicitly ask for your current location and device GPS is unavailable, your IP
            address is sent to ipwho.is or GeoJS to determine an approximate location.
          </li>
          <li>
            <strong className="text-[#F8FAFC]">OpenFreeMap &amp; OpenStreetMap (Map Tiles):</strong>{' '}
            Map tiles load from OpenFreeMap and OpenStreetMap, which receive your IP address and
            standard browser request headers to deliver map imagery.
          </li>
          <li>
            <strong className="text-[#F8FAFC]">
              USGS, GDACS, NASA EONET, NOAA &amp; UN News:
            </strong>{' '}
            Hazard data is retrieved from USGS, GDACS, NASA EONET, and NOAA; news headlines are
            retrieved from UN News.
          </li>
          <li>
            <strong className="text-[#F8FAFC]">Hosting Providers (Technical Logs):</strong>{' '}
            Hosting providers (such as Netlify) may keep standard server and edge technical access
            logs—including IP address, request timestamp, requested path, and user agent—for
            security and uptime monitoring.
          </li>
          <li>
            <strong className="text-[#F8FAFC]">Browser Local Storage:</strong>{' '}
            {siteContent.flagshipName} saves your display settings and disclaimer acknowledgment in
            browser storage so your preferences remain on your device.
          </li>
        </ul>
      </section>

      <section className="space-y-3 pt-6 border-t border-[#1E293B]">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          3. QukLab.Studio Website Data &amp; Authentication
        </h2>
        <ul className="space-y-2.5 text-sm text-[#CBD5E1] leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-[#F8FAFC]">
              Google Cloud Firestore (Support Tickets &amp; Data Requests):
            </strong>{' '}
            When you submit a support ticket on{' '}
            <a href="#support" className="text-[#22D3EE] hover:underline">
              Application Support
            </a>{' '}
            or a deletion/export request on{' '}
            <a href="#data-deletion" className="text-[#22D3EE] hover:underline">
              Data Governance
            </a>
            , your email address, platform or app name, and message are stored in Google Cloud
            Firestore strictly to respond to and resolve your request.
          </li>
          <li>
            <strong className="text-[#F8FAFC]">Firebase App Check (reCAPTCHA):</strong> Where enabled
            by the site owner, Firebase App Check uses Google reCAPTCHA on the public support and
            data request forms to prevent automated abuse, receiving verification request signals.
          </li>
          <li>
            <strong className="text-[#F8FAFC]">
              Contact Us Composer (Zero Database Storage):
            </strong>{' '}
            Drafts composed on{' '}
            <a href="#contact" className="text-[#22D3EE] hover:underline">
              Contact Us
            </a>{' '}
            stay strictly in browser memory for your email client and are never stored in any
            database.
          </li>
          <li>
            <strong className="text-[#F8FAFC]">Owner-Only Google Sign-In:</strong> Google Sign-In is
            exclusively for the site owner ({OWNER_EMAIL}) to manage this portal.{' '}
            {siteContent.flagshipName} has no user accounts and public visitors never sign in.
          </li>
          <li>
            <strong className="text-[#F8FAFC]">Google Fonts:</strong> This website loads font files
            from Google Fonts (Google), which receives your IP address and standard browser request
            headers when serving typography assets.
          </li>
        </ul>
      </section>

      <section className="space-y-3 pt-6 border-t border-[#1E293B]">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          4. Data Retention Windows
        </h2>
        <ul className="space-y-2 text-sm text-[#CBD5E1] leading-relaxed list-disc pl-5">
          <li>
            <strong className="text-[#F8FAFC]">Support Tickets &amp; Data Requests:</strong> Held in
            Google Cloud Firestore for up to{' '}
            <span className="font-mono text-xs text-[#22D3EE]">180 days</span> after resolution, or
            deleted sooner upon verified request.
          </li>
          <li>
            <strong className="text-[#F8FAFC]">General Contact Us Drafts (#contact):</strong>{' '}
            <span className="font-mono text-xs text-[#22D3EE]">0 days</span> stored on any server;
            kept only in browser memory until cleared or closed.
          </li>
          <li>
            <strong className="text-[#F8FAFC]">GeoVigil Browser Storage:</strong> Retained locally
            until you clear browser/site data or Android app storage.
          </li>
        </ul>
      </section>

      <section className="space-y-3 pt-6 border-t border-[#1E293B]">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          5. No Data Sales, No Ads &amp; Children&apos;s Privacy
        </h2>
        <p className="text-sm text-[#CBD5E1] leading-relaxed">
          QukLab.Studio does not sell personal data, does not run advertising networks or ad SDKs,
          and does not knowingly collect personal data from children under 13 (or the applicable
          minimum digital consent age). If you believe a child submitted information through a support
          or deletion form, email{' '}
          <a href={`mailto:${OWNER_EMAIL}`} className="text-[#22D3EE] hover:underline">
            {OWNER_EMAIL}
          </a>{' '}
          for prompt removal.
        </p>
      </section>

      <section className="space-y-3 pt-6 border-t border-[#1E293B]">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          6. Verification, Deletion Timeline &amp; Your Rights
        </h2>
        <p className="text-sm text-[#CBD5E1] leading-relaxed">
          We reply to inquiries within <strong className="text-[#F8FAFC]">3 business days</strong>{' '}
          ({siteContent.operatingHours}). Before actioning a data deletion or export request, we
          verify that the requester controls the submitted email address. Verified data deletion is
          completed within <strong className="text-[#F8FAFC]">7 business days</strong>. Submit
          requests on{' '}
          <a href="#data-deletion" className="text-[#22D3EE] hover:underline">
            User Data Governance &amp; Deletion
          </a>{' '}
          or email{' '}
          <a href={`mailto:${OWNER_EMAIL}`} className="text-[#22D3EE] hover:underline">
            {OWNER_EMAIL}
          </a>
          .
        </p>
      </section>
    </article>
  );
}
