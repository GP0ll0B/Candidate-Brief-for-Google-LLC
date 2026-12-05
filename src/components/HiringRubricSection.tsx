import React, { useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  Bookmark,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Lock,
  Mail,
  Send,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  CandidateDecision,
  GITHUB_PAGES_URL,
  GITHUB_REPO_URL,
  INTERVIEW_LOOPS,
  RUBRIC_DIMENSIONS,
} from '../data/dossierDefaults';

export interface FeedbackRecord {
  id: string;
  ownerId: string;
  interviewerName: string;
  interviewerEmail: string;
  overallRating: number;
  decision: CandidateDecision;
  technicalDepth: number;
  problemSolving: number;
  leadership: number;
  googleyness: number;
  notes: string;
  timestampMs: number;
}

interface HiringRubricSectionProps {
  user: User | null;
  isAdmin: boolean;
  savedFeedback: FeedbackRecord[];
  onSignIn: () => void;
  onSubmitFeedback: (payload: {
    interviewerName: string;
    interviewerEmail: string;
    overallRating: number;
    decision: CandidateDecision;
    technicalDepth: number;
    problemSolving: number;
    leadership: number;
    googleyness: number;
    notes: string;
  }) => Promise<void>;
  onDeleteFeedback: (id: string) => Promise<void>;
  onSubmitInquiry: (payload: {
    senderName: string;
    senderEmail: string;
    organization: string;
    roleScope: string;
    message: string;
  }) => Promise<void>;
}

const DECISION_LABELS: Record<CandidateDecision, string> = {
  none: 'No decision yet',
  shortlisted: 'Shortlisted',
  references: 'References requested',
  rejected: 'Not moving forward',
};

export const HiringRubricSection: React.FC<HiringRubricSectionProps> = ({
  user,
  isAdmin,
  savedFeedback,
  onSignIn,
  onSubmitFeedback,
  onDeleteFeedback,
  onSubmitInquiry,
}) => {
  // Interactive rubric scores
  const [scores, setScores] = useState({
    technicalDepth: 5,
    problemSolving: 5,
    leadership: 4,
    googleyness: 5,
  });
  const [dimensionNotes, setDimensionNotes] = useState<Record<string, string>>({
    technicalDepth: '',
    problemSolving: '',
    leadership: '',
    googleyness: '',
  });
  const [decision, setDecision] = useState<CandidateDecision>('none');
  const [interviewerName, setInterviewerName] = useState(user?.displayName || '');
  const [overallRating, setOverallRating] = useState(5);
  const [summaryNotes, setSummaryNotes] = useState('');
  const [savingFeedback, setSavingFeedback] = useState(false);
  const [feedbackStatus, setFeedbackStatus] = useState<{ ok: boolean; text: string } | null>(null);

  // Accordion loop state
  const [openLoop, setOpenLoop] = useState<number>(0);

  // Schedule interview form
  const [senderName, setSenderName] = useState(user?.displayName || '');
  const [organization, setOrganization] = useState('Google LLC');
  const [roleScope, setRoleScope] = useState('Lead Data Scientist & AI Researcher');
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [savingInquiry, setSavingInquiry] = useState(false);
  const [inquiryStatus, setInquiryStatus] = useState<{ ok: boolean; text: string } | null>(null);

  const [copiedHc, setCopiedHc] = useState(false);

  const averageRubric = useMemo(() => {
    const sum =
      scores.technicalDepth +
      scores.problemSolving +
      scores.leadership +
      scores.googleyness;
    return (sum / 4).toFixed(2);
  }, [scores]);

  const handleCopyHcSummary = async () => {
    const overallLabels: Record<number, string> = {
      5: '5 — Strong hire',
      4: '4 — Hire',
      3: '3 — Leaning / Mixed',
      2: '2 — No hire',
      1: '1 — Strong no hire',
    };

    const dimLines = RUBRIC_DIMENSIONS.map((d) => {
      const note = dimensionNotes[d.key]?.trim();
      return `- ${d.label}: ${scores[d.key]}/5${note ? ` — ${note}` : ''}`;
    }).join('\n');

    const packet = [
      'GOOGLE HIRING COMMITTEE PACKET SUMMARY',
      'Candidate: Gazi Pollob Hussain',
      'Target Role: Lead Data Scientist & AI Researcher (L6 Calibration)',
      'Affiliation: AikoInfinity · Lab7zero · GeoPollobDynamics',
      `Evaluator: ${(interviewerName || user?.displayName || 'Unassigned Reviewer').trim()}`,
      `Overall Recommendation: ${overallLabels[overallRating] || `${overallRating}/5`}`,
      `Decision Signal: ${DECISION_LABELS[decision]}`,
      `Rubric Average: ${averageRubric} / 5.00`,
      '',
      'Structured Rubric Scores:',
      dimLines,
      '',
      summaryNotes.trim() ? `Written Notes:\n${summaryNotes.trim()}\n` : '',
      'Verified Benchmark Invariants (GPH-NeuroCore v5.0):',
      '- Spectral Condition Number: 50.0 -> 9.167 (-81.7%)',
      '- Omnimodal Skew Ratio: 45.0 -> 2.5 (-94.4%)',
      '- Hardware Interlock Latency: <5 ns / <10 ns (LOG-401 SPD gate)',
      '- Quantum Mean Fidelity: 0.4072 -> 0.8545 (+109.8%)',
      '- Titan-GPH Pre-Emission Trust Floor: T >= 0.946',
      '',
      `Live Dossier: ${GITHUB_PAGES_URL}`,
      `Source Repository: ${GITHUB_REPO_URL}`,
    ]
      .filter((line) => line !== undefined)
      .join('\n')
      .replace(/\n{3,}/g, '\n\n');

    try {
      await navigator.clipboard.writeText(packet);
      setCopiedHc(true);
      setTimeout(() => setCopiedHc(false), 2000);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  const handleSaveFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email) return;
    setFeedbackStatus(null);

    const combinedDimensionNotes = RUBRIC_DIMENSIONS.map((d) => {
      const txt = dimensionNotes[d.key]?.trim();
      return txt ? `[${d.label}: ${scores[d.key]}/5] ${txt}` : '';
    })
      .filter(Boolean)
      .join(' | ');

    const finalNotes = [summaryNotes.trim(), combinedDimensionNotes]
      .filter(Boolean)
      .join(' — ')
      .slice(0, 2000);

    const cleanName = (interviewerName || user.displayName || '').trim();
    if (cleanName.length < 2 || finalNotes.length < 5) {
      setFeedbackStatus({
        ok: false,
        text: 'Enter your name and at least 5 characters of rubric or summary notes.',
      });
      return;
    }

    setSavingFeedback(true);
    try {
      await onSubmitFeedback({
        interviewerName: cleanName.slice(0, 100),
        interviewerEmail: user.email.slice(0, 160),
        overallRating,
        decision,
        technicalDepth: scores.technicalDepth,
        problemSolving: scores.problemSolving,
        leadership: scores.leadership,
        googleyness: scores.googleyness,
        notes: finalNotes,
      });
      setSummaryNotes('');
      setDimensionNotes({
        technicalDepth: '',
        problemSolving: '',
        leadership: '',
        googleyness: '',
      });
      setFeedbackStatus({ ok: true, text: 'Rubric evaluation saved to Firestore.' });
    } catch (err) {
      setFeedbackStatus({
        ok: false,
        text: err instanceof Error ? err.message : 'Unable to save feedback.',
      });
    } finally {
      setSavingFeedback(false);
    }
  };

  const handleSaveInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email) return;
    setInquiryStatus(null);

    const cleanName = (senderName || user.displayName || '').trim();
    const cleanOrg = organization.trim();
    const cleanRole = roleScope.trim();
    const cleanMsg = inquiryMessage.trim();

    if (cleanName.length < 2 || cleanOrg.length < 2 || cleanMsg.length < 10) {
      setInquiryStatus({
        ok: false,
        text: 'Please complete all fields (message must be at least 10 characters).',
      });
      return;
    }

    setSavingInquiry(true);
    try {
      await onSubmitInquiry({
        senderName: cleanName.slice(0, 100),
        senderEmail: user.email.slice(0, 160),
        organization: cleanOrg.slice(0, 120),
        roleScope: cleanRole.slice(0, 120),
        message: cleanMsg.slice(0, 1500),
      });
      setInquiryMessage('');
      setInquiryStatus({
        ok: true,
        text: 'Interview request saved to Firestore and logged as a conversion event.',
      });
    } catch (err) {
      setInquiryStatus({
        ok: false,
        text: err instanceof Error ? err.message : 'Unable to save interview request.',
      });
    } finally {
      setSavingInquiry(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-950 dark:text-white">
            Hiring Rubric, Interview Loops &amp; Decision Tools
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-3xl hc-muted">
            Structured 4-attribute Google evaluation rubric, 210-minute interview loop agenda, and Firestore-backed interviewer feedback and scheduling.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4 shrink-0">
          <div className="sm:text-right">
            <p className="text-xs text-slate-500 dark:text-slate-400">Live Rubric Average</p>
            <p className="text-2xl font-extrabold font-mono tabular-nums text-[#1a56db] dark:text-[#60a5fa]">
              {averageRubric} / 5.00
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyHcSummary}
            className="no-print inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-900 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 whitespace-nowrap cursor-pointer min-h-[40px]"
          >
            {copiedHc ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                Copied HC Summary
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                Copy HC Summary
              </>
            )}
          </button>
        </div>
      </section>

      {/* 4-Attribute Google Hiring Rubric */}
      <section className="space-y-4">
        <h2 className="text-base font-bold text-slate-950 dark:text-white">
          01. Interactive Structured Hiring Rubric
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {RUBRIC_DIMENSIONS.map((dim) => {
            const current = scores[dim.key];
            return (
              <article
                key={dim.key}
                className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-2.5 h-2.5 inline-block shrink-0"
                        style={{ backgroundColor: dim.color }}
                        aria-hidden="true"
                      />
                      <h3 className="text-lg font-bold text-slate-950 dark:text-white">
                        {dim.label}
                      </h3>
                    </div>
                    <span
                      className="text-2xl font-extrabold font-mono tabular-nums"
                      style={{ color: dim.color }}
                    >
                      {current}
                      <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                        {' '}
                        / 5
                      </span>
                    </span>
                  </div>
                  <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed hc-muted">
                    {dim.evidence}
                  </p>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                  <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    Select rating
                  </span>
                  <div
                    className="flex flex-wrap gap-1.5"
                    role="group"
                    aria-label={`${dim.label} rating`}
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        aria-pressed={current === n}
                        onClick={() => setScores((prev) => ({ ...prev, [dim.key]: n }))}
                        className={`w-10 h-10 text-sm font-mono font-bold border transition-colors cursor-pointer ${
                          current === n
                            ? 'bg-slate-950 dark:bg-white text-white dark:text-slate-950 border-slate-950 dark:border-white'
                            : 'bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                  <label className="block mt-3">
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                      Notes for {dim.label}
                    </span>
                    <textarea
                      rows={2}
                      maxLength={400}
                      value={dimensionNotes[dim.key]}
                      onChange={(e) =>
                        setDimensionNotes((prev) => ({ ...prev, [dim.key]: e.target.value }))
                      }
                      placeholder="Add concrete evidence observed during the interview..."
                      className="mt-1 w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                    />
                  </label>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Candidate Decision + Persisted Interviewer Feedback */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-950 dark:text-white">
              02. Candidate Decision Signal
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 hc-muted">
              Select a hiring recommendation to attach when saving your interviewer evaluation.
            </p>

            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                aria-pressed={decision === 'shortlisted'}
                onClick={() => setDecision('shortlisted')}
                className={`w-full px-4 py-3 text-sm font-semibold border flex items-center justify-between transition-colors cursor-pointer min-h-[44px] ${
                  decision === 'shortlisted'
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200 border-emerald-300 dark:border-emerald-800 hover:bg-emerald-100'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Bookmark className="w-4 h-4" aria-hidden="true" />
                  Shortlist for Onsite Loop
                </span>
                {decision === 'shortlisted' && <span className="text-xs font-mono">SELECTED</span>}
              </button>

              <button
                type="button"
                aria-pressed={decision === 'references'}
                onClick={() => setDecision('references')}
                className={`w-full px-4 py-3 text-sm font-semibold border flex items-center justify-between transition-colors cursor-pointer min-h-[44px] ${
                  decision === 'references'
                    ? 'bg-[#1a56db] text-white border-[#1a56db]'
                    : 'bg-blue-50 dark:bg-blue-950/30 text-blue-900 dark:text-blue-200 border-blue-300 dark:border-blue-800 hover:bg-blue-100'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Mail className="w-4 h-4" aria-hidden="true" />
                  Request Technical References
                </span>
                {decision === 'references' && <span className="text-xs font-mono">SELECTED</span>}
              </button>

              <button
                type="button"
                aria-pressed={decision === 'rejected'}
                onClick={() => setDecision('rejected')}
                className={`w-full px-4 py-3 text-sm font-semibold border flex items-center justify-between transition-colors cursor-pointer min-h-[44px] ${
                  decision === 'rejected'
                    ? 'bg-red-700 text-white border-red-700'
                    : 'bg-red-50 dark:bg-red-950/30 text-red-900 dark:text-red-200 border-red-300 dark:border-red-800 hover:bg-red-100'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <XCircle className="w-4 h-4" aria-hidden="true" />
                  Not Moving Forward
                </span>
                {decision === 'rejected' && <span className="text-xs font-mono">SELECTED</span>}
              </button>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
            Active decision tag:{' '}
            <strong className="text-slate-950 dark:text-white">
              {DECISION_LABELS[decision]}
            </strong>
          </div>
        </div>

        {/* Save Feedback Form */}
        <div className="lg:col-span-7 hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
          <h2 className="text-base font-bold text-slate-950 dark:text-white">
            03. Submit Interviewer Evaluation (Firestore)
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 hc-muted">
            Saves your 4 rubric scores ({scores.technicalDepth}/{scores.problemSolving}/
            {scores.leadership}/{scores.googleyness}), decision signal, and written notes securely.
          </p>

          {!user ? (
            <div className="mt-5 p-5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300">
                <Lock className="w-4 h-4 text-slate-500 mt-0.5 shrink-0" aria-hidden="true" />
                <span>
                  Sign in with your verified Google account to record persistent interviewer feedback.
                </span>
              </div>
              <button
                type="button"
                onClick={onSignIn}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#1a56db] hover:bg-[#1646b3] whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
              >
                Sign In with Google
              </button>
            </div>
          ) : (
            <form onSubmit={handleSaveFeedback} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="fb-name"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Interviewer Name
                  </label>
                  <input
                    id="fb-name"
                    type="text"
                    required
                    maxLength={100}
                    value={interviewerName}
                    onChange={(e) => setInterviewerName(e.target.value)}
                    placeholder={user.displayName || 'Full name'}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="fb-overall"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Overall Recommendation
                  </label>
                  <select
                    id="fb-overall"
                    value={overallRating}
                    onChange={(e) => setOverallRating(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  >
                    <option value={5}>5 — Strong hire</option>
                    <option value={4}>4 — Hire</option>
                    <option value={3}>3 — Leaning / Mixed</option>
                    <option value={2}>2 — No hire</option>
                    <option value={1}>1 — Strong no hire</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="fb-summary"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  Summary Evaluation Notes
                </label>
                <textarea
                  id="fb-summary"
                  rows={3}
                  maxLength={1500}
                  value={summaryNotes}
                  onChange={(e) => setSummaryNotes(e.target.value)}
                  placeholder="Key strengths, concrete evidence, level calibration (L6), and areas to probe..."
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              {feedbackStatus && (
                <p
                  role="status"
                  className={`text-xs font-semibold flex items-center gap-1.5 ${
                    feedbackStatus.ok
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-red-700 dark:text-red-400'
                  }`}
                >
                  {feedbackStatus.ok && <CheckCircle2 className="w-4 h-4" aria-hidden="true" />}
                  {feedbackStatus.text}
                </p>
              )}

              <button
                type="submit"
                disabled={savingFeedback}
                className="px-4 py-2.5 text-sm font-semibold text-white bg-slate-950 dark:bg-[#1a56db] hover:bg-slate-800 dark:hover:bg-[#1646b3] disabled:opacity-60 cursor-pointer min-h-[44px]"
              >
                {savingFeedback ? 'Saving Evaluation...' : 'Save Rubric Evaluation'}
              </button>
            </form>
          )}

          {savedFeedback.length > 0 && (
            <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                Saved Evaluations ({savedFeedback.length})
              </h3>
              {savedFeedback.map((fb) => (
                <div
                  key={fb.id}
                  className="p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 text-slate-500 dark:text-slate-400">
                      <span className="font-bold text-slate-950 dark:text-white">
                        {fb.interviewerName}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums font-semibold text-[#1a56db] dark:text-[#60a5fa]">
                        {fb.overallRating}/5 overall
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        TD:{fb.technicalDepth} PS:{fb.problemSolving} L:{fb.leadership} G:
                        {fb.googleyness}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        {DECISION_LABELS[fb.decision]}
                      </span>
                    </div>
                    <p className="mt-1.5 text-slate-700 dark:text-slate-300 leading-relaxed">
                      {fb.notes}
                    </p>
                  </div>
                  {(isAdmin || user?.uid === fb.ownerId) && (
                    <button
                      type="button"
                      onClick={() => onDeleteFeedback(fb.id)}
                      aria-label={`Delete evaluation by ${fb.interviewerName}`}
                      className="p-1.5 text-slate-500 hover:text-red-700 dark:hover:text-red-400 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Interview Readiness Loops Accordion */}
      <section className="space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-950 dark:text-white">
            04. Suggested Interview Loop Agenda (4 Rounds · 210 min)
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 hc-muted">
            Expand each round to inspect calibrated prep topics and suggested deep-probe questions
          </p>
        </div>

        <div className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800">
          {INTERVIEW_LOOPS.map((loop, idx) => {
            const expanded = openLoop === idx;
            return (
              <div key={loop.title}>
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setOpenLoop(expanded ? -1 : idx)}
                  className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer min-h-[56px]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-2.5 h-2.5 inline-block shrink-0"
                      style={{ backgroundColor: loop.color }}
                      aria-hidden="true"
                    />
                    <span className="font-bold text-sm sm:text-base text-slate-950 dark:text-white truncate">
                      {loop.title}
                    </span>
                    <span className="font-mono text-xs text-slate-500 dark:text-slate-400 shrink-0 tabular-nums">
                      · {loop.time}
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-150 ${
                      expanded ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {expanded && (
                  <div className="px-6 pb-6 pt-2 grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50/60 dark:bg-slate-950/40">
                    <div>
                      <h3 className="text-xs font-bold text-slate-900 dark:text-white mb-2">
                        Recommended Topics
                      </h3>
                      <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300 hc-muted">
                        {loop.topics.map((topic) => (
                          <li key={topic} className="flex gap-2">
                            <span className="text-emerald-700 dark:text-emerald-400 font-bold">
                              ·
                            </span>
                            <span>{topic}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-slate-900 dark:text-white mb-2">
                        Questions to Ask Gazi
                      </h3>
                      <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
                        {loop.questions.map((q) => (
                          <li
                            key={q}
                            className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs leading-relaxed"
                          >
                            “{q}”
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Schedule Interview Form */}
      <section className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8">
        <div className="max-w-3xl">
          <h2 className="text-lg font-bold text-slate-950 dark:text-white">
            05. Schedule an Interview
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 hc-muted">
            Submit a loop request directly to Firestore. Recorded as a verified conversion in Live Analytics.
          </p>

          {!user ? (
            <div className="mt-5 p-5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300">
                <Lock className="w-4 h-4 text-slate-500 mt-0.5 shrink-0" aria-hidden="true" />
                <span>Sign in with your verified Google account to schedule an interview loop.</span>
              </div>
              <button
                type="button"
                onClick={onSignIn}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#1a56db] hover:bg-[#1646b3] whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
              >
                Sign In with Google
              </button>
            </div>
          ) : (
            <form onSubmit={handleSaveInquiry} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="sch-name"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Hiring Contact Name
                  </label>
                  <input
                    id="sch-name"
                    type="text"
                    required
                    maxLength={100}
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder={user.displayName || 'Full name'}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="sch-org"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Team / Organization
                  </label>
                  <input
                    id="sch-org"
                    type="text"
                    required
                    maxLength={120}
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="sch-focus"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Interview Focus
                  </label>
                  <select
                    id="sch-focus"
                    value={roleScope}
                    onChange={(e) => setRoleScope(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                  >
                    <option>Lead Data Scientist &amp; AI Researcher</option>
                    <option>Technical Deep Dive (60 min)</option>
                    <option>System Design (60 min)</option>
                    <option>Research Presentation (45 min)</option>
                    <option>Leadership &amp; Strategy (45 min)</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="sch-msg"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  Proposed Times &amp; Focus Details
                </label>
                <textarea
                  id="sch-msg"
                  rows={3}
                  required
                  minLength={10}
                  maxLength={1500}
                  value={inquiryMessage}
                  onChange={(e) => setInquiryMessage(e.target.value)}
                  placeholder="Share preferred time windows, team (DeepMind / Gemini, Cloud TPU, Quantum AI), and any specific code artifacts to discuss..."
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              {inquiryStatus && (
                <p
                  role="status"
                  className={`text-xs font-semibold flex items-center gap-1.5 ${
                    inquiryStatus.ok
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-red-700 dark:text-red-400'
                  }`}
                >
                  {inquiryStatus.ok && <CheckCircle2 className="w-4 h-4" aria-hidden="true" />}
                  {inquiryStatus.text}
                </p>
              )}

              <button
                type="submit"
                disabled={savingInquiry}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1a56db] hover:bg-[#1646b3] disabled:opacity-60 cursor-pointer min-h-[44px]"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                {savingInquiry ? 'Saving Request...' : 'Save Interview Request'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};
