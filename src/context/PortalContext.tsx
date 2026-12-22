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
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Timestamp,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  verifyAppCheckForPublicForm,
} from '../lib/firebase';
import {
  DEFAULT_OWNER_CONFIG,
  DEFAULT_SITE_CONTENT,
  FIELD_LIMITS,
  OWNER_EMAIL,
  TICKET_LIMITS,
  type DataRequest,
  type DataRequestStatus,
  type DataRequestType,
  type FaqItem,
  type OwnerConsoleConfig,
  type SiteContent,
  type SupportTicket,
  type SupportTicketPlatform,
  type SupportTicketStatus,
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
  supportTickets: SupportTicket[];
  dataRequests: DataRequest[];
  isSavingContent: boolean;
  isSavingOwnerConfig: boolean;
  authError: string | null;
  authErrorCode: string | null;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  publishSiteContent: (next: SiteContent) => Promise<void>;
  resetSiteContent: () => Promise<void>;
  saveOwnerConfig: (next: OwnerConsoleConfig) => Promise<void>;
  submitSupportTicket: (input: {
    platform: SupportTicketPlatform;
    topic: string;
    email: string;
    message: string;
  }) => Promise<SupportTicket>;
  updateSupportTicketStatus: (ticketId: string, status: SupportTicketStatus) => Promise<void>;
  deleteSupportTicket: (ticketId: string) => Promise<void>;
  submitDataRequest: (input: {
    requestType: DataRequestType;
    appName: string;
    email: string;
    details: string;
  }) => Promise<DataRequest>;
  updateDataRequestStatus: (requestId: string, status: DataRequestStatus) => Promise<void>;
  deleteDataRequest: (requestId: string) => Promise<void>;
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

function toMillis(ts: unknown): number | undefined {
  if (ts && typeof ts === 'object' && 'toMillis' in ts && typeof (ts as Timestamp).toMillis === 'function') {
    return (ts as Timestamp).toMillis();
  }
  return undefined;
}

export function PortalProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [ownerConfig, setOwnerConfig] = useState<OwnerConsoleConfig>(DEFAULT_OWNER_CONFIG);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);
  const [dataRequests, setDataRequests] = useState<DataRequest[]>([]);
  const [isSavingContent, setIsSavingContent] = useState(false);
  const [isSavingOwnerConfig, setIsSavingOwnerConfig] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authErrorCode, setAuthErrorCode] = useState<string | null>(null);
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
      if (firebaseUser) {
        setAuthError(null);
        setAuthErrorCode(null);
      }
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
        const resolvedHours =
          !data.operatingHours ||
          data.operatingHours.includes('PST')
            ? DEFAULT_SITE_CONTENT.operatingHours
            : data.operatingHours;
        const resolvedSla =
          !data.supportSla ||
          data.supportSla === 'Response within 2 business days' ||
          data.supportSla === 'Response within 3 business days (not inclusive of Weekends & public holidays)'
            ? DEFAULT_SITE_CONTENT.supportSla
            : data.supportSla;
        const resolvedFlagshipName =
          !data.flagshipName || data.flagshipName === 'RiskRadar Global'
            ? DEFAULT_SITE_CONTENT.flagshipName
            : data.flagshipName;
        const resolvedHeroPrefix =
          !data.heroPrefix || data.heroPrefix.includes('Engineering Intelligence for mobile & web')
            ? DEFAULT_SITE_CONTENT.heroPrefix
            : data.heroPrefix;
        const resolvedHeroDescription =
          !data.heroDescription ||
          data.heroDescription.includes('AI-first') ||
          data.heroDescription.includes('Android and iOS')
            ? DEFAULT_SITE_CONTENT.heroDescription
            : data.heroDescription;
        const resolvedFlagshipPlatforms =
          !data.flagshipPlatforms || data.flagshipPlatforms.includes('iOS')
            ? DEFAULT_SITE_CONTENT.flagshipPlatforms
            : data.flagshipPlatforms;
        const resolvedFlagshipSummary =
          !data.flagshipSummary ||
          data.flagshipSummary.includes('encrypted AI summaries') ||
          data.flagshipSummary.includes('local-first device storage')
            ? DEFAULT_SITE_CONTENT.flagshipSummary
            : data.flagshipSummary;
        const resolvedEffectiveDate =
          !data.effectiveDate || data.effectiveDate === 'November 16, 2026'
            ? DEFAULT_SITE_CONTENT.effectiveDate
            : data.effectiveDate;
        const rawFaqs = Array.isArray(data.faqs) ? (data.faqs as FaqItem[]) : null;
        const hasLegacyFaqs =
          !rawFaqs ||
          rawFaqs.some(
            (f) =>
              /AI-assisted|subscription|refund|Apple|iOS/i.test(f.question) ||
              /AI workflows|Apple In-App|Billing/i.test(f.answer),
          );
        setSiteContent({
          heroPrefix: resolvedHeroPrefix,
          heroHighlight: data.heroHighlight ?? DEFAULT_SITE_CONTENT.heroHighlight,
          heroDescription: resolvedHeroDescription,
          flagshipName: resolvedFlagshipName,
          flagshipPlatforms: resolvedFlagshipPlatforms,
          flagshipSummary: resolvedFlagshipSummary,
          effectiveDate: resolvedEffectiveDate,
          operatingHours: resolvedHours,
          supportSla: resolvedSla,
          faqs: hasLegacyFaqs ? DEFAULT_SITE_CONTENT.faqs : rawFaqs,
        });
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, path);
      },
    );

    return () => unsubscribe();
  }, [isAuthReady]);

  // Subscribe to owner-only config, supportTickets, and dataRequests ONLY when verified owner is signed in
  useEffect(() => {
    if (!isAuthReady || !isAuthorizedOwner) {
      setOwnerConfig(DEFAULT_OWNER_CONFIG);
      setSupportTickets([]);
      setDataRequests([]);
      return;
    }

    const configPath = 'ownerConsole/config';
    const unsubConfig = onSnapshot(
      doc(db, 'ownerConsole', 'config'),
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
          androidPackageId:
            !data.androidPackageId || data.androidPackageId === 'com.quklab.riskradarglobal'
              ? DEFAULT_OWNER_CONFIG.androidPackageId
              : data.androidPackageId,
          iosBundleId:
            !data.iosBundleId || data.iosBundleId === 'com.quklab.riskradarglobal'
              ? DEFAULT_OWNER_CONFIG.iosBundleId
              : data.iosBundleId,
          notes: data.notes ?? '',
        });
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, configPath);
      },
    );

    const ticketsPath = 'supportTickets';
    const unsubTickets = onSnapshot(
      query(collection(db, ticketsPath), orderBy('createdAt', 'desc')),
      (snapshot) => {
        const items: SupportTicket[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            ticketId: String(data.ticketId ?? d.id),
            platform: (data.platform as SupportTicketPlatform) ?? 'Android (Google Play)',
            topic: String(data.topic ?? ''),
            email: String(data.email ?? ''),
            message: String(data.message ?? ''),
            status: (data.status as SupportTicketStatus) ?? 'open',
            createdAtMs: toMillis(data.createdAt),
          };
        });
        setSupportTickets(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, ticketsPath);
      },
    );

    const requestsPath = 'dataRequests';
    const unsubRequests = onSnapshot(
      query(collection(db, requestsPath), orderBy('createdAt', 'desc')),
      (snapshot) => {
        const items: DataRequest[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            requestId: String(data.requestId ?? d.id),
            requestType: (data.requestType as DataRequestType) ?? 'delete',
            appName: String(data.appName ?? ''),
            email: String(data.email ?? ''),
            details: String(data.details ?? ''),
            status: (data.status as DataRequestStatus) ?? 'pending',
            createdAtMs: toMillis(data.createdAt),
          };
        });
        setDataRequests(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, requestsPath);
      },
    );

    return () => {
      unsubConfig();
      unsubTickets();
      unsubRequests();
    };
  }, [isAuthReady, isAuthorizedOwner]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    setAuthErrorCode(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const code =
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        typeof (error as { code?: unknown }).code === 'string'
          ? (error as { code: string }).code
          : null;
      setAuthErrorCode(code);

      let msg = error instanceof Error ? error.message : 'Google Sign-In failed.';
      if (code === 'auth/unauthorized-domain') {
        msg =
          'This domain is not yet listed in Firebase Authentication Authorized domains for Google Sign-In.';
      } else if (code === 'auth/popup-blocked') {
        msg =
          'Your browser blocked the Google Sign-In popup. Please allow popups for this site and try again.';
      } else if (code === 'auth/popup-closed-by-user') {
        msg = 'The Google Sign-In window was closed before authentication completed.';
      }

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

  const submitSupportTicket = useCallback(
    async (input: {
      platform: SupportTicketPlatform;
      topic: string;
      email: string;
      message: string;
    }): Promise<SupportTicket> => {
      const ticketId = `SUP-${Date.now().toString(36).toUpperCase()}-${Math.random()
        .toString(36)
        .slice(2, 5)
        .toUpperCase()}`;
      const payload: SupportTicket = {
        ticketId,
        platform: input.platform,
        topic: input.topic.trim().slice(0, TICKET_LIMITS.topic) || 'General Support',
        email: input.email.trim().slice(0, TICKET_LIMITS.email),
        message: input.message.trim().slice(0, TICKET_LIMITS.message),
        status: 'open',
      };
      const path = `supportTickets/${ticketId}`;
      try {
        await verifyAppCheckForPublicForm();
        await setDoc(doc(db, 'supportTickets', ticketId), {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        notify('success', `Service ticket ${ticketId} generated and logged.`);
        return { ...payload, createdAtMs: Date.now() };
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
        throw error;
      }
    },
    [notify],
  );

  const updateSupportTicketStatus = useCallback(
    async (ticketId: string, status: SupportTicketStatus) => {
      if (!isAuthorizedOwner) return;
      const path = `supportTickets/${ticketId}`;
      try {
        await updateDoc(doc(db, 'supportTickets', ticketId), {
          status,
          updatedAt: serverTimestamp(),
        });
        notify('success', `Updated ticket ${ticketId} to ${status.replace('_', ' ')}.`);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [isAuthorizedOwner, notify],
  );

  const deleteSupportTicket = useCallback(
    async (ticketId: string) => {
      if (!isAuthorizedOwner) return;
      const path = `supportTickets/${ticketId}`;
      try {
        await deleteDoc(doc(db, 'supportTickets', ticketId));
        notify('info', `Removed ticket ${ticketId}.`);
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [isAuthorizedOwner, notify],
  );

  const submitDataRequest = useCallback(
    async (input: {
      requestType: DataRequestType;
      appName: string;
      email: string;
      details: string;
    }): Promise<DataRequest> => {
      const requestId = `QL-${Date.now().toString(36).toUpperCase()}-${Math.random()
        .toString(36)
        .slice(2, 5)
        .toUpperCase()}`;
      const payload: DataRequest = {
        requestId,
        requestType: input.requestType,
        appName: input.appName.trim().slice(0, TICKET_LIMITS.appName) || siteContent.flagshipName,
        email: input.email.trim().slice(0, TICKET_LIMITS.email),
        details: input.details.trim().slice(0, TICKET_LIMITS.details),
        status: 'pending',
      };
      const path = `dataRequests/${requestId}`;
      try {
        await verifyAppCheckForPublicForm();
        await setDoc(doc(db, 'dataRequests', requestId), {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        notify('success', `Data governance request ${requestId} logged.`);
        return { ...payload, createdAtMs: Date.now() };
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
        throw error;
      }
    },
    [notify, siteContent.flagshipName],
  );

  const updateDataRequestStatus = useCallback(
    async (requestId: string, status: DataRequestStatus) => {
      if (!isAuthorizedOwner) return;
      const path = `dataRequests/${requestId}`;
      try {
        await updateDoc(doc(db, 'dataRequests', requestId), {
          status,
          updatedAt: serverTimestamp(),
        });
        notify('success', `Updated request ${requestId} to ${status}.`);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [isAuthorizedOwner, notify],
  );

  const deleteDataRequest = useCallback(
    async (requestId: string) => {
      if (!isAuthorizedOwner) return;
      const path = `dataRequests/${requestId}`;
      try {
        await deleteDoc(doc(db, 'dataRequests', requestId));
        notify('info', `Removed request ${requestId}.`);
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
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
        submitSupportTicket,
        updateSupportTicketStatus,
        deleteSupportTicket,
        submitDataRequest,
        updateDataRequestStatus,
        deleteDataRequest,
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
