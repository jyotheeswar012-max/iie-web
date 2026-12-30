'use client';
import { useState,useEffect,useCallback } from 'react';
import { Download,History,Trash2 } from 'lucide-react';
import { historyRecords,removeHistory,downloadReceipt,type HistoryRecord } from '@/lib/receiptHistory';
export function AssessmentHistory({revision}:{revision:number}){
  const [rows,setRows]=useState<HistoryRecord[]>([]),[error,setError]=useState(''),[confirm,setConfirm]=useState<string|null>(null);
  const load=useCallback(()=>historyRecords().then(setRows).catch(()=>setError('Local storage is unavailable. You can still download individual receipts.')),[]);
  useEffect(()=>{void load();},[revision,load]);
  return <section className="ag-panel ag-history"><div className="ag-section-title"><div><h2>Assessment history</h2><p>Saved in this browser only · no names, identity or banking information.</p></div><History size={23}/></div>
    {error&&<p role="alert">{error}</p>}{!rows.length&&!error&&<p className="ag-footnote">Your completed claim checks will appear here.</p>}
    {rows.map(row=><div className="ag-history-row" key={row.id}><div><strong>{row.district} · {row.event}</strong><small>{new Date(row.createdAt).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'})} IST · {row.matched}/4 rules matched · {row.available}/4 readings</small></div><div className="ag-history-actions"><button className="ag-button secondary" type="button" onClick={()=>downloadReceipt(row.receipt)}><Download size={15}/> Receipt</button><button className="ag-button secondary" type="button" aria-label={'Remove assessment for '+row.district} onClick={()=>setConfirm(confirm===row.id?null:row.id)}><Trash2 size={15}/></button>{confirm===row.id&&<button className="ag-button secondary" type="button" onClick={()=>{removeHistory(row.id).then(()=>{setConfirm(null);return load();}).catch(()=>setError('Unable to remove this record.'));}}>Confirm removal</button>}</div></div>)}
  </section>;
}
