import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {createHash,generateKeyPairSync,sign} from 'node:crypto';
const stamp='2026-01-01T01:00:00Z';
const reading={value:11,unit:'mm',source:'live',provider:'TEST FIXTURE',observedAt:'2025-12-31',url:'https://example.invalid',note:'Browser test fixture, not live'};
const snapshot={district:'Warangal',state:'Telangana',coordinates:{lat:17.97,lon:79.59},fetchedAt:stamp,readings:{rainfall_mm:reading,temp_c:reading,soil_moisture:reading,ndvi:{...reading,value:null,source:'unavailable'}},wind:reading};
const evidence={snapshot,event_type:'drought',decision:{}};
const payload={schema:'agroshield.assessment.v1',assessmentId:'test-fixture',createdAt:stamp,mode:'research-screening-only',evidence};
const receipt={payload,sha256:createHash('sha256').update(JSON.stringify(payload)).digest('hex')};
const keys=['rainfall_analyst','heatwave_analyst','soil_moisture_analyst','ndvi_analyst'];
test('homepage and primary navigation fit screen and expose landmarks',async({page})=>{
 await page.goto('/');await expect(page.getByRole('main')).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBeTruthy();
 await page.goto('/demo');await expect(page.getByRole('heading',{name:'Check a crop claim.'})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBeTruthy();
 const results=await new AxeBuilder({page}).withRules(['landmark-one-main','document-title','html-has-lang','button-name','label','link-name','image-alt']).analyze();
 expect(results.violations).toEqual([]);
});
test('language selection, evidence check and history persist across reload',async({page})=>{
 await page.route('**/api/oracle/verify',r=>r.fulfill({json:{snapshot,receipt,event_type:'drought',contract_state:'FRAUD_REVIEW',reason:'Fixture missing reading',agent_quorum:{quorum_met:false,yes_count:1,available_count:3,agents:Object.fromEntries(keys.map(k=>[k,{decision:k==='ndvi_analyst'?'UNAVAILABLE':'NO — HOLD',deliberation:['test','Prototype rule: test only']}]))}}}));
 await page.goto('/demo');await page.getByLabel('Language',{exact:true}).selectOption('te');
 await expect(page.getByRole('heading',{name:'పంట బీమా క్లెయిమ్‌ను పరిశీలించండి.'})).toBeVisible();
 await page.getByLabel('Language',{exact:true}).selectOption('en');
 await page.getByRole('button',{name:'Check claim',exact:true}).click();
 await expect(page.getByRole('heading',{name:'More evidence needed'})).toBeVisible();
 await expect(page.getByRole('button',{name:'Receipt',exact:true})).toBeVisible();
 await page.reload();await expect(page.getByRole('button',{name:'Receipt',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Remove assessment for Warangal'}).click();
 await page.getByRole('button',{name:'Confirm removal'}).click();
 await expect(page.getByRole('button',{name:'Receipt',exact:true})).toHaveCount(0);
});
test('receipt verifier rejects altered content',async({page})=>{
 await page.goto('/flow');
 await page.locator('input[type=file]').setInputFiles({name:'fixture.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(receipt))});
 await expect(page.getByText('Checksum matches. This receipt is unsigned; its issuer is not authenticated.')).toBeVisible();
 await page.locator('input[type=file]').setInputFiles({name:'changed.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...receipt,payload:{...payload,assessmentId:'changed'}}))});
 await expect(page.getByText('The evidence or checksum has changed.')).toBeVisible();
});

test('issuer signature verifies without uploading the receipt',async({page})=>{
 const {privateKey,publicKey}=generateKeyPairSync('ec',{namedCurve:'prime256v1'});
 const keyId=createHash('sha256').update(publicKey.export({type:'spki',format:'der'})).digest('hex');
 const signed={...receipt,signature:{algorithm:'ES256',keyId,value:sign('sha256',Buffer.from(JSON.stringify(payload)),{key:privateKey,dsaEncoding:'ieee-p1363'}).toString('base64url')}};
 await page.route('**/api/receipt/key',r=>r.fulfill({json:{configured:true,algorithm:'ES256',keyId,publicKey:publicKey.export({format:'jwk'})}}));
 await page.goto('/flow');
 await page.locator('input[type=file]').setInputFiles({name:'signed-fixture.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(signed))});
 await expect(page.getByText('Checksum and issuer signature verified. This is research evidence, not insurance approval.')).toBeVisible();
});
