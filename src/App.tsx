import { useEffect, useState } from 'react';
import { PortalProvider } from './context/PortalContext';
import { PortalLayout, type PortalRoute } from './components/portal/PortalLayout';
import { PortalOverview } from './components/portal/PortalOverview';
import { PrivacyPolicyView } from './components/portal/PrivacyPolicyView';
import { TermsView } from './components/portal/TermsView';
import { DataGovernanceView } from './components/portal/DataGovernanceView';
import { SupportView } from './components/portal/SupportView';
import { ContactUsView } from './components/portal/ContactUsView';
import { AdminPortalView } from './components/portal/AdminPortalView';

type ResolvedRoute = PortalRoute | 'not-found';

function parseHashRoute(rawHash: string): ResolvedRoute {
  const cleaned = rawHash.replace(/^#/, '').trim().toLowerCase();
  if (!cleaned || cleaned === '/' || cleaned === 'home' || cleaned === '/home') {
    return '#home';
  }

  const normalized = cleaned.startsWith('/') ? cleaned.replace(/\/+$/, '') : `/${cleaned}`;

  if (normalized === '/privacy-policy' || normalized === '/privacy') {
    return '#privacy-policy';
  }
  if (normalized === '/data-deletion' || normalized === '/data-governance') {
    return '#data-deletion';
  }
  if (normalized === '/terms' || normalized === '/terms-of-service') {
    return '#terms';
  }
  if (normalized === '/support') {
    return '#support';
  }
  if (normalized === '/contact' || normalized === '/contact-us') {
    return '#contact';
  }
  if (normalized === '/admin') {
    return '#admin';
  }

  return 'not-found';
}

function PortalRouter() {
  const [route, setRoute] = useState<ResolvedRoute>(() => parseHashRoute(window.location.hash));

  useEffect(() => {
    const syncRoute = () => {
      setRoute(parseHashRoute(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };

    if (!window.location.hash || window.location.hash === '#' || window.location.hash === '#/') {
      window.history.replaceState(null, '', '#home');
    }

    window.addEventListener('hashchange', syncRoute);
    return () => window.removeEventListener('hashchange', syncRoute);
  }, []);

  return (
    <PortalLayout currentRoute={route}>
      {route === '#home' && <PortalOverview />}
      {route === '#privacy-policy' && <PrivacyPolicyView />}
      {route === '#terms' && <TermsView />}
      {route === '#data-deletion' && <DataGovernanceView />}
      {route === '#support' && <SupportView />}
      {route === '#contact' && <ContactUsView />}
      {route === '#admin' && <AdminPortalView />}
      {route === 'not-found' && (
        <div className="max-w-lg py-16 space-y-4">
          <h1 className="font-display text-2xl font-bold text-[#F8FAFC]">Page Not Found</h1>
          <p className="text-sm text-[#94A3B8]">
            The requested hash route does not match a published QukLab.Studio document.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href="#home"
              className="px-4 py-2 text-xs font-semibold text-white bg-[#6366F1] hover:bg-[#4F46E5] rounded-md"
            >
              Return to Portal Home
            </a>
            <a
              href="#privacy-policy"
              className="px-4 py-2 text-xs font-medium text-[#CBD5E1] bg-[#0F172A] border border-[#1E293B] hover:border-[#334155] rounded-md"
            >
              Privacy Policy
            </a>
            <a
              href="#support"
              className="px-4 py-2 text-xs font-medium text-[#CBD5E1] bg-[#0F172A] border border-[#1E293B] hover:border-[#334155] rounded-md"
            >
              App Support
            </a>
          </div>
        </div>
      )}
    </PortalLayout>
  );
}

export default function App() {
  return (
    <PortalProvider>
      <PortalRouter />
    </PortalProvider>
  );
}
