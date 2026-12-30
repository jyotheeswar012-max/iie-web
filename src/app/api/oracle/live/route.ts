import { NextRequest, NextResponse } from 'next/server';
import { resolveDistrict } from '@/lib/liveOracles';
import { oracleCache,protectOracle,busyResponse } from '@/lib/oracleGateway';
export const dynamic='force-dynamic';
export const maxDuration=30;
export async function GET(req:NextRequest){
  const district=resolveDistrict(req.nextUrl.searchParams.get('district')??'Barmer');
  if(!district)return NextResponse.json({error:'Unsupported district'},{status:400});
  const limited=protectOracle(req);if(limited)return limited;
  try{return NextResponse.json(await oracleCache.get(district),{headers:{'Cache-Control':'no-store'}});}
  catch{return busyResponse();}
}
