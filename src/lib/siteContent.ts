export const OWNER_EMAIL = 'quklab.studio@gmail.com';
export const DEVELOPER_NAME = 'CLaw';
export const SITE_URL = 'https://quklabstudio.netlify.app/';
export const GEOVIGIL_WEB_URL = 'https://geovigil.netlify.app/';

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

export const LIABILITY_STATEMENT =
  'GeoVigil is a free reference tool. Information may be delayed, incomplete or wrong. It is not an official warning or emergency service. Do not rely on it for safety or evacuation decisions; follow your local authorities. To the extent the law allows, our liability is limited. Nothing here excludes liability that cannot be excluded by law.';

export const DEFAULT_SITE_CONTENT: SiteContent = {
  heroPrefix: 'Independent software for web & Android built from tiny',
  heroHighlight: 'Red Dot',
  heroDescription:
    'QukLab.Studio (Developer: CLaw, Republic of Singapore) builds free, practical software for Web and Android. Maker of GeoVigil—a free global weather, air quality, and hazard reference map with no ads, no accounts, and clear data disclosures.',
  flagshipName: 'GeoVigil',
  flagshipPlatforms: 'Web & Android',
  flagshipSummary:
    'A free global weather, air quality, and hazard reference map for Web and Android. No ads, no user accounts, and no in-app payments—saving display settings and disclaimer acknowledgment locally in browser storage.',
  effectiveDate: '22 December 2026',
  operatingHours: 'Monday to Friday, 09:00-18:00 SGT, excluding Singapore public holidays',
  supportSla: 'Replies within 3 business days · Verified data deletion within 7 business days',
  faqs: [
    {
      question: 'Does GeoVigil cost anything or require a user account?',
      answer:
        'No. GeoVigil is completely free on Web and Android with no ads, no user accounts, no in-app payments, and no paid plans.',
      actionRoute: '#terms',
      actionLabel: 'Read Terms of Service',
    },
    {
      question: 'What data does GeoVigil send to third-party services?',
      answer:
        'Coordinates and place searches go through our Netlify server to Open-Meteo. If you request your location without GPS, your IP goes to ipwho.is or GeoJS. Map tiles load from OpenFreeMap and OpenStreetMap (which receive your IP), and hazard/headline feeds come from USGS, GDACS, NASA EONET, NOAA, and UN News.',
      actionRoute: '#privacy-policy',
      actionLabel: 'Read Privacy Policy',
    },
    {
      question: 'How do I clear local settings or delete support/data records?',
      answer:
        'You can clear GeoVigil display settings and your disclaimer acknowledgment anytime via browser or Android app storage. For website support tickets or data requests stored in Google Cloud Firestore, submit a verified deletion request below.',
      actionRoute: '#data-deletion',
      actionLabel: 'Open Data Deletion Form',
    },
  ],
};

export const DEFAULT_OWNER_CONFIG: OwnerConsoleConfig = {
  playPrivacyChecked: true,
  playDeletionChecked: true,
  appleSupportChecked: false,
  androidPackageId: 'com.quklab.geovigil',
  iosBundleId: '',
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
    <link rel="icon" type="image/png" href="/favicon.png" />
    <style>
      :root { --bg: #090d16; --surface: #0f172a; --border: #1e293b; --text: #f8fafc; --muted: #94a3b8; --accent: #22d3ee; }
      * { box-sizing: border-box; }
      body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: var(--bg); color: var(--text); line-height: 1.65; }
      .container { max-width: 860px; margin: 0 auto; padding: 48px 24px; }
      .back { display: inline-block; margin-bottom: 18px; font-size: 13px; color: var(--muted); text-decoration: none; }
      .back:hover { color: var(--accent); }
      h1 { margin: 0 0 8px; font-size: 32px; letter-spacing: -0.02em; }
      .meta { color: var(--muted); font-size: 13px; margin: 0 0 32px; }
      section { border-top: 1px solid var(--border); padding: 24px 0; }
      h2 { margin: 0 0 10px; font-size: 18px; }
      p, li { color: #cbd5e1; font-size: 15px; }
      li { margin-bottom: 8px; }
      a { color: var(--accent); }
    </style>
  </head>
  <body>
    <main class="container">
      <a class="back" href="/">&larr; Back to QukLab.Studio</a>
      ${bodyHtml}
      <section>
        <p style="font-size:13px;color:#64748b;">&copy; 2026 QukLab.Studio (Developer: ${DEVELOPER_NAME}, Republic of Singapore) &middot; All Rights Reserved &middot; <a href="mailto:${OWNER_EMAIL}">${OWNER_EMAIL}</a></p>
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
<p class="meta">QukLab.Studio (Developer: ${DEVELOPER_NAME}, Republic of Singapore) &middot; Effective ${effective} &middot; ${flagship} (Web &amp; Android)</p>
<section>
  <h2>1. Publisher &amp; Data Protection Contact</h2>
  <p>QukLab.Studio (Developer: ${DEVELOPER_NAME}), operating in the Republic of Singapore, publishes the free <a href="${GEOVIGIL_WEB_URL}" target="_blank" rel="noopener noreferrer">${flagship}</a> reference map (<a href="${SITE_URL}">${SITE_URL}</a>). ${flagship} is completely free with no ads, no paid features, no in-app payments, and no user accounts. Data protection inquiries may be sent to <a href="mailto:${OWNER_EMAIL}">${OWNER_EMAIL}</a>.</p>
</section>
<section>
  <h2>2. ${flagship} Service Flows &amp; What Each Receives</h2>
  <ul>
    <li><strong>Open-Meteo (via Netlify Server):</strong> Map coordinates and place searches are routed through our Netlify server to Open-Meteo solely to return weather, air quality, and place search results.</li>
    <li><strong>ipwho.is &amp; GeoJS (Fallback Approximate Location):</strong> Only when you request your current location and device GPS is unavailable, your IP address is sent to ipwho.is or GeoJS to estimate an approximate region.</li>
    <li><strong>OpenFreeMap &amp; OpenStreetMap:</strong> Map tiles are fetched directly from OpenFreeMap and OpenStreetMap, which receive your IP address and standard browser request headers to serve map imagery.</li>
    <li><strong>USGS, GDACS, NASA EONET, NOAA &amp; UN News:</strong> Global hazard feeds (earthquakes, cyclones, natural events, alerts) are retrieved from USGS, GDACS, NASA EONET, and NOAA; news headlines are retrieved from UN News.</li>
    <li><strong>Netlify Hosting Infrastructure:</strong> Our hosting provider (Netlify) may retain standard server and edge technical access logs (IP address, request path, timestamp, and user agent) for security and uptime.</li>
    <li><strong>Browser / Local Storage:</strong> ${flagship} saves display settings and your disclaimer acknowledgment locally in browser storage so preferences persist on your device.</li>
  </ul>
</section>
<section>
  <h2>3. QukLab.Studio Website Data &amp; Authentication</h2>
  <ul>
    <li><strong>Google Cloud Firestore (Support &amp; Data Requests):</strong> Submitting a ticket on our <a href="/support.html">Support</a> page or a request on our <a href="/data-deletion.html">Data Deletion</a> page stores your email address, platform or app name, and message in Google Cloud Firestore solely to respond to and resolve your request.</li>
    <li><strong>Firebase App Check (reCAPTCHA):</strong> When configured by the site owner, Firebase App Check uses Google reCAPTCHA to protect public support and data request forms from automated abuse, receiving request verification metadata.</li>
    <li><strong>Contact Us Composer (Zero Database Storage):</strong> Drafts prepared on the Contact Us page remain strictly in browser memory for your mail client and are never stored in any database.</li>
    <li><strong>Owner-Only Google Sign-In:</strong> Google Sign-In (Firebase Authentication) is restricted exclusively to the site owner (${OWNER_EMAIL}) to manage this portal. Public visitors and ${flagship} users never log in.</li>
    <li><strong>Google Fonts:</strong> This website loads font files from Google Fonts, which receives your IP address and standard browser request headers when serving stylesheets and font assets.</li>
  </ul>
</section>
<section>
  <h2>4. Retention, Deletion &amp; Privacy Rights</h2>
  <p>Support tickets and data request records in Google Cloud Firestore are retained for up to <strong>180 days</strong> after resolution. Contact Us drafts are retained for 0 days. Verified data deletion requests are completed within <strong>7 business days</strong>, and support/privacy replies are sent within 3 business days (${hours}). We do not sell personal data. To access, export, or delete any record held for you, email <a href="mailto:${OWNER_EMAIL}">${OWNER_EMAIL}</a> or use <a href="/data-deletion.html">Data Deletion</a>.</p>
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
        `<h1>User Data Governance &amp; Data Deletion</h1>
<p class="meta">QukLab.Studio (Developer: ${DEVELOPER_NAME}, Republic of Singapore) &middot; Effective ${effective} &middot; ${flagship} (Web &amp; Android)</p>
<section>
  <h2>1. What Data Exists &amp; How Long It Is Kept</h2>
  <ul>
    <li><strong>GeoVigil Local Settings &amp; Disclaimer Acknowledgment:</strong> Stored only in your browser or Android app storage until you clear site/app data or uninstall.</li>
    <li><strong>Support Tickets &amp; Data Governance Requests:</strong> Your email, platform or app name, and message are stored in Google Cloud Firestore and retained up to <strong>180 days</strong> after resolution (or deleted earlier upon verified request).</li>
    <li><strong>Contact Us Drafts:</strong> Held in browser memory only (0 days retained; never written to a database).</li>
  </ul>
</section>
<section>
  <h2>2. How to Clear Local Data or Request Deletion / Export</h2>
  <ol>
    <li><strong>On-Device &amp; Browser Storage:</strong> Clear site storage in your browser settings or clear app storage/uninstall ${flagship} on Android to remove saved display settings and disclaimer acknowledgment immediately.</li>
    <li><strong>Website Records in Google Cloud Firestore:</strong> Submit the form on <a href="${SITE_URL}#data-deletion">${SITE_URL}#data-deletion</a> or email <a href="mailto:${OWNER_EMAIL}?subject=Data%20Deletion%20Request">${OWNER_EMAIL}</a> from the email address associated with the record.</li>
    <li><strong>Verification &amp; Timeline:</strong> Before actioning deletion or export, we verify that the requester controls the submitted email address. Verified data deletion is completed within <strong>7 business days</strong> (${hours}; replies within 3 business days).</li>
  </ol>
</section>`,
      ),
    };
  }

  if (docKey === 'terms') {
    return {
      filename: 'terms.html',
      title: 'Terms of Service',
      html: shell(
        'Terms of Service',
        `<h1>Terms of Service</h1>
<p class="meta">QukLab.Studio (Developer: ${DEVELOPER_NAME}, Republic of Singapore) &middot; Effective ${effective} &middot; Web &amp; Android</p>
<section>
  <h2>1. Scope &amp; Free Access</h2>
  <p>These Terms govern your use of the QukLab.Studio website (<a href="${SITE_URL}">${SITE_URL}</a>) and ${flagship} (<a href="${GEOVIGIL_WEB_URL}" target="_blank" rel="noopener noreferrer">${GEOVIGIL_WEB_URL}</a>) on Web and Android. ${flagship} is completely free of charge with no ads, no paid features, no in-app payments, and no user accounts. You agree not to disrupt, scrape abusively, or misuse our servers or public forms.</p>
</section>
<section>
  <h2>2. Reference Use &amp; Limitation of Liability</h2>
  <p>${LIABILITY_STATEMENT}</p>
</section>
<section>
  <h2>3. Intellectual Property &amp; Third-Party Licences</h2>
  <p>The QukLab.Studio name, logo, and original content remain reserved by QukLab.Studio (Developer: ${DEVELOPER_NAME}). Third-party weather, air quality, hazard, headline, map tile, font, and open-source software components—including Open-Meteo, OpenFreeMap, OpenStreetMap, ipwho.is, GeoJS, USGS, GDACS, NASA EONET, NOAA, UN News, and Google Fonts—remain under their respective providers&apos; own licences and terms.</p>
</section>
<section>
  <h2>4. Support, Privacy &amp; Governing Law</h2>
  <p>Data handling is described in our <a href="/privacy-policy.html">Privacy Policy</a>. Support operates ${hours}, with replies within 3 business days at <a href="mailto:${OWNER_EMAIL}">${OWNER_EMAIL}</a>. These Terms are governed by the laws of the Republic of Singapore, without limiting mandatory rights that apply under local law.</p>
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
<p class="meta">QukLab.Studio (Developer: ${DEVELOPER_NAME}, Republic of Singapore) &middot; Effective ${effective}<br />${hours}<br />${sla}</p>
<section>
  <h2>Direct Support for ${flagship} (Web &amp; Android)</h2>
  <p>${flagship} is free on Web (<a href="${GEOVIGIL_WEB_URL}" target="_blank" rel="noopener noreferrer">${GEOVIGIL_WEB_URL}</a>) and Android. For bug reports, accessibility feedback, or privacy inquiries, submit a ticket on our interactive support page at <a href="${SITE_URL}#support">${SITE_URL}#support</a> or email <a href="mailto:${OWNER_EMAIL}">${OWNER_EMAIL}</a>.</p>
</section>`,
    ),
  };
}

export type SupportTicketPlatform = 'Android (Google Play)' | 'Web';
export type SupportTicketStatus = 'open' | 'in_progress' | 'resolved';

export interface SupportTicket {
  ticketId: string;
  platform: string;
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
  'Product Feedback & Inquiry',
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
