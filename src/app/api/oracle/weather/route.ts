import { NextRequest, NextResponse } from 'next/server';
import { fetchLiveSnapshot, resolveDistrict } from '@/lib/liveOracles';
export const dynamic='force-dynamic';
export const maxDuration=30;
export async function GET(req:NextRequest){
  const district=resolveDistrict(req.nextUrl.searchParams.get('district')??'Barmer');
  if(!district)return NextResponse.json({error:'Unsupported district'},{status:400});
  const s=await fetchLiveSnapshot(district),r=s.readings.rainfall_mm;
  return NextResponse.json({district,source:r.source,provider:r.provider,source_url:r.url,last_7d_rainfall_mm:r.value,observed_at:r.observedAt,source_error:r.source==='unavailable'?r.note:null,readings:s.readings,ts:s.fetchedAt},{headers:{'Cache-Control':'no-store'}});
}
