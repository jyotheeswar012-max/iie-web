'use client';
import { useState } from 'react';
import { ArrowUpRight, MapPin, Satellite, Map } from 'lucide-react';
import { LIVE_DISTRICTS } from '@/lib/liveOracles';
export function FieldLocation({district}:{district:string}){
  const [map,setMap]=useState(false);
  const {lat,lon,state}=LIVE_DISTRICTS[district];
  const bbox=[lon-.13,lat-.1,lon+.13,lat+.1].join(',');
  const embed='https://www.openstreetmap.org/export/embed.html?bbox='+encodeURIComponent(bbox)+'&layer=mapnik&marker='+encodeURIComponent(lat+','+lon);
  return <aside className="field-location"><div className="field-location-top"><div><span><MapPin size={15}/> District reference point</span><strong>{district}, {state}</strong></div><button type="button" className="map-toggle" aria-pressed={map} onClick={()=>setMap(v=>!v)}>{map?<Satellite size={16}/>:<Map size={16}/>} {map?'Illustration':'Open map'}</button></div>
    {map?<iframe className="location-iframe" title={'Interactive map of '+district} src={embed} loading="lazy" referrerPolicy="no-referrer"/>:<div className="field-location-visual"><div className="v6-map-reticle" aria-hidden="true"><span/><span/><span/><span/><i/></div><div className="field-coordinates"><MapPin size={16}/>{lat.toFixed(2)}° N &nbsp; {lon.toFixed(2)}° E</div><small>Illustrative aerial view, not district imagery</small></div>}
    <div className="field-location-bottom"><span>Reference coordinates · district scale</span><a href={'https://www.openstreetmap.org/?mlat='+lat+'&mlon='+lon+'#map=12/'+lat+'/'+lon} target="_blank" rel="noreferrer">OpenStreetMap <ArrowUpRight size={14}/></a></div>
  </aside>;
}
