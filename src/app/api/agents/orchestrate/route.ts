import {NextRequest,NextResponse} from 'next/server';
import {fetchLiveSnapshot,evaluateLiveQuorum,resolveDistrict,PERILS,type Peril} from '@/lib/liveOracles';
export const dynamic='force-dynamic';
export const maxDuration=30;
async function run(body:Record<string,unknown>){
  const {policy_id='IIE-PROTOTYPE',district='Barmer',event_type='drought',crop='wheat',acreage=4.5,farmer='Sample farmer'}=body;
  const key=resolveDistrict(district);
  if(!key||typeof event_type!=='string'||!PERILS.includes(event_type as Peril)||typeof acreage!=='number'||!Number.isFinite(acreage)||acreage<=0)return NextResponse.json({error:'Invalid district, event or acreage'},{status:400});
  const s=await fetchLiveSnapshot(key),d=evaluateLiveQuorum(s,event_type as Peril,acreage),q=d.agent_quorum;
  const agents=Object.entries(q.agents).map(([name,a])=>({agent:name.replace(/_/g,' '),role:'Live oracle rule evaluator',emoji:'🛰️',verdict:a.decision==='UNAVAILABLE'?'REVIEW':a.decision.startsWith('YES')?'APPROVE':'REJECT',confidence:a.confidence,weight:25,reasoning:a.deliberation,metrics:{vote:a.decision},flags:[],latency_ms:0}));
  return NextResponse.json({success:true,policy_id,district:key,event_type,crop,acreage,farmer,contract_state:d.contract_state,payout_amount:d.payout_amount,quorum:{weighted_confidence:q.weighted_confidence,threshold:75,met:q.quorum_met,yes:q.yes_count,review:4-q.available_count,reject:q.available_count-q.yes_count,rule:q.quorum_rule,reason:d.reason},agents,oracle_snapshot:{ndvi:s.readings.ndvi.value,temp_c:s.readings.temp_c.value,rain_mm:s.readings.rainfall_mm.value,soil:s.readings.soil_moisture.value,sources:Object.values(s.readings).map(v=>v.provider)},blockchain:{previous_state:'ACTIVE',new_state:d.contract_state,valid:true,states:['ACTIVE','TRIGGERED','FRAUD_REVIEW','EXECUTED','REJECTED'],note:'Prototype only; no real blockchain or payment'},ts:s.fetchedAt},{headers:{'Cache-Control':'no-store'}});
}
export async function POST(req:NextRequest){try{return await run(await req.json());}catch{return NextResponse.json({error:'Unable to evaluate live sources'},{status:400});}}
export async function GET(req:NextRequest){const p=req.nextUrl.searchParams;return run({district:p.get('district')??'Barmer',event_type:p.get('event')??'drought',crop:p.get('crop')??'wheat',acreage:Number(p.get('acreage')??4.5),policy_id:p.get('policy_id')??'IIE-PROTOTYPE'});}
