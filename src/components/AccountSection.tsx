import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  Plus,
  ShieldCheck,
  ShieldOff,
  Trash2,
} from 'lucide-react';
import {
  DossierItemData,
  DossierProfileData,
  ThemeMode,
} from '../data/dossierDefaults';
import {
  createTotpEnrollment,
  getCurrentTotpPreview,
  matchBackupCode,
  TotpEnrollmentBundle,
  verifyTotpToken,
} from '../lib/totp';

export interface UserProfileRecord {
  displayName: string;
  roleTitle: string;
  organization: string;
  preferredTheme: ThemeMode;
  mfaEnabled: boolean;
}

export interface UserSecurityRecord {
  email: string;
  totpEnabled: boolean;
  totpSecret: string;
  backupCodeHashes: string[];
}

interface AccountSectionProps {
  user: User | null;
  isAdmin: boolean;
  userProfile: UserProfileRecord | null;
  userSecurity: UserSecurityRecord | null;
  mfaSessionVerified: boolean;
  dossierProfile: DossierProfileData;
  dossierItems: DossierItemData[];
  theme: ThemeMode;
  onSignIn: () => void;
  onSignOut: () => void;
  onSaveUserProfile: (data: {
    displayName: string;
    roleTitle: string;
    organization: string;
    preferredTheme: ThemeMode;
  }) => Promise<void>;
  onEnableMfa: (secretBase32: string, backupCodeHashes: string[]) => Promise<void>;
  onDisableMfa: () => Promise<void>;
  onConsumeBackupCode: (remainingHashes: string[]) => Promise<void>;
  onMarkMfaVerified: () => void;
  onSaveDossierProfile: (data: DossierProfileData) => Promise<void>;
  onAddDossierItem: (item: Omit<DossierItemData, 'id' | 'isDefault'>) => Promise<void>;
  onDeleteDossierItem: (id: string) => Promise<void>;
}

export const AccountSection: React.FC<AccountSectionProps> = ({
  user,
  isAdmin,
  userProfile,
  userSecurity,
  mfaSessionVerified,
  dossierProfile,
  dossierItems,
  theme,
  onSignIn,
  onSignOut,
  onSaveUserProfile,
  onEnableMfa,
  onDisableMfa,
  onConsumeBackupCode,
  onMarkMfaVerified,
  onSaveDossierProfile,
  onAddDossierItem,
  onDeleteDossierItem,
}) => {
  // User profile form
  const [displayName, setDisplayName] = useState(userProfile?.displayName || user?.displayName || '');
  const [roleTitle, setRoleTitle] = useState(userProfile?.roleTitle || 'Hiring Reviewer');
  const [organization, setOrganization] = useState(userProfile?.organization || 'Google LLC');
  const [preferredTheme, setPreferredTheme] = useState<ThemeMode>(userProfile?.preferredTheme || theme);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');

  // MFA enrollment / challenge state
  const [enrollment, setEnrollment] = useState<TotpEnrollmentBundle | null>(null);
  const [enrollCode, setEnrollCode] = useState('');
  const [enrollErr, setEnrollErr] = useState('');
  const [challengeCode, setChallengeCode] = useState('');
  const [challengeErr, setChallengeErr] = useState('');
  const [showPreviewCode, setShowPreviewCode] = useState(false);
  const [previewTick, setPreviewTick] = useState(0);
  const [savedBackupCodes, setSavedBackupCodes] = useState<string[] | null>(null);
  const [mfaBusy, setMfaBusy] = useState(false);

  // Admin dossier editor state
  const [editDossier, setEditDossier] = useState<DossierProfileData>(dossierProfile);
  const [dossierSaving, setDossierSaving] = useState(false);
  const [dossierMsg, setDossierMsg] = useState('');

  // New dossier item form
  const [newCategory, setNewCategory] = useState<'career' | 'project' | 'leadership'>('project');
  const [newTitle, setNewTitle] = useState('');
  const [newOrg, setNewOrg] = useState('');
  const [newPeriod, setNewPeriod] = useState('2026');
  const [newMetric, setNewMetric] = useState('');
  const [newScore, setNewScore] = useState(90);
  const [newDomain, setNewDomain] = useState('');
  const [newSummary, setNewSummary] = useState('');
  const [addingItem, setAddingItem] = useState(false);

  useEffect(() => {
    if (userProfile) {
      setDisplayName(userProfile.displayName);
      setRoleTitle(userProfile.roleTitle);
      setOrganization(userProfile.organization);
      setPreferredTheme(userProfile.preferredTheme);
    } else if (user) {
      setDisplayName(user.displayName || 'Authenticated User');
    }
  }, [userProfile, user]);

  useEffect(() => {
    setEditDossier(dossierProfile);
  }, [dossierProfile]);

  useEffect(() => {
    if (!showPreviewCode) return;
    const id = window.setInterval(() => setPreviewTick((t) => t + 1), 1000);
    return () => window.clearInterval(id);
  }, [showPreviewCode]);

  const mfaEnrolled = Boolean(userSecurity?.totpEnabled && userSecurity.totpSecret);
  const canEditProtected = !mfaEnrolled || mfaSessionVerified;

  const activeSecretForPreview = enrollment?.secretBase32 || userSecurity?.totpSecret || '';
  const livePreview =
    showPreviewCode && activeSecretForPreview
      ? getCurrentTotpPreview(activeSecretForPreview)
      : null;
  void previewTick;

  if (!user) {
    return (
      <section className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 max-w-2xl">
        <h1 className="text-2xl font-bold text-slate-950 dark:text-white">
          Authentication, MFA &amp; Content Management
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed hc-muted">
          Sign in with your verified Google account to manage your personalized reviewer profile, enroll RFC 6238 Multi-Factor Authentication (Google Authenticator, 1Password, Authy), stream real-time Firestore analytics, or update proposal content (admin).
        </p>
        <div className="mt-6">
          <button
            type="button"
            onClick={onSignIn}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 cursor-pointer min-h-[44px]"
          >
            <KeyRound className="w-4 h-4" aria-hidden="true" />
            Sign In with Google
          </button>
        </div>
      </section>
    );
  }

  const handleStartEnrollment = async () => {
    setEnrollErr('');
    setSavedBackupCodes(null);
    const bundle = await createTotpEnrollment(user.email || user.uid);
    setEnrollment(bundle);
    setEnrollCode('');
  };

  const handleConfirmEnrollment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!enrollment) return;
    setEnrollErr('');
    if (!verifyTotpToken(enrollment.secretBase32, enrollCode)) {
      setEnrollErr('Invalid 6-digit code. Check your authenticator clock and try again.');
      return;
    }
    setMfaBusy(true);
    try {
      await onEnableMfa(enrollment.secretBase32, enrollment.backupCodeHashes);
      setSavedBackupCodes(enrollment.backupCodes);
      setEnrollment(null);
      setEnrollCode('');
      onMarkMfaVerified();
    } catch (err) {
      setEnrollErr(err instanceof Error ? err.message : 'Failed to enable MFA.');
    } finally {
      setMfaBusy(false);
    }
  };

  const handleVerifyChallenge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userSecurity) return;
    setChallengeErr('');
    const raw = challengeCode.trim();

    if (/^\d{6}$/.test(raw.replace(/\s+/g, ''))) {
      if (verifyTotpToken(userSecurity.totpSecret, raw)) {
        setChallengeCode('');
        onMarkMfaVerified();
        return;
      }
    }

    // Fallback: check single-use SHA-256 hashed backup recovery code
    const backupCheck = await matchBackupCode(raw, userSecurity.backupCodeHashes || []);
    if (backupCheck.matched) {
      setMfaBusy(true);
      try {
        await onConsumeBackupCode(backupCheck.remainingHashes);
        setChallengeCode('');
        onMarkMfaVerified();
      } finally {
        setMfaBusy(false);
      }
      return;
    }

    setChallengeErr('Code rejected. Enter a valid 6-digit TOTP code or unused recovery code.');
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg('');
    setProfileSaving(true);
    try {
      await onSaveUserProfile({
        displayName: displayName.trim().slice(0, 100) || 'User',
        roleTitle: roleTitle.trim().slice(0, 120) || 'Reviewer',
        organization: organization.trim().slice(0, 120) || 'Google LLC',
        preferredTheme,
      });
      setProfileMsg('Profile saved to Firestore.');
    } finally {
      setProfileSaving(false);
    }
  };

  const handleDossierSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setDossierMsg('');
    setDossierSaving(true);
    try {
      await onSaveDossierProfile(editDossier);
      setDossierMsg('Executive dossier updated live and synced to PDF exporter.');
    } finally {
      setDossierSaving(false);
    }
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newOrg.trim() || !newMetric.trim() || newSummary.trim().length < 5) {
      return;
    }
    setAddingItem(true);
    try {
      await onAddDossierItem({
        category: newCategory,
        title: newTitle.trim().slice(0, 140),
        organization: newOrg.trim().slice(0, 120),
        period: newPeriod.trim().slice(0, 60),
        impactMetric: newMetric.trim().slice(0, 80),
        impactValue: Math.max(0, Math.min(100, Number(newScore) || 0)),
        summary: newSummary.trim().slice(0, 800),
        domain: (newDomain.trim() || 'Applied ML').slice(0, 80),
        sortOrder: dossierItems.length + 1,
        isPublic: true,
      });
      setNewTitle('');
      setNewOrg('');
      setNewMetric('');
      setNewDomain('');
      setNewSummary('');
    } finally {
      setAddingItem(false);
    }
  };

  const customFirestoreItems = dossierItems.filter((it) => !it.isDefault);

  return (
    <div className="space-y-8">
      {/* Account Summary */}
      <section className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-blue-700 dark:text-blue-400">
              {isAdmin ? 'Admin / Dossier Owner' : 'Verified Reviewer'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{user.email}</span>
            <span aria-hidden="true">·</span>
            <span>
              MFA:{' '}
              <strong className={mfaEnrolled ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}>
                {mfaEnrolled ? (mfaSessionVerified ? 'Verified' : 'Locked') : 'Not Enrolled'}
              </strong>
            </span>
          </div>
          <h1 className="mt-1.5 text-2xl font-bold text-slate-950 dark:text-white">
            {displayName || user.displayName || 'Account & Security'}
          </h1>
        </div>

        <button
          type="button"
          onClick={onSignOut}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-900 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 cursor-pointer whitespace-nowrap min-h-[40px]"
        >
          <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
          Sign Out
        </button>
      </section>

      {/* MFA Section (RFC 6238 TOTP) */}
      <section className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-950 dark:text-white">
              01. Multi-Factor Authentication (TOTP · RFC 6238)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 max-w-2xl hc-muted">
              Protect profile preferences and executive dossier edits with a 6-digit rotating code from Google Authenticator, 1Password, or Authy. Secrets and SHA-256 backup code hashes are isolated inside your owner-only Firestore security subcollection.
            </p>
          </div>
          {mfaEnrolled && mfaSessionVerified && (
            <button
              type="button"
              onClick={onDisableMfa}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-800 hover:bg-red-100 cursor-pointer whitespace-nowrap shrink-0"
            >
              <ShieldOff className="w-3.5 h-3.5" aria-hidden="true" />
              Disable MFA
            </button>
          )}
        </div>

        {/* Challenge Gate if enrolled and not yet verified this session */}
        {mfaEnrolled && !mfaSessionVerified && (
          <form
            onSubmit={handleVerifyChallenge}
            className="p-5 bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800 space-y-3 max-w-md"
          >
            <p className="text-xs font-bold text-amber-900 dark:text-amber-200">
              Second-Factor Verification Required
            </p>
            <p className="text-xs text-amber-800 dark:text-amber-300">
              Enter the current 6-digit authenticator code (or a recovery code like XXXX-XXXX) to unlock protected profile and dossier edits.
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={challengeCode}
                onChange={(e) => setChallengeCode(e.target.value)}
                placeholder="123456 or XXXX-XXXX"
                aria-label="MFA verification code"
                className="flex-1 px-3 py-2 text-sm font-mono bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
              />
              <button
                type="submit"
                disabled={mfaBusy}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 cursor-pointer whitespace-nowrap"
              >
                Verify
              </button>
            </div>
            {challengeErr && (
              <p className="text-xs text-red-700 dark:text-red-400" role="alert">
                {challengeErr}
              </p>
            )}
            <button
              type="button"
              onClick={() => setShowPreviewCode((v) => !v)}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 dark:text-slate-400 hover:underline cursor-pointer"
            >
              {showPreviewCode ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
              {showPreviewCode ? 'Hide live reference token' : 'Show live reference token (testing without phone)'}
            </button>
            {livePreview && (
              <p className="text-xs font-mono text-slate-800 dark:text-slate-200 tabular-nums">
                Current RFC 6238 code: <strong>{livePreview.code}</strong> ({livePreview.secondsRemaining}s remaining)
              </p>
            )}
          </form>
        )}

        {/* Active & Verified Notice */}
        {mfaEnrolled && mfaSessionVerified && (
          <div className="p-4 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-800 flex items-center gap-3 text-xs text-emerald-900 dark:text-emerald-200">
            <ShieldCheck className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
            <span>
              Multi-factor authentication is active and verified for this session.{' '}
              <span className="font-mono tabular-nums">
                ({userSecurity?.backupCodeHashes?.length ?? 0} unused recovery codes remaining)
              </span>
            </span>
          </div>
        )}

        {/* Recovery codes shown once right after enrollment */}
        {savedBackupCodes && (
          <div className="p-5 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700">
            <p className="text-xs font-bold text-slate-900 dark:text-white">
              Save Your Single-Use Recovery Codes
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              These codes are displayed only once. Only their SHA-256 hashes are stored in Firestore.
            </p>
            <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-xs tabular-nums">
              {savedBackupCodes.map((c) => (
                <div
                  key={c}
                  className="px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 text-center"
                >
                  {c}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Enrollment Flow */}
        {!mfaEnrolled && !enrollment && (
          <div>
            <button
              type="button"
              onClick={handleStartEnrollment}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 cursor-pointer min-h-[40px]"
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              Set Up Authenticator App (TOTP)
            </button>
          </div>
        )}

        {enrollment && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="md:col-span-4 flex flex-col items-start">
              <img
                src={enrollment.qrDataUrl}
                alt="Scan this QR code with Google Authenticator or 1Password"
                className="w-44 h-44 border border-slate-300 bg-white p-1"
              />
              <p className="mt-2 text-[11px] font-mono text-slate-500 dark:text-slate-400 break-all">
                Secret: {enrollment.secretBase32}
              </p>
            </div>
            <form onSubmit={handleConfirmEnrollment} className="md:col-span-8 space-y-3 max-w-md">
              <p className="text-xs font-semibold text-slate-900 dark:text-white">
                Step 1: Scan the QR code with your authenticator app.
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Step 2: Enter the generated 6-digit code below to activate MFA and generate recovery codes.
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={enrollCode}
                  onChange={(e) => setEnrollCode(e.target.value)}
                  placeholder="6-digit code"
                  className="flex-1 px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  disabled={mfaBusy}
                  className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 cursor-pointer whitespace-nowrap"
                >
                  {mfaBusy ? 'Activating...' : 'Confirm & Enable'}
                </button>
                <button
                  type="button"
                  onClick={() => setEnrollment(null)}
                  className="px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
              {enrollErr && (
                <p className="text-xs text-red-700 dark:text-red-400" role="alert">
                  {enrollErr}
                </p>
              )}
              <button
                type="button"
                onClick={() => setShowPreviewCode((v) => !v)}
                className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 hover:underline cursor-pointer"
              >
                {showPreviewCode ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                {showPreviewCode ? 'Hide reference token' : 'Show live reference token (testing without phone)'}
              </button>
              {livePreview && (
                <p className="text-xs font-mono text-slate-800 dark:text-slate-200 tabular-nums">
                  Current RFC 6238 code: <strong>{livePreview.code}</strong> ({livePreview.secondsRemaining}s remaining)
                </p>
              )}
            </form>
          </div>
        )}
      </section>

      {/* Personal Profile Settings */}
      <section className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
        <h2 className="text-base font-bold text-slate-950 dark:text-white">
          02. Personal Profile &amp; Accessibility Preferences
        </h2>
        <form onSubmit={handleProfileSave} className="mt-4 space-y-4 max-w-2xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prof-name" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Display Name
              </label>
              <input
                id="prof-name"
                type="text"
                maxLength={100}
                disabled={!canEditProtected}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white disabled:opacity-50"
              />
            </div>
            <div>
              <label htmlFor="prof-role" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Role / Title
              </label>
              <input
                id="prof-role"
                type="text"
                maxLength={120}
                disabled={!canEditProtected}
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white disabled:opacity-50"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prof-org" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Organization
              </label>
              <input
                id="prof-org"
                type="text"
                maxLength={120}
                disabled={!canEditProtected}
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white disabled:opacity-50"
              />
            </div>
            <div>
              <label htmlFor="prof-theme" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Default Contrast Theme
              </label>
              <select
                id="prof-theme"
                disabled={!canEditProtected}
                value={preferredTheme}
                onChange={(e) => setPreferredTheme(e.target.value as ThemeMode)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white disabled:opacity-50"
              >
                <option value="light">Crisp Light (WCAG AA+)</option>
                <option value="dark">High-Contrast Slate Dark</option>
                <option value="high-contrast">Maximum Contrast (WCAG AAA)</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="submit"
              disabled={!canEditProtected || profileSaving}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 cursor-pointer min-h-[40px]"
            >
              {profileSaving ? 'Saving...' : 'Save Profile'}
            </button>
            {profileMsg && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                {profileMsg}
              </span>
            )}
          </div>
        </form>
      </section>

      {/* Admin-Only Live Dossier Content Manager */}
      {isAdmin && (
        <>
          <section className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
            <h2 className="text-base font-bold text-slate-950 dark:text-white">
              03. Edit Executive Proposal Brief (Admin)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 mb-4 hc-muted">
              Changes persist to Firestore and update both the live dashboard and the downloadable PDF dossier immediately.
            </p>
            <form onSubmit={handleDossierSave} className="space-y-4 max-w-3xl">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="dos-role" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Target Role
                  </label>
                  <input
                    id="dos-role"
                    type="text"
                    maxLength={120}
                    disabled={!canEditProtected}
                    value={editDossier.targetRole}
                    onChange={(e) => setEditDossier({ ...editDossier, targetRole: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white disabled:opacity-50"
                  />
                </div>
                <div>
                  <label htmlFor="dos-team" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Target Google Team
                  </label>
                  <input
                    id="dos-team"
                    type="text"
                    maxLength={140}
                    disabled={!canEditProtected}
                    value={editDossier.targetTeam}
                    onChange={(e) => setEditDossier({ ...editDossier, targetTeam: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white disabled:opacity-50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="dos-loc" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Location
                  </label>
                  <input
                    id="dos-loc"
                    type="text"
                    maxLength={100}
                    disabled={!canEditProtected}
                    value={editDossier.location}
                    onChange={(e) => setEditDossier({ ...editDossier, location: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white disabled:opacity-50"
                  />
                </div>
                <div>
                  <label htmlFor="dos-avail" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Availability
                  </label>
                  <input
                    id="dos-avail"
                    type="text"
                    maxLength={80}
                    disabled={!canEditProtected}
                    value={editDossier.availability}
                    onChange={(e) => setEditDossier({ ...editDossier, availability: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white disabled:opacity-50"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="dos-head" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Proposal Headline
                </label>
                <input
                  id="dos-head"
                  type="text"
                  maxLength={220}
                  disabled={!canEditProtected}
                  value={editDossier.headline}
                  onChange={(e) => setEditDossier({ ...editDossier, headline: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white disabled:opacity-50"
                />
              </div>

              <div>
                <label htmlFor="dos-sum" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Executive Summary
                </label>
                <textarea
                  id="dos-sum"
                  rows={3}
                  maxLength={2000}
                  disabled={!canEditProtected}
                  value={editDossier.executiveSummary}
                  onChange={(e) =>
                    setEditDossier({ ...editDossier, executiveSummary: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white disabled:opacity-50"
                />
              </div>

              <div>
                <label htmlFor="dos-thesis" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Strategic Thesis
                </label>
                <textarea
                  id="dos-thesis"
                  rows={2}
                  maxLength={1000}
                  disabled={!canEditProtected}
                  value={editDossier.coreThesis}
                  onChange={(e) => setEditDossier({ ...editDossier, coreThesis: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white disabled:opacity-50"
                />
              </div>

              <div className="flex items-center gap-4">
                <button
                  type="submit"
                  disabled={!canEditProtected || dossierSaving}
                  className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 cursor-pointer min-h-[40px]"
                >
                  {dossierSaving ? 'Publishing...' : 'Publish Dossier Update'}
                </button>
                {dossierMsg && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    {dossierMsg}
                  </span>
                )}
              </div>
            </form>
          </section>

          {/* Add Custom Career / Project / Leadership Record */}
          <section className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
            <h2 className="text-base font-bold text-slate-950 dark:text-white">
              04. Add Career Milestone, Project, or Leadership Record
            </h2>

            <form onSubmit={handleAddItem} className="space-y-4 max-w-3xl">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="ni-cat" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Category
                  </label>
                  <select
                    id="ni-cat"
                    disabled={!canEditProtected}
                    value={newCategory}
                    onChange={(e) =>
                      setNewCategory(e.target.value as 'career' | 'project' | 'leadership')
                    }
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  >
                    <option value="project">Project Impact</option>
                    <option value="career">Career Milestone</option>
                    <option value="leadership">Leadership</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="ni-period" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Period
                  </label>
                  <input
                    id="ni-period"
                    type="text"
                    required
                    maxLength={60}
                    disabled={!canEditProtected}
                    value={newPeriod}
                    onChange={(e) => setNewPeriod(e.target.value)}
                    placeholder="2025 – 2026"
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label htmlFor="ni-score" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Impact Score (0–100)
                  </label>
                  <input
                    id="ni-score"
                    type="number"
                    min={0}
                    max={100}
                    required
                    disabled={!canEditProtected}
                    value={newScore}
                    onChange={(e) => setNewScore(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="ni-title" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Title
                  </label>
                  <input
                    id="ni-title"
                    type="text"
                    required
                    maxLength={140}
                    disabled={!canEditProtected}
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g., Distributed Second-Order Training Engine"
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label htmlFor="ni-org" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Organization
                  </label>
                  <input
                    id="ni-org"
                    type="text"
                    required
                    maxLength={120}
                    disabled={!canEditProtected}
                    value={newOrg}
                    onChange={(e) => setNewOrg(e.target.value)}
                    placeholder="e.g., Research Portfolio"
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="ni-metric" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Headline KPI / Outcome
                  </label>
                  <input
                    id="ni-metric"
                    type="text"
                    required
                    maxLength={80}
                    disabled={!canEditProtected}
                    value={newMetric}
                    onChange={(e) => setNewMetric(e.target.value)}
                    placeholder="e.g., −38% step latency"
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label htmlFor="ni-domain" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Domain
                  </label>
                  <input
                    id="ni-domain"
                    type="text"
                    maxLength={80}
                    disabled={!canEditProtected}
                    value={newDomain}
                    onChange={(e) => setNewDomain(e.target.value)}
                    placeholder="e.g., Large-Scale ML Systems"
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="ni-sum" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Summary
                </label>
                <textarea
                  id="ni-sum"
                  rows={2}
                  required
                  minLength={5}
                  maxLength={800}
                  disabled={!canEditProtected}
                  value={newSummary}
                  onChange={(e) => setNewSummary(e.target.value)}
                  placeholder="Describe concrete engineering action, mechanism, and measurable result..."
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              <button
                type="submit"
                disabled={!canEditProtected || addingItem}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 cursor-pointer min-h-[40px]"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                {addingItem ? 'Adding...' : 'Add Record to Firestore'}
              </button>
            </form>

            {customFirestoreItems.length > 0 && (
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Custom Saved Records ({customFirestoreItems.length})
                </h3>
                <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800">
                  {customFirestoreItems.map((it) => (
                    <div
                      key={it.id}
                      className="px-4 py-2.5 flex items-center justify-between gap-4 text-xs"
                    >
                      <div className="min-w-0">
                        <span className="font-semibold text-slate-900 dark:text-white truncate block">
                          {it.title}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400 capitalize">
                          {it.category} · {it.impactMetric}
                        </span>
                      </div>
                      <button
                        type="button"
                        disabled={!canEditProtected}
                        onClick={() => onDeleteDossierItem(it.id)}
                        aria-label={`Delete ${it.title}`}
                        className="p-1.5 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-40 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
};
