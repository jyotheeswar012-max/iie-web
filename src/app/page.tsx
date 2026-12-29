import Link from 'next/link';
import { ArrowRight, MapPin, ShieldCheck, CloudSun, ScanLine, FileCheck2, Sprout, CloudRain, ThermometerSun, Droplets, Satellite } from 'lucide-react';
const STEPS=[{Icon:MapPin,title:'Select your district',text:'Choose one of nine supported agricultural districts.'},{Icon:CloudSun,title:'Check real conditions',text:'Retrieve recent weather and quality-screened satellite readings.'},{Icon:ScanLine,title:'Screen a claim',text:'See exactly which rules matched and where data is missing.'},{Icon:FileCheck2,title:'Keep the evidence',text:'Download a receipt and verify its checksum.'}];
export default function HomePage(){return <div className="iie-home simple-home ag-home">
  <section className="iie-hero simple-hero"><div className="iie-hero-photo" role="img" aria-label="Illustration of an Indian farmer in a field"/><div className="iie-hero-copy">
    <div className="ag-overline"><span className="iie-status-dot online"/> Live environmental data</div><h1>Protect the farm.<br/><em>Trust the data.</em></h1><p>AgroShield explores a faster, more transparent way to assess weather-related crop claims using real data, not guesswork.</p>
    <div className="iie-hero-actions"><Link href="/dashboard" className="iie-btn primary"><MapPin size={19}/> Check farm conditions <ArrowRight size={17}/></Link><Link href="/demo" className="iie-btn secondary">Check a claim</Link></div>
    <p className="iie-hero-note"><ShieldCheck size={17}/> Research prototype. No real insurance or payments.</p>
  </div><div className="ag-hero-overlay"><div className="ag-overline"><Satellite size={17}/> Evidence we check</div><div className="ag-hero-signals"><span><CloudRain size={19}/> Rainfall</span><span><ThermometerSun size={19}/> Temperature</span><span><Droplets size={19}/> Soil moisture</span><span><Sprout size={19}/> Crop greenness</span></div><Link href="/sources" className="ag-link">Explore data sources <ArrowRight size={14}/></Link></div></section>
  <section className="iie-section simple-how" id="how-it-works"><div className="iie-section-head"><div><h2>From field to evidence.</h2><p>Four steps. No personal details required.</p></div></div>
    <div className="ag-home-steps">{STEPS.map(({Icon,title,text},i)=><article key={title} className="simple-step"><div className="simple-step-top"><span className="iie-feature-icon"><Icon size={24}/></span><span className="ag-step-index">0{i+1}</span></div><h3>{title}</h3><p>{text}</p></article>)}</div>
  </section>
  <section className="ag-end"><div><h2>Real data. Clear decisions.</h2><p>Every reading includes a source and date. If evidence is missing, the assessment stays on hold.</p></div><Link href="/demo" className="ag-button">Run a claim check <ArrowRight size={18}/></Link></section>
</div>;}
