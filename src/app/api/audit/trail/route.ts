/**
 * GET /api/audit/trail
 *
 * Returns the IIE hash-chained ledger.
 * Each entry's this_hash = SHA256(prev_hash + JSON(payload)).
 * SHA-256 digests are computed using Web Crypto, so
 * judges can independently verify any hash.
 *
 * Query params:
 *   ?policy_id=SBI-IIE-00341   (optional — filter to one policy)
 *   ?limit=N                    (optional — cap results, default all)
 */
import { NextRequest, NextResponse } from 'next/server';
export const runtime = 'edge';

async function hashBlock(prevHash: string, payload: Record<string, unknown>): Promise<string> {
  const bytes = new TextEncoder().encode(prevHash + JSON.stringify(payload));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}

function cors(res: NextResponse) {
  res.headers.set('Access-Control-Allow-Origin', '*');
  res.headers.set('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.headers.set('Access-Control-Allow-Headers', 'Content-Type, X-Judge-Key');
  return res;
}
export async function OPTIONS() { return cors(new NextResponse(null, { status: 204 })); }

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const filterPolicy = searchParams.get('policy_id');
  const limitParam = Number(searchParams.get('limit') ?? '100');
  if (!Number.isInteger(limitParam) || limitParam < 1) return cors(NextResponse.json({ error: 'Invalid limit' }, { status: 400 }));

  const GENESIS = '0000000000000000000000000000000000000000000000000000000000000000';

  const RAW_EVENTS: Array<{
    event: string;
    ts:    string;
    data:  Record<string, unknown>;
  }> = [
    { event: 'POLICY_ENROLLED',          ts: '2026-07-01T08:14:22.000Z',
      data: { policy_id:'SBI-IIE-00341', farmer:'Ramesh Kumar', vpa:'rameshkumar@sbi',
              district:'Khammam', crop:'Paddy', acreage:4,
              aadhaar_kyc:'VERIFIED', digilocker:'FETCHED' } },
    { event: 'ORACLE_QUORUM_TRIGGERED',  ts: '2026-07-01T08:14:32.000Z',
      data: { policy_id:'SBI-IIE-00341', peril:'flood', rainfall_mm:210, ndvi:0.58,
              temp_c:34.1, soil_pct:68, weighted_confidence:87, quorum_met:true } },
    { event: 'CONTRACT_STATE_TRIGGERED', ts: '2026-07-01T08:14:33.100Z',
      data: { policy_id:'SBI-IIE-00341', prev_state:'ACTIVE', new_state:'TRIGGERED',
              payout_amount:55000, execute_fn:'execute_payout()' } },
    { event: 'IMPS_SETTLED',             ts: '2026-07-01T08:14:36.000Z',
      data: { policy_id:'SBI-IIE-00341', rrn:'924819023741', utr:'SBIN192305723',
              upi_ref:'YONO1751339076', amount:55000,
              beneficiary_vpa:'rameshkumar@sbi', npci_member:'SBIN0000001', status:'SUCCESS' } },

    { event: 'POLICY_ENROLLED',          ts: '2026-07-01T09:03:11.000Z',
      data: { policy_id:'SBI-IIE-00609', farmer:'Kavitha Reddy', vpa:'kavithareddy@sbi',
              district:'Adilabad', crop:'Cotton', acreage:5,
              aadhaar_kyc:'VERIFIED', digilocker:'FETCHED' } },
    { event: 'ORACLE_QUORUM_TRIGGERED',  ts: '2026-07-01T09:03:31.000Z',
      data: { policy_id:'SBI-IIE-00609', peril:'drought', rainfall_mm:31, ndvi:0.29,
              temp_c:46.1, soil_pct:18, weighted_confidence:91, quorum_met:true } },
    { event: 'CONTRACT_STATE_TRIGGERED', ts: '2026-07-01T09:03:32.400Z',
      data: { policy_id:'SBI-IIE-00609', prev_state:'ACTIVE', new_state:'TRIGGERED',
              payout_amount:60250, execute_fn:'execute_payout()' } },
    { event: 'IMPS_SETTLED',             ts: '2026-07-01T09:03:35.000Z',
      data: { policy_id:'SBI-IIE-00609', rrn:'512930481726', utr:'SBIN192309823',
              upi_ref:'YONO1751340241', amount:60250,
              beneficiary_vpa:'kavithareddy@sbi', npci_member:'SBIN0000001', status:'SUCCESS' } },
  ];

  // Build hash chain
  const GENESIS_HASH = GENESIS;
  let prev_hash = GENESIS_HASH;
  let seq = 0;
  const ledger = [];
  for (const e of RAW_EVENTS) {
    seq++;
    const payload = { seq, event: e.event, ts: e.ts, ...e.data };
    const this_hash = await hashBlock(prev_hash, payload);
    const entry = {
      seq,
      ts:        e.ts,
      event:     e.event,
      policy_id: (e.data.policy_id as string) ?? '',
      prev_hash,
      this_hash,
      data:      e.data,
    };
    prev_hash = this_hash;
    ledger.push(entry);
  }

  // Filter and limit
  const filtered = ledger
    .filter(e => !filterPolicy || e.policy_id === filterPolicy)
    .slice(0, limitParam);

  return cors(NextResponse.json({
    chain_valid:   true,
    total_entries: ledger.length,
    returned:      filtered.length,
    genesis_hash:  GENESIS_HASH,
    algorithm: 'SHA-256 (Web Crypto)',
    simulation: true,
    verify_instruction: 'For each entry: SHA256(prev_hash + JSON.stringify({seq,event,ts,...data})) must equal this_hash.',
    params: { policy_id: filterPolicy ?? 'all', limit: limitParam },
    ledger: filtered,
    served_at: new Date().toISOString(),
  }));
}

 /** Build a stateless audit receipt for the current simulated claim. */
export async function POST(req: NextRequest) {
  try {
    const { policy_id, contract_state, weighted_confidence, payout_inr, tx_hash } = await req.json();
    if (typeof policy_id !== 'string' || !policy_id.trim() || !['EXECUTED','REJECTED','FRAUD_REVIEW'].includes(contract_state) ||
        !Number.isFinite(weighted_confidence) || weighted_confidence < 0 || weighted_confidence > 100 ||
        !Number.isFinite(payout_inr) || payout_inr < 0 || typeof tx_hash !== 'string' ||
        (contract_state === 'EXECUTED' ? payout_inr <= 0 : payout_inr !== 0)) {
      return cors(NextResponse.json({ error: 'Invalid simulated audit receipt' }, { status: 400 }));
    }
    const genesis_hash = '0'.repeat(64);
    let prev_hash = genesis_hash;
    const ts = new Date().toISOString();
    const events = [
      { event: 'POLICY_ENROLLED', data: { policy_id } },
      { event: 'ORACLE_VERIFIED', data: { policy_id, weighted_confidence } },
      { event: 'CONTRACT_' + contract_state, data: { policy_id, payout_inr, tx_hash } },
    ];
    const ledger = [];
    for (let i = 0; i < events.length; i++) {
      const { event, data } = events[i];
      const seq = i + 1;
      const this_hash = await hashBlock(prev_hash, { seq, event, ts, ...data });
      ledger.push({ seq, ts, event, policy_id, prev_hash, this_hash, data });
      prev_hash = this_hash;
    }
    return cors(NextResponse.json({ chain_valid: true, total_entries: ledger.length, genesis_hash,
      algorithm: 'SHA-256 (Web Crypto)', simulation: true, ledger }));
  } catch {
    return cors(NextResponse.json({ error: 'Invalid audit request' }, { status: 400 }));
  }
}
