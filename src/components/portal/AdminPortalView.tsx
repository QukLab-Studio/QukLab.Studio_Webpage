import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  Check,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Inbox,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { FIREBASE_PROJECT_ID, IS_APP_CHECK_CONFIGURED } from '../../lib/firebase';
import { BrandLogo } from './BrandLogo';
import {
  FIELD_LIMITS,
  OWNER_EMAIL,
  buildGmailComposeUrl,
  buildOutlookComposeUrl,
  generateStaticComplianceHtml,
  type FaqItem,
  type OwnerConsoleConfig,
  type SiteContent,
  type StaticDocKey,
} from '../../lib/siteContent';

type AdminTab = 'console' | 'editor' | 'tickets';

const STATIC_DOC_OPTIONS: Array<{ key: StaticDocKey; label: string; filename: string }> = [
  { key: 'privacy', label: 'Privacy Policy', filename: 'privacy-policy.html' },
  { key: 'data-deletion', label: 'Data Deletion', filename: 'data-deletion.html' },
  { key: 'terms', label: 'Terms of Service', filename: 'terms.html' },
  { key: 'support', label: 'App Support', filename: 'support.html' },
];

const ROUTE_LIST = [
  {
    label: 'Static Privacy Policy URL',
    path: '/privacy-policy.html',
    storeTarget: 'Play Console · App content · Privacy policy & GeoVigil link',
  },
  {
    label: 'Static Terms of Service URL',
    path: '/terms.html',
    storeTarget: 'GeoVigil Terms & Public Portal Legal Document',
  },
  {
    label: 'Static Data Deletion URL',
    path: '/data-deletion.html',
    storeTarget: 'Play Console · Data safety · Delete data URL',
  },
  {
    label: 'Interactive Data Deletion & Export Form',
    path: '/#data-deletion',
    storeTarget: 'Interactive self-service Firestore deletion/export queue',
  },
  {
    label: 'Interactive Support Ticket Desk',
    path: '/#support',
    storeTarget: 'Play Console · Store listing · Support URL (Web & Android)',
  },
];

export function AdminPortalView() {
  const {
    user,
    isAuthReady,
    isAuthorizedOwner,
    siteContent,
    ownerConfig,
    supportTickets,
    dataRequests,
    isSavingContent,
    isSavingOwnerConfig,
    authError,
    authErrorCode,
    signInWithGoogle,
    signOutUser,
    publishSiteContent,
    resetSiteContent,
    saveOwnerConfig,
    updateSupportTicketStatus,
    deleteSupportTicket,
    updateDataRequestStatus,
    deleteDataRequest,
    notify,
  } = usePortal();

  const [activeTab, setActiveTab] = useState<AdminTab>('console');
  const [draftOwnerConfig, setDraftOwnerConfig] = useState<OwnerConsoleConfig>(ownerConfig);
  const [draftContent, setDraftContent] = useState<SiteContent>(siteContent);
  const [copiedRoute, setCopiedRoute] = useState<string | null>(null);
  const [copiedDomain, setCopiedDomain] = useState(false);
  const [selectedDocKey, setSelectedDocKey] = useState<StaticDocKey>('privacy');
  const [copiedHtml, setCopiedHtml] = useState(false);
  const [confirmingReset, setConfirmingReset] = useState(false);

  useEffect(() => {
    setDraftOwnerConfig(ownerConfig);
  }, [ownerConfig]);

  useEffect(() => {
    setDraftContent(siteContent);
  }, [siteContent]);

  const staticDoc = useMemo(
    () => generateStaticComplianceHtml(selectedDocKey, draftContent),
    [selectedDocKey, draftContent],
  );

  const originUrl = typeof window !== 'undefined' ? window.location.origin : '';

  const copyText = async (text: string, key: string, toastText: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedRoute(key);
      notify('success', toastText);
      setTimeout(() => setCopiedRoute((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      notify('error', 'Clipboard access is unavailable.');
    }
  };

  const handleCopyAllUrls = async () => {
    const bundle = ROUTE_LIST.map((r) => `${r.label}: ${originUrl}${r.path}`).join('\n');
    await copyText(bundle, 'all', 'Copied all Console compliance URLs.');
  };

  const handleCopyStaticHtml = async () => {
    try {
      await navigator.clipboard.writeText(staticDoc.html);
      setCopiedHtml(true);
      notify('success', `Copied ${staticDoc.filename} HTML to clipboard.`);
      setTimeout(() => setCopiedHtml(false), 1800);
    } catch {
      notify('error', 'Clipboard access is unavailable.');
    }
  };

  const handleDownloadStaticHtml = () => {
    const blob = new Blob([staticDoc.html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = staticDoc.filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    notify('success', `Downloaded ${staticDoc.filename}.`);
  };

  const handleSaveOwnerChecklist = async (e: FormEvent) => {
    e.preventDefault();
    await saveOwnerConfig(draftOwnerConfig);
  };

  const handlePublishContent = async (e: FormEvent) => {
    e.preventDefault();
    await publishSiteContent(draftContent);
  };

  const handleConfirmReset = async () => {
    setConfirmingReset(false);
    await resetSiteContent();
  };

  const updateFaq = (index: number, patch: Partial<FaqItem>) => {
    setDraftContent((prev) => ({
      ...prev,
      faqs: prev.faqs.map((item, idx) => (idx === index ? { ...item, ...patch } : item)),
    }));
  };

  const addFaq = () => {
    if (draftContent.faqs.length >= FIELD_LIMITS.maxFaqs) {
      notify('error', `Maximum of ${FIELD_LIMITS.maxFaqs} FAQs allowed.`);
      return;
    }
    setDraftContent((prev) => ({
      ...prev,
      faqs: [
        ...prev.faqs,
        {
          question: 'New support question',
          answer: 'Provide clear guidance for GeoVigil Web and Android users.',
          actionRoute: '#support',
          actionLabel: 'Contact Support',
        },
      ],
    }));
  };

  const removeFaq = (index: number) => {
    setDraftContent((prev) => ({
      ...prev,
      faqs: prev.faqs.filter((_, idx) => idx !== index),
    }));
  };

  // 1. Auth Loading State
  if (!isAuthReady) {
    return (
      <div className="max-w-lg mx-auto py-16">
        <div className="rounded-xl border border-[#1E293B] bg-[#0F172A] p-8 flex items-center gap-3 text-sm text-[#94A3B8]">
          <Loader2 className="w-5 h-5 animate-spin text-[#22D3EE] shrink-0" aria-hidden="true" />
          <span>Verifying owner authentication session...</span>
        </div>
      </div>
    );
  }

  // 2. Unauthenticated Sign-In Gate
  if (!user) {
    const activeHostname =
      typeof window !== 'undefined' && window.location.hostname
        ? window.location.hostname
        : 'quklabstudio.netlify.app';
    const isUnauthorizedDomain =
      authErrorCode === 'auth/unauthorized-domain' ||
      Boolean(authError && authError.includes('unauthorized-domain'));
    const firebaseAuthSettingsUrl = `https://console.firebase.google.com/project/${FIREBASE_PROJECT_ID}/authentication/settings`;

    const handleCopyDomain = async () => {
      try {
        await navigator.clipboard.writeText(activeHostname);
        setCopiedDomain(true);
        notify('success', `Copied ${activeHostname} to clipboard.`);
        setTimeout(() => setCopiedDomain(false), 1800);
      } catch {
        notify('error', 'Clipboard access is unavailable.');
      }
    };

    return (
      <div className="max-w-lg mx-auto py-12">
        <div className="rounded-xl border border-[#1E293B] bg-[#0F172A] p-8 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#22D3EE]">
              <Lock className="w-4 h-4" aria-hidden="true" />
              <span>Owner-Authorized Portal</span>
            </div>
            <h1 className="flex flex-wrap items-center gap-2.5 font-display text-2xl font-bold text-[#F8FAFC]">
              <BrandLogo className="h-11 w-auto" />
              <span>Owner Sign-In</span>
            </h1>
            <p className="text-sm text-[#94A3B8] leading-relaxed">
              Store Console submission URLs, static HTML compliance documents, and live content
              management are restricted exclusively to the verified studio account ({OWNER_EMAIL}).
            </p>
          </div>

          {authError && (
            <div className="rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 p-4 space-y-3 text-xs text-[#FCA5A5]">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#EF4444]" aria-hidden="true" />
                <div className="space-y-1">
                  <div className="font-semibold text-[#F8FAFC]">
                    {isUnauthorizedDomain
                      ? 'Domain Not Authorized for Firebase Sign-In'
                      : 'Google Sign-In Error'}
                  </div>
                  <p className="leading-relaxed">{authError}</p>
                </div>
              </div>

              {isUnauthorizedDomain && (
                <div className="border-t border-[#EF4444]/25 pt-3 space-y-3 text-[#CBD5E1]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5 min-w-0">
                      <div className="text-[11px] text-[#94A3B8]">Detected Hostname</div>
                      <div className="font-mono text-xs text-[#22D3EE] truncate">
                        {activeHostname}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyDomain}
                      className="px-3 py-1.5 text-xs font-medium text-[#F8FAFC] bg-[#090D16] border border-[#1E293B] hover:border-[#334155] rounded-md cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      {copiedDomain ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#22C55E]" aria-hidden="true" />
                          <span className="text-[#22C55E]">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Copy Domain</span>
                        </>
                      )}
                    </button>
                  </div>

                  <ol className="list-decimal list-inside space-y-1 text-xs text-[#94A3B8] leading-relaxed">
                    <li>
                      Open Firebase Console → <span className="text-[#F8FAFC]">Authentication</span>{' '}
                      → <span className="text-[#F8FAFC]">Settings</span> →{' '}
                      <span className="text-[#F8FAFC]">Authorized domains</span>.
                    </li>
                    <li>
                      Select <span className="text-[#F8FAFC]">Add domain</span> and add{' '}
                      <span className="font-mono text-[#22D3EE]">{activeHostname}</span>.
                    </li>
                    <li>Save in Firebase Console, then click Sign in with Google below.</li>
                  </ol>

                  <a
                    href={firebaseAuthSettingsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#F8FAFC] bg-[#090D16] border border-[#1E293B] hover:border-[#22D3EE] rounded-md whitespace-nowrap shrink-0 transition-colors"
                  >
                    <span>Open Firebase Auth Settings</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#22D3EE]" aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={signInWithGoogle}
            className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#6366F1] hover:bg-[#4F46E5] rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Sign in with Google</span>
          </button>

          <div className="pt-4 border-t border-[#1E293B] flex items-center justify-between text-xs text-[#64748B]">
            <span>Firebase Auth · Email Verification Enforced</span>
            <a href="#home" className="text-[#94A3B8] hover:text-[#F8FAFC]">
              Return Home
            </a>
          </div>
        </div>
      </div>
    );
  }

  // 3. Unauthorized Email Signed-In State
  if (!isAuthorizedOwner) {
    return (
      <div className="max-w-lg mx-auto py-12">
        <div className="rounded-xl border border-[#EF4444]/40 bg-[#0F172A] p-8 space-y-5">
          <div className="flex items-center gap-2.5 text-[#EF4444]">
            <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden="true" />
            <h1 className="font-display text-xl font-bold text-[#F8FAFC]">
              Access Restricted to {OWNER_EMAIL}
            </h1>
          </div>

          <p className="text-sm text-[#94A3B8] leading-relaxed">
            You are currently signed in as{' '}
            <span className="font-mono text-[#F8FAFC]">{user.email ?? 'an unverified account'}</span>
            {!user.emailVerified ? ' (email unverified)' : ''}. Only the verified studio owner
            account can view Store Console exports, download static HTML files, or publish live
            portal updates.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={signOutUser}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#EF4444] hover:bg-[#DC2626] rounded-md cursor-pointer inline-flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
            <a
              href="#home"
              className="px-4 py-2 text-xs font-medium text-[#CBD5E1] bg-[#090D16] border border-[#1E293B] hover:border-[#334155] rounded-md"
            >
              Return to Public Portal
            </a>
          </div>
        </div>
      </div>
    );
  }

  // 4. Verified Owner Dashboard
  return (
    <div className="space-y-8">
      {/* Owner Header Bar */}
      <section className="rounded-xl border border-[#1E293B] bg-[#0F172A] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#22D3EE]">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Verified Owner Session · {user.email}</span>
          </div>
          <h1 className="flex flex-wrap items-center gap-2.5 font-display text-2xl font-bold text-[#F8FAFC]">
            <BrandLogo className="h-12 w-auto" />
            <span>Owner Console</span>
          </h1>
          <p className="text-xs text-[#94A3B8]">
            Manage Store Console URLs, owner-only static HTML compliance files, and live portal copy.
          </p>
        </div>

        <button
          type="button"
          onClick={signOutUser}
          className="px-4 py-2 text-xs font-medium text-[#F8FAFC] bg-[#090D16] border border-[#1E293B] hover:border-[#334155] rounded-md cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 self-start sm:self-center"
        >
          <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </section>

      {/* Segmented Tab Switcher */}
      <div
        role="tablist"
        aria-label="Owner console sections"
        className="inline-flex flex-wrap rounded-lg border border-[#1E293B] bg-[#0F172A] p-1 gap-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'console'}
          onClick={() => setActiveTab('console')}
          className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'console'
              ? 'bg-[#6366F1] text-white'
              : 'text-[#94A3B8] hover:text-[#F8FAFC]'
          }`}
        >
          Store Console URLs &amp; Static HTML
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'editor'}
          onClick={() => setActiveTab('editor')}
          className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'editor'
              ? 'bg-[#6366F1] text-white'
              : 'text-[#94A3B8] hover:text-[#F8FAFC]'
          }`}
        >
          Live Content Editor
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'tickets'}
          onClick={() => setActiveTab('tickets')}
          className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
            activeTab === 'tickets'
              ? 'bg-[#6366F1] text-white'
              : 'text-[#94A3B8] hover:text-[#F8FAFC]'
          }`}
        >
          <Inbox className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Support &amp; Data Requests</span>
          <span className="font-mono tabular-nums text-[11px] opacity-85">
            (
            {supportTickets.filter((t) => t.status !== 'resolved').length +
              dataRequests.filter((r) => r.status !== 'completed').length}
            )
          </span>
        </button>
      </div>

      {/* TAB 1: Store Console URLs, Checklist & Owner-Only Static HTML */}
      {activeTab === 'console' && (
        <div className="space-y-8">
          {/* Hash Route URL Map */}
          <section className="rounded-xl border border-[#1E293B] bg-[#0F172A] p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
                  Store Console Submission URLs
                </h2>
                <p className="text-xs text-[#94A3B8]">
                  Live hash-routed endpoints hidden from public navigation tables.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyAllUrls}
                className="px-3.5 py-2 text-xs font-semibold text-white bg-[#6366F1] hover:bg-[#4F46E5] rounded-md cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap self-start"
              >
                {copiedRoute === 'all' ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copied All</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy All URLs</span>
                  </>
                )}
              </button>
            </div>

            <div className="divide-y divide-[#1E293B] border border-[#1E293B] rounded-lg bg-[#090D16]">
              {ROUTE_LIST.map((item) => {
                const fullUrl = `${originUrl}${item.path}`;
                const copied = copiedRoute === item.path;
                return (
                  <div
                    key={item.path}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="text-xs font-semibold text-[#F8FAFC]">{item.label}</div>
                      <div className="text-[11px] text-[#64748B]">{item.storeTarget}</div>
                      <div className="text-xs font-mono text-[#22D3EE] truncate">{fullUrl}</div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <a
                        href={item.path}
                        className="px-3 py-1.5 text-xs font-medium text-[#CBD5E1] bg-[#0F172A] border border-[#1E293B] hover:border-[#334155] rounded-md inline-flex items-center gap-1"
                      >
                        <span>Open</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                      <button
                        type="button"
                        onClick={() => copyText(fullUrl, item.path, `Copied ${item.label}.`)}
                        className="px-3 py-1.5 text-xs font-medium text-[#F8FAFC] bg-[#0F172A] border border-[#1E293B] hover:border-[#334155] rounded-md cursor-pointer inline-flex items-center gap-1.5"
                      >
                        {copied ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#22C55E]" aria-hidden="true" />
                            <span className="text-[#22C55E]">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Owner-Only Static HTML Documents */}
          <section className="rounded-xl border border-[#1E293B] bg-[#0F172A] p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-[#22D3EE]" aria-hidden="true" />
                  <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
                    Static HTML Compliance Exports
                  </h2>
                </div>
                <p className="text-xs text-[#94A3B8]">
                  Public standalone pages are served at /privacy-policy.html, /terms.html,
                  /data-deletion.html, and /support.html. Inspect, copy, or download synchronized
                  HTML exports below.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyStaticHtml}
                  className="px-3.5 py-2 text-xs font-medium text-[#F8FAFC] bg-[#090D16] border border-[#1E293B] hover:border-[#334155] rounded-md cursor-pointer inline-flex items-center gap-1.5"
                >
                  {copiedHtml ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#22C55E]" aria-hidden="true" />
                      <span className="text-[#22C55E]">Copied HTML</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy HTML</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadStaticHtml}
                  className="px-3.5 py-2 text-xs font-semibold text-white bg-[#6366F1] hover:bg-[#4F46E5] rounded-md cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Download {staticDoc.filename}</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {STATIC_DOC_OPTIONS.map((opt) => {
                const active = selectedDocKey === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setSelectedDocKey(opt.key)}
                    className={`px-3.5 py-2 text-xs font-medium rounded-md border cursor-pointer inline-flex items-center gap-1.5 transition-colors ${
                      active
                        ? 'border-[#22D3EE] bg-[#090D16] text-[#22D3EE]'
                        : 'border-[#1E293B] bg-[#090D16] text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{opt.filename}</span>
                  </button>
                );
              })}
            </div>

            <div className="rounded-lg border border-[#1E293B] bg-[#090D16] overflow-hidden">
              <div className="px-4 py-2.5 border-b border-[#1E293B] flex items-center justify-between text-xs text-[#64748B] font-mono">
                <span>
                  {staticDoc.filename} · {staticDoc.title}
                </span>
                <span className="tabular-nums">{staticDoc.html.length} chars</span>
              </div>
              <pre className="p-4 text-xs font-mono text-[#CBD5E1] overflow-x-auto max-h-80 leading-relaxed">
                <code>{staticDoc.html}</code>
              </pre>
            </div>
          </section>

          {/* Store Console Checklist & Package IDs */}
          <form
            onSubmit={handleSaveOwnerChecklist}
            className="rounded-xl border border-[#1E293B] bg-[#0F172A] p-6 space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
                  Store Submission Checklist &amp; Bundle IDs
                </h2>
                <p className="text-xs text-[#94A3B8]">
                  Stored privately in Firestore (`ownerConsole/config`), readable only by{' '}
                  {OWNER_EMAIL}.
                </p>
              </div>
              <button
                type="submit"
                disabled={isSavingOwnerConfig}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#6366F1] hover:bg-[#4F46E5] disabled:opacity-60 rounded-md cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap self-start"
              >
                {isSavingOwnerConfig ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Save Checklist</span>
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="android-package-id"
                  className="block text-xs font-medium text-[#CBD5E1]"
                >
                  Android Package ID
                </label>
                <input
                  id="android-package-id"
                  type="text"
                  maxLength={FIELD_LIMITS.androidPackageId}
                  value={draftOwnerConfig.androidPackageId}
                  onChange={(e) =>
                    setDraftOwnerConfig((prev) => ({ ...prev, androidPackageId: e.target.value }))
                  }
                  className="w-full rounded-md border border-[#1E293B] bg-[#090D16] px-3 py-2 text-sm font-mono text-[#F8FAFC] focus:border-[#6366F1] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <div className="block text-xs font-medium text-[#CBD5E1]">
                  Firebase App Check (Public Forms)
                </div>
                <div className="w-full rounded-md border border-[#1E293B] bg-[#090D16] px-3 py-2 text-xs font-mono text-[#94A3B8]">
                  {IS_APP_CHECK_CONFIGURED
                    ? 'Active (reCAPTCHA v3 key configured)'
                    : 'Standby (set VITE_RECAPTCHA_SITE_KEY or recaptchaSiteKey)'}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex items-center gap-2.5 rounded-lg border border-[#1E293B] bg-[#090D16] p-3.5 text-xs text-[#CBD5E1] cursor-pointer">
                <input
                  type="checkbox"
                  checked={draftOwnerConfig.playPrivacyChecked}
                  onChange={(e) =>
                    setDraftOwnerConfig((prev) => ({
                      ...prev,
                      playPrivacyChecked: e.target.checked,
                    }))
                  }
                  className="accent-[#6366F1] rounded"
                />
                <span>Play Privacy Policy Submitted</span>
              </label>

              <label className="flex items-center gap-2.5 rounded-lg border border-[#1E293B] bg-[#090D16] p-3.5 text-xs text-[#CBD5E1] cursor-pointer">
                <input
                  type="checkbox"
                  checked={draftOwnerConfig.playDeletionChecked}
                  onChange={(e) =>
                    setDraftOwnerConfig((prev) => ({
                      ...prev,
                      playDeletionChecked: e.target.checked,
                    }))
                  }
                  className="accent-[#6366F1] rounded"
                />
                <span>Play Data Deletion Submitted</span>
              </label>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="owner-notes" className="block text-xs font-medium text-[#CBD5E1]">
                Private Release &amp; Review Notes
              </label>
              <textarea
                id="owner-notes"
                rows={3}
                maxLength={FIELD_LIMITS.notes}
                value={draftOwnerConfig.notes}
                onChange={(e) =>
                  setDraftOwnerConfig((prev) => ({ ...prev, notes: e.target.value }))
                }
                placeholder="Track store reviewer credentials, release dates, or compliance notes..."
                className="w-full rounded-md border border-[#1E293B] bg-[#090D16] px-3 py-2 text-sm text-[#F8FAFC] placeholder-[#64748B] focus:border-[#6366F1] focus:outline-none"
              />
            </div>
          </form>
        </div>
      )}

      {/* TAB 2: Live Content Editor */}
      {activeTab === 'editor' && (
        <form onSubmit={handlePublishContent} className="space-y-6">
          {/* Action Toolbar */}
          <div className="rounded-xl border border-[#1E293B] bg-[#0F172A] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
                Live Portal Content Management
              </h2>
              <p className="text-xs text-[#94A3B8]">
                Changes published here update the live public portal and static HTML generators
                immediately.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {confirmingReset ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isSavingContent}
                    onClick={handleConfirmReset}
                    className="px-3 py-2 text-xs font-semibold text-white bg-[#EF4444] hover:bg-[#DC2626] rounded-md cursor-pointer"
                  >
                    Confirm Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingReset(false)}
                    className="px-3 py-2 text-xs font-medium text-[#CBD5E1] bg-[#090D16] border border-[#1E293B] rounded-md cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={isSavingContent}
                  onClick={() => setConfirmingReset(true)}
                  className="px-3.5 py-2 text-xs font-medium text-[#CBD5E1] bg-[#090D16] border border-[#1E293B] hover:border-[#334155] rounded-md cursor-pointer inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset to Defaults</span>
                </button>
              )}

              <button
                type="submit"
                disabled={isSavingContent}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#6366F1] hover:bg-[#4F46E5] disabled:opacity-60 rounded-md cursor-pointer inline-flex items-center gap-1.5"
              >
                {isSavingContent ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    <span>Publishing...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Publish Changes</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Hero Copy Section */}
          <section className="rounded-xl border border-[#1E293B] bg-[#0F172A] p-6 space-y-4">
            <h3 className="font-display text-base font-semibold text-[#F8FAFC]">Hero Copy</h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="hero-prefix" className="font-medium text-[#CBD5E1]">
                    Hero Headline Prefix
                  </label>
                  <span className="font-mono text-[#64748B] tabular-nums">
                    {draftContent.heroPrefix.length}/{FIELD_LIMITS.heroPrefix}
                  </span>
                </div>
                <input
                  id="hero-prefix"
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.heroPrefix}
                  value={draftContent.heroPrefix}
                  onChange={(e) =>
                    setDraftContent((prev) => ({ ...prev, heroPrefix: e.target.value }))
                  }
                  className="w-full rounded-md border border-[#1E293B] bg-[#090D16] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#6366F1] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="hero-highlight" className="font-medium text-[#CBD5E1]">
                    Hero Highlight Phrase
                  </label>
                  <span className="font-mono text-[#64748B] tabular-nums">
                    {draftContent.heroHighlight.length}/{FIELD_LIMITS.heroHighlight}
                  </span>
                </div>
                <input
                  id="hero-highlight"
                  type="text"
                  maxLength={FIELD_LIMITS.heroHighlight}
                  value={draftContent.heroHighlight}
                  onChange={(e) =>
                    setDraftContent((prev) => ({ ...prev, heroHighlight: e.target.value }))
                  }
                  className="w-full rounded-md border border-[#1E293B] bg-[#090D16] px-3 py-2 text-sm text-[#EF4444] font-semibold focus:border-[#6366F1] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="hero-description" className="font-medium text-[#CBD5E1]">
                  Hero Studio Description
                </label>
                <span className="font-mono text-[#64748B] tabular-nums">
                  {draftContent.heroDescription.length}/{FIELD_LIMITS.heroDescription}
                </span>
              </div>
              <textarea
                id="hero-description"
                rows={3}
                required
                maxLength={FIELD_LIMITS.heroDescription}
                value={draftContent.heroDescription}
                onChange={(e) =>
                  setDraftContent((prev) => ({ ...prev, heroDescription: e.target.value }))
                }
                className="w-full rounded-md border border-[#1E293B] bg-[#090D16] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#6366F1] focus:outline-none"
              />
            </div>
          </section>

          {/* Flagship Product & Governance Metadata */}
          <section className="rounded-xl border border-[#1E293B] bg-[#0F172A] p-6 space-y-4">
            <h3 className="font-display text-base font-semibold text-[#F8FAFC]">
              Flagship App &amp; Governance Dates
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="flagship-name" className="block text-xs font-medium text-[#CBD5E1]">
                  Flagship App Name
                </label>
                <input
                  id="flagship-name"
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.flagshipName}
                  value={draftContent.flagshipName}
                  onChange={(e) =>
                    setDraftContent((prev) => ({ ...prev, flagshipName: e.target.value }))
                  }
                  className="w-full rounded-md border border-[#1E293B] bg-[#090D16] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#6366F1] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="flagship-platforms"
                  className="block text-xs font-medium text-[#CBD5E1]"
                >
                  Supported Platforms
                </label>
                <input
                  id="flagship-platforms"
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.flagshipPlatforms}
                  value={draftContent.flagshipPlatforms}
                  onChange={(e) =>
                    setDraftContent((prev) => ({ ...prev, flagshipPlatforms: e.target.value }))
                  }
                  className="w-full rounded-md border border-[#1E293B] bg-[#090D16] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#6366F1] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="flagship-summary"
                className="block text-xs font-medium text-[#CBD5E1]"
              >
                Flagship Summary
              </label>
              <textarea
                id="flagship-summary"
                rows={2}
                required
                maxLength={FIELD_LIMITS.flagshipSummary}
                value={draftContent.flagshipSummary}
                onChange={(e) =>
                  setDraftContent((prev) => ({ ...prev, flagshipSummary: e.target.value }))
                }
                className="w-full rounded-md border border-[#1E293B] bg-[#090D16] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#6366F1] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="effective-date" className="block text-xs font-medium text-[#CBD5E1]">
                  Policy Effective Date
                </label>
                <input
                  id="effective-date"
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.effectiveDate}
                  value={draftContent.effectiveDate}
                  onChange={(e) =>
                    setDraftContent((prev) => ({ ...prev, effectiveDate: e.target.value }))
                  }
                  className="w-full rounded-md border border-[#1E293B] bg-[#090D16] px-3 py-2 text-sm font-mono text-[#F8FAFC] focus:border-[#6366F1] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="operating-hours"
                  className="block text-xs font-medium text-[#CBD5E1]"
                >
                  Support Operating Hours
                </label>
                <input
                  id="operating-hours"
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.operatingHours}
                  value={draftContent.operatingHours}
                  onChange={(e) =>
                    setDraftContent((prev) => ({ ...prev, operatingHours: e.target.value }))
                  }
                  className="w-full rounded-md border border-[#1E293B] bg-[#090D16] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#6366F1] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="support-sla" className="block text-xs font-medium text-[#CBD5E1]">
                  Support Response SLA
                </label>
                <input
                  id="support-sla"
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.supportSla}
                  value={draftContent.supportSla}
                  onChange={(e) =>
                    setDraftContent((prev) => ({ ...prev, supportSla: e.target.value }))
                  }
                  className="w-full rounded-md border border-[#1E293B] bg-[#090D16] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#6366F1] focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* Dynamic Support FAQs */}
          <section className="rounded-xl border border-[#1E293B] bg-[#0F172A] p-6 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-base font-semibold text-[#F8FAFC]">
                  Support Knowledge Base FAQs
                </h3>
                <p className="text-xs text-[#94A3B8] font-mono tabular-nums">
                  {draftContent.faqs.length} / {FIELD_LIMITS.maxFaqs} items
                </p>
              </div>
              <button
                type="button"
                onClick={addFaq}
                className="px-3.5 py-2 text-xs font-medium text-[#F8FAFC] bg-[#090D16] border border-[#1E293B] hover:border-[#334155] rounded-md cursor-pointer inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add FAQ</span>
              </button>
            </div>

            <div className="space-y-4">
              {draftContent.faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-[#1E293B] bg-[#090D16] p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono text-[#22D3EE]">FAQ #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => removeFaq(idx)}
                      aria-label={`Remove FAQ ${idx + 1}`}
                      className="text-xs text-[#94A3B8] hover:text-[#EF4444] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs text-[#94A3B8]">Question</label>
                    <input
                      type="text"
                      required
                      maxLength={FIELD_LIMITS.faqQuestion}
                      value={faq.question}
                      onChange={(e) => updateFaq(idx, { question: e.target.value })}
                      className="w-full rounded-md border border-[#1E293B] bg-[#0F172A] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#6366F1] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs text-[#94A3B8]">Answer</label>
                    <textarea
                      rows={2}
                      required
                      maxLength={FIELD_LIMITS.faqAnswer}
                      value={faq.answer}
                      onChange={(e) => updateFaq(idx, { answer: e.target.value })}
                      className="w-full rounded-md border border-[#1E293B] bg-[#0F172A] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#6366F1] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="block text-xs text-[#94A3B8]">
                        Action Route (optional, e.g. #data-deletion)
                      </label>
                      <input
                        type="text"
                        maxLength={120}
                        value={faq.actionRoute ?? ''}
                        onChange={(e) => updateFaq(idx, { actionRoute: e.target.value })}
                        placeholder="#privacy-policy"
                        className="w-full rounded-md border border-[#1E293B] bg-[#0F172A] px-3 py-1.5 text-xs font-mono text-[#F8FAFC] focus:border-[#6366F1] focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-xs text-[#94A3B8]">
                        Action Label (optional)
                      </label>
                      <input
                        type="text"
                        maxLength={80}
                        value={faq.actionLabel ?? ''}
                        onChange={(e) => updateFaq(idx, { actionLabel: e.target.value })}
                        placeholder="Read Privacy Policy"
                        className="w-full rounded-md border border-[#1E293B] bg-[#0F172A] px-3 py-1.5 text-xs text-[#F8FAFC] focus:border-[#6366F1] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </form>
      )}

      {/* TAB 3: Support & Data Governance Inbox */}
      {activeTab === 'tickets' && (
        <div className="space-y-8">
          <div className="rounded-xl border border-[#1E293B] bg-[#0F172A] px-5 py-4 text-xs text-[#94A3B8] flex flex-wrap items-center justify-between gap-2">
            <span>
              Public <strong className="text-[#F8FAFC]">#contact</strong> inquiries operate with zero
              database storage and dispatch directly by email to{' '}
              <span className="font-mono text-[#22D3EE]">{OWNER_EMAIL}</span>.
            </span>
            <a href="#contact" className="text-[#22D3EE] font-medium hover:underline">
              View Contact Us Page &rarr;
            </a>
          </div>

          {/* Support Tickets */}
          <section className="rounded-xl border border-[#1E293B] bg-[#0F172A] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
                  Application Support Tickets
                </h2>
                <p className="text-xs text-[#94A3B8]">
                  Submitted from the public #support form and stored securely in Firestore.
                </p>
              </div>
              <span className="text-xs font-mono text-[#22D3EE] tabular-nums">
                {supportTickets.length} total
              </span>
            </div>

            {supportTickets.length === 0 ? (
              <div className="rounded-lg border border-[#1E293B] bg-[#090D16] p-6 text-xs text-[#64748B]">
                No support tickets have been submitted yet.
              </div>
            ) : (
              <div className="space-y-3">
                {supportTickets.map((ticket) => (
                  <div
                    key={ticket.ticketId}
                    className="rounded-lg border border-[#1E293B] bg-[#090D16] p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-mono font-semibold text-[#22D3EE]">
                          {ticket.ticketId}
                        </span>
                        <span className="text-[#64748B]">·</span>
                        <span className="text-[#F8FAFC] font-medium">{ticket.topic}</span>
                        <span className="text-[#64748B]">·</span>
                        <span className="text-[#94A3B8]">{ticket.platform}</span>
                      </div>
                      <span
                        className={`text-[11px] font-mono uppercase ${
                          ticket.status === 'resolved'
                            ? 'text-[#22C55E]'
                            : ticket.status === 'in_progress'
                              ? 'text-[#F59E0B]'
                              : 'text-[#22D3EE]'
                        }`}
                      >
                        {ticket.status.replace('_', ' ')}
                      </span>
                    </div>

                    <p className="text-xs text-[#CBD5E1] whitespace-pre-wrap leading-relaxed">
                      {ticket.message}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#1E293B] text-xs">
                      <span className="font-mono text-[#94A3B8]">
                        From: {ticket.email}
                        {ticket.createdAtMs
                          ? ` · ${new Date(ticket.createdAtMs).toLocaleString()}`
                          : ''}
                      </span>

                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={buildGmailComposeUrl({
                            to: ticket.email,
                            subject: `Re: [${ticket.ticketId}] ${ticket.topic}`,
                            body: `Hi,\n\nRegarding your support ticket ${ticket.ticketId}:\n\n`,
                          })}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 text-[11px] font-medium text-[#CBD5E1] bg-[#0F172A] border border-[#1E293B] hover:border-[#334155] rounded inline-flex items-center gap-1"
                        >
                          <Mail className="w-3 h-3" aria-hidden="true" />
                          <span>Reply (Gmail)</span>
                        </a>
                        <a
                          href={buildOutlookComposeUrl({
                            to: ticket.email,
                            subject: `Re: [${ticket.ticketId}] ${ticket.topic}`,
                            body: `Hi,\n\nRegarding your support ticket ${ticket.ticketId}:\n\n`,
                          })}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 text-[11px] font-medium text-[#CBD5E1] bg-[#0F172A] border border-[#1E293B] hover:border-[#334155] rounded inline-flex items-center gap-1"
                        >
                          <span>Reply (Outlook)</span>
                        </a>
                        {ticket.status !== 'in_progress' && (
                          <button
                            type="button"
                            onClick={() =>
                              updateSupportTicketStatus(ticket.ticketId, 'in_progress')
                            }
                            className="px-2.5 py-1 text-[11px] font-medium text-[#F59E0B] bg-[#0F172A] border border-[#1E293B] hover:border-[#334155] rounded cursor-pointer"
                          >
                            Mark In Progress
                          </button>
                        )}
                        {ticket.status !== 'resolved' ? (
                          <button
                            type="button"
                            onClick={() => updateSupportTicketStatus(ticket.ticketId, 'resolved')}
                            className="px-2.5 py-1 text-[11px] font-medium text-[#22C55E] bg-[#0F172A] border border-[#1E293B] hover:border-[#334155] rounded cursor-pointer"
                          >
                            Resolve
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => updateSupportTicketStatus(ticket.ticketId, 'open')}
                            className="px-2.5 py-1 text-[11px] font-medium text-[#CBD5E1] bg-[#0F172A] border border-[#1E293B] hover:border-[#334155] rounded cursor-pointer"
                          >
                            Reopen
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => deleteSupportTicket(ticket.ticketId)}
                          aria-label={`Delete ticket ${ticket.ticketId}`}
                          className="p-1 text-[#64748B] hover:text-[#EF4444] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Data Governance Requests */}
          <section className="rounded-xl border border-[#1E293B] bg-[#0F172A] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
                  Data Deletion &amp; Export Requests
                </h2>
                <p className="text-xs text-[#94A3B8]">
                  Submitted from #data-deletion. Retain records up to 180 days after resolution;
                  complete verified deletion within 7 business days.
                </p>
              </div>
              <span className="text-xs font-mono text-[#22D3EE] tabular-nums">
                {dataRequests.length} total
              </span>
            </div>

            <div className="rounded-lg border border-[#F59E0B]/40 bg-[#F59E0B]/10 p-3.5 text-xs text-[#FDE68A] flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 text-[#F59E0B] mt-0.5" aria-hidden="true" />
              <div className="space-y-0.5 leading-relaxed">
                <div className="font-semibold text-[#FEF3C7]">
                  Verify Email Ownership Before Actioning Any Deletion or Export
                </div>
                <p>
                  Anyone can submit an email address through a public form. Always verify that the
                  requester controls that email address (e.g., send a confirmation reply and await
                  response from that inbox) before exporting or deleting data.
                </p>
              </div>
            </div>

            {dataRequests.length === 0 ? (
              <div className="rounded-lg border border-[#1E293B] bg-[#090D16] p-6 text-xs text-[#64748B]">
                No data deletion or export requests have been submitted yet.
              </div>
            ) : (
              <div className="space-y-3">
                {dataRequests.map((req) => (
                  <div
                    key={req.requestId}
                    className="rounded-lg border border-[#1E293B] bg-[#090D16] p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-mono font-semibold text-[#22D3EE]">
                          {req.requestId}
                        </span>
                        <span className="text-[#64748B]">·</span>
                        <span className="text-[#F8FAFC] font-medium">
                          {req.requestType === 'delete'
                            ? 'Permanent Data Deletion'
                            : 'Data Portability Export'}
                        </span>
                        <span className="text-[#64748B]">·</span>
                        <span className="text-[#94A3B8]">{req.appName}</span>
                      </div>
                      <span
                        className={`text-[11px] font-mono uppercase ${
                          req.status === 'completed' ? 'text-[#22C55E]' : 'text-[#F59E0B]'
                        }`}
                      >
                        {req.status}
                      </span>
                    </div>

                    {req.details && (
                      <p className="text-xs text-[#CBD5E1] whitespace-pre-wrap leading-relaxed">
                        {req.details}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#1E293B] text-xs">
                      <span className="font-mono text-[#94A3B8]">
                        Account: {req.email}
                        {req.createdAtMs ? ` · ${new Date(req.createdAtMs).toLocaleString()}` : ''}
                      </span>

                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={buildGmailComposeUrl({
                            to: req.email,
                            subject: `Re: [${req.requestId}] ${req.appName} Data Request`,
                          })}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 text-[11px] font-medium text-[#CBD5E1] bg-[#0F172A] border border-[#1E293B] hover:border-[#334155] rounded inline-flex items-center gap-1"
                        >
                          <Mail className="w-3 h-3" aria-hidden="true" />
                          <span>Reply (Gmail)</span>
                        </a>
                        {req.status !== 'completed' ? (
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[11px] text-[#F59E0B]">
                              Verify requester owns {req.email} first
                            </span>
                            <button
                              type="button"
                              onClick={() => updateDataRequestStatus(req.requestId, 'completed')}
                              className="px-2.5 py-1 text-[11px] font-medium text-[#22C55E] bg-[#0F172A] border border-[#1E293B] hover:border-[#334155] rounded cursor-pointer"
                            >
                              Mark Completed
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => updateDataRequestStatus(req.requestId, 'pending')}
                            className="px-2.5 py-1 text-[11px] font-medium text-[#CBD5E1] bg-[#0F172A] border border-[#1E293B] hover:border-[#334155] rounded cursor-pointer"
                          >
                            Reopen
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => deleteDataRequest(req.requestId)}
                          aria-label={`Delete request ${req.requestId}`}
                          className="p-1 text-[#64748B] hover:text-[#EF4444] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
