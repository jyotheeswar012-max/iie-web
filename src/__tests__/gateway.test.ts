import {test} from 'node:test';
import assert from 'node:assert/strict';
import {generateKeyPairSync,verify,createPublicKey} from 'node:crypto';
import {SnapshotCache,WindowLimiter,GatewayBusy} from '../lib/oracleGateway';
import {createAssessmentReceipt,receiptIssuer} from '../lib/assessmentReceipt';
import {LIVE_DISTRICTS,type Snapshot} from '../lib/liveOracles';
const reading={value:1,source:'live' as const,provider:'fixture',unit:'test',observedAt:'2026-01-01',url:'https://example.invalid',note:'test only'};
const snapshot:Snapshot={district:'Warangal',state:'Telangana',coordinates:{lat:17.97,lon:79.59},fetchedAt:'2026-01-01T01:00:00Z',readings:{rainfall_mm:reading,temp_c:reading,soil_moisture:reading,ndvi:reading},wind:reading};
test('cache deduplicates, preserves timestamp and refreshes after expiry',async()=>{
 let n=0,now=0;const cache=new SnapshotCache(async()=>{n++;return snapshot;},()=>now);
 const [a,b]=await Promise.all([cache.get('Warangal'),cache.get('Warangal')]);assert.equal(n,1);assert.equal(a.fetchedAt,b.fetchedAt);
 now=299999;await cache.get('Warangal');assert.equal(n,1);now=300000;await cache.get('Warangal');assert.equal(n,2);
});
test('partial snapshots have a shorter TTL and no made-up values',async()=>{
 let n=0,now=0;const partial={...snapshot,readings:{...snapshot.readings,ndvi:{...reading,source:'unavailable' as const,value:null}}};
 const cache=new SnapshotCache(async()=>{n++;return partial;},()=>now);assert.equal((await cache.get('Warangal')).readings.ndvi.value,null);
 now=45000;await cache.get('Warangal');assert.equal(n,2);
});
test('cache bounds different in-flight districts and releases on failure',async()=>{
 let release!:(v:Snapshot)=>void;const cache=new SnapshotCache(()=>new Promise(r=>{release=r;}),()=>0,1);
 const waiting=cache.get('Warangal');await assert.rejects(()=>cache.get('Barmer'),GatewayBusy);release(snapshot);await waiting;
 const bad=new SnapshotCache(async()=>{throw Error('offline');});await assert.rejects(()=>bad.get('Warangal'));await assert.rejects(()=>bad.get('Warangal'));
});
test('window limiter enforces bounds and expiration',()=>{let now=0;const l=new WindowLimiter(2,60000,2,()=>now);assert.ok(l.take('a'));assert.ok(l.take('a'));assert.ok(!l.take('a'));assert.ok(l.take('b'));assert.ok(!l.take('c'));now=60000;assert.ok(l.take('c'));});
test('ES256 authenticates exact receipt; mutation fails and no configured key stays explicitly unsigned',()=>{
 const {privateKey}=generateKeyPairSync('ec',{namedCurve:'prime256v1'});
 const encoded=privateKey.export({type:'pkcs8',format:'der'}).toString('base64');
 const issuer=receiptIssuer(encoded);assert.ok(issuer.configured&&issuer.publicKey);
 const receipt=createAssessmentReceipt({district:'Warangal'},'2026-01-01T00:00:00Z',encoded);
 assert.ok(receipt.signature);assert.equal(receipt.signature.keyId,issuer.keyId);
 const pk=createPublicKey({key:issuer.publicKey as import('node:crypto').JsonWebKey,format:'jwk'});
 const sig=Buffer.from(receipt.signature.value,'base64url');
 assert.ok(verify('sha256',Buffer.from(JSON.stringify(receipt.payload)),{key:pk,dsaEncoding:'ieee-p1363'},sig));
 receipt.payload.evidence.district='Barmer';assert.ok(!verify('sha256',Buffer.from(JSON.stringify(receipt.payload)),{key:pk,dsaEncoding:'ieee-p1363'},sig));
 assert.equal(receiptIssuer('not-a-key').configured,false);assert.equal(createAssessmentReceipt({},'2026-01-01','not-a-key').signature,undefined);
});
test('new district reference points remain fixed and valid',()=>{assert.equal(Object.keys(LIVE_DISTRICTS).length,17);assert.equal(LIVE_DISTRICTS.Tirupati.state,'Andhra Pradesh');assert.ok(Object.values(LIVE_DISTRICTS).every(d=>d.lat>0&&d.lon>0));});
