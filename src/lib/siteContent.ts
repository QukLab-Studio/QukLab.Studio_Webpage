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
  flagshipName: 'RiskRadar Global',
  flagshipPlatforms: 'Android & iOS',
  flagshipSummary:
    'Real-time situational safety and travel risk intelligence built with local-first device storage, transient encrypted AI summaries, and zero third-party ad brokerage.',
  effectiveDate: 'November 16, 2026',
  operatingHours: 'Monday – Friday · 09:00 – 18:00 PST',
  supportSla: 'Response within 2 business days',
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
  androidPackageId: 'com.quklab.riskradarglobal',
  iosBundleId: 'com.quklab.riskradarglobal',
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
        <p style="font-size:13px;color:#64748b;">&copy; 2026 QukLab.Studio &middot; ${OWNER_EMAIL}</p>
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
<p class="meta">QukLab.Studio &middot; Effective ${effective} &middot; Flagship App: ${flagship}</p>
<section>
  <h2>1. Scope &amp; Studio Commitment</h2>
  <p>QukLab.Studio builds high-utility mobile applications for Android and iOS, including ${flagship}. Core preferences remain local-first on your device with zero third-party data brokerage.</p>
</section>
<section>
  <h2>2. Information Processed</h2>
  <ul>
    <li><strong>Local Application State:</strong> Saved settings and user preferences stay on-device unless explicitly exported.</li>
    <li><strong>On-Demand AI Processing:</strong> Only user-initiated inputs are transmitted over encrypted TLS connections.</li>
    <li><strong>Support Requests:</strong> Messages sent to <a href="mailto:${OWNER_EMAIL}">${OWNER_EMAIL}</a> are retained only to resolve your request.</li>
  </ul>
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
<p class="meta">QukLab.Studio &middot; Effective ${effective} &middot; Google Play Data Safety &amp; Apple App Store 5.1.1(v)</p>
<section>
  <h2>How to Delete Your Data</h2>
  <ol>
    <li><strong>On-Device Storage:</strong> Clear application storage or uninstall ${flagship} from your device settings.</li>
    <li><strong>Cloud &amp; Support Records:</strong> Email <a href="mailto:${OWNER_EMAIL}?subject=Data%20Deletion%20Request">${OWNER_EMAIL}</a> with your application name and account identifier.</li>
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
        `<h1>Terms of Service &amp; EULA</h1>
<p class="meta">QukLab.Studio &middot; Effective ${effective} &middot; Android &amp; iOS</p>
<section>
  <h2>1. Software License</h2>
  <p>QukLab.Studio grants you a revocable, non-exclusive license to use ${flagship} and companion utilities in accordance with Google Play and Apple App Store terms.</p>
</section>
<section>
  <h2>2. Subscriptions &amp; Billing</h2>
  <p>Optional paid subscriptions are managed directly through Google Play Billing or Apple In-App Purchase.</p>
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
<p class="meta">QukLab.Studio &middot; ${hours} &middot; ${sla}</p>
<section>
  <h2>Direct Maintainer Support</h2>
  <p>For assistance with ${flagship} or any QukLab.Studio release on Android or iOS, write to <a href="mailto:${OWNER_EMAIL}">${OWNER_EMAIL}</a>.</p>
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

