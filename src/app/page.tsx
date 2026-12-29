import Link from 'next/link';
import { ArrowRight, Play, ShieldCheck, CloudSun, Wallet, Sprout } from 'lucide-react';

const STEPS = [
  { icon: Sprout, title: 'Get insured', text: 'A farmer registers their crop and farm.' },
  { icon: CloudSun, title: 'Check for crop damage', text: 'The system checks weather and crop conditions.' },
  { icon: Wallet, title: 'Receive a payout', text: 'If the claim meets the rules, payment can be triggered automatically.' },
];

export default function HomePage() {
  return (
    <div className="iie-home simple-home">
      <section className="iie-hero simple-hero">
        <div className="iie-hero-photo" role="img" aria-label="Illustration of an Indian farmer in a wheat field"/>
        <div className="iie-hero-copy">
          <h1>Crop insurance,<br/><em>made simple.</em></h1>
          <p>AgroShield helps farmers get financial support when bad weather damages their crops, without a long claims process.</p>
          <div className="iie-hero-actions">
            <Link href="/demo" className="iie-btn primary"><Play size={18} fill="currentColor"/> Try a demo <ArrowRight size={18}/></Link>
            <a href="#how-it-works" className="iie-btn secondary">How it works</a>
          </div>
          <p className="iie-hero-note"><ShieldCheck size={16}/> Demo only. No real insurance or payments.</p>
        </div>
        <div className="iie-hero-receipt">
          <div className="iie-receipt-top">Example claim payout</div>
          <div className="iie-receipt-amount">₹48,221</div>
          <div className="iie-receipt-info">Sample drought claim · Rajasthan</div>
        </div>
      </section>

      <section className="iie-section simple-how" id="how-it-works">
        <div className="iie-section-head"><div><h2>How it works</h2><p>Three simple steps, without the paperwork.</p></div></div>
        <div className="simple-steps">
          {STEPS.map(({icon: Icon,title,text},i)=><article key={title} className="simple-step">
            <div className="simple-step-top"><span className="iie-feature-icon"><Icon size={25}/></span><span className="simple-step-number">{i+1}</span></div>
            <h3>{title}</h3><p>{text}</p>
          </article>)}
        </div>
      </section>

      <section className="iie-endcap simple-endcap">
        <div><h2>See a claim in action.</h2><p>Try a sample farmer’s claim and see the result in seconds.</p></div>
        <Link href="/demo" className="iie-btn primary">Start demo <ArrowRight size={18}/></Link>
      </section>
    </div>
  );
}
