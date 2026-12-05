import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  Activity,
  BarChart3,
  Briefcase,
  ClipboardCheck,
  Code2,
  Cpu,
  Download,
  Menu,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isBootstrappedAdmin,
  OperationType,
  testFirestoreConnection,
} from './lib/firebase';
import {
  CandidateDecision,
  DEFAULT_DOSSIER_ITEMS,
  DEFAULT_DOSSIER_PROFILE,
  DossierItemData,
  DossierProfileData,
  GITHUB_REPO_URL,
  GOOGLE_PALETTE,
  GoogleOrgLens,
  NavSection,
  ThemeMode,
} from './data/dossierDefaults';
import {
  exportExecutiveDossierPdf,
  exportPlainTextSummary,
} from './lib/pdfExport';
import { OverviewSection } from './components/OverviewSection';
import {
  FeedbackRecord,
  HiringRubricSection,
} from './components/HiringRubricSection';
import { ImpactSection } from './components/ImpactSection';
import { ExpertiseSection } from './components/ExpertiseSection';
import { NeuroCoreLabSection } from './components/NeuroCoreLabSection';
import {
  AnalyticsSection,
  InquiryRecord,
  TrackedEvent,
} from './components/AnalyticsSection';
import {
  AccountSection,
  UserProfileRecord,
  UserSecurityRecord,
} from './components/AccountSection';

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  breadcrumb: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}> = [
  { id: 'overview', label: 'Overview', breadcrumb: 'Hiring Snapshot', icon: BarChart3 },
  { id: 'rubric', label: 'Hiring Rubric', breadcrumb: 'Rubric & Loops', icon: ClipboardCheck },
  { id: 'impact', label: 'Portfolio & Career', breadcrumb: 'Portfolio & Career', icon: Briefcase },
  { id: 'expertise', label: 'Expertise & Code', breadcrumb: 'Expertise & Code', icon: Code2 },
  { id: 'neurocore', label: 'NeuroCore Lab', breadcrumb: 'NeuroCore Lab', icon: Cpu },
  { id: 'analytics', label: 'Live Analytics', breadcrumb: 'Live Analytics', icon: Activity },
  { id: 'account', label: 'Profile & MFA', breadcrumb: 'Profile & MFA', icon: ShieldCheck },
];

function getDeviceType(): 'desktop' | 'tablet' | 'mobile' {
  if (typeof window === 'undefined') return 'desktop';
  const w = window.innerWidth;
  if (w < 640) return 'mobile';
  if (w < 1024) return 'tablet';
  return 'desktop';
}

function getOrCreateSessionId(): string {
  const key = 'gph_dossier_sid';
  try {
    const existing = sessionStorage.getItem(key);
    if (existing && /^[a-zA-Z0-9_-]{4,64}$/.test(existing)) return existing;
    const bytes = new Uint8Array(6);
    crypto.getRandomValues(bytes);
    const created = `sid_${Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')}`;
    sessionStorage.setItem(key, created);
    return created;
  } catch {
    return `sid_${Date.now().toString(36)}`;
  }
}

function makeDocId(prefix: string): string {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return `${prefix}_${Date.now().toString(36)}_${Array.from(bytes, (b) =>
    b.toString(16).padStart(2, '0')
  ).join('')}`;
}

function getReferrerLabel(): string {
  try {
    if (!document.referrer) return 'Direct';
    const host = new URL(document.referrer).hostname;
    return host.slice(0, 60) || 'Direct';
  } catch {
    return 'Direct';
  }
}

function toMs(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (val && typeof val === 'object' && 'seconds' in val) {
    return Number((val as { seconds: number }).seconds) * 1000;
  }
  return Date.now();
}

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const stored = localStorage.getItem('gph_theme') as ThemeMode | null;
      if (stored === 'light' || stored === 'dark' || stored === 'high-contrast') return stored;
    } catch {
      // ignore storage errors
    }
    return 'light';
  });

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfileRecord | null>(null);
  const [userSecurity, setUserSecurity] = useState<UserSecurityRecord | null>(null);
  const [mfaSessionVerified, setMfaSessionVerified] = useState(false);

  const [dossierProfile, setDossierProfile] = useState<DossierProfileData>(DEFAULT_DOSSIER_PROFILE);
  const [customItems, setCustomItems] = useState<DossierItemData[]>([]);

  const [localEvents, setLocalEvents] = useState<TrackedEvent[]>([]);
  const [firestoreEvents, setFirestoreEvents] = useState<TrackedEvent[]>([]);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [savedFeedback, setSavedFeedback] = useState<FeedbackRecord[]>([]);

  const [orgLens, setOrgLens] = useState<GoogleOrgLens>('all');
  const [selectedArtifact, setSelectedArtifact] = useState<string>('README.md');
  const [exportingPdf, setExportingPdf] = useState(false);

  const [toast, setToast] = useState<{ text: string; tone: 'info' | 'error' } | null>(null);

  const sessionIdRef = useRef<string>(getOrCreateSessionId());
  const sectionEnteredAtRef = useRef<number>(Date.now());
  const initialPageViewLoggedRef = useRef<boolean>(false);

  const isAdmin = useMemo(
    () => isBootstrappedAdmin(user?.email, user?.emailVerified),
    [user?.email, user?.emailVerified]
  );

  const isDark = theme === 'dark';

  const showToast = useCallback((text: string, tone: 'info' | 'error' = 'info') => {
    setToast({ text, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3500);
  }, []);

  // Apply theme classes to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.classList.toggle('high-contrast', theme === 'high-contrast');
    try {
      localStorage.setItem('gph_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Startup Firestore connectivity check & public dossier load
  useEffect(() => {
    testFirestoreConnection();

    (async () => {
      try {
        const snap = await getDoc(doc(db, 'dossier', 'primary'));
        if (snap.exists()) {
          const d = snap.data();
          setDossierProfile({
            candidateName: String(d.candidateName || DEFAULT_DOSSIER_PROFILE.candidateName),
            targetCompany: String(d.targetCompany || DEFAULT_DOSSIER_PROFILE.targetCompany),
            targetRole: String(d.targetRole || DEFAULT_DOSSIER_PROFILE.targetRole),
            targetTeam: String(d.targetTeam || DEFAULT_DOSSIER_PROFILE.targetTeam),
            affiliation: DEFAULT_DOSSIER_PROFILE.affiliation,
            location: String(d.location || DEFAULT_DOSSIER_PROFILE.location),
            availability: String(d.availability || DEFAULT_DOSSIER_PROFILE.availability),
            headline: String(d.headline || DEFAULT_DOSSIER_PROFILE.headline),
            executiveSummary: String(d.executiveSummary || DEFAULT_DOSSIER_PROFILE.executiveSummary),
            coreThesis: String(d.coreThesis || DEFAULT_DOSSIER_PROFILE.coreThesis),
            architectureVersion: String(
              d.architectureVersion || DEFAULT_DOSSIER_PROFILE.architectureVersion
            ),
          });
        }
      } catch (err) {
        console.warn('Public dossier read skipped:', err);
      }

      try {
        const qItems = query(
          collection(db, 'dossier_items'),
          where('isPublic', '==', true),
          limit(50)
        );
        const snapItems = await getDocs(qItems);
        const loaded: DossierItemData[] = snapItems.docs.map((ds) => {
          const d = ds.data();
          return {
            id: ds.id,
            category: (d.category as DossierItemData['category']) || 'project',
            title: String(d.title || ''),
            organization: String(d.organization || ''),
            period: String(d.period || ''),
            impactMetric: String(d.impactMetric || ''),
            impactValue: Number(d.impactValue || 0),
            summary: String(d.summary || ''),
            domain: String(d.domain || ''),
            sortOrder: Number(d.sortOrder || 99),
            isPublic: Boolean(d.isPublic),
            isDefault: false,
          };
        });
        setCustomItems(loaded);
      } catch (err) {
        console.warn('Public dossier_items read skipped:', err);
      }
    })();
  }, []);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (!firebaseUser) {
        setUserProfile(null);
        setUserSecurity(null);
        setMfaSessionVerified(false);
        setFirestoreEvents([]);
        setInquiries([]);
        setSavedFeedback([]);
      }
    });
    return unsub;
  }, []);

  // Load user profile & isolated security doc on sign-in
  const uid = user?.uid ?? null;
  useEffect(() => {
    if (!authReady || !uid || !user?.emailVerified) return;

    let active = true;
    (async () => {
      try {
        const profSnap = await getDoc(doc(db, 'users', uid));
        if (active && profSnap.exists()) {
          const d = profSnap.data();
          const rec: UserProfileRecord = {
            displayName: String(d.displayName || user.displayName || 'User'),
            roleTitle: String(d.roleTitle || 'Hiring Reviewer'),
            organization: String(d.organization || 'Google LLC'),
            preferredTheme:
              d.preferredTheme === 'dark' || d.preferredTheme === 'high-contrast'
                ? d.preferredTheme
                : 'light',
            mfaEnabled: Boolean(d.mfaEnabled),
          };
          setUserProfile(rec);
          setTheme(rec.preferredTheme);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `users/${uid}`);
      }

      try {
        const secSnap = await getDoc(doc(db, 'users', uid, 'private', 'security'));
        if (active && secSnap.exists()) {
          const s = secSnap.data();
          setUserSecurity({
            email: String(s.email || user.email || ''),
            totpEnabled: Boolean(s.totpEnabled),
            totpSecret: String(s.totpSecret || ''),
            backupCodeHashes: Array.isArray(s.backupCodeHashes)
              ? s.backupCodeHashes.map(String)
              : [],
          });
        } else if (active) {
          setUserSecurity(null);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `users/${uid}/private/security`);
      }
    })();

    return () => {
      active = false;
    };
  }, [authReady, uid, user?.displayName, user?.email, user?.emailVerified]);

  // Live Firestore subscriptions for Analytics, Inquiries & Interviewer Feedback
  useEffect(() => {
    if (!authReady || !uid || !user?.emailVerified) return;
    setAnalyticsLoading(true);

    const eventsQuery = isAdmin
      ? query(collection(db, 'analytics_events'), limit(100))
      : query(collection(db, 'analytics_events'), where('userId', '==', uid), limit(100));

    const unsubEvents = onSnapshot(
      eventsQuery,
      (snap) => {
        const rows: TrackedEvent[] = snap.docs
          .map((ds) => {
            const d = ds.data();
            return {
              id: ds.id,
              sessionId: String(d.sessionId || ''),
              userId: String(d.userId || ''),
              eventType: (d.eventType as TrackedEvent['eventType']) || 'page_view',
              section: String(d.section || 'overview'),
              deviceType: (d.deviceType as TrackedEvent['deviceType']) || 'desktop',
              referrerSource: String(d.referrerSource || 'Direct'),
              label: String(d.label || ''),
              durationSec: Number(d.durationSec || 0),
              timestampMs: toMs(d.createdAt),
              source: 'firestore' as const,
            };
          })
          .sort((a, b) => b.timestampMs - a.timestampMs);
        setFirestoreEvents(rows);
        setAnalyticsLoading(false);
      },
      (err) => {
        setAnalyticsLoading(false);
        handleFirestoreError(err, OperationType.LIST, 'analytics_events');
      }
    );

    const inqQuery = isAdmin
      ? query(collection(db, 'inquiries'), limit(30))
      : query(collection(db, 'inquiries'), where('ownerId', '==', uid), limit(30));

    const unsubInq = onSnapshot(
      inqQuery,
      (snap) => {
        const rows: InquiryRecord[] = snap.docs
          .map((ds) => {
            const d = ds.data();
            return {
              id: ds.id,
              senderName: String(d.senderName || ''),
              senderEmail: String(d.senderEmail || ''),
              organization: String(d.organization || ''),
              roleScope: String(d.roleScope || ''),
              message: String(d.message || ''),
              status: (d.status as InquiryRecord['status']) || 'new',
              timestampMs: toMs(d.createdAt),
            };
          })
          .sort((a, b) => b.timestampMs - a.timestampMs);
        setInquiries(rows);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'inquiries');
      }
    );

    const fbQuery = isAdmin
      ? query(collection(db, 'interviewer_feedback'), limit(40))
      : query(collection(db, 'interviewer_feedback'), where('ownerId', '==', uid), limit(40));

    const unsubFb = onSnapshot(
      fbQuery,
      (snap) => {
        const rows: FeedbackRecord[] = snap.docs
          .map((ds) => {
            const d = ds.data();
            return {
              id: ds.id,
              ownerId: String(d.ownerId || ''),
              interviewerName: String(d.interviewerName || ''),
              interviewerEmail: String(d.interviewerEmail || ''),
              overallRating: Number(d.overallRating || 5),
              decision: (d.decision as CandidateDecision) || 'none',
              technicalDepth: Number(d.technicalDepth || 5),
              problemSolving: Number(d.problemSolving || 5),
              leadership: Number(d.leadership || 4),
              googleyness: Number(d.googleyness || 5),
              notes: String(d.notes || ''),
              timestampMs: toMs(d.createdAt),
            };
          })
          .sort((a, b) => b.timestampMs - a.timestampMs);
        setSavedFeedback(rows);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'interviewer_feedback');
      }
    );

    return () => {
      unsubEvents();
      unsubInq();
      unsubFb();
    };
  }, [authReady, uid, isAdmin, user?.emailVerified]);

  const logEvent = useCallback(
    (
      eventType: TrackedEvent['eventType'],
      section: string,
      label: string,
      durationSec = 0
    ) => {
      const eventId = makeDocId('ev');
      const deviceType = getDeviceType();
      const referrerSource = getReferrerLabel();
      const safeLabel = label.slice(0, 120) || eventType;
      const safeSection = section.slice(0, 48) || 'overview';
      const safeDuration = Math.max(0, Math.min(86400, Math.round(durationSec)));

      const currentUser = auth.currentUser;
      if (currentUser && currentUser.emailVerified) {
        setDoc(doc(db, 'analytics_events', eventId), {
          sessionId: sessionIdRef.current,
          userId: currentUser.uid,
          eventType,
          section: safeSection,
          deviceType,
          referrerSource,
          label: safeLabel,
          durationSec: safeDuration,
          createdAt: serverTimestamp(),
        }).catch((err) => {
          console.warn('Analytics event write failed:', err);
        });
      } else {
        setLocalEvents((prev) => [
          {
            id: eventId,
            sessionId: sessionIdRef.current,
            userId: 'local_visitor',
            eventType,
            section: safeSection,
            deviceType,
            referrerSource,
            label: safeLabel,
            durationSec: safeDuration,
            timestampMs: Date.now(),
            source: 'local',
          },
          ...prev.slice(0, 49),
        ]);
      }
    },
    []
  );

  // Initial page view
  useEffect(() => {
    if (!authReady || initialPageViewLoggedRef.current) return;
    initialPageViewLoggedRef.current = true;
    logEvent('page_view', 'overview', 'Opened GPH Executive Dossier');
  }, [authReady, logEvent]);

  const handleNavigate = (section: NavSection) => {
    const dwell = (Date.now() - sectionEnteredAtRef.current) / 1000;
    sectionEnteredAtRef.current = Date.now();
    setActiveSection(section);
    setMobileMenuOpen(false);
    logEvent('section_view', section, `Navigated to ${section}`, dwell);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const allDossierItems = useMemo(
    () => [...customItems, ...DEFAULT_DOSSIER_ITEMS],
    [customItems]
  );

  const combinedEvents = useMemo(
    () => (user && user.emailVerified ? firestoreEvents : localEvents),
    [user, firestoreEvents, localEvents]
  );

  const handleOpenArtifact = (artifactName: string) => {
    setSelectedArtifact(artifactName);
    const dwell = (Date.now() - sectionEnteredAtRef.current) / 1000;
    sectionEnteredAtRef.current = Date.now();
    setActiveSection('expertise');
    setMobileMenuOpen(false);
    logEvent('code_inspect', 'expertise', `Deep-linked to ${artifactName}`, dwell);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExportPdf = async () => {
    if (exportingPdf) return;
    setExportingPdf(true);
    try {
      const filename = await exportExecutiveDossierPdf(dossierProfile, allDossierItems, orgLens);
      logEvent('pdf_download', activeSection, `Exported ${filename} (${orgLens})`);
      showToast(`Downloaded ${filename}`);
    } catch {
      showToast('Unable to export PDF dossier.', 'error');
    } finally {
      setExportingPdf(false);
    }
  };

  const handleExportTxt = () => {
    const filename = exportPlainTextSummary(dossierProfile);
    logEvent('pdf_download', activeSection, `Exported ${filename}`);
    showToast(`Downloaded ${filename}`);
  };

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Signed in with Google.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in cancelled.';
      if (!msg.includes('popup-closed-by-user')) {
        showToast('Unable to complete Google sign-in.', 'error');
      }
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setMfaSessionVerified(false);
    showToast('Signed out.');
  };

  const handleSaveUserProfile = async (data: {
    displayName: string;
    roleTitle: string;
    organization: string;
    preferredTheme: ThemeMode;
  }) => {
    if (!user) return;
    const ref = doc(db, 'users', user.uid);
    try {
      const existing = await getDoc(ref);
      if (existing.exists()) {
        await updateDoc(ref, {
          displayName: data.displayName,
          roleTitle: data.roleTitle,
          organization: data.organization,
          preferredTheme: data.preferredTheme,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(ref, {
          ownerId: user.uid,
          displayName: data.displayName,
          roleTitle: data.roleTitle,
          organization: data.organization,
          preferredTheme: data.preferredTheme,
          mfaEnabled: Boolean(userSecurity?.totpEnabled),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      setUserProfile({
        ...data,
        mfaEnabled: Boolean(userSecurity?.totpEnabled),
      });
      setTheme(data.preferredTheme);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
    }
  };

  const handleEnableMfa = async (secretBase32: string, backupCodeHashes: string[]) => {
    if (!user?.email) return;
    const secRef = doc(db, 'users', user.uid, 'private', 'security');
    const profRef = doc(db, 'users', user.uid);
    try {
      const secSnap = await getDoc(secRef);
      if (secSnap.exists()) {
        await updateDoc(secRef, {
          email: user.email,
          totpEnabled: true,
          totpSecret: secretBase32,
          backupCodeHashes: backupCodeHashes.slice(0, 8),
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(secRef, {
          ownerId: user.uid,
          email: user.email,
          totpEnabled: true,
          totpSecret: secretBase32,
          backupCodeHashes: backupCodeHashes.slice(0, 8),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      const profSnap = await getDoc(profRef);
      if (profSnap.exists()) {
        await updateDoc(profRef, { mfaEnabled: true, updatedAt: serverTimestamp() });
      } else {
        await setDoc(profRef, {
          ownerId: user.uid,
          displayName: (user.displayName || 'User').slice(0, 100),
          roleTitle: isAdmin ? 'Dossier Owner' : 'Hiring Reviewer',
          organization: 'Google LLC',
          preferredTheme: theme,
          mfaEnabled: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      setUserSecurity({
        email: user.email,
        totpEnabled: true,
        totpSecret: secretBase32,
        backupCodeHashes: backupCodeHashes.slice(0, 8),
      });
      showToast('Multi-factor authentication enabled.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}/private/security`);
    }
  };

  const handleDisableMfa = async () => {
    if (!user?.email) return;
    const secRef = doc(db, 'users', user.uid, 'private', 'security');
    const profRef = doc(db, 'users', user.uid);
    try {
      await updateDoc(secRef, {
        totpEnabled: false,
        totpSecret: '',
        backupCodeHashes: [],
        updatedAt: serverTimestamp(),
      });
      const profSnap = await getDoc(profRef);
      if (profSnap.exists()) {
        await updateDoc(profRef, { mfaEnabled: false, updatedAt: serverTimestamp() });
      }
      setUserSecurity((prev) =>
        prev ? { ...prev, totpEnabled: false, totpSecret: '', backupCodeHashes: [] } : null
      );
      setMfaSessionVerified(false);
      showToast('Multi-factor authentication disabled.');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}/private/security`);
    }
  };

  const handleConsumeBackupCode = async (remainingHashes: string[]) => {
    if (!user) return;
    const secRef = doc(db, 'users', user.uid, 'private', 'security');
    try {
      await updateDoc(secRef, {
        backupCodeHashes: remainingHashes.slice(0, 8),
        updatedAt: serverTimestamp(),
      });
      setUserSecurity((prev) =>
        prev ? { ...prev, backupCodeHashes: remainingHashes.slice(0, 8) } : null
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}/private/security`);
    }
  };

  const handleSaveDossierProfile = async (next: DossierProfileData) => {
    if (!user || !isAdmin) return;
    const ref = doc(db, 'dossier', 'primary');
    const payload = {
      candidateName: next.candidateName.trim().slice(0, 100),
      targetCompany: next.targetCompany.trim().slice(0, 100),
      targetRole: next.targetRole.trim().slice(0, 120),
      targetTeam: next.targetTeam.trim().slice(0, 140),
      location: next.location.trim().slice(0, 100),
      availability: next.availability.trim().slice(0, 80),
      headline: next.headline.trim().slice(0, 220),
      executiveSummary: next.executiveSummary.trim().slice(0, 2000),
      coreThesis: next.coreThesis.trim().slice(0, 1000),
      architectureVersion: next.architectureVersion.trim().slice(0, 60),
      updatedBy: user.uid,
      updatedAt: serverTimestamp(),
    };
    try {
      const snap = await getDoc(ref);
      if (snap.exists()) {
        await updateDoc(ref, payload);
      } else {
        await setDoc(ref, payload);
      }
      setDossierProfile(next);
      showToast('Executive dossier published.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'dossier/primary');
    }
  };

  const handleAddDossierItem = async (item: Omit<DossierItemData, 'id' | 'isDefault'>) => {
    if (!user || !isAdmin) return;
    const id = makeDocId('item');
    try {
      await setDoc(doc(db, 'dossier_items', id), {
        ...item,
        ownerId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setCustomItems((prev) => [{ ...item, id, isDefault: false }, ...prev]);
      showToast('Added record to dossier.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `dossier_items/${id}`);
    }
  };

  const handleDeleteDossierItem = async (id: string) => {
    if (!user || !isAdmin) return;
    try {
      await deleteDoc(doc(db, 'dossier_items', id));
      setCustomItems((prev) => prev.filter((it) => it.id !== id));
      showToast('Deleted custom record.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `dossier_items/${id}`);
    }
  };

  const handleSubmitInquiry = async (payload: {
    senderName: string;
    senderEmail: string;
    organization: string;
    roleScope: string;
    message: string;
  }) => {
    if (!user) return;
    const id = makeDocId('inq');
    try {
      await setDoc(doc(db, 'inquiries', id), {
        ownerId: user.uid,
        ...payload,
        status: 'new',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      logEvent('contact_intent', activeSection, `Interview request from ${payload.organization}`);
      showToast('Interview request saved.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `inquiries/${id}`);
    }
  };

  const handleUpdateInquiryStatus = async (id: string, status: 'reviewed' | 'scheduled') => {
    if (!user || !isAdmin) return;
    try {
      await updateDoc(doc(db, 'inquiries', id), {
        status,
        updatedAt: serverTimestamp(),
      });
      showToast(`Inquiry marked ${status}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `inquiries/${id}`);
    }
  };

  const handleSubmitFeedback = async (payload: {
    interviewerName: string;
    interviewerEmail: string;
    overallRating: number;
    decision: CandidateDecision;
    technicalDepth: number;
    problemSolving: number;
    leadership: number;
    googleyness: number;
    notes: string;
  }) => {
    if (!user) return;
    const id = makeDocId('fb');
    try {
      await setDoc(doc(db, 'interviewer_feedback', id), {
        ownerId: user.uid,
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      logEvent(
        'contact_intent',
        'rubric',
        `Rubric evaluation (${payload.overallRating}/5 · ${payload.decision})`
      );
      showToast('Interviewer feedback saved.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `interviewer_feedback/${id}`);
    }
  };

  const handleDeleteFeedback = async (id: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'interviewer_feedback', id));
      showToast('Deleted rubric evaluation.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `interviewer_feedback/${id}`);
    }
  };

  const handleSeedSampleEvents = async () => {
    if (!user || !isAdmin) return;
    const batch = writeBatch(db);
    const samples: Array<{
      sid: string;
      type: TrackedEvent['eventType'];
      section: string;
      device: TrackedEvent['deviceType'];
      ref: string;
      label: string;
    }> = [
      { sid: 'sid_rev_01', type: 'page_view', section: 'overview', device: 'desktop', ref: 'linkedin.com', label: 'Hiring review — Role Fit Matrix viewed' },
      { sid: 'sid_rev_01', type: 'section_view', section: 'rubric', device: 'desktop', ref: 'linkedin.com', label: 'Opened interview loop plan' },
      { sid: 'sid_rev_01', type: 'simulator_run', section: 'neurocore', device: 'desktop', ref: 'linkedin.com', label: 'Tested LOG-401 skew fault' },
      { sid: 'sid_rev_01', type: 'pdf_download', section: 'overview', device: 'desktop', ref: 'linkedin.com', label: 'Downloaded executive PDF' },
      { sid: 'sid_rev_02', type: 'page_view', section: 'overview', device: 'tablet', ref: 'Direct', label: 'Staff DS committee review' },
      { sid: 'sid_rev_02', type: 'code_inspect', section: 'expertise', device: 'tablet', ref: 'Direct', label: 'Inspected gph_neurocore_processor.py' },
      { sid: 'sid_rev_03', type: 'page_view', section: 'impact', device: 'mobile', ref: 'github.com', label: 'Career timeline explored' },
      { sid: 'sid_rev_03', type: 'pdf_download', section: 'impact', device: 'mobile', ref: 'github.com', label: 'Downloaded summary CV' },
    ];
    samples.forEach((s) => {
      const id = makeDocId('ev');
      batch.set(doc(db, 'analytics_events', id), {
        sessionId: s.sid,
        userId: user.uid,
        eventType: s.type,
        section: s.section,
        deviceType: s.device,
        referrerSource: s.ref,
        label: s.label,
        durationSec: 42,
        createdAt: serverTimestamp(),
      });
    });
    try {
      await batch.commit();
      showToast('Logged 8 sample funnel events to Firestore.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'analytics_events');
    }
  };

  const activeNavMeta = NAV_ITEMS.find((n) => n.id === activeSection) || NAV_ITEMS[0];

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Brand Wordmark */}
      <div className="h-14 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 shrink-0">
        <button
          type="button"
          onClick={() => handleNavigate('overview')}
          className="font-display text-base font-extrabold tracking-tight text-slate-950 dark:text-white whitespace-nowrap cursor-pointer"
        >
          <span style={{ color: GOOGLE_PALETTE.blue }}>G</span>
          <span style={{ color: GOOGLE_PALETTE.red }}>P</span>
          <span style={{ color: GOOGLE_PALETTE.yellow }}>H</span>
          <span className="ml-1.5">Dossier</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden p-2 text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Primary Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Dashboard sections">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigate(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer min-h-[42px] ${
                active
                  ? 'bg-[#1a56db] text-white'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden={true} />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}

        {/* Compact Match Summary Box inside Sidebar */}
        <div className="pt-4 mt-4 border-t border-slate-200 dark:border-slate-800 px-2">
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              Match summary
            </span>
            <span className="font-mono text-lg font-extrabold text-[#1a56db] dark:text-[#60a5fa] tabular-nums">
              96%
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
            {dossierProfile.targetRole}
          </p>
          <div className="grid grid-cols-4 gap-1 mt-2.5" aria-hidden="true">
            <span className="h-1.5" style={{ backgroundColor: GOOGLE_PALETTE.blue }} />
            <span className="h-1.5" style={{ backgroundColor: GOOGLE_PALETTE.red }} />
            <span className="h-1.5" style={{ backgroundColor: GOOGLE_PALETTE.yellow }} />
            <span className="h-1.5" style={{ backgroundColor: GOOGLE_PALETTE.green }} />
          </div>
        </div>
      </nav>

      {/* Contrast / Theme Selector & Account Footer */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3 shrink-0">
        <div>
          <span className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
            Display Contrast
          </span>
          <div className="grid grid-cols-3 gap-1 p-0.5 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            {(
              [
                { id: 'light', label: 'Light' },
                { id: 'dark', label: 'Dark' },
                { id: 'high-contrast', label: 'AAA' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTheme(opt.id)}
                aria-pressed={theme === opt.id}
                className={`py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                  theme === opt.id
                    ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
          {user ? (
            <button
              type="button"
              onClick={() => handleNavigate('account')}
              className="w-full text-left py-1.5 hover:underline cursor-pointer"
            >
              <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                {userProfile?.displayName || user.displayName || 'Signed In'}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate font-mono">
                {userSecurity?.totpEnabled
                  ? mfaSessionVerified
                    ? 'MFA Verified'
                    : 'MFA Locked'
                  : isAdmin
                  ? 'Admin'
                  : 'Reviewer'}
              </p>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSignIn}
              className="w-full py-2 px-3 text-xs font-semibold text-slate-900 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 cursor-pointer min-h-[38px]"
            >
              Sign In with Google
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-x-clip">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:px-4 focus:py-2 focus:bg-[#1a56db] focus:text-white focus:text-xs focus:font-semibold"
      >
        Skip to main content
      </a>

      {/* Desktop Fixed Sidebar (256px) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 z-30">
        {renderSidebarContent()}
      </aside>

      {/* Mobile / Tablet Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 h-full z-10">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Top Header Bar (56px — strictly <= 15% mobile viewport height) */}
        <header className="sticky top-0 z-20 h-14 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white cursor-pointer min-w-[44px] min-h-[44px] flex items-center justify-center"
            >
              <Menu className="w-5 h-5" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-slate-500 dark:text-slate-400 whitespace-nowrap">
                {dossierProfile.targetCompany} Brief
              </span>
              <span className="hidden sm:inline text-slate-400" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-950 dark:text-white truncate">
                {activeNavMeta.breadcrumb}
              </span>
            </nav>
          </div>

          <button
            type="button"
            onClick={handleExportPdf}
            disabled={exportingPdf}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-[#1a56db] hover:bg-[#1646b3] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px]"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            {exportingPdf ? 'Exporting...' : 'Export PDF'}
          </button>
        </header>

        {/* Active Section Viewport */}
        <main
          id="main-content"
          className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-[1280px] w-full mx-auto"
        >
          {activeSection === 'overview' && (
            <OverviewSection
              profile={dossierProfile}
              isDark={isDark}
              orgLens={orgLens}
              onChangeOrgLens={setOrgLens}
              onNavigate={handleNavigate}
              onOpenArtifact={handleOpenArtifact}
              onExportPdf={handleExportPdf}
              onExportTxt={handleExportTxt}
            />
          )}

          {activeSection === 'rubric' && (
            <HiringRubricSection
              user={user}
              isAdmin={isAdmin}
              savedFeedback={savedFeedback}
              onSignIn={handleSignIn}
              onSubmitFeedback={handleSubmitFeedback}
              onDeleteFeedback={handleDeleteFeedback}
              onSubmitInquiry={handleSubmitInquiry}
            />
          )}

          {activeSection === 'impact' && (
            <ImpactSection
              items={allDossierItems}
              isDark={isDark}
              onNavigate={handleNavigate}
              onOpenArtifact={handleOpenArtifact}
            />
          )}

          {activeSection === 'expertise' && (
            <ExpertiseSection
              isDark={isDark}
              initialArtifact={selectedArtifact}
              onInspectCode={(artifactName) =>
                logEvent('code_inspect', 'expertise', `Inspected ${artifactName}`)
              }
            />
          )}

          {activeSection === 'neurocore' && (
            <NeuroCoreLabSection
              isDark={isDark}
              onSimulatorRun={(label) => logEvent('simulator_run', 'neurocore', label)}
            />
          )}

          {activeSection === 'analytics' && (
            <AnalyticsSection
              events={combinedEvents}
              inquiries={inquiries}
              savedFeedback={savedFeedback}
              isDark={isDark}
              user={user}
              isAdmin={isAdmin}
              loading={analyticsLoading}
              onSignIn={handleSignIn}
              onSeedSampleEvents={handleSeedSampleEvents}
              onUpdateInquiryStatus={handleUpdateInquiryStatus}
            />
          )}

          {activeSection === 'account' && (
            <AccountSection
              user={user}
              isAdmin={isAdmin}
              userProfile={userProfile}
              userSecurity={userSecurity}
              mfaSessionVerified={mfaSessionVerified}
              dossierProfile={dossierProfile}
              dossierItems={allDossierItems}
              theme={theme}
              onSignIn={handleSignIn}
              onSignOut={handleSignOut}
              onSaveUserProfile={handleSaveUserProfile}
              onEnableMfa={handleEnableMfa}
              onDisableMfa={handleDisableMfa}
              onConsumeBackupCode={handleConsumeBackupCode}
              onMarkMfaVerified={() => {
                setMfaSessionVerified(true);
                showToast('MFA verified for this session.');
              }}
              onSaveDossierProfile={handleSaveDossierProfile}
              onAddDossierItem={handleAddDossierItem}
              onDeleteDossierItem={handleDeleteDossierItem}
            />
          )}
        </main>

        {/* Quiet Footer */}
        <footer className="px-4 sm:px-6 lg:px-8 py-5 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 flex flex-col sm:flex-row sm:items-center justify-between gap-2 max-w-[1280px] w-full mx-auto">
          <span>
            {dossierProfile.candidateName} · AikoInfinity · Lab7zero · GeoPollobDynamics · Prepared for{' '}
            {dossierProfile.targetCompany}
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-900 dark:hover:text-white underline"
            >
              GitHub Repository
            </a>
            <button
              type="button"
              onClick={handleExportPdf}
              className="hover:text-slate-900 dark:hover:text-white underline cursor-pointer"
            >
              Download PDF
            </button>
            <button
              type="button"
              onClick={handleExportTxt}
              className="hover:text-slate-900 dark:hover:text-white underline cursor-pointer"
            >
              Summary (.txt)
            </button>
          </div>
        </footer>
      </div>

      {/* Transient Accessible Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 text-xs font-semibold border shadow-md max-w-sm ${
            toast.tone === 'error'
              ? 'bg-red-700 text-white border-red-800'
              : 'bg-slate-950 text-white border-slate-800 dark:bg-white dark:text-slate-950 dark:border-slate-200'
          }`}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}
