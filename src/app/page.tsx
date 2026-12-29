'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { ArrowRight, ArrowUpRight, Play, ShieldCheck, Satellite, Sprout, CloudSun, Fingerprint, BrainCircuit, Wallet, Network, CircleCheck, ScanSearch, LayoutDashboard, Landmark, BookOpen, ChartNoAxesCombined, Clock3, Check, ChevronRight } from 'lucide-react';

const STAGES = [
  { title: 'Enroll & protect', icon: Fingerprint, desc: 'A farmer chooses a policy linked to their land, crop and coverage. The prototype simulates identity verification and issues a smart-contract policy.', metric:'Policy created', detail:'Identity · land · crop', href:'/enroll' },
  { title: 'Observe the land', icon: Satellite, desc: 'Four independent oracle perspectives bring together vegetation health, rainfall, temperature and soil moisture. Inspect the source of every reading.', metric:'4 oracle sources', detail:'NASA · IMD · ISRO · ICAR', href:'/risk' },
  { title: 'Reach consensus', icon: BrainCircuit, desc: 'Four specialist agents assess the evidence. A weighted confidence threshold of 75% determines whether the claim is eligible to trigger.', metric:'≥75% confidence', detail:'Weighted quorum', href:'/agents' },
  { title: 'Execute the claim', icon: Wallet, desc: 'The contract follows its state machine, including review and rejection branches. An eligible demo claim generates a simulated settlement receipt.', metric:'2.8s demo target', detail:'No real transfer', href:'/payouts' },
  { title: 'Verify the evidence', icon: ShieldCheck, desc: 'Each simulated claim event is recorded in a linked SHA-256 receipt. Review the history and risk model rather than trusting a black box.', metric:'SHA-256', detail:'Tamper-evident receipt', href:'/blockchain' },
];
const CASES = [
  { key: 'normal', title:'Drought relief', icon:CloudSun, place:'Barmer, Rajasthan', label:'Approval path', color:'mint', description:'Low rainfall and vegetation stress trigger a simulated payout after oracle verification.' },
  { key: 'review', title:'Fraud review', icon:ScanSearch, place:'Barmer, Rajasthan', label:'Manual review path', color:'amber', description:'Explore how the engine holds an otherwise eligible claim for investigation.' },
  { key: 'rejected', title:'Claim rejected', icon:ShieldCheck, place:'Barmer, Rajasthan', label:'Rejection path', color:'rose', description:'Test a blocked contract transition and see why no simulated settlement is issued.' },
];
const MODULES = [
  {href:'/dashboard',title:'Operations dashboard',desc:'District risk, policy states and interactive what-if analysis.',icon:LayoutDashboard,tag:'Operations'},
  {href:'/agentic',title:'Agentic intelligence',desc:'Follow a 72-hour proactive scenario and agent decisions.',icon:BrainCircuit,tag:'AI'},
  {href:'/blockchain',title:'Audit & receipts',desc:'Inspect hash-linked evidence and trace claim decisions.',icon:Network,tag:'Trust'},
  {href:'/ml',title:'Risk model',desc:'Explore model inference and feature contributions.',icon:ChartNoAxesCombined,tag:'Analytics'},
  {href:'/sbi-apis',title:'Banking integrations',desc:'Inspect the simulated YONO, IMPS and KCC interfaces.',icon:Landmark,tag:'Integration'},
  {href:'/impact',title:'Impact & outcomes',desc:'Compare the illustrative potential of parametric insurance.',icon:Sprout,tag:'Impact'},
];

export default function HomePage() {
  const [active,setActive] = useState(0);
  const [health,setHealth] = useState<'checking'|'online'|'offline'>('checking');
  useEffect(() => {
    let cancelled=false;
    fetch('/api/health').then(r=>{if(!r.ok)throw new Error('offline'); return r.json();}).then(()=>{if(!cancelled)setHealth('online');}).catch(()=>{if(!cancelled)setHealth('offline');});
    return ()=>{cancelled=true;};
  },[]);
  const current=STAGES[active];
  const StageIcon=current.icon;
  return (
    <div className="iie-home">
      <section className="iie-hero">
        <div className="iie-hero-photo" role="img" aria-label="Illustrative portrait of an Indian farmer in a wheat field"/>
        <div className="iie-hero-copy">
          <div className="iie-eyebrow"><span className={'iie-status-dot '+health}/>{health==='online'?'Prototype online':health==='offline'?'Prototype status unavailable':'Checking prototype'}<span className="iie-eyebrow-sep"/> Parametric crop insurance</div>
          <h1>When the rains fail,<br/> <em>protection shouldn’t.</em></h1>
          <p>AgroShield brings satellite data, AI consensus and transparent claim decisions together in one invisible insurance engine.</p>
          <div className="iie-hero-actions">
            <Link href="/demo" className="iie-btn primary"><Play size={18} fill="currentColor"/> Run the claim demo <ArrowRight size={18}/></Link>
            <Link href="/judge" className="iie-btn secondary">Watch judge walkthrough <ArrowUpRight size={17}/></Link>
          </div>
          <p className="iie-hero-note"><ShieldCheck size={15}/> Interactive academic prototype · No real payments or identity verification</p>
        </div>
        <div className="iie-hero-receipt">
          <div className="iie-receipt-top"><span><CircleCheck size={20}/> Simulated settlement</span><span className="iie-receipt-tag">DEMO</span></div>
          <div className="iie-receipt-amount">₹48,221</div>
          <div className="iie-receipt-info">Ramesh Kumar · Barmer · Wheat</div>
          <div className="iie-receipt-divider"/>
          <div className="iie-receipt-bottom"><span><Clock3 size={14}/> Seconds, not weeks</span><Link href="/demo">View journey <ArrowRight size={14}/></Link></div>
        </div>
        <div className="iie-hero-caption">Illustrative farmer portrait</div>
      </section>

      <div className="iie-metric-band">
        {[['4','Independent oracles','Data across crop and weather signals'],['≥75%','AI quorum threshold','Weighted agent confidence'],['2.8s','Settlement demo target','Simulated transaction'],['SHA-256','Verifiable audit','Hash-linked claim evidence']].map(([value,label,detail])=><div key={label}><strong>{value}</strong><span>{label}</span><small>{detail}</small></div>)}
      </div>

      <section className="iie-section">
        <div className="iie-section-head"><div><h2>Try the claim journey.</h2><p>Choose a scenario. Follow the evidence from enrollment to outcome.</p></div><Link href="/demo" className="iie-text-link">Open simulator <ArrowRight size={17}/></Link></div>
        <div className="iie-case-grid">
          {CASES.map(({key,title,icon:Icon,place,label,color,description})=><Link href={'/demo?path='+key} className={'iie-case '+color} key={key}>
            <div className="iie-case-top"><span className="iie-feature-icon"><Icon size={25}/></span><span className="iie-case-status">{label}</span></div>
            <div><small>{place}</small><h3>{title}</h3><p>{description}</p></div>
            <span className="iie-case-link">Explore scenario <ArrowRight size={17}/></span>
          </Link>)}
        </div>
      </section>

      <section className="iie-section iie-pipeline-section">
        <div className="iie-section-head"><div><h2>Five steps. One transparent engine.</h2><p>Select a stage to see what happens under the hood.</p></div><Link href="/architecture" className="iie-text-link">System architecture <ArrowUpRight size={17}/></Link></div>
        <div className="iie-stage-tabs" aria-label="Insurance journey stages">
          {STAGES.map(({title,icon:Icon},i)=><button key={title} type="button" aria-pressed={i===active} onClick={()=>setActive(i)} className={i===active?'selected':''}><Icon size={22}/><span>{title}</span>{i<4&&<ChevronRight className="iie-stage-chevron" size={16}/>}</button>)}
        </div>
        <div className="iie-stage-detail" key={current.title}>
          <div className="iie-stage-art"><StageIcon size={66} strokeWidth={1.25}/><div className="iie-stage-orbit"/><span>{current.detail}</span></div>
          <div className="iie-stage-description"><h3>{current.title}</h3><p>{current.desc}</p><Link href={current.href} className="iie-text-link">Explore this stage <ArrowRight size={17}/></Link></div>
          <div className="iie-stage-metric"><Check size={22}/><strong>{current.metric}</strong><span>{current.detail}</span></div>
        </div>
      </section>

      <section className="iie-section">
        <div className="iie-section-head"><div><h2>Explore every part of AgroShield.</h2><p>Go deeper into the tools behind the claim decision.</p></div><Link href="/judge" className="iie-text-link">Guided walkthrough <ArrowRight size={17}/></Link></div>
        <div className="iie-modules">
          {MODULES.map(({href,title,desc,icon:Icon,tag})=><Link href={href} className="iie-module" key={href}><div className="iie-module-icon"><Icon size={24}/></div><div><small>{tag}</small><h3>{title}</h3><p>{desc}</p></div><ArrowUpRight size={19} className="iie-module-arrow"/></Link>)}
        </div>
      </section>

      <section className="iie-endcap">
        <div><BookOpen size={25}/><h2>Have three minutes?</h2><p>See the project&apos;s value proposition, guided claim demonstration and evaluation scorecard in Judge Mode.</p></div><Link href="/judge" className="iie-btn primary">Launch judge mode <ArrowRight size={18}/></Link>
      </section>
    </div>
  );
}
