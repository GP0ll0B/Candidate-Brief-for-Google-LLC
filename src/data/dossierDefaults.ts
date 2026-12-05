export type ThemeMode = 'light' | 'dark' | 'high-contrast';

export type NavSection =
  | 'overview'
  | 'rubric'
  | 'impact'
  | 'expertise'
  | 'neurocore'
  | 'analytics'
  | 'account';

export type CandidateDecision = 'none' | 'shortlisted' | 'references' | 'rejected';

const ASSET_BASE = import.meta.env.BASE_URL || '/';

export const GITHUB_TARGET = 'GP0ll0B/Candidate-Brief-for-Google-LLC';
export const GITHUB_REPO_URL = 'https://github.com/GP0ll0B/Candidate-Brief-for-Google-LLC';
export const GITHUB_PAGES_URL = 'https://gp0ll0b.github.io/Candidate-Brief-for-Google-LLC/';

export const CANDIDATE_PORTRAIT_URL = `${ASSET_BASE}assets/aistudio/22f38e12233ee70a-gazi_professional_transparent_a3c452d2.png`;

export const GOOGLE_PALETTE = {
  blue: '#4285F4',
  red: '#EA4335',
  yellow: '#FBBC05',
  green: '#34A853',
  navy: '#0F1A2E',
} as const;

export interface DossierProfileData {
  candidateName: string;
  targetCompany: string;
  targetRole: string;
  targetTeam: string;
  affiliation: string;
  location: string;
  availability: string;
  headline: string;
  executiveSummary: string;
  coreThesis: string;
  architectureVersion: string;
}

export interface DossierItemData {
  id: string;
  category: 'career' | 'project' | 'leadership';
  title: string;
  organization: string;
  period: string;
  impactMetric: string;
  impactValue: number;
  summary: string;
  domain: string;
  sortOrder: number;
  isPublic: boolean;
  isDefault?: boolean;
}

export interface CoreInvariantRow {
  subsystem: string;
  specification: string;
  guarantee: string;
  baseline: string;
  achieved: string;
  improvement: string;
  sourceArtifact: string;
}

export interface RoleFitRow {
  req: string;
  evidence: string;
  score: number;
  color: string;
  verdict: string;
}

export interface RubricDimension {
  key: 'technicalDepth' | 'problemSolving' | 'leadership' | 'googleyness';
  label: string;
  color: string;
  defaultRating: number;
  evidence: string;
}

export interface InterviewLoopItem {
  title: string;
  time: string;
  color: string;
  topics: string[];
  questions: string[];
}

export interface PortfolioProjectCard {
  id: string;
  tag: string;
  title: string;
  problem: string;
  solution: string;
  outcome: string;
  fit: string;
  artifacts: string[];
  accent: string;
}

export interface CareerTimelineStep {
  period: string;
  role: string;
  org: string;
  detail: string;
  outcome: string;
  focusAreas: string[];
}

export const DEFAULT_DOSSIER_PROFILE: DossierProfileData = {
  candidateName: 'Gazi Pollob Hussain',
  targetCompany: 'Google LLC',
  targetRole: 'Lead Data Scientist & AI Researcher',
  targetTeam: 'DeepMind / Gemini, Cloud TPU & Quantum AI',
  affiliation:
    'Founder & Principal AI Systems Architect — AikoInfinity · Lab7zero · GeoPollobDynamics',
  location: 'Khulna · Remote-ready',
  availability: 'Ready for Interview',
  headline: 'Making frontier AI stable, trustworthy, hardware-aware.',
  executiveSummary:
    'Founder and Principal AI Systems Architect across AikoInfinity, Lab7zero, and GeoPollobDynamics. Gazi Pollob Hussain unifies second-order Hessian optimization, multimodal safety gating, fixed-point silicon co-design, and pulse-level quantum control into verifiable systems. His flagship framework, GPH-NeuroCore (GPH-NPU-PDN-v5.0), pairs measured mathematical guarantees with production-ready PyTorch, Q4.12 Jacobi hardware emulation, and dual Cirq/Qiskit OpenQASM 2.0 artifacts.',
  coreThesis:
    'At Google scale, first-order heuristics waste compute on saddle-point plateaus, suffer from textual modality skew, and lack deterministic pre-emission verification. Unifying curvature conditioning (50.0 → 9.167), multimodal balance (45.0 → 2.5), calibrated Titan-GPH gating (T ≥ 0.946, logit ≥ 2.863), and hardware interlocks (< 10 ns) delivers auditable reliability from model to silicon.',
  architectureVersion: 'GPH-NPU-PDN-v5.0 ("Centurion Core" / IC-GPH-v5)',
};

export const MATCH_BREAKDOWN = [
  { label: 'Technical depth', value: 98, color: GOOGLE_PALETTE.blue },
  { label: 'Safety & robustness', value: 97, color: GOOGLE_PALETTE.green },
  { label: 'Hardware & quantum', value: 95, color: GOOGLE_PALETTE.yellow },
  { label: 'Leadership & impact', value: 94, color: GOOGLE_PALETTE.red },
];

export const ROLE_FIT_MATRIX: RoleFitRow[] = [
  {
    req: 'Second-order optimization',
    evidence:
      'GPH-NeuroCore: conditioning 50.0 → 9.167 (5.45×), with worst-case gain bounded at 8.333 and curvature-aware updates.',
    score: 98,
    color: GOOGLE_PALETTE.blue,
    verdict: 'Strong fit',
  },
  {
    req: 'Multimodal safety',
    evidence:
      'Titan-GPH Gate: calibrated acceptance at T ≥ 0.946, logit ≥ 2.863; Omnimodal Eigen-Sync skew 45.0 → 2.5 (18×).',
    score: 97,
    color: GOOGLE_PALETTE.green,
    verdict: 'Strong fit',
  },
  {
    req: 'Hardware–software co-design',
    evidence:
      'IC-GPH-v5: Q4.12 cyclic Jacobi solver < 5 ns, LOG-401 trip protection < 10 ns, multiphase PDN and thermal modelling.',
    score: 96,
    color: GOOGLE_PALETTE.yellow,
    verdict: 'Strong fit',
  },
  {
    req: 'Quantum ML & control',
    evidence:
      'CNOT control: fidelity 0.4072 → 0.8545; reference unitary fidelity F = 1.0000; 6× thermal dephasing suppression.',
    score: 94,
    color: GOOGLE_PALETTE.red,
    verdict: 'Strong fit',
  },
  {
    req: 'Technical leadership',
    evidence:
      'Founder and principal architect across AikoInfinity, Lab7zero, and GeoPollobDynamics since 2023.',
    score: 95,
    color: GOOGLE_PALETTE.blue,
    verdict: 'Strong fit',
  },
];

export const RUBRIC_DIMENSIONS: RubricDimension[] = [
  {
    key: 'technicalDepth',
    label: 'Technical Depth',
    color: GOOGLE_PALETTE.blue,
    defaultRating: 5,
    evidence:
      'Measured results across optimization, safety, silicon, and quantum control — executable code and invariants, not prototypes alone.',
  },
  {
    key: 'problemSolving',
    label: 'Problem Solving',
    color: GOOGLE_PALETTE.green,
    defaultRating: 5,
    evidence:
      'Each project names the failure mode first, then the mathematical or hardware constraint, then the verified fix.',
  },
  {
    key: 'leadership',
    label: 'Leadership',
    color: GOOGLE_PALETTE.yellow,
    defaultRating: 4,
    evidence:
      'Sets research direction across AikoInfinity, Lab7zero, and GeoPollobDynamics; owns the model-to-silicon boundary.',
  },
  {
    key: 'googleyness',
    label: 'Googleyness',
    color: GOOGLE_PALETTE.red,
    defaultRating: 5,
    evidence:
      'Bias to measurable outcomes, auditable pre-emission decisions, and building for real users and real hardware.',
  },
];

export const INTERVIEW_LOOPS: InterviewLoopItem[] = [
  {
    title: 'Technical Deep Dive',
    time: '60 min',
    color: GOOGLE_PALETTE.blue,
    topics: [
      'Second-order optimization under skew (H_λ = ∇²L(θ) + λI₄)',
      'Why conditioning 50.0 → 9.167 matters for large-model stability',
      'Failure modes, saddle-point slingshot escape, and worst-case gain 8.333',
    ],
    questions: [
      'Walk through a training run that diverged. What did you measure first?',
      'When would you choose a bounded Tikhonov gain over a faster unregularized update?',
    ],
  },
  {
    title: 'System Design',
    time: '60 min',
    color: GOOGLE_PALETTE.green,
    topics: [
      'Titan-GPH Gate as a production pre-emission verifier (T ≥ 0.946, logit ≥ 2.863)',
      'Omnimodal Eigen-Sync inputs (50% Text / 30% Vision / 20% Logic) and calibration',
      'Predictable serving behaviour under real-world load and LOG-401 interlocks',
    ],
    questions: [
      'Design a gate that must reject unsafe multimodal inputs without blocking valid ones.',
      'How would you audit and recalibrate a gate decision after launch?',
    ],
  },
  {
    title: 'Research Presentation',
    time: '45 min',
    color: GOOGLE_PALETTE.yellow,
    topics: [
      'CNOT quantum control and fidelity gain 0.4072 → 0.8545',
      'OpenQASM 2.0 pulse-level rz(0.100) phase locking across Cirq and Qiskit',
      'Thermal noise suppression (6×) and next scaling experiments',
    ],
    questions: [
      'What was the limiting factor in the baseline CNOT control fidelity?',
      'How did you verify the improvement was real and not a metric artifact?',
    ],
  },
  {
    title: 'Leadership & Strategy',
    time: '45 min',
    color: GOOGLE_PALETTE.red,
    topics: [
      'Founding and directing AikoInfinity, Lab7zero, and GeoPollobDynamics',
      'Model-to-silicon trade-offs on GPH-NPU-PDN (IC-GPH-v5)',
      'Aligning research scientists, RTL engineers, and MLOps teams',
    ],
    questions: [
      'Tell us about a time a prototype could not survive hardware constraints.',
      'How do you decide when an AI system is safe enough to ship?',
    ],
  },
];

export const PORTFOLIO_PROJECTS: PortfolioProjectCard[] = [
  {
    id: 'gph-neurocore',
    tag: 'Training · Safety',
    title: 'GPH-NeuroCore',
    problem: 'Second-order training diverged under skew and sharp curvature plateaus.',
    solution: 'Curvature-aware Tikhonov conditioning (λ = 0.100), bounded gain, and negative-eigenvalue slingshot escape.',
    outcome: 'Conditioning 50.0 → 9.167 (5.45×). Multimodal skew 45.0 → 2.5 (18×). Saddle escape 3×–10× faster.',
    fit: 'DeepMind / Gemini: stable large-model training and safer alignment loops.',
    artifacts: ['gph_neurocore_final.py', 'gph_neurocore_processor.py'],
    accent: GOOGLE_PALETTE.blue,
  },
  {
    id: 'titan-gph',
    tag: 'Multimodal Safety',
    title: 'Titan-GPH Gate',
    problem: 'Unsafe, hallucinated, or mismatched multimodal inputs could pass a weak logistic gate.',
    solution: 'Calibrated Root-of-Trust verifier T = σ(1.6 s_fact + 1.5 s_ctx − 2.0 p_viol) with explicit violation penalty.',
    outcome: 'Hard acceptance threshold T ≥ 0.946 with logit ≥ 2.863 before output emission.',
    fit: 'Gemini & Responsible AI: auditable multimodal gating prior to generation or tool action.',
    artifacts: ['gph_neurocore_final.py', 'gph_neurocore_qiskit_cirq.py'],
    accent: GOOGLE_PALETTE.green,
  },
  {
    id: 'ic-gph-v5',
    tag: 'Silicon · Hardware',
    title: 'IC-GPH-v5',
    problem: 'Power-delivery noise across 100 A DrMOS phases and thermal effects threatened on-chip inference.',
    solution: 'Q4.12 signed fixed-point cyclic 4×4 Jacobi eigensolver coupled to PH-101..PH-104 shunt sensing (0.5 mΩ).',
    outcome: 'Hardware solver < 5 ns. SPD safety trip protection < 10 ns.',
    fit: 'Cloud TPU / XLA: hardware–software co-design for reliable, deterministic accelerators.',
    artifacts: ['gph_neurocore_processor.py'],
    accent: GOOGLE_PALETTE.yellow,
  },
  {
    id: 'log-401',
    tag: 'Robustness',
    title: 'LOG-401',
    problem: 'Trace skew (ΔL_iso > 0) and worst-case inputs could trigger unbounded gradient or voltage collapse.',
    solution: 'Explicit SPD eigenvalue invariant (∀μᵢ > 0) with dynamic damping escalation across operating regimes.',
    outcome: 'Worst-case inverse gain strictly bounded at 1/μ₄ = 8.333.',
    fit: 'Google Cloud: predictable serving behaviour and fail-closed safety under real-world load.',
    artifacts: ['gph_neurocore_final.py', 'gph_neurocore_processor.py'],
    accent: GOOGLE_PALETTE.blue,
  },
  {
    id: 'cnot-quantum',
    tag: 'Quantum AI',
    title: 'CNOT Quantum Control',
    problem: 'Noisy pulse control and thermal dephasing limited two-qubit entangling-gate fidelity.',
    solution: 'OpenQASM 2.0 Bell state |Φ⁺⟩ sequence with rz(0.100) phase locking and LOG-401 pre-dispatch gate.',
    outcome: 'CNOT fidelity 0.4072 → 0.8545. Reference unitary fidelity F = 1.0000. 6× thermal noise suppression.',
    fit: 'Google Quantum AI: native Cirq / QASM control with deterministic statevector fallback.',
    artifacts: ['gph_cnot_control.qasm', 'gph_neurocore_qiskit_cirq.py'],
    accent: GOOGLE_PALETTE.red,
  },
];

export const CAREER_TIMELINE: CareerTimelineStep[] = [
  {
    period: '2023 — Present',
    role: 'Founder & Principal AI Systems Architect',
    org: 'AikoInfinity & Lab7zero',
    detail:
      'Leads frontier AI systems engineered to be stable, trustworthy, and hardware-aware. Sets research direction, builds working mathematical prototypes, and turns safety invariants into verifiable software.',
    outcome: 'Founded two research organisations; shipped GPH-NeuroCore with measured, auditable invariants.',
    focusAreas: ['Research direction', 'Prototype → system', 'Safety as engineering'],
  },
  {
    period: '2024 — Present',
    role: 'Lead, Hardware–Software Co-design',
    org: 'GPH-NPU-PDN',
    detail:
      'Owns the boundary between neural curvature models and physical silicon: 4-phase 100 A power delivery, thermal noise suppression, Q4.12 fixed-point solver latency, and sub-10 ns trip protection.',
    outcome: 'IC-GPH-v5 solver < 5 ns and LOG-401 trip protection < 10 ns in hardware-aware design.',
    focusAreas: ['Q4.12 fixed-point', 'Multiphase PDN telemetry', 'Accelerator reliability'],
  },
  {
    period: '2023 — Present',
    role: 'Principal Data Scientist',
    org: 'GeoPollobDynamics',
    detail:
      'Leads geospatial ML and applied data science, emphasizing measurable business outcomes, statistical evaluation rigor, and reproducible models that hold up outside laboratory benchmarks.',
    outcome: 'Applied ML scaled from research to production deployment with robust evaluation.',
    focusAreas: ['Geospatial ML', 'Causal & statistical rigor', 'Production evaluation'],
  },
];

export const BEFORE_AFTER_CHARTS = {
  conditioning: [
    { label: 'Before', value: 50.0 },
    { label: 'After', value: 9.167 },
  ],
  skew: [
    { label: 'Before', value: 45.0 },
    { label: 'After', value: 2.5 },
  ],
  fidelity: [
    { label: 'Before', value: 0.4072 },
    { label: 'After', value: 0.8545 },
  ],
};

export const CAREER_GROWTH_SERIES = [
  { year: '2023', value: 1, label: 'AikoInfinity founded', scopeIndex: 62, googleAlignment: 74 },
  { year: '2024', value: 3, label: 'Lab7zero + GPH-NPU-PDN', scopeIndex: 79, googleAlignment: 85 },
  { year: '2025', value: 5, label: 'Titan-GPH + Quantum control', scopeIndex: 91, googleAlignment: 93 },
  { year: '2026', value: 7, label: 'GeoPollobDynamics scale', scopeIndex: 96, googleAlignment: 96 },
];

export const VERIFIED_INVARIANTS: CoreInvariantRow[] = [
  {
    subsystem: 'Tikhonov Spectral Anchor',
    specification: 'λ = 0.100 on H_λ = ∇²L(θ) + λI₄',
    guarantee: 'Compresses Hessian spectral condition ratio (1/μ₄ = 8.333)',
    baseline: 'κ₀ = 50.000',
    achieved: 'κ_λ = 9.167',
    improvement: '5.45× reduction',
    sourceArtifact: 'gph_neurocore_processor.py',
  },
  {
    subsystem: 'Omnimodal Eigen-Sync',
    specification: 'XᵀMX = I_p (50% Text / 30% Vision / 20% Logic)',
    guarantee: 'Eliminates textual hijacking across fused representations',
    baseline: 'Skew = 45.0',
    achieved: 'Skew = 2.5',
    improvement: '18.0× balance gain',
    sourceArtifact: 'gph_neurocore_final.py',
  },
  {
    subsystem: 'Hardware Jacobi Solver',
    specification: 'IC-GPH-v5 Q4.12 signed fixed-point (LSB = 2⁻¹²)',
    guarantee: '4×4 cyclic Givens spectral decomposition with trig guards',
    baseline: 'Software FP32 µs',
    achieved: '< 5 ns latency',
    improvement: 'Deterministic HW',
    sourceArtifact: 'gph_neurocore_processor.py',
  },
  {
    subsystem: 'SPD Safety Interlock',
    specification: 'LOG-401: ∀μᵢ ∈ eig(H_λ) : μᵢ > 0',
    guarantee: 'Trips on trace skew ΔL_iso > 0; gain bounded at 8.333',
    baseline: 'Unbounded gain',
    achieved: '< 10 ns / 8.333',
    improvement: 'Zero-collapse guard',
    sourceArtifact: 'gph_neurocore_processor.py',
  },
  {
    subsystem: 'Root-of-Trust Verifier',
    specification: 'T = σ(1.6 s_fact + 1.5 s_ctx − 2.0 p_viol)',
    guarantee: 'Blocks ungrounded, adversarial, or hallucinated emissions',
    baseline: 'Ungated logit',
    achieved: 'T ≥ 0.946 (≥2.863)',
    improvement: 'Pre-emission lock',
    sourceArtifact: 'gph_neurocore_qiskit_cirq.py',
  },
  {
    subsystem: 'CNOT Quantum Control',
    specification: 'OpenQASM 2.0 Bell |Φ⁺⟩ + rz(0.100) phase lock',
    guarantee: 'Dual Qiskit/Cirq parity; 6× thermal dephasing suppression',
    baseline: 'F = 0.4072',
    achieved: 'F = 0.8545 (1.0000*)',
    improvement: '+109.8% fidelity',
    sourceArtifact: 'gph_neurocore_qiskit_cirq.py',
  },
  {
    subsystem: 'Saddle Slingshot Escape',
    specification: 'γ · I(λ_min(Ĥ_t) < 0) · v_min perturbation',
    guarantee: 'Escapes negative-curvature plateaus in second-order updates',
    baseline: '1× SGD drift',
    achieved: '3×–10× escape',
    improvement: 'Up to 10× faster',
    sourceArtifact: 'gph_neurocore_processor.py',
  },
];

export const DEFAULT_DOSSIER_ITEMS: DossierItemData[] = [
  {
    id: 'career-aiko',
    category: 'career',
    title: 'Founder & Principal AI Systems Architect',
    organization: 'AikoInfinity & Lab7zero',
    period: '2023 – Present',
    impactMetric: '5.45× conditioning · 18× skew',
    impactValue: 98,
    summary:
      'Founded two research organisations shipping stable, trustworthy, hardware-aware frontier AI systems including GPH-NeuroCore and Titan-GPH Gate.',
    domain: 'Frontier AI & Research Direction',
    sortOrder: 1,
    isPublic: true,
    isDefault: true,
  },
  {
    id: 'career-npu',
    category: 'career',
    title: 'Lead, Hardware–Software Co-design',
    organization: 'GPH-NPU-PDN',
    period: '2024 – Present',
    impactMetric: '< 5 ns solver / < 10 ns trip',
    impactValue: 96,
    summary:
      'Owns the boundary between models and silicon: multiphase 100 A power delivery, thermal noise modelling (6× suppression), Q4.12 Jacobi solver, and LOG-401 trip protection.',
    domain: 'Silicon Co-Design & Reliability',
    sortOrder: 2,
    isPublic: true,
    isDefault: true,
  },
  {
    id: 'career-geo',
    category: 'career',
    title: 'Principal Data Scientist',
    organization: 'GeoPollobDynamics',
    period: '2023 – Present',
    impactMetric: 'Research → scaled production',
    impactValue: 94,
    summary:
      'Leads geospatial ML and applied data science with emphasis on measurable outcomes, robust statistical evaluation, and decisions that hold up outside the lab.',
    domain: 'Geospatial ML & Applied DS',
    sortOrder: 3,
    isPublic: true,
    isDefault: true,
  },
  {
    id: 'lead-doctrine',
    category: 'leadership',
    title: 'Unified Full-Stack Research-to-Silicon Doctrine',
    organization: 'AikoInfinity · Lab7zero',
    period: '2024 – 2026',
    impactMetric: '4 verified core artifacts',
    impactValue: 96,
    summary:
      'Authored formal specifications alongside executable PyTorch, fixed-point hardware emulator, and OpenQASM 2.0 code so research scientists and hardware engineers share one verifiable contract.',
    domain: 'Technical Strategy & Alignment',
    sortOrder: 4,
    isPublic: true,
    isDefault: true,
  },
  {
    id: 'lead-safety',
    category: 'leadership',
    title: 'Fail-Closed Safety & Pre-Emission Verification Culture',
    organization: 'GPH-NeuroCore Standards',
    period: '2023 – 2026',
    impactMetric: 'T ≥ 0.946 · logit ≥ 2.863',
    impactValue: 97,
    summary:
      'Institutionalized deterministic release gates (LOG-401 SPD invariance + Titan-GPH verifier + exact NumPy statevector fallback) across hybrid cloud-quantum workflows.',
    domain: 'Governance & AI Safety',
    sortOrder: 5,
    isPublic: true,
    isDefault: true,
  },
];

export const TECHNICAL_EXPERTISE_RADAR = [
  { skill: 'Second-Order ML', proficiency: 98, googleBar: 88 },
  { skill: 'Multimodal Safety', proficiency: 97, googleBar: 86 },
  { skill: 'Quantum (Cirq/QASM)', proficiency: 94, googleBar: 80 },
  { skill: 'HW Co-Design (Q4.12)', proficiency: 96, googleBar: 82 },
  { skill: 'Robustness / Bounds', proficiency: 97, googleBar: 88 },
  { skill: 'Geospatial / Stats', proficiency: 94, googleBar: 89 },
  { skill: 'Tech Leadership', proficiency: 95, googleBar: 87 },
];

export const REPOSITORY_ARTIFACTS = [
  {
    name: 'README.md',
    publicPath: `${ASSET_BASE}assets/aistudio/README__1__9213c94a.md`,
    language: 'Markdown',
    summary: 'Unified GPH-NeuroCore architectural specification, invariant table, and governing equation.',
  },
  {
    name: 'gph_neurocore_processor.py',
    publicPath: `${ASSET_BASE}assets/aistudio/gph_neurocore_processor_c28060da.py`,
    language: 'Python (PyTorch)',
    summary: 'IC-GPH-v5 Q4.12 fixed-point Jacobi eigensolver, multiphase shunt sensing, LOG-401 interlock, and ML brain loop.',
  },
  {
    name: 'gph_neurocore_qiskit_cirq.py',
    publicPath: `${ASSET_BASE}assets/aistudio/gph_neurocore_qiskit_cirq_6e9e1526.py`,
    language: 'Python (Cirq / Qiskit)',
    summary: 'Cross-platform OpenQASM 2.0 Bell state runner coupled with LOG-401 pre-check and Titan-GPH verification.',
  },
];

export type GoogleOrgLens = 'all' | 'deepmind' | 'tpu' | 'quantum';

export interface OrgLensProfile {
  id: GoogleOrgLens;
  label: string;
  headlineMetric: string;
  focusThesis: string;
  primaryArtifact: string;
  plan: Array<{ window: string; phase: string; deliverable: string; exitMetric: string }>;
}

export const GOOGLE_ORG_LENSES: Record<GoogleOrgLens, OrgLensProfile> = {
  all: {
    id: 'all',
    label: 'All Google Pillars',
    headlineMetric: 'κ_λ = 9.167 · Skew 2.5 · T ≥ 0.946 · F = 0.8545',
    focusThesis:
      'Bridges model optimization, multimodal safety gating, silicon-aware fixed-point reliability, and quantum gate control under one mathematically auditable contract.',
    primaryArtifact: 'README.md',
    plan: [
      {
        window: 'Days 1–30',
        phase: 'Audit & Baseline',
        deliverable: 'Profile existing training divergence logs, modal gradient skew, and pre-emission safety thresholds across priority pipelines.',
        exitMetric: 'Signed failure-mode taxonomy & baseline metrics',
      },
      {
        window: 'Days 31–60',
        phase: 'Pilot & Calibration',
        deliverable: 'Deploy shadow-mode curvature conditioning (λ anchor), Eigen-Sync trace balance checks, and calibrated logistic safety gates.',
        exitMetric: 'Verified offline stability gain with zero latency regression',
      },
      {
        window: 'Days 61–90',
        phase: 'Production & Standards',
        deliverable: 'Promote gated runbook to production CI/CD with deterministic fallback parity, dashboards, and cross-team engineering documentation.',
        exitMetric: 'Auditable launch sign-off & measurable run efficiency lift',
      },
    ],
  },
  deepmind: {
    id: 'deepmind',
    label: 'DeepMind / Gemini',
    headlineMetric: 'Skew 45.0 → 2.5 (−94.4%) · T ≥ 0.946 (logit ≥ 2.863)',
    focusThesis:
      'Prevents textual token dominance in joint multimodal backbones via orthogonal 50/30/20 trace balance while enforcing calibrated pre-emission Root-of-Trust safety verification.',
    primaryArtifact: 'README.md',
    plan: [
      {
        window: 'Days 1–30',
        phase: 'Modal Balance Diagnostic',
        deliverable: 'Measure cross-modal eigenvalue ratios across text, vision, and symbolic reasoning heads during alignment fine-tuning.',
        exitMetric: 'Baseline modal skew spectrum across evaluation slices',
      },
      {
        window: 'Days 31–60',
        phase: 'Titan-GPH Shadow Gate',
        deliverable: 'Calibrate factual grounding (s_fact), context (s_ctx), and policy violation (−2.0 p_viol) weights on adversarial safety benchmarks.',
        exitMetric: 'Precision/recall frontier lock at target T threshold',
      },
      {
        window: 'Days 61–90',
        phase: 'Alignment Loop Integration',
        deliverable: 'Ship curvature-aware update hooks and automated pre-emission safety regression gates for multimodal releases.',
        exitMetric: 'Reduced hallucination escapes & fewer diverged runs',
      },
    ],
  },
  tpu: {
    id: 'tpu',
    label: 'Cloud TPU / XLA',
    headlineMetric: 'Solver < 5 ns · Trip < 10 ns · Gain ≤ 8.333',
    focusThesis:
      'Couples physical multiphase power-delivery telemetry directly with Q4.12 fixed-point spectral decomposition and fail-closed SPD safety interlocks.',
    primaryArtifact: 'gph_neurocore_processor.py',
    plan: [
      {
        window: 'Days 1–30',
        phase: 'Telemetry & Precision Audit',
        deliverable: 'Map transient step-load anomalies and low-precision quantization drift in XLA / accelerator matrix kernels.',
        exitMetric: 'Quantized stability profile vs. FP32 reference',
      },
      {
        window: 'Days 31–60',
        phase: 'SPD Interlock Prototype',
        deliverable: 'Prototype bounded-gain preconditioners (1/μ_min guard) and fast damping escalation when minimum eigenvalues dip.',
        exitMetric: 'Zero unguarded divergence under synthetic skew faults',
      },
      {
        window: 'Days 61–90',
        phase: 'Fleet Reliability Rollout',
        deliverable: 'Deliver reproducible co-simulation benchmarks bridging hardware telemetry alerts to training checkpoint health.',
        exitMetric: 'Lower wasted TPU-hours & predictable tail serving',
      },
    ],
  },
  quantum: {
    id: 'quantum',
    label: 'Quantum AI (Cirq)',
    headlineMetric: 'CNOT F: 0.4072 → 0.8545 · 6× Thermal Suppression',
    focusThesis:
      'Delivers native OpenQASM 2.0 / Cirq control circuits with Tikhonov rz(0.100) phase locking, pre-dispatch hardware safety gating, and exact deterministic statevector fallbacks.',
    primaryArtifact: 'gph_neurocore_qiskit_cirq.py',
    plan: [
      {
        window: 'Days 1–30',
        phase: 'Noise & Fidelity Baseline',
        deliverable: 'Benchmark two-qubit entangling gate dephasing error sources and Cirq QASM ingestion parity across simulators.',
        exitMetric: 'Reproducible statevector vs. noisy fidelity baseline',
      },
      {
        window: 'Days 31–60',
        phase: 'Phase-Lock Optimization',
        deliverable: 'Apply second-order curvature-conditioned pulse calibration and pre-dispatch SPD checks before hardware queue submission.',
        exitMetric: 'Demonstrated fidelity lift & blocked unstable circuits',
      },
      {
        window: 'Days 61–90',
        phase: 'CI Verification Suite',
        deliverable: 'Standardize dual-backend tomography reports and zero-dependency deterministic fallback tests for rapid researcher iteration.',
        exitMetric: 'Faster calibration turnarounds & auditable telemetry',
      },
    ],
  },
};
