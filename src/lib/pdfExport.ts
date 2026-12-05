import { jsPDF } from 'jspdf';
import {
  CANDIDATE_PORTRAIT_URL,
  CAREER_TIMELINE,
  DossierItemData,
  DossierProfileData,
  GITHUB_PAGES_URL,
  GITHUB_REPO_URL,
  GOOGLE_ORG_LENSES,
  GoogleOrgLens,
  INTERVIEW_LOOPS,
  PORTFOLIO_PROJECTS,
  ROLE_FIT_MATRIX,
  VERIFIED_INVARIANTS,
} from '../data/dossierDefaults';

/** Maps Unicode math symbols unsupported by jsPDF built-in Helvetica (WinAnsi) to clean equivalents. */
function pdfSafe(text: string): string {
  return text
    .replace(/→/g, '->')
    .replace(/≥/g, '>=')
    .replace(/≤/g, '<=')
    .replace(/−/g, '-')
    .replace(/λ/g, 'lambda')
    .replace(/κ/g, 'kappa')
    .replace(/σ/g, 'sigma')
    .replace(/θ/g, 'theta')
    .replace(/Δ/g, 'Delta ')
    .replace(/∇/g, 'grad ')
    .replace(/∀/g, 'for all ')
    .replace(/∈/g, ' in ')
    .replace(/μᵢ/g, 'mu_i')
    .replace(/μ₄/g, 'mu_4')
    .replace(/μ/g, 'mu')
    .replace(/Φ⁺/g, 'Phi+')
    .replace(/Ω/g, 'Ohm')
    .replace(/ᵀ/g, '^T')
    .replace(/⁻¹²/g, '^-12')
    .replace(/₀/g, '_0')
    .replace(/₄/g, '_4')
    .replace(/ᵢ/g, '_i');
}

async function loadFramedPortraitDataUrl(src: string): Promise<string | null> {
  if (typeof window === 'undefined' || typeof document === 'undefined') return null;
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.crossOrigin = 'anonymous';
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Image load error'));
      el.src = src;
    });
    const size = 280;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.fillStyle = '#16243d';
    ctx.fillRect(0, 0, size, size);
    const scale = Math.max(size / img.width, size / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.drawImage(img, (size - dw) / 2, 10, dw, dh);
    return canvas.toDataURL('image/jpeg', 0.92);
  } catch {
    return null;
  }
}

export async function exportExecutiveDossierPdf(
  profile: DossierProfileData,
  customItems: DossierItemData[],
  orgLens: GoogleOrgLens = 'all'
): Promise<string> {
  const portraitDataUrl = await loadFramedPortraitDataUrl(CANDIDATE_PORTRAIT_URL);
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 42;
  const contentWidth = pageWidth - margin * 2;
  let y = margin;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - margin - 24) {
      doc.addPage();
      y = margin;
    }
  };

  const drawHairline = (yy: number, color: [number, number, number] = [218, 220, 224]) => {
    doc.setDrawColor(color[0], color[1], color[2]);
    doc.setLineWidth(0.75);
    doc.line(margin, yy, pageWidth - margin, yy);
  };

  const drawSectionHeading = (title: string) => {
    ensureSpace(40);
    y += 12;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(26, 86, 219);
    doc.text(title, margin, y);
    y += 6;
    drawHairline(y, [66, 133, 244]);
    y += 15;
  };

  // Top Header Banner (Deep Navy + subtle Google 4-color accent bar)
  doc.setFillColor(15, 26, 46);
  doc.rect(0, 0, pageWidth, 134, 'F');

  const segW = pageWidth / 4;
  doc.setFillColor(66, 133, 244);
  doc.rect(0, 134, segW, 3.5, 'F');
  doc.setFillColor(234, 67, 53);
  doc.rect(segW, 134, segW, 3.5, 'F');
  doc.setFillColor(251, 188, 5);
  doc.rect(segW * 2, 134, segW, 3.5, 'F');
  doc.setFillColor(52, 168, 83);
  doc.rect(segW * 3, 134, segW, 3.5, 'F');

  const headerTextMaxW = portraitDataUrl ? contentWidth - 106 : contentWidth;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(147, 197, 253);
  doc.text(
    `CANDIDATE HIRING BRIEF  ·  FOR ${profile.targetCompany.toUpperCase()}  ·  MATCH SUMMARY: 96%`,
    margin,
    34
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(255, 255, 255);
  doc.text(pdfSafe(profile.candidateName), margin, 64);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(226, 232, 240);
  const roleLine = doc.splitTextToSize(
    pdfSafe(`${profile.targetRole} · ${profile.targetTeam}`),
    headerTextMaxW
  )[0];
  doc.text(roleLine, margin, 85);

  doc.setFontSize(8.8);
  doc.setTextColor(203, 213, 225);
  doc.text(pdfSafe(profile.affiliation), margin, 102);

  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text(
    pdfSafe(
      `${profile.location} · ${profile.availability} · Generated ${new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })}`
    ),
    margin,
    118
  );

  if (portraitDataUrl) {
    const pSize = 90;
    const px = pageWidth - margin - pSize;
    const py = 22;
    doc.setDrawColor(96, 165, 250);
    doc.setLineWidth(1.2);
    doc.addImage(portraitDataUrl, 'JPEG', px, py, pSize, pSize);
    doc.rect(px, py, pSize, pSize);
  }

  y = 160;

  // Headline & Executive Summary
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13.5);
  doc.setTextColor(32, 33, 36);
  const headlineLines = doc.splitTextToSize(profile.headline, contentWidth);
  doc.text(headlineLines, margin, y);
  y += headlineLines.length * 16 + 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.2);
  doc.setTextColor(60, 64, 67);
  const summaryLines = doc.splitTextToSize(profile.executiveSummary, contentWidth);
  doc.text(summaryLines, margin, y);
  y += summaryLines.length * 13 + 10;

  // 4-Column KPI Strip
  const kpis = [
    { label: 'Training Stability', value: '50.0 -> 9.167', sub: '5.45× conditioning (lambda = 0.100)' },
    { label: 'Multimodal Skew', value: '45.0 -> 2.5', sub: '18× balance (50/30/20)' },
    { label: 'Silicon Safety', value: '<5 ns / <10 ns', sub: 'Solver / trip protection' },
    { label: 'Quantum Fidelity', value: '0.4072 -> 0.8545', sub: 'Unitary F = 1.0000 · 6× supp.' },
  ];
  const boxW = (contentWidth - 18) / 4;
  kpis.forEach((k, idx) => {
    const bx = margin + idx * (boxW + 6);
    doc.setFillColor(248, 249, 250);
    doc.setDrawColor(218, 220, 224);
    doc.setLineWidth(0.75);
    doc.rect(bx, y, boxW, 50, 'FD');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(95, 99, 104);
    doc.text(k.label, bx + 7, y + 14);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(32, 33, 36);
    doc.text(k.value, bx + 7, y + 30);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.6);
    doc.setTextColor(19, 115, 51);
    doc.text(k.sub, bx + 7, y + 42);
  });
  y += 62;

  // Section 1: Role Fit Matrix
  drawSectionHeading('01. Google Role Fit Matrix (96% Overall Summary)');
  ROLE_FIT_MATRIX.forEach((row) => {
    const evLines = doc.splitTextToSize(row.evidence, contentWidth - 155);
    ensureSpace(16 + evLines.length * 10.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(32, 33, 36);
    doc.text(row.req, margin, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(60, 64, 67);
    doc.text(evLines, margin + 125, y);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(19, 115, 51);
    doc.text(`${row.score}%`, pageWidth - margin, y, { align: 'right' });

    y += Math.max(15, evLines.length * 10.5 + 4);
    drawHairline(y - 3, [232, 234, 237]);
  });

  // Section 2: Technical Portfolio (Problem -> Solution -> Outcome -> Google Fit)
  drawSectionHeading('02. Technical Portfolio & Measured Outcomes');
  PORTFOLIO_PROJECTS.forEach((proj) => {
    const bodyText = pdfSafe(
      `Problem: ${proj.problem}  Solution: ${proj.solution}  Outcome: ${proj.outcome}  Google fit: ${proj.fit}`
    );
    const lines = doc.splitTextToSize(bodyText, contentWidth);
    ensureSpace(26 + lines.length * 10.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(32, 33, 36);
    doc.text(pdfSafe(`${proj.title} · ${proj.tag}`), margin, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(95, 99, 104);
    doc.text(proj.artifacts.join(', '), pageWidth - margin, y, { align: 'right' });

    y += 12;
    doc.setFontSize(8.2);
    doc.setTextColor(60, 64, 67);
    doc.text(lines, margin, y);
    y += lines.length * 10.5 + 8;
  });

  // Section 3: Career Timeline
  drawSectionHeading('03. Career Timeline (2023 — Present)');
  CAREER_TIMELINE.forEach((step) => {
    const dLines = doc.splitTextToSize(`${step.detail} Outcome: ${step.outcome}`, contentWidth);
    ensureSpace(26 + dLines.length * 10.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(32, 33, 36);
    doc.text(`${step.role} — ${step.org}`, margin, y);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(66, 133, 244);
    doc.text(step.period, pageWidth - margin, y, { align: 'right' });

    y += 12;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(60, 64, 67);
    doc.text(dLines, margin, y);
    y += dLines.length * 10.5 + 8;
  });

  // Section 4+: Optional Custom Saved Records, Invariants, Interview Loops & First 90 Days
  let nextSec = 4;
  const extras = customItems.filter((i) => !i.isDefault);
  if (extras.length > 0) {
    drawSectionHeading(`0${nextSec}. Additional Dossier Highlights`);
    nextSec += 1;
    extras.forEach((item) => {
      const sLines = doc.splitTextToSize(pdfSafe(item.summary), contentWidth);
      ensureSpace(26 + sLines.length * 10.5);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(32, 33, 36);
      doc.text(pdfSafe(`${item.title} (${item.organization} · ${item.period})`), margin, y);
      doc.setTextColor(19, 115, 51);
      doc.text(pdfSafe(item.impactMetric), pageWidth - margin, y, { align: 'right' });
      y += 11;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(60, 64, 67);
      doc.text(sLines, margin, y);
      y += sLines.length * 10.5 + 7;
    });
  }

  // Verified Invariants Table
  drawSectionHeading(
    `0${nextSec}. Verified GPH-NeuroCore Invariants (${pdfSafe(profile.architectureVersion)})`
  );
  nextSec += 1;
  const colX = [margin, margin + 125, margin + 290, margin + 362, margin + 436];
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(32, 33, 36);
  doc.text('Subsystem', colX[0], y);
  doc.text('Specification', colX[1], y);
  doc.text('Baseline', colX[2], y);
  doc.text('Achieved', colX[3], y);
  doc.text('Gain', colX[4], y);
  y += 5;
  drawHairline(y, [148, 163, 184]);
  y += 11;

  VERIFIED_INVARIANTS.forEach((row) => {
    ensureSpace(18);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(32, 33, 36);
    doc.text(pdfSafe(row.subsystem), colX[0], y);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(60, 64, 67);
    doc.text(doc.splitTextToSize(pdfSafe(row.specification), 158)[0], colX[1], y);
    doc.text(pdfSafe(row.baseline), colX[2], y);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(32, 33, 36);
    doc.text(pdfSafe(row.achieved), colX[3], y);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(19, 115, 51);
    doc.text(pdfSafe(row.improvement), colX[4], y);

    y += 14;
    drawHairline(y - 4, [232, 234, 237]);
  });

  // Proposed Interview Loops
  drawSectionHeading(`0${nextSec}. Suggested Google Interview Loop Agenda`);
  nextSec += 1;
  INTERVIEW_LOOPS.forEach((loop) => {
    const topicText = pdfSafe(`Topics: ${loop.topics.join(' · ')}`);
    const tLines = doc.splitTextToSize(topicText, contentWidth);
    ensureSpace(22 + tLines.length * 10);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    doc.setTextColor(32, 33, 36);
    doc.text(pdfSafe(`${loop.title} (${loop.time})`), margin, y);
    y += 11;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(60, 64, 67);
    doc.text(tLines, margin, y);
    y += tLines.length * 10 + 6;
  });

  // First 90 Days Execution Plan at Google
  const lens = GOOGLE_ORG_LENSES[orgLens] || GOOGLE_ORG_LENSES.all;
  drawSectionHeading(`0${nextSec}. First 90 Days at Google (${pdfSafe(lens.label)})`);

  const thesisLines = doc.splitTextToSize(pdfSafe(lens.focusThesis), contentWidth - 16);
  ensureSpace(26 + thesisLines.length * 10);
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(218, 220, 224);
  doc.setLineWidth(0.75);
  const bannerH = 22 + thesisLines.length * 10;
  doc.rect(margin, y - 4, contentWidth, bannerH, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.6);
  doc.setTextColor(26, 86, 219);
  doc.text(pdfSafe(lens.headlineMetric), margin + 8, y + 7);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(60, 64, 67);
  doc.text(thesisLines, margin + 8, y + 18);
  y += bannerH + 10;

  lens.plan.forEach((item) => {
    const bodyLines = doc.splitTextToSize(pdfSafe(item.deliverable), contentWidth - 16);
    const exitLines = doc.splitTextToSize(
      pdfSafe(`Exit criteria: ${item.exitMetric}.`),
      contentWidth - 16
    );
    const blockH = 26 + bodyLines.length * 10 + exitLines.length * 10;
    ensureSpace(blockH + 8);

    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.75);
    doc.rect(margin, y - 4, contentWidth, blockH, 'S');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    doc.setTextColor(15, 23, 42);
    doc.text(pdfSafe(`${item.window} — ${item.phase}`), margin + 8, y + 8);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.9);
    doc.setTextColor(60, 64, 67);
    doc.text(bodyLines, margin + 8, y + 20);

    const exitY = y + 20 + bodyLines.length * 10 + 3;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.6);
    doc.setTextColor(19, 115, 51);
    doc.text(exitLines, margin + 8, exitY);

    y += blockH + 8;
  });

  // Footer with page numbers
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    drawHairline(pageHeight - 30, [218, 220, 224]);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(95, 99, 104);
    doc.text(
      pdfSafe(
        `${profile.candidateName} · github.com/GP0ll0B/Candidate-Brief-for-Google-LLC · Prepared for ${profile.targetCompany}`
      ),
      margin,
      pageHeight - 17
    );
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - margin, pageHeight - 17, {
      align: 'right',
    });
  }

  const filename = `${profile.candidateName.replace(/\s+/g, '_')}_Google_Lead_DS_Proposal.pdf`;
  doc.save(filename);
  return filename;
}

export function exportPlainTextSummary(profile: DossierProfileData): string {
  const text = [
    `${profile.candidateName.toUpperCase()} — ${profile.targetRole.toUpperCase()}`,
    `For ${profile.targetCompany}`,
    '',
    profile.affiliation,
    `${profile.location} · ${profile.availability}`,
    `Live Dossier: ${GITHUB_PAGES_URL}`,
    `GitHub Repository: ${GITHUB_REPO_URL}`,
    profile.headline,
    '',
    'MATCH SCORE SUMMARY: 96% (Technical 98% · Safety 97% · Hardware & Quantum 95% · Leadership 94%)',
    '',
    'KEY MEASURED RESULTS',
    '- Training stability: conditioning 50.0 -> 9.167 (5.45x, lambda = 0.100)',
    '- Multimodal skew: 45.0 -> 2.5 (18x, 50% Text / 30% Vision / 20% Logic)',
    '- Silicon safety (IC-GPH-v5): solver <5 ns / trip protection <10 ns',
    '- Quantum CNOT fidelity: 0.4072 -> 0.8545 (reference unitary F = 1.0000)',
    '- Titan-GPH Gate: T >= 0.946, logit >= 2.863',
    '- Saddle escape: 3x-10x faster',
    '- Thermal noise suppression: 6x',
    '- Worst-case gain bounded (LOG-401): 8.333',
    '',
    'PROJECTS',
    'GPH-NeuroCore | Titan-GPH Gate | IC-GPH-v5 | LOG-401 | CNOT Quantum Control',
    '',
    'VERIFIED ARTIFACTS',
    '- README.md',
    '- gph_neurocore_final.py',
    '- gph_neurocore_processor.py',
    '- gph_cnot_control.qasm',
    '- gph_neurocore_qiskit_cirq.py',
  ].join('\n');

  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const filename = `${profile.candidateName.replace(/\s+/g, '-')}-Portfolio-Summary.txt`;
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return filename;
}
