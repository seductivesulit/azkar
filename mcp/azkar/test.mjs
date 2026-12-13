import assert from 'node:assert/strict';
import { invoke, dispatcher, controls, evaluate, toolList } from './engine.mjs';
const p={scheme:'food',site:'synthetic',route:'domestic',system:'HAS',application:'first'};
const answers=controls(p).map(c=>({controlId:c.id,state:'yes',evidenceIds:['synthetic']}));
assert.equal(evaluate(p,answers,0).verifiedControls,0);
assert.equal(evaluate(p,answers,0).level,'HOLD_FOR_INDEPENDENT_REVIEW');
assert.equal(evaluate(p,answers.map(a=>({...a,state:'na'})),0).candidateControls,answers.length);
assert.equal(evaluate(p,[],0).gaps.length,answers.length);
assert.throws(()=>evaluate(p,[answers[0],answers[0]],0));
assert.throws(()=>invoke('score_readiness_assessment',{profile:p,answers:[],openBlockingNcrs:-1}));
for(const scheme of ['food','cosmetics','pharmaceuticals','consumer_goods','medical_devices','food_premises','slaughterhouse','logistics','oem']) assert(controls({...p,scheme}).some(c=>c.id==='SECTOR'));
assert(controls({...p,scheme:'logistics'}).some(c=>c.reference==='MS 2400 series'));
assert.equal(invoke('run_mock_recall',{produced:100,held:20,distributed:70,disposed:10,customersIdentified:true}).reconciled,true);
assert.equal(invoke('calculate_renewal_dates',{expiry:'2027-02-15',asOf:'2026-12-13',confirmedEarliest:'2026-08-15',confirmedLatest:'2026-11-15'}).stage,'filing_date_passed');
assert.throws(()=>invoke('calculate_renewal_dates',{expiry:'2027-02-30',asOf:'2026-12-13'}));
assert.equal(invoke('calculate_renewal_dates',{expiry:'2027-02-15',asOf:'2026-12-13'}).stage,'window_unconfirmed');
const rpc=dispatcher();assert.equal(rpc({jsonrpc:'2.0',id:1,method:'tools/list'}).error.code,-32000);rpc({jsonrpc:'2.0',id:2,method:'initialize',params:{protocolVersion:'2025-11-25'}});rpc({jsonrpc:'2.0',method:'notifications/initialized'});assert.equal(rpc({jsonrpc:'2.0',id:3,method:'tools/list'}).result.tools.length,10);assert.equal(rpc({jsonrpc:'2.0',id:4,method:'tools/call',params:{name:'start_readiness_assessment',arguments:{profile:p}}}).result.structuredContent.level,'PROVISIONAL');
console.log('PASS AZKAR native MCP regression checks');


import {profiles,schemeDepth} from './scheme-depth.mjs';
let profileCount=0, maxControls=0, minControls=Infinity;
for(const [scheme,variants] of Object.entries(profiles)){
 for(const variant of variants){
  const profile={...p,scheme,...variant};
  const list=controls(profile);
  profileCount++;
  assert.equal(new Set(list.map(c=>c.id)).size,list.length,'unique IDs '+scheme);
  assert(list.some(c=>c.id==='LIF-RESTORE'));
  assert(list.some(c=>c.practicalTest));
  assert(list.length<=300);
  minControls=Math.min(minControls,list.length);maxControls=Math.max(maxControls,list.length);
  const full=list.map(c=>({controlId:c.id,state:'yes',evidenceIds:['synthetic']}));
  const result=invoke('score_readiness_assessment',{profile,answers:full,openBlockingNcrs:0});
  assert.equal(result.verifiedControls,0);
  assert.equal(result.level,'HOLD_FOR_INDEPENDENT_REVIEW');
  assert.equal(result.declaredCoveragePercent,100);
  assert.equal(invoke('score_readiness_assessment',{profile,answers:full.map(x=>({...x,state:'na'}))}).gaps.length,list.length);
  if(variant.system==='HAS')assert(controls({...profile,system:'IHCS'}).some(c=>c.id==='AUDIT'));
  if(scheme==='logistics'&&variant.subcategory==='warehouse'){
   assert(list.some(c=>c.id==='SC-WAREHOUSE-PUTAWAY'));
   assert(!list.some(c=>c.id==='SC-TRANSPORT-VEHICLE'));
  }
  if(scheme==='oem')assert(list.some(c=>c.id.startsWith('OEM-'+variant.subcategory.toUpperCase()+'-')));
 }
}
assert.equal(profileCount,55);
const unresolved={...p,scheme:'oem',system:'IHCS',category:'unknown'};
assert(controls(unresolved).some(c=>c.id==='AUDIT'));
assert(controls(unresolved).some(c=>c.id.startsWith('OEM-MEDICAL_DEVICES-')));
assert(invoke('start_readiness_assessment',{profile:unresolved}).gates.some(x=>x.includes('conservative')));
assert.equal(invoke('start_readiness_assessment',{profile:{...p,scheme:'logistics',category:'small',subcategory:'warehouse',system:'IHCS'}}).baselineProfile.system,'IHCS');
assert.equal(schemeDepth({...p,scheme:'logistics',category:'medium_large',subcategory:'integrated'}).filter(c=>c.id.startsWith('SC-')).length,37);
console.log(JSON.stringify({profileCount,minControls,maxControls,unresolvedOEMControls:controls(unresolved).length,status:'PASS nine-scheme depth regression'}));
