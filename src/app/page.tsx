import Link from 'next/link';
import { ArrowDown, ArrowRight, ArrowUpRight, MapPin, ShieldCheck, CloudRain, ScanLine, Fingerprint, Layers3, Satellite, Sprout } from 'lucide-react';
import { FieldPulse } from '@/components/FieldPulse';
import { LIVE_DISTRICTS } from '@/lib/liveOracles';

export default function HomePage(){return <div className="ag-v6-home">
  <section className="v6-hero">
    <div className="v6-hero-image" role="img" aria-label="Cinematic illustration of green and golden agricultural fields at sunrise"/>
    <div className="v6-hero-inner">
      <div className="v6-hero-copy">
        <div className="v6-eyebrow"><span className="v6-live-dot"/> Climate intelligence for agriculture</div>
        <h1>Every field<br/>tells a <em>story.</em></h1>
        <p>Read it from the sky. Explore real weather, satellite observations and transparent crop claim screening in one place.</p>
        <div className="v6-actions"><Link className="v6-primary" href="/dashboard">Explore farm conditions <ArrowUpRight size={19}/></Link><Link className="v6-secondary" href="/demo">Check a claim <ArrowRight size={17}/></Link></div>
        <div className="v6-hero-disclaimer"><ShieldCheck size={15}/> Research prototype · No real policy or payments</div>
      </div>
      <FieldPulse/>
    </div>
    <div className="v6-hero-bottom"><a href="#field-intelligence"><span><ArrowDown size={17}/></span> Discover the technology</a><span>Weather models&nbsp; / &nbsp;Earth observation&nbsp; / &nbsp;Evidence</span></div>
  </section>
  <section className="v6-provider-strip" aria-label="Data providers">
    <span>Powered by real source data</span><strong><CloudRain size={20}/> Open-Meteo</strong><strong><Satellite size={20}/> NASA POWER</strong><strong><Layers3 size={21}/> Copernicus Sentinel-2</strong><strong><ScanLine size={20}/> NASA MODIS</strong>
  </section>
  <section className="v6-editorial" id="field-intelligence">
    <div className="v6-editorial-head"><div><span className="v6-section-label"><Satellite size={16}/> Field intelligence</span><h2>See what the<br/>eye <em>can&apos;t.</em></h2></div><p>Four environmental signals, with the source and date behind every reading. Track recent conditions, compare districts, and examine the evidence.</p></div>
    <div className="v6-feature-layout">
      <Link href="/dashboard" className="v6-feature v6-feature-map">
        <div className="v6-feature-img satellite-img"/><div className="v6-map-reticle" aria-hidden="true"><span/><span/><span/><span/><i/></div>
        <div className="v6-feature-top"><span><MapPin size={15}/> Explore {Object.keys(LIVE_DISTRICTS).length} districts</span><span className="v6-feature-arrow"><ArrowUpRight size={22}/></span></div>
        <div className="v6-feature-content"><small>Illustrative aerial view</small><h3>Know the land.</h3><p>Explore live conditions and satellite vegetation data.</p></div>
      </Link>
      <div className="v6-feature-side">
        <Link href="/demo" className="v6-feature v6-feature-claim"><div className="v6-feature-top"><span className="v6-feature-icon"><ScanLine size={26}/></span><span className="v6-feature-arrow"><ArrowUpRight size={22}/></span></div><div className="v6-feature-content"><h3>Check a claim.</h3><p>See which environmental rules match the real data.</p></div><div className="v6-rule-art" aria-hidden="true"><i/><i/><i/><i/></div></Link>
        <Link href="/flow" className="v6-feature v6-feature-receipt"><div className="v6-feature-top"><span className="v6-feature-icon"><Fingerprint size={26}/></span><span className="v6-feature-arrow"><ArrowUpRight size={22}/></span></div><div className="v6-feature-content"><h3>Trust the evidence.</h3><p>Verify the integrity of a downloaded assessment receipt.</p></div></Link>
      </div>
    </div>
  </section>
  <section className="v6-story">
    <div className="v6-story-photo" role="img" aria-label="Illustrative portrait of an Indian woman farmer holding seedlings in a field"/>
    <div className="v6-story-copy"><span className="v6-section-label"><Sprout size={17}/> Built around the farmer</span><h2>Less guesswork.<br/>More <em>clarity.</em></h2><p>Understand the conditions that matter before assessing a weather-related crop claim. AgroShield shows the evidence instead of hiding it behind a score.</p><div className="v6-story-points"><span><ShieldCheck size={19}/> Source-linked readings</span><span><ScanLine size={19}/> Transparent screening rules</span><span><Fingerprint size={19}/> Downloadable evidence</span></div><Link className="v6-text-link" href="/sources">See how AgroShield works <ArrowUpRight size={18}/></Link></div>
  </section>
  <section className="v6-final"><span className="v6-final-icon"><Sprout size={32}/></span><div><h2>Start with a field.</h2><p>Pick a district and see what the data reveals.</p></div><Link className="v6-primary" href="/dashboard">Open field intelligence <ArrowUpRight size={19}/></Link></section>
</div>;}
