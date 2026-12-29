import { NextRequest, NextResponse } from 'next/server';
import { fetchLiveSnapshot, resolveDistrict } from '@/lib/liveOracles';
export const dynamic='force-dynamic';
export const maxDuration=30;
export async function GET(req:NextRequest){
  const district=resolveDistrict(req.nextUrl.searchParams.get('district')??'Khammam');
  if(!district)return NextResponse.json({error:'Unsupported district'},{status:400});
  const s=await fetchLiveSnapshot(district),r=s.readings;
  return NextResponse.json({district,state:s.state,lat:s.coordinates.lat,lon:s.coordinates.lon,rainfall_mm:r.rainfall_mm.value,temp_c:r.temp_c.value,soil_pct:r.soil_moisture.value,ndvi:r.ndvi.value,data_source:Object.values(r).every(x=>x.source==='live')?'live':'partial_or_unavailable',readings:r,fetched_at:s.fetchedAt},{headers:{'Cache-Control':'no-store'}});
}
