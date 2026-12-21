import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Mail,
  RotateCcw,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import {
  INQUIRY_LIMITS,
  INQUIRY_TYPES,
  OWNER_EMAIL,
  buildGmailComposeUrl,
  buildMailtoUrl,
  buildOutlookComposeUrl,
  type PreparedContactInquiry,
} from '../../lib/siteContent';
import { BrandLogo } from './BrandLogo';

export function ContactUsView() {
  const { siteContent, notify } = usePortal();
  const [name, setName] = useState('');
  const [organization, setOrganization] = useState('');
  const [inquiryType, setInquiryType] = useState<string>(INQUIRY_TYPES[0]);
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [preparedInquiry, setPreparedInquiry] = useState<PreparedContactInquiry | null>(null);
  const [copiedInquiry, setCopiedInquiry] = useState(false);
  const [copiedDirectEmail, setCopiedDirectEmail] = useState(false);

  const handleCopyDirectEmail = async () => {
    try {
      await navigator.clipboard.writeText(OWNER_EMAIL);
      setCopiedDirectEmail(true);
      notify('success', `Copied ${OWNER_EMAIL} to clipboard.`);
      setTimeout(() => setCopiedDirectEmail(false), 1600);
    } catch {
      notify('error', 'Clipboard unavailable.');
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const referenceId = `INQ-${Date.now().toString(36).toUpperCase()}-${Math.random()
      .toString(36)
      .slice(2, 5)
      .toUpperCase()}`;

    const draft: PreparedContactInquiry = {
      referenceId,
      name: name.trim().slice(0, INQUIRY_LIMITS.name),
      organization: organization.trim().slice(0, INQUIRY_LIMITS.organization),
      inquiryType: inquiryType.trim().slice(0, INQUIRY_LIMITS.inquiryType) || INQUIRY_TYPES[0],
      email: email.trim().slice(0, INQUIRY_LIMITS.email),
      message: message.trim().slice(0, INQUIRY_LIMITS.message),
    };

    setPreparedInquiry(draft);
    setName('');
    setOrganization('');
    setInquiryType(INQUIRY_TYPES[0]);
    setEmail('');
    setMessage('');
    notify('success', 'Inquiry draft ready for direct email dispatch.');
  };

  const handleClearOrAnotherInquiry = () => {
    setPreparedInquiry(null);
    setName('');
    setOrganization('');
    setInquiryType(INQUIRY_TYPES[0]);
    setEmail('');
    setMessage('');
    setCopiedInquiry(false);
    notify('info', 'Cleared inquiry details. Ready for a new inquiry.');
  };

  const inquirySubject = preparedInquiry
    ? `[${preparedInquiry.referenceId}] ${preparedInquiry.inquiryType} — ${preparedInquiry.name}`
    : '';
  const inquiryBody = preparedInquiry
    ? `Reference: ${preparedInquiry.referenceId}\nName: ${preparedInquiry.name}${
        preparedInquiry.organization ? `\nOrganization: ${preparedInquiry.organization}` : ''
      }\nInquiry Type: ${preparedInquiry.inquiryType}\nReply Email: ${preparedInquiry.email}\n\n${
        preparedInquiry.message
      }`
    : '';

  const handleCopyInquiryPayload = async () => {
    if (!preparedInquiry) return;
    try {
      await navigator.clipboard.writeText(
        `To: ${OWNER_EMAIL}\nSubject: ${inquirySubject}\n\n${inquiryBody}`,
      );
      setCopiedInquiry(true);
      notify('success', `Copied inquiry ${preparedInquiry.referenceId} details to clipboard.`);
      setTimeout(() => setCopiedInquiry(false), 1800);
    } catch {
      notify('error', 'Clipboard unavailable.');
    }
  };

  return (
    <div className="max-w-4xl space-y-10">
      <div className="space-y-3 pb-6 border-b border-[#1E293B]">
        <a
          href="#home"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#94A3B8] hover:text-[#22D3EE] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to Overview</span>
        </a>

        <h1 className="font-display text-3xl font-bold tracking-tight text-[#F8FAFC]">
          Contact Us
        </h1>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#64748B] font-mono tabular-nums leading-relaxed">
          <BrandLogo className="h-8 sm:h-9 w-auto" />
          <span aria-hidden="true">·</span>
          <span>Partnerships, Licensing &amp; General Inquiries</span>
          <span aria-hidden="true">·</span>
          <span>{siteContent.operatingHours}</span>
          <span aria-hidden="true">·</span>
          <span>{siteContent.supportSla}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Ephemeral General & Business Email Composer */}
        <div className="lg:col-span-7">
          {preparedInquiry ? (
            <div className="rounded-lg border border-[#22C55E]/40 bg-[#0F172A] p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[#22C55E] font-medium text-sm">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Inquiry Email Ready · {preparedInquiry.referenceId}</span>
                </div>
                <span className="text-[11px] font-mono text-[#94A3B8]">
                  Browser Memory Only · Not Saved to Database
                </span>
              </div>

              <div className="rounded-md border border-[#1E293B] bg-[#090D16] p-4 space-y-2.5 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <span className="text-[#64748B]">Name: </span>
                    <span className="text-[#F8FAFC] font-medium">{preparedInquiry.name}</span>
                  </div>
                  <div>
                    <span className="text-[#64748B]">Topic: </span>
                    <span className="text-[#F8FAFC] font-medium">
                      {preparedInquiry.inquiryType}
                    </span>
                  </div>
                </div>
                {preparedInquiry.organization && (
                  <div>
                    <span className="text-[#64748B]">Organization: </span>
                    <span className="text-[#F8FAFC]">{preparedInquiry.organization}</span>
                  </div>
                )}
                <div>
                  <span className="text-[#64748B]">Reply Email: </span>
                  <span className="text-[#22D3EE] font-mono">{preparedInquiry.email}</span>
                </div>
                <div className="pt-2 border-t border-[#1E293B]">
                  <div className="text-[#64748B] mb-1">Message:</div>
                  <p className="text-[#CBD5E1] whitespace-pre-wrap leading-relaxed">
                    {preparedInquiry.message}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="text-xs text-[#94A3B8] leading-relaxed">
                  Choose your email provider below to send directly to{' '}
                  <span className="text-[#F8FAFC] font-mono">{OWNER_EMAIL}</span>. Once sent, click{' '}
                  <strong className="text-[#F8FAFC]">Clear or Another Inquiry</strong> to remove these
                  details from your screen.
                </p>

                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={buildGmailComposeUrl({
                      subject: inquirySubject,
                      body: inquiryBody,
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 text-xs font-semibold text-white bg-[#6366F1] hover:bg-[#4F46E5] rounded-md transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Open in Gmail</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>

                  <a
                    href={buildOutlookComposeUrl({
                      subject: inquirySubject,
                      body: inquiryBody,
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 text-xs font-semibold text-[#F8FAFC] bg-[#090D16] border border-[#1E293B] hover:border-[#334155] rounded-md transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#22D3EE]" aria-hidden="true" />
                    <span>Open in Outlook</span>
                    <ExternalLink className="w-3 h-3 text-[#64748B]" aria-hidden="true" />
                  </a>

                  <a
                    href={buildMailtoUrl({
                      subject: inquirySubject,
                      body: inquiryBody,
                    })}
                    className="px-3.5 py-2 text-xs font-medium text-[#CBD5E1] bg-[#090D16] border border-[#1E293B] hover:border-[#334155] rounded-md transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <span>Default Mail App</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyInquiryPayload}
                    className="px-3.5 py-2 text-xs font-medium text-[#CBD5E1] bg-[#090D16] border border-[#1E293B] hover:border-[#334155] rounded-md transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    {copiedInquiry ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#22C55E]" aria-hidden="true" />
                        <span className="text-[#22C55E]">Copied Inquiry</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copy Details</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="pt-3 border-t border-[#1E293B] flex flex-wrap items-center justify-between gap-3">
                <span className="text-[11px] text-[#64748B] leading-relaxed flex-1 min-w-[200px]">
                  Target response: {siteContent.supportSla}
                </span>
                <button
                  type="button"
                  onClick={handleClearOrAnotherInquiry}
                  className="px-3.5 py-1.5 text-xs font-semibold text-[#22D3EE] bg-[#090D16] border border-[#1E293B] hover:border-[#22D3EE]/50 rounded-md transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Clear or Another Inquiry</span>
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="rounded-lg border border-[#1E293B] bg-[#0F172A] p-6 space-y-4"
            >
              <div className="space-y-1">
                <h2 className="font-display text-base font-semibold text-[#F8FAFC]">
                  Send a General or Business Inquiry
                </h2>
                <p className="text-xs text-[#94A3B8]">
                  Reach the QukLab.Studio team regarding partnerships, enterprise deployments, custom
                  AI builds, or media requests. Inquiries are composed privately in your browser for
                  direct email delivery and are never stored in our database.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block text-xs font-medium text-[#CBD5E1] space-y-1.5">
                  <span>Your Name</span>
                  <input
                    type="text"
                    required
                    maxLength={INQUIRY_LIMITS.name}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Morgan"
                    className="w-full bg-[#090D16] border border-[#1E293B] focus:border-[#6366F1] rounded-md px-3 py-2 text-sm text-[#F8FAFC] placeholder:text-[#475569] focus:outline-none"
                  />
                </label>

                <label className="block text-xs font-medium text-[#CBD5E1] space-y-1.5">
                  <span>Company / Organization (optional)</span>
                  <input
                    type="text"
                    maxLength={INQUIRY_LIMITS.organization}
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    placeholder="Acme Corp"
                    className="w-full bg-[#090D16] border border-[#1E293B] focus:border-[#6366F1] rounded-md px-3 py-2 text-sm text-[#F8FAFC] placeholder:text-[#475569] focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block text-xs font-medium text-[#CBD5E1] space-y-1.5">
                  <span>Inquiry Type</span>
                  <select
                    value={inquiryType}
                    onChange={(e) => setInquiryType(e.target.value)}
                    className="w-full bg-[#090D16] border border-[#1E293B] focus:border-[#6366F1] rounded-md px-3 py-2 text-sm text-[#F8FAFC] focus:outline-none"
                  >
                    {INQUIRY_TYPES.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block text-xs font-medium text-[#CBD5E1] space-y-1.5">
                  <span>Your Email</span>
                  <input
                    type="email"
                    required
                    maxLength={INQUIRY_LIMITS.email}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full bg-[#090D16] border border-[#1E293B] focus:border-[#6366F1] rounded-md px-3 py-2 text-sm text-[#F8FAFC] placeholder:text-[#475569] focus:outline-none"
                  />
                </label>
              </div>

              <label className="block text-xs font-medium text-[#CBD5E1] space-y-1.5">
                <span>How Can We Help?</span>
                <textarea
                  rows={4}
                  required
                  maxLength={INQUIRY_LIMITS.message}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share project scope, partnership goals, or timeline details…"
                  className="w-full bg-[#090D16] border border-[#1E293B] focus:border-[#6366F1] rounded-md px-3 py-2 text-sm text-[#F8FAFC] placeholder:text-[#475569] focus:outline-none resize-y"
                />
              </label>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold text-white bg-[#6366F1] hover:bg-[#4F46E5] rounded-md transition-colors cursor-pointer inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <Mail className="w-4 h-4" aria-hidden="true" />
                  <span>Prepare Inquiry Email</span>
                </button>
                <span className="text-[11px] text-[#64748B]">
                  Zero database retention ·{' '}
                  <a href="#privacy-policy" className="text-[#94A3B8] hover:text-[#22D3EE] underline">
                    Privacy Policy
                  </a>
                </span>
              </div>
            </form>
          )}
        </div>

        {/* Direct Email & App Support Routing Sidebar */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-lg border border-[#1E293B] bg-[#0F172A] p-5 space-y-3">
            <h3 className="font-display text-sm font-semibold text-[#F8FAFC]">
              Direct Owner Contact
            </h3>
            <p className="text-xs text-[#94A3B8] leading-relaxed space-y-1">
              <span className="block">{siteContent.operatingHours}</span>
              <span className="block text-[#CBD5E1]">{siteContent.supportSla}</span>
            </p>
            <div className="text-xs font-mono text-[#22D3EE] flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{OWNER_EMAIL}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <a
                href={buildGmailComposeUrl({
                  subject: 'Partnership & Business Inquiry — QukLab.Studio',
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1.5 text-[11px] font-semibold text-white bg-[#6366F1] hover:bg-[#4F46E5] rounded inline-flex items-center gap-1"
              >
                <span>Gmail</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
              <a
                href={buildOutlookComposeUrl({
                  subject: 'Partnership & Business Inquiry — QukLab.Studio',
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1.5 text-[11px] font-medium text-[#CBD5E1] bg-[#090D16] border border-[#1E293B] hover:border-[#334155] rounded inline-flex items-center gap-1"
              >
                <span>Outlook</span>
                <ExternalLink className="w-3 h-3 text-[#64748B]" aria-hidden="true" />
              </a>
              <a
                href={buildMailtoUrl({
                  subject: 'Partnership & Business Inquiry — QukLab.Studio',
                })}
                className="px-2.5 py-1.5 text-[11px] font-medium text-[#CBD5E1] bg-[#090D16] border border-[#1E293B] hover:border-[#334155] rounded inline-flex items-center"
              >
                <span>Mail App</span>
              </a>
              <button
                type="button"
                onClick={handleCopyDirectEmail}
                className="px-2.5 py-1.5 text-[11px] font-medium text-[#CBD5E1] bg-[#090D16] border border-[#1E293B] hover:border-[#334155] rounded inline-flex items-center gap-1 cursor-pointer"
              >
                {copiedDirectEmail ? (
                  <>
                    <Check className="w-3 h-3 text-[#22C55E]" aria-hidden="true" />
                    <span className="text-[#22C55E]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" aria-hidden="true" />
                    <span>Copy Email</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="rounded-lg border border-[#1E293B] bg-[#0F172A] p-5 space-y-2.5">
            <h3 className="font-display text-sm font-semibold text-[#F8FAFC]">
              Need Mobile App Technical Support?
            </h3>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              For {siteContent.flagshipName} bug reports, Google Play or Apple billing issues, or
              account data deletion, please use our dedicated helpdesk so your ticket routes with
              platform diagnostics.
            </p>
            <a
              href="#support"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#22D3EE] hover:underline pt-0.5"
            >
              <span>Go to Application Support</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
