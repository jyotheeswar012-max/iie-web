'use client';
import { useState, useEffect, useCallback } from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────
type PlacementStatus = 'SCREENING' | 'SHORTLISTED' | 'INTERVIEW' | 'OFFER' | 'PLACED' | 'REJECTED';
type AgentVerdict   = 'APPROVE' | 'REJECT' | 'REVIEW';

interface Candidate {
  id: string;
  name: string;
  role: string;
  skills: string[];
  cgpa: number;
  experience_months: number;
  location: string;
  salary_expectation: number;
  status: PlacementStatus;
}

interface AgentResult {
  agent: string;
  role: string;
  emoji: string;
  verdict: AgentVerdict;
  confidence: number;
  weight: number;
  reasoning: string[];
  flags: string[];
  metrics: Record<string, number | string>;
  latency_ms: number;
}

interface PlacementResult {
  candidate_id: string;
  candidate_name: string;
  target_role: string;
  status: PlacementStatus;
  match_score: number;
  salary_offer: number | null;
  agents: AgentResult[];
  quorum: {
    weighted_confidence: number;
    threshold: number;
    met: boolean;
    approve: number;
    review: number;
    reject: number;
  };
  pipeline_stage: string;
  next_action: string;
  ts: string;
}

interface PipelineStats {
  total: number;
  screening: number;
  shortlisted: number;
  interview: number;
  offer: number;
  placed: number;
  rejected: number;
  avg_match_score: number;
  placement_rate: number;
}

// ─── Constants ────────────────────────────────────────────────────────────────
const ROLES = [
  'Software Engineer', 'Data Scientist', 'Product Manager',
  'DevOps Engineer', 'ML Engineer', 'Business Analyst',
  'UX Designer', 'Cybersecurity Analyst', 'Cloud Architect',
];

const SKILLS_POOL: Record<string, string[]> = {
  'Software Engineer':      ['React', 'Node.js', 'TypeScript', 'Python', 'AWS'],
  'Data Scientist':         ['Python', 'TensorFlow', 'SQL', 'Pandas', 'Power BI'],
  'Product Manager':        ['Agile', 'Jira', 'Figma', 'SQL', 'Roadmapping'],
  'DevOps Engineer':        ['Docker', 'Kubernetes', 'CI/CD', 'Terraform', 'AWS'],
  'ML Engineer':            ['PyTorch', 'Python', 'CUDA', 'MLflow', 'FastAPI'],
  'Business Analyst':       ['Excel', 'SQL', 'Tableau', 'BPMN', 'Stakeholder Mgmt'],
  'UX Designer':            ['Figma', 'Sketch', 'User Research', 'Prototyping', 'A/B Testing'],
  'Cybersecurity Analyst':  ['SIEM', 'Penetration Testing', 'ISO 27001', 'SOC', 'Python'],
  'Cloud Architect':        ['AWS', 'Azure', 'GCP', 'Terraform', 'Serverless'],
};

const STATUS_META: Record<PlacementStatus, { color: string; bg: string; border: string; emoji: string; label: string; desc: string }> = {
  SCREENING:   { color: '#38bdf8', bg: '#0c1a2e', border: '#0369a1', emoji: '🔍', label: 'Screening',   desc: 'Resume + skill match in progress' },
  SHORTLISTED: { color: '#a78bfa', bg: '#1a0a2e', border: '#7c3aed', emoji: '⭐', label: 'Shortlisted', desc: 'Passed initial screening — queued for interview' },
  INTERVIEW:   { color: '#fbbf24', bg: '#1c1400', border: '#854d0e', emoji: '🎙️', label: 'Interview',   desc: 'Technical + HR rounds scheduled' },
  OFFER:       { color: '#fb923c', bg: '#1c0a00', border: '#9a3412', emoji: '📄', label: 'Offer',       desc: 'Offer letter sent — awaiting acceptance' },
  PLACED:      { color: '#4ade80', bg: '#052e16', border: '#166534', emoji: '✅', label: 'Placed',      desc: 'Candidate placed — onboarding initiated' },
  REJECTED:    { color: '#f87171', bg: '#2d0a0a', border: '#7f1d1d', emoji: '❌', label: 'Rejected',    desc: 'Did not meet quorum threshold' },
};

const AGENT_CONFIGS = [
  { agent: 'SkillMatchBot',    role: 'Technical Screener',    emoji: '🤖', weight: 35 },
  { agent: 'CultureFitAgent',  role: 'HR & Culture Analyst',  emoji: '🧠', weight: 30 },
  { agent: 'SalaryOracle',     role: 'Compensation Analyst',  emoji: '💰', weight: 20 },
  { agent: 'BackgroundVerify', role: 'Compliance & BGV',      emoji: '🛡️', weight: 15 },
];

const MOCK_CANDIDATES: Candidate[] = [
  { id:'C001', name:'Priya Sharma',    role:'Software Engineer',  skills:['React','Node.js','TypeScript'], cgpa:8.7, experience_months:18, location:'Bangalore', salary_expectation:1200000, status:'SCREENING' },
  { id:'C002', name:'Arjun Mehta',     role:'Data Scientist',     skills:['Python','TensorFlow','SQL'],    cgpa:9.1, experience_months:24, location:'Hyderabad', salary_expectation:1500000, status:'SCREENING' },
  { id:'C003', name:'Sneha Rao',       role:'Product Manager',    skills:['Agile','Jira','SQL'],           cgpa:7.9, experience_months:36, location:'Mumbai',    salary_expectation:1800000, status:'SCREENING' },
  { id:'C004', name:'Karan Patel',     role:'ML Engineer',        skills:['PyTorch','Python','CUDA'],      cgpa:8.4, experience_months:12, location:'Pune',      salary_expectation:1100000, status:'SCREENING' },
  { id:'C005', name:'Divya Nair',      role:'DevOps Engineer',    skills:['Docker','Kubernetes','AWS'],    cgpa:8.0, experience_months:30, location:'Chennai',   salary_expectation:1400000, status:'SCREENING' },
];

// ─── Mock Data Generators ──────────────────────────────────────────────────────
function mockAgentResults(candidate: Candidate): AgentResult[] {
  const skillMatch = Math.min(100, 60 + candidate.cgpa * 3 + candidate.experience_months * 0.2);
  const cultureFit = Math.min(100, 55 + Math.random() * 30 + candidate.cgpa * 2);
  const salaryFit  = Math.min(100, candidate.salary_expectation < 1600000 ? 80 + Math.random() * 15 : 50 + Math.random() * 20);
  const bgvScore   = Math.min(100, 75 + Math.random() * 20);

  return [
    {
      agent: 'SkillMatchBot', role: 'Technical Screener', emoji: '🤖',
      verdict: skillMatch >= 75 ? 'APPROVE' : skillMatch >= 55 ? 'REVIEW' : 'REJECT',
      confidence: Math.round(skillMatch), weight: 35, latency_ms: 120 + Math.round(Math.random() * 80),
      reasoning: [
        `CGPA ${candidate.cgpa} maps to academic strength score ${(candidate.cgpa * 10).toFixed(0)}%`,
        `${candidate.experience_months} months XP — seniority band: ${candidate.experience_months > 24 ? 'Mid' : 'Junior'}`,
        `Skills overlap: ${candidate.skills.join(', ')} vs JD requirements`,
        `Technical score composite: ${Math.round(skillMatch)}% — threshold 75%`,
      ],
      flags: skillMatch < 75 ? ['LOW_SKILL_MATCH'] : ['STRONG_PROFILE'],
      metrics: { skill_score: Math.round(skillMatch), cgpa: candidate.cgpa, exp_months: candidate.experience_months, skills_matched: candidate.skills.length },
    },
    {
      agent: 'CultureFitAgent', role: 'HR & Culture Analyst', emoji: '🧠',
      verdict: cultureFit >= 70 ? 'APPROVE' : cultureFit >= 50 ? 'REVIEW' : 'REJECT',
      confidence: Math.round(cultureFit), weight: 30, latency_ms: 95 + Math.round(Math.random() * 60),
      reasoning: [
        `Location: ${candidate.location} — remote policy compatible`,
        `Communication pattern analysis: ${cultureFit > 70 ? 'collaborative' : 'needs assessment'}`,
        `Soft skills proxy via academic profile: ${candidate.cgpa > 8 ? 'high initiative' : 'adequate'}`,
        `Culture fit composite: ${Math.round(cultureFit)}%`,
      ],
      flags: cultureFit < 70 ? ['CULTURE_ASSESSMENT_NEEDED'] : ['CULTURE_FIT_STRONG'],
      metrics: { culture_score: Math.round(cultureFit), location: candidate.location, adaptability: Math.round(cultureFit * 0.9) },
    },
    {
      agent: 'SalaryOracle', role: 'Compensation Analyst', emoji: '💰',
      verdict: salaryFit >= 65 ? 'APPROVE' : salaryFit >= 45 ? 'REVIEW' : 'REJECT',
      confidence: Math.round(salaryFit), weight: 20, latency_ms: 80 + Math.round(Math.random() * 40),
      reasoning: [
        `Expected CTC: ₹${(candidate.salary_expectation / 100000).toFixed(1)}L`,
        `Market band for ${candidate.role}: ₹${(candidate.salary_expectation * 0.9 / 100000).toFixed(1)}L – ₹${(candidate.salary_expectation * 1.2 / 100000).toFixed(1)}L`,
        `Budget headroom: ${salaryFit > 65 ? 'within band' : 'above budget ceiling'}`,
        `Compensation fit score: ${Math.round(salaryFit)}%`,
      ],
      flags: salaryFit < 65 ? ['SALARY_ABOVE_BAND'] : ['SALARY_IN_RANGE'],
      metrics: { salary_fit: Math.round(salaryFit), expected_ctc_lpa: +(candidate.salary_expectation / 100000).toFixed(1), market_median_lpa: +(candidate.salary_expectation * 0.95 / 100000).toFixed(1) },
    },
    {
      agent: 'BackgroundVerify', role: 'Compliance & BGV', emoji: '🛡️',
      verdict: bgvScore >= 80 ? 'APPROVE' : bgvScore >= 60 ? 'REVIEW' : 'REJECT',
      confidence: Math.round(bgvScore), weight: 15, latency_ms: 200 + Math.round(Math.random() * 100),
      reasoning: [
        'Education verification: degree credentials cross-checked',
        'Employment history: previous roles validated',
        `Criminal record check: ${bgvScore > 85 ? 'clear' : 'pending manual review'}`,
        `BGV composite score: ${Math.round(bgvScore)}%`,
      ],
      flags: bgvScore < 80 ? ['BGV_MANUAL_REVIEW'] : ['BGV_CLEAR'],
      metrics: { bgv_score: Math.round(bgvScore), education_verified: bgvScore > 70 ? 'YES' : 'PENDING', employment_verified: bgvScore > 75 ? 'YES' : 'PENDING' },
    },
  ];
}

function computeResult(candidate: Candidate): PlacementResult {
  const agents = mockAgentResults(candidate);
  const weightedConf = Math.round(
    agents.reduce((sum, a) => sum + a.confidence * a.weight, 0) / agents.reduce((sum, a) => sum + a.weight, 0)
  );
  const met = weightedConf >= 72;
  const status: PlacementStatus = met ? 'SHORTLISTED' : 'REJECTED';
  return {
    candidate_id: candidate.id,
    candidate_name: candidate.name,
    target_role: candidate.role,
    status,
    match_score: weightedConf,
    salary_offer: met ? Math.round(candidate.salary_expectation * 1.05) : null,
    agents,
    quorum: {
      weighted_confidence: weightedConf,
      threshold: 72,
      met,
      approve: agents.filter(a => a.verdict === 'APPROVE').length,
      review:  agents.filter(a => a.verdict === 'REVIEW').length,
      reject:  agents.filter(a => a.verdict === 'REJECT').length,
    },
    pipeline_stage: met ? 'SHORTLISTED → INTERVIEW' : 'REJECTED → ARCHIVED',
    next_action: met
      ? 'Schedule technical interview · Send calendar invite'
      : 'Archive profile · Notify candidate with feedback',
    ts: new Date().toISOString(),
  };
}

function computeStats(results: PlacementResult[]): PipelineStats {
  const placed   = results.filter(r => r.status === 'PLACED').length;
  const total    = results.length;
  return {
    total,
    screening:   results.filter(r => r.status === 'SCREENING').length,
    shortlisted: results.filter(r => r.status === 'SHORTLISTED').length,
    interview:   results.filter(r => r.status === 'INTERVIEW').length,
    offer:       results.filter(r => r.status === 'OFFER').length,
    placed,
    rejected:    results.filter(r => r.status === 'REJECTED').length,
    avg_match_score: total > 0 ? Math.round(results.reduce((s, r) => s + r.match_score, 0) / total) : 0,
    placement_rate:  total > 0 ? Math.round((placed / total) * 100) : 0,
  };
}

// ─── Atoms ─────────────────────────────────────────────────────────────────────
function Spin() {
  return <span style={{ display:'inline-block', width:13, height:13, border:'2px solid #ffffff22', borderTop:'2px solid #fff', borderRadius:'50%', animation:'spin 0.7s linear infinite', flexShrink:0 }} />;
}
function Badge({ label, color = '#0f766e' }: { label: string; color?: string }) {
  return <span style={{ background:`${color}22`, color, border:`1px solid ${color}55`, borderRadius:6, padding:'2px 8px', fontSize:11, fontWeight:700, whiteSpace:'nowrap' }}>{label}</span>;
}
function Card({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return <div style={{ background:'#0f172a', border:'1px solid #1e293b', borderRadius:14, padding:'16px 18px', ...style }}>{children}</div>;
}
function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 style={{ fontSize:12, fontWeight:700, color:'#475569', textTransform:'uppercase', letterSpacing:'0.07em', marginBottom:12 }}>{children}</h2>;
}

// ─── Pipeline Funnel ───────────────────────────────────────────────────────────
function PipelineFunnel({ stats }: { stats: PipelineStats }) {
  const stages: { key: keyof PipelineStats; label: string; color: string; emoji: string }[] = [
    { key:'total',       label:'Total',       color:'#94a3b8', emoji:'👥' },
    { key:'screening',   label:'Screening',   color:'#38bdf8', emoji:'🔍' },
    { key:'shortlisted', label:'Shortlisted', color:'#a78bfa', emoji:'⭐' },
    { key:'interview',   label:'Interview',   color:'#fbbf24', emoji:'🎙️' },
    { key:'offer',       label:'Offer',       color:'#fb923c', emoji:'📄' },
    { key:'placed',      label:'Placed',      color:'#4ade80', emoji:'✅' },
  ];
  return (
    <Card>
      <SectionTitle>📊 PLACEMENT PIPELINE FUNNEL</SectionTitle>
      <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
        {stages.map(s => {
          const val = stats[s.key] as number;
          const pct = stats.total > 0 ? (val / stats.total) * 100 : 0;
          return (
            <div key={s.key}>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:11, marginBottom:3 }}>
                <span style={{ color: s.color, fontWeight:700 }}>{s.emoji} {s.label}</span>
                <span style={{ color:'#94a3b8' }}>{val} <span style={{ color:'#475569' }}>({pct.toFixed(0)}%)</span></span>
              </div>
              <div style={{ background:'#1e293b', borderRadius:4, height:8, overflow:'hidden' }}>
                <div style={{ width:`${pct}%`, height:8, borderRadius:4,
                  background:`linear-gradient(90deg,${s.color}66,${s.color})`,
                  transition:'width 1.2s cubic-bezier(0.4,0,0.2,1)' }} />
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8, marginTop:14 }}>
        <div style={{ background:'#030712', border:'1px solid #166534', borderRadius:9, padding:'10px 12px', textAlign:'center' }}>
          <div style={{ fontSize:24, fontWeight:900, color:'#4ade80' }}>{stats.placement_rate}%</div>
          <div style={{ fontSize:9, color:'#475569', marginTop:2 }}>PLACEMENT RATE</div>
        </div>
        <div style={{ background:'#030712', border:'1px solid #1e3a8a', borderRadius:9, padding:'10px 12px', textAlign:'center' }}>
          <div style={{ fontSize:24, fontWeight:900, color:'#38bdf8' }}>{stats.avg_match_score}%</div>
          <div style={{ fontSize:9, color:'#475569', marginTop:2 }}>AVG MATCH SCORE</div>
        </div>
      </div>
    </Card>
  );
}

// ─── Candidate Card ─────────────────────────────────────────────────────────
function CandidateCard({
  candidate, isSelected, onClick
}: {
  candidate: Candidate;
  isSelected: boolean;
  onClick: () => void;
}) {
  const m = STATUS_META[candidate.status];
  return (
    <div
      role="button" tabIndex={0}
      onClick={onClick}
      onKeyDown={e => { if (e.key === 'Enter') onClick(); }}
      style={{
        background: isSelected ? m.bg : '#0f172a',
        border: `${isSelected ? 2 : 1}px solid ${isSelected ? m.color : '#1e293b'}`,
        borderRadius:12, padding:'12px 14px', cursor:'pointer',
        transition:'all 0.2s', animation:'fadeIn 0.3s ease',
        boxShadow: isSelected ? `0 0 16px ${m.color}33` : undefined,
      }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:8 }}>
        <div>
          <div style={{ fontSize:13, fontWeight:800, color: isSelected ? m.color : '#e2e8f0' }}>{candidate.name}</div>
          <div style={{ fontSize:10, color:'#64748b', marginTop:1 }}>{candidate.role}</div>
        </div>
        <Badge label={`${m.emoji} ${m.label}`} color={m.color} />
      </div>
      <div style={{ display:'flex', gap:5, flexWrap:'wrap', marginBottom:8 }}>
        {candidate.skills.map(sk => (
          <span key={sk} style={{ fontSize:9, background:'#1e293b', border:'1px solid #334155', borderRadius:4, padding:'2px 6px', color:'#94a3b8' }}>{sk}</span>
        ))}
      </div>
      <div style={{ display:'flex', gap:12, fontSize:9, color:'#475569' }}>
        <span>📍 {candidate.location}</span>
        <span>🎓 {candidate.cgpa} CGPA</span>
        <span>⏱ {candidate.experience_months}mo exp</span>
        <span>💰 ₹{(candidate.salary_expectation / 100000).toFixed(1)}L</span>
      </div>
    </div>
  );
}

// ─── Agent Card ──────────────────────────────────────────────────────────────
function AgentCard({ a, delay }: { a: AgentResult; delay: number }) {
  const [width, setWidth] = useState(0);
  const [open, setOpen]   = useState(false);
  const approve = a.verdict === 'APPROVE';
  const review  = a.verdict === 'REVIEW';
  const col = approve ? '#4ade80' : review ? '#fbbf24' : '#f87171';
  const bg  = approve ? '#052e16' : review ? '#1c1400' : '#2d0a0a';
  const br  = approve ? '#166534' : review ? '#854d0e' : '#7f1d1d';

  useEffect(() => {
    const t = setTimeout(() => setWidth(a.confidence), delay);
    return () => clearTimeout(t);
  }, [a.confidence, delay]);

  return (
    <div
      role="button" tabIndex={0} aria-expanded={open}
      onKeyDown={e => { if (e.key === 'Enter') setOpen(o => !o); }}
      onClick={() => setOpen(o => !o)}
      style={{ background:bg, border:`1px solid ${br}`, borderRadius:12, padding:'14px 16px', cursor:'pointer', transition:'border-color 0.2s', animation:'fadeIn 0.4s ease' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:10 }}>
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          <span style={{ fontSize:20 }}>{a.emoji}</span>
          <div>
            <div style={{ fontSize:13, fontWeight:800, color:col }}>{a.agent}</div>
            <div style={{ fontSize:10, color:'#64748b' }}>{a.role}</div>
          </div>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          <Badge label={a.verdict} color={col} />
          <span style={{ fontSize:14, fontWeight:900, color:col }}>{a.confidence}%</span>
          <span style={{ fontSize:9, color:'#334155' }}>{open ? '▲' : '▼'}</span>
        </div>
      </div>
      <div style={{ background:'#1e293b', borderRadius:4, height:8, overflow:'hidden', marginBottom:8 }}>
        <div style={{ width:`${width}%`, height:8, borderRadius:4,
          background:`linear-gradient(90deg,${col}66,${col})`,
          transition:'width 1.2s cubic-bezier(0.4,0,0.2,1)', boxShadow:`0 0 8px ${col}44` }} />
      </div>
      <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginBottom: open ? 10 : 0 }}>
        {Object.entries(a.metrics).slice(0,4).map(([k, v]) => (
          <span key={k} style={{ fontSize:9, background:'#1e293b', border:'1px solid #334155', borderRadius:4, padding:'2px 6px', color:'#94a3b8', fontFamily:'monospace' }}>
            {k}: <b style={{ color:'#e2e8f0' }}>{typeof v === 'number' ? +v.toFixed?.(2) : v}</b>
          </span>
        ))}
        <span style={{ fontSize:9, background:'#1e293b', border:'1px solid #334155', borderRadius:4, padding:'2px 6px', color:'#64748b' }}>w: <b style={{ color:'#e2e8f0' }}>{a.weight}%</b></span>
        <span style={{ fontSize:9, background:'#1e293b', border:'1px solid #334155', borderRadius:4, padding:'2px 6px', color:'#64748b' }}>⏱ {a.latency_ms}ms</span>
      </div>
      {a.flags.length > 0 && (
        <div style={{ display:'flex', gap:5, flexWrap:'wrap', marginTop:6 }}>
          {a.flags.map((f, i) => (
            <span key={i} style={{ fontSize:9, background:bg, border:`1px solid ${br}`, borderRadius:4, padding:'2px 6px', color:col }}>{f}</span>
          ))}
        </div>
      )}
      {open && (
        <div style={{ marginTop:12, borderTop:'1px solid #1e293b', paddingTop:12 }}>
          <div style={{ fontSize:10, fontWeight:700, color:'#475569', marginBottom:6, letterSpacing:'0.05em' }}>DELIBERATION LOG</div>
          {a.reasoning.map((line, i) => (
            <div key={i} style={{ fontSize:10, color:'#94a3b8', padding:'3px 0', borderBottom: i < a.reasoning.length - 1 ? '1px dashed #1e293b' : undefined, display:'flex', gap:8 }}>
              <span style={{ color:'#334155', minWidth:16, flexShrink:0 }}>{i + 1}.</span>
              <span>{line}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Quorum Meter ────────────────────────────────────────────────────────────
function QuorumMeter({ quorum }: { quorum: PlacementResult['quorum'] }) {
  const [w, setW] = useState(0);
  useEffect(() => { const t = setTimeout(() => setW(quorum.weighted_confidence), 600); return () => clearTimeout(t); }, [quorum.weighted_confidence]);
  const col = quorum.met ? '#4ade80' : quorum.weighted_confidence >= 50 ? '#fbbf24' : '#f87171';
  return (
    <Card style={{ background: quorum.met ? '#052e16' : '#2d0a0a', border:`1px solid ${quorum.met ? '#166534' : '#7f1d1d'}` }}>
      <SectionTitle>QUORUM RESULT — PLACEMENT DECISION</SectionTitle>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-end', marginBottom:10 }}>
        <div>
          <div style={{ fontSize:42, fontWeight:900, color:col, lineHeight:1 }}>{w}%</div>
          <div style={{ fontSize:11, color:'#64748b', marginTop:2 }}>Weighted confidence — threshold: 72%</div>
        </div>
        <Badge label={quorum.met ? '✅ SHORTLISTED' : '❌ REJECTED'} color={col} />
      </div>
      <div style={{ position:'relative', background:'#1e293b', borderRadius:6, height:14, overflow:'visible', marginBottom:12 }}>
        <div style={{ width:`${w}%`, height:14, borderRadius:6,
          background:`linear-gradient(90deg,${col}66,${col})`,
          transition:'width 1.4s cubic-bezier(0.4,0,0.2,1)', boxShadow:`0 0 12px ${col}55` }} />
        <div style={{ position:'absolute', left:'72%', top:-4, bottom:-4, width:2, background:'#ffffff44', borderRadius:1 }} />
        <div style={{ position:'absolute', left:'72%', top:-16, fontSize:8, color:'#94a3b8', transform:'translateX(-50%)' }}>72%</div>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:8 }}>
        {(['APPROVE','REVIEW','REJECT'] as const).map(v => {
          const c = v === 'APPROVE' ? '#4ade80' : v === 'REVIEW' ? '#fbbf24' : '#f87171';
          const count = v === 'APPROVE' ? quorum.approve : v === 'REVIEW' ? quorum.review : quorum.reject;
          return (
            <div key={v} style={{ background:'#0f172a', border:`1px solid ${c}33`, borderRadius:8, padding:'8px', textAlign:'center' }}>
              <div style={{ fontSize:20, fontWeight:900, color:c }}>{count}</div>
              <div style={{ fontSize:9, color:'#64748b' }}>{v}</div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

// ─── Status FSM ──────────────────────────────────────────────────────────────
function PlacementFSM({ active }: { active?: PlacementStatus }) {
  const states: PlacementStatus[] = ['SCREENING', 'SHORTLISTED', 'INTERVIEW', 'OFFER', 'PLACED', 'REJECTED'];
  return (
    <Card>
      <SectionTitle>🔄 PLACEMENT PIPELINE FSM</SectionTitle>
      <div style={{ display:'flex', flexWrap:'wrap', gap:8, marginBottom:14 }}>
        {states.map(s => {
          const m = STATUS_META[s];
          const isActive = s === active;
          return (
            <div key={s} style={{ flex:'1 1 80px', minWidth:80,
              background: isActive ? m.bg : '#0f172a',
              border:`${isActive ? 2 : 1}px solid ${isActive ? m.color : '#1e293b'}`,
              borderRadius:10, padding:'10px 8px', textAlign:'center',
              boxShadow: isActive ? `0 0 18px ${m.color}44` : undefined,
              transition:'all 0.3s' }}>
              <div style={{ fontSize:20, marginBottom:3 }}>{m.emoji}</div>
              <div style={{ fontSize:10, fontWeight:700, color: isActive ? m.color : '#475569' }}>{m.label}</div>
              {isActive && <div style={{ fontSize:8, color:m.color, marginTop:2 }}>◄ CURRENT</div>}
            </div>
          );
        })}
      </div>
      {active && (
        <div style={{ padding:'9px 12px',
          background: STATUS_META[active].bg,
          border:`1px solid ${STATUS_META[active].border}`,
          borderRadius:8, fontSize:11, color: STATUS_META[active].color }}>
          {STATUS_META[active].emoji} <b>{STATUS_META[active].label}:</b> {STATUS_META[active].desc}
        </div>
      )}
    </Card>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────────────
export default function PlacementAgentOSPage() {
  const [candidates, setCandidates]     = useState<Candidate[]>(MOCK_CANDIDATES);
  const [selected, setSelected]         = useState<Candidate>(MOCK_CANDIDATES[0]);
  const [result, setResult]             = useState<PlacementResult | null>(null);
  const [loading, setLoading]           = useState(false);
  const [allResults, setAllResults]     = useState<PlacementResult[]>([]);
  const [addForm, setAddForm]           = useState({ name:'', role: ROLES[0], cgpa:'8.0', exp:'12', location:'Bangalore', salary:'1200000' });
  const [showAdd, setShowAdd]           = useState(false);

  const runScreening = useCallback(async (candidate: Candidate) => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 900 + Math.random() * 600));
    const res = computeResult(candidate);
    setResult(res);
    setAllResults(prev => {
      const next = prev.filter(r => r.candidate_id !== candidate.id);
      return [...next, res];
    });
    setCandidates(prev => prev.map(c => c.id === candidate.id ? { ...c, status: res.status } : c));
    setLoading(false);
  }, []);

  useEffect(() => { runScreening(selected); }, []); // eslint-disable-line

  const handleSelect = (c: Candidate) => {
    setSelected(c);
    runScreening(c);
  };

  const handleAddCandidate = () => {
    if (!addForm.name.trim()) return;
    const newC: Candidate = {
      id: `C${String(candidates.length + 1).padStart(3,'0')}`,
      name: addForm.name.trim(),
      role: addForm.role,
      skills: (SKILLS_POOL[addForm.role] ?? []).slice(0,3),
      cgpa: parseFloat(addForm.cgpa) || 7.5,
      experience_months: parseInt(addForm.exp) || 0,
      location: addForm.location,
      salary_expectation: parseInt(addForm.salary) || 1000000,
      status: 'SCREENING',
    };
    setCandidates(prev => [...prev, newC]);
    setSelected(newC);
    runScreening(newC);
    setShowAdd(false);
    setAddForm({ name:'', role:ROLES[0], cgpa:'8.0', exp:'12', location:'Bangalore', salary:'1200000' });
  };

  const stats = computeStats(allResults);
  const inp = (extra?: React.CSSProperties): React.CSSProperties => ({
    width:'100%', border:'1px solid #1e293b', borderRadius:8, padding:'8px 10px',
    fontSize:12, background:'#030712', color:'#e2e8f0', fontFamily:'inherit', ...extra,
  });

  return (
    <div style={{ minHeight:'100vh', background:'#030712', fontFamily:"'Inter',system-ui,sans-serif", color:'#e2e8f0' }}>
      <style>{`
        @keyframes spin    { to { transform: rotate(360deg) } }
        @keyframes fadeIn  { from { opacity:0; transform:translateY(8px) } to { opacity:1; transform:translateY(0) } }
        * { box-sizing: border-box }
        button,a { cursor: pointer }
        input,select { outline:none; font-family:inherit }
        input:focus,select:focus { border-color:#a78bfa!important; box-shadow:0 0 0 3px #a78bfa22 }
        ::-webkit-scrollbar { width:4px; height:4px }
        ::-webkit-scrollbar-track { background:#0f172a }
        ::-webkit-scrollbar-thumb { background:#334155; border-radius:2px }
        @media(max-width:900px) { .three-col { grid-template-columns: 1fr!important } .two-col { grid-template-columns: 1fr!important } }
      `}</style>

      {/* Topbar */}
      <div style={{ background:'#0d1117', borderBottom:'1px solid #1e293b', padding:'12px 20px',
        display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:8,
        position:'sticky', top:0, zIndex:50 }}>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <a href="/" style={{ color:'#475569', textDecoration:'none', fontSize:12 }}>← Home</a>
          <span style={{ color:'#1e293b' }}>|</span>
          <span style={{ fontSize:14, fontWeight:800, color:'#e2e8f0' }}>🎯 Placement Agent OS</span>
          <Badge label="BETA" color="#a78bfa" />
        </div>
        <div style={{ display:'flex', gap:8, alignItems:'center' }}>
          <a href="/agents"    style={{ fontSize:11, color:'#4ade80', textDecoration:'none', fontWeight:600 }}>Agent OS</a>
          <a href="/dashboard" style={{ fontSize:11, color:'#38bdf8', textDecoration:'none', fontWeight:600 }}>Dashboard</a>
          <a href="/demo"      style={{ fontSize:11, color:'#fb923c', textDecoration:'none', fontWeight:600 }}>Demo</a>
        </div>
      </div>

      <div style={{ maxWidth:1280, margin:'0 auto', padding:'20px 14px' }}>

        {/* Hero */}
        <div style={{ marginBottom:20, animation:'fadeIn 0.4s ease' }}>
          <h1 style={{ fontSize:24, fontWeight:900, color:'#f1f5f9', marginBottom:4 }}>
            🎯 Placement Agent OS
          </h1>
          <p style={{ color:'#64748b', fontSize:12 }}>
            4 specialist AI agents screen candidates in parallel · Weighted quorum at 72% · FSM-driven pipeline · Real-time scoring
          </p>
        </div>

        {/* Stats bar */}
        {allResults.length > 0 && (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:10, marginBottom:18 }} className="two-col">
            {[
              { label:'Screened',       value: allResults.length,           color:'#38bdf8', emoji:'🔍' },
              { label:'Shortlisted',    value: allResults.filter(r => r.quorum.met).length, color:'#a78bfa', emoji:'⭐' },
              { label:'Avg Match',      value: `${stats.avg_match_score}%`, color:'#fbbf24', emoji:'📊' },
              { label:'Pass Rate',      value: `${allResults.length > 0 ? Math.round(allResults.filter(r => r.quorum.met).length / allResults.length * 100) : 0}%`, color:'#4ade80', emoji:'✅' },
            ].map(s => (
              <div key={s.label} style={{ background:'#0f172a', border:'1px solid #1e293b', borderRadius:12, padding:'12px 16px', textAlign:'center' }}>
                <div style={{ fontSize:9, color:'#475569', fontWeight:700, textTransform:'uppercase', marginBottom:4 }}>{s.emoji} {s.label}</div>
                <div style={{ fontSize:22, fontWeight:900, color:s.color }}>{s.value}</div>
              </div>
            ))}
          </div>
        )}

        {/* Main 3-col grid */}
        <div style={{ display:'grid', gridTemplateColumns:'280px 1fr 280px', gap:16, alignItems:'start' }} className="three-col">

          {/* Left: Candidate List */}
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:2 }}>
              <SectionTitle>👥 CANDIDATES ({candidates.length})</SectionTitle>
              <button onClick={() => setShowAdd(s => !s)}
                style={{ fontSize:11, background:showAdd ? '#1e293b' : '#3b0764', color: showAdd ? '#94a3b8' : '#c4b5fd',
                  border:`1px solid ${showAdd ? '#334155' : '#7c3aed'}`, borderRadius:7, padding:'4px 9px', fontWeight:700 }}>
                {showAdd ? '✕ Cancel' : '+ Add'}
              </button>
            </div>

            {/* Add candidate form */}
            {showAdd && (
              <Card style={{ background:'#0d0d1a', border:'1px solid #7c3aed', animation:'fadeIn 0.3s ease' }}>
                {([
                  { k:'name',     label:'Name',     type:'text',   opts: null   },
                  { k:'role',     label:'Role',     type:'select', opts: ROLES   },
                  { k:'cgpa',     label:'CGPA',     type:'number', opts: null   },
                  { k:'exp',      label:'Exp (mo)', type:'number', opts: null   },
                  { k:'location', label:'Location', type:'text',   opts: null   },
                  { k:'salary',   label:'CTC (₹)',  type:'number', opts: null   },
                ] as { k: keyof typeof addForm; label: string; type: string; opts: string[] | null }[]).map(({ k, label, type, opts }) => (
                  <div key={k} style={{ marginBottom:8 }}>
                    <div style={{ fontSize:9, color:'#475569', fontWeight:700, textTransform:'uppercase', marginBottom:2 }}>{label}</div>
                    {opts ? (
                      <select value={addForm[k]} onChange={e => setAddForm(f => ({...f,[k]:e.target.value}))} style={inp({ fontSize:11 })}>
                        {opts.map(o => <option key={o}>{o}</option>)}
                      </select>
                    ) : (
                      <input type={type} value={addForm[k]} onChange={e => setAddForm(f => ({...f,[k]:e.target.value}))} style={inp({ fontSize:11 })} />
                    )}
                  </div>
                ))}
                <button onClick={handleAddCandidate}
                  style={{ width:'100%', background:'linear-gradient(135deg,#3b0764,#5b21b6)', color:'#e9d5ff',
                    border:'none', borderRadius:8, padding:'9px', fontSize:12, fontWeight:700, marginTop:4 }}>
                  🚀 Screen Candidate
                </button>
              </Card>
            )}

            {/* Candidate list */}
            {candidates.map(c => (
              <CandidateCard key={c.id} candidate={c} isSelected={selected.id === c.id} onClick={() => handleSelect(c)} />
            ))}
          </div>

          {/* Centre: Agent results */}
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            {/* Result header */}
            {result && !loading && (
              <Card style={{ background: result.quorum.met ? '#052e16' : '#2d0a0a', border:`1px solid ${result.quorum.met ? '#166534' : '#7f1d1d'}`, animation:'fadeIn 0.4s ease' }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:8 }}>
                  <div>
                    <div style={{ fontSize:18, fontWeight:900, color: result.quorum.met ? '#4ade80' : '#f87171', marginBottom:2 }}>
                      {result.quorum.met ? '✅' : '❌'} {result.candidate_name}
                    </div>
                    <div style={{ fontSize:11, color:'#64748b' }}>{result.target_role} · {result.pipeline_stage}</div>
                  </div>
                  <div style={{ textAlign:'right' }}>
                    <div style={{ fontSize:28, fontWeight:900, color: result.quorum.met ? '#4ade80' : '#f87171' }}>{result.match_score}%</div>
                    <div style={{ fontSize:9, color:'#475569' }}>MATCH SCORE</div>
                  </div>
                </div>
                {result.salary_offer && (
                  <div style={{ marginTop:10, padding:'8px 12px', background:'#030712', border:'1px solid #166534', borderRadius:8, fontSize:12 }}>
                    💰 <b style={{ color:'#4ade80' }}>Offer:</b> ₹{(result.salary_offer / 100000).toFixed(1)}L CTC
                    <span style={{ color:'#475569', marginLeft:12, fontSize:10 }}>Next: {result.next_action}</span>
                  </div>
                )}
                {!result.salary_offer && (
                  <div style={{ marginTop:10, padding:'8px 12px', background:'#030712', border:'1px solid #7f1d1d', borderRadius:8, fontSize:11, color:'#f87171' }}>
                    ❌ Not shortlisted · {result.next_action}
                  </div>
                )}
              </Card>
            )}

            {loading && (
              <Card style={{ display:'flex', alignItems:'center', justifyContent:'center', minHeight:100 }}>
                <Spin /><span style={{ marginLeft:10, color:'#64748b', fontSize:12 }}>Agents screening {selected.name}…</span>
              </Card>
            )}

            {/* Agent cards */}
            {result && !loading && (
              <div>
                <h2 style={{ fontSize:13, fontWeight:700, color:'#e2e8f0', marginBottom:12 }}>
                  🤖 Agent Deliberations — click to expand reasoning
                </h2>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }} className="two-col">
                  {result.agents.map((a, i) => <AgentCard key={a.agent} a={a} delay={i * 300} />)}
                </div>
              </div>
            )}

            {/* Quorum */}
            {result && !loading && <QuorumMeter quorum={result.quorum} />}
          </div>

          {/* Right: FSM + Pipeline funnel */}
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            <PlacementFSM active={result?.status} />
            <PipelineFunnel stats={computeStats(allResults)} />
          </div>
        </div>

        {/* Bottom nav */}
        <div style={{ display:'flex', gap:10, flexWrap:'wrap', marginTop:24, justifyContent:'center' }}>
          {([
            ['/agents',    '🤖 Agent Orchestrator', '#065f46'],
            ['/dashboard', '🗺️ Dashboard',           '#0c4a6e'],
            ['/demo',      '⚡ Full Demo',            '#4c1d95'],
          ] as [string,string,string][]).map(([href, label, bg]) => (
            <a key={href} href={href} style={{ background:`linear-gradient(135deg,${bg},${bg}dd)`, color:'#e2e8f0',
              textDecoration:'none', borderRadius:10, padding:'10px 20px', fontSize:12, fontWeight:700 }}>
              {label}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
