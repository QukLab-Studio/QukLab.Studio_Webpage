import { useState } from 'react';
import { ArrowRight, Check, Copy, ExternalLink, Lock, Smartphone } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { BrandLogo } from './BrandLogo';

const STUDIO_PILLARS = [
  {
    index: '01',
    title: 'Local-First Mobile Utilities',
    span: 'md:col-span-2',
    summary:
      'Applications built to execute core workflows directly on your device—preserving speed, offline reliability, and user privacy without unnecessary cloud dependencies.',
    detail: 'Zero third-party ad SDKs · Instant offline state',
  },
  {
    index: '02',
    title: 'Android & iOS Native Precision',
    span: 'md:col-span-1',
    summary:
      'Engineered for Google Play and Apple App Store interface standards with crisp typography and accessible touch ergonomics.',
    detail: 'Android 14+ · iOS 17+',
  },
  {
    index: '03',
    title: 'On-Demand AI Workflows',
    span: 'md:col-span-1',
    summary:
      'AI synthesis runs strictly when explicitly triggered by the user, transmitted over encrypted TLS with zero cross-app ad profiling.',
    detail: 'User-initiated · Encrypted transit',
  },
  {
    index: '04',
    title: 'Store-Verified Data Governance',
    span: 'md:col-span-2',
    summary:
      'Every QukLab.Studio release ships with clear Google Play Data Safety disclosures, Apple App Privacy labeling, and self-service account & data deletion workflows.',
    detail: '7-day verified deletion SLA · Verified compliance routes',
  },
];

export function PortalOverview() {
  const { siteContent, isAuthorizedOwner, notify } = usePortal();
  const [heroImgError, setHeroImgError] = useState(false);
  const [copiedBundle, setCopiedBundle] = useState(false);

  const handleCopyStoreUrls = async () => {
    const base = `${window.location.origin}${window.location.pathname}`;
    const lines = [
      `Privacy Policy: ${base}#privacy-policy`,
      `Data Deletion: ${base}#data-deletion`,
      `Terms of Service: ${base}#terms`,
      `App Support: ${base}#support`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(lines);
      setCopiedBundle(true);
      notify('success', 'Copied Store Console submission URLs.');
      setTimeout(() => setCopiedBundle(false), 1800);
    } catch {
      notify('error', 'Clipboard access is unavailable.');
    }
  };

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch pb-12 border-b border-[#1E293B]">
        <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
          <div className="text-xs font-medium text-[#22D3EE]">
            Independent AI-First Mobile Software Studio · Android &amp; iOS
          </div>

          <h1 className="font-display text-[clamp(2.15rem,3.6vw,3.25rem)] font-bold leading-[1.12] tracking-tight text-[#F8FAFC] [text-wrap:balance]">
            {siteContent.heroPrefix}{' '}
            {siteContent.heroHighlight && (
              <>
                <span className="text-[#FF2E2E]">
                  {siteContent.heroHighlight.replace(/\.$/, '')}
                </span>
                .
              </>
            )}
          </h1>

          <p className="text-base text-[#94A3B8] leading-relaxed max-w-xl">
            {siteContent.heroDescription}
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-4">
            <a
              href="#contact"
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#6366F1] hover:bg-[#4F46E5] rounded-lg transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <span>Contact Us</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
            <a
              href="#privacy-policy"
              className="px-4 py-2.5 text-sm font-medium text-[#F8FAFC] bg-[#0F172A] border border-[#1E293B] hover:border-[#334155] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Read Privacy Policy
            </a>
          </div>
        </div>

        <div className="lg:col-span-6 flex">
          <div className="w-full rounded-xl border border-[#1E293B] bg-[#0F172A] overflow-hidden relative min-h-[280px] flex items-center justify-center">
            {!heroImgError ? (
              <img
                src="/src/assets/images/hero_quklab_studio_1794816971000.jpg"
                alt="QukLab.Studio Android and iOS mobile utility workbench"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="p-8 text-center space-y-3">
                <Smartphone className="w-10 h-10 text-[#22D3EE] mx-auto" aria-hidden="true" />
                <BrandLogo className="h-10 w-auto mx-auto" />
                <div className="font-display text-sm font-medium text-[#CBD5E1]">
                  Mobile Engineering
                </div>
                <p className="text-xs text-[#94A3B8]">
                  Android &amp; iOS utility applications · Verified store compliance
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Owner-Only Store Console Shortcuts (Hidden completely from public visitors) */}
      {isAuthorizedOwner && (
        <section className="rounded-lg border border-[#6366F1]/40 bg-[#0F172A] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#22D3EE]">
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Owner Mode Active · quklab.studio@gmail.com</span>
            </div>
            <p className="text-xs text-[#94A3B8]">
              Store Console shortcuts, static HTML exports, and live content editing are unlocked
              for your verified owner session.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleCopyStoreUrls}
              className="px-3.5 py-2 text-xs font-medium text-[#F8FAFC] bg-[#090D16] border border-[#1E293B] hover:border-[#334155] rounded-md inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              {copiedBundle ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#22C55E]" aria-hidden="true" />
                  <span className="text-[#22C55E]">Copied URLs</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy Store Console Submission URLs</span>
                </>
              )}
            </button>
            <a
              href="#admin"
              className="px-3.5 py-2 text-xs font-semibold text-white bg-[#6366F1] hover:bg-[#4F46E5] rounded-md whitespace-nowrap"
            >
              Open Owner Console
            </a>
          </div>
        </section>
      )}

      {/* Flagship Product Showcase */}
      <section className="rounded-lg border border-[#1E293B] bg-[#0F172A] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 space-y-5">
          <div className="space-y-2">
            <div className="text-xs font-mono text-[#22D3EE]">
              Flagship Release · {siteContent.flagshipPlatforms}
            </div>
            <div className="space-y-0.5">
              <h2 className="font-display text-2xl font-bold text-[#F8FAFC]">
                {siteContent.flagshipName}
              </h2>
              <p className="text-xs font-medium text-[#CBD5E1]">
                Global Travel &amp; Hazard Intelligence
              </p>
            </div>
            <p className="text-sm text-[#94A3B8] leading-relaxed">{siteContent.flagshipSummary}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#privacy-policy"
              className="px-4 py-2 text-xs font-medium text-[#F8FAFC] bg-[#090D16] border border-[#1E293B] hover:border-[#334155] rounded-md whitespace-nowrap"
            >
              App Privacy Disclosures
            </a>
            <a
              href="#support"
              className="px-4 py-2 text-xs font-semibold text-white bg-[#6366F1] hover:bg-[#4F46E5] rounded-md whitespace-nowrap"
            >
              Get Support
            </a>
          </div>
          <div>
            <a
              href="https://geovigil-global.netlify.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-mono text-[#22D3EE] hover:underline break-all"
            >
              <span>https://geovigil-global.netlify.app/</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="lg:col-span-6 grid grid-cols-2 gap-3.5 max-w-[500px] lg:ml-auto w-full">
          <figure className="rounded-lg border border-[#1E293B] bg-[#090D16] overflow-hidden">
            <img
              src="/assets/aistudio/image_315f5bf1.png"
              alt="GeoVigil 2D global map and hazard telemetry view"
              className="w-full aspect-[772/1029] object-contain block"
            />
            <figcaption className="px-2.5 py-1.5 border-t border-[#1E293B] text-[11px] font-mono text-[#94A3B8] text-center">
              2D Global Map
            </figcaption>
          </figure>
          <figure className="rounded-lg border border-[#1E293B] bg-[#090D16] overflow-hidden">
            <img
              src="/assets/aistudio/image_5bbfdb82.png"
              alt="GeoVigil 3D globe view and disaster legend panel"
              className="w-full aspect-[771/1028] object-contain block"
            />
            <figcaption className="px-2.5 py-1.5 border-t border-[#1E293B] text-[11px] font-mono text-[#94A3B8] text-center">
              3D Globe View
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Studio Engineering Bento Showcase */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
          <h2 className="font-display text-xl font-semibold text-[#F8FAFC]">
            Studio Engineering Standards
          </h2>
          <span className="text-xs text-[#64748B]">
            How QukLab.Studio builds and ships AI-first mobile utilities
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {STUDIO_PILLARS.map((pillar) => (
            <article
              key={pillar.index}
              className={`${pillar.span} rounded-lg border border-[#1E293B] bg-[#0F172A] p-6 flex flex-col justify-between gap-5`}
            >
              <div className="space-y-2.5">
                <h3 className="font-display text-base font-semibold text-[#F8FAFC]">
                  {pillar.index}. {pillar.title}
                </h3>
                <p className="text-sm text-[#94A3B8] leading-relaxed">{pillar.summary}</p>
              </div>
              <div className="pt-3 border-t border-[#1E293B] text-xs font-mono text-[#64748B]">
                {pillar.detail}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Public Compliance Documentation Hub (Clean — zero developer URL tables) */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
          <h2 className="font-display text-xl font-semibold text-[#F8FAFC]">
            Legal &amp; Governance Portal
          </h2>
          <span className="text-xs text-[#64748B] font-mono tabular-nums">
            Effective {siteContent.effectiveDate}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <a
            href="#privacy-policy"
            className="group rounded-lg border border-[#1E293B] bg-[#0F172A] p-6 hover:border-[#334155] transition-colors flex flex-col justify-between gap-4"
          >
            <div className="space-y-2">
              <h3 className="font-display text-base font-semibold text-[#F8FAFC] group-hover:text-[#22D3EE] transition-colors">
                Privacy Policy
              </h3>
              <p className="text-sm text-[#94A3B8] leading-relaxed">
                Full disclosure of local-first storage, encrypted AI request handling, zero data
                brokerage, and user rights across Android and iOS.
              </p>
            </div>
            <span className="text-xs font-semibold text-[#22D3EE] flex items-center gap-1">
              <span>View Privacy Policy</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </a>

          <a
            href="#data-deletion"
            className="group rounded-lg border border-[#1E293B] bg-[#0F172A] p-6 hover:border-[#334155] transition-colors flex flex-col justify-between gap-4"
          >
            <div className="space-y-2">
              <h3 className="font-display text-base font-semibold text-[#F8FAFC] group-hover:text-[#22D3EE] transition-colors">
                User Data Governance &amp; Deletion
              </h3>
              <p className="text-sm text-[#94A3B8] leading-relaxed">
                Retention schedules, data portability exports, and self-service account &amp; data
                deletion requests.
              </p>
            </div>
            <span className="text-xs font-semibold text-[#22D3EE] flex items-center gap-1">
              <span>Manage Data &amp; Deletion</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </a>

          <a
            href="#terms"
            className="group rounded-lg border border-[#1E293B] bg-[#0F172A] p-6 hover:border-[#334155] transition-colors flex flex-col justify-between gap-4"
          >
            <div className="space-y-2">
              <h3 className="font-display text-base font-semibold text-[#F8FAFC] group-hover:text-[#22D3EE] transition-colors">
                Terms of Service &amp; EULA
              </h3>
              <p className="text-sm text-[#94A3B8] leading-relaxed">
                Application license terms, acceptable use guidelines, AI output disclaimers, and
                platform subscription billing rules.
              </p>
            </div>
            <span className="text-xs font-semibold text-[#22D3EE] flex items-center gap-1">
              <span>Read Terms of Service</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </a>

          <a
            href="#support"
            className="group rounded-lg border border-[#1E293B] bg-[#0F172A] p-6 hover:border-[#334155] transition-colors flex flex-col justify-between gap-4"
          >
            <div className="space-y-2">
              <h3 className="font-display text-base font-semibold text-[#F8FAFC] group-hover:text-[#22D3EE] transition-colors">
                Dedicated Application Support
              </h3>
              <p className="text-sm text-[#94A3B8] leading-relaxed">
                Submit bug reports, billing inquiries, or accessibility feedback directly to our
                engineering team at quklab.studio@gmail.com.
              </p>
            </div>
            <span className="text-xs font-semibold text-[#22D3EE] flex items-center gap-1">
              <span>Open Support Desk</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </a>
        </div>
      </section>
    </div>
  );
}
