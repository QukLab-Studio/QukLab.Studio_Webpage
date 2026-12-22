import type { ReactNode } from 'react';
import { CheckCircle2, Info, Lock, Mail, X, XCircle } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { BrandLogo } from './BrandLogo';

export type PortalRoute =
  | '#home'
  | '#privacy-policy'
  | '#data-deletion'
  | '#terms'
  | '#support'
  | '#contact'
  | '#admin';

interface PortalLayoutProps {
  currentRoute: PortalRoute | 'not-found';
  children: ReactNode;
}

const PUBLIC_NAV_ITEMS: Array<{ route: PortalRoute; label: string }> = [
  { route: '#home', label: 'Home' },
  { route: '#privacy-policy', label: 'Privacy Policy' },
  { route: '#data-deletion', label: 'Data Deletion' },
  { route: '#terms', label: 'Terms' },
  { route: '#support', label: 'Support' },
];

export function PortalLayout({ currentRoute, children }: PortalLayoutProps) {
  const { isAuthorizedOwner, toasts, dismissToast } = usePortal();

  return (
    <div className="min-h-screen flex flex-col bg-[#090D16] text-[#F8FAFC]">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 h-[68px] border-b border-[#1E293B] bg-[#0F172A]/95 backdrop-blur px-6 flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark image */}
        <a
          href="#home"
          aria-label="QukLab.Studio Home"
          className="inline-flex items-center whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1] rounded"
        >
          <BrandLogo className="h-11 sm:h-12 w-auto" />
        </a>

        {/* Zone 2: Concise single-line hash navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium"
        >
          {PUBLIC_NAV_ITEMS.map((item) => {
            const active = currentRoute === item.route;
            return (
              <a
                key={item.route}
                href={item.route}
                className={`whitespace-nowrap shrink-0 transition-colors py-1 border-b-2 ${
                  active
                    ? 'text-[#F8FAFC] border-[#22D3EE]'
                    : 'text-[#94A3B8] border-transparent hover:text-[#F8FAFC]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          {isAuthorizedOwner ? (
            <a
              href="#admin"
              className="px-4 py-2 text-xs font-semibold text-white bg-[#6366F1] hover:bg-[#4F46E5] rounded-md transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1]"
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Store Console URLs</span>
            </a>
          ) : (
            <a
              href="#contact"
              className="px-4 py-2 text-xs font-semibold text-white bg-[#6366F1] hover:bg-[#4F46E5] rounded-md transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1]"
            >
              <Mail className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Contact Us</span>
            </a>
          )}
        </div>
      </header>

      {/* Mobile Hash Route Strip */}
      <nav
        aria-label="Mobile navigation"
        className="flex md:hidden items-center gap-4 px-6 py-2.5 border-b border-[#1E293B] bg-[#0F172A] overflow-x-auto text-xs font-medium"
      >
        {PUBLIC_NAV_ITEMS.map((item) => {
          const active = currentRoute === item.route;
          return (
            <a
              key={item.route}
              href={item.route}
              className={`whitespace-nowrap shrink-0 ${
                active ? 'text-[#22D3EE]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              {item.label}
            </a>
          );
        })}
        <a
          href="#contact"
          className={`whitespace-nowrap shrink-0 ${
            currentRoute === '#contact' ? 'text-[#22D3EE]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
          }`}
        >
          Contact Us
        </a>
        {isAuthorizedOwner && (
          <a
            href="#admin"
            className={`whitespace-nowrap shrink-0 ${
              currentRoute === '#admin' ? 'text-[#22D3EE]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            Owner Console
          </a>
        )}
      </nav>

      {/* Active Route Content */}
      <main className="flex-1">
        <div className="max-w-[1160px] mx-auto px-6 py-12">{children}</div>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#1E293B] bg-[#0F172A]/60">
        <div className="max-w-[1160px] mx-auto px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#64748B]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span>&copy; 2026</span>
            <BrandLogo className="h-8 sm:h-9 w-auto" />
            <span>· All Rights Reserved · Independent Software Studio (Republic of Singapore) ·</span>
            <a
              href="mailto:quklab.studio@gmail.com"
              className="text-[#94A3B8] hover:text-[#F8FAFC] underline-offset-2 hover:underline"
            >
              quklab.studio@gmail.com
            </a>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <a href="#privacy-policy" className="hover:text-[#F8FAFC] whitespace-nowrap">
              Privacy Policy
            </a>
            <a href="#data-deletion" className="hover:text-[#F8FAFC] whitespace-nowrap">
              Data Deletion
            </a>
            <a href="#terms" className="hover:text-[#F8FAFC] whitespace-nowrap">
              Terms
            </a>
            <a href="#support" className="hover:text-[#F8FAFC] whitespace-nowrap">
              Support
            </a>
            <a href="#contact" className="hover:text-[#F8FAFC] whitespace-nowrap">
              Contact Us
            </a>
            {isAuthorizedOwner ? (
              <a href="#admin" className="text-[#22D3EE] hover:underline whitespace-nowrap">
                Store Console Checklist
              </a>
            ) : (
              <a href="#admin" className="hover:text-[#94A3B8] whitespace-nowrap">
                Owner Portal
              </a>
            )}
          </div>
        </div>
      </footer>

      {/* Toast Notifications */}
      {toasts.length > 0 && (
        <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              role="status"
              className="rounded-lg border border-[#334155] bg-[#0F172A] px-3.5 py-2.5 shadow-xl flex items-center gap-2.5 text-xs text-[#F8FAFC]"
            >
              {toast.tone === 'success' && (
                <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0" aria-hidden="true" />
              )}
              {toast.tone === 'error' && (
                <XCircle className="w-4 h-4 text-[#EF4444] shrink-0" aria-hidden="true" />
              )}
              {toast.tone === 'info' && (
                <Info className="w-4 h-4 text-[#22D3EE] shrink-0" aria-hidden="true" />
              )}
              <span className="flex-1">{toast.text}</span>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="text-[#64748B] hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
