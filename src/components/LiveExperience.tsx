'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { dictionary,type Language } from '@/lib/language';
import { BarChart, Bar, LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { DistrictCompare } from '@/components/DistrictCompare';
import { AssessmentHistory } from '@/components/AssessmentHistory';
import { saveHistory,downloadReceipt } from '@/lib/receiptHistory';
import type { Receipt } from '@/lib/assessmentReceipt';
import { FieldLocation } from '@/components/FieldLocation';
import { ArrowRight, CloudRain, ThermometerSun, Droplets, Sprout, Wind, MapPin, RefreshCw, ShieldCheck, AlertTriangle, ExternalLink, Check, X, Clock, Download, FileCheck2, Layers, ChevronDown, Info, Satellite } from 'lucide-react';
import { LIVE_DISTRICTS, PERILS, type Snapshot, type Reading, type Peril, type evaluateLiveQuorum } from '@/lib/liveOracles';

const SIGNALS = [
  { key:'rainfall_mm', name:'Rainfall', Icon:CloudRain, description:'Total rainfall in seven completed days' },
  { key:'temp_c', name:'Temperature', Icon:ThermometerSun, description:'Highest temperature in seven days' },
  { key:'soil_moisture', name:'Soil moisture', Icon:Droplets, description:'Modelled near-surface soil moisture' },
  { key:'ndvi', name:'Crop greenness', Icon:Sprout, description:'Satellite NDVI (−1 to 1)' },
] as const;
const PERIL_ICONS={drought:Sprout,flood:CloudRain,heatwave:ThermometerSun,cyclone:Wind};
const VOTE_KEYS=['rainfall_analyst','heatwave_analyst','soil_moisture_analyst','ndvi_analyst'];
type Result=ReturnType<typeof evaluateLiveQuorum>&{snapshot:Snapshot;receipt:Receipt;event_type:Peril};
const formatDate=(s:string|null)=>s ? new Date(s.length===10?s+'T00:00:00Z':s).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kolkata'}) : 'No accepted reading';
const formatTime=(s:string)=>new Date(s).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'});
const fmt=(r:Reading)=>r.value===null?'—':r.value.toLocaleString('en-IN',{maximumFractionDigits:3});
const groups=Object.entries(LIVE_DISTRICTS).reduce<Record<string,string[]>>((a,[name,x])=>{(a[x.state]??=[]).push(name);return a;},{});

function SourceLink({reading}:{reading:Reading}){
  return <a className="ag-link" href={reading.url} target="_blank" rel="noreferrer">Source <ExternalLink size={12}/></a>;
}
function SignalCard({reading,signal,vote,lang}:{reading:Reading;signal:typeof SIGNALS[number];vote?:{yes:boolean;rule:string};lang:Language}){
  const t=dictionary[lang];
  const Icon=signal.Icon;
  return <article className="ag-signal">
    <div className="ag-signal-head"><span className={'ag-signal-icon '+signal.key}><Icon size={23}/></span><span className={'ag-status '+(reading.source==='live'?'good':'warn')}><i/>{reading.source==='live'?t.available:t.unavailable}</span></div>
    <h3>{t[signal.key]}</h3><p>{signal.description}</p>
    <div className="ag-reading"><strong>{fmt(reading)}</strong><span>{reading.unit}</span></div>
    {reading.source==='live'&&reading.value!==null&&signal.key==='ndvi'&&<div className="v6-reading-scale" aria-label="NDVI scale from minus one to one"><div><i style={{left:Math.max(0,Math.min(100,(reading.value+1)*50))+'%'}}/></div><span><small>−1</small><small>+1</small></span></div>}
    {reading.source==='live'&&reading.value!==null&&signal.key==='soil_moisture'&&<div className="v6-reading-scale moisture" aria-label="Soil moisture volume percentage"><div><i style={{left:Math.max(0,Math.min(100,reading.value))+'%'}}/></div><span><small>0%</small><small>100%</small></span></div>}
    <div className="ag-source"><span>{reading.provider}</span><small>{formatDate(reading.observedAt)}</small></div>
    {vote&&<div className={'ag-vote '+(reading.value===null?'hold':vote.yes?'yes':'no')}>{reading.value===null?<Clock size={16}/>:vote.yes?<Check size={16}/>:<X size={16}/>}<span><b>{reading.value===null?t.missing:vote.yes?t.rule:t.noRule}</b><small>{vote.rule}</small></span></div>}
    <details className="ag-details"><summary>{t.details} <ChevronDown size={15}/></summary><p>{reading.note}</p><SourceLink reading={reading}/></details>
  </article>;
}
function DailyChart({snapshot}:{snapshot:Snapshot}){
  const [metric,setMetric]=useState<'rain'|'temperature'>('rain');
  const rows=(snapshot.daily??[]).map(row=>({...row,label:row.date.slice(8)+'/'+row.date.slice(5,7)}));
  const common={data:rows,margin:{left:-17,right:16,bottom:3,top:14}};
  const label=metric==='rain'?'Rainfall':'Temperature',unit=metric==='rain'?' mm':' °C';
  const tooltip=(value:number|string)=>[String(value)+unit,label];
  return <section className="ag-panel ag-chart"><div className="ag-section-title"><div><h2>Weather timeline</h2><p>Last 7 completed days · Open-Meteo</p></div><CloudRain size={23}/></div>
    <div className="v6-chart-toggle" aria-label="Choose chart metric">{(['rain','temperature'] as const).map(m=><button key={m} type="button" aria-pressed={metric===m} className={metric===m?'selected':''} onClick={()=>setMetric(m)}>{m==='rain'?<CloudRain size={15}/>:<ThermometerSun size={15}/>} {m==='rain'?'Rainfall':'Temperature'}</button>)}</div>
    {!rows.length?<div className="ag-empty-small">Daily readings are currently unavailable.</div>:<><div className="v6-chart-plot">
      <ResponsiveContainer width="100%" height={245}>{metric==='rain'?<BarChart {...common}><CartesianGrid stroke="#e7e8df" strokeDasharray="3 4" vertical={false}/><XAxis dataKey="label" tick={{fill:'#677265',fontSize:11}} axisLine={false} tickLine={false}/><YAxis domain={[0,'auto']} allowDecimals tick={{fill:'#677265',fontSize:11}} axisLine={false} tickLine={false}/><Tooltip formatter={tooltip} cursor={{fill:'#e7eee4'}} contentStyle={{border:'1px solid #dce4d7',borderRadius:10}}/><Bar dataKey="rain" fill="#4d906d" radius={[5,5,0,0]} barSize={29}/></BarChart>:<LineChart {...common}><CartesianGrid stroke="#e7e8df" strokeDasharray="3 4" vertical={false}/><XAxis dataKey="label" tick={{fill:'#677265',fontSize:11}} axisLine={false} tickLine={false}/><YAxis domain={['auto','auto']} allowDecimals tick={{fill:'#677265',fontSize:11}} axisLine={false} tickLine={false}/><Tooltip formatter={tooltip} contentStyle={{border:'1px solid #dce4d7',borderRadius:10}}/><Line dataKey="temperature" type="monotone" stroke="#b76b3a" strokeWidth={3} dot={{fill:'#b76b3a',stroke:'#fff',strokeWidth:2,r:5}} activeDot={{r:7}} connectNulls={false}/></LineChart>}</ResponsiveContainer>
    </div><div className="v6-chart-days">{rows.map(row=><div key={row.date}><span>{row.label}</span><strong>{row[metric]===null?'—':row[metric]+unit}</strong></div>)}</div></>}
    <p className="ag-footnote">Missing days stay blank. Zero means the provider reported zero rainfall.</p>
  </section>;
}
function Evidence({snapshot}:{snapshot:Snapshot}){
  const rain=snapshot.corroboration;
  return <section className="ag-panel"><div className="ag-section-title"><div><h2>Independent source checks</h2><p>See the original data and its measurement period.</p></div><Layers size={22}/></div>
    <div className="ag-evidence-list">
      {[...(rain?[{name:'NASA rainfall comparison',r:rain.nasaRain},{name:'Weather model rainfall',r:rain.modelRain}]:[]),...(snapshot.satelliteAlternatives??[]).map(r=>({name:r.provider.includes('Sentinel')?'Sentinel-2 imagery':'MODIS vegetation composite',r}))].map(({name,r})=><div className="ag-evidence-row" key={name}><div><strong>{name}</strong><p>{r.source==='live'?formatDate(r.observedAt):r.note}</p></div><div className="ag-evidence-value"><b>{r.source==='live'?fmt(r)+' '+r.unit:'Unavailable'}</b><SourceLink reading={r}/></div></div>)}
    </div><p className="ag-footnote">Different providers can use different sampling periods and resolutions. They are not interchangeable farm measurements.</p>
  </section>;
}
function Assessment({result,lang}:{result:Result;lang:Language}){
  const t=dictionary[lang];
  const q=result.agent_quorum, ready=q.quorum_met, review=result.contract_state==='FRAUD_REVIEW';
  const percent=q.yes_count*25;
  return <section className={'ag-result '+(ready?'passed':review?'review':'not-met')} aria-live="polite">
    <div className="v6-assessment-grid"><div className="ag-result-main"><span className="ag-result-icon">{ready?<ShieldCheck size={30}/>:review?<AlertTriangle size={30}/>:<Info size={30}/>}</span><div><span className="ag-overline">{t.screenResult} · {t[result.event_type]}</span><h2>{ready?t.met:review?t.more:t.notMet}</h2><p>{result.reason} This is not an insurance approval or rejection.</p></div></div>
      <div className="v6-quorum-ring" style={{'--quorum':percent+'%'} as React.CSSProperties}><div><strong>{percent}%</strong><small>{t.matched}</small></div></div>
      <div className="ag-quorum"><div className="ag-quorum-top"><strong>{q.yes_count} of 4 rules matched</strong><span>{q.available_count}/4 inputs available</span></div><div className="ag-vote-track">{VOTE_KEYS.map(key=>{const v=q.agents[key];return <span key={key} className={v?.decision.startsWith('YES')?'matched':v?.decision==='UNAVAILABLE'?'waiting':'unmatched'}/>})}</div><p>At least 3 matching votes, all 4 readings, and the primary weather trigger are required. Cyclones stay in review.</p></div></div>
    <div className="ag-receipt-line"><div><FileCheck2 size={19}/><span><strong>{t.receipt}</strong><small>{result.receipt.signature?'Signed (ES256)':'Checksum only (SHA-256)'} · {result.receipt.sha256.slice(0,12)}… · No payment initiated</small></span></div><button className="ag-button secondary" onClick={()=>downloadReceipt(result.receipt)}><Download size={16}/> {t.download}</button></div>
  </section>;
}
export function LiveExperience({claim=false}:{claim?:boolean}){
  const [district,setDistrict]=useState('Warangal');
  const [lang,setLang]=useState<Language>('en');const t=dictionary[lang];
  const [peril,setPeril]=useState<Peril>('drought');
  const [snapshot,setSnapshot]=useState<Snapshot|null>(null);
  const [result,setResult]=useState<Result|null>(null);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState('');
  const [elapsed,setElapsed]=useState(0);
  const [revision,setRevision]=useState(0),[historyError,setHistoryError]=useState('');
  const active=useRef<AbortController|null>(null);
  const output=useRef<HTMLDivElement>(null);
  useEffect(()=>{if(loading){const t=setInterval(()=>setElapsed(v=>v+1),1000);return()=>clearInterval(t);}},[loading]);
  useEffect(()=>{try{const saved=localStorage.getItem('agroshield-language');if(saved==='hi'||saved==='te')setLang(saved);}catch{}},[]);
  useEffect(()=>{const q=new URLSearchParams(window.location.search).get('district');if(q&&Object.hasOwn(LIVE_DISTRICTS,q))setDistrict(q);return()=>active.current?.abort();},[]);
  function reset(){active.current?.abort();setLoading(false);setSnapshot(null);setResult(null);setError('');}
  async function run(e:React.FormEvent){
    e.preventDefault();reset();const controller=new AbortController();active.current=controller;setElapsed(0);setLoading(true);
    const timeout=setTimeout(()=>controller.abort(),35000);
    try{
      const r=await fetch(claim?'/api/oracle/verify':'/api/oracle/live?district='+encodeURIComponent(district),claim?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({district,event_type:peril}),signal:controller.signal}:{signal:controller.signal,cache:'no-store'});
      const v=await r.json();if(!r.ok)throw new Error(v.error||'Could not fetch evidence.');
      if(active.current!==controller)return;
      if(claim){setResult(v as Result);setSnapshot(v.snapshot);
        const q=v.agent_quorum,receipt=v.receipt as Receipt;
        saveHistory({id:receipt.payload.assessmentId,createdAt:receipt.payload.createdAt,district:v.snapshot.district,event:v.event_type,matched:q.yes_count,available:q.available_count,receipt})
         .then(()=>setRevision(n=>n+1)).catch(()=>setHistoryError('Unable to save this check in your browser. Download the receipt instead.'));
      }else setSnapshot(v as Snapshot);
      requestAnimationFrame(()=>output.current?.scrollIntoView({behavior:'smooth',block:'start'}));
    }catch(e){if(active.current===controller)setError(e instanceof Error&&e.name==='AbortError'?'The sources took too long to respond. Please try again.':e instanceof Error?e.message:'Unable to load live evidence. Please try again.');}
    finally{clearTimeout(timeout);if(active.current===controller)setLoading(false);}
  }
  const available=snapshot?Object.values(snapshot.readings).filter(r=>r.source==='live').length:0;
  return <div className="ag-page v6-workspace" lang={lang}>
    <div className="ag-lang"><label>Language / भाषा / భాష<select aria-label="Language" value={lang} onChange={e=>{const value=e.target.value as Language;setLang(value);try{localStorage.setItem('agroshield-language',value);}catch{}}}><option value="en">English</option><option value="hi">हिंदी</option><option value="te">తెలుగు</option></select></label></div>
    <div className="ag-page-heading v6-workspace-hero"><div className="ag-overline"><span className="iie-status-dot online"/> {claim?t.screen:t.intelligence}</div><h1>{claim?t.claim:t.farm}</h1><p>{claim?t.claimIntro:t.farmIntro}</p></div>
    <div className="v6-control-grid"><form className="ag-panel ag-form" onSubmit={run}>
      <div className="ag-form-title"><MapPin size={23}/><div><h2>{t.location}</h2><p>{t.reference}</p></div></div>
      <label className="ag-field"><span>{t.district}</span><select value={district} onChange={e=>{reset();setDistrict(e.target.value);}} disabled={loading}>{Object.entries(groups).map(([state,names])=><optgroup key={state} label={state}>{names.map(name=><option key={name} value={name}>{name}, {state}</option>)}</optgroup>)}</select></label>
      {claim&&<fieldset className="ag-event-field"><legend>{t.event}</legend><div className="ag-events">{PERILS.map(event=>{const Icon=PERIL_ICONS[event];return <label key={event} className={'ag-event '+(event===peril?'selected':'')}><input type="radio" name="peril" value={event} checked={event===peril} disabled={loading} onChange={()=>{reset();setPeril(event);}}/><Icon size={24}/><strong>{t[event]}</strong></label>})}</div></fieldset>}
      <div className="ag-form-action"><span><ShieldCheck size={15}/> {t.privacy}</span><button className="ag-button" type="submit" disabled={loading}>{loading?<RefreshCw className="ag-spin" size={18}/>:snapshot?<RefreshCw size={18}/>:<ArrowRight size={18}/>} {loading?t.checking:snapshot?t.refresh:claim?t.runClaim:t.runFarm}</button></div>
    </form><FieldLocation key={district} district={district}/></div>
    {loading&&<div className="v6-scanning" role="status"><div className="v6-scan-art"><div className="v6-scan-orbit"/><Satellite size={35}/></div><div><span className="ag-overline"><span className="v6-live-dot"/> Live source request</span><h2>{t.scanning}</h2><p>{t.scanInfo}</p><span className="v6-elapsed">{elapsed}s elapsed · waiting for evidence</span></div></div>}
    {error&&<div className="ag-error" role="alert"><AlertTriangle size={22}/><div><strong>{t.failure}</strong><p>{error} {t.noDecision}</p></div></div>}
    <div ref={output} className="ag-output">
      {snapshot&&<>
        <div className="ag-snapshot-head"><div><h2>{snapshot.district}, {snapshot.state}</h2><p><MapPin size={13}/> {snapshot.coordinates.lat.toFixed(2)}° N, {snapshot.coordinates.lon.toFixed(2)}° E · Checked {formatTime(snapshot.fetchedAt)} IST</p></div><span className={'ag-status '+(available===4?'good':'warn')}><i/>{available} of 4 readings available</span></div>
        {result&&<Assessment result={result} lang={lang}/>}
        <div className="ag-signals">{SIGNALS.map((signal,i)=>{const agent=result?.agent_quorum.agents[VOTE_KEYS[i]];return <SignalCard key={signal.key} signal={signal} lang={lang} reading={snapshot.readings[signal.key]} vote={agent?{yes:agent.decision.startsWith('YES'),rule:agent.deliberation[1]?.replace('Prototype rule: ','')??''}:undefined}/>})}</div>
        <div className="ag-two-col"><DailyChart snapshot={snapshot}/><Evidence snapshot={snapshot}/></div>
        {!claim&&<DistrictCompare key={snapshot.district+'-'+snapshot.fetchedAt} snapshot={snapshot}/>}
        {!claim&&<div className="ag-end"><div><h2>Want to check a claim?</h2><p>Apply the prototype rules to a new live snapshot.</p></div><Link className="ag-button" href={'/demo?district='+encodeURIComponent(snapshot.district)}>Check a claim <ArrowRight size={16}/></Link></div>}
        {claim&&<div className="ag-end"><div><h2>Verify the receipt yourself.</h2><p>Check whether the saved evidence has been changed.</p></div><Link className="ag-button secondary" href="/flow">Verify receipt <ArrowRight size={16}/></Link></div>}
      </>}
      {!snapshot&&!loading&&!error&&<div className="ag-start-info"><div><CloudRain size={22}/><strong>Recent weather</strong><p>Seven completed days, never future data.</p></div><div><Sprout size={22}/><strong>Satellite checks</strong><p>Vegetation readings filtered for quality.</p></div><div><ShieldCheck size={22}/><strong>Transparent result</strong><p>Missing data stays missing. No fabricated votes.</p></div></div>}
    </div>
    {claim&&<>{historyError&&<p role="alert">{historyError}</p>}<AssessmentHistory revision={revision}/></>}
    <p className="ag-disclaimer"><Info size={16}/> {t.disclaimer} <Link href="/sources">How the data works</Link></p>
  </div>;
}
