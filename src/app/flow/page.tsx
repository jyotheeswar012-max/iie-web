'use client';
import { useState } from 'react';
import Link from 'next/link';
import { FileCheck2, UploadCloud, CheckCircle2, AlertTriangle, ArrowRight, Fingerprint, ShieldCheck } from 'lucide-react';

export default function ReceiptPage(){
  const [status,setStatus]=useState<'idle'|'checking'|'valid'|'invalid'>('idle');
  const [message,setMessage]=useState('');
  const [name,setName]=useState('');
  const [dragging,setDragging]=useState(false);
  const [digest,setDigest]=useState('');
  async function verify(file:File|undefined){
    if(!file||status==='checking')return;setName(file.name);setStatus('checking');setMessage('');setDigest('');
    try{
      if(file.size>1000000)throw new Error('Please select an AgroShield receipt under 1 MB.');
      const doc=JSON.parse(await file.text());
      if(doc?.payload?.schema!=='agroshield.assessment.v1'||typeof doc.sha256!=='string'||!/^[0-9a-f]{64}$/.test(doc.sha256))throw new Error('This is not a valid AgroShield receipt format.');
      const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(doc.payload)));
      const digest=Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('');
      setDigest(digest);setStatus(digest===doc.sha256?'valid':'invalid');setMessage(digest===doc.sha256?'The stored SHA-256 matches the evidence in this file.':'The hash does not match. The evidence or checksum has been changed.');
    }catch(e){setStatus('invalid');setMessage(e instanceof Error?e.message:'Could not read this file.');}
  }
  return <div className="ag-page"><div className="ag-page-heading v6-workspace-hero"><div className="ag-overline"><FileCheck2 size={18}/> Evidence integrity</div><h1>Verify a receipt.</h1><p>Check the SHA-256 checksum of a receipt downloaded from a claim check. Your file stays on this device.</p></div>
    <div className="v6-verify-grid"><section className="ag-panel ag-verify" onDragOver={e=>{e.preventDefault();setDragging(true);}} onDragLeave={()=>setDragging(false)} onDrop={e=>{e.preventDefault();setDragging(false);void verify(e.dataTransfer.files[0]);}}><label className={'ag-upload '+(dragging?'v6-drag-active':'')}><UploadCloud size={38}/><strong>Drop or choose an AgroShield receipt</strong><small>JSON file · up to 1 MB</small><input type="file" accept=".json,application/json" onChange={e=>{void verify(e.target.files?.[0]);e.target.value='';}} disabled={status==='checking'}/></label>
      {status!=='idle'&&<div className={'ag-error '+(status==='valid'?'valid':'')} role="status">{status==='valid'?<CheckCircle2 size={24}/>:<AlertTriangle size={24}/>}<div><strong>{status==='checking'?'Checking…':status==='valid'?'Checksum matches':'Unable to verify'}</strong><p>{name} · {message}</p></div></div>}
      {digest&&<div className="v6-verify-code">Computed SHA-256: {digest}</div>}
      <p className="ag-footnote">A matching checksum detects changes relative to a stored hash. It is not a digital signature, proof of authenticity, a blockchain transaction or insurance approval.</p></section><aside className="v6-verify-art"><Fingerprint size={52}/><h2>Every receipt has a digital fingerprint.</h2><p>AgroShield recomputes the SHA-256 checksum locally and compares it to the saved value. The file never leaves this device.</p><p><ShieldCheck size={18} style={{display:"inline",verticalAlign:"middle",marginRight:6}}/> Evidence integrity, not proof of authenticity.</p></aside></div>
      <div className="ag-end"><div><h2>Need a receipt?</h2><p>Run a claim check and download the resulting evidence.</p></div><Link className="ag-button" href="/demo">Check a claim <ArrowRight size={17}/></Link></div>
    </div>;
}
