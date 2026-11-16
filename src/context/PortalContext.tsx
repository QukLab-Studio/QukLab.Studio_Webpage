import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import {
  DEFAULT_OWNER_CONFIG,
  DEFAULT_SITE_CONTENT,
  FIELD_LIMITS,
  OWNER_EMAIL,
  type FaqItem,
  type OwnerConsoleConfig,
  type SiteContent,
} from '../lib/siteContent';

export interface ToastMessage {
  id: string;
  tone: 'success' | 'error' | 'info';
  text: string;
}

interface PortalContextValue {
  user: User | null;
  isAuthReady: boolean;
  isAuthorizedOwner: boolean;
  siteContent: SiteContent;
  ownerConfig: OwnerConsoleConfig;
  isSavingContent: boolean;
  isSavingOwnerConfig: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  publishSiteContent: (next: SiteContent) => Promise<void>;
  resetSiteContent: () => Promise<void>;
  saveOwnerConfig: (next: OwnerConsoleConfig) => Promise<void>;
  notify: (tone: ToastMessage['tone'], text: string) => void;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
}

const PortalContext = createContext<PortalContextValue | null>(null);

function sanitizeSiteContent(input: SiteContent): SiteContent {
  const clamp = (val: string, max: number) => val.trim().slice(0, max);
  const sanitizedFaqs: FaqItem[] = input.faqs
    .slice(0, FIELD_LIMITS.maxFaqs)
    .map((faq) => {
      const item: FaqItem = {
        question: clamp(faq.question || 'Untitled Question', FIELD_LIMITS.faqQuestion),
        answer: clamp(faq.answer || '', FIELD_LIMITS.faqAnswer),
      };
      if (faq.actionRoute?.trim()) {
        item.actionRoute = faq.actionRoute.trim().slice(0, 120);
      }
      if (faq.actionLabel?.trim()) {
        item.actionLabel = faq.actionLabel.trim().slice(0, 80);
      }
      return item;
    })
    .filter((f) => f.question.length > 0);

  return {
    heroPrefix: clamp(input.heroPrefix, FIELD_LIMITS.heroPrefix) || DEFAULT_SITE_CONTENT.heroPrefix,
    heroHighlight: clamp(input.heroHighlight, FIELD_LIMITS.heroHighlight),
    heroDescription:
      clamp(input.heroDescription, FIELD_LIMITS.heroDescription) ||
      DEFAULT_SITE_CONTENT.heroDescription,
    flagshipName:
      clamp(input.flagshipName, FIELD_LIMITS.flagshipName) || DEFAULT_SITE_CONTENT.flagshipName,
    flagshipPlatforms:
      clamp(input.flagshipPlatforms, FIELD_LIMITS.flagshipPlatforms) ||
      DEFAULT_SITE_CONTENT.flagshipPlatforms,
    flagshipSummary:
      clamp(input.flagshipSummary, FIELD_LIMITS.flagshipSummary) ||
      DEFAULT_SITE_CONTENT.flagshipSummary,
    effectiveDate:
      clamp(input.effectiveDate, FIELD_LIMITS.effectiveDate) || DEFAULT_SITE_CONTENT.effectiveDate,
    operatingHours:
      clamp(input.operatingHours, FIELD_LIMITS.operatingHours) ||
      DEFAULT_SITE_CONTENT.operatingHours,
    supportSla:
      clamp(input.supportSla, FIELD_LIMITS.supportSla) || DEFAULT_SITE_CONTENT.supportSla,
    faqs: sanitizedFaqs,
  };
}

function sanitizeOwnerConfig(input: OwnerConsoleConfig): OwnerConsoleConfig {
  return {
    playPrivacyChecked: Boolean(input.playPrivacyChecked),
    playDeletionChecked: Boolean(input.playDeletionChecked),
    appleSupportChecked: Boolean(input.appleSupportChecked),
    androidPackageId: input.androidPackageId.trim().slice(0, FIELD_LIMITS.androidPackageId),
    iosBundleId: input.iosBundleId.trim().slice(0, FIELD_LIMITS.iosBundleId),
    notes: input.notes.trim().slice(0, FIELD_LIMITS.notes),
  };
}

export function PortalProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [ownerConfig, setOwnerConfig] = useState<OwnerConsoleConfig>(DEFAULT_OWNER_CONFIG);
  const [isSavingContent, setIsSavingContent] = useState(false);
  const [isSavingOwnerConfig, setIsSavingOwnerConfig] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const isAuthorizedOwner = Boolean(
    user && user.email === OWNER_EMAIL && user.emailVerified === true,
  );

  const notify = useCallback((tone: ToastMessage['tone'], text: string) => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, tone, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Subscribe to public siteContent/public once auth readiness is known
  useEffect(() => {
    if (!isAuthReady) return;
    const path = 'siteContent/public';
    const ref = doc(db, 'siteContent', 'public');

    const unsubscribe = onSnapshot(
      ref,
      (snapshot) => {
        if (!snapshot.exists()) {
          setSiteContent(DEFAULT_SITE_CONTENT);
          return;
        }
        const data = snapshot.data() as Partial<SiteContent>;
        setSiteContent({
          heroPrefix: data.heroPrefix ?? DEFAULT_SITE_CONTENT.heroPrefix,
          heroHighlight: data.heroHighlight ?? DEFAULT_SITE_CONTENT.heroHighlight,
          heroDescription: data.heroDescription ?? DEFAULT_SITE_CONTENT.heroDescription,
          flagshipName: data.flagshipName ?? DEFAULT_SITE_CONTENT.flagshipName,
          flagshipPlatforms: data.flagshipPlatforms ?? DEFAULT_SITE_CONTENT.flagshipPlatforms,
          flagshipSummary: data.flagshipSummary ?? DEFAULT_SITE_CONTENT.flagshipSummary,
          effectiveDate: data.effectiveDate ?? DEFAULT_SITE_CONTENT.effectiveDate,
          operatingHours: data.operatingHours ?? DEFAULT_SITE_CONTENT.operatingHours,
          supportSla: data.supportSla ?? DEFAULT_SITE_CONTENT.supportSla,
          faqs: Array.isArray(data.faqs) ? (data.faqs as FaqItem[]) : DEFAULT_SITE_CONTENT.faqs,
        });
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, path);
      },
    );

    return () => unsubscribe();
  }, [isAuthReady]);

  // Subscribe to owner-only config ONLY when verified owner is signed in
  useEffect(() => {
    if (!isAuthReady || !isAuthorizedOwner) {
      setOwnerConfig(DEFAULT_OWNER_CONFIG);
      return;
    }

    const path = 'ownerConsole/config';
    const ref = doc(db, 'ownerConsole', 'config');

    const unsubscribe = onSnapshot(
      ref,
      (snapshot) => {
        if (!snapshot.exists()) {
          setOwnerConfig(DEFAULT_OWNER_CONFIG);
          return;
        }
        const data = snapshot.data() as Partial<OwnerConsoleConfig>;
        setOwnerConfig({
          playPrivacyChecked: Boolean(data.playPrivacyChecked),
          playDeletionChecked: Boolean(data.playDeletionChecked),
          appleSupportChecked: Boolean(data.appleSupportChecked),
          androidPackageId: data.androidPackageId ?? DEFAULT_OWNER_CONFIG.androidPackageId,
          iosBundleId: data.iosBundleId ?? DEFAULT_OWNER_CONFIG.iosBundleId,
          notes: data.notes ?? '',
        });
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, path);
      },
    );

    return () => unsubscribe();
  }, [isAuthReady, isAuthorizedOwner]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Google Sign-In failed.';
      setAuthError(msg);
      notify('error', msg);
    }
  }, [notify]);

  const signOutUser = useCallback(async () => {
    try {
      await signOut(auth);
      notify('info', 'Signed out of Owner Mode.');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to sign out.';
      notify('error', msg);
    }
  }, [notify]);

  const publishSiteContent = useCallback(
    async (next: SiteContent) => {
      if (!isAuthorizedOwner) {
        notify('error', `Access restricted to ${OWNER_EMAIL}.`);
        return;
      }
      const path = 'siteContent/public';
      const cleaned = sanitizeSiteContent(next);
      setIsSavingContent(true);
      try {
        await setDoc(doc(db, 'siteContent', 'public'), {
          ...cleaned,
          updatedAt: serverTimestamp(),
        });
        notify('success', 'Published live content changes to Firestore.');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      } finally {
        setIsSavingContent(false);
      }
    },
    [isAuthorizedOwner, notify],
  );

  const resetSiteContent = useCallback(async () => {
    await publishSiteContent(DEFAULT_SITE_CONTENT);
  }, [publishSiteContent]);

  const saveOwnerConfig = useCallback(
    async (next: OwnerConsoleConfig) => {
      if (!isAuthorizedOwner) {
        notify('error', `Access restricted to ${OWNER_EMAIL}.`);
        return;
      }
      const path = 'ownerConsole/config';
      const cleaned = sanitizeOwnerConfig(next);
      setIsSavingOwnerConfig(true);
      try {
        await setDoc(doc(db, 'ownerConsole', 'config'), {
          ...cleaned,
          updatedAt: serverTimestamp(),
        });
        notify('success', 'Saved owner console checklist & package IDs.');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      } finally {
        setIsSavingOwnerConfig(false);
      }
    },
    [isAuthorizedOwner, notify],
  );

  return (
    <PortalContext.Provider
      value={{
        user,
        isAuthReady,
        isAuthorizedOwner,
        siteContent,
        ownerConfig,
        isSavingContent,
        isSavingOwnerConfig,
        authError,
        signInWithGoogle,
        signOutUser,
        publishSiteContent,
        resetSiteContent,
        saveOwnerConfig,
        notify,
        toasts,
        dismissToast,
      }}
    >
      {children}
    </PortalContext.Provider>
  );
}

export function usePortal(): PortalContextValue {
  const ctx = useContext(PortalContext);
  if (!ctx) {
    throw new Error('usePortal must be used within a PortalProvider');
  }
  return ctx;
}
