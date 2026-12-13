import {DatabaseSync} from 'node:sqlite';
import {createHash,randomUUID} from 'node:crypto';
import {mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {makeWorkspace,workspaceTools} from './workspace.mjs';
import {makeCorpus,corpusTools} from './corpus.mjs';
import {invoke,toolList} from './engine.mjs';
import {fromJsonSchema} from '@modelcontextprotocol/server';
import {lessonCall,lessonTools} from './learning-depth.mjs';
import {gateTools,initGates,makeGateWorkflow} from './gate-workflow.mjs';
const now=()=>new Date().toISOString();
const sha=text=>createHash('sha256').update(text).digest('hex');
const obj=(properties,required=Object.keys(properties))=>({type:'object',properties,required,additionalProperties:false});
const str=(maxLength=1000)=>({type:'string',minLength:1,maxLength});
const id={type:'string',pattern:'^[a-f0-9-]{36}$'};
const reviewTools=[
 {name:'record_training_evidence',inputSchema:obj({id,controlId:str(60),title:str(120),text:str(4000),confirm:{type:'boolean'}})},
 {name:'list_training_evidence',inputSchema:obj({id,controlId:str(60)},['id'])},
 {name:'review_training_control',inputSchema:obj({id,controlId:str(60),decision:{type:'string',enum:['supported','gap','applicability_review_required','not_applicable_training']},rationale:str(2000),confirm:{type:'boolean'}})},
 {name:'list_training_reviews',inputSchema:obj({id})},
 {name:'save_training_capa',inputSchema:obj({id,controlId:str(60),rootCause:str(1200),action:str(1200),retestEvidenceId:id,confirm:{type:'boolean'}})},
 {name:'review_training_capa',inputSchema:obj({id,controlId:str(60),decision:{type:'string',enum:['effective','changes_required']},rationale:str(1200),confirm:{type:'boolean'}})}
];
const tools=new Map([...toolList,...workspaceTools,...corpusTools,...reviewTools,...lessonTools,...gateTools,{name:'correct_training_profile',inputSchema:obj({id,revision:{type:'integer',minimum:1},profile:workspaceTools.find(t=>t.name==='create_assessment').inputSchema.properties.profile,confirm:{type:'boolean'}})},{name:'list_scheme_learning_progress',inputSchema:obj({})}].map(t=>[t.name,fromJsonSchema(t.inputSchema)]));
const writes=new Set(['create_assessment','save_assessment_answer','submit_assessment_for_review','record_training_evidence','save_training_capa','record_gate_evidence','correct_training_profile']);
const reviewWrites=new Set(['review_training_control','review_training_capa','review_readiness_gate']);
function check(name,args){
 const schema=tools.get(name);if(!schema)throw Error('Unknown tool');
 // SDK Standard Schema validation covers the original tool input contract.
 const result=schema['~standard'].validate(args);
 if(result instanceof Promise)throw Error('Unexpected async validation');
 if(result.issues)throw Error('Invalid tool arguments');
 return result.value;
}
export function makeInternalService({directory,corpusDirectory}){
 const openStores=new Map();
 mkdirSync(directory,{recursive:true});
 const corpus=makeCorpus({directory:corpusDirectory,allowText:false});
 function tenantStore(tenant){
  if(!['tenant-a','tenant-b'].includes(tenant))throw Error('Invalid tenant');
  if(openStores.has(tenant))return openStores.get(tenant);
  const path=join(directory,tenant+'.sqlite'),workspace=makeWorkspace(path),db=new DatabaseSync(path);
  db.exec("PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS uat_evidence(id TEXT PRIMARY KEY,assessment_id TEXT NOT NULL,control_id TEXT NOT NULL,author TEXT NOT NULL,title TEXT NOT NULL,body TEXT NOT NULL,sha256 TEXT NOT NULL,created TEXT NOT NULL,FOREIGN KEY(assessment_id) REFERENCES assessments(id)); CREATE TABLE IF NOT EXISTS uat_reviews(assessment_id TEXT NOT NULL,control_id TEXT NOT NULL,reviewer TEXT NOT NULL,decision TEXT NOT NULL,rationale TEXT NOT NULL,revision INTEGER NOT NULL,created TEXT NOT NULL,PRIMARY KEY(assessment_id,control_id),FOREIGN KEY(assessment_id) REFERENCES assessments(id)); CREATE TABLE IF NOT EXISTS uat_capa(assessment_id TEXT NOT NULL,control_id TEXT NOT NULL,author TEXT NOT NULL,root_cause TEXT NOT NULL,action TEXT NOT NULL,evidence_id TEXT NOT NULL,state TEXT NOT NULL,reviewer TEXT,review_note TEXT,updated TEXT NOT NULL,PRIMARY KEY(assessment_id,control_id),FOREIGN KEY(assessment_id) REFERENCES assessments(id),FOREIGN KEY(evidence_id) REFERENCES uat_evidence(id)); CREATE TABLE IF NOT EXISTS uat_learning_attempts(id TEXT PRIMARY KEY,actor TEXT NOT NULL,scheme TEXT NOT NULL,version TEXT NOT NULL,score INTEGER NOT NULL,total INTEGER NOT NULL,created TEXT NOT NULL); CREATE TABLE IF NOT EXISTS uat_events(seq INTEGER PRIMARY KEY AUTOINCREMENT,assessment_id TEXT NOT NULL,actor TEXT NOT NULL,kind TEXT NOT NULL,payload TEXT NOT NULL,created TEXT NOT NULL,FOREIGN KEY(assessment_id) REFERENCES assessments(id));");
  initGates(db);
  const store={workspace,db};openStores.set(tenant,store);return store;
 }
 function call(actor,name,input){
  if(!actor||!['applicant','reviewer'].includes(actor.role)||actor.id!==actor.tenant+'-'+actor.role)throw Error('Unauthorized actor');
  const a=check(name,input);
  if(writes.has(name)&&actor.role!=='applicant'||reviewWrites.has(name)&&actor.role!=='reviewer')throw Error('Role not permitted');
  if((writes.has(name)||reviewWrites.has(name))&&a.confirm!==true)throw Error('Explicit confirmation required');
  if(name==='retrieve_source_passages'||name==='read_training_section')throw Error('Source text disabled for internal browser UAT');
  if(name==='list_authorized_sources')return corpus.call(name,a);
  const {workspace,db}=tenantStore(actor.tenant);
  const dossier=id=>workspace.call('export_assessment_dossier',{id});
  const control=(s,c)=>{if(!s.controls.some(x=>x.id===c))throw Error('Control not found');};
  const evidence=(id,c)=>db.prepare('SELECT * FROM uat_evidence WHERE assessment_id=? AND control_id=? ORDER BY created').all(id,c);
  const lookup=(id,c,e)=>db.prepare('SELECT * FROM uat_evidence WHERE assessment_id=? AND control_id=? AND id=?').get(id,c,e);
  const integrity=e=>e&&sha(e.body)===e.sha256;
  const event=(id,kind,payload)=>db.prepare('INSERT INTO uat_events(assessment_id,actor,kind,payload,created) VALUES(?,?,?,?,?)').run(id,actor.id,kind,JSON.stringify(payload),now());
  const tx=fn=>{db.exec('BEGIN IMMEDIATE');try{const r=fn();db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}};
  const gateWorkflow=makeGateWorkflow({db,workspace,corpus,actor,event,tx});
  if((writes.has(name)||reviewWrites.has(name))&&a.id&&name!=='correct_training_profile'&&dossier(a.id).supersededBy)throw Error('Assessment superseded; open corrected assessment');
  if(gateTools.some(t=>t.name===name))return gateWorkflow.call(name,a);
  if(name==='correct_training_profile')return workspace.call(name,a);
  if(name==='list_scheme_learning_progress')return {attempts:db.prepare('SELECT scheme,version,score,total,created FROM uat_learning_attempts WHERE actor=? ORDER BY created DESC LIMIT 100').all(actor.id),formalCompetencyAwarded:false};
  if(lessonTools.some(t=>t.name===name)){const r=lessonCall(name,a);if(name==='grade_scheme_lesson'){db.prepare('INSERT INTO uat_learning_attempts VALUES(?,?,?,?,?,?,?)').run(randomUUID(),actor.id,a.scheme,r.version,r.score,r.total,now());}return r;}
  if(name==='open_workspace')return {...workspace.call(name,a),mode:'internal_synthetic_uat',actor,notice:'Synthetic training only. Independent review does not establish legal compliance.'};
  if(name==='record_training_evidence')return tx(()=>{const s=dossier(a.id);control(s,a.controlId);if(s.ruleSetChanged)throw Error('Rule set changed');if(s.status!=='draft'){const r=db.prepare('SELECT decision FROM uat_reviews WHERE assessment_id=? AND control_id=?').get(a.id,a.controlId);if(!r||r.decision!=='gap')throw Error('Frozen control: only reviewed gaps accept retest evidence');}if(evidence(a.id,a.controlId).length>=20)throw Error('Evidence limit reached');const id=randomUUID(),digest=sha(a.text);db.prepare('INSERT INTO uat_evidence VALUES(?,?,?,?,?,?,?,?)').run(id,a.id,a.controlId,actor.id,a.title,a.text,digest,now());event(a.id,'training_evidence_recorded',{id,controlId:a.controlId,sha256:digest});return {id,sha256:digest,status:'synthetic_evidence_recorded'}});
  if(name==='list_training_evidence'){const s=dossier(a.id);if(a.controlId)control(s,a.controlId);const rows=a.controlId?evidence(a.id,a.controlId):db.prepare('SELECT * FROM uat_evidence WHERE assessment_id=? ORDER BY created LIMIT 200').all(a.id);return {items:rows.map(e=>({...e,integrity:integrity(e)})),status:'synthetic_training_evidence'};}
  if(name==='save_assessment_answer'){const s=dossier(a.id);control(s,a.answer.controlId);const refs=a.answer.evidenceIds??[];if(a.answer.state==='yes'&&!refs.length)throw Error('Record synthetic evidence before affirming a control');for(const e of refs)if(!integrity(lookup(a.id,a.answer.controlId,e)))throw Error('Evidence not found for this tenant, assessment and control');return workspace.call(name,a);}
  if(name==='review_training_control')return tx(()=>{const s=dossier(a.id);control(s,a.controlId);if(s.status!=='submitted_for_review'||s.ruleSetChanged)throw Error('Current submitted snapshot required');const answer=s.responses.find(x=>x.controlId===a.controlId);const refs=answer?.evidenceIds??[];if(a.decision==='supported'&&(answer?.state!=='yes'||!refs.length||refs.some(e=>!integrity(lookup(a.id,a.controlId,e)))))throw Error('Supported training decision requires matching intact evidence and affirmative response');if(a.decision==='not_applicable_training'&&(s.controls.find(c=>c.id===a.controlId)?.applicability!=='conditional_activity_check_do_not_self_exclude'||answer?.state!=='na'||!refs.length||refs.some(e=>!integrity(lookup(a.id,a.controlId,e)))||!a.rationale.trim()))throw Error('Only explicitly conditional candidate activities with an N/A declaration, intact scope evidence and rationale can be independently excluded in training');if(db.prepare('SELECT 1 FROM uat_reviews WHERE assessment_id=? AND control_id=?').get(a.id,a.controlId))throw Error('Review already recorded');db.prepare('INSERT INTO uat_reviews VALUES(?,?,?,?,?,?,?)').run(a.id,a.controlId,actor.id,a.decision,a.rationale,s.revision,now());event(a.id,'training_control_reviewed',{controlId:a.controlId,decision:a.decision});return {decision:a.decision,status:'training_review_recorded',verifiedLegalCompliance:false}});
  if(name==='list_training_reviews'){const s=dossier(a.id);const items=db.prepare('SELECT * FROM uat_reviews WHERE assessment_id=? ORDER BY control_id').all(a.id);const capa=db.prepare('SELECT * FROM uat_capa WHERE assessment_id=? ORDER BY control_id').all(a.id);return {items,capa,total:s.controlCount,reviewed:items.length,supported:items.filter(x=>x.decision==='supported').length,verifiedLegalCompliance:false};}
  if(name==='save_training_capa')return tx(()=>{const s=dossier(a.id);if(s.ruleSetChanged)throw Error('Rule set changed');const r=db.prepare('SELECT * FROM uat_reviews WHERE assessment_id=? AND control_id=?').get(a.id,a.controlId);if(!r||r.decision!=='gap')throw Error('Recorded gap required');const e=lookup(a.id,a.controlId,a.retestEvidenceId);const evidenceEvent=db.prepare("SELECT seq FROM uat_events WHERE assessment_id=? AND kind='training_evidence_recorded' AND json_extract(payload,'$.id')=?").get(a.id,a.retestEvidenceId);const reviewEvent=db.prepare("SELECT seq FROM uat_events WHERE assessment_id=? AND kind='training_control_reviewed' AND json_extract(payload,'$.controlId')=?").get(a.id,a.controlId);if(!integrity(e)||!evidenceEvent||!reviewEvent||evidenceEvent.seq<=reviewEvent.seq)throw Error('New intact retest evidence required after gap review');const old=db.prepare('SELECT state FROM uat_capa WHERE assessment_id=? AND control_id=?').get(a.id,a.controlId);if(old&&old.state!=='changes_required')throw Error('CAPA already submitted or effective');db.prepare("INSERT INTO uat_capa VALUES(?,?,?,?,?,?,'submitted',NULL,NULL,?) ON CONFLICT(assessment_id,control_id) DO UPDATE SET author=excluded.author,root_cause=excluded.root_cause,action=excluded.action,evidence_id=excluded.evidence_id,state='submitted',reviewer=NULL,review_note=NULL,updated=excluded.updated").run(a.id,a.controlId,actor.id,a.rootCause,a.action,a.retestEvidenceId,now());event(a.id,'training_capa_submitted',{controlId:a.controlId,evidenceId:a.retestEvidenceId});return {status:'submitted_for_training_retest'}});
  if(name==='review_training_capa')return tx(()=>{const s=dossier(a.id);if(s.ruleSetChanged)throw Error('Rule set changed');const c=db.prepare('SELECT * FROM uat_capa WHERE assessment_id=? AND control_id=?').get(a.id,a.controlId);if(!c||c.state!=='submitted'||c.author===actor.id||!integrity(lookup(a.id,a.controlId,c.evidence_id)))throw Error('Independent retest with intact evidence required');db.prepare('UPDATE uat_capa SET state=?,reviewer=?,review_note=?,updated=? WHERE assessment_id=? AND control_id=?').run(a.decision,actor.id,a.rationale,now(),a.id,a.controlId);event(a.id,'training_capa_reviewed',{controlId:a.controlId,decision:a.decision});return {status:a.decision,verifiedLegalCompliance:false}});
  if(name==='export_assessment_dossier'){const s=dossier(a.id);return {...s,gateReport:gateWorkflow.call('get_readiness_gates',{id:a.id}),trainingEvidence:db.prepare('SELECT id,control_id,title,sha256,author,created FROM uat_evidence WHERE assessment_id=?').all(a.id),trainingReviews:db.prepare('SELECT * FROM uat_reviews WHERE assessment_id=?').all(a.id),trainingCapa:db.prepare('SELECT * FROM uat_capa WHERE assessment_id=?').all(a.id),trainingEvents:db.prepare('SELECT * FROM uat_events WHERE assessment_id=? ORDER BY seq').all(a.id),verifiedLegalCompliance:false};}
  if(workspaceTools.some(t=>t.name===name))return workspace.call(name,a);
  if(toolList.some(t=>t.name===name))return invoke(name,a);
  throw Error('Unknown tool');
 }
 return {call,close(){for(const s of openStores.values()){s.workspace.close();s.db.close()}openStores.clear()}};
}
