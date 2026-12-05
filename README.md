# GPH Executive Dossier

[![Deploy static content to Pages](https://github.com/GP0ll0B/Candidate-Brief-for-Google-LLC/actions/workflows/static.yml/badge.svg)](https://github.com/GP0ll0B/Candidate-Brief-for-Google-LLC/actions/workflows/static.yml)

**Operational Candidate Proposal Dashboard — Gazi Pollob Hussain for Lead Data Scientist & AI Researcher at Google LLC**

- **Live Webpage (GitHub Pages):** https://gp0ll0b.github.io/Candidate-Brief-for-Google-LLC/
- **Repository:** https://github.com/GP0ll0B/Candidate-Brief-for-Google-LLC
- **Affiliation:** AikoInfinity · Lab7zero · GeoPollobDynamics

---

## Executive Highlights (Verified GPH-NeuroCore v5.0 Benchmarks)

| Metric | Baseline | Achieved | Improvement |
| --- | ---: | ---: | ---: |
| Spectral Condition Number (`κ`, `λ = 0.100`) | `50.000` | `9.167` | `5.45×` tighter |
| Omnimodal Skew Ratio (`50/30/20` Eigen-Sync) | `45.0` | `2.5` | `18.0×` balance gain |
| Silicon Solver / SPD Safety Interlock (`IC-GPH-v5` / `LOG-401`) | Software FP32 µs | `<5 ns / <10 ns` | Bounded gain `≤ 8.333` |
| Quantum CNOT Mean Fidelity (OpenQASM 2.0 / Cirq) | `0.4072` | `0.8545` | `+109.8%` (`F = 1.0000` ref) |
| Titan-GPH Root-of-Trust Pre-Emission Gate | Uncalibrated | `T ≥ 0.946` | `logit ≥ 2.863` |

## Key Capabilities

- **Hiring Snapshot & Team-Lens Selector:** Executive brief with before/after evidence charts, 96% role-fit breakdown, verified invariants table, and tailored 30/60/90-day onboarding plans for **DeepMind / Gemini**, **Cloud TPU / XLA**, **Quantum AI (Cirq)**, or **All Google Pillars**.
- **Google Hiring Rubric & Interview Loops:** Interactive 4-axis structured evaluation (`Technical Depth`, `Problem Solving`, `Leadership`, `Googleyness`), one-click **Copy HC Summary** packet builder, 210-minute 4-round interview loop agenda, and Firestore-backed feedback & scheduling.
- **Technical Portfolio & Career Timeline:** Interactive progression (2023–Present), 5 Problem → Solution → Outcome → Google Fit case studies, searchable Firestore records, and deep-linked artifact navigation.
- **Expertise, Source Inspector & Live GitHub Integration:** 7-axis competency radar vs. Google L6 baseline, Omnimodal Eigen-Sync trace chart, attached repository file viewer/downloader (`README.md`, `gph_neurocore_processor.py`, `gph_neurocore_qiskit_cirq.py`), and live public GitHub REST API integration.
- **Interactive NeuroCore Co-Simulation Lab:** Browser TypeScript port of the `IC-GPH-v5` Q4.12 cyclic Jacobi 4×4 eigensolver, `PH-101..104` shunt sensing, `LOG-401` SPD interlock, `Titan-GPH` verifier, and Bell state circuit simulator.
- **PDF & Print Export:** Programmatic multi-page PDF export (`jsPDF`) featuring embedded framed portrait and team-tailored 90-day plan, plus paginated `@media print` stylesheets (`Light`, `Dark`, and `WCAG AAA High-Contrast` modes).
- **Real-Time Analytics & MFA Account Security:** Live Firestore engagement/conversion funnel, Hiring Committee rubric consensus averages, Google Sign-In, and RFC 6238 TOTP multi-factor authentication with SHA-256 recovery backup codes.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Recharts, Lucide Icons
- **Backend & Security:** Firebase Authentication, Cloud Firestore (strict schema/RBAC security rules), RFC 6238 TOTP (`otpauth` + `qrcode`)
- **Export:** `jsPDF` (PDF dossier) + plain-text executive summary

## Local Development

```bash
npm install
npm run dev
```

Build and type-check:

```bash
npm run lint
npm run build
npm run build:pages # GitHub Pages subpath build (/Candidate-Brief-for-Google-LLC/)
```

## Automatic GitHub Pages Deployment

Pushes to `main` (or `master`) automatically build and deploy via `.github/workflows/static.yml`, configuring the proper `VITE_BASE_PATH` (`/Candidate-Brief-for-Google-LLC/`), `404.html` SPA fallback, `.nojekyll`, `robots.txt`, and `sitemap.xml`.

### One-Time Repository Setup
1. Open **Settings → Pages** and set **Source** to **GitHub Actions**.
2. To enable Google Sign-In on the live GitHub Pages site, add `gp0ll0b.github.io` under **Firebase Console → Authentication → Settings → Authorized domains**.
