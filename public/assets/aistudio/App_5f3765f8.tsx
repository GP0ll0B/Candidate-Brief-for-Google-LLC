import React, { useEffect, useMemo, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Activity, Brain, Bookmark, CalendarCheck, CheckCircle2, ChevronDown, Cpu, Download, Eye, FileText, Fingerprint, Gauge, Lock, Mail, MapPin, Microscope, ShieldCheck, Sparkles, Star, TrendingUp, Users, XCircle } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import heroDarkUrl from 'container:///mnt/data/src/assets/906da1ff7b8aeaca-gazi_dark_navy.png';

const NAV = [
  { id:'snapshot', label:'Snapshot' },
  { id:'fit', label:'Role Fit' },
  { id:'rubric', label:'Rubric' },
  { id:'evidence', label:'Proof' },
  { id:'interviews', label:'Interview Loops' },
  { id:'career', label:'Career' },
  { id:'portfolio', label:'Portfolio' },
  { id:'hiring-tools', label:'Hiring Tools' },
];

const conditioning = [{label:'Before', value:50},{label:'After', value:9.167}];
const skew = [{label:'Before', value:45},{label:'After', value:2.5}];
const fidelity = [{label:'Before', value:0.4072},{label:'After', value:0.8545}];
const careerChart = [
  {year:'2023', value:1, label:'AikoInfinity founded'},
  {year:'2024', value:3, label:'Lab7zero + GPH-NPU-PDN'},
  {year:'2025', value:5, label:'Titan-GPH + Quantum control'},
  {year:'2026', value:7, label:'GeoPollobDynamics scale'},
];
const spark = [
  {d:'Mon', v:42},{d:'Tue', v:58},{d:'Wed', v:51},{d:'Thu', v:76},{d:'Fri', v:89},{d:'Sat', v:64},{d:'Sun', v:98},
];

const fitMatrix = [
  { req:'Second-order optimization', evidence:'GPH-NeuroCore: conditioning 50.0 → 9.167, with bounded gain and curvature-aware updates.', score:98, color:'#4285F4', verdict:'Strong fit' },
  { req:'Multimodal safety', evidence:'Titan-GPH Gate: calibrated acceptance at T ≥ 0.946, logit ≥ 2.863; skew 45.0 → 2.5.', score:97, color:'#34A853', verdict:'Strong fit' },
  { req:'Hardware–software co-design', evidence:'IC-GPH-v5: solver < 5 ns, trip protection < 10 ns, power-delivery and thermal modelling.', score:96, color:'#FBBC05', verdict:'Strong fit' },
  { req:'Quantum ML', evidence:'CNOT control: fidelity 0.4072 → 0.8545; unitary fidelity F = 1.0000.', score:94, color:'#EA4335', verdict:'Strong fit' },
  { req:'Leadership', evidence:'Founder and principal architect across AikoInfinity, Lab7zero, and GeoPollobDynamics since 2023.', score:95, color:'#4285F4', verdict:'Strong fit' },
];

const rubricSeed = [
  { key:'Technical Depth', color:'#4285F4', rating:5, evidence:'Measured results across optimization, safety, silicon, and quantum control — not prototypes alone.', note:'' },
  { key:'Problem Solving', color:'#34A853', rating:5, evidence:'Each project names the failure mode first, then the constraint, then the measured fix.', note:'' },
  { key:'Leadership', color:'#FBBC05', rating:4, evidence:'Sets research direction, owns the model-to-silicon boundary, and ships systems that must work outside the lab.', note:'' },
  { key:'Googleyness', color:'#EA4335', rating:5, evidence:'Bias to measurable outcomes, auditable decisions, and building for real users and real hardware.', note:'' },
];

const loops = [
  { title:'Technical Deep Dive', time:'60 min', color:'#4285F4', topics:['Second-order optimization under skew','Why conditioning 50.0 → 9.167 matters','Failure modes and worst-case bounds'], questions:['Walk through a training run that diverged. What did you measure first?','When would you choose a bounded gain over a faster update?'] },
  { title:'System Design', time:'60 min', color:'#34A853', topics:['Titan-GPH Gate as a production gate','Multimodal inputs, calibration, and thresholds','Serving behaviour under load'], questions:['Design a gate that must reject unsafe inputs without blocking valid ones.','How would you audit a gate decision after launch?'] },
  { title:'Research Presentation', time:'45 min', color:'#FBBC05', topics:['CNOT control and fidelity 0.4072 → 0.8545','Pulse-level calibration and evaluation','What would you try next?'], questions:['What was the limiting factor in the baseline control?','How did you know the improvement was real, not a metric artifact?'] },
  { title:'Leadership', time:'45 min', color:'#EA4335', topics:['Building AikoInfinity and Lab7zero','Model-to-silicon trade-offs','Working across research and hardware teams'], questions:['Tell us about a time a prototype could not survive hardware constraints.','How do you decide when a system is safe enough to ship?'] },
];

const projects = [
  { icon: Brain, tag:'TRAINING • SAFETY', title:'GPH-NeuroCore', problem:'Second-order training diverged under skew and sharp curvature.', solution:'Curvature-aware conditioning, bounded gain, and safety-aware updates.', outcome:'Conditioning 50.0 → 9.167. Skew 45.0 → 2.5.', fit:'DeepMind / Gemini: stable large-model training and safer alignment loops.', artifacts:['gph_neurocore_final.py','gph_neurocore_processor.py'] },
  { icon: ShieldCheck, tag:'MULTIMODAL SAFETY', title:'Titan-GPH Gate', problem:'Unsafe or mismatched multimodal inputs could pass a weak gate.', solution:'Calibrated gate with a hard acceptance threshold and logit evidence.', outcome:'Threshold T ≥ 0.946. Logit ≥ 2.863.', fit:'Gemini: trustworthy multimodal gating before generation or action.', artifacts:['gph_neurocore_final.py'] },
  { icon: Cpu, tag:'SILICON • HARDWARE', title:'IC-GPH-v5', problem:'Power-delivery noise and thermal effects threatened on-chip inference.', solution:'Hardware-aware design with fast solver and trip protection.', outcome:'Solver < 5 ns. Trip protection < 10 ns.', fit:'Cloud TPU / XLA: hardware–software co-design for reliable accelerators.', artifacts:['gph_neurocore_processor.py'] },
  { icon: Activity, tag:'ROBUSTNESS', title:'LOG-401', problem:'Worst-case inputs could produce unbounded or unsafe behaviour.', solution:'Explicit worst-case bounds and controlled gain across operating regimes.', outcome:'Worst-case gain bounded at 8.333.', fit:'Google Cloud: predictable serving behaviour under real-world load.', artifacts:['gph_neurocore_final.py'] },
  { icon: Microscope, tag:'QUANTUM', title:'CNOT Quantum Control', problem:'Noisy control limited entangling-gate quality.', solution:'Pulse-level control, calibration, and fidelity-aware optimisation.', outcome:'Fidelity 0.4072 → 0.8545. Unitary fidelity F = 1.0000.', fit:'Quantum AI: practical control methods for higher-fidelity operations.', artifacts:['gph_cnot_control.qasm','gph_neurocore_qiskit_cirq.py'] },
];

const timeline = [
  {period:'2023 — Present', role:'Founder & Principal AI Systems Architect', org:'AikoInfinity & Lab7zero', detail:'Leads frontier AI systems that must be stable, trustworthy, and hardware-aware. Sets research direction, builds prototypes, and turns safety constraints into working systems.', outcome:'Founded two research organisations; shipped measured, auditable systems.'},
  {period:'2024 — Present', role:'Lead, Hardware–Software Co-design', org:'GPH-NPU-PDN', detail:'Owns the boundary between models and silicon: power delivery, thermal behaviour, solver speed, and trip protection for neural accelerators.', outcome:'Solver < 5 ns and trip protection < 10 ns in hardware-aware design.'},
  {period:'2023 — Present', role:'Principal Data Scientist', org:'GeoPollobDynamics', detail:'Leads geospatial ML and applied data science, with emphasis on measurable outcomes, robust evaluation, and decisions that hold up outside the lab.', outcome:'Applied ML scaled from research to deployment with robust evaluation.'},
];

const feedPool = [
  'Hiring review — Role Fit Matrix viewed',
  'Recruiter — Titan-GPH Gate opened',
  'Hiring manager — Career timeline explored',
  'Engineer — IC-GPH-v5 hardware card opened',
  'Reviewer — Portfolio summary downloaded',
  'Hiring review — Quantum fidelity chart viewed',
  'Recruiter — Interview loop plan opened',
];

function scrollTo(id:string){ document.getElementById(id)?.scrollIntoView({behavior:'smooth'}); }

async function callApi(action:string, args:Record<string, unknown>){
  const response = await fetch("actions", {method: "POST", headers: {"content-type": "application/json"}, body: JSON.stringify({action, args})});
  const payload = await response.json().catch(()=>({}));
  if(!response.ok || payload.error) throw new Error(payload.error || "Request failed");
  return payload.data;
}

export default function App(){
  const [filter,setFilter] = useState('All');
  const [activeStep,setActiveStep] = useState(0);
  const [openLoop,setOpenLoop] = useState(0);
  const [shortlist,setShortlist] = useState<'none'|'shortlisted'|'rejected'|'references'>('none');
  const [toolNote,setToolNote] = useState('');
  const [demoEmail,setDemoEmail] = useState('');
  const [demoPass,setDemoPass] = useState('');
  const [demoMfa,setDemoMfa] = useState('');
  const [demoState,setDemoState] = useState('');
  const [visitors,setVisitors] = useState(18);
  const [views,setViews] = useState(1248);
  const [downloads,setDownloads] = useState(184);
  const [requests,setRequests] = useState(27);
  const [feed,setFeed] = useState(feedPool.slice(0,4));
  const [notice,setNotice] = useState('');
  const [interviewName,setInterviewName] = useState('');
  const [interviewEmail,setInterviewEmail] = useState('');
  const [interviewFocus,setInterviewFocus] = useState('Lead Data Scientist & AI Researcher');
  const [interviewStatus,setInterviewStatus] = useState('');
  const [feedbackName,setFeedbackName] = useState('');
  const [feedbackRating,setFeedbackRating] = useState(5);
  const [feedbackNotes,setFeedbackNotes] = useState('');
  const [feedbackStatus,setFeedbackStatus] = useState('');
  const [loadError,setLoadError] = useState('');
  const [saving,setSaving] = useState(false);
  const [savedRequests,setSavedRequests] = useState<any[]>([]);
  const [savedFeedback,setSavedFeedback] = useState<any[]>([]);
  const [rubric,setRubric] = useState(rubricSeed);

  async function reloadRecords(){
    try{
      const data = await callApi("records.list", {collection: "interview_requests"});
      const list = data?.records ?? [];
      setSavedRequests(Array.isArray(list) ? list : []);
      const fb = await callApi("records.list", {collection: "interviewer_feedback"});
      const fList = fb?.records ?? [];
      setSavedFeedback(Array.isArray(fList) ? fList : []);
    }catch(e){ setLoadError('Saved interview requests and feedback could not be loaded. Hiring content is still shown.'); }
  }

  useEffect(()=>{ reloadRecords(); },[]);

  async function submitInterview(e:React.FormEvent){
    e.preventDefault();
    if(!interviewName.trim() || !interviewEmail.trim()){ setInterviewStatus('Enter a name and work email.'); return; }
    setSaving(true); setInterviewStatus('');
    try{
      await callApi("records.create", {collection: "interview_requests", value: {name: interviewName.trim(), email: interviewEmail.trim(), focus: interviewFocus, created_at: new Date().toISOString()}, idempotency_key: `interview-${Date.now()}-${interviewEmail.trim()}`});
      await reloadRecords();
      setInterviewStatus('Interview request saved.');
      setInterviewName(''); setInterviewEmail(''); setInterviewFocus('Lead Data Scientist & AI Researcher');
    }catch(err){ setInterviewStatus(err instanceof Error ? err.message : 'Could not save interview request.'); }
    setSaving(false);
  }

  async function submitFeedback(e:React.FormEvent){
    e.preventDefault();
    if(!feedbackName.trim() || !feedbackNotes.trim()){ setFeedbackStatus('Enter your name and interviewer notes.'); return; }
    setSaving(true); setFeedbackStatus('');
    try{
      await callApi("records.create", {collection: "interviewer_feedback", value: {name: feedbackName.trim(), rating: feedbackRating, notes: feedbackNotes.trim(), created_at: new Date().toISOString()}, idempotency_key: `feedback-${Date.now()}-${feedbackName.trim()}`});
      await reloadRecords();
      setFeedbackStatus('Interviewer feedback saved.');
      setFeedbackName(''); setFeedbackNotes(''); setFeedbackRating(5);
    }catch(err){ setFeedbackStatus(err instanceof Error ? err.message : 'Could not save feedback.'); }
    setSaving(false);
  }

  useEffect(()=>{
    const t=setInterval(()=>{
      setVisitors(v=>Math.max(11, Math.min(34, v + (Math.random()>0.5?1:-1))));
      setViews(v=>v + (Math.random()>0.6?1:0));
      if(Math.random()>0.82){ setFeed(f=>[feedPool[Math.floor(Math.random()*feedPool.length)], ...f].slice(0,5)); }
    },2600);
    return ()=>clearInterval(t);
  },[]);

  const visibleCharts = useMemo(()=>{
    if(filter==='Training') return ['conditioning','career'];
    if(filter==='Safety') return ['skew','career'];
    if(filter==='Silicon') return ['conditioning'];
    if(filter==='Quantum') return ['fidelity','career'];
    return ['conditioning','skew','fidelity','career'];
  },[filter]);

  const headline = 'Making frontier AI stable, trustworthy, hardware-aware.';

  function downloadSummary(){
    const text = `GAZI POLLOB HUSSAIN — LEAD DATA SCIENTIST & AI RESEARCHER\nFor Google LLC\n\nFounder & Principal AI Systems Architect — AikoInfinity • Lab7zero • GeoPollobDynamics\n${headline}\n\nMATCH SCORE: 96%\n\nKEY RESULTS\n- Training stability: conditioning 50.0 -> 9.167 (5.45x)\n- Multimodal skew: 45.0 -> 2.5 (18x)\n- Silicon safety: solver <5 ns / trip <10 ns\n- Quantum fidelity: 0.4072 -> 0.8545\n- Titan-GPH Gate: T >= 0.946, logit >= 2.863\n- Saddle escape: 3x-10x faster\n- Thermal noise suppression: 6x\n- Unitary fidelity: F = 1.0000\n- Worst-case gain bounded: 8.333\n\nPROJECTS\nGPH-NeuroCore | Titan-GPH Gate | IC-GPH-v5 | LOG-401 | CNOT Quantum Control\n\nVERIFIED ARTIFACTS\ngph_neurocore_final.py\ngph_neurocore_processor.py\ngph_cnot_control.qasm\ngph_neurocore_qiskit_cirq.py\n`;
    const blob=new Blob([text],{type:'text/plain;charset=utf-8'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a'); a.href=url; a.download='Gazi-Pollob-Hussain-Portfolio-Summary.txt'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    setDownloads(d=>d+1); setNotice('Portfolio summary downloaded as a text file.');
  }

  function demoLogin(e:React.FormEvent){
    e.preventDefault();
    if(!demoEmail || !demoPass || demoMfa.length!==6){ setDemoState('Demo check: enter an email, password, and a 6-digit MFA code.'); return; }
    setDemoState('Demo only: no account was created and nothing was signed in.');
  }

  function setTool(next:'shortlisted'|'rejected'|'references'){
    setShortlist(next);
    setToolNote(next==='shortlisted' ? 'Demo: candidate marked for the shortlist.' : next==='rejected' ? 'Demo: candidate marked as not moving forward.' : 'Demo: references requested.');
  }

  return (
    <div data-safe-area-inset-root style={{boxSizing:'border-box', paddingTop:'var(--safe-area-inset-top)'}} className="min-h-screen bg-white text-[#202124] overflow-x-clip">
      <header data-safe-area-sticky-top style={{top:'var(--safe-area-inset-top)'}} className="sticky z-40 bg-white border-b border-[#DADCE0]">
        <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-8 h-[68px] flex items-center justify-between gap-3">
          <a href="#snapshot" className="flex items-center gap-3 min-w-0" aria-label="GPH for Google — hiring snapshot">
            <span className="font-extrabold text-[22px] leading-none tracking-tight"><span className="text-[#4285F4]">G</span><span className="text-[#EA4335]">P</span><span className="text-[#FBBC05]">H</span><span className="text-[#202124]"> • for Google</span></span>
            <span className="hidden md:block text-xs font-semibold text-[#5F6368] border-l border-[#DADCE0] pl-3">Google Careers · Hiring brief</span>
          </a>
          <nav className="hidden xl:flex items-center gap-1" aria-label="Primary">{NAV.map(n=><a key={n.id} href={`#${n.id}`} className="px-3 py-2 text-sm font-semibold text-[#5F6368] hover:text-[#202124] hover:bg-[#F8F9FA] rounded-full">{n.label}</a>)}</nav>
          <button onClick={downloadSummary} className="bg-[#4285F4] text-white font-bold px-3 sm:px-4 py-2.5 text-sm flex items-center gap-2 shrink-0 rounded-full"><Download size={17}/> <span className="hidden sm:inline">View CV</span><span className="sm:hidden">CV</span></button>
        </div>
      </header>

      <div className="flex items-start">
        <aside className="hidden lg:block w-[252px] shrink-0 sticky top-[68px] h-[calc(100vh-68px)] border-r border-[#DADCE0] bg-[#F8F9FA] p-5">
          <p className="mono text-xs font-bold tracking-widest text-[#5F6368]">HIRING FILE</p>
          <div className="mt-4 space-y-1">{NAV.map(n=><button key={n.id} onClick={()=>scrollTo(n.id)} className="w-full text-left px-3 py-2.5 font-semibold text-sm rounded-lg hover:bg-white hover:shadow-sm">{n.label}</button>)}</div>
          <div className="mt-6 bg-white border border-[#DADCE0] rounded-2xl p-4"><p className="font-extrabold">Match score</p><p className="text-4xl font-extrabold text-[#4285F4] mt-1">96%</p><p className="text-sm text-[#5F6368] mt-1">Lead Data Scientist &amp; AI Researcher</p><div className="flex gap-1 mt-3" aria-hidden="true"><span className="h-2 flex-1 rounded-full bg-[#4285F4]"/><span className="h-2 flex-1 rounded-full bg-[#EA4335]"/><span className="h-2 flex-1 rounded-full bg-[#FBBC05]"/><span className="h-2 flex-1 rounded-full bg-[#34A853]"/></div></div>
          <div className="mt-5 text-sm"><p className="font-bold">Status</p><p className="mt-1 inline-flex items-center gap-2 bg-[#E6F4EA] text-[#137333] px-2.5 py-1 rounded-full font-bold"><span className="w-2 h-2 rounded-full bg-[#34A853]"/> Ready for Interview</p></div>
        </aside>

        <main className="min-w-0 flex-1 pb-28 lg:pb-0">
          {/* HIRING SNAPSHOT */}
          <section id="snapshot" className="bg-white">
            <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-10 pt-6 sm:pt-9 pb-8 grid lg:grid-cols-[1.15fr_.85fr] gap-6 items-stretch">
              <div>
                <p className="inline-flex items-center gap-2 bg-[#E8F0FE] text-[#1A56DB] px-3 py-2 text-xs font-bold tracking-wide rounded-full"><Sparkles size={15}/> CANDIDATE BRIEF · FOR GOOGLE HIRING TEAM</p>
                <h1 className="mt-4 text-[clamp(2.4rem,6.5vw,4.6rem)] leading-[0.95] font-extrabold">Gazi Pollob<br/><span className="text-[#4285F4]">Hussain</span></h1>
                <p className="mt-3 text-xl sm:text-2xl font-bold">Lead Data Scientist &amp; AI Researcher</p>
                <p className="mt-2 text-[#5F6368] font-medium">Founder &amp; Principal AI Systems Architect — AikoInfinity • Lab7zero • GeoPollobDynamics</p>
                <p className="mt-4 text-2xl sm:text-3xl font-extrabold leading-tight max-w-[620px] [overflow-wrap:anywhere]">{headline}</p>
                <div className="mt-5 flex flex-wrap gap-2 text-sm font-semibold">
                  <span className="inline-flex items-center gap-1.5 bg-[#F8F9FA] border border-[#DADCE0] px-3 py-2 rounded-full"><MapPin size={15} className="text-[#EA4335]"/> Khulna · Remote-ready</span>
                  <span className="inline-flex items-center gap-1.5 bg-[#E6F4EA] text-[#137333] px-3 py-2 rounded-full"><CheckCircle2 size={15}/> Ready for Interview</span>
                  <span className="inline-flex items-center gap-1.5 bg-[#FEF7E0] px-3 py-2 rounded-full"><Star size={15} className="text-[#FBBC05]"/> Match Score 96%</span>
                </div>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button onClick={()=>scrollTo('interview')} className="bg-[#4285F4] text-white px-5 py-3.5 font-bold flex items-center gap-2 rounded-full hover:bg-[#3367D6]"><CalendarCheck size={18}/> Schedule Interview</button>
                  <button onClick={()=>{setTool('shortlisted'); scrollTo('hiring-tools');}} className="border border-[#DADCE0] px-5 py-3.5 font-bold flex items-center gap-2 rounded-full hover:bg-[#F8F9FA]"><Bookmark size={18} className="text-[#34A853]"/> Add to Shortlist</button>
                  <button onClick={downloadSummary} className="bg-[#202124] text-white px-5 py-3.5 font-bold flex items-center gap-2 rounded-full"><FileText size={18}/> View CV</button>
                </div>
                {loadError && <p role="status" className="mt-4 text-sm font-semibold text-[#B3261E]">{loadError}</p>}
                <div className="mt-7 card p-5">
                  <div className="flex items-center justify-between gap-3"><h2 className="text-lg font-extrabold">Match breakdown</h2><span className="mono text-sm font-bold text-[#4285F4]">96% OVERALL</span></div>
                  <div className="mt-4 space-y-4">
                    {[{n:'Technical depth',v:98,c:'#4285F4'},{n:'Safety & robustness',v:97,c:'#34A853'},{n:'Hardware & quantum',v:95,c:'#FBBC05'},{n:'Leadership & impact',v:94,c:'#EA4335'}].map(b=>(
                      <div key={b.n}><div className="flex justify-between text-sm font-bold"><span>{b.n}</span><span>{b.v}%</span></div><div className="skill-track mt-1.5"><div className="skill-fill" style={{width:`${b.v}%`, background:b.c}}/></div></div>
                    ))}
                  </div>
                  <p className="text-sm text-[#5F6368] mt-4">Score is a hiring summary from the evidence on this page, not a Google system score.</p>
                </div>
              </div>
              <div className="relative overflow-hidden rounded-[24px] min-h-[420px] lg:min-h-[560px]">
                <img src={heroDarkUrl} alt="Gazi Pollob Hussain" className="absolute inset-0 h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" aria-hidden="true" />
                <div className="absolute bottom-4 left-4 right-4 bg-white rounded-2xl px-4 py-3 flex items-center gap-3 shadow-lg"><ShieldCheck className="text-[#34A853] shrink-0"/><div><p className="font-extrabold leading-none">Evidence-led candidate</p><p className="text-sm text-[#5F6368] mt-1">Every claim is paired with a measured result.</p></div></div>
              </div>
            </div>
          </section>

          {/* ROLE FIT MATRIX */}
          <section id="fit" className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-10 py-9">
            <div className="flex flex-wrap items-end justify-between gap-3"><h2 className="section-title">Role Fit Matrix</h2><p className="font-semibold text-[#5F6368]">Google requirement → Gazi evidence → score.</p></div>
            <div className="mt-6 card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left">
                  <thead><tr className="bg-[#F8F9FA] text-sm"><th className="px-5 py-4 font-bold">Google Job Requirement</th><th className="px-5 py-4 font-bold">Gazi Evidence</th><th className="px-5 py-4 font-bold">Score</th><th className="px-5 py-4 font-bold">Verdict</th></tr></thead>
                  <tbody>{fitMatrix.map(r=>(
                    <tr key={r.req} className="border-t border-[#DADCE0] align-top"><td className="px-5 py-4 font-bold">{r.req}</td><td className="px-5 py-4 text-[#5F6368] leading-relaxed">{r.evidence}</td><td className="px-5 py-4"><span className="inline-flex items-center gap-2 font-extrabold"><span className="w-3 h-3 rounded-full" style={{background:r.color}} aria-hidden="true"/>{r.score}%</span></td><td className="px-5 py-4"><span className="bg-[#E6F4EA] text-[#137333] px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap">{r.verdict}</span></td></tr>
                  ))}</tbody>
                </table>
              </div>
            </div>
          </section>

          {/* RUBRIC */}
          <section id="rubric" className="bg-[#F8F9FA] border-y border-[#DADCE0]">
            <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-10 py-10">
              <h2 className="section-title">Hiring Rubric</h2><p className="mt-2 text-[#5F6368] font-medium max-w-3xl">Structured interview rubric. Select a rating and add interviewer notes — ratings update live on this page.</p>
              <div className="mt-6 grid md:grid-cols-2 gap-4">{rubric.map((r,idx)=>(
                <article key={r.key} className="card p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-3"><div><span className="inline-block w-3 h-3 rounded-full" style={{background:r.color}} aria-hidden="true"/><h3 className="text-xl font-extrabold mt-2">{r.key}</h3></div><span className="text-3xl font-extrabold" style={{color:r.color}}>{r.rating}<span className="text-base text-[#5F6368]"> / 5</span></span></div>
                  <p className="text-[#5F6368] leading-relaxed mt-3">{r.evidence}</p>
                  <p className="text-sm font-bold mt-4">Your rating</p>
                  <div className="flex flex-wrap gap-2 mt-2" role="group" aria-label={`${r.key} rating`}>{[1,2,3,4,5].map(n=><button key={n} aria-pressed={r.rating===n} onClick={()=>setRubric(prev=>prev.map((x,i)=>i===idx?{...x,rating:n}:x))} className={`w-10 h-10 rounded-full border font-bold ${r.rating===n?'bg-[#202124] text-white border-[#202124]':'border-[#DADCE0] bg-white'}`}>{n}</button>)}</div>
                  <label className="block mt-4"><span className="text-sm">Interviewer notes</span><textarea className="mt-2 min-h-[88px]" value={r.note} onChange={e=>setRubric(prev=>prev.map((x,i)=>i===idx?{...x,note:e.target.value}:x))} placeholder="Add evidence from the interview…"/></label>
                </article>
              ))}</div>
            </div>
          </section>

          {/* KPI PROOF */}
          <section id="evidence" className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-10 py-10">
            <div className="flex flex-wrap items-end justify-between gap-3"><h2 className="section-title">KPI Proof</h2><p className="font-semibold text-[#5F6368]">Verified numbers, in hiring language.</p></div>
            <div className="mt-6 grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {[
                {n:'50.0 → 9.167', t:'Training Stability', d:'What it means for Google: steadier large-model training, fewer wasted runs, and safer alignment loops.', icon:TrendingUp, c:'#4285F4'},
                {n:'45.0 → 2.5', t:'Multimodal Skew', d:'What it means for Google: Gemini inputs are treated more evenly, so outputs are more reliable.', icon:TrendingUp, c:'#34A853'},
                {n:'<5 ns / <10 ns', t:'Silicon Safety', d:'What it means for Google: TPU and accelerator designs stay inside safe limits under real conditions.', icon:Gauge, c:'#FBBC05'},
                {n:'0.4072 → 0.8545', t:'Quantum Fidelity', d:'What it means for Google: higher-quality entangling operations for Quantum AI research.', icon:ArrowUpRight, c:'#EA4335'},
              ].map(k=>(
                <article key={k.t} className="card p-5"><div className="flex justify-between"><k.icon size={28} style={{color:k.c}}/><span className="bg-[#E6F4EA] text-[#137333] px-2 py-1 text-xs font-bold flex items-center gap-1 rounded-full"><ArrowDownRight size={14}/> IMPROVED</span></div><p className="kpi-num mt-5">{k.n}</p><h3 className="font-extrabold text-lg mt-2">{k.t}</h3><p className="text-[#5F6368] leading-relaxed mt-2 [overflow-wrap:anywhere]">{k.d}</p></article>
              ))}
            </div>

            <div className="mt-8">
              <div className="flex flex-wrap justify-between gap-4 items-end"><div><h3 className="text-2xl font-extrabold">Evidence charts</h3><p className="mt-1 text-[#5F6368] font-medium">Filter the evidence by the problem Google teams care about.</p></div><span className="mono text-sm font-bold bg-[#F8F9FA] border border-[#DADCE0] px-3 py-2 rounded-full">FILTER: {filter.toUpperCase()}</span></div>
              <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Chart filters">{['All','Training','Safety','Silicon','Quantum'].map(f=><button key={f} aria-pressed={filter===f} onClick={()=>setFilter(f)} className="chip">{f}</button>)}</div>
              <div className="mt-5 grid md:grid-cols-2 xl:grid-cols-3 gap-4">
                {visibleCharts.includes('conditioning') && <ChartCard title="Training conditioning" sub="Lower is more stable" data={conditioning} color="#4285F4" />}
                {visibleCharts.includes('skew') && <ChartCard title="Multimodal skew" sub="Lower is fairer and steadier" data={skew} color="#EA4335" />}
                {visibleCharts.includes('fidelity') && <ChartCard title="Quantum fidelity" sub="Higher is better" data={fidelity} color="#34A853" />}
                {visibleCharts.includes('career') && <article className="card p-5 md:col-span-2 xl:col-span-3"><div className="flex justify-between gap-3"><div><h3 className="text-xl font-extrabold">Career progression · 2023–2026</h3><p className="text-[#5F6368]">Founding → hardware co-design → quantum control → scaled applied AI.</p></div><span className="mono text-xs font-bold">GROWTH</span></div><div className="h-[280px] mt-4"><ResponsiveContainer width="100%" height="100%"><LineChart data={careerChart} margin={{top:10,right:10,left:-10,bottom:0}}><CartesianGrid stroke="#DADCE0"/><XAxis dataKey="year" tick={{fontWeight:700}}/><YAxis/><Tooltip/><Line type="monotone" dataKey="value" stroke="#FBBC05" strokeWidth={4} dot={{r:6, fill:'#202124'}} /></LineChart></ResponsiveContainer></div><div className="grid sm:grid-cols-4 gap-2 mt-3">{careerChart.map(c=><div key={c.year} className="border border-[#DADCE0] rounded-xl p-2"><p className="font-extrabold">{c.year}</p><p className="text-sm text-[#5F6368]">{c.label}</p></div>)}</div></article>}
              </div>
              <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">{[['3x–10x','Saddle escape faster','Faster escape from flat, slow optimisation regions.'],['6x','Thermal noise suppression','Cleaner signals under real thermal conditions.'],['F = 1.0000','Unitary fidelity','Reference unitary behaviour reproduced exactly.'],['8.333','Worst-case gain bounded','Behaviour stays inside a known safe envelope.']].map(([n,t,d])=><div key={t} className="card p-4"><p className="text-3xl font-extrabold">{n}</p><p className="font-extrabold mt-2">{t}</p><p className="text-sm text-[#5F6368] mt-1 leading-relaxed">{d}</p></div>)}</div>
            </div>
          </section>

          {/* INTERVIEW READINESS */}
          <section id="interviews" className="bg-[#F8F9FA] border-y border-[#DADCE0]"><div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-10 py-10">
            <h2 className="section-title">Interview Readiness</h2><p className="mt-2 text-[#5F6368] font-medium max-w-3xl">Interview loops with prep topics and questions the hiring team can ask.</p>
            <div className="mt-6 space-y-3">{loops.map((loop,i)=>(
              <article key={loop.title} className="card overflow-hidden"><button onClick={()=>setOpenLoop(openLoop===i?-1:i)} aria-expanded={openLoop===i} className="w-full flex items-center justify-between gap-3 text-left p-5"><span className="flex items-center gap-3 min-w-0"><span className="w-3 h-3 rounded-full shrink-0" style={{background:loop.color}} aria-hidden="true"/><span className="font-extrabold text-lg [overflow-wrap:anywhere]">{loop.title}</span><span className="hidden sm:inline text-sm text-[#5F6368] font-semibold">{loop.time}</span></span><ChevronDown size={20} className={`shrink-0 transition-transform ${openLoop===i?'rotate-180':''}`}/></button>
              {openLoop===i && <div className="px-5 pb-5 grid md:grid-cols-2 gap-5 border-t border-[#DADCE0] pt-4"><div><h3 className="font-extrabold">Prep topics</h3><ul className="mt-2 space-y-2">{loop.topics.map(t=><li key={t} className="flex gap-2 text-[#5F6368]"><span className="text-[#34A853]">•</span><span className="[overflow-wrap:anywhere]">{t}</span></li>)}</ul></div><div><h3 className="font-extrabold">Questions to ask</h3><ul className="mt-2 space-y-2">{loop.questions.map(q=><li key={q} className="bg-[#F8F9FA] border border-[#DADCE0] rounded-xl p-3 text-[#5F6368] [overflow-wrap:anywhere]">{q}</li>)}</ul></div></div>}
              </article>
            ))}</div>

            <div id="interview" className="mt-6 card p-6 scroll-mt-24"><h3 className="text-2xl font-extrabold">Schedule Interview</h3><p className="text-[#5F6368] mt-1">Save an interview request for the hiring team. It reloads with this brief.</p>
              <form className="mt-5 grid sm:grid-cols-3 gap-4" onSubmit={submitInterview}><div><label htmlFor="iname">Hiring contact name</label><input id="iname" value={interviewName} onChange={e=>setInterviewName(e.target.value)} placeholder="Full name"/></div><div><label htmlFor="iemail">Work email</label><input id="iemail" type="email" value={interviewEmail} onChange={e=>setInterviewEmail(e.target.value)} placeholder="name@google.com"/></div><div><label htmlFor="ifocus">Interview focus</label><select id="ifocus" value={interviewFocus} onChange={e=>setInterviewFocus(e.target.value)}><option>Lead Data Scientist & AI Researcher</option><option>Technical Deep Dive</option><option>System Design</option><option>Research Presentation</option><option>Leadership</option></select></div><button disabled={saving} className="sm:col-span-3 bg-[#4285F4] text-white py-3.5 font-bold rounded-full disabled:opacity-60">{saving?'Saving…':'Save interview request'}</button></form>
              {interviewStatus && <p role="status" className="mt-3 font-bold">{interviewStatus}</p>}
              {savedRequests.length>0 && <div className="mt-5"><p className="font-bold">Saved requests · {savedRequests.length}</p><ul className="mt-2 space-y-2">{savedRequests.slice(-3).map((r:any)=><li key={r.id} className="text-sm bg-[#F8F9FA] border border-[#DADCE0] rounded-xl p-3 [overflow-wrap:anywhere]"><b>{r.value?.name}</b> · {r.value?.focus} · {r.value?.email}</li>)}</ul></div>}
            </div>
          </div></section>

          {/* CAREER */}
          <section id="career" className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-10 py-10">
            <h2 className="section-title">Career Timeline &amp; Impact</h2><p className="mt-2 text-[#5F6368] font-medium">Select a role to read what changed because of it.</p>
            <div className="mt-6 grid lg:grid-cols-[.9fr_1.1fr] gap-4">
              <div className="space-y-3">{timeline.map((t,i)=><button key={t.org} onClick={()=>setActiveStep(i)} aria-expanded={activeStep===i} className={`w-full text-left p-5 rounded-2xl border ${activeStep===i?'bg-[#202124] text-white border-[#202124]':'bg-white border-[#DADCE0]'}`}><p className="mono text-xs font-bold">{t.period}</p><p className="font-extrabold text-lg mt-1 leading-tight">{t.role}</p><p className="text-sm mt-1 opacity-80">{t.org}</p></button>)}</div>
              <div className="card p-6 sm:p-8 bg-[#F8F9FA]"><p className="mono text-sm font-bold text-[#4285F4]">{timeline[activeStep].period} · {timeline[activeStep].org}</p><h3 className="text-3xl font-extrabold mt-3 leading-tight">{timeline[activeStep].role}</h3><p className="mt-4 text-lg leading-relaxed text-[#3C4043] [overflow-wrap:anywhere]">{timeline[activeStep].detail}</p><p className="mt-4 bg-white border border-[#DADCE0] rounded-xl p-4 font-bold">Measurable outcome: <span className="text-[#5F6368]">{timeline[activeStep].outcome}</span></p><div className="mt-5 flex flex-wrap gap-2"><span className="bg-white border border-[#DADCE0] px-3 py-1 font-bold text-sm rounded-full">Research direction</span><span className="bg-white border border-[#DADCE0] px-3 py-1 font-bold text-sm rounded-full">Prototype → system</span><span className="bg-white border border-[#DADCE0] px-3 py-1 font-bold text-sm rounded-full">Safety as engineering</span></div></div>
            </div>
          </section>

          {/* PORTFOLIO */}
          <section id="portfolio" className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-10 py-10 border-t border-[#DADCE0]">
            <h2 className="section-title">Technical Portfolio</h2><p className="mt-2 text-[#5F6368] font-medium max-w-3xl">Each project names the problem, the method, the measured result, and where it fits at Google.</p>
            <div className="mt-6 grid md:grid-cols-2 gap-4">{projects.map(p=><article key={p.title} className="card p-5 sm:p-6"><div className="flex items-start justify-between gap-3"><span className="bg-[#202124] text-white px-3 py-1.5 text-xs font-bold tracking-wide rounded-full">{p.tag}</span><p.icon className="text-[#EA4335] shrink-0" size={30}/></div><h3 className="text-2xl font-extrabold mt-4">{p.title}</h3><div className="mt-4 space-y-3 text-[15px] leading-relaxed"><p><b>Problem:</b> {p.problem}</p><p><b>Solution:</b> {p.solution}</p><p className="bg-[#FEF7E0] border-l-4 border-[#FBBC05] p-3 rounded-r-xl"><b>Outcome:</b> {p.outcome}</p><p><b>Google fit:</b> {p.fit}</p></div><div className="mt-4"><p className="font-bold text-sm">Artifacts</p><ul className="mt-2 flex flex-wrap gap-2">{p.artifacts.map(f=><li key={f} className="flex gap-2 items-center bg-[#F8F9FA] border border-[#DADCE0] px-3 py-2 font-mono text-xs rounded-full [overflow-wrap:anywhere]"><FileText size={14} className="text-[#4285F4] shrink-0"/>{f}</li>)}</ul></div></article>)}</div>
          </section>

          {/* HIRING TOOLS */}
          <section id="hiring-tools" className="bg-[#F8F9FA] border-y border-[#DADCE0]"><div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-10 py-10">
            <h2 className="section-title">Hiring Team Tools</h2><p className="mt-2 text-[#5F6368] font-medium">Decide, record feedback, and review hiring-team activity in one place.</p>

            <div className="mt-6 grid lg:grid-cols-2 gap-4">
              <div className="card p-6"><h3 className="text-xl font-extrabold">Candidate decision</h3><p className="text-sm text-[#5F6368] mt-1">Demo controls. They update the status on this page only.</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <button onClick={()=>setTool('shortlisted')} aria-pressed={shortlist==='shortlisted'} className={`px-4 py-3 rounded-full font-bold flex items-center gap-2 ${shortlist==='shortlisted'?'bg-[#34A853] text-white':'bg-[#E6F4EA] text-[#137333]'}`}><Bookmark size={17}/> Shortlist</button>
                  <button onClick={()=>setTool('rejected')} aria-pressed={shortlist==='rejected'} className={`px-4 py-3 rounded-full font-bold flex items-center gap-2 ${shortlist==='rejected'?'bg-[#EA4335] text-white':'bg-[#FCE8E6] text-[#B3261E]'}`}><XCircle size={17}/> Reject</button>
                  <button onClick={()=>setTool('references')} aria-pressed={shortlist==='references'} className={`px-4 py-3 rounded-full font-bold flex items-center gap-2 ${shortlist==='references'?'bg-[#4285F4] text-white':'bg-[#E8F0FE] text-[#1A56DB]'}`}><Mail size={17}/> Request References</button>
                </div>
                {toolNote && <p role="status" className="mt-4 bg-[#FEF7E0] border border-[#FBBC05] rounded-xl p-3 font-bold">{toolNote}</p>}
                <p className="mt-4 text-sm text-[#5F6368]">Current demo status: <b className="text-[#202124]">{shortlist==='none'?'No decision yet':shortlist==='shortlisted'?'Shortlisted':shortlist==='rejected'?'Not moving forward':'References requested'}</b></p>
              </div>

              <div className="card p-6"><h3 className="text-xl font-extrabold">Interviewer feedback</h3><p className="text-sm text-[#5F6368] mt-1">Saved feedback reloads with this brief.</p>
                <form className="mt-4 space-y-4" onSubmit={submitFeedback}>
                  <div><label htmlFor="fb-name">Interviewer name</label><input id="fb-name" value={feedbackName} onChange={e=>setFeedbackName(e.target.value)} placeholder="Full name"/></div>
                  <div><label htmlFor="fb-rating">Overall rating</label><select id="fb-rating" value={feedbackRating} onChange={e=>setFeedbackRating(Number(e.target.value))}><option value={5}>5 — Strong hire</option><option value={4}>4 — Hire</option><option value={3}>3 — Mixed</option><option value={2}>2 — No hire</option><option value={1}>1 — Strong no hire</option></select></div>
                  <div><label htmlFor="fb-notes">Interviewer notes</label><textarea id="fb-notes" className="min-h-[110px]" value={feedbackNotes} onChange={e=>setFeedbackNotes(e.target.value)} placeholder="Evidence, strengths, and areas to probe…"/></div>
                  <button disabled={saving} className="w-full bg-[#202124] text-white py-3.5 font-bold rounded-full disabled:opacity-60">{saving?'Saving…':'Save feedback'}</button>
                </form>
                {feedbackStatus && <p role="status" className="mt-3 font-bold">{feedbackStatus}</p>}
                {savedFeedback.length>0 && <div className="mt-5"><p className="font-bold">Saved feedback · {savedFeedback.length}</p><ul className="mt-2 space-y-2">{savedFeedback.slice(-3).map((r:any)=><li key={r.id} className="text-sm bg-[#F8F9FA] border border-[#DADCE0] rounded-xl p-3 [overflow-wrap:anywhere]"><b>{r.value?.name}</b> · {r.value?.rating}/5 — {r.value?.notes}</li>)}</ul></div>}
              </div>
            </div>

            <div className="mt-4 card p-5 sm:p-6">
              <div className="flex flex-wrap justify-between gap-3 items-end"><div><h3 className="text-xl font-extrabold">Visitor analytics for the hiring team</h3><p className="mt-1 text-[#5F6368] font-medium">Simulated live panel · demo data only.</p></div><span className="flex items-center gap-2 bg-[#34A853] text-white px-3 py-2 font-bold text-sm rounded-full"><span className="w-2.5 h-2.5 rounded-full bg-[#FBBC05] animate-pulse"/> LIVE DEMO</span></div>
              <div className="mt-5 grid grid-cols-2 lg:grid-cols-5 gap-3">{[[visitors,'Live visitors',Users],[views,'Profile views',Eye],[downloads,'Portfolio downloads',Download],[requests,'Interview requests',Mail],[requests && views ? ((requests/views)*100).toFixed(2)+'%':'—','Conversion rate',TrendingUp]].map(([v,l,Icon]:any)=><div key={l} className="border border-[#DADCE0] rounded-2xl p-4 bg-white"><Icon className="text-[#4285F4]"/><p className="text-3xl sm:text-4xl font-extrabold mt-3 tabular-nums">{v}</p><p className="font-bold text-sm mt-1">{l}</p></div>)}</div>
              <div className="mt-4 grid lg:grid-cols-2 gap-4"><div className="card p-5"><h3 className="font-extrabold text-xl">7-day engagement</h3><div className="h-[210px] mt-3"><ResponsiveContainer width="100%" height="100%"><LineChart data={spark}><CartesianGrid stroke="#DADCE0"/><XAxis dataKey="d"/><YAxis/><Tooltip/><Line type="monotone" dataKey="v" stroke="#4285F4" strokeWidth={4} dot={{r:4}}/></LineChart></ResponsiveContainer></div></div><div className="card p-5"><h3 className="font-extrabold text-xl">Live activity feed</h3><ul className="mt-4 space-y-3">{feed.map((f,i)=><li key={`${f}-${i}`} className="flex gap-3 border-b border-[#DADCE0] pb-3"><span className="w-2 h-2 rounded-full bg-[#EA4335] mt-2 shrink-0"/><span className="font-medium [overflow-wrap:anywhere]">{f}</span></li>)}</ul><p className="text-sm text-[#5F6368] mt-3">Demo feed. No real visitor tracking is running.</p></div></div>
            </div>
          </div></section>

          {/* SECURE ACCESS */}
          <section id="access" className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-10 py-10 grid lg:grid-cols-2 gap-5">
            <div className="card p-6"><div className="flex gap-3 items-center"><Lock className="text-[#4285F4]"/><div><h2 className="text-2xl font-extrabold">Secure Access · Recruiter login</h2><p className="text-[#5F6368] text-sm">Demo UI. It does not create an account or sign anyone in.</p></div></div><form className="mt-6 space-y-4" onSubmit={demoLogin}><div><label htmlFor="email">Work email</label><input id="email" type="email" autoComplete="off" value={demoEmail} onChange={e=>setDemoEmail(e.target.value)} placeholder="name@google.com"/></div><div><label htmlFor="pass">Password</label><input id="pass" type="password" autoComplete="off" value={demoPass} onChange={e=>setDemoPass(e.target.value)} placeholder="Demo password"/></div><div><label htmlFor="mfa">MFA code · 6 digits</label><input id="mfa" inputMode="numeric" maxLength={6} value={demoMfa} onChange={e=>setDemoMfa(e.target.value.replace(/\D/g,''))} placeholder="123456"/></div><button className="w-full bg-[#202124] text-white py-3.5 font-bold rounded-full flex items-center justify-center gap-2"><Fingerprint size={18}/> Continue with demo MFA</button>{demoState && <p role="status" className="bg-[#FEF7E0] border border-[#FBBC05] p-3 font-bold rounded-xl">{demoState}</p>}</form></div>
            <div className="bg-[#202124] text-white p-6 sm:p-8 rounded-2xl"><p className="mono text-xs tracking-widest font-bold text-[#FBBC05]">WHY GOOGLE?</p><h2 className="text-3xl font-extrabold mt-3">Where this work fits</h2><div className="mt-5 space-y-4">{[['DeepMind / Gemini','Stable training, safer alignment, and trustworthy multimodal gating.'],['Cloud TPU / XLA','Hardware–software co-design for reliable accelerators and predictable serving.'],['Quantum AI','Practical pulse control for higher-fidelity quantum operations.']].map(([t,d])=><div key={t} className="border border-white/20 rounded-2xl p-4"><p className="font-extrabold">{t}</p><p className="text-[#DADCE0] mt-1">{d}</p></div>)}</div><button onClick={()=>scrollTo('interview')} className="mt-6 w-full bg-[#4285F4] text-white py-4 font-bold rounded-full">Book Interview</button></div>
          </section>

          <footer className="bg-[#202124] text-white"><div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-10 py-10 grid lg:grid-cols-[1.2fr_.8fr] gap-8"><div><h2 className="text-3xl font-extrabold">Verified artifacts</h2><ul className="mt-5 grid sm:grid-cols-2 gap-2">{['gph_neurocore_final.py','gph_neurocore_processor.py','gph_cnot_control.qasm','gph_neurocore_qiskit_cirq.py'].map(f=><li key={f} className="flex gap-2 items-center bg-white/10 px-3 py-3 font-mono text-sm rounded-xl [overflow-wrap:anywhere]"><FileText size={18} className="text-[#FBBC05] shrink-0"/>{f}</li>)}</ul></div><div className="bg-[#4285F4] text-white p-6 rounded-2xl"><h3 className="text-2xl font-extrabold leading-tight">Ready for the next conversation?</h3><p className="mt-2 font-medium">Book an interview to walk through the systems, code, and measurements.</p><div className="mt-4 flex flex-wrap gap-2"><button onClick={()=>scrollTo('interview')} className="bg-[#202124] text-white px-4 py-3 font-bold rounded-full">Book Interview</button><button onClick={downloadSummary} className="bg-white text-[#202124] px-4 py-3 font-bold rounded-full">Download Summary</button></div><p className="mt-4 flex items-center gap-2 text-sm font-bold"><MapPin size={16}/> AikoInfinity • Lab7zero • GeoPollobDynamics</p></div></div><div className="border-t border-white/20"><p className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-10 py-4 text-sm text-[#DADCE0]">Candidate brief for Google LLC · Analytics shown are simulated demo data. {notice && <span className="text-white font-bold"> {notice}</span>}</p></div></footer>
        </main>
      </div>

      <nav className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-white text-[#202124] border-t border-[#DADCE0] grid grid-cols-5" aria-label="Mobile navigation">
        {[{id:'snapshot',l:'Snapshot'},{id:'fit',l:'Fit'},{id:'rubric',l:'Rubric'},{id:'evidence',l:'Proof'},{id:'hiring-tools',l:'Tools'}].map(n=><button key={n.id} onClick={()=>scrollTo(n.id)} className="py-3 text-xs font-bold">{n.l}</button>)}
      </nav>
    </div>
  );
}

function ChartCard({title, sub, data, color}:{title:string;sub:string;data:any[];color:string}){
  return <article className="card p-5"><h3 className="text-xl font-extrabold">{title}</h3><p className="text-[#5F6368] text-sm">{sub}</p><div className="h-[240px] mt-4"><ResponsiveContainer width="100%" height="100%"><BarChart data={data} margin={{top:10,right:10,left:-15,bottom:0}}><CartesianGrid stroke="#DADCE0"/><XAxis dataKey="label" tick={{fontWeight:700}}/><YAxis/><Tooltip/><Bar dataKey="value" radius={[4,4,0,0]}>{data.map((_,i)=><Cell key={i} fill={i===0?'#DADCE0':color}/>)}</Bar></BarChart></ResponsiveContainer></div><p className="mt-2 font-bold text-sm">Before → After · measured outcome</p></article>;
}
