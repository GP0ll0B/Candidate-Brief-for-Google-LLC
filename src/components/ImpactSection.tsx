import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, FileText, Search } from 'lucide-react';
import {
  CAREER_TIMELINE,
  DossierItemData,
  NavSection,
  PORTFOLIO_PROJECTS,
} from '../data/dossierDefaults';

interface ImpactSectionProps {
  items: DossierItemData[];
  isDark: boolean;
  onNavigate: (section: NavSection) => void;
  onOpenArtifact: (artifactName: string) => void;
}

type CategoryFilter = 'all' | 'project' | 'career' | 'leadership';

const CATEGORY_LABELS: Record<CategoryFilter, string> = {
  all: 'All Records',
  career: 'Career',
  project: 'Projects',
  leadership: 'Leadership',
};

export const ImpactSection: React.FC<ImpactSectionProps> = ({
  items,
  isDark,
  onNavigate,
  onOpenArtifact,
}) => {
  const [activeStep, setActiveStep] = useState(0);
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [queryText, setQueryText] = useState('');

  const selectedRole = CAREER_TIMELINE[activeStep] || CAREER_TIMELINE[0];

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return items
      .filter((it) => (filter === 'all' ? true : it.category === filter))
      .filter((it) => {
        if (!q) return true;
        return (
          it.title.toLowerCase().includes(q) ||
          it.organization.toLowerCase().includes(q) ||
          it.domain.toLowerCase().includes(q) ||
          it.summary.toLowerCase().includes(q) ||
          it.impactMetric.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }, [items, filter, queryText]);

  const chartData = useMemo(
    () =>
      filtered.slice(0, 8).map((it) => ({
        name: it.title.length > 26 ? `${it.title.slice(0, 26)}…` : it.title,
        fullTitle: it.title,
        score: it.impactValue,
        metric: it.impactMetric,
      })),
    [filtered]
  );

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <section className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
        <h1 className="text-2xl font-bold text-slate-950 dark:text-white">
          Technical Portfolio &amp; Career Timeline
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-3xl hc-muted">
          Interactive progression across AikoInfinity, Lab7zero, GPH-NPU-PDN, and GeoPollobDynamics, paired with five measured systems engineered for real-world stability and hardware constraints.
        </p>
      </section>

      {/* Interactive Career Timeline Explorer */}
      <section className="space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-950 dark:text-white">
            01. Interactive Career Timeline (2023 — Present)
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 hc-muted">
            Select a role to inspect its mandate, execution boundary, and measurable outcome
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-5 space-y-2.5">
            {CAREER_TIMELINE.map((step, idx) => {
              const active = idx === activeStep;
              return (
                <button
                  key={step.org}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveStep(idx)}
                  className={`w-full text-left p-5 border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0F1A2E] text-white border-[#0F1A2E]'
                      : 'hc-surface bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <p
                    className={`font-mono text-[11px] font-semibold tabular-nums ${
                      active ? 'text-blue-300' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {step.period}
                  </p>
                  <p className="mt-1 text-base font-bold leading-snug">{step.role}</p>
                  <p
                    className={`mt-1 text-xs ${
                      active ? 'text-slate-300' : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {step.org}
                  </p>
                </button>
              );
            })}
          </div>

          <article className="lg:col-span-7 hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="font-mono text-xs font-semibold text-[#1a56db] dark:text-[#60a5fa] tabular-nums">
                {selectedRole.period} · {selectedRole.org}
              </p>
              <h3 className="mt-2.5 text-2xl sm:text-3xl font-extrabold text-slate-950 dark:text-white leading-tight">
                {selectedRole.role}
              </h3>
              <p className="mt-4 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed hc-muted">
                {selectedRole.detail}
              </p>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm">
                <span className="font-bold text-slate-950 dark:text-white">
                  Measurable outcome:{' '}
                </span>
                <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                  {selectedRole.outcome}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Focus: {selectedRole.focusAreas.join(' · ')}
              </p>
            </div>
          </article>
        </div>
      </section>

      {/* 5 Technical Portfolio Case Studies (Problem -> Solution -> Outcome -> Google Fit) */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-950 dark:text-white">
              02. Flagship Technical Portfolio (5 Core Systems)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 hc-muted">
              Every project names the failure mode, the constraint-driven method, the measured outcome, and where it fits at Google
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('neurocore')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#1a56db] dark:text-[#60a5fa] hover:underline whitespace-nowrap cursor-pointer"
          >
            Run Live Simulator
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PORTFOLIO_PROJECTS.map((proj) => (
            <article
              key={proj.id}
              className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {proj.tag}
                  </span>
                  <span
                    className="w-2.5 h-2.5 inline-block shrink-0"
                    style={{ backgroundColor: proj.accent }}
                    aria-hidden="true"
                  />
                </div>

                <h3 className="mt-2 text-xl font-extrabold text-slate-950 dark:text-white">
                  {proj.title}
                </h3>

                <dl className="mt-4 space-y-2.5 text-sm leading-relaxed">
                  <div>
                    <dt className="inline font-semibold text-slate-900 dark:text-white">
                      Problem:{' '}
                    </dt>
                    <dd className="inline text-slate-600 dark:text-slate-300 hc-muted">
                      {proj.problem}
                    </dd>
                  </div>
                  <div>
                    <dt className="inline font-semibold text-slate-900 dark:text-white">
                      Solution:{' '}
                    </dt>
                    <dd className="inline text-slate-600 dark:text-slate-300 hc-muted">
                      {proj.solution}
                    </dd>
                  </div>
                  <div className="p-3 bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 text-xs font-medium text-slate-900 dark:text-amber-100">
                    <span className="font-bold">Outcome: </span>
                    <span className="font-mono tabular-nums">{proj.outcome}</span>
                  </div>
                  <div>
                    <dt className="inline font-semibold text-slate-900 dark:text-white">
                      Google fit:{' '}
                    </dt>
                    <dd className="inline text-slate-600 dark:text-slate-300 hc-muted">
                      {proj.fit}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-slate-600 dark:text-slate-400">
                  {proj.artifacts.map((art) => (
                    <button
                      key={art}
                      type="button"
                      onClick={() => onOpenArtifact(art)}
                      className="inline-flex items-center gap-1 hover:text-[#1a56db] dark:hover:text-[#60a5fa] hover:underline cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5 text-[#1a56db] dark:text-[#60a5fa]" aria-hidden="true" />
                      {art}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => onOpenArtifact(proj.artifacts[0] || 'README.md')}
                  className="font-semibold text-[#1a56db] dark:text-[#60a5fa] hover:underline whitespace-nowrap cursor-pointer"
                >
                  Inspect code →
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Searchable Impact Records & Custom Firestore Items */}
      <section className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-950 dark:text-white">
              03. Indexed Career &amp; Leadership Records
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 hc-muted">
              Includes live custom entries published by the admin under Profile &amp; MFA
            </p>
          </div>

          <div className="relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="Filter records..."
              aria-label="Filter dossier records"
              className="w-full sm:w-60 pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 min-h-[38px]"
            />
          </div>
        </div>

        <div
          className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 w-fit"
          role="tablist"
          aria-label="Record category filter"
        >
          {(Object.keys(CATEGORY_LABELS) as CategoryFilter[]).map((key) => {
            const active = filter === key;
            const count =
              key === 'all' ? items.length : items.filter((i) => i.category === key).length;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(key)}
                className={`px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                {CATEGORY_LABELS[key]} ({count})
              </button>
            );
          })}
        </div>

        {chartData.length > 0 && (
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 8, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={isDark ? '#1e293b' : '#e2e8f0'}
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  stroke={isDark ? '#94a3b8' : '#475569'}
                  fontSize={11}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={170}
                  stroke={isDark ? '#cbd5e1' : '#334155'}
                  fontSize={11}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? '#0f172a' : '#ffffff',
                    borderColor: isDark ? '#334155' : '#cbd5e1',
                    color: isDark ? '#f8fafc' : '#0f172a',
                    fontSize: '12px',
                  }}
                  formatter={(value, _name, item) => [
                    `${Number(value ?? 0)} / 100 (${(item?.payload as { metric?: string } | undefined)?.metric ?? ''})`,
                    'Impact',
                  ]}
                  labelFormatter={(_label, payload) =>
                    (payload?.[0]?.payload?.fullTitle as string) || ''
                  }
                />
                <Bar
                  dataKey="score"
                  fill={isDark ? '#60a5fa' : '#1a56db'}
                  radius={[0, 2, 2, 0]}
                  barSize={16}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-slate-200 dark:border-slate-800">
          {filtered.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                No matching records
              </p>
              <button
                type="button"
                onClick={() => {
                  setFilter('all');
                  setQueryText('');
                }}
                className="mt-3 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#1a56db] cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            filtered.map((item) => (
              <div key={item.id} className="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    <span className="capitalize font-semibold text-slate-700 dark:text-slate-300">
                      {item.category}
                    </span>{' '}
                    · {item.organization} ·{' '}
                    <span className="font-mono tabular-nums">{item.period}</span> · {item.domain}
                  </p>
                  <h3 className="mt-1 text-sm font-bold text-slate-950 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl hc-muted">
                    {item.summary}
                  </p>
                </div>
                <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums shrink-0">
                  {item.impactMetric}
                </span>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};
