import { NextRequest, NextResponse } from 'next/server';

// Retired demo endpoints remain in source control for reproducible legacy tests,
// but cannot be mistaken for real public banking, KYC or claims APIs.
const LIVE=new Set(['/api/health','/api/oracle/live','/api/oracle/verify','/api/receipt/key']);
export function middleware(request:NextRequest){
  const path=request.nextUrl.pathname.replace(/\/$/,'');
  if(LIVE.has(path))return NextResponse.next();
  return NextResponse.json({error:'This simulated endpoint has been retired from the public application.',mode:'research-prototype',replacement:'/api/oracle/live'},{status:410,headers:{'Cache-Control':'no-store'}});
}
export const config={matcher:'/api/:path*'};
