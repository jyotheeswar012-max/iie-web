import { NextRequest, NextResponse } from 'next/server';
import { fetchLiveSnapshot, resolveDistrict } from '@/lib/liveOracles';
export const dynamic='force-dynamic';
export const maxDuration=30;
export async function GET(req:NextRequest){
  const district=resolveDistrict(req.nextUrl.searchParams.get('district')??'Barmer');
  if(!district)return NextResponse.json({error:'Unsupported district'},{status:400});
  const snapshot=await fetchLiveSnapshot(district);
  return NextResponse.json(snapshot,{headers:{'Cache-Control':'no-store'}});
}
