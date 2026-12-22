import { useState } from 'react';
import { ArrowLeft, Check, Copy } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { OWNER_EMAIL } from '../../lib/siteContent';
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
          <BrandLogo className="h-8 sm:h-9 w-auto" />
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
          1. Acknowledgment &amp; Scope of License
        </h2>
        <p className="text-sm text-[#CBD5E1] leading-relaxed">
          These Terms of Service and End-User License Agreement (&ldquo;Agreement&rdquo;) constitute
          a binding legal contract solely between you and{' '}
          <strong className="text-[#F8FAFC]">QukLab.Studio</strong> (Republic of Singapore), and NOT
          with Apple Inc. (&ldquo;Apple&rdquo;) or Google LLC (&ldquo;Google&rdquo;). By downloading
          or using <strong className="text-[#F8FAFC]">{siteContent.flagshipName}</strong> or any
          QukLab.Studio release, you receive a limited, non-exclusive, non-transferable, revocable
          license to use the software on devices you own or control, subject to the Google Play
          Terms of Service or the Usage Rules in the Apple Media Services Terms and Conditions
          (including Family Sharing / volume purchasing where permitted). You agree not to
          reverse-engineer, decompile, circumvent security gates, or automate abusive traffic against
          our services.
        </p>
      </section>

      <section className="space-y-3 pt-6 border-t border-[#1E293B]">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          2. Situational Intelligence &amp; Safety Advisory Disclaimer
        </h2>
        <p className="text-sm text-[#CBD5E1] leading-relaxed">
          Situational risk feeds, 2D hazard maps, 3D globe overlays, and travel advisories presented
          in <strong className="text-[#F8FAFC]">{siteContent.flagshipName}</strong> are
          informational decision-support tools compiled from third-party and automated telemetry
          sources that may experience delays or omissions. They are{' '}
          <strong className="text-[#F8FAFC]">NOT</strong> official government civil defense
          warnings, emergency dispatch systems, aviation/maritime navigation aids, or life-safety
          instruments. Always obey local authorities and contact official emergency services
          (911 / 999 / 112) in urgent situations.
        </p>
      </section>

      <section className="space-y-3 pt-6 border-t border-[#1E293B]">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          3. AI-Assisted Features Disclaimer
        </h2>
        <p className="text-sm text-[#CBD5E1] leading-relaxed">
          AI-generated summaries, alerts, or drafts are provided strictly as informational
          productivity aids. Automated outputs may contain inaccuracies; you remain solely responsible
          for independently verifying critical facts before relying on them for personal safety,
          travel routing, legal, medical, or financial decisions.
        </p>
      </section>

      <section className="space-y-3 pt-6 border-t border-[#1E293B]">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          4. Maintenance, Support &amp; Product Claims
        </h2>
        <p className="text-sm text-[#CBD5E1] leading-relaxed">
          QukLab.Studio—not Apple or Google—is solely responsible for providing maintenance and
          technical support for our applications via our{' '}
          <a href="#support" className="text-[#22D3EE] hover:underline">
            Dedicated Application Support
          </a>{' '}
          portal and{' '}
          <a href={`mailto:${OWNER_EMAIL}`} className="text-[#22D3EE] hover:underline">
            {OWNER_EMAIL}
          </a>
          . You acknowledge that Apple and Google have zero obligation to furnish maintenance or
          support services. QukLab.Studio (not Apple) is responsible for addressing any end-user or
          third-party claims relating to the Licensed Application, including product liability,
          regulatory or consumer protection claims, and privacy compliance governed by our{' '}
          <a href="#privacy-policy" className="text-[#22D3EE] hover:underline">
            Privacy Policy
          </a>
          .
        </p>
      </section>

      <section className="space-y-3 pt-6 border-t border-[#1E293B]">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          5. Subscriptions, Auto-Renewal &amp; Refunds
        </h2>
        <p className="text-sm text-[#CBD5E1] leading-relaxed">
          In-app purchases and recurring subscriptions are billed and managed directly through Google
          Play Billing or Apple In-App Purchase. Subscriptions automatically renew at the disclosed
          rate unless cancelled at least 24 hours before the end of the active billing period in
          your Google Play or Apple Account Settings. Unused portions of any free trial forfeit upon
          purchasing a paid plan. Refund requests are processed under the applicable Google Play or
          Apple App Store refund policies.
        </p>
      </section>

      <section className="space-y-3 pt-6 border-t border-[#1E293B]">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          6. Disclaimer of Warranties &amp; Limitation of Liability
        </h2>
        <p className="text-sm text-[#CBD5E1] leading-relaxed">
          To the maximum extent permitted by applicable law, all QukLab.Studio software and web
          services are provided &ldquo;AS IS&rdquo; and &ldquo;AS AVAILABLE&rdquo; without
          warranties of merchantability, fitness for a particular purpose, or uninterrupted telemetry
          availability. For iOS purchases, if the application fails to conform to any applicable
          warranty not disclaimed by law, you may notify Apple for a refund of the purchase price,
          and to the maximum extent permitted by law Apple bears no other warranty obligation. In no
          event shall QukLab.Studio, its developers, or its owners be liable for indirect,
          incidental, special, consequential, or lost-profit damages arising from software or website
          use. To the fullest extent permitted by Republic of Singapore law, QukLab.Studio&apos;s
          aggregate liability for any claim shall not exceed the greater of the total fees paid by
          you to QukLab.Studio in the twelve (12) months preceding the claim or SGD $50, except where
          statutory liability cannot be excluded under mandatory consumer law.
        </p>
      </section>

      <section className="space-y-3 pt-6 border-t border-[#1E293B]">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          7. Intellectual Property, Anti-Cloning &amp; Export Compliance
        </h2>
        <p className="text-sm text-[#CBD5E1] leading-relaxed">
          All rights, title, and interest in QukLab.Studio websites, source code, designs, visual
          assets, logos, copy, and <strong className="text-[#F8FAFC]">{siteContent.flagshipName}</strong>{' '}
          releases remain the exclusive proprietary property of QukLab.Studio (All Rights Reserved;
          no open-source MIT or general redistribution license is granted). Unauthorized copying,
          scraping, framing, mirroring, cloning, or distributing modified copies as official
          QukLab.Studio products is strictly prohibited. QukLab.Studio bears zero responsibility or
          liability for unofficial third-party copies, clones, or altered distributions. In the
          event of any third-party claim that an official QukLab.Studio application infringes
          intellectual property rights, QukLab.Studio (not Apple or Google) is solely responsible for
          investigating, defending, settling, and discharging such claim. You represent and warrant
          that you are not located in a jurisdiction subject to U.S. or Singapore government
          embargo and are not listed on any prohibited or restricted party list.
        </p>
      </section>

      <section className="space-y-3 pt-6 border-t border-[#1E293B]">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          8. Indemnification &amp; Third-Party Links
        </h2>
        <p className="text-sm text-[#CBD5E1] leading-relaxed">
          To the extent permitted by applicable law, you agree to indemnify and hold harmless
          QukLab.Studio, its developers, and its owners from third-party claims, damages, losses, and
          reasonable legal expenses arising out of your misuse of the applications or website,
          violation of this Agreement, infringement of third-party rights, or unauthorized copying
          or redistribution of studio materials. External websites and third-party data feeds linked
          from our portal or applications operate independently and are not warranted by
          QukLab.Studio.
        </p>
      </section>

      <section className="space-y-3 pt-6 border-t border-[#1E293B]">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          9. Apple Third-Party Beneficiary, Dispute Resolution &amp; Governing Law
        </h2>
        <p className="text-sm text-[#CBD5E1] leading-relaxed">
          For iOS applications, Apple Inc. and Apple&apos;s subsidiaries are third-party
          beneficiaries of this Agreement, and upon your acceptance of these terms, Apple will have
          the right (and will be deemed to have accepted the right) to enforce this Agreement against
          you as a third-party beneficiary. Before initiating any formal legal proceeding or dispute,
          you or any external claimant agree to first send written notice (including any copyright,
          trademark, or compliance concern) to{' '}
          <a href={`mailto:${OWNER_EMAIL}`} className="text-[#22D3EE] hover:underline">
            {OWNER_EMAIL}
          </a>{' '}
          and allow thirty (30) days for good-faith informal resolution. This Agreement is governed
          by and construed in accordance with the laws of the{' '}
          <strong className="text-[#F8FAFC]">Republic of Singapore</strong>, without prejudice to
          mandatory consumer protection rights applicable in your country of residence.
        </p>
      </section>
    </article>
  );
}
