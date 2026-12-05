# Project Instructions

## Repository overview

- **Repository:** `GP0ll0B/Candidate-Brief-for-Google-LLC` (published via GitHub Pages at `https://gp0ll0b.github.io/Candidate-Brief-for-Google-LLC/`).
- **Application:** **GPH Executive Dossier** — React 19 + TypeScript + Vite 8 + Tailwind CSS v4 operational candidate proposal dashboard presenting Gazi Pollob Hussain for a Lead Data Scientist & AI Researcher role at Google LLC.
- **Key files & directories:**
  - [README.md](../README.md) — Executive summary, verified benchmarks, local setup, and deployment notes.
  - [package.json](../package.json) — Scripts (`dev`, `build`, `preview`, `lint`, `clean`) and dependencies (`react`, `vite`, `tailwindcss`, `firebase`, `recharts`, `jspdf`, `otpauth`, `qrcode`, `lucide-react`).
  - [src/App.tsx](../src/App.tsx) — Main shell, navigation, theme (`light` / `dark` / `high-contrast`), Firebase Auth & Firestore subscriptions, and PDF/text export wiring.
  - [src/components/](../src/components/) — Modular views (`OverviewSection`, `HiringRubricSection`, `ImpactSection`, `ExpertiseSection`, `GitHubWebpagePanel`, `NeuroCoreLabSection`, `AnalyticsSection`, `AccountSection`, `ErrorBoundary`).
  - [src/data/dossierDefaults.ts](../src/data/dossierDefaults.ts) — Typed candidate defaults, verified GPH-NeuroCore benchmarks, role fit matrix, team-lens 30/60/90-day onboarding plans, and canonical asset/GitHub URLs (`import.meta.env.BASE_URL`).
  - [src/lib/](../src/lib/) — `firebase.ts` (named Firestore DB initialization & error handling), `neurocoreMath.ts` (Q4.12 Jacobi solver & simulator), `pdfExport.ts` (`jsPDF` dossier export), and `totp.ts` (RFC 6238 TOTP MFA).
  - [public/assets/aistudio/](../public/assets/aistudio/) — Candidate portrait cutout and attached GPH-NeuroCore source artifacts (`README`, `gph_neurocore_processor.py`, `gph_neurocore_qiskit_cirq.py`).
  - [firestore.rules](../firestore.rules) & [firebase-blueprint.json](../firebase-blueprint.json) — Strict RBAC and schema validation rules for Cloud Firestore.
  - [.github/workflows/deploy-pages.yml](./workflows/deploy-pages.yml) — Automated GitHub Pages build and deployment workflow (do **not** add `jekyll-gh-pages.yml`).

## Working in this repository

- Inspect relevant files before editing and keep changes focused and minimal.
- Resolve all files under `public/` using `import.meta.env.BASE_URL` so assets load on both root (`/`) and GitHub Pages subpath (`/Candidate-Brief-for-Google-LLC/`) deployments.
- Use Tailwind CSS v4 utility classes (`@import "tailwindcss";` in [src/index.css](../src/index.css)); avoid unrequested frameworks, inline styles, or separate CSS files.
- Keep UI typography crisp and accessible across `light`, `dark`, and WCAG AAA `high-contrast` modes, plus `@media print` page breaks.
- Never hardcode secrets or private API keys. Validate external URLs strictly (`https:`) and never call `window.alert` or `window.open`.
- Preserve the exact field allowlist enforced by [firestore.rules](../firestore.rules) when editing Firestore write payloads (for example, `dossier/primary` enforces a 12-key `hasOnly` rule).
- Use real Firebase and public GitHub REST API data; do not introduce mock or placeholder metrics.

## Validation

Run repository-defined checks after modifying TypeScript, React, CSS, or Vite configuration:

- Type-check: `npm run lint` (`tsc --noEmit`)
- Production build (root): `npm run build` (`vite build`)
- GitHub Pages subpath build: `VITE_BASE_PATH="/Candidate-Brief-for-Google-LLC/" npm run build`
