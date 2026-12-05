import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Database, Lock, RefreshCw } from 'lucide-react';
import { User } from 'firebase/auth';
import type { FeedbackRecord } from './HiringRubricSection';

export interface TrackedEvent {
  id: string;
  sessionId: string;
  userId: string;
  eventType:
    | 'page_view'
    | 'section_view'
    | 'simulator_run'
    | 'code_inspect'
    | 'pdf_download'
    | 'contact_intent';
  section: string;
  deviceType: 'desktop' | 'tablet' | 'mobile';
  referrerSource: string;
  label: string;
  durationSec: number;
  timestampMs: number;
  source: 'firestore' | 'local';
}

export interface InquiryRecord {
  id: string;
  senderName: string;
  senderEmail: string;
  organization: string;
  roleScope: string;
  message: string;
  status: 'new' | 'reviewed' | 'scheduled';
  timestampMs: number;
}

interface AnalyticsSectionProps {
  events: TrackedEvent[];
  inquiries: InquiryRecord[];
  savedFeedback?: FeedbackRecord[];
  isDark: boolean;
  user: User | null;
  isAdmin: boolean;
  loading: boolean;
  onSignIn: () => void;
  onSeedSampleEvents: () => Promise<void>;
  onUpdateInquiryStatus: (id: string, status: 'reviewed' | 'scheduled') => Promise<void>;
}

const EVENT_TYPE_LABELS: Record<TrackedEvent['eventType'], string> = {
  page_view: 'Page View',
  section_view: 'Section View',
  simulator_run: 'Simulator Run',
  code_inspect: 'Code Inspect',
  pdf_download: 'PDF Export',
  contact_intent: 'Interview Request',
};

const DEVICE_COLORS = ['#1d4ed8', '#0f766e', '#b45309'];

export const AnalyticsSection: React.FC<AnalyticsSectionProps> = ({
  events,
  inquiries,
  savedFeedback = [],
  isDark,
  user,
  isAdmin,
  loading,
  onSignIn,
  onSeedSampleEvents,
  onUpdateInquiryStatus,
}) => {
  const [typeFilter, setTypeFilter] = useState<'all' | TrackedEvent['eventType']>('all');
  const [seeding, setSeeding] = useState(false);

  const metrics = useMemo(() => {
    const sessions = new Set(events.map((e) => e.sessionId));
    const pdfDownloads = events.filter((e) => e.eventType === 'pdf_download').length;
    const inquiriesCount = events.filter((e) => e.eventType === 'contact_intent').length;
    const deepEngagements = events.filter(
      (e) => e.eventType === 'simulator_run' || e.eventType === 'code_inspect'
    ).length;
    const totalConversions = pdfDownloads + inquiriesCount;
    const conversionRate =
      sessions.size > 0 ? Math.min(100, (totalConversions / sessions.size) * 100) : 0;

    return {
      totalEvents: events.length,
      uniqueSessions: sessions.size,
      pdfDownloads,
      inquiriesCount,
      deepEngagements,
      conversionRate,
    };
  }, [events]);

  const funnelData = useMemo(() => {
    const counts = {
      views: events.filter((e) => e.eventType === 'page_view' || e.eventType === 'section_view').length,
      deep: events.filter((e) => e.eventType === 'simulator_run' || e.eventType === 'code_inspect').length,
      pdf: events.filter((e) => e.eventType === 'pdf_download').length,
      contact: events.filter((e) => e.eventType === 'contact_intent').length,
    };
    return [
      { stage: 'Views', count: counts.views },
      { stage: 'Lab / Code', count: counts.deep },
      { stage: 'PDF Export', count: counts.pdf },
      { stage: 'Inquiry', count: counts.contact },
    ];
  }, [events]);

  const sectionData = useMemo(() => {
    const map = new Map<string, number>();
    events.forEach((e) => {
      map.set(e.section, (map.get(e.section) || 0) + 1);
    });
    return Array.from(map.entries())
      .map(([section, count]) => ({ section, count }))
      .sort((a, b) => b.count - a.count);
  }, [events]);

  const deviceData = useMemo(() => {
    const counts = { desktop: 0, tablet: 0, mobile: 0 };
    events.forEach((e) => {
      counts[e.deviceType] = (counts[e.deviceType] || 0) + 1;
    });
    return [
      { name: 'Desktop', value: counts.desktop },
      { name: 'Tablet', value: counts.tablet },
      { name: 'Mobile', value: counts.mobile },
    ].filter((d) => d.value > 0);
  }, [events]);

  const visibleEvents = useMemo(
    () =>
      events
        .filter((e) => (typeFilter === 'all' ? true : e.eventType === typeFilter))
        .slice(0, 40),
    [events, typeFilter]
  );

  const consensus = useMemo(() => {
    const n = savedFeedback.length;
    if (n === 0) return null;
    const sum = savedFeedback.reduce(
      (acc, fb) => ({
        td: acc.td + fb.technicalDepth,
        ps: acc.ps + fb.problemSolving,
        l: acc.l + fb.leadership,
        g: acc.g + fb.googleyness,
        overall: acc.overall + fb.overallRating,
        shortlisted: acc.shortlisted + (fb.decision === 'shortlisted' ? 1 : 0),
        references: acc.references + (fb.decision === 'references' ? 1 : 0),
        rejected: acc.rejected + (fb.decision === 'rejected' ? 1 : 0),
      }),
      { td: 0, ps: 0, l: 0, g: 0, overall: 0, shortlisted: 0, references: 0, rejected: 0 }
    );
    return {
      count: n,
      overallMean: sum.overall / n,
      axes: [
        { label: 'Technical Depth', mean: sum.td / n, color: '#1a56db' },
        { label: 'Problem Solving', mean: sum.ps / n, color: '#0f766e' },
        { label: 'Leadership', mean: sum.l / n, color: '#b45309' },
        { label: 'Googleyness', mean: sum.g / n, color: '#15803d' },
      ],
      shortlisted: sum.shortlisted,
      references: sum.references,
      rejected: sum.rejected,
    };
  }, [savedFeedback]);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await onSeedSampleEvents();
    } finally {
      setSeeding(false);
    }
  };

  const gridStroke = isDark ? '#1e293b' : '#e2e8f0';
  const axisColor = isDark ? '#94a3b8' : '#475569';
  const tooltipStyle = {
    backgroundColor: isDark ? '#0f172a' : '#ffffff',
    borderColor: isDark ? '#334155' : '#cbd5e1',
    color: isDark ? '#f8fafc' : '#0f172a',
    fontSize: '12px',
  };

  return (
    <div className="space-y-8">
      <section className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-950 dark:text-white">
            Visitor Engagement &amp; Conversion Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 hc-muted">
            {user
              ? isAdmin
                ? 'Live Firestore stream across all authenticated proposal reviewers and conversion events.'
                : 'Live Firestore stream scoped to your authenticated reviewer session.'
              : 'Showing your live browser session interactions. Sign in with Google to persist and stream real-time Firestore records.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {!user && (
            <button
              type="button"
              onClick={onSignIn}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 cursor-pointer whitespace-nowrap min-h-[40px]"
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              Sign In for Live Sync
            </button>
          )}
          {user && isAdmin && (
            <button
              type="button"
              onClick={handleSeed}
              disabled={seeding}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-900 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 disabled:opacity-60 cursor-pointer whitespace-nowrap min-h-[40px]"
            >
              <Database className="w-3.5 h-3.5" aria-hidden="true" />
              {seeding ? 'Adding Sample Batch...' : 'Log Sample Funnel Batch (8)'}
            </button>
          )}
        </div>
      </section>

      {/* KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <p className="text-xs font-medium text-slate-600 dark:text-slate-400 hc-muted">
            Tracked Events
          </p>
          <p className="mt-2 text-3xl font-bold font-mono tabular-nums text-slate-950 dark:text-white">
            {loading ? '—' : metrics.totalEvents}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Across {metrics.uniqueSessions} unique session{metrics.uniqueSessions === 1 ? '' : 's'}
          </p>
        </div>

        <div className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <p className="text-xs font-medium text-slate-600 dark:text-slate-400 hc-muted">
            Deep Technical Interactions
          </p>
          <p className="mt-2 text-3xl font-bold font-mono tabular-nums text-slate-950 dark:text-white">
            {loading ? '—' : metrics.deepEngagements}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Simulator runs &amp; source inspections
          </p>
        </div>

        <div className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <p className="text-xs font-medium text-slate-600 dark:text-slate-400 hc-muted">
            PDF Exports &amp; Inquiries
          </p>
          <p className="mt-2 text-3xl font-bold font-mono tabular-nums text-slate-950 dark:text-white">
            {loading ? '—' : `${metrics.pdfDownloads} / ${metrics.inquiriesCount}`}
          </p>
          <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-400 font-medium">
            Downloads / interview requests
          </p>
        </div>

        <div className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
          <p className="text-xs font-medium text-slate-600 dark:text-slate-400 hc-muted">
            Session Conversion Rate
          </p>
          <p className="mt-2 text-3xl font-bold font-mono tabular-nums text-slate-950 dark:text-white">
            {loading ? '—' : `${metrics.conversionRate.toFixed(1)}%`}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            (PDF + Inquiry) / unique sessions
          </p>
        </div>
      </section>

      {/* Charts */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
          <h2 className="text-base font-bold text-slate-950 dark:text-white">
            01. Conversion Funnel
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 mb-4 hc-muted">
            Progression from initial view to PDF download and interview request
          </p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={funnelData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis dataKey="stage" stroke={axisColor} fontSize={11} tickLine={false} />
                <YAxis allowDecimals={false} stroke={axisColor} fontSize={12} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar
                  dataKey="count"
                  name="Events"
                  fill={isDark ? '#60a5fa' : '#1d4ed8'}
                  radius={[2, 2, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
          <h2 className="text-base font-bold text-slate-950 dark:text-white">
            02. Activity by Section
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 mb-4 hc-muted">
            Where hiring reviewers spend attention
          </p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={sectionData}
                layout="vertical"
                margin={{ top: 4, right: 12, left: 4, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} horizontal={false} />
                <XAxis type="number" allowDecimals={false} stroke={axisColor} fontSize={11} tickLine={false} />
                <YAxis type="category" dataKey="section" width={78} stroke={axisColor} fontSize={11} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar
                  dataKey="count"
                  name="Events"
                  fill={isDark ? '#2dd4bf' : '#0f766e'}
                  radius={[0, 2, 2, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-3 hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-950 dark:text-white">
              03. Viewport Split
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 hc-muted">
              Desktop · Tablet · Mobile
            </p>
          </div>
          <div className="h-44 w-full">
            {deviceData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">
                No viewport data yet
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={deviceData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={38}
                    outerRadius={66}
                  >
                    {deviceData.map((d, i) => (
                      <Cell key={d.name} fill={DEVICE_COLORS[i % DEVICE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="space-y-1 text-xs">
            {deviceData.map((d, i) => (
              <div key={d.name} className="flex justify-between font-mono tabular-nums">
                <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-sans">
                  <span
                    className="w-2 h-2 inline-block"
                    style={{ backgroundColor: DEVICE_COLORS[i % DEVICE_COLORS.length] }}
                  />
                  {d.name}
                </span>
                <span className="font-semibold text-slate-900 dark:text-white">{d.value}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Hiring Committee Rubric Consensus */}
      {user && consensus && (
        <section className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="text-base font-bold text-slate-950 dark:text-white">
                Hiring Committee Rubric Consensus ({consensus.count} evaluation
                {consensus.count === 1 ? '' : 's'})
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 hc-muted">
                Live mean calibration across submitted Firestore interviewer evaluations
              </p>
            </div>
            <div className="text-xs font-mono tabular-nums text-slate-700 dark:text-slate-300 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>
                Overall:{' '}
                <strong className="text-slate-950 dark:text-white">
                  {consensus.overallMean.toFixed(2)} / 5.00
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-700 dark:text-emerald-400">
                Shortlisted: {consensus.shortlisted}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-blue-700 dark:text-blue-400">
                References: {consensus.references}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-red-700 dark:text-red-400">
                Not moving forward: {consensus.rejected}
              </span>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {consensus.axes.map((axis) => (
              <div key={axis.label}>
                <div className="flex items-baseline justify-between text-xs mb-1.5">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {axis.label}
                  </span>
                  <span className="font-mono tabular-nums font-bold text-slate-950 dark:text-white">
                    {axis.mean.toFixed(2)} / 5
                  </span>
                </div>
                <div className="h-2 w-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full transition-all"
                    style={{
                      width: `${Math.min(100, (axis.mean / 5) * 100)}%`,
                      backgroundColor: axis.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Recruiter Inquiries Table (When signed in & records exist) */}
      {user && (
        <section className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-base font-bold text-slate-950 dark:text-white">
              04. Recruiter Interview Requests ({inquiries.length})
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 hc-muted">
              {isAdmin
                ? 'Manage incoming Google LLC loop requests stored in Firestore.'
                : 'Your submitted interview requests and review status.'}
            </p>
          </div>
          {inquiries.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
              No interview requests submitted yet. Use the form under Hiring Rubric to submit one.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs font-semibold text-slate-600 dark:text-slate-400">
                    <th className="py-3 px-6 whitespace-nowrap">Reviewer</th>
                    <th className="py-3 px-4 whitespace-nowrap">Organization · Role</th>
                    <th className="py-3 px-4">Message</th>
                    <th className="py-3 px-4 whitespace-nowrap">Status</th>
                    {isAdmin && <th className="py-3 px-6 whitespace-nowrap text-right">Action</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {inquiries.map((inq) => (
                    <tr key={inq.id}>
                      <td className="py-3 px-6 whitespace-nowrap">
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {inq.senderName}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                          {inq.senderEmail}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {inq.organization} · {inq.roleScope}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-300 min-w-[220px]">
                        {inq.message}
                      </td>
                      <td className="py-3 px-4 text-xs font-semibold capitalize whitespace-nowrap">
                        <span
                          className={
                            inq.status === 'scheduled'
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : inq.status === 'reviewed'
                              ? 'text-blue-700 dark:text-blue-400'
                              : 'text-amber-700 dark:text-amber-400'
                          }
                        >
                          {inq.status}
                        </span>
                      </td>
                      {isAdmin && (
                        <td className="py-3 px-6 text-right whitespace-nowrap space-x-2">
                          {inq.status === 'new' && (
                            <button
                              type="button"
                              onClick={() => onUpdateInquiryStatus(inq.id, 'reviewed')}
                              className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                            >
                              Mark Reviewed
                            </button>
                          )}
                          {inq.status !== 'scheduled' && (
                            <button
                              type="button"
                              onClick={() => onUpdateInquiryStatus(inq.id, 'scheduled')}
                              className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                            >
                              Mark Scheduled
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Event Stream Table */}
      <section className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-slate-950 dark:text-white">
              05. Live Event Stream
            </h2>
            {loading && <RefreshCw className="w-3.5 h-3.5 animate-spin text-slate-400" />}
          </div>
          <select
            aria-label="Filter event type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'all' | TrackedEvent['eventType'])}
            className="px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
          >
            <option value="all">All Event Types</option>
            {(Object.keys(EVENT_TYPE_LABELS) as TrackedEvent['eventType'][]).map((k) => (
              <option key={k} value={k}>
                {EVENT_TYPE_LABELS[k]}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 font-semibold text-slate-600 dark:text-slate-400">
                <th className="py-2.5 px-6 whitespace-nowrap">Time</th>
                <th className="py-2.5 px-4 whitespace-nowrap">Event</th>
                <th className="py-2.5 px-4 whitespace-nowrap">Section</th>
                <th className="py-2.5 px-4">Detail</th>
                <th className="py-2.5 px-4 whitespace-nowrap">Device</th>
                <th className="py-2.5 px-6 whitespace-nowrap text-right">Storage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {visibleEvents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No events recorded for this filter yet.
                  </td>
                </tr>
              ) : (
                visibleEvents.map((ev) => (
                  <tr key={ev.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-2.5 px-6 font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {new Date(ev.timestampMs).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                      {EVENT_TYPE_LABELS[ev.eventType]}
                    </td>
                    <td className="py-2.5 px-4 capitalize text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {ev.section}
                    </td>
                    <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300 max-w-xs truncate">
                      {ev.label}
                    </td>
                    <td className="py-2.5 px-4 capitalize text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {ev.deviceType}
                    </td>
                    <td className="py-2.5 px-6 font-mono text-right text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {ev.source === 'firestore' ? 'Firestore' : 'Local'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
