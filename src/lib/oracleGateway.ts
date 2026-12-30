/** Bounded per-instance protection. A shared rate limiter can be added at the hosting edge. */
import { fetchLiveSnapshot, type Snapshot } from './liveOracles';
import { createHash } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';

export class SnapshotCache {
  private entries = new Map<string,{snapshot:Snapshot;expires:number}>();
  private pending = new Map<string,Promise<Snapshot>>();
  constructor(private loader: (d:string)=>Promise<Snapshot> = fetchLiveSnapshot,
              private now=()=>Date.now(), private maxConcurrent=5){}
  async get(district:string):Promise<Snapshot>{
    const current=this.entries.get(district);
    if(current&&current.expires>this.now())return current.snapshot;
    const active=this.pending.get(district);
    if(active)return active;
    if(this.pending.size>=this.maxConcurrent)throw new GatewayBusy();
    const promise=Promise.resolve().then(()=>this.loader(district)).then(snapshot=>{
      const complete=Object.values(snapshot.readings).every(r=>r.source==='live');
      // Cache the original retrieval timestamp; never turn stale readings into fresh observations.
      this.entries.set(district,{snapshot,expires:this.now()+(complete?300_000:45_000)});
      return snapshot;
    }).finally(()=>this.pending.delete(district));
    this.pending.set(district,promise);
    return promise;
  }
}
export class GatewayBusy extends Error{}
export const oracleCache=new SnapshotCache();

export class WindowLimiter {
  private clients=new Map<string,{count:number;expires:number}>();
  constructor(private limit:number,private windowMs:number,private maxKeys=2048,private now=()=>Date.now()){}
  take(key:string){
    const now=this.now();
    for(const [k,v] of this.clients)if(v.expires<=now)this.clients.delete(k);
    let entry=this.clients.get(key);
    if(!entry){
      if(this.clients.size>=this.maxKeys)return false;
      entry={count:0,expires:now+this.windowMs};this.clients.set(key,entry);
    }
    if(entry.count>=this.limit)return false;
    entry.count++;return true;
  }
}
const globalLimit=new WindowLimiter(90,60_000,1), perClient=new WindowLimiter(20,60_000);
export function protectOracle(req:NextRequest){
  // When Vercel supplies a trusted proxy header, use a short-lived digest, not raw IP.
  const raw=process.env.VERCEL==='1'?req.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim():null;
  const key=raw&&raw.length<100?createHash('sha256').update(raw).digest('hex'):'anonymous';
  if(!globalLimit.take('all')||!perClient.take(key))return NextResponse.json({error:'Too many live checks. Please wait a minute and try again.'},{status:429,headers:{'Retry-After':'60','Cache-Control':'no-store'}});
  return null;
}
export function busyResponse(){return NextResponse.json({error:'The live sources are busy. Try again shortly.'},{status:503,headers:{'Retry-After':'10','Cache-Control':'no-store'}});}
