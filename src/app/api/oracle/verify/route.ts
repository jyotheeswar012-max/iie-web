import { NextRequest, NextResponse } from 'next/server';
import { evaluateLiveQuorum, fetchLiveSnapshot, PERILS, resolveDistrict, type Peril } from '@/lib/liveOracles';
import { createAssessmentReceipt } from '@/lib/assessmentReceipt';
export const dynamic='force-dynamic';
export const maxDuration=30;
export async function POST(req:NextRequest){
  try{
    const body=await req.json();
    if(!body||typeof body!=='object')return NextResponse.json({error:'Invalid claim body'},{status:400});
    const {policy_id='IIE-PROTOTYPE',district='Barmer',event_type='drought',crop='wheat',acreage=4.5,sum_insured_per_acre=15700}=body;
    const key=resolveDistrict(district);
    if(!key||!PERILS.includes(event_type)||typeof policy_id!=='string'||policy_id.length>100||typeof crop!=='string'||crop.length>80||!Number.isFinite(acreage)||acreage<=0||acreage>10000||!Number.isFinite(sum_insured_per_acre)||sum_insured_per_acre<=0||sum_insured_per_acre>10000000)return NextResponse.json({error:'Invalid district, peril or coverage'},{status:400});
    const snapshot=await fetchLiveSnapshot(key),assessment=evaluateLiveQuorum(snapshot,event_type as Peril,acreage,sum_insured_per_acre);
    const hasCoverage=body.acreage!==undefined&&body.sum_insured_per_acre!==undefined;
    const decision=hasCoverage?assessment:{...assessment,payout_amount:null,payout_math:{triggered:assessment.agent_quorum.quorum_met,total_payout_inr:0,explanation:['No coverage provided. Screening only; no payout calculated or initiated.']}};
    const receipt=createAssessmentReceipt({snapshot,event_type,decision,coverage:hasCoverage?{acreage,sum_insured_per_acre}:null},snapshot.fetchedAt);
    return NextResponse.json({receipt,snapshot,policy_id,district:key,event_type,crop,...decision,oracle_inputs:snapshot.readings,wind:snapshot.wind,source:'live_or_unavailable',demo_mode:false,simulation:true,weather_api_url:snapshot.readings.rainfall_mm.url,weather_api_error:snapshot.readings.rainfall_mm.source==='unavailable'?snapshot.readings.rainfall_mm.note:null,trigger_evaluation:{triggered:decision.agent_quorum.quorum_met,margins:{}},ts:snapshot.fetchedAt},{headers:{'Cache-Control':'no-store'}});
  }catch{return NextResponse.json({error:'Unable to evaluate live sources. No claim was approved.'},{status:400});}
}
