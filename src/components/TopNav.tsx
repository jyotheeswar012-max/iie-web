'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Search, Menu, X, Sprout, ChevronDown, LayoutDashboard, Play, Home } from 'lucide-react';

export const PAGE_GROUPS = [
  { label: 'Experience', pages: [
    { href: '/demo', label: 'Claim simulator', detail: 'Run a five-stage claim journey' },
    { href: '/judge', label: 'Judge mode', detail: 'Guided presentation and scorecard' },
    { href: '/enroll', label: 'Farmer enrollment', detail: 'Explore policy onboarding' },
    { href: '/yono', label: 'YONO experience', detail: 'Mobile banking prototype' },
    { href: '/story', label: 'Farmer stories', detail: 'The human impact of crop insurance' },
    { href: '/flow', label: 'Claim flow', detail: 'Follow the transaction lifecycle' },
  ]},
  { label: 'Intelligence', pages: [
    { href: '/dashboard', label: 'Operations dashboard', detail: 'Risk, claims and what-if analysis' },
    { href: '/agents', label: 'Agent quorum', detail: 'Four independent specialist agents' },
    { href: '/agentic', label: 'Agentic AI', detail: 'Proactive scenario simulation' },
    { href: '/risk', label: 'Oracle & risk', detail: 'Weather and crop health signals' },
    { href: '/ml', label: 'ML model', detail: 'Risk predictions and explainability' },
    { href: '/multimodal', label: 'Multimodal AI', detail: 'Combine evidence sources' },
    { href: '/fraud-guard', label: 'Fraud guard', detail: 'Investigate questionable claims' },
  ]},
  { label: 'Infrastructure', pages: [
    { href: '/payouts', label: 'Payouts', detail: 'Simulated settlements and receipts' },
    { href: '/blockchain', label: 'Audit ledger', detail: 'Tamper-evident audit receipts' },
    { href: '/architecture', label: 'Architecture', detail: 'System and integration design' },
    { href: '/sbi-apis', label: 'SBI API center', detail: 'Prototype banking integrations' },
    { href: '/india-stack', label: 'India Stack', detail: 'Identity and compliance' },
    { href: '/regulatory', label: 'Regulatory', detail: 'Regulatory considerations' },
    { href: '/readiness', label: 'Production readiness', detail: 'Implementation checklist' },
    { href: '/scalability', label: 'Scalability', detail: 'Scaling the insurance engine' },
  ]},
  { label: 'Project & impact', pages: [
    { href: '/impact', label: 'Impact metrics', detail: 'Projected outcomes and comparisons' },
    { href: '/business', label: 'Business model', detail: 'Economics of the prototype' },
    { href: '/sbi-pl', label: 'SBI P&L', detail: 'Scenario-based financial model' },
    { href: '/sustainability', label: 'Sustainability', detail: 'Agriculture and climate resilience' },
    { href: '/pitch', label: 'Pitch', detail: 'The problem, solution and opportunity' },
    { href: '/deck', label: 'Presentation deck', detail: 'Project presentation' },
    { href: '/team', label: 'Team', detail: 'Meet the people behind IIE' },
  ]},
];

const NAV = [
  {href:'/',label:'Home',icon:Home},
  {href:'/demo',label:'Try demo',icon:Play},
  {href:'/dashboard',label:'Farm risks',icon:LayoutDashboard},
];
const POPULAR = [
  {href:'/demo',label:'Try demo',detail:'See a sample claim'},
  {href:'/dashboard',label:'Farm risks',detail:'Check crop risk by district'},
  {href:'/story',label:'Farmer stories',detail:'Why this matters'},
  {href:'/judge',label:'Project walkthrough',detail:'Explore the complete project'},
];

export function TopNav({ version }: { version?: string }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [advanced, setAdvanced] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const filtered = PAGE_GROUPS.map(group => ({
    ...group, pages: group.pages.filter(page => (page.label + ' ' + page.detail + ' ' + page.href).toLowerCase().includes(query.toLowerCase().trim()))
  })).filter(group => group.pages.length);
  const close = () => { setOpen(false); setQuery(''); setAdvanced(false); };

  useEffect(() => { setOpen(false); setQuery(''); setAdvanced(false); }, [path]);
  useEffect(() => {
    if (open && advanced) searchRef.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) { setOpen(false); menuRef.current?.focus(); }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen(v => !v); }
    };
    const outside = (e: PointerEvent) => { if (navRef.current && !navRef.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('keydown', key);
    document.addEventListener('pointerdown', outside);
    return () => { document.removeEventListener('keydown', key); document.removeEventListener('pointerdown', outside); };
  }, [open, advanced]);

  return (
    <nav className="iie-nav" ref={navRef} aria-label="Main navigation">
      <a href="#main-content" className="iie-skip">Skip to content</a>
      <div className="iie-nav-inner">
        <Link href="/" className="iie-brand" aria-label="AgroShield IIE home">
          <span className="iie-mark"><Sprout size={22} strokeWidth={1.9}/></span>
          <span><strong>AgroShield<span className="iie-brand-accent">.</span></strong><small>Crop insurance prototype</small></span>
        </Link>
        <div className="iie-nav-links">
          {NAV.map(({href,label,icon:Icon}) => <Link href={href} key={href} aria-current={path===href?'page':undefined} className={path===href?'active':''}><Icon size={15}/>{label}</Link>)}
        </div>
        <div className="iie-nav-actions">
          {version && <span className="iie-version">{version}</span>}
          <button ref={menuRef} className="iie-explore-btn" onClick={() => {setOpen(v=>!v); setQuery(''); setAdvanced(false);}} aria-expanded={open} aria-controls="iie-page-directory"><Menu size={18} className="iie-mobile-menu"/><Search size={16} className="iie-desktop-search"/><span>More</span><ChevronDown size={14}/></button>
          
        </div>
      </div>
      {open && <div className={'iie-directory '+(advanced?'expanded-directory':'simple-directory')} id="iie-page-directory">
        <div className="iie-directory-top">
          {advanced ? <label className="iie-search"><Search size={19}/><input ref={searchRef} value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search technical pages…" aria-label="Search all pages"/></label> : <strong>Explore AgroShield</strong>}
          <button className="iie-close" aria-label="Close page directory" onClick={()=>{close(); menuRef.current?.focus();}}><X size={20}/></button>
        </div>
        {!advanced ? <div className="simple-menu-list">{POPULAR.map(page=><Link key={page.href} href={page.href} onClick={close}><span><strong>{page.label}</strong><small>{page.detail}</small></span><ArrowRight size={16}/></Link>)}</div> :
          <div className="iie-directory-groups">
            {filtered.length ? filtered.map(group => <section key={group.label}><h2>{group.label}</h2>{group.pages.map(page=><Link key={page.href} href={page.href} onClick={close} aria-current={path===page.href?'page':undefined}><span><strong>{page.label}</strong><small>{page.detail}</small></span><ArrowRight size={14}/></Link>)}</section>) : <p className="iie-empty">No pages match “{query}”. Try risk, claim or audit.</p>}
          </div>
        }
        <button type="button" className="simple-more-button" onClick={()=>{setAdvanced(v=>!v);setQuery('');}} aria-expanded={advanced}>{advanced?'Back to main links':'All technical pages'} <ChevronDown size={16}/></button>
      </div>}
    </nav>
  );
}
