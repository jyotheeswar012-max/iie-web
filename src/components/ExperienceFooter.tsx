import Link from 'next/link';
import { Sprout, ArrowUpRight } from 'lucide-react';

export function ExperienceFooter() {
  return <footer className="iie-footer"><div className="iie-footer-inner">
    <div><Link href="/" className="iie-brand"><span className="iie-mark"><Sprout size={20}/></span><span><strong>AgroShield.</strong><small>Invisible Insurance Engine</small></span></Link><p>Academic fintech prototype. Claims, banking integrations and impact figures are illustrative simulations, not real insurance services.</p></div>
    <div className="iie-footer-links"><Link href="/architecture">Architecture <ArrowUpRight size={13}/></Link><Link href="/readiness">Production readiness <ArrowUpRight size={13}/></Link><Link href="/team">Team <ArrowUpRight size={13}/></Link><Link href="/judge">Judge mode <ArrowUpRight size={13}/></Link></div>
    <small>Built for the SBI Global Fintech Fest concept.</small>
  </div></footer>;
}
