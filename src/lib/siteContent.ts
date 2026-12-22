export const OWNER_EMAIL = 'quklab.studio@gmail.com';

export interface FaqItem {
  question: string;
  answer: string;
  actionRoute?: string;
  actionLabel?: string;
}

export interface SiteContent {
  heroPrefix: string;
  heroHighlight: string;
  heroDescription: string;
  flagshipName: string;
  flagshipPlatforms: string;
  flagshipSummary: string;
  effectiveDate: string;
  operatingHours: string;
  supportSla: string;
  faqs: FaqItem[];
}

export interface OwnerConsoleConfig {
  playPrivacyChecked: boolean;
  playDeletionChecked: boolean;
  appleSupportChecked: boolean;
  androidPackageId: string;
  iosBundleId: string;
  notes: string;
}

export const FIELD_LIMITS = {
  heroPrefix: 200,
  heroHighlight: 100,
  heroDescription: 1000,
  flagshipName: 120,
  flagshipPlatforms: 120,
  flagshipSummary: 1000,
  effectiveDate: 60,
  operatingHours: 160,
  supportSla: 160,
  maxFaqs: 20,
  faqQuestion: 300,
  faqAnswer: 2000,
  androidPackageId: 160,
  iosBundleId: 160,
  notes: 2000,
} as const;

export const DEFAULT_SITE_CONTENT: SiteContent = {
  heroPrefix: 'Engineering Intelligence for mobile & web built from tiny',
  heroHighlight: 'Red Dot',
  heroDescription:
    'QukLab.Studio is an independent AI-first software development studio crafting high-utility mobile applications for Android and iOS. This portal provides verified legal policies, user data governance, and dedicated application support required by Google Play and the Apple App Store.',
  flagshipName: 'GeoVigil',
  flagshipPlatforms: 'Android & iOS',
  flagshipSummary:
    'Real-time situational safety and travel risk intelligence built with local-first device storage, transient encrypted AI summaries, and zero third-party ad brokerage.',
  effectiveDate: 'November 16, 2026',
  operatingHours: 'Monday – Friday · 09:00 – 18:00 PST · Closed on Public Holidays',
  supportSla: 'Response within 3 business days (not inclusive of Weekends & public holidays)',
  faqs: [
    {
      question: 'How do I delete my account or application data?',
      answer:
        'You can wipe on-device storage from your device settings or submit a tracked deletion request for any cloud or support records.',
      actionRoute: '#data-deletion',
      actionLabel: 'Open Data Deletion Form',
    },
    {
      question: 'How are AI-assisted summaries processed?',
      answer:
        'AI workflows execute only when triggered by the user. Inputs travel over encrypted TLS and are never used to construct advertising profiles.',
      actionRoute: '#privacy-policy',
      actionLabel: 'Read Privacy Policy',
    },
    {
      question: 'How do I cancel an in-app subscription or request a refund?',
      answer:
        'Subscriptions are billed directly through Google Play Billing or Apple In-App Purchase and can be managed in your store account settings.',
      actionRoute: '#terms',
      actionLabel: 'View Billing Terms',
    },
  ],
};

export const DEFAULT_OWNER_CONFIG: OwnerConsoleConfig = {
  playPrivacyChecked: true,
  playDeletionChecked: true,
  appleSupportChecked: true,
  androidPackageId: 'com.quklab.geovigil',
  iosBundleId: 'com.quklab.geovigil',
  notes: '',
};

export type StaticDocKey = 'privacy' | 'data-deletion' | 'terms' | 'support';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function generateStaticComplianceHtml(
  docKey: StaticDocKey,
  content: SiteContent,
): { filename: string; title: string; html: string } {
  const effective = escapeHtml(content.effectiveDate);
  const flagship = escapeHtml(content.flagshipName);
  const sla = escapeHtml(content.supportSla);
  const hours = escapeHtml(content.operatingHours);

  const shell = (title: string, bodyHtml: string) => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(title)} — QukLab.Studio</title>
    <style>
      :root { --bg: #090d16; --surface: #0f172a; --border: #1e293b; --text: #f8fafc; --muted: #94a3b8; --accent: #22d3ee; }
      * { box-sizing: border-box; }
      body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: var(--bg); color: var(--text); line-height: 1.65; }
      .container { max-width: 860px; margin: 0 auto; padding: 48px 24px; }
      h1 { margin: 0 0 8px; font-size: 32px; letter-spacing: -0.02em; }
      .meta { color: var(--muted); font-size: 13px; margin: 0 0 32px; }
      section { border-top: 1px solid var(--border); padding: 24px 0; }
      h2 { margin: 0 0 10px; font-size: 18px; }
      p, li { color: #cbd5e1; font-size: 15px; }
      a { color: var(--accent); }
    </style>
  </head>
  <body>
    <main class="container">
      ${bodyHtml}
      <section>
        <p style="font-size:13px;color:#64748b;">&copy; 2026 QukLab.Studio &middot; All Rights Reserved &middot; ${OWNER_EMAIL}</p>
      </section>
    </main>
  </body>
</html>`;

  if (docKey === 'privacy') {
    return {
      filename: 'privacy-policy.html',
      title: 'Privacy Policy',
      html: shell(
        'Privacy Policy',
        `<h1>Privacy Policy</h1>
<p class="meta">QukLab.Studio (Republic of Singapore) &middot; Effective ${effective} &middot; Flagship App: ${flagship}</p>
<section>
  <h2>1. Scope &amp; Data Controller</h2>
  <p>QukLab.Studio, an independent software studio operating in the Republic of Singapore (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;), acts as the Data Controller for ${flagship} and companion Android, iOS, and web services. Privacy inquiries may be sent to <a href="mailto:${OWNER_EMAIL}">${OWNER_EMAIL}</a>.</p>
</section>
<section>
  <h2>2. Categories of Information &amp; Legal Bases</h2>
  <ul>
    <li><strong>Local Application State:</strong> Preferences and saved utilities remain on your device unless you explicitly trigger an export or cloud sync action.</li>
    <li><strong>On-Demand AI Processing &amp; Third-Party AI Providers:</strong> AI workflows execute solely upon your explicit action. Only active prompt inputs are sent over encrypted HTTPS/TLS to vetted AI inference providers strictly to return your requested output—never for ad brokerage or unconsented advertising profiles.</li>
    <li><strong>Optional Device Permissions:</strong> If enabled in ${flagship}, approximate/precise location or push notifications operate only after runtime OS consent to deliver localized situational alerts and can be revoked anytime in device settings.</li>
    <li><strong>General Contact Us Inquiries (Zero Database Retention):</strong> Inquiries prepared on our Contact Us page stay exclusively in browser memory for direct email dispatch and are never saved to a web database.</li>
    <li><strong>Support &amp; Data Governance Requests:</strong> Formal support tickets and data deletion/export requests are logged in encrypted cloud storage strictly to fulfill your request under legitimate interest and legal compliance.</li>
  </ul>
</section>
<section>
  <h2>3. Retention Windows &amp; Deletion</h2>
  <p>Contact Us drafts remain in browser memory only (0 days retained). Transient AI inference payloads are discarded immediately after generation. Support and deletion logs are retained up to 180 days post-resolution or erased within 7 business days of a verified deletion request.</p>
</section>
<section>
  <h2>4. Zero Data Brokerage, Children &amp; Global Privacy Rights</h2>
  <p>We never sell personal data. Our apps are not directed toward children under 13 (or local digital consent age). Users retain access, correction, portability, consent withdrawal, and deletion rights under Singapore PDPA, EU/UK GDPR, and CCPA/CPRA.</p>
</section>`,
      ),
    };
  }

  if (docKey === 'data-deletion') {
    return {
      filename: 'data-deletion.html',
      title: 'User Data Governance & Deletion',
      html: shell(
        'User Data Governance & Deletion',
        `<h1>User Data Governance &amp; Account Deletion</h1>
<p class="meta">QukLab.Studio (Republic of Singapore) &middot; Effective ${effective} &middot; Google Play Data Safety &amp; Apple App Store 5.1.1(v)</p>
<section>
  <h2>How to Delete Your Data</h2>
  <ol>
    <li><strong>On-Device Storage:</strong> Clear application storage or uninstall ${flagship} from your Android or iOS device settings.</li>
    <li><strong>General Contact Us Drafts:</strong> Not stored on any server; click Clear or Another Inquiry in-browser to wipe local draft state immediately.</li>
    <li><strong>Cloud &amp; Support Records:</strong> Email <a href="mailto:${OWNER_EMAIL}?subject=Data%20Deletion%20Request">${OWNER_EMAIL}</a> with your application name and account or ticket reference. Verified requests are completed within 7 business days.</li>
  </ol>
</section>`,
      ),
    };
  }

  if (docKey === 'terms') {
    return {
      filename: 'terms.html',
      title: 'Terms of Service & EULA',
      html: shell(
        'Terms of Service & EULA',
        `<h1>Terms of Service &amp; End-User License Agreement (EULA)</h1>
<p class="meta">QukLab.Studio (Republic of Singapore) &middot; All Rights Reserved &middot; Effective ${effective} &middot; Android &amp; iOS</p>
<section>
  <h2>1. Acknowledgment &amp; Scope of License</h2>
  <p>This Agreement is strictly between you and QukLab.Studio, not Apple Inc. or Google LLC. QukLab.Studio grants a limited, personal, non-exclusive, non-transferable, revocable license to use ${flagship} on devices you own or control under Apple Media Services Terms &amp; Conditions and Google Play Terms of Service.</p>
</section>
<section>
  <h2>2. Situational Safety &amp; AI Output Disclaimers</h2>
  <p>${flagship} situational feeds, maps, and AI-assisted summaries are informational decision-support tools only. They are NOT official government civil defense warnings, maritime/aviation navigation instruments, or substitutes for emergency services (911/999/112).</p>
</section>
<section>
  <h2>3. Maintenance, Support, IP &amp; Anti-Cloning</h2>
  <p>All QukLab.Studio websites, source code, branding, visuals, and ${flagship} assets are proprietary (All Rights Reserved; no MIT or general redistribution license is granted). Unauthorized copying, scraping, mirroring, or cloning is prohibited, and QukLab.Studio bears zero responsibility for unofficial third-party copies. QukLab.Studio (<a href="mailto:${OWNER_EMAIL}">${OWNER_EMAIL}</a>) is solely responsible for official app maintenance, support, warranties not disclaimed by law, consumer/regulatory compliance, and third-party intellectual property claims. Apple Inc. and its subsidiaries are third-party beneficiaries of this EULA for iOS releases.</p>
</section>
<section>
  <h2>4. Subscriptions, Liability Cap, Indemnification &amp; Dispute Resolution</h2>
  <p>Subscriptions auto-renew via Google Play or Apple In-App Purchase unless cancelled at least 24 hours before renewal. Software is provided &ldquo;AS IS&rdquo; without warranties; aggregate liability is capped at the greater of fees paid in the prior 12 months or SGD $50 to the maximum extent permitted by Republic of Singapore law, without waiving mandatory consumer protections. You agree to indemnify QukLab.Studio, its developers, and owners against claims arising from misuse, unlawful conduct, or unauthorized redistribution. Before formal legal action, claimants must email <a href="mailto:${OWNER_EMAIL}">${OWNER_EMAIL}</a> and allow 30 days for good-faith informal resolution under Republic of Singapore law.</p>
</section>`,
      ),
    };
  }

  return {
    filename: 'support.html',
    title: 'Application Support',
    html: shell(
      'Application Support',
      `<h1>Application Support</h1>
<p class="meta">QukLab.Studio (Republic of Singapore)<br />${hours}<br />${sla}</p>
<section>
  <h2>Direct Maintainer Support</h2>
  <p>QukLab.Studio is solely responsible for technical support and maintenance for ${flagship} on Android and iOS. Write to <a href="mailto:${OWNER_EMAIL}">${OWNER_EMAIL}</a>.</p>
</section>`,
    ),
  };
}

export type SupportTicketPlatform = 'Android (Google Play)' | 'iOS (Apple App Store)';
export type SupportTicketStatus = 'open' | 'in_progress' | 'resolved';

export interface SupportTicket {
  ticketId: string;
  platform: SupportTicketPlatform;
  topic: string;
  email: string;
  message: string;
  status: SupportTicketStatus;
  createdAtMs?: number;
}

export type DataRequestType = 'delete' | 'export';
export type DataRequestStatus = 'pending' | 'completed';

export interface DataRequest {
  requestId: string;
  requestType: DataRequestType;
  appName: string;
  email: string;
  details: string;
  status: DataRequestStatus;
  createdAtMs?: number;
}

export const TICKET_LIMITS = {
  topic: 80,
  email: 160,
  message: 2000,
  appName: 120,
  details: 2000,
} as const;

export function buildGmailComposeUrl(params: {
  to?: string;
  subject?: string;
  body?: string;
}): string {
  const query = new URLSearchParams({
    view: 'cm',
    fs: '1',
    to: params.to ?? OWNER_EMAIL,
  });
  if (params.subject) query.set('su', params.subject);
  if (params.body) query.set('body', params.body);
  return `https://mail.google.com/mail/?${query.toString()}`;
}

export function buildOutlookComposeUrl(params: {
  to?: string;
  subject?: string;
  body?: string;
}): string {
  const query = new URLSearchParams({
    to: params.to ?? OWNER_EMAIL,
  });
  if (params.subject) query.set('subject', params.subject);
  if (params.body) query.set('body', params.body);
  return `https://outlook.live.com/mail/0/deeplink/compose?${query.toString()}`;
}

export function buildMailtoUrl(params: {
  to?: string;
  subject?: string;
  body?: string;
}): string {
  const recipient = encodeURIComponent(params.to ?? OWNER_EMAIL);
  const parts: string[] = [];
  if (params.subject) parts.push(`subject=${encodeURIComponent(params.subject)}`);
  if (params.body) parts.push(`body=${encodeURIComponent(params.body)}`);
  return `mailto:${recipient}${parts.length > 0 ? `?${parts.join('&')}` : ''}`;
}

export const INQUIRY_TYPES = [
  'Partnership & Collaboration',
  'Enterprise / GeoVigil Licensing',
  'Custom AI & Product Inquiry',
  'Press & Media',
  'General Question',
] as const;

export interface PreparedContactInquiry {
  referenceId: string;
  name: string;
  organization: string;
  inquiryType: string;
  email: string;
  message: string;
}

export const INQUIRY_LIMITS = {
  name: 120,
  organization: 120,
  inquiryType: 80,
  email: 160,
  message: 2000,
} as const;

