import {createHash,randomUUID} from 'node:crypto';
import {schemeProfile} from './scheme-depth.mjs';
const hash=x=>createHash('sha256').update(typeof x==='string'?x:JSON.stringify(x)).digest('hex');
const obj=(properties,required=Object.keys(properties))=>({type:'object',properties,required,additionalProperties:false});
const id={type:'string',pattern:'^[a-f0-9-]{36}$'};
const str=(maxLength)=>({type:'string',minLength:1,maxLength});
const key={type:'string',enum:['source','system','route','ncr']};
const routeKinds=['domestic_scope','international_manufacturing','recognized_fhcb','foreign_abattoir','authority_referral'];
const confirm={type:'boolean'};
export const gateTools=[
 {name:'get_readiness_gates',inputSchema:obj({id})},
 {name:'record_gate_evidence',inputSchema:obj({id,gate:key,title:str(120),text:str(4000),confirm})},
 {name:'review_readiness_gate',inputSchema:obj({id,revision:{type:'integer',minimum:1},gate:key,evidenceId:id,decision:{type:'string',enum:['training_supported','changes_required']},rationale:str(2000),simulationAcknowledged:confirm,routeKind:{type:'string',enum:routeKinds},manufacturingCountry:str(100),authorityReference:str(300),malaysiaRegistered:{type:'boolean'},reportedOpenNcrs:{type:'integer',minimum:0,maximum:100000},confirm},['id','revision','gate','evidenceId','decision','rationale','simulationAcknowledged','confirm'])}
];
export const internationalSchemes=['food','cosmetics','pharmaceuticals','consumer_goods','medical_devices'];
const standards={food:'MS 1500:2019',cosmetics:'MS 2634:2019',pharmaceuticals:'MS 2424:2019',consumer_goods:'MS 2738:2023',medical_devices:'MS 2636:2019',food_premises:'MS 1500:2019',slaughterhouse:'MS 1500:2019 and applicable veterinary/authority conditions'};
const standardIds={food:'ms1500-2019',cosmetics:'ms2634-2019',pharmaceuticals:'ms2424-2019',consumer_goods:'ms2738-2023',medical_devices:'ms2636-2019',food_premises:'ms1500-2019',slaughterhouse:'ms1500-2019'};
export function requiredSources(p){
 const rows=[['mpphm-2020','MPPHM Domestic 2020 baseline'],['mhms','MHMS 2020'],['mpphm-2026-ocr','2026 amended manual (OCR; compare official annex)'],['circulars-2026-research','Current circular research (not authoritative text)']];
 const scheme=p.scheme==='oem'?p.subcategory:p.scheme;
 if(scheme==='logistics'){const parts={transport:[1],warehouse:[2],retail:[3],integrated:[1,2,3]};for(const n of parts[p.subcategory]||[1,2,3])rows.push(['ms2400-'+n+'-2019','MS 2400-'+n+':2019']);}
 else if(standardIds[scheme])rows.push([standardIds[scheme],standards[scheme]]);
 else rows.push(['ms-reference-2026','Identify and obtain operative underlying product standard']);
 if(['food','pharmaceuticals'].includes(scheme))rows.push(['circulars','Current ingredient monitoring circular and schedules — applicability review']);
 if(p.route!=='domestic'){rows.push(['fhcb-gazette-2026','Foreign recognition register dated 21 August 2026 — recheck current country-specific listing'],['fhcb-procedures','FHCB recognition procedures — distinct from applicant certification']);}
 return rows.map(([id,title])=>({id,title}));
}
const titles={source:'Source reconciliation required',site:'Site-specific evidence verification required',system:'System/category conflict resolution',route:'Foreign route authority assessment',ncr:'Blocking NCR status'};
const guidance={source:'Reconcile baseline manual, amendments, scheme standards, circulars, effective dates and clause mapping. Record unresolved legal sources separately; UAT simulation is not operative approval.',site:'Respond to every candidate control, bind intact evidence, obtain independent review and close every reviewed gap through an effectiveness retest. Unresolved applicability is not a pass. An explicitly conditional activity may be marked not applicable only by an independent reviewer with intact scope evidence in training.',system:'Match exact category/activity to the candidate management system. Create a corrected assessment for contradictions or unresolved scope. No answers transfer automatically.',route:'Confirm actual manufacturing country, applicant registration, certification route, authority, scope and current recognition where relevant. Direct international manufacturing and FHCB recognition are distinct.',ncr:'Reconcile independent control findings, CAPA effectiveness, and a separately reviewed external/internal NCR register. Unknown or positive open counts block.'};
export function initGates(db){db.exec("CREATE TABLE IF NOT EXISTS uat_gate_evidence(id TEXT PRIMARY KEY,assessment_id TEXT NOT NULL,gate TEXT NOT NULL,author TEXT NOT NULL,title TEXT NOT NULL,body TEXT NOT NULL,sha256 TEXT NOT NULL,created TEXT NOT NULL,FOREIGN KEY(assessment_id) REFERENCES assessments(id));CREATE TABLE IF NOT EXISTS uat_gate_reviews(assessment_id TEXT NOT NULL,gate TEXT NOT NULL,revision INTEGER NOT NULL,rule_hash TEXT NOT NULL,source_hash TEXT NOT NULL,evidence_id TEXT NOT NULL,reviewer TEXT NOT NULL,decision TEXT NOT NULL,rationale TEXT NOT NULL,details TEXT NOT NULL,created TEXT NOT NULL,PRIMARY KEY(assessment_id,gate),FOREIGN KEY(assessment_id) REFERENCES assessments(id),FOREIGN KEY(evidence_id) REFERENCES uat_gate_evidence(id));");}
export function makeGateWorkflow({db,workspace,corpus,actor,event,tx}){
 const dossier=id=>workspace.call('export_assessment_dossier',{id});
 const evidence=(id,gate)=>db.prepare('SELECT * FROM uat_gate_evidence WHERE assessment_id=? AND gate=? ORDER BY created,id').all(id,gate);
 const ev=(id,gate,e)=>db.prepare('SELECT * FROM uat_gate_evidence WHERE assessment_id=? AND gate=? AND id=?').get(id,gate,e);
 const intact=e=>Boolean(e&&hash(e.body)===e.sha256);
 const reviews=id=>db.prepare('SELECT * FROM uat_gate_reviews WHERE assessment_id=?').all(id);
 const controlEvidence=(id,c,e)=>db.prepare('SELECT * FROM uat_evidence WHERE assessment_id=? AND control_id=? AND id=?').get(id,c,e);
 function report(s){
  const p=s.profile,baseline=schemeProfile(p),sourceItems=requiredSources(p).map(item=>({...item,...corpus.inspect(item.id)})),sourceHash=hash(sourceItems);
  const r=new Map(reviews(s.id).map(x=>[x.gate,x]));
  const responses=new Map(s.responses.map(x=>[x.controlId,x]));
  const controlReviews=new Map(db.prepare('SELECT * FROM uat_reviews WHERE assessment_id=?').all(s.id).map(x=>[x.control_id,x]));
  const capas=new Map(db.prepare('SELECT * FROM uat_capa WHERE assessment_id=?').all(s.id).map(x=>[x.control_id,x]));
  const active=!s.ruleSetChanged&&!s.supersededBy&&s.status==='submitted_for_review';
  let supported=0,notApplicableTraining=0,unreviewed=0,unresolved=0,openGaps=0,integrityFailures=0;
  for(const c of s.controls){
   const a=responses.get(c.id),review=controlReviews.get(c.id),capa=capas.get(c.id);
   if(!review||review.revision!==s.revision){unreviewed++;continue}
   if(review.decision==='supported'){
    if(a?.state==='yes'&&a.evidenceIds?.length&&a.evidenceIds.every(e=>intact(controlEvidence(s.id,c.id,e))))supported++;else{unresolved++;integrityFailures++}
   }else if(review.decision==='not_applicable_training'){
    if(c.applicability==='conditional_activity_check_do_not_self_exclude'&&a?.state==='na'&&a.evidenceIds?.length&&a.evidenceIds.every(e=>intact(controlEvidence(s.id,c.id,e))))notApplicableTraining++;else{unresolved++;integrityFailures++}
   }else if(review.decision==='gap'){
    if(capa?.state==='effective'&&capa.reviewer&&capa.reviewer!==capa.author&&intact(controlEvidence(s.id,c.id,capa.evidence_id)))supported++;else{unresolved++;openGaps++}
   }else unresolved++;
  }
  const gate=(id,status,reason,extra={})=>({id,title:titles[id],status,reason,guidance:guidance[id],blocking:!['training_resolved','not_applicable_training'].includes(status),...extra});
  const valid=(k)=>{const x=r.get(k);const latest=db.prepare("SELECT kind FROM uat_events WHERE assessment_id=? AND kind IN ('gate_evidence_recorded','training_gate_reviewed') AND json_extract(payload,'$.gate')=? ORDER BY seq DESC LIMIT 1").get(s.id,k);return latest?.kind==='training_gate_reviewed'&&active&&x?.revision===s.revision&&x.rule_hash===s.ruleHash&&x.source_hash===sourceHash&&x.decision==='training_supported'&&intact(ev(s.id,k,x.evidence_id))};
  const detail=k=>{const x=r.get(k);return x?{...x,details:JSON.parse(x.details),evidenceIntact:intact(ev(s.id,k,x.evidence_id))}:null};
  const pending=reason=>active?reason:s.supersededBy?'Assessment superseded; open the corrected assessment.':s.ruleSetChanged?'Rule snapshot changed; create a corrected assessment.':'Complete responses and submit the assessment before independent gate review.';
  const routeReview=detail('route'),direct=p.route==='foreign'&&routeReview?.details.routeKind==='international_manufacturing';
  const expected=direct?'HAS':p.route==='foreign'&&p.system==='HAS'?'HAS':baseline?.system;
  const consistent=Boolean(baseline&&p.system===expected&&p.application!=='unresolved'&&p.route!=='unresolved');
  const sourceBad=sourceItems.some(x=>['mismatch','error','excluded'].includes(x.integrity));
  const sourceBase=sourceItems.filter(x=>['mpphm-2020','mhms'].includes(x.id)).every(x=>x.integrity==='verified');
  const ncrReview=detail('ncr'),reported=ncrReview?.details.reportedOpenNcrs??null;
  const sitesClear=active&&supported+notApplicableTraining===s.controls.length;
  const routeClear=valid('route')&&p.route!=='unresolved'&&routeReview.details.routeKind!=='authority_referral';
  const gates=[
   gate('source',valid('source')&&!sourceBad&&sourceBase?'training_resolved':'blocking',sourceBad?'Source integrity failure; restore verified local records.':!sourceBase?'Core manual/MHMS files not integrity-verified.':valid('source')?'Training reconciliation reviewed; legal source approval remains outstanding.':pending('Reviewer must reconcile current source inventory and record simulated assumptions.'),{sourceItems,sourceFingerprint:sourceHash,review:detail('source')}),
   gate('site',sitesClear?'training_resolved':'blocking',sitesClear?'Every candidate control is independently supported, effectively retested or explicitly conditional and reviewed as not applicable in training.':pending(supported+' of '+s.controls.length+' controls independently supported in training; '+notApplicableTraining+' reviewed conditional N/A; '+unreviewed+' unreviewed, '+unresolved+' unresolved.'),{supported,notApplicableTraining,resolved:supported+notApplicableTraining,total:s.controls.length,unreviewed,unresolved,integrityFailures}),
   gate('system',consistent&&valid('system')?'training_resolved':'blocking',!consistent?'Correct category/activity, declared system and route/application scope; no downgrade or unresolved classification.':valid('system')?'Candidate profile independently reconciled for training.':pending('Baseline matches; reviewer scope evidence and confirmation required.'),{expectedSystem:expected??null,baseline:baseline??null,conflict:!consistent,review:detail('system')}),
   gate('route',routeClear?(p.route==='domestic'?'not_applicable_training':'training_resolved'):'blocking',routeClear?(p.route==='domestic'?'Domestic scope reviewed; foreign pathway not applicable to this training assessment.':'Specific simulated foreign route reviewed; actual authority recognition/approval still required.'):pending(p.route==='unresolved'?'Resolve country and application route first.':'Record manufacturing country, authority and exact route evidence.'),{review:routeReview,route:p.route}),
   gate('ncr',valid('ncr')&&reported===0&&sitesClear?'training_resolved':'blocking',valid('ncr')&&reported===0&&sitesClear?'Zero reported open NCRs independently reconciled; every control resolved in training.':pending('NCR register requires independent review; '+openGaps+' unresolved reviewed gaps, '+unreviewed+' unreviewed controls, '+(reported===null?'reported blocking count unknown':reported+' reported blocking NCRs')+'.'),{reportedOpenNcrs:reported,openReviewedGaps:openGaps,unreviewed,unresolved,review:ncrReview})
  ];
  for(const g of gates){if(g.id!=='site')g.evidence=evidence(s.id,g.id).map(e=>({...e,integrity:intact(e)}));g.legalStatus='not_independently_qualified_for_regulatory_use';}
  return {id:s.id,revision:s.revision,ruleHash:s.ruleHash,profile:p,supersededBy:s.supersededBy??null,assessmentStatus:s.status,ruleSetChanged:s.ruleSetChanged,gates,blockingCount:gates.filter(g=>g.blocking).length,level:gates.every(g=>!g.blocking)?'INTERNAL_TRAINING_GATES_RESOLVED':'HOLD_FOR_GATE_RESOLUTION',verifiedLegalCompliance:false,authorityDecision:'not_awarded',legalReleaseBlocked:true,notice:'Synthetic UAT gate resolution only. Actual legal reconciliation, licensing, official authority decisions and genuine site evidence remain outside this workflow.'};
 }
 function call(name,a){
  if(name==='get_readiness_gates')return report(dossier(a.id));
  if(a.confirm!==true)throw Error('Explicit confirmation required');
  if(name==='record_gate_evidence')return tx(()=>{if(actor.role!=='applicant')throw Error('Applicant role required');const s=dossier(a.id);if(s.ruleSetChanged||s.supersededBy)throw Error('Current assessment required');if(!a.title.trim()||!a.text.trim())throw Error('Nonempty evidence required');if(evidence(a.id,a.gate).length>=30)throw Error('Gate evidence limit reached');const id=randomUUID(),digest=hash(a.text),created=new Date().toISOString();db.prepare('INSERT INTO uat_gate_evidence VALUES(?,?,?,?,?,?,?,?)').run(id,a.id,a.gate,actor.id,a.title,a.text,digest,created);event(a.id,'gate_evidence_recorded',{gate:a.gate,id,sha256:digest});return {id,sha256:digest,status:'synthetic_gate_evidence_recorded'}});
  if(name==='review_readiness_gate')return tx(()=>{if(actor.role!=='reviewer')throw Error('Independent reviewer role required');const s=dossier(a.id);if(s.status!=='submitted_for_review'||s.ruleSetChanged||s.supersededBy||s.revision!==a.revision)throw Error('Current submitted assessment revision required');if(a.simulationAcknowledged!==true||!a.rationale.trim())throw Error('Confirm synthetic review and record rationale');const e=ev(a.id,a.gate,a.evidenceId);if(!intact(e)||e.author===actor.id)throw Error('Independent, intact gate evidence required');const current=report(s),p=s.profile,baseline=schemeProfile(p),source=current.gates[0],route=current.gates[3].review?.details;
   const details={simulationAcknowledged:true};
   if(a.gate==='source'&&a.decision==='training_supported'){if(source.sourceItems.some(x=>['error','mismatch','excluded'].includes(x.integrity))||source.sourceItems.filter(x=>['mpphm-2020','mhms'].includes(x.id)).some(x=>x.integrity!=='verified'))throw Error('Restore integrity-verified core source files before review');details.sourceItems=source.sourceItems;details.legalReviewPending=true;}
   if(a.gate==='system'&&a.decision==='training_supported'){const expected=p.route==='foreign'&&(route?.routeKind==='international_manufacturing'||p.system==='HAS')?'HAS':baseline?.system;if(!baseline||p.system!==expected||p.application==='unresolved'||p.route==='unresolved')throw Error('Correct the inconsistent or unresolved profile first');details.expectedSystem=expected;}
   if(a.gate==='route'){if(!a.routeKind||!a.manufacturingCountry?.trim()||!a.authorityReference?.trim())throw Error('Route, manufacturing country and authority reference required');Object.assign(details,{routeKind:a.routeKind,manufacturingCountry:a.manufacturingCountry,authorityReference:a.authorityReference,malaysiaRegistered:a.malaysiaRegistered??null});if(a.decision==='training_supported'){
    const malaysia=/^malaysia$/i.test(a.manufacturingCountry.trim());
    if(p.route==='unresolved'||(p.route==='domestic'&&(!malaysia||a.routeKind!=='domestic_scope'))||(p.route==='foreign'&&(malaysia||a.routeKind==='domestic_scope'||a.routeKind==='authority_referral')))throw Error('Route does not resolve declared manufacturing scope');
    if(a.routeKind==='international_manufacturing'&&(!internationalSchemes.includes(p.scheme)||p.system!=='HAS'||a.malaysiaRegistered!==true))throw Error('Published direct international manufacturing route: eligible product scheme, HAS and Malaysia-registered applicant required; otherwise obtain authority direction');
    if(a.routeKind==='foreign_abattoir'&&p.scheme!=='slaughterhouse')throw Error('Abattoir route requires slaughterhouse scope');
    if(a.routeKind==='recognized_fhcb'&&!internationalSchemes.includes(p.scheme))throw Error('Foreign-body product recognition does not resolve this scheme; obtain specific authority direction, or use the abattoir route where appropriate');
   }}
   if(a.gate==='ncr'){if(!Number.isInteger(a.reportedOpenNcrs))throw Error('Explicit reported blocking NCR count required');details.reportedOpenNcrs=a.reportedOpenNcrs;if(a.decision==='training_supported'&&(a.reportedOpenNcrs!==0||current.gates[1].blocking))throw Error('Resolve all reviewed control gaps and reconcile a zero open blocking NCR register before clearance');const prior=current.gates[4].review;if(a.decision==='training_supported'&&prior?.details.reportedOpenNcrs>0&&prior.evidence_id===e.id)throw Error('New NCR closure evidence required after a positive blocking count');}
   db.prepare('INSERT INTO uat_gate_reviews VALUES(?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(assessment_id,gate) DO UPDATE SET revision=excluded.revision,rule_hash=excluded.rule_hash,source_hash=excluded.source_hash,evidence_id=excluded.evidence_id,reviewer=excluded.reviewer,decision=excluded.decision,rationale=excluded.rationale,details=excluded.details,created=excluded.created').run(a.id,a.gate,s.revision,s.ruleHash,source.sourceFingerprint,e.id,actor.id,a.decision,a.rationale,JSON.stringify(details),new Date().toISOString());
   event(a.id,'training_gate_reviewed',{gate:a.gate,decision:a.decision,evidenceId:e.id,revision:s.revision,rationale:a.rationale,details});return report(s);
  });
  throw Error('Unknown gate action');
 }
 return {call};
}
export const routeResearch={internationalManufacturing:'https://www.halal.gov.my/index.php?content_id=202312216583f5b3aa5d9&data=bW9kdWxlcy9jb250ZW50X2RldGFpbHM7Ozs%3D&page_title=News',foreignRecognition:'https://www.malaysia.gov.my/en/digital-services/foreign-halal-certification-body-recognition-application',circularRegister:'https://www.halal.gov.my/'};
