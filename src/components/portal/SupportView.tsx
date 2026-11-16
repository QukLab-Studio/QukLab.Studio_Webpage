import { useState, type FormEvent } from 'react';
import { ArrowLeft, Check, CheckCircle2, Copy, Mail } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { BrandLogo } from './BrandLogo';

export function SupportView() {
  const { siteContent, isAuthorizedOwner, notify } = usePortal();
  const [platform, setPlatform] = useState<'Android (Google Play)' | 'iOS (Apple App Store)'>(
    'Android (Google Play)',
  );
  const [topic, setTopic] = useState('Bug Report');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [ticketId, setTicketId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleCopyDirectUrl = async () => {
    const url = `${window.location.origin}${window.location.pathname}#support`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      notify('success', 'Copied direct Support URL.');
      setTimeout(() => setCopied(false), 1600);
    } catch {
      notify('error', 'Clipboard unavailable.');
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const id = `SUP-${Date.now().toString(36).toUpperCase()}`;
    setTicketId(id);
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
          Dedicated Application Support
        </h1>
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] font-mono tabular-nums">
          <BrandLogo className="h-7 w-auto" />
          <span aria-hidden="true">·</span>
          <span>quklab.studio@gmail.com</span>
          <span aria-hidden="true">·</span>
          <span>{siteContent.operatingHours}</span>
          <span aria-hidden="true">·</span>
          <span>{siteContent.supportSla}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Support Ticket Form */}
        <div className="lg:col-span-7">
          {ticketId ? (
            <div className="rounded-lg border border-[#22C55E]/40 bg-[#0F172A] p-6 space-y-3">
              <div className="flex items-center gap-2 text-[#22C55E] font-medium text-sm">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>Support Ticket Prepared · {ticketId}</span>
              </div>
              <p className="text-sm text-[#CBD5E1] leading-relaxed">
                Send this pre-formatted ticket to{' '}
                <strong className="text-[#F8FAFC]">quklab.studio@gmail.com</strong> so our
                engineering team can follow up directly.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={`mailto:quklab.studio@gmail.com?subject=${encodeURIComponent(
                    `[${ticketId}] ${topic} (${platform})`,
                  )}&body=${encodeURIComponent(
                    `Ticket: ${ticketId}\nPlatform: ${platform}\nTopic: ${topic}\nReply Email: ${email}\n\n${message}`,
                  )}`}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#6366F1] hover:bg-[#4F46E5] rounded-md transition-colors inline-flex items-center gap-1.5"
                >
                  <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Open in Email Client</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setTicketId(null);
                    setMessage('');
                  }}
                  className="px-3 py-2 text-xs font-medium text-[#CBD5E1] hover:text-white cursor-pointer"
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block text-xs font-medium text-[#CBD5E1] space-y-1.5">
                  <span>Platform</span>
                  <select
                    value={platform}
                    onChange={(e) =>
                      setPlatform(
                        e.target.value as 'Android (Google Play)' | 'iOS (Apple App Store)',
                      )
                    }
                    className="w-full bg-[#090D16] border border-[#1E293B] focus:border-[#6366F1] rounded-md px-3 py-2 text-sm text-[#F8FAFC] focus:outline-none"
                  >
                    <option value="Android (Google Play)">Android (Google Play)</option>
                    <option value="iOS (Apple App Store)">iOS (Apple App Store)</option>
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
                    <option value="Subscription & Billing">Subscription &amp; Billing</option>
                    <option value="Privacy & Data Inquiry">Privacy &amp; Data Inquiry</option>
                    <option value="Accessibility Feedback">Accessibility Feedback</option>
                    <option value="App Store / Play Review">App Store / Play Review</option>
                  </select>
                </label>
              </div>

              <label className="block text-xs font-medium text-[#CBD5E1] space-y-1.5">
                <span>Your Email</span>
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
                <span>Application Name &amp; Details</span>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={`e.g. ${siteContent.flagshipName}, OS version, and steps to reproduce…`}
                  className="w-full bg-[#090D16] border border-[#1E293B] focus:border-[#6366F1] rounded-md px-3 py-2 text-sm text-[#F8FAFC] placeholder:text-[#475569] focus:outline-none resize-y"
                />
              </label>

              <button
                type="submit"
                className="px-4 py-2 text-sm font-semibold text-white bg-[#6366F1] hover:bg-[#4F46E5] rounded-md transition-colors cursor-pointer"
              >
                Prepare Support Ticket
              </button>
            </form>
          )}
        </div>

        {/* Direct Contact & Dynamic Live FAQs */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-lg border border-[#1E293B] bg-[#0F172A] p-5 space-y-2">
            <h3 className="font-display text-sm font-semibold text-[#F8FAFC]">
              Direct Studio Email
            </h3>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              {siteContent.operatingHours} · {siteContent.supportSla}
            </p>
            <a
              href="mailto:quklab.studio@gmail.com"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#22D3EE] hover:underline pt-1"
            >
              <Mail className="w-3.5 h-3.5" aria-hidden="true" />
              <span>quklab.studio@gmail.com</span>
            </a>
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
