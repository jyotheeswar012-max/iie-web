import {NextRequest,NextResponse} from 'next/server';
import {fetchLiveSnapshot,resolveDistrict} from '@/lib/liveOracles';
export const dynamic='force-dynamic';
export const maxDuration=30;
// District-by-district fetch avoids faking readings or overwhelming upstream APIs.
export async function GET(req:NextRequest){
  const district=resolveDistrict(req.nextUrl.searchParams.get('district')??'Barmer');
  if(!district)return NextResponse.json({error:'Unsupported district'},{status:400});
  const s=await fetchLiveSnapshot(district);
  return NextResponse.json({feed_version:'3.0',source:'live_or_unavailable',total_districts:1,districts:[s],ts:s.fetchedAt},{headers:{'Cache-Control':'no-store'}});
}
