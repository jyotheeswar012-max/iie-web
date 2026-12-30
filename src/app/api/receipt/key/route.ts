import { NextResponse } from 'next/server';
import { receiptIssuer } from '@/lib/assessmentReceipt';
export const dynamic='force-dynamic';
export async function GET(){return NextResponse.json(receiptIssuer(),{headers:{'Cache-Control':'public, max-age=60'}});}
