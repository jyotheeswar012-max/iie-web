import Link from 'next/link';
import { ArrowRight, CloudRain, Satellite, Droplets, ThermometerSun, ShieldCheck, ExternalLink, Info } from 'lucide-react';
const sources=[
  {Icon:CloudRain,name:'Rainfall',provider:'Open-Meteo and NASA POWER',detail:'Seven completed days of estimated precipitation; a separate NASA reanalysis comparison when recent data are available.',url:'https://power.larc.nasa.gov/',link:'NASA POWER'},
  {Icon:ThermometerSun,name:'Temperature',provider:'Open-Meteo',detail:'Highest modelled air temperature from seven completed local days. Not a field sensor.',url:'https://open-meteo.com/en/docs',link:'Open-Meteo documentation'},
  {Icon:Droplets,name:'Soil moisture',provider:'Open-Meteo',detail:'Mean modelled soil water content for the previous complete day, at a depth of 3–9 cm.',url:'https://open-meteo.com/en/docs',link:'Open-Meteo documentation'},
  {Icon:Satellite,name:'Vegetation (NDVI)',provider:'Copernicus Sentinel-2 / NASA MODIS',detail:'Recent cloud-screened Sentinel-2 surface reflectance, or quality-filtered MODIS composites. Coverage and cloud conditions can delay results. NDVI is not crop-loss proof.',url:'https://planetarycomputer.microsoft.com/dataset/sentinel-2-l2a',link:'Sentinel-2 data'},
];
export const metadata={title:'Data & methodology | AgroShield'};
export default function Page(){return <div className="ag-page">
  <div className="ag-page-heading v6-workspace-hero"><div className="ag-overline"><ShieldCheck size={17}/> Transparent by design</div><h1>Where the data comes from.</h1><p>Every accepted reading has a provider, source link, measurement date and quality checks. No invented weather or satellite values.</p></div>
  <div className="ag-signals ag-source-cards">{sources.map(({Icon,name,provider,detail,url,link})=><article key={name} className="ag-signal"><span className="ag-signal-icon"><Icon size={24}/></span><h3>{name}</h3><strong>{provider}</strong><p>{detail}</p><a href={url} target="_blank" rel="noreferrer" className="ag-link">{link} <ExternalLink size={13}/></a></article>)}</div>
  <div className="ag-two-col">
    <section className="ag-panel"><h2>How a claim check works</h2><ol className="ag-method"><li><strong>Collect</strong><p>Fetch current source data for a district reference point.</p></li><li><strong>Validate</strong><p>Reject missing, stale or uncalibrated values and cloud-affected satellite pixels.</p></li><li><strong>Screen</strong><p>Four equally weighted rules: at least three matches, all four valid readings and a primary trigger. Cyclone events require independent official evidence and stay in review.</p></li><li><strong>Record</strong><p>Download a SHA-256 evidence receipt, optionally issuer-signed, with exact readings, rules, result and retrieval time. History stays in your browser.</p></li></ol><Link className="ag-link" href="/demo">Try a claim check <ArrowRight size={15}/></Link></section>
    <section className="ag-panel"><h2>What is not connected yet</h2><div className="ag-evidence-list">
      <div className="ag-evidence-row"><div><strong>Official IMD rainfall and warnings</strong><p>The official API returned an authorization error during testing. Access must be obtained from IMD.</p></div><span className="ag-status warn">Access required</span></div>
      <div className="ag-evidence-row"><div><strong>NASA GPM / SMAP</strong><p>Independent precipitation and soil-moisture satellite products are planned. No verified point values are used from them.</p></div><span className="ag-status warn">Not integrated</span></div>
      <div className="ag-evidence-row"><div><strong>Land ownership and farmer identity</strong><p>Requires authorized consent-based verification and land-record access.</p></div><span className="ag-status warn">Not integrated</span></div>
      <div className="ag-evidence-row"><div><strong>Real insurance and bank settlement</strong><p>Requires an insurer, policy terms, banking integration, security review and applicable approvals.</p></div><span className="ag-status warn">Not integrated</span></div>
    </div></section>
  </div>
  <section className="ag-panel ag-method-note"><Info size={22}/><div><h2>Four signals, not four independent institutions.</h2><p>Several weather variables come from the same model provider. Satellite greenness may reflect cropping season, land type or irrigation. The sample thresholds are research assumptions, not calibrated actuarial risk probabilities or actual insurance terms.</p></div></section>
  <div className="ag-end"><div><h2>Explore the evidence.</h2><p>Check a district and see data availability for yourself.</p></div><Link className="ag-button" href="/dashboard">Farm conditions <ArrowRight size={17}/></Link></div>
</div>;}
