import { useState, type FormEvent } from 'react';
import { ArrowLeft, Check, CheckCircle2, Copy } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { BrandLogo } from './BrandLogo';

const RETENTION_SCHEDULE = [
  {
    category: 'On-Device App Preferences & Files',
    storage: 'Local Device Storage',
    retention: 'Until app uninstall or manual clear',
    deletion: 'Immediate via OS App Settings',
  },
  {
    category: 'AI Inference Payloads',
    storage: 'Encrypted TLS Transit',
    retention: 'Transient (0 days retained by studio)',
    deletion: 'Not persisted after response',
  },
  {
    category: 'Support Email & Ticket Metadata',
    storage: 'Studio Support Inbox',
    retention: 'Up to 180 days post-resolution',
    deletion: 'Within 7 business days upon request',
  },
  {
    category: 'Store Crash & ANR Telemetry',
    storage: 'Google Play / Apple Connect',
    retention: 'Per platform developer console policy',
    deletion: 'Opt-out via device privacy settings',
  },
];

export function DataGovernanceView() {
  const { siteContent, isAuthorizedOwner, notify } = usePortal();
  const [email, setEmail] = useState('');
  const [appName, setAppName] = useState(siteContent.flagshipName);
  const [requestType, setRequestType] = useState<'delete' | 'export'>('delete');
  const [details, setDetails] = useState('');
  const [receiptId, setReceiptId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleCopyDirectUrl = async () => {
    const url = `${window.location.origin}${window.location.pathname}#data-deletion`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      notify('success', 'Copied direct Data Deletion URL.');
      setTimeout(() => setCopied(false), 1600);
    } catch {
      notify('error', 'Clipboard unavailable.');
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const id = `QL-${Date.now().toString(36).toUpperCase()}`;
    setReceiptId(id);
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
          User Data Governance &amp; Account Deletion
        </h1>
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] font-mono tabular-nums">
          <BrandLogo className="h-7 w-auto" />
          <span aria-hidden="true">·</span>
          <span>Effective {siteContent.effectiveDate}</span>
          <span aria-hidden="true">·</span>
          <span>Google Play Data Safety</span>
          <span aria-hidden="true">·</span>
          <span>Apple App Store 5.1.1(v)</span>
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

      {/* Account / Data Deletion Request Form */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
            Submit a Data Deletion or Export Request
          </h2>
          <p className="text-sm text-[#94A3B8]">
            Verified requests are processed within 7 business days. You may also email{' '}
            <a
              href="mailto:quklab.studio@gmail.com?subject=Data%20Deletion%20Request"
              className="text-[#22D3EE] hover:underline"
            >
              quklab.studio@gmail.com
            </a>{' '}
            directly.
          </p>
        </div>

        {receiptId ? (
          <div className="rounded-lg border border-[#22C55E]/40 bg-[#0F172A] p-6 space-y-3">
            <div className="flex items-center gap-2 text-[#22C55E] font-medium text-sm">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>Request Logged · Reference {receiptId}</span>
            </div>
            <p className="text-sm text-[#CBD5E1]">
              Your {requestType === 'delete' ? 'data deletion' : 'data export'} request for{' '}
              <strong className="text-[#F8FAFC]">{appName}</strong> ({email}) has been prepared.
              To complete verification via your email client, click below:
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={`mailto:quklab.studio@gmail.com?subject=${encodeURIComponent(
                  `[${receiptId}] ${requestType === 'delete' ? 'Data Deletion' : 'Data Export'} Request - ${appName}`,
                )}&body=${encodeURIComponent(
                  `Reference: ${receiptId}\nAccount Email: ${email}\nApplication: ${appName}\nDetails: ${details || 'N/A'}`,
                )}`}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#6366F1] hover:bg-[#4F46E5] rounded-md transition-colors"
              >
                Send Verification Email
              </a>
              <button
                type="button"
                onClick={() => {
                  setReceiptId(null);
                  setDetails('');
                }}
                className="px-3 py-2 text-xs font-medium text-[#CBD5E1] hover:text-white cursor-pointer"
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block text-xs font-medium text-[#CBD5E1] space-y-1.5">
                <span>Request Type</span>
                <select
                  value={requestType}
                  onChange={(e) => setRequestType(e.target.value as 'delete' | 'export')}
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
                  value={appName}
                  onChange={(e) => setAppName(e.target.value)}
                  className="w-full bg-[#090D16] border border-[#1E293B] focus:border-[#6366F1] rounded-md px-3 py-2 text-sm text-[#F8FAFC] focus:outline-none"
                />
              </label>
            </div>

            <label className="block text-xs font-medium text-[#CBD5E1] space-y-1.5">
              <span>Account or Contact Email</span>
              <input
                type="email"
                required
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
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Device platform (Android/iOS) or support ticket reference…"
                className="w-full bg-[#090D16] border border-[#1E293B] focus:border-[#6366F1] rounded-md px-3 py-2 text-sm text-[#F8FAFC] placeholder:text-[#475569] focus:outline-none resize-y"
              />
            </label>

            <button
              type="submit"
              className="px-4 py-2 text-sm font-semibold text-white bg-[#6366F1] hover:bg-[#4F46E5] rounded-md transition-colors cursor-pointer"
            >
              Generate Request
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
