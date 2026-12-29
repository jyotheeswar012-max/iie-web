'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, CloudRain, Droplets, MapPin, RefreshCw, Satellite, Sprout, ThermometerSun } from 'lucide-react';
import { LIVE_DISTRICTS, type Snapshot } from '@/lib/liveOracles';

const SIGNALS = [
  { key:'rainfall_mm', label:'Rainfall', suffix:'mm / 7d', Icon:CloudRain },
  { key:'temp_c', label:'Temperature', suffix:'°C max', Icon:ThermometerSun },
  { key:'soil_moisture', label:'Soil moisture', suffix:'% vol', Icon:Droplets },
  { key:'ndvi', label:'Crop greenness', suffix:'NDVI', Icon:Sprout },
] as const;

export function FieldPulse(){
  const [district,setDistrict]=useState('Warangal');
  const [version,setVersion]=useState(0);
  const [snapshot,setSnapshot]=useState<Snapshot|null>(null);
  const [pending,setPending]=useState(true);
  const [error,setError]=useState(false);
  useEffect(()=>{
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),35000);
    let active=true;
    setPending(true);setError(false);setSnapshot(null);
    fetch('/api/oracle/live?district='+encodeURIComponent(district),{signal:controller.signal,cache:'no-store'}).then(async r=>{if(!r.ok)throw new Error('Unavailable');return r.json();}).then(s=>{if(active)setSnapshot(s);}).catch(()=>{if(active)setError(true);}).finally(()=>{if(active)setPending(false);clearTimeout(timeout);});
    return()=>{active=false;controller.abort();clearTimeout(timeout);};
  },[district,version]);
  const count=snapshot?Object.values(snapshot.readings).filter(r=>r.source==='live').length:0;
  return <aside className="field-pulse" aria-label="Live district preview">
    <div className="pulse-top"><span className="pulse-icon"><Satellite size={22}/></span><div><strong>Field pulse</strong><small>Live district preview</small></div><span className={'pulse-indicator '+(pending?'working':count===4?'ready':'limited')}><i/>{pending?'Scanning':error?'Offline':count+'/4 available'}</span></div>
    <div className={'pulse-visual '+(pending?'scanning':'')} aria-hidden="true"><div className="pulse-crosshair"><i/><i/><i/><i/><span><MapPin size={19}/></span></div><div className="pulse-scanline"/><span className="pulse-coord">{LIVE_DISTRICTS[district].lat.toFixed(2)}° N &nbsp; {LIVE_DISTRICTS[district].lon.toFixed(2)}° E</span><span className="pulse-caption">Illustrative aerial image</span></div>
    <label className="pulse-select"><MapPin size={17}/><select aria-label="Preview district" value={district} onChange={e=>setDistrict(e.target.value)}>{Object.entries(LIVE_DISTRICTS).map(([name,d])=><option key={name} value={name}>{name}, {d.state}</option>)}</select><button type="button" aria-label="Refresh preview readings" title="Refresh readings" onClick={()=>setVersion(x=>x+1)} disabled={pending}><RefreshCw size={17} className={pending?'ag-spin':''}/></button></label>
    <div className="pulse-grid" aria-live="polite">{SIGNALS.map(({key,label,suffix,Icon})=>{const r=snapshot?.readings[key];return <div className="pulse-metric" key={key}><span><Icon size={15}/>{label}</span><strong className={pending?'pulse-placeholder':''}>{pending?'···':r?.source==='live'&&r.value!==null?r.value.toLocaleString('en-IN',{maximumFractionDigits:3}):'—'}<small>{suffix}</small></strong></div>})}</div>
    <div className="pulse-bottom"><small>{pending?'Contacting weather and satellite providers…':error?'Sources unavailable. Refresh to retry.':snapshot?'Retrieved '+new Date(snapshot.fetchedAt).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Kolkata'})+' IST · No synthetic values':'No data'}</small><Link href={'/dashboard?district='+encodeURIComponent(district)} className="pulse-link" aria-label={'Open full analysis for '+district}><ArrowUpRight size={21}/></Link></div>
  </aside>;
}
