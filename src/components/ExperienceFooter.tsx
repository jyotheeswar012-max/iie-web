import Link from 'next/link';

export function ExperienceFooter() {
  return <footer className="iie-footer"><div className="iie-footer-inner simple-footer">
    <div><strong>AgroShield</strong><p>A student project exploring faster crop insurance. All claims and payments are simulated.</p></div>
    <div className="iie-footer-links"><Link href="/team">About the team</Link><Link href="/judge">Project walkthrough</Link></div>
  </div></footer>;
}
