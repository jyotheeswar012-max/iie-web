'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Sprout, Menu, X, ArrowUpRight } from 'lucide-react';
const NAV=[{href:'/',label:'Home'},{href:'/dashboard',label:'Field intelligence'},{href:'/demo',label:'Claim check'},{href:'/sources',label:'How it works'},{href:'/flow',label:'Verify receipt'}];
export function TopNav(){
  const path=usePathname(),[open,setOpen]=useState(false);
  useEffect(()=>setOpen(false),[path]);
  useEffect(()=>{const close=(event:KeyboardEvent)=>{if(event.key==='Escape')setOpen(false);};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close);},[]);
  return <nav className="iie-nav v6-nav" aria-label="Main navigation"><a href="#main-content" className="iie-skip">Skip to content</a><div className="iie-nav-inner">
    <Link href="/" className="iie-brand"><span className="iie-mark"><Sprout size={25} strokeWidth={2.2}/></span><span><strong>agroshield<span className="iie-brand-accent">.</span></strong></span></Link>
    <div className="iie-nav-links">{NAV.map(({href,label})=><Link href={href} key={href} className={path===href?'active':''} aria-current={path===href?'page':undefined}>{label}</Link>)}</div>
    <div className="iie-nav-actions"><Link className="iie-nav-cta ag-nav-cta" href="/demo">Start a check <ArrowUpRight size={16}/></Link><button className="ag-mobile-toggle iie-explore-btn" aria-label={open?'Close menu':'Open menu'} aria-expanded={open} aria-controls="ag-mobile-menu" onClick={()=>setOpen(x=>!x)}>{open?<X size={22}/>:<Menu size={22}/>}<span>Menu</span></button></div>
  </div>{open&&<div className="ag-mobile-menu" id="ag-mobile-menu">{NAV.map(({href,label})=><Link href={href} key={href} aria-current={path===href?'page':undefined} onClick={()=>setOpen(false)}>{label}<ArrowUpRight size={16}/></Link>)}</div>}</nav>;
}
