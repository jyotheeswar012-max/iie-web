import { it } from 'node:test';
import { evaluateLiveQuorum, fetchLiveSnapshot, type Snapshot } from '../lib/liveOracles';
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
  const v = evaluateLiveQuorum(fixture(), 'drought');
  assert.equal(v.contract_state, 'TRIGGERED');
  assert.equal(v.agent_quorum.weighted_confidence,100);
  assert.equal(v.payout_amount, Math.round(4.5*15700*0.5));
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
  const s=fixture();s.readings.rainfall_mm.value=42;
  const noRainDeficit = evaluateLiveQuorum(s,'drought');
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
function fixture():Snapshot {
  const rd=(value:number,unit:string)=>({value,unit,source:'live' as const,provider:'unit test fixture',observedAt:'2026-12-28',url:'https://example.invalid',note:'unit test only'});
  return {district:'Barmer',state:'Rajasthan',coordinates:{lat:25.75,lon:71.39},fetchedAt:'2026-12-29T00:00:00Z',readings:{rainfall_mm:rd(8,'mm'),temp_c:rd(45,'°C'),soil_moisture:rd(10,'%'),ndvi:rd(0.2,'index')},wind:rd(70,'km/h')};
}
it('requires 4 available inputs and a 75% vote; misses cannot be substituted',async()=>{
  const s=fixture();s.readings.ndvi.value=null;s.readings.ndvi.source='unavailable';
  const v=evaluateLiveQuorum(s,'drought');assert.equal(v.agent_quorum.yes_count,3);assert.equal(v.agent_quorum.quorum_met,false);assert.equal(v.payout_amount,null);assert.equal(v.contract_state,'FRAUD_REVIEW');
  const absent=await fetchLiveSnapshot('Barmer',async()=>{throw new Error('offline');},new Date('2026-12-29T09:00:00Z'));
  assert.ok(Object.values(absent.readings).every(r=>r.source==='unavailable'&&r.value===null));assert.equal(evaluateLiveQuorum(absent,'drought').agent_quorum.quorum_met,false);
});
it('votes depend on event and cyclone stays in review',()=>{
  const s=fixture();assert.equal(evaluateLiveQuorum(s,'heatwave').agent_quorum.quorum_met,true);assert.equal(evaluateLiveQuorum(s,'flood').agent_quorum.quorum_met,false);assert.equal(evaluateLiveQuorum(s,'cyclone').contract_state,'FRAUD_REVIEW');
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

it('requests Sentinel-2 bands separately, applies STAC calibration and exposes actual dates',async()=>{
  const now=new Date('2026-12-29T09:00:00Z');
  const fetcher:typeof fetch=async(input)=>{
    const u=new URL(String(input));
    if(u.pathname==='/api/stac/v1/search')return Response.json({features:[{id:'fixture-scene',properties:{datetime:'2026-12-28T05:00:00Z'},assets:{B04:{'raster:bands':[{scale:0.0001,offset:-0.1,nodata:0}]},B08:{'raster:bands':[{scale:0.0001,offset:-0.1,nodata:0}]},SCL:{}}}]});
    if(u.pathname.includes('/item/point/')){
      assert.deepEqual(u.searchParams.getAll('assets'),['B04','B08','SCL']);
      return Response.json({values:[1900,2392,5],band_names:['B04_b1','B08_b1','SCL_b1']});
    }
    throw new Error('Offline fixture');
  };
  const s=await fetchLiveSnapshot('Warangal',fetcher,now);
  assert.equal(s.readings.ndvi.source,'live');assert.equal(s.readings.ndvi.value,0.215);
  assert.equal(s.readings.ndvi.observedAt,'2026-12-28T05:00:00Z');
});

it('creates a receipt with genuine SHA-256 that detects edited evidence',async()=>{
  const {createAssessmentReceipt}=await import('../lib/assessmentReceipt');
  const receipt=createAssessmentReceipt({district:'Warangal',decision:'hold'},'2026-12-29T09:00:00Z');
  assert.equal(receipt.sha256,createHash('sha256').update(JSON.stringify(receipt.payload)).digest('hex'));
  receipt.payload.evidence.decision='changed';
  assert.notEqual(receipt.sha256,createHash('sha256').update(JSON.stringify(receipt.payload)).digest('hex'));
});
