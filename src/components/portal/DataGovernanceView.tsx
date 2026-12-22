import { useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  Mail,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import {
  DEVELOPER_NAME,
  OWNER_EMAIL,
  TICKET_LIMITS,
  buildGmailComposeUrl,
  buildMailtoUrl,
  buildOutlookComposeUrl,
  type DataRequest,
  type DataRequestType,
} from '../../lib/siteContent';
import { BrandLogo } from './BrandLogo';

const RETENTION_SCHEDULE = [
  {
    category: 'GeoVigil Settings & Disclaimer Acknowledgment',
    storage: 'Browser / Android Local Storage',
    retention: 'Until cleared in browser/app or uninstalled',
    deletion: 'Clear site storage or Android app data',
  },
  {
    category: 'General Contact Us Drafts (#contact)',
    storage: 'Browser Memory Only (No Server DB)',
    retention: '0 days (Never saved to database)',
    deletion: 'Cleared via "Clear or Another Inquiry"',
  },
  {
    category: 'Support Tickets & Data Requests',
    storage: 'Google Cloud Firestore',
    retention: 'Up to 180 days after resolution',
    deletion: 'Within 7 business days after email verification',
  },
  {
    category: 'Hosting Provider Technical Logs',
    storage: 'Netlify / Server Infrastructure',
    retention: 'Per hosting provider log retention policy',
    deletion: 'Automated server log rotation',
  },
];

export function DataGovernanceView() {
  const { siteContent, isAuthorizedOwner, submitDataRequest, notify } = usePortal();
  const [email, setEmail] = useState('');
  const [appName, setAppName] = useState(siteContent.flagshipName);
  const [requestType, setRequestType] = useState<DataRequestType>('delete');
  const [details, setDetails] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedRequest, setSubmittedRequest] = useState<DataRequest | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedPayload, setCopiedPayload] = useState(false);

  const handleCopyDirectUrl = async () => {
    const url = `${window.location.origin}${window.location.pathname}#data-deletion`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(true);
      notify('success', 'Copied direct Data Deletion URL.');
      setTimeout(() => setCopiedUrl(false), 1600);
    } catch {
      notify('error', 'Clipboard unavailable.');
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      const created = await submitDataRequest({
        requestType,
        appName,
        email,
        details,
      });
      setSubmittedRequest(created);
      setEmail('');
      setDetails('');
    } catch {
      const msg =
        'Could not log your request right now. Please try again or send via Gmail/Outlook below.';
      setSubmitError(msg);
      notify('error', msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const reqSubject = submittedRequest
    ? `[${submittedRequest.requestId}] ${
        submittedRequest.requestType === 'delete' ? 'Data Deletion' : 'Data Export'
      } Request - ${submittedRequest.appName}`
    : '';
  const reqBody = submittedRequest
    ? `Reference: ${submittedRequest.requestId}\nRequest Type: ${
        submittedRequest.requestType === 'delete' ? 'Permanent Data Deletion' : 'Data Portability Export'
      }\nApplication: ${submittedRequest.appName}\nContact Email: ${submittedRequest.email}\nDetails: ${
        submittedRequest.details || 'N/A'
      }`
    : '';

  const handleCopyPayload = async () => {
    if (!submittedRequest) return;
    try {
      await navigator.clipboard.writeText(`To: ${OWNER_EMAIL}\nSubject: ${reqSubject}\n\n${reqBody}`);
      setCopiedPayload(true);
      notify('success', `Copied request ${submittedRequest.requestId} details.`);
      setTimeout(() => setCopiedPayload(false), 1600);
    } catch {
      notify('error', 'Clipboard unavailable.');
    }
  };

  return (
    <div className="max-w-4xl space-y-10">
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
              href="/data-deletion.html"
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
                {copiedUrl ? (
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
        </div>

        <h1 className="font-display text-3xl font-bold tracking-tight text-[#F8FAFC]">
          User Data Governance &amp; Data Deletion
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

      {/* Retention Matrix */}
      <section className="space-y-4">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          Data Retention &amp; Storage Schedule
        </h2>
        <div className="rounded-lg border border-[#1E293B] bg-[#0F172A] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#1E293B] text-xs font-medium text-[#64748B]">
                <th className="py-3 px-4">Data Category</th>
                <th className="py-3 px-4">Storage Location</th>
                <th className="py-3 px-4">Retention Window</th>
                <th className="py-3 px-4">Deletion Mechanism</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E293B] text-sm">
              {RETENTION_SCHEDULE.map((row) => (
                <tr key={row.category}>
                  <td className="py-3 px-4 font-medium text-[#F8FAFC]">{row.category}</td>
                  <td className="py-3 px-4 text-[#CBD5E1]">{row.storage}</td>
                  <td className="py-3 px-4 font-mono text-xs text-[#94A3B8] tabular-nums">
                    {row.retention}
                  </td>
                  <td className="py-3 px-4 text-xs text-[#94A3B8]">{row.deletion}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Data Deletion Request Form */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
            Submit a Data Deletion or Export Request
          </h2>
          <p className="text-sm text-[#94A3B8]">
            {siteContent.flagshipName} has no user accounts. Use this form to delete or export
            support or data request records held in Google Cloud Firestore. Before we action a
            request, we verify that you control the submitted email address. Verified data deletion
            is completed within 7 business days ({siteContent.operatingHours}). You may also email{' '}
            <span className="font-mono text-[#22D3EE]">{OWNER_EMAIL}</span>.
          </p>
        </div>

        {submittedRequest ? (
          <div className="rounded-lg border border-[#22C55E]/40 bg-[#0F172A] p-6 space-y-4 max-w-2xl">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[#22C55E] font-medium text-sm">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Request Logged · {submittedRequest.requestId}</span>
              </div>
              <span className="text-[11px] font-mono text-[#94A3B8]">
                Saved to Data Governance Queue
              </span>
            </div>

            <div className="rounded-md border border-[#1E293B] bg-[#090D16] p-4 space-y-1.5 text-xs">
              <div>
                <span className="text-[#64748B]">Type: </span>
                <span className="text-[#F8FAFC] font-medium">
                  {submittedRequest.requestType === 'delete'
                    ? 'Permanent Data Deletion'
                    : 'Data Portability Export'}
                </span>
              </div>
              <div>
                <span className="text-[#64748B]">Application: </span>
                <span className="text-[#F8FAFC] font-medium">{submittedRequest.appName}</span>
              </div>
              <div>
                <span className="text-[#64748B]">Contact Email: </span>
                <span className="text-[#22D3EE] font-mono">{submittedRequest.email}</span>
              </div>
              {submittedRequest.details && (
                <div className="pt-1.5 border-t border-[#1E293B] text-[#CBD5E1]">
                  {submittedRequest.details}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href={buildGmailComposeUrl({ subject: reqSubject, body: reqBody })}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 text-xs font-semibold text-white bg-[#6366F1] hover:bg-[#4F46E5] rounded-md transition-colors inline-flex items-center gap-1.5"
              >
                <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Open in Gmail</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>

              <a
                href={buildOutlookComposeUrl({ subject: reqSubject, body: reqBody })}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 text-xs font-semibold text-[#F8FAFC] bg-[#090D16] border border-[#1E293B] hover:border-[#334155] rounded-md transition-colors inline-flex items-center gap-1.5"
              >
                <Mail className="w-3.5 h-3.5 text-[#22D3EE]" aria-hidden="true" />
                <span>Open in Outlook</span>
                <ExternalLink className="w-3 h-3 text-[#64748B]" aria-hidden="true" />
              </a>

              <a
                href={buildMailtoUrl({ subject: reqSubject, body: reqBody })}
                className="px-3.5 py-2 text-xs font-medium text-[#CBD5E1] bg-[#090D16] border border-[#1E293B] hover:border-[#334155] rounded-md transition-colors"
              >
                Default Mail App
              </a>

              <button
                type="button"
                onClick={handleCopyPayload}
                className="px-3.5 py-2 text-xs font-medium text-[#CBD5E1] bg-[#090D16] border border-[#1E293B] hover:border-[#334155] rounded-md transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copiedPayload ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#22C55E]" aria-hidden="true" />
                    <span className="text-[#22C55E]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy Request</span>
                  </>
                )}
              </button>
            </div>

            <div className="pt-2 border-t border-[#1E293B] flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setSubmittedRequest(null);
                  setEmail('');
                  setDetails('');
                  setSubmitError(null);
                }}
                className="text-xs font-medium text-[#22D3EE] hover:underline cursor-pointer"
              >
                Submit Another Request
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="rounded-lg border border-[#1E293B] bg-[#0F172A] p-6 space-y-4 max-w-xl"
          >
            {submitError && (
              <div className="rounded-md border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-xs text-[#FCA5A5] flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-[#EF4444] mt-0.5" aria-hidden="true" />
                <span>{submitError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block text-xs font-medium text-[#CBD5E1] space-y-1.5">
                <span>Request Type</span>
                <select
                  value={requestType}
                  onChange={(e) => setRequestType(e.target.value as DataRequestType)}
                  className="w-full bg-[#090D16] border border-[#1E293B] focus:border-[#6366F1] rounded-md px-3 py-2 text-sm text-[#F8FAFC] focus:outline-none"
                >
                  <option value="delete">Permanent Data Deletion</option>
                  <option value="export">Data Portability Export</option>
                </select>
              </label>

              <label className="block text-xs font-medium text-[#CBD5E1] space-y-1.5">
                <span>Application</span>
                <input
                  type="text"
                  required
                  maxLength={TICKET_LIMITS.appName}
                  value={appName}
                  onChange={(e) => setAppName(e.target.value)}
                  className="w-full bg-[#090D16] border border-[#1E293B] focus:border-[#6366F1] rounded-md px-3 py-2 text-sm text-[#F8FAFC] focus:outline-none"
                />
              </label>
            </div>

            <label className="block text-xs font-medium text-[#CBD5E1] space-y-1.5">
              <span>Contact Email</span>
              <input
                type="email"
                required
                maxLength={TICKET_LIMITS.email}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-[#090D16] border border-[#1E293B] focus:border-[#6366F1] rounded-md px-3 py-2 text-sm text-[#F8FAFC] placeholder:text-[#475569] focus:outline-none"
              />
            </label>

            <label className="block text-xs font-medium text-[#CBD5E1] space-y-1.5">
              <span>Optional Identifier or Notes</span>
              <textarea
                rows={3}
                maxLength={TICKET_LIMITS.details}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Device platform (Android/Web) or support ticket reference…"
                className="w-full bg-[#090D16] border border-[#1E293B] focus:border-[#6366F1] rounded-md px-3 py-2 text-sm text-[#F8FAFC] placeholder:text-[#475569] focus:outline-none resize-y"
              />
            </label>

            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#6366F1] hover:bg-[#4F46E5] disabled:opacity-60 rounded-md transition-colors cursor-pointer inline-flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Submitting Request...</span>
                </>
              ) : (
                <span>Submit Deletion / Export Request</span>
              )}
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
