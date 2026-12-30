import { NextResponse } from 'next/server';
import { receiptIssuer } from '@/lib/assessmentReceipt';
export const dynamic='force-dynamic';
export async function GET(){
  return NextResponse.json({status:'ok',mode:'research-screening-only',version:'7.0.0',apis:['GET /api/oracle/live','POST /api/oracle/verify','GET /api/receipt/key'],providerStatus:'Check the live endpoint for measurement availability. This response only confirms the application is running.',receiptSigning:receiptIssuer().configured,realSettlement:false,ts:new Date().toISOString()},{headers:{'Cache-Control':'no-store'}});
}
