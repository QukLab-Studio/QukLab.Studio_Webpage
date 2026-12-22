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
  OWNER_EMAIL,
  TICKET_LIMITS,
  buildGmailComposeUrl,
  buildMailtoUrl,
  buildOutlookComposeUrl,
  type SupportTicket,
  type SupportTicketPlatform,
} from '../../lib/siteContent';
import { BrandLogo } from './BrandLogo';

export function SupportView() {
  const { siteContent, isAuthorizedOwner, submitSupportTicket, notify } = usePortal();
  const [platform, setPlatform] = useState<SupportTicketPlatform>('Android (Google Play)');
  const [topic, setTopic] = useState('Bug Report');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedTicket, setSubmittedTicket] = useState<SupportTicket | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedTicket, setCopiedTicket] = useState(false);
  const [copiedDirectEmail, setCopiedDirectEmail] = useState(false);

  const handleCopyDirectUrl = async () => {
    const url = `${window.location.origin}${window.location.pathname}#support`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(true);
      notify('success', 'Copied direct Support URL.');
      setTimeout(() => setCopiedUrl(false), 1600);
    } catch {
      notify('error', 'Clipboard unavailable.');
    }
  };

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

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      const created = await submitSupportTicket({
        platform,
        topic,
        email,
        message,
      });
      setSubmittedTicket(created);
      setEmail('');
      setMessage('');
    } catch (error) {
      const msg =
        error instanceof Error
          ? 'Could not reach the support queue. Please check your connection or use Direct Studio Email.'
          : 'Failed to submit support ticket.';
      setSubmitError(msg);
      notify('error', msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const ticketSubject = submittedTicket
    ? `[${submittedTicket.ticketId}] ${submittedTicket.topic} (${submittedTicket.platform})`
    : '';
  const ticketBody = submittedTicket
    ? `Ticket: ${submittedTicket.ticketId}\nPlatform: ${submittedTicket.platform}\nTopic: ${submittedTicket.topic}\nReply Email: ${submittedTicket.email}\n\n${submittedTicket.message}`
    : '';

  const handleCopyTicketPayload = async () => {
    if (!submittedTicket) return;
    const text = `To: ${OWNER_EMAIL}\nSubject: ${ticketSubject}\n\n${ticketBody}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTicket(true);
      notify('success', `Copied ticket ${submittedTicket.ticketId} details to clipboard.`);
      setTimeout(() => setCopiedTicket(false), 1800);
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
              href="/support.html"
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
          Dedicated Application Support
        </h1>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#64748B] font-mono tabular-nums leading-relaxed">
          <BrandLogo className="h-8 sm:h-9 w-auto" />
          <span aria-hidden="true">·</span>
          <span>{OWNER_EMAIL}</span>
          <span aria-hidden="true">·</span>
          <span>{siteContent.operatingHours}</span>
          <span aria-hidden="true">·</span>
          <span>{siteContent.supportSla}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Support Ticket Form & Generated Confirmation */}
        <div className="lg:col-span-7">
          {submittedTicket ? (
            <div className="rounded-lg border border-[#22C55E]/40 bg-[#0F172A] p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[#22C55E] font-medium text-sm">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Service Ticket Generated · {submittedTicket.ticketId}</span>
                </div>
                <span className="text-[11px] font-mono text-[#94A3B8]">
                  Saved to Studio Support Queue
                </span>
              </div>

              <div className="rounded-md border border-[#1E293B] bg-[#090D16] p-4 space-y-2.5 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <span className="text-[#64748B]">Platform: </span>
                    <span className="text-[#F8FAFC] font-medium">{submittedTicket.platform}</span>
                  </div>
                  <div>
                    <span className="text-[#64748B]">Category: </span>
                    <span className="text-[#F8FAFC] font-medium">{submittedTicket.topic}</span>
                  </div>
                </div>
                <div>
                  <span className="text-[#64748B]">Reply Email: </span>
                  <span className="text-[#22D3EE] font-mono">{submittedTicket.email}</span>
                </div>
                <div className="pt-2 border-t border-[#1E293B]">
                  <div className="text-[#64748B] mb-1">Details:</div>
                  <p className="text-[#CBD5E1] whitespace-pre-wrap leading-relaxed">
                    {submittedTicket.message}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="text-xs text-[#94A3B8] leading-relaxed">
                  Your ticket is recorded in our studio queue. Need to send a direct email copy or
                  attach screenshots? Launch your preferred webmail or copy the formatted ticket
                  below:
                </p>

                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={buildGmailComposeUrl({
                      subject: ticketSubject,
                      body: ticketBody,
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
                      subject: ticketSubject,
                      body: ticketBody,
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
                      subject: ticketSubject,
                      body: ticketBody,
                    })}
                    className="px-3.5 py-2 text-xs font-medium text-[#CBD5E1] bg-[#090D16] border border-[#1E293B] hover:border-[#334155] rounded-md transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <span>Default Mail App</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyTicketPayload}
                    className="px-3.5 py-2 text-xs font-medium text-[#CBD5E1] bg-[#090D16] border border-[#1E293B] hover:border-[#334155] rounded-md transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    {copiedTicket ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#22C55E]" aria-hidden="true" />
                        <span className="text-[#22C55E]">Copied Ticket</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copy Ticket Details</span>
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
                  onClick={() => {
                    setSubmittedTicket(null);
                    setEmail('');
                    setMessage('');
                    setSubmitError(null);
                  }}
                  className="text-xs font-medium text-[#22D3EE] hover:underline cursor-pointer"
                >
                  Create New Ticket
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="rounded-lg border border-[#1E293B] bg-[#0F172A] p-6 space-y-4"
            >
              <h2 className="font-display text-base font-semibold text-[#F8FAFC]">
                Contact Maintainers
              </h2>

              {submitError && (
                <div className="rounded-md border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-xs text-[#FCA5A5] flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-[#EF4444] mt-0.5" aria-hidden="true" />
                  <span>{submitError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block text-xs font-medium text-[#CBD5E1] space-y-1.5">
                  <span>Platform</span>
                  <select
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value as SupportTicketPlatform)}
                    className="w-full bg-[#090D16] border border-[#1E293B] focus:border-[#6366F1] rounded-md px-3 py-2 text-sm text-[#F8FAFC] focus:outline-none"
                  >
                    <option value="Android (Google Play)">Android (Google Play)</option>
                    <option value="Web">Web</option>
                  </select>
                </label>

                <label className="block text-xs font-medium text-[#CBD5E1] space-y-1.5">
                  <span>Category</span>
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full bg-[#090D16] border border-[#1E293B] focus:border-[#6366F1] rounded-md px-3 py-2 text-sm text-[#F8FAFC] focus:outline-none"
                  >
                    <option value="Bug Report">Bug Report</option>
                    <option value="Privacy & Data Inquiry">Privacy &amp; Data Inquiry</option>
                    <option value="Accessibility Feedback">Accessibility Feedback</option>
                    <option value="Google Play / Web Feedback">Google Play / Web Feedback</option>
                  </select>
                </label>
              </div>

              <label className="block text-xs font-medium text-[#CBD5E1] space-y-1.5">
                <span>Your Email</span>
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
                <span>Application Name &amp; Details</span>
                <textarea
                  rows={4}
                  required
                  maxLength={TICKET_LIMITS.message}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={`e.g. ${siteContent.flagshipName}, browser or Android version, and steps to reproduce…`}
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
                    <span>Generating Ticket...</span>
                  </>
                ) : (
                  <span>Submit Support Ticket</span>
                )}
              </button>
            </form>
          )}
        </div>

        {/* Direct Contact & Dynamic Live FAQs */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-lg border border-[#1E293B] bg-[#0F172A] p-5 space-y-3">
            <h3 className="font-display text-sm font-semibold text-[#F8FAFC]">
              Direct Studio Email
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
                  subject: `${siteContent.flagshipName} Support Inquiry`,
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
                  subject: `${siteContent.flagshipName} Support Inquiry`,
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1.5 text-[11px] font-medium text-[#CBD5E1] bg-[#090D16] border border-[#1E293B] hover:border-[#334155] rounded inline-flex items-center gap-1"
              >
                <span>Outlook</span>
                <ExternalLink className="w-3 h-3 text-[#64748B]" aria-hidden="true" />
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

          {siteContent.faqs.map((faq, idx) => (
            <div
              key={`${faq.question}-${idx}`}
              className="rounded-lg border border-[#1E293B] bg-[#0F172A] p-5 space-y-2"
            >
              <h3 className="font-display text-sm font-semibold text-[#F8FAFC]">
                {faq.question}
              </h3>
              <p className="text-xs text-[#94A3B8] leading-relaxed">{faq.answer}</p>
              {faq.actionRoute && faq.actionLabel && (
                <a
                  href={faq.actionRoute}
                  className="inline-block text-xs font-semibold text-[#22D3EE] hover:underline pt-0.5"
                >
                  {faq.actionLabel} &rarr;
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
