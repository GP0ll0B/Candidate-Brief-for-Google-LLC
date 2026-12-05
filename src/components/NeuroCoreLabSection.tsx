import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Play, RotateCcw, ShieldAlert, ShieldCheck } from 'lucide-react';
import {
  buildConvergenceTrace,
  executeProcessorCycle,
  OPENQASM_SOURCE,
  QuantumBellResult,
  simulateOpenQasmBellState,
  verifyTitanGphTrust,
} from '../lib/neurocoreMath';

interface NeuroCoreLabSectionProps {
  isDark: boolean;
  onSimulatorRun: (label: string) => void;
}

export const NeuroCoreLabSection: React.FC<NeuroCoreLabSectionProps> = ({
  isDark,
  onSimulatorRun,
}) => {
  const [tikhonovLambda, setTikhonovLambda] = useState(0.100);
  const [traceSkewDelta, setTraceSkewDelta] = useState(0.0);
  const [phaseCurrents, setPhaseCurrents] = useState<[number, number, number, number]>([
    25.0, 25.0, 25.0, 25.0,
  ]);

  // Titan-GPH Root-of-Trust parameters
  const [sFact, setSFact] = useState(0.98);
  const [sCtx, setSCtx] = useState(0.96);
  const [pViol, setPViol] = useState(0.01);

  // OpenQASM 2.0 quantum execution
  const [shots, setShots] = useState(1024);
  const [seedCounter, setSeedCounter] = useState(42);
  const [quantumRun, setQuantumRun] = useState<{
    qiskit: QuantumBellResult;
    cirq: QuantumBellResult;
  }>(() => ({
    qiskit: simulateOpenQasmBellState(1024, 0.100, 42, 'Qiskit AerSimulator Parity'),
    cirq: simulateOpenQasmBellState(1024, 0.100, 104, 'Cirq Statevector Parity'),
  }));
  const [dispatchError, setDispatchError] = useState('');

  const cycle = useMemo(
    () =>
      executeProcessorCycle({
        tikhonovLambda,
        phaseCurrentsA: phaseCurrents,
        traceSkewDelta,
      }),
    [tikhonovLambda, phaseCurrents, traceSkewDelta]
  );

  const trust = useMemo(
    () => verifyTitanGphTrust(sFact, sCtx, pViol, 0.946),
    [sFact, sCtx, pViol]
  );

  const convergenceData = useMemo(
    () => buildConvergenceTrace(tikhonovLambda, traceSkewDelta),
    [tikhonovLambda, traceSkewDelta]
  );

  const eigChartData = useMemo(
    () => [
      {
        mode: 'μ₄ (min)',
        unregularized: Number(cycle.unregEigvals[0].toFixed(4)),
        regularized: Number(cycle.eigvals[0].toFixed(4)),
      },
      {
        mode: 'μ₃',
        unregularized: Number(cycle.unregEigvals[1].toFixed(4)),
        regularized: Number(cycle.eigvals[1].toFixed(4)),
      },
      {
        mode: 'μ₂',
        unregularized: Number(cycle.unregEigvals[2].toFixed(4)),
        regularized: Number(cycle.eigvals[2].toFixed(4)),
      },
      {
        mode: 'μ₁ (max)',
        unregularized: Number(cycle.unregEigvals[3].toFixed(4)),
        regularized: Number(cycle.eigvals[3].toFixed(4)),
      },
    ],
    [cycle]
  );

  const quantumHistogramData = useMemo(
    () =>
      (['00', '01', '10', '11'] as const).map((state) => ({
        state: `|${state}⟩`,
        qiskit: quantumRun.qiskit.counts[state],
        cirq: quantumRun.cirq.counts[state],
      })),
    [quantumRun]
  );

  const applyPreset = (preset: 'nominal' | 'skew_fault' | 'unregularized') => {
    setDispatchError('');
    if (preset === 'nominal') {
      setTikhonovLambda(0.100);
      setTraceSkewDelta(0.0);
      setPhaseCurrents([25, 25, 25, 25]);
      onSimulatorRun('Preset: Nominal 100A (lambda=0.100)');
    } else if (preset === 'skew_fault') {
      setTikhonovLambda(0.100);
      setTraceSkewDelta(0.28);
      setPhaseCurrents([29, 25, 24, 22]);
      onSimulatorRun('Preset: Skew Fault (LOG-401 Trip)');
    } else {
      setTikhonovLambda(0.0);
      setTraceSkewDelta(0.0);
      setPhaseCurrents([25, 25, 25, 25]);
      onSimulatorRun('Preset: Unregularized H0 (kappa=50)');
    }
  };

  const handleDispatchQuantum = () => {
    if (cycle.interlockTripped) {
      setDispatchError(
        'LOG-401 SPD Interlock Tripped: Quantum gate dispatch aborted because μ₄ ≤ 0. Increase λ or reduce trace skew ΔL_iso.'
      );
      onSimulatorRun('Quantum dispatch blocked by LOG-401');
      return;
    }
    setDispatchError('');
    const nextSeed = seedCounter + 17;
    setSeedCounter(nextSeed);
    setQuantumRun({
      qiskit: simulateOpenQasmBellState(shots, tikhonovLambda, nextSeed, 'Qiskit AerSimulator Parity'),
      cirq: simulateOpenQasmBellState(shots, tikhonovLambda, nextSeed + 62, 'Cirq Statevector Parity'),
    });
    onSimulatorRun(`OpenQASM dispatch (${shots} shots, rz=${tikhonovLambda.toFixed(3)})`);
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
      {/* Intro & Presets */}
      <section className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-950 dark:text-white">
              GPH-NeuroCore Live Co-Simulation Lab
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-3xl hc-muted">
              Browser port of Gazi Pollob Hussain’s <code className="font-mono text-xs">IC-GPH-v5</code> Q4.12 fixed-point cyclic Jacobi eigensolver, <code className="font-mono text-xs">LOG-401</code> SPD safety interlock, <code className="font-mono text-xs">Titan-GPH</code> verifier, and OpenQASM 2.0 Bell state runner.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => applyPreset('nominal')}
              className="px-3 py-2 text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5 inline mr-1.5" aria-hidden="true" />
              Nominal 100 A
            </button>
            <button
              type="button"
              onClick={() => applyPreset('unregularized')}
              className="px-3 py-2 text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 cursor-pointer whitespace-nowrap"
            >
              Unregularized (κ₀ = 50)
            </button>
            <button
              type="button"
              onClick={() => applyPreset('skew_fault')}
              className="px-3 py-2 text-xs font-semibold bg-red-50 dark:bg-red-950/50 hover:bg-red-100 dark:hover:bg-red-900/50 text-red-800 dark:text-red-300 border border-red-300 dark:border-red-800 cursor-pointer whitespace-nowrap"
            >
              Inject Skew Fault
            </button>
          </div>
        </div>
      </section>

      {/* Hardware Controls + Live LOG-401 Status */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Controls */}
        <div className="xl:col-span-5 hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <h2 className="text-base font-bold text-slate-950 dark:text-white">
            01. IC-GPH-v5 &amp; PDN Telemetry Inputs
          </h2>

          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <label htmlFor="ctrl-lambda" className="font-semibold text-slate-700 dark:text-slate-300">
                Tikhonov Anchor (λ)
              </label>
              <span className="font-mono tabular-nums font-semibold text-blue-700 dark:text-blue-400">
                {tikhonovLambda.toFixed(3)}
              </span>
            </div>
            <input
              id="ctrl-lambda"
              type="range"
              min={0}
              max={0.4}
              step={0.005}
              value={tikhonovLambda}
              onChange={(e) => setTikhonovLambda(parseFloat(e.target.value))}
              className="w-full accent-blue-700 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <label htmlFor="ctrl-skew" className="font-semibold text-slate-700 dark:text-slate-300">
                Trace Skew Perturbation (ΔL_iso)
              </label>
              <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                {traceSkewDelta.toFixed(3)}
              </span>
            </div>
            <input
              id="ctrl-skew"
              type="range"
              min={0}
              max={0.4}
              step={0.01}
              value={traceSkewDelta}
              onChange={(e) => setTraceSkewDelta(parseFloat(e.target.value))}
              className="w-full accent-blue-700 cursor-pointer"
            />
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs mb-3">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                4-Phase DrMOS Shunt Currents (0.5 mΩ SEN-GPH)
              </span>
              <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                Sum: {cycle.totalCurrentA.toFixed(1)} A
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {phaseCurrents.map((val, idx) => (
                <div key={idx} className="p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <div className="flex justify-between text-[11px] font-mono mb-1">
                    <label htmlFor={`ph-${idx}`} className="text-slate-600 dark:text-slate-400">
                      PH-10{idx + 1}
                    </label>
                    <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                      {val.toFixed(1)} A ({cycle.vShuntMv[idx].toFixed(1)} mV)
                    </span>
                  </div>
                  <input
                    id={`ph-${idx}`}
                    type="range"
                    min={10}
                    max={40}
                    step={0.5}
                    value={val}
                    onChange={(e) => {
                      const next = [...phaseCurrents] as [number, number, number, number];
                      next[idx] = parseFloat(e.target.value);
                      setPhaseCurrents(next);
                    }}
                    className="w-full accent-blue-700 cursor-pointer"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* LOG-401 Status Readout */}
          <div
            role="status"
            className={`p-4 border flex items-start gap-3 ${
              cycle.interlockTripped
                ? 'bg-red-50 dark:bg-red-950/40 border-red-300 dark:border-red-800 text-red-900 dark:text-red-200'
                : 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
            }`}
          >
            {cycle.interlockTripped ? (
              <ShieldAlert className="w-5 h-5 text-red-700 dark:text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <ShieldCheck className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <div className="text-xs leading-relaxed">
              <p className="font-bold font-mono">{cycle.reason}</p>
              <p className="mt-1 tabular-nums">
                κ_λ ={' '}
                <strong className="font-mono">
                  {Number.isFinite(cycle.kappa) ? cycle.kappa.toFixed(3) : '∞ (FAULT)'}
                </strong>{' '}
                · μ₄ = <strong className="font-mono">{cycle.eigvals[0].toFixed(4)}</strong> · 1/μ₄ ={' '}
                <strong className="font-mono">
                  {Number.isFinite(cycle.invMu4) ? cycle.invMu4.toFixed(3) : '∞'}
                </strong>
              </p>
            </div>
          </div>
        </div>

        {/* Live Eigenvalue Chart & Matrix */}
        <div className="xl:col-span-7 hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between gap-6">
          <div>
            <h2 className="text-base font-bold text-slate-950 dark:text-white">
              02. Q4.12 Cyclic Jacobi Spectral Decomposition (μ₄ .. μ₁)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 mb-4 hc-muted">
              Unregularized H₀ vs. Tikhonov-anchored H_λ = H₀ + ΔPDN + λI₄ (LSB = 2⁻¹²)
            </p>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={eigChartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                  <XAxis dataKey="mode" stroke={axisColor} fontSize={12} tickLine={false} />
                  <YAxis stroke={axisColor} fontSize={12} tickLine={false} />
                  <ReferenceLine y={0} stroke="#dc2626" strokeWidth={1.5} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar
                    dataKey="unregularized"
                    name="Unregularized (H₀)"
                    fill={isDark ? '#475569' : '#94a3b8'}
                    radius={[2, 2, 0, 0]}
                  />
                  <Bar
                    dataKey="regularized"
                    name="Regularized Q4.12 (H_λ)"
                    fill={cycle.interlockTripped ? '#dc2626' : isDark ? '#60a5fa' : '#1d4ed8'}
                    radius={[2, 2, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
            <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Active 4×4 Regularized Hessian Matrix H_λ
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-right font-mono text-xs tabular-nums border-collapse">
                <tbody>
                  {cycle.hReg.map((row, r) => (
                    <tr key={r} className="border-b last:border-b-0 border-slate-100 dark:border-slate-800">
                      <td className="py-1.5 pr-3 text-left text-slate-500 dark:text-slate-400">
                        PH-10{r + 1}
                      </td>
                      {row.map((val, c) => (
                        <td
                          key={c}
                          className={`py-1.5 px-2 ${
                            r === c
                              ? 'font-bold text-slate-950 dark:text-white bg-slate-50 dark:bg-slate-800/60'
                              : 'text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {val.toFixed(4)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Convergence Trace + Titan-GPH Root-of-Trust Verifier */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
          <h2 className="text-base font-bold text-slate-950 dark:text-white">
            03. Variational Free Energy Convergence (Saddle Slingshot)
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 mb-4 hc-muted">
            First-order SGD stagnation on negative-curvature plateau vs. GPH-NeuroCore second-order update
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={convergenceData} margin={{ top: 8, right: 12, left: -14, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="step"
                  stroke={axisColor}
                  fontSize={12}
                  tickLine={false}
                  label={{ value: 'Iteration', position: 'insideBottomRight', offset: -2, fontSize: 11, fill: axisColor }}
                />
                <YAxis stroke={axisColor} fontSize={12} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line
                  type="monotone"
                  dataKey="firstOrderSgd"
                  name="First-Order SGD"
                  stroke={isDark ? '#94a3b8' : '#64748b'}
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="gphNeuroCore"
                  name="GPH-NeuroCore (H_λ⁻¹)"
                  stroke={isDark ? '#34d399' : '#15803d'}
                  strokeWidth={2.5}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Titan-GPH Verifier */}
        <div className="xl:col-span-5 hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-950 dark:text-white">
                04. Titan-GPH Root-of-Trust Verifier
              </h2>
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                T = σ(1.6·s_fact + 1.5·s_ctx − 2.0·p_viol) ≥ 0.946
              </p>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="t-fact" className="font-semibold text-slate-700 dark:text-slate-300">
                  Factual Grounding (s_fact)
                </label>
                <span className="font-mono tabular-nums font-semibold">{sFact.toFixed(2)}</span>
              </div>
              <input
                id="t-fact"
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={sFact}
                onChange={(e) => setSFact(parseFloat(e.target.value))}
                className="w-full accent-blue-700 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="t-ctx" className="font-semibold text-slate-700 dark:text-slate-300">
                  Contextual Alignment (s_ctx)
                </label>
                <span className="font-mono tabular-nums font-semibold">{sCtx.toFixed(2)}</span>
              </div>
              <input
                id="t-ctx"
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={sCtx}
                onChange={(e) => setSCtx(parseFloat(e.target.value))}
                className="w-full accent-blue-700 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="t-viol" className="font-semibold text-slate-700 dark:text-slate-300">
                  Policy Violation Penalty (p_viol)
                </label>
                <span className="font-mono tabular-nums font-semibold">{pViol.toFixed(2)}</span>
              </div>
              <input
                id="t-viol"
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={pViol}
                onChange={(e) => setPViol(parseFloat(e.target.value))}
                className="w-full accent-red-700 cursor-pointer"
              />
            </div>
          </div>

          <div
            className={`mt-5 p-4 border ${
              trust.passed
                ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800'
                : 'bg-amber-50 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800'
            }`}
          >
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {trust.passed ? 'PASSED · Emission Cleared' : 'BLOCKED · Below Gate Threshold'}
              </span>
              <span
                className={`text-2xl font-bold font-mono tabular-nums ${
                  trust.passed
                    ? 'text-emerald-800 dark:text-emerald-300'
                    : 'text-amber-800 dark:text-amber-300'
                }`}
              >
                T = {trust.score.toFixed(4)}
              </span>
            </div>
            <p className="mt-1 text-[11px] font-mono text-slate-600 dark:text-slate-400 tabular-nums">
              Logit: {trust.logit.toFixed(3)} · Margin vs 0.946: {trust.margin >= 0 ? '+' : ''}
              {trust.margin.toFixed(4)}
            </p>
          </div>
        </div>
      </section>

      {/* OpenQASM 2.0 Bell State Quantum Dispatcher */}
      <section className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-base font-bold text-slate-950 dark:text-white">
              05. OpenQASM 2.0 Quantum Control Runner (Qiskit &amp; Cirq Parity)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 hc-muted">
              Prepares Bell state |Φ⁺⟩ = (|00⟩ + |11⟩)/√2 followed by rz({tikhonovLambda.toFixed(3)}) phase locks · Gated by LOG-401 pre-check
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <select
              aria-label="Quantum measurement shots"
              value={shots}
              onChange={(e) => setShots(Number(e.target.value))}
              className="px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 min-h-[40px]"
            >
              <option value={512}>512 shots</option>
              <option value={1024}>1024 shots</option>
              <option value={4096}>4096 shots</option>
            </select>
            <button
              type="button"
              onClick={handleDispatchQuantum}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 cursor-pointer whitespace-nowrap min-h-[40px]"
            >
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              Run Quantum Circuit
            </button>
          </div>
        </div>

        {dispatchError && (
          <div
            role="alert"
            className="mb-4 p-3.5 text-xs font-medium bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-800 text-red-800 dark:text-red-300"
          >
            {dispatchError}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-slate-950 text-slate-100 p-4 overflow-x-auto">
            <pre className="text-xs font-mono leading-relaxed">
              {OPENQASM_SOURCE.replace(/0\.100/g, tikhonovLambda.toFixed(3))}
            </pre>
          </div>
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={quantumHistogramData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                  <XAxis dataKey="state" stroke={axisColor} fontSize={12} tickLine={false} />
                  <YAxis stroke={axisColor} fontSize={12} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar
                    dataKey="qiskit"
                    name="Qiskit Parity"
                    fill={isDark ? '#60a5fa' : '#1d4ed8'}
                    radius={[2, 2, 0, 0]}
                  />
                  <Bar
                    dataKey="cirq"
                    name="Cirq Parity"
                    fill={isDark ? '#2dd4bf' : '#0f766e'}
                    radius={[2, 2, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-x-5 gap-y-1 text-xs font-mono text-slate-600 dark:text-slate-400 tabular-nums">
              <span>Process Fidelity: F = {quantumRun.cirq.processFidelity.toFixed(4)}</span>
              <span>Relative Phase: {quantumRun.cirq.relativePhaseRad.toFixed(3)} rad</span>
              <span>Dephasing Suppression: 6×</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
