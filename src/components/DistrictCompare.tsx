'use client';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeftRight, RefreshCw, MapPin } from 'lucide-react';
import { LIVE_DISTRICTS, type Snapshot } from '@/lib/liveOracles';
const rows=[['rainfall_mm','Rainfall','mm / 7 days'],['temp_c','Max temperature','°C / 7 days'],['soil_moisture','Soil moisture','% vol'],['ndvi','Crop greenness','NDVI']] as const;
export function DistrictCompare({snapshot}:{snapshot:Snapshot}){
  const allowed=Object.keys(LIVE_DISTRICTS).filter(d=>d!==snapshot.district);
  const [district,setDistrict]=useState(allowed[0]);
  const [other,setOther]=useState<Snapshot|null>(null);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const controller=useRef<AbortController|null>(null);
  useEffect(()=>()=>controller.current?.abort(),[]);
  async function compare(){
    controller.current?.abort();
    const c=new AbortController();controller.current=c;setBusy(true);setError('');setOther(null);
    const timeout=setTimeout(()=>c.abort(),35000);
    try{const r=await fetch('/api/oracle/live?district='+encodeURIComponent(district),{signal:c.signal,cache:'no-store'});if(!r.ok)throw Error('Unavailable');const d=await r.json();if(controller.current===c)setOther(d);}
    catch{if(controller.current===c)setError('Could not retrieve the comparison. Try again.');}
    finally{clearTimeout(timeout);if(controller.current===c)setBusy(false);}
  }
  return <section className="ag-panel compare-panel"><div className="ag-section-title"><div><h2>Explore the difference</h2><p>Compare another district using a separate live request.</p></div><ArrowLeftRight size={23}/></div>
    <div className="compare-controls"><label className="ag-field"><span>Compare with</span><select value={district} onChange={e=>{setDistrict(e.target.value);setOther(null);setError('');}} disabled={busy}>{allowed.map(d=><option key={d}>{d}</option>)}</select></label><button className="ag-button" type="button" onClick={compare} disabled={busy}>{busy?<RefreshCw className="ag-spin" size={17}/>:<ArrowLeftRight size={17}/>} {busy?'Retrieving…':'Compare districts'}</button></div>
    {error&&<p role="alert" className="compare-error">{error}</p>}
    {other&&<div className="compare-table" aria-live="polite"><div className="compare-table-head"><div>Signal</div><div><MapPin size={13}/>{snapshot.district}</div><div><MapPin size={13}/>{other.district}</div></div>{rows.map(([key,label,unit])=><div className="compare-table-row" key={key}><div><strong>{label}</strong><small>{unit}</small></div>{[snapshot,other].map(item=>{const r=item.readings[key];return <div key={item.district}><strong>{r.source==='live'&&r.value!==null?r.value.toLocaleString('en-IN',{maximumFractionDigits:3}):'—'}</strong><small>{r.observedAt?.slice(0,10)??'Unavailable'}</small></div>;})}</div>)}</div>}
    <p className="ag-footnote">Different measurement dates and resolutions may apply. This comparison is not a ranking of crop loss or insurance eligibility.</p>
  </section>;
}
