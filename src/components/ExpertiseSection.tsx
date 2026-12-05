import React, { useEffect, useState } from 'react';
import {
  Cell,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { Copy, Check, Download } from 'lucide-react';
import {
  REPOSITORY_ARTIFACTS,
  TECHNICAL_EXPERTISE_RADAR,
} from '../data/dossierDefaults';
import { GitHubWebpagePanel } from './GitHubWebpagePanel';

interface ExpertiseSectionProps {
  isDark: boolean;
  initialArtifact?: string;
  onInspectCode: (artifactName: string) => void;
}

function resolveArtifactIndex(artifactName?: string): number {
  if (!artifactName) return 0;
  const target = artifactName.toLowerCase();
  const exact = REPOSITORY_ARTIFACTS.findIndex((a) => a.name.toLowerCase() === target);
  if (exact >= 0) return exact;
  if (target.includes('qasm') || target.includes('cirq') || target.includes('qiskit') || target.includes('cnot')) {
    const idx = REPOSITORY_ARTIFACTS.findIndex((a) => a.name.includes('qiskit_cirq'));
    return idx >= 0 ? idx : 0;
  }
  if (target.includes('processor') || target.includes('neurocore_final') || target.includes('verilog') || target.includes('.py')) {
    const idx = REPOSITORY_ARTIFACTS.findIndex((a) => a.name.includes('processor'));
    return idx >= 0 ? idx : 0;
  }
  return 0;
}

const EIGEN_SYNC_WEIGHTS = [
  { name: 'Text Modality', value: 50, color: '#1d4ed8' },
  { name: 'Vision Modality', value: 30, color: '#0f766e' },
  { name: 'Symbolic Logic', value: 20, color: '#b45309' },
];

const UNREG_MODAL_WEIGHTS = [
  { name: 'Text (Hijacking)', value: 88 },
  { name: 'Vision', value: 8 },
  { name: 'Logic', value: 4 },
];

export const ExpertiseSection: React.FC<ExpertiseSectionProps> = ({
  isDark,
  initialArtifact,
  onInspectCode,
}) => {
  const [selectedIdx, setSelectedIdx] = useState(() => resolveArtifactIndex(initialArtifact));
  const [fileContent, setFileContent] = useState<string>('');
  const [loadingFile, setLoadingFile] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (initialArtifact) {
      setSelectedIdx(resolveArtifactIndex(initialArtifact));
    }
  }, [initialArtifact]);

  const selectedArtifact = REPOSITORY_ARTIFACTS[selectedIdx];

  useEffect(() => {
    let active = true;
    setLoadingFile(true);
    setLoadError('');
    fetch(selectedArtifact.publicPath)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.text();
      })
      .then((text) => {
        if (active) setFileContent(text);
      })
      .catch(() => {
        if (active) setLoadError('Unable to load repository artifact preview.');
      })
      .finally(() => {
        if (active) setLoadingFile(false);
      });
    return () => {
      active = false;
    };
  }, [selectedArtifact.publicPath]);

  const handleSelectArtifact = (idx: number) => {
    setSelectedIdx(idx);
    onInspectCode(REPOSITORY_ARTIFACTS[idx].name);
  };

  const handleCopy = async () => {
    if (!fileContent) return;
    try {
      await navigator.clipboard.writeText(fileContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  return (
    <div className="space-y-8">
      <section className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
        <h1 className="text-2xl font-bold text-slate-950 dark:text-white">
          Technical Expertise &amp; Repository Evidence
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 hc-muted">
          Core competency calibration against the Google L6 Lead Data Scientist rubric, backed by inspectable source code from the attached GPH-NeuroCore repository.
        </p>
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Radar Chart */}
        <div className="xl:col-span-7 hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-950 dark:text-white">
                01. Competency Radar vs. Google L6 Bar
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 hc-muted">
                7-axis technical depth across optimization, multimodal AI, quantum, and hardware
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-400 shrink-0">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-0.5 bg-blue-700 dark:bg-blue-400 inline-block" />
                Gazi P. Hussain
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-0.5 bg-slate-500 inline-block" />
                L6 Baseline
              </span>
            </div>
          </div>

          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={TECHNICAL_EXPERTISE_RADAR}>
                <PolarGrid stroke={isDark ? '#334155' : '#cbd5e1'} />
                <PolarAngleAxis
                  dataKey="skill"
                  tick={{ fill: isDark ? '#cbd5e1' : '#334155', fontSize: 11 }}
                />
                <PolarRadiusAxis
                  angle={30}
                  domain={[0, 100]}
                  tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 10 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? '#0f172a' : '#ffffff',
                    borderColor: isDark ? '#334155' : '#cbd5e1',
                    color: isDark ? '#f8fafc' : '#0f172a',
                    fontSize: '12px',
                  }}
                />
                <Radar
                  name="Gazi Pollob Hussain"
                  dataKey="proficiency"
                  stroke={isDark ? '#60a5fa' : '#1d4ed8'}
                  fill={isDark ? '#3b82f6' : '#1d4ed8'}
                  fillOpacity={0.28}
                  strokeWidth={2}
                />
                <Radar
                  name="Google L6 Baseline"
                  dataKey="googleBar"
                  stroke={isDark ? '#94a3b8' : '#475569'}
                  fill="transparent"
                  strokeDasharray="4 4"
                  strokeWidth={1.75}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Omnimodal Eigen-Sync Trace Balance */}
        <div className="xl:col-span-5 hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-950 dark:text-white">
              02. Omnimodal Eigen-Sync Balance
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 hc-muted">
              Orthogonal projection XᵀMX = I_p enforcing 50 / 30 / 20 modal trace weighting
            </p>
          </div>

          <div className="h-52 w-full my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={EIGEN_SYNC_WEIGHTS}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={82}
                  paddingAngle={2}
                >
                  {EIGEN_SYNC_WEIGHTS.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? '#0f172a' : '#ffffff',
                    borderColor: isDark ? '#334155' : '#cbd5e1',
                    color: isDark ? '#f8fafc' : '#0f172a',
                    fontSize: '12px',
                  }}
                  formatter={(v) => [`${Number(v ?? 0)}% trace weight`, 'Eigen-Sync']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2.5 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs">
            {EIGEN_SYNC_WEIGHTS.map((w, i) => (
              <div key={w.name} className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-300 font-medium">
                  <span
                    className="w-2.5 h-2.5 inline-block shrink-0"
                    style={{ backgroundColor: w.color }}
                  />
                  {w.name}
                </span>
                <span className="font-mono tabular-nums text-slate-900 dark:text-white font-semibold">
                  {w.value}%{' '}
                  <span className="text-slate-500 dark:text-slate-400 font-normal">
                    (unreg: {UNREG_MODAL_WEIGHTS[i].value}%)
                  </span>
                </span>
              </div>
            ))}
            <p className="pt-2 text-xs font-medium text-emerald-700 dark:text-emerald-400 tabular-nums">
              Result: Modal skew ratio compressed from 45.0 → 2.5 (−94.4%)
            </p>
          </div>
        </div>
      </section>

      {/* Core Stack Matrix */}
      <section className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
        <h2 className="text-base font-bold text-slate-950 dark:text-white mb-4">
          03. Production Stack &amp; Domain Proficiency
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-sm">
          <div>
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white pb-2 border-b border-slate-200 dark:border-slate-800">
              ML &amp; Optimization
            </h3>
            <p className="mt-2.5 text-slate-600 dark:text-slate-300 leading-relaxed hc-muted">
              PyTorch · Second-Order Hessian · Empirical Gauss-Newton · Tikhonov Regularization · Variational Free Energy · Hebbian Consolidation
            </p>
          </div>
          <div>
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white pb-2 border-b border-slate-200 dark:border-slate-800">
              Quantum Computing
            </h3>
            <p className="mt-2.5 text-slate-600 dark:text-slate-300 leading-relaxed hc-muted">
              Google Cirq · OpenQASM 2.0 · Qiskit AerSimulator · Unitary Gate Phase-Locking · Statevector Parity · Quantum Tomography
            </p>
          </div>
          <div>
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white pb-2 border-b border-slate-200 dark:border-slate-800">
              Hardware Co-Design
            </h3>
            <p className="mt-2.5 text-slate-600 dark:text-slate-300 leading-relaxed hc-muted">
              Q4.12 Fixed-Point Arithmetic · Cyclic Jacobi Eigensolver · Verilog Architecture · Multiphase DrMOS Telemetry · Sub-10 ns Interlocks
            </p>
          </div>
          <div>
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white pb-2 border-b border-slate-200 dark:border-slate-800">
              Data Science &amp; Safety
            </h3>
            <p className="mt-2.5 text-slate-600 dark:text-slate-300 leading-relaxed hc-muted">
              Python · NumPy · SQL · Bayesian Causal Inference · Experimentation · Pre-Emission Trust Gating · Reproducible CI Verification
            </p>
          </div>
        </div>
      </section>

      {/* Live Attached Source Code Inspector */}
      <section className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-950 dark:text-white">
              04. Attached GPH-NeuroCore Artifact Inspector
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 hc-muted">
              {selectedArtifact.summary}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 cursor-pointer whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  Copy Source
                </>
              )}
            </button>
            <a
              href={selectedArtifact.publicPath}
              download={selectedArtifact.name}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Download File
            </a>
          </div>
        </div>

        {/* File Tabs */}
        <div
          className="px-6 pt-3 border-b border-slate-200 dark:border-slate-800 flex items-center gap-6 overflow-x-auto"
          role="tablist"
          aria-label="Repository source files"
        >
          {REPOSITORY_ARTIFACTS.map((art, idx) => {
            const active = idx === selectedIdx;
            return (
              <button
                key={art.name}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectArtifact(idx)}
                className={`pb-3 text-xs font-mono font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-blue-700 dark:border-blue-400 text-blue-700 dark:text-blue-400'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                {art.name}
              </button>
            );
          })}
        </div>

        <div className="bg-slate-950 text-slate-100 p-5 overflow-x-auto max-h-[460px] overflow-y-auto">
          {loadingFile ? (
            <p className="text-xs font-mono text-slate-400">Loading {selectedArtifact.name}...</p>
          ) : loadError ? (
            <p className="text-xs font-mono text-red-400">{loadError}</p>
          ) : (
            <pre className="text-xs font-mono leading-relaxed whitespace-pre">
              {fileContent}
            </pre>
          )}
        </div>
      </section>

      {/* Live GitHub Profile, Repositories & GitHub Pages Embed */}
      <GitHubWebpagePanel onInspectCode={onInspectCode} />
    </div>
  );
};
