import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  CalendarCheck,
  Cpu,
  Download,
  FileText,
  ShieldCheck,
} from 'lucide-react';
import {
  BEFORE_AFTER_CHARTS,
  CANDIDATE_PORTRAIT_URL,
  CAREER_GROWTH_SERIES,
  DossierProfileData,
  GOOGLE_ORG_LENSES,
  GOOGLE_PALETTE,
  GoogleOrgLens,
  MATCH_BREAKDOWN,
  NavSection,
  ROLE_FIT_MATRIX,
  VERIFIED_INVARIANTS,
} from '../data/dossierDefaults';

interface OverviewSectionProps {
  profile: DossierProfileData;
  isDark: boolean;
  orgLens: GoogleOrgLens;
  onChangeOrgLens: (lens: GoogleOrgLens) => void;
  onNavigate: (section: NavSection) => void;
  onOpenArtifact: (artifactName: string) => void;
  onExportPdf: () => void;
  onExportTxt: () => void;
}

type EvidenceFilter = 'All' | 'Training' | 'Safety' | 'Silicon' | 'Quantum';

const EVIDENCE_FILTERS: EvidenceFilter[] = [
  'All',
  'Training',
  'Safety',
  'Silicon',
  'Quantum',
];

export const OverviewSection: React.FC<OverviewSectionProps> = ({
  profile,
  isDark,
  orgLens,
  onChangeOrgLens,
  onNavigate,
  onOpenArtifact,
  onExportPdf,
  onExportTxt,
}) => {
  const [filter, setFilter] = useState<EvidenceFilter>('All');
  const [portraitFailed, setPortraitFailed] = useState(false);
  const activeLens = GOOGLE_ORG_LENSES[orgLens];

  const visibleCharts = useMemo(() => {
    if (filter === 'Training') return ['conditioning', 'career'];
    if (filter === 'Safety') return ['skew', 'career'];
    if (filter === 'Silicon') return ['conditioning'];
    if (filter === 'Quantum') return ['fidelity', 'career'];
    return ['conditioning', 'skew', 'fidelity', 'career'];
  }, [filter]);

  const gridStroke = isDark ? '#1e293b' : '#e2e8f0';
  const axisColor = isDark ? '#94a3b8' : '#475569';
  const tooltipStyle = {
    backgroundColor: isDark ? '#0f172a' : '#ffffff',
    borderColor: isDark ? '#334155' : '#cbd5e1',
    color: isDark ? '#f8fafc' : '#0f172a',
    fontSize: '12px',
    borderRadius: '2px',
  };

  return (
    <div className="space-y-8">
      {/* Executive Hiring Snapshot Hero with Real Portrait */}
      <section className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Narrative + Actions + Match Breakdown */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-600 dark:text-slate-400 hc-muted">
                <span className="font-semibold text-[#1a56db] dark:text-[#60a5fa]">
                  Candidate Brief for {profile.targetCompany}
                </span>
                <span aria-hidden="true">·</span>
                <span>{profile.location}</span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                  {profile.availability}
                </span>
              </div>

              <h1 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-950 dark:text-white leading-[1.03]">
                Gazi Pollob{' '}
                <span className="text-[#1a56db] dark:text-[#60a5fa]">Hussain</span>
              </h1>

              <p className="mt-2.5 text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
                {profile.targetRole}
              </p>

              <p className="mt-1 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400 hc-muted">
                {profile.affiliation}
              </p>

              <p className="mt-4 text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white leading-snug max-w-2xl">
                {profile.headline}
              </p>

              <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl hc-muted">
                {profile.executiveSummary}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate('rubric')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1a56db] hover:bg-[#1646b3] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
                >
                  <CalendarCheck className="w-4 h-4" aria-hidden="true" />
                  Schedule Interview
                </button>
                <button
                  type="button"
                  onClick={onExportPdf}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-900 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  Download PDF
                </button>
                <button
                  type="button"
                  onClick={onExportTxt}
                  className="inline-flex items-center gap-2 px-3.5 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
                >
                  <FileText className="w-4 h-4" aria-hidden="true" />
                  Summary (.txt)
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('neurocore')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-2.5 text-sm font-semibold text-[#1a56db] dark:text-[#60a5fa] hover:underline whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
                >
                  <Cpu className="w-4 h-4" aria-hidden="true" />
                  NeuroCore Lab
                </button>
              </div>
            </div>

            {/* 4-Axis Evidence Summary Bars */}
            <div className="pt-5 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-sm font-bold text-slate-950 dark:text-white">
                  Role Match Summary
                </h2>
                <span className="font-mono text-xs font-bold text-[#1a56db] dark:text-[#60a5fa] tabular-nums">
                  96% overall
                </span>
              </div>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
                {MATCH_BREAKDOWN.map((bar) => (
                  <div key={bar.label}>
                    <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                      <span>{bar.label}</span>
                      <span className="font-mono tabular-nums">{bar.value}%</span>
                    </div>
                    <div className="mt-1 h-2 bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full transition-transform duration-300"
                        style={{ width: `${bar.value}%`, backgroundColor: bar.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-2.5 text-[11px] text-slate-500 dark:text-slate-400">
                Composite summary of the verified deliverables on this brief, not an automated Google recruiting score.
              </p>
            </div>
          </div>

          {/* Right Candidate Studio Portrait on Executive Deep Navy Backdrop */}
          <div className="lg:col-span-5 relative min-h-[380px] sm:min-h-[440px] lg:min-h-full overflow-hidden border border-slate-200 dark:border-slate-800 bg-[#0F1A2E] flex flex-col justify-end">
            {/* Subtle architectural radial glow */}
            <div
              className="absolute inset-0 pointer-events-none"
              aria-hidden="true"
              style={{
                background:
                  'radial-gradient(circle at 50% 28%, rgba(66, 133, 244, 0.24) 0%, rgba(15, 26, 46, 0.92) 68%, #09111f 100%)',
              }}
            />

            {/* Top subtle 4-color hairline bar */}
            <div className="absolute top-0 inset-x-0 h-1 grid grid-cols-4 z-10" aria-hidden="true">
              <span style={{ backgroundColor: GOOGLE_PALETTE.blue }} />
              <span style={{ backgroundColor: GOOGLE_PALETTE.red }} />
              <span style={{ backgroundColor: GOOGLE_PALETTE.yellow }} />
              <span style={{ backgroundColor: GOOGLE_PALETTE.green }} />
            </div>

            {!portraitFailed ? (
              <img
                src={CANDIDATE_PORTRAIT_URL}
                alt="Gazi Pollob Hussain — Lead Data Scientist & AI Researcher"
                referrerPolicy="no-referrer"
                onError={() => setPortraitFailed(true)}
                className="relative z-0 w-full h-full object-contain object-bottom pt-6 px-3 lg:absolute lg:inset-0 lg:object-cover lg:object-top"
              />
            ) : (
              <div className="relative z-0 flex-1 flex items-center justify-center p-8 text-center">
                <div>
                  <div className="w-20 h-20 mx-auto border border-white/25 flex items-center justify-center font-display text-2xl font-bold text-white">
                    GPH
                  </div>
                  <p className="mt-3 text-sm font-semibold text-white">
                    {profile.candidateName}
                  </p>
                </div>
              </div>
            )}

            {/* Measured bottom contrast scrim + evidence label */}
            <div
              className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#09111f] via-[#09111f]/75 to-transparent pointer-events-none z-10"
              aria-hidden="true"
            />
            <div className="relative z-20 p-5 flex items-start gap-3 text-white">
              <ShieldCheck className="w-5 h-5 text-[#34A853] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-xs leading-relaxed">
                <p className="font-bold text-sm text-white">Evidence-led candidate</p>
                <p className="text-slate-300 mt-0.5">
                  Every claim pairs directly with measured invariants and inspectable source code.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Full-Width 4-Column Verified KPI Proof Strip */}
      <section aria-label="Verified key performance indicators">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[
            {
              label: 'Training Stability',
              value: '50.0 → 9.167',
              detail: '5.45× tighter conditioning (λ = 0.100). Steadier large-model training and fewer diverged runs.',
              accent: GOOGLE_PALETTE.blue,
            },
            {
              label: 'Multimodal Skew',
              value: '45.0 → 2.5',
              detail: '18× balance gain (50 / 30 / 20 split). Prevents text tokens from drowning vision and logic.',
              accent: GOOGLE_PALETTE.green,
            },
            {
              label: 'Silicon Safety',
              value: '<5 ns / <10 ns',
              detail: 'IC-GPH-v5 Q4.12 solver and LOG-401 trip protection under 100 A DrMOS step loads.',
              accent: GOOGLE_PALETTE.yellow,
            },
            {
              label: 'Quantum Fidelity',
              value: '0.4072 → 0.8545',
              detail: 'CNOT entangling gate control (+109.8%); reference unitary fidelity F = 1.0000.',
              accent: GOOGLE_PALETTE.red,
            },
          ].map((k) => (
            <article
              key={k.label}
              className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 hc-muted">
                    {k.label}
                  </p>
                  <span
                    className="w-2.5 h-2.5 inline-block shrink-0"
                    style={{ backgroundColor: k.accent }}
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-2.5 text-2xl font-extrabold font-mono tabular-nums text-slate-950 dark:text-white tracking-tight">
                  {k.value}
                </p>
              </div>
              <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed hc-muted">
                {k.detail}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Filterable Before -> After Evidence Charts */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-950 dark:text-white">
              01. Before → After Evidence Charts
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 hc-muted">
              Filter verified measurements by the problem domain Google teams care about most
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-fit"
            role="group"
            aria-label="Filter evidence charts"
          >
            {EVIDENCE_FILTERS.map((f) => {
              const active = filter === f;
              return (
                <button
                  key={f}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#1a56db] text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  {f}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {visibleCharts.includes('conditioning') && (
            <BeforeAfterBarCard
              title="Training conditioning (κ)"
              subtitle="Lower is more stable · 50.0 → 9.167"
              data={BEFORE_AFTER_CHARTS.conditioning}
              accent={GOOGLE_PALETTE.blue}
              gridStroke={gridStroke}
              axisColor={axisColor}
              tooltipStyle={tooltipStyle}
              isDark={isDark}
            />
          )}
          {visibleCharts.includes('skew') && (
            <BeforeAfterBarCard
              title="Multimodal skew ratio"
              subtitle="Lower is balanced · 45.0 → 2.5"
              data={BEFORE_AFTER_CHARTS.skew}
              accent={GOOGLE_PALETTE.red}
              gridStroke={gridStroke}
              axisColor={axisColor}
              tooltipStyle={tooltipStyle}
              isDark={isDark}
            />
          )}
          {visibleCharts.includes('fidelity') && (
            <BeforeAfterBarCard
              title="Quantum CNOT fidelity"
              subtitle="Higher is better · 0.4072 → 0.8545"
              data={BEFORE_AFTER_CHARTS.fidelity}
              accent={GOOGLE_PALETTE.green}
              gridStroke={gridStroke}
              axisColor={axisColor}
              tooltipStyle={tooltipStyle}
              isDark={isDark}
            />
          )}

          {visibleCharts.includes('career') && (
            <article className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 md:col-span-2 xl:col-span-3">
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-950 dark:text-white">
                    Career Progression &amp; System Scope · 2023–2026
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 hc-muted">
                    Founding AikoInfinity → Lab7zero &amp; hardware co-design → Titan-GPH &amp; quantum control → GeoPollobDynamics scale
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('impact')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1a56db] dark:text-[#60a5fa] hover:underline whitespace-nowrap cursor-pointer"
                >
                  Explore Full Timeline
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={CAREER_GROWTH_SERIES}
                    margin={{ top: 10, right: 16, left: -14, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                    <XAxis dataKey="year" stroke={axisColor} fontSize={12} tickLine={false} />
                    <YAxis domain={[50, 100]} stroke={axisColor} fontSize={12} tickLine={false} />
                    <Tooltip
                      contentStyle={tooltipStyle}
                      formatter={(val, name) => [
                        `${Number(val ?? 0)} / 100`,
                        name === 'scopeIndex' ? 'System Scope' : 'Google Role Fit',
                      ]}
                      labelFormatter={(yr) => {
                        const hit = CAREER_GROWTH_SERIES.find((c) => c.year === yr);
                        return hit ? `${yr} · ${hit.label}` : String(yr);
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="scopeIndex"
                      stroke={GOOGLE_PALETTE.yellow}
                      strokeWidth={3}
                      dot={{ r: 5, fill: isDark ? '#f8fafc' : '#0f172a' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="googleAlignment"
                      stroke={GOOGLE_PALETTE.blue}
                      strokeWidth={2.25}
                      dot={{ r: 4, fill: GOOGLE_PALETTE.blue }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                {CAREER_GROWTH_SERIES.map((c) => (
                  <div key={c.year}>
                    <p className="font-mono font-bold text-slate-950 dark:text-white tabular-nums">
                      {c.year}
                    </p>
                    <p className="text-slate-600 dark:text-slate-400 mt-0.5 hc-muted">{c.label}</p>
                  </div>
                ))}
              </div>
            </article>
          )}
        </div>

        {/* Supporting 4-invariant strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            ['3×–10×', 'Saddle escape faster', 'Faster escape from negative-curvature optimisation plateaus.'],
            ['6×', 'Thermal noise suppression', 'Cleaner unitary quantum signals under real thermal noise.'],
            ['F = 1.0000', 'Unitary fidelity', 'Reference Bell-state unitary behaviour reproduced exactly.'],
            ['8.333', 'Worst-case gain bounded', 'Inverse minimum eigenvalue 1/μ₄ strictly inside safe envelope.'],
          ].map(([num, title, desc]) => (
            <div
              key={title}
              className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4"
            >
              <p className="text-xl sm:text-2xl font-extrabold font-mono tabular-nums text-slate-950 dark:text-white">
                {num}
              </p>
              <p className="text-xs font-bold text-slate-900 dark:text-slate-100 mt-1.5">{title}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed hc-muted">
                {desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Google Role Fit Matrix */}
      <section className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-950 dark:text-white">
              02. Role Fit Matrix (Google Requirement → Evidence)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 hc-muted">
              Side-by-side mapping of Lead Data Scientist &amp; AI Researcher requirements to verified work
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('rubric')}
            className="text-xs font-semibold text-[#1a56db] dark:text-[#60a5fa] hover:underline whitespace-nowrap self-start sm:self-auto cursor-pointer"
          >
            Open Interactive Rubric →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm min-w-[680px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs font-semibold text-slate-600 dark:text-slate-400">
                <th className="py-3 px-6 whitespace-nowrap">Google Job Requirement</th>
                <th className="py-3 px-4">Gazi Evidence</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Score</th>
                <th className="py-3 px-6 text-right whitespace-nowrap">Verdict</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {ROLE_FIT_MATRIX.map((r) => (
                <tr
                  key={r.req}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-3.5 px-6 font-semibold text-slate-950 dark:text-white whitespace-nowrap">
                    {r.req}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 leading-relaxed hc-muted">
                    {r.evidence}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs font-bold text-slate-950 dark:text-white text-right tabular-nums whitespace-nowrap">
                    {r.score}%
                  </td>
                  <td className="py-3.5 px-6 text-xs font-semibold text-emerald-700 dark:text-emerald-400 text-right whitespace-nowrap">
                    {r.verdict}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Core Operational Invariants Table */}
      <section className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-950 dark:text-white">
              03. Verified GPH-NeuroCore Operational Invariants
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 hc-muted">
              Extracted from README.md, gph_neurocore_processor.py, and gph_neurocore_qiskit_cirq.py (*ideal reference unitary)
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('expertise')}
            className="text-xs font-semibold text-[#1a56db] dark:text-[#60a5fa] hover:underline self-start sm:self-auto whitespace-nowrap cursor-pointer"
          >
            Inspect Source Files →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm min-w-[740px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs font-semibold text-slate-600 dark:text-slate-400">
                <th className="py-3 px-6 whitespace-nowrap">Subsystem</th>
                <th className="py-3 px-4 whitespace-nowrap">Mathematical / HW Spec</th>
                <th className="py-3 px-4 whitespace-nowrap text-right">Baseline</th>
                <th className="py-3 px-4 whitespace-nowrap text-right">Achieved</th>
                <th className="py-3 px-4 whitespace-nowrap text-right">Outcome</th>
                <th className="py-3 px-6 whitespace-nowrap">Artifact</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {VERIFIED_INVARIANTS.map((inv) => (
                <tr
                  key={inv.subsystem}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-3 px-6 font-medium text-slate-950 dark:text-white whitespace-nowrap">
                    {inv.subsystem}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">
                    {inv.specification}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-500 dark:text-slate-400 text-right tabular-nums whitespace-nowrap">
                    {inv.baseline}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-950 dark:text-white text-right tabular-nums whitespace-nowrap">
                    {inv.achieved}
                  </td>
                  <td className="py-3 px-4 text-xs font-semibold text-emerald-700 dark:text-emerald-400 text-right tabular-nums whitespace-nowrap">
                    {inv.improvement}
                  </td>
                  <td className="py-3 px-6 font-mono text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {inv.sourceArtifact}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Interactive Google Org Lens & First 90 Days Execution Plan */}
      <section className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-950 dark:text-white">
              04. First 90 Days at Google — Tailored by Organization
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 hc-muted">
              Select your team to preview the tailored value thesis, priority metric, and 30 / 60 / 90-day delivery plan (included in PDF export)
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 w-fit no-print"
            role="tablist"
            aria-label="Select Google organization lens"
          >
            {(Object.keys(GOOGLE_ORG_LENSES) as GoogleOrgLens[]).map((key) => {
              const active = key === orgLens;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onChangeOrgLens(key)}
                  className={`px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#1a56db] text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  {GOOGLE_ORG_LENSES[key].label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-bold text-[#1a56db] dark:text-[#60a5fa] tabular-nums">
              {activeLens.headlineMetric}
            </p>
            <p className="mt-1 text-sm text-slate-700 dark:text-slate-300 leading-relaxed max-w-3xl">
              {activeLens.focusThesis}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenArtifact(activeLens.primaryArtifact)}
            className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#1a56db] dark:text-[#60a5fa] hover:underline whitespace-nowrap shrink-0 cursor-pointer no-print"
          >
            Open {activeLens.primaryArtifact} →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {activeLens.plan.map((step) => (
            <div
              key={step.window}
              className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between"
            >
              <div>
                <p className="font-mono text-xs font-bold text-slate-500 dark:text-slate-400 tabular-nums">
                  {step.window}
                </p>
                <h3 className="mt-1 text-base font-bold text-slate-950 dark:text-white">
                  {step.phase}
                </h3>
                <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed hc-muted">
                  {step.deliverable}
                </p>
              </div>
              <p className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                Exit: {step.exitMetric}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

interface BeforeAfterBarCardProps {
  title: string;
  subtitle: string;
  data: Array<{ label: string; value: number }>;
  accent: string;
  gridStroke: string;
  axisColor: string;
  tooltipStyle: React.CSSProperties;
  isDark: boolean;
}

const BeforeAfterBarCard: React.FC<BeforeAfterBarCardProps> = ({
  title,
  subtitle,
  data,
  accent,
  gridStroke,
  axisColor,
  tooltipStyle,
  isDark,
}) => (
  <article className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
    <h3 className="text-base font-bold text-slate-950 dark:text-white">{title}</h3>
    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 font-mono tabular-nums">
      {subtitle}
    </p>
    <div className="h-52 w-full mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
          <XAxis dataKey="label" stroke={axisColor} fontSize={12} tickLine={false} />
          <YAxis stroke={axisColor} fontSize={11} tickLine={false} />
          <Tooltip
            contentStyle={tooltipStyle}
            formatter={(val) => [Number(val ?? 0), 'Measured']}
          />
          <Bar dataKey="value" radius={[2, 2, 0, 0]} barSize={48}>
            {data.map((_, idx) => (
              <Cell
                key={idx}
                fill={idx === 0 ? (isDark ? '#475569' : '#cbd5e1') : accent}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  </article>
);
