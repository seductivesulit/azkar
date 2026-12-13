import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { homedir } from 'node:os';
import { randomUUID, createHash } from 'node:crypto';
import { invoke, toolList } from './engine.mjs';
import { profiles, catalogue, schemeProfile } from './scheme-depth.mjs';
export const defaultDb=join(process.env.LOCALAPPDATA||homedir(), 'AZKAR-MCP', 'workspace.sqlite');
const now=()=>new Date().toISOString();
const hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const parse=JSON.parse;
const idSchema={type:'string',pattern:'^[a-f0-9-]{36}$'};
const revision={type:'integer',minimum:1,maximum:1000000};
const str=(n=120)=>({type:'string',minLength:1,maxLength:n});
const obj=(properties,required=Object.keys(properties))=>({type:'object',properties,required,additionalProperties:false});
const profileSchema=toolList.find(t=>t.name==='start_readiness_assessment').inputSchema.properties.profile;
const answerSchema=toolList.find(t=>t.name==='score_readiness_assessment').inputSchema.properties.answers.items;
const page={type:'integer',minimum:0,maximum:10000};
export const workspaceTools=[
 ['open_workspace','Open the local training workspace and available scheme profiles.',obj({}),false],
 ['create_assessment','Create a persistent, synthetic/local self-assessment. Explicit confirmation required.',obj({profile:profileSchema,confirm:{type:'boolean'}}),true],
 ['list_assessments','List saved local assessments with pagination.',obj({offset:page},[]),false],
 ['get_assessment','Resume a saved local assessment, with a page of controls and responses.',obj({id:idSchema,offset:page},['id']),false],
 ['save_assessment_answer','Save one local assessment response using optimistic revision checking. Evidence IDs remain declarations.',obj({id:idSchema,revision,answer:answerSchema,confirm:{type:'boolean'}}),true],
 ['submit_assessment_for_review','Freeze a local assessment for independent review. This does not approve or certify.',obj({id:idSchema,revision,confirm:{type:'boolean'}}),true],
 ['get_assessment_actions','Retrieve tailored remediation and candidate learning links for a saved assessment.',obj({id:idSchema,offset:page},['id']),false],
 ['export_assessment_dossier','Return a complete local assessment snapshot with event history; contains unverified declarations only.',obj({id:idSchema}),false],
 ['practice_control','Retrieve a control-specific practical exercise and evidence checklist.',obj({profile:profileSchema,controlId:str(60)}),false]
].map(([name,description,inputSchema,mutates])=>({name,description,inputSchema,annotations:{readOnlyHint:!mutates,destructiveHint:false,idempotentHint:!mutates,openWorldHint:false}}));
export function makeWorkspace(file=defaultDb){
 if(file!==':memory:')mkdirSync(dirname(file),{recursive:true});
 const db=new DatabaseSync(file);
 db.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;');
 if(file!==':memory:')db.exec('PRAGMA journal_mode=WAL;');
 db.exec("CREATE TABLE IF NOT EXISTS assessments(id TEXT PRIMARY KEY,profile TEXT NOT NULL,controls TEXT NOT NULL,rule_hash TEXT NOT NULL,revision INTEGER NOT NULL,status TEXT NOT NULL,created TEXT NOT NULL,updated TEXT NOT NULL);CREATE TABLE IF NOT EXISTS answers(assessment_id TEXT NOT NULL,control_id TEXT NOT NULL,answer TEXT NOT NULL,PRIMARY KEY(assessment_id,control_id),FOREIGN KEY(assessment_id) REFERENCES assessments(id));CREATE TABLE IF NOT EXISTS events(seq INTEGER PRIMARY KEY AUTOINCREMENT,assessment_id TEXT NOT NULL,revision INTEGER NOT NULL,kind TEXT NOT NULL,payload TEXT NOT NULL,at TEXT NOT NULL,FOREIGN KEY(assessment_id) REFERENCES assessments(id));");
 const row=id=>{const r=db.prepare('SELECT * FROM assessments WHERE id=?').get(id);if(!r)throw Error('Assessment not found');return r};
 const answers=id=>db.prepare('SELECT answer FROM answers WHERE assessment_id=? ORDER BY control_id').all(id).map(r=>parse(r.answer));
 const event=(id,rev,kind,payload)=>db.prepare('INSERT INTO events(assessment_id,revision,kind,payload,at) VALUES(?,?,?,?,?)').run(id,rev,kind,JSON.stringify(payload),now());
 const tx=fn=>{db.exec('BEGIN IMMEDIATE');try{const result=fn();db.exec('COMMIT');return result}catch(e){db.exec('ROLLBACK');throw e}};
 db.exec('CREATE TABLE IF NOT EXISTS assessment_successors(predecessor TEXT PRIMARY KEY,successor TEXT UNIQUE NOT NULL,FOREIGN KEY(predecessor) REFERENCES assessments(id),FOREIGN KEY(successor) REFERENCES assessments(id));');
 const successor=id=>db.prepare('SELECT successor FROM assessment_successors WHERE predecessor=?').get(id)?.successor??null;
 const summary=r=>({id:r.id,supersededBy:successor(r.id),profile:parse(r.profile),revision:r.revision,status:r.status,created:r.created,updated:r.updated,ruleHash:r.rule_hash,controlCount:parse(r.controls).length,declaredCount:answers(r.id).length,verifiedControls:0});
 const snapshot=r=>{const controls=parse(r.controls);const responses=answers(r.id);return {...summary(r),controls,responses,ruleSetChanged:hash(invoke('start_readiness_assessment',{profile:parse(r.profile)}).controls)!==r.rule_hash,reviewStatus:'not_independently_verified'}};
 const confirm=a=>{if(a.confirm!==true)throw Error('Explicit confirmation required')};
 const editable=(r,revision)=>{if(successor(r.id))throw Error('Assessment superseded; open corrected assessment');if(r.revision!==revision)throw Error('Revision conflict; reload assessment');if(r.status!=='draft')throw Error('Assessment frozen for review');if(snapshot(r).ruleSetChanged)throw Error('Rule set changed; create a new assessment and reconcile');};
 const compact=(s,offset=0)=>{const by=new Map(s.responses.map(x=>[x.controlId,x]));return {...Object.fromEntries(Object.entries(s).filter(([k])=>!['controls','responses'].includes(k))),offset,nextOffset:offset+12<s.controls.length?offset+12:null,controls:s.controls.slice(offset,offset+12).map(c=>({...c,response:by.get(c.id)||null}))}};
 function call(name,a){
  switch(name){
   case 'open_workspace':return {version:'0.3.0',mode:'local_single_operator_training',schemes:Object.entries(profiles).map(([scheme,variants])=>({scheme,profiles:variants,sectorControls:catalogue[scheme].rows.length})),notice:'Use synthetic or authorized local training data only. No tenant or regulatory approval.'};
   case 'create_assessment':return tx(()=>{confirm(a);const assessment=invoke('start_readiness_assessment',{profile:a.profile});const id=randomUUID(),t=now(),controls=assessment.controls;db.prepare('INSERT INTO assessments VALUES(?,?,?,?,?,?,?,?)').run(id,JSON.stringify(a.profile),JSON.stringify(controls),hash(controls),1,'draft',t,t);event(id,1,'created',{controlCount:controls.length});return compact(snapshot(row(id)))});
   case 'correct_training_profile':return tx(()=>{confirm(a);const old=row(a.id);if(successor(old.id)||old.revision!==a.revision)throw Error('Assessment changed or superseded');const p=a.profile,baseline=schemeProfile(p);if(!baseline||p.system==='unresolved'||p.route==='unresolved'||p.application==='unresolved'||(p.route==='domestic'&&p.system!==baseline.system)||(p.route==='foreign'&&p.system!==baseline.system&&p.system!=='HAS'))throw Error('Select consistent category, route and management system');const assessment=invoke('start_readiness_assessment',{profile:p});const id=randomUUID(),t=now(),controls=assessment.controls;db.prepare('INSERT INTO assessments VALUES(?,?,?,?,?,?,?,?)').run(id,JSON.stringify(p),JSON.stringify(controls),hash(controls),1,'draft',t,t);db.prepare('INSERT INTO assessment_successors VALUES(?,?)').run(old.id,id);event(old.id,old.revision,'superseded_by_corrected_profile',{successor:id});event(id,1,'created_from_corrected_profile',{predecessor:old.id,controlCount:controls.length});return compact(snapshot(row(id)))});
   case 'list_assessments':{const offset=a.offset??0;const rows=db.prepare('SELECT * FROM assessments ORDER BY created DESC,id LIMIT 21 OFFSET ?').all(offset);return {items:rows.slice(0,20).map(summary),nextOffset:rows.length>20?offset+20:null};}
   case 'get_assessment':return compact(snapshot(row(a.id)),a.offset??0);
   case 'save_assessment_answer':return tx(()=>{confirm(a);const r=row(a.id);editable(r,a.revision);const p=parse(r.profile);invoke('score_readiness_assessment',{profile:p,answers:[a.answer]});db.prepare('INSERT INTO answers VALUES(?,?,?) ON CONFLICT(assessment_id,control_id) DO UPDATE SET answer=excluded.answer').run(a.id,a.answer.controlId,JSON.stringify(a.answer));const rev=r.revision+1;db.prepare('UPDATE assessments SET revision=?,updated=? WHERE id=?').run(rev,now(),a.id);event(a.id,rev,'answer_saved',{controlId:a.answer.controlId,state:a.answer.state});return summary(row(a.id))});
   case 'submit_assessment_for_review':return tx(()=>{confirm(a);const r=row(a.id);editable(r,a.revision);const s=snapshot(r);if(s.responses.length!==s.controls.length)throw Error('Respond to every candidate control before submission; N/A remains unresolved');const rev=r.revision+1;db.prepare("UPDATE assessments SET revision=?,status='submitted_for_review',updated=? WHERE id=?").run(rev,now(),a.id);event(a.id,rev,'submitted',{verifiedControls:0});return summary(row(a.id))});
   case 'get_assessment_actions':{const s=snapshot(row(a.id));if(s.ruleSetChanged)throw Error('Rule set changed; reconcile snapshot first');const p=s.profile;const plan=invoke('generate_capa_plan',{profile:p,answers:s.responses});const offset=a.offset??0;return {id:a.id,revision:s.revision,status:'proposed_not_approved',total:plan.tasks.length,tasks:plan.tasks.slice(offset,offset+12),nextOffset:offset+12<plan.tasks.length?offset+12:null,learning:invoke('generate_learning_pathway',{profile:p,answers:s.responses})};}
   case 'export_assessment_dossier':{const s=snapshot(row(a.id));return {...s,events:db.prepare('SELECT seq,revision,kind,payload,at FROM events WHERE assessment_id=? ORDER BY seq').all(a.id).map(e=>({...e,payload:parse(e.payload)})),statusNotice:'Training dossier; no certification or verified compliance decision'};}
   case 'practice_control':{const c=invoke('explain_requirement',a);return {control:c,objective:'Demonstrate '+c.title.toLowerCase(),exercise:c.practicalTest||'Review the stated evidence and explain any unresolved gaps.',checklist:[c.expectedEvidence,'Match actual site, activity and affected transaction','Identify source version and unresolved applicability','Document exceptions and obtain independent review'],rubric:[{score:0,criterion:'No supporting record or unsupported conclusion'},{score:1,criterion:'Identifies expected evidence and gaps'},{score:2,criterion:'Reconciles evidence to actual scope and explains limitations'},{score:3,criterion:'Demonstrates practical verification and records authorized escalation'}],status:'authored_training_exercise_not_accredited'};}
   default:throw Error('Unknown workspace tool');
  }
 }
 return {call,close:()=>db.close()};
}
