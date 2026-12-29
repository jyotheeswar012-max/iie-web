import { NextResponse } from 'next/server';
export const dynamic='force-dynamic';
export async function GET(){
  return NextResponse.json({status:'ok',mode:'research-screening-only',version:'5.0.0',apis:['GET /api/oracle/live','POST /api/oracle/verify'],providerStatus:'Check the live endpoint for measurement availability. This response only confirms the application is running.',realSettlement:false,ts:new Date().toISOString()},{headers:{'Cache-Control':'no-store'}});
}
