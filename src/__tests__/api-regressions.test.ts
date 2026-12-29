import { it } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { NextRequest } from 'next/server';
import { POST as verify } from '../app/api/oracle/verify/route';
import { POST as execute } from '../app/api/contract/execute/route';
import { POST as enroll } from '../app/api/oracle/enroll/route';
import { GET as audit, POST as claimAudit } from '../app/api/audit/trail/route';
import { POST as pay } from '../app/api/sbi/payment/route';
import { GET as weather } from '../app/api/weather/simulate/route';
import { GET as oracle } from '../app/api/oracle/route';
import { POST as predict } from '../app/api/ml/predict/route';

const post = (data: unknown) => new NextRequest('http://localhost/api/test', {
  method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(data),
});
const get = (query = '') => new NextRequest('http://localhost/api/test' + query);

it('canonical demo: enrollment, quorum, execution, and linked SHA-256 receipt', async () => {
  const e = await enroll(post({name:'Demo farmer', aadhaar_last4:'1234',district:'Barmer',state:'Rajasthan',crop:'wheat',acreage:4.5}));
  assert.equal(e.status, 200);
  const {policy_id} = await e.json();
  const v = await (await verify(post({policy_id,demo_mode:true}))).json();
  assert.equal(v.contract_state, 'TRIGGERED');
  assert.ok(v.agent_quorum.weighted_confidence >= 75);
  assert.equal(v.payout_amount, Math.round(4.5 * 15700 * ((100 * (42-8)/42 - 40)/60)));
  const x = await (await execute(post({policy_id,payout_amount:v.payout_amount,quorum_confidence:v.agent_quorum.weighted_confidence}))).json();
  assert.equal(x.current_state,'EXECUTED');
  assert.equal(x.payout_inr,v.payout_amount);
  assert.equal(x.farmer,x.farmer_name);
  const a = await (await claimAudit(post({policy_id,contract_state:x.current_state,weighted_confidence:v.agent_quorum.weighted_confidence,payout_inr:x.payout_inr,tx_hash:x.tx_hash}))).json();
  assert.equal(a.ledger.length,3);
  let previous = a.genesis_hash;
  for (const row of a.ledger) {
    assert.equal(row.policy_id,policy_id);
    assert.equal(row.prev_hash,previous);
    assert.equal(row.this_hash,createHash('sha256').update(previous+JSON.stringify({seq:row.seq,event:row.event,ts:row.ts,...row.data})).digest('hex'));
    previous = row.this_hash;
  }
});
it('does not settle untriggered or rejected claims, and keeps review pending', async () => {
  const noRainDeficit = await (await verify(post({demo_mode:true,rainfall_actual_mm:42}))).json();
  assert.equal(noRainDeficit.payout_amount,null);
  assert.equal(noRainDeficit.contract_state,'ACTIVE');
  for (const [input, expected] of [
    [{payout_amount:null},'REJECTED'],
    [{payout_amount:100,quorum_confidence:40},'REJECTED'],
    [{payout_amount:100,force_state:'REJECTED'},'REJECTED'],
    [{payout_amount:100,force_state:'FRAUD_REVIEW'},'FRAUD_REVIEW'],
  ] as const) {
    const r = await (await execute(post(input))).json();
    assert.equal(r.current_state,expected);
    assert.equal(r.payout_inr,0);
    assert.equal(r.upi_ref,null);
    assert.equal(r.transition_valid,true);
  }
});
it('simulates distinct flood and heatwave claims with nonzero payouts', async () => {
  for (const input of [{event_type:'flood',crop:'paddy',rainfall_actual_mm:210},{event_type:'heatwave',crop:'cotton',temp_c:47},{event_type:'cyclone',crop:'paddy',rainfall_actual_mm:230}]) {
    const r = await (await verify(post({...input,demo_mode:true}))).json();
    assert.equal(r.contract_state,'TRIGGERED');
    assert.equal(r.event_type,input.event_type);
    assert.equal(r.demo_mode,true);
    assert.ok(r.payout_amount > 0);
  }
});
it('rejects malformed numeric inputs and unsupported scenarios', async () => {
  assert.equal((await verify(post({acreage:-1,demo_mode:true}))).status,400);
  assert.equal((await enroll(post({name:'A',aadhaar_last4:'1234',district:'Barmer',state:'Rajasthan',crop:'wheat',acreage:-2}))).status,400);
  assert.equal((await execute(post({payout_amount:-1}))).status,400);
  assert.equal((await pay(post({policyId:'test',beneficiaryVpa:'demo@sbi',amount:-1}))).status,400);
  assert.equal((await predict(post({ndvi:'wrong'}))).status,400);
  assert.equal((await weather(get('?days=abc'))).status,400);
  assert.equal((await weather(get('?date=2026-02-30'))).status,400);
  assert.equal((await oracle(get('?scenario=../bad'))).status,400);
});
it('weather simulation returns finite numeric data; oracle returns full baseline shape', async () => {
  const w = await (await weather(get('?district=Barmer&days=3&date=2026-12-01'))).json();
  assert.equal(w.period.days,3);
  assert.ok(Number.isFinite(w.summary.avg_temp_c));
  const o = await (await oracle(get('?district=puri'))).json();
  assert.equal(o.source,'cache');
  assert.equal(o.scenario,'flood');
  assert.ok(o.risk && o.oracle);
});
it('sample ledger hash is real SHA-256, and prediction has finite outputs', async () => {
  const a = await (await audit(get())).json();
  const row = a.ledger[0];
  assert.equal(row.this_hash,createHash('sha256').update(row.prev_hash+JSON.stringify({seq:row.seq,event:row.event,ts:row.ts,...row.data})).digest('hex'));
  const model = await (await predict(post({}))).json();
  assert.ok(Number.isFinite(model.risk_score));
  assert.equal(Object.keys(model.contributions).length,6);
});
