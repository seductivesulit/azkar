import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createInternalServer,provision} from './internal-server.mjs';
const dir=mkdtempSync(join(tmpdir(),'azkar-internal-'));
const port=32749,origin='http://127.0.0.1:'+port;
const server=createInternalServer({directory:dir,port});
try{
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',resolve)});
 const {accounts,master}=provision(dir);
 async function login(id){const a=id===master.id?master:accounts.find(a=>a.id===id);const r=await fetch(origin+'/login',{method:'POST',redirect:'manual',headers:{Origin:origin,'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({username:a.id,password:a.password})});assert.equal(r.status,303);return r.headers.get('set-cookie').split(';')[0]}
 async function rpc(cookie,name,args={},fail=false){const r=await fetch(origin+'/api/tool',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json',Cookie:cookie},body:JSON.stringify({name,arguments:args})});assert.equal(r.status,200);const b=await r.json();if(fail){assert.equal(b.isError,true,JSON.stringify(b));return b}assert(!b.isError,JSON.stringify(b));return b.structuredContent}
 const anon=await fetch(origin+'/api/tool',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:'{}'});assert.equal(anon.status,401);
 const applicant=await login('tenant-a-applicant'),reviewer=await login('tenant-a-reviewer'),outsider=await login('tenant-b-reviewer');
 const masterCookie=await login('azkar-master');
 const initial=await rpc(masterCookie,'open_workspace');assert.equal(initial.actor.id,'tenant-a-applicant');assert.equal(initial.actor.masterTest,true);
 async function switchRole(cookie,target){return fetch(origin+'/switch-test-role',{method:'POST',redirect:'manual',headers:{Origin:origin,Cookie:cookie,'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({target})})}
 assert.equal((await switchRole(applicant,'tenant-b-reviewer')).status,403);
 const switched=await switchRole(masterCookie,'tenant-b-reviewer');assert.equal(switched.status,303);
 const newCookie=switched.headers.get('set-cookie').split(';')[0];
 assert.equal((await rpc(newCookie,'open_workspace')).actor.id,'tenant-b-reviewer');
 const revoked=await fetch(origin+'/api/tool',{method:'POST',headers:{Origin:origin,Cookie:masterCookie,'Content-Type':'application/json'},body:JSON.stringify({name:'open_workspace',arguments:{}})});assert.equal(revoked.status,401);
 assert.equal((await switchRole(newCookie,'tenant-c-admin')).status,400);
 console.log('PASS master UAT login, explicit role switching, ordinary-user denial, session rotation');

 const page=await fetch(origin+'/',{headers:{Cookie:applicant}});assert.equal(page.status,200);assert((await page.text()).includes('Halal competency'));
 const csrf=await fetch(origin+'/api/tool',{method:'POST',headers:{Origin:'https://untrusted.example','Content-Type':'application/json',Cookie:applicant},body:'{}'});assert.equal(csrf.status,403);
 const profile={scheme:'logistics',site:'Synthetic internal UAT',route:'domestic',system:'HAS',application:'first',category:'medium_large',subcategory:'warehouse'};
 assert.equal((await rpc(applicant,'open_workspace')).actor.role,'applicant');
 const lessons=await rpc(applicant,'list_scheme_lessons');assert.equal(lessons.items.length,9);
 for(const item of lessons.items){const l=await rpc(applicant,'get_scheme_lesson',{scheme:item.scheme});assert.equal(l.questions.length,5);assert(l.terms.length>=4&&l.flow.length>=6&&l.decision.length>=2);assert(!Object.hasOwn(l,'quiz'));const grade=await rpc(applicant,'grade_scheme_lesson',{scheme:item.scheme,answers:[0,1,2,0,1]});assert.equal(grade.total,5);assert.equal(grade.formalCompetencyAwarded,false);}
 assert.equal((await rpc(applicant,'list_scheme_learning_progress')).attempts.length,9);assert.equal((await rpc(reviewer,'list_scheme_learning_progress')).attempts.length,0);assert.equal((await rpc(outsider,'list_scheme_learning_progress')).attempts.length,0);
 await rpc(reviewer,'create_assessment',{profile,confirm:true},true);
 const a=await rpc(applicant,'create_assessment',{profile,confirm:true});
 await rpc(outsider,'get_assessment',{id:a.id},true);
 const d=await rpc(applicant,'export_assessment_dossier',{id:a.id});const c=d.controls[0],gap=d.controls[1];
 await rpc(applicant,'save_assessment_answer',{id:a.id,revision:1,answer:{controlId:c.id,state:'yes',evidenceIds:['made-up']},confirm:true},true);
 const e=await rpc(applicant,'record_training_evidence',{id:a.id,controlId:c.id,title:'Synthetic control record',text:'Synthetic approved record for training only',confirm:true});
 await rpc(applicant,'save_assessment_answer',{id:a.id,revision:1,answer:{controlId:gap.id,state:'yes',evidenceIds:[e.id]},confirm:true},true);
 let rev=(await rpc(applicant,'save_assessment_answer',{id:a.id,revision:1,answer:{controlId:c.id,state:'yes',evidenceIds:[e.id]},confirm:true})).revision;
 for(const item of d.controls.slice(1))rev=(await rpc(applicant,'save_assessment_answer',{id:a.id,revision:rev,answer:{controlId:item.id,state:'unknown'},confirm:true})).revision;
 await rpc(applicant,'submit_assessment_for_review',{id:a.id,revision:rev,confirm:true});
 await rpc(applicant,'review_training_control',{id:a.id,controlId:c.id,decision:'supported',rationale:'Self-approval attempt',confirm:true},true);
 await rpc(reviewer,'review_training_control',{id:a.id,controlId:gap.id,decision:'supported',rationale:'Missing evidence',confirm:true},true);
 await rpc(reviewer,'review_training_control',{id:a.id,controlId:c.id,decision:'supported',rationale:'Synthetic evidence independently inspected',confirm:true});
 await rpc(reviewer,'review_training_control',{id:a.id,controlId:gap.id,decision:'gap',rationale:'Missing supporting record',confirm:true});
 const retest=await rpc(applicant,'record_training_evidence',{id:a.id,controlId:gap.id,title:'Synthetic retest',text:'Corrected synthetic record and observed test result',confirm:true});
 await rpc(applicant,'save_training_capa',{id:a.id,controlId:gap.id,rootCause:'Missing record',action:'Introduce training control',retestEvidenceId:retest.id,confirm:true});
 await rpc(applicant,'review_training_capa',{id:a.id,controlId:gap.id,decision:'effective',rationale:'Self review',confirm:true},true);
 await rpc(reviewer,'review_training_capa',{id:a.id,controlId:gap.id,decision:'effective',rationale:'Independent synthetic retest',confirm:true});
 const final=await rpc(reviewer,'export_assessment_dossier',{id:a.id});assert.equal(final.verifiedLegalCompliance,false);assert.equal(final.trainingCapa[0].state,'effective');assert.equal(final.trainingReviews.length,2);
 assert.equal((await rpc(outsider,'list_assessments')).items.length,0);
 const logout=await fetch(origin+'/logout',{method:'POST',redirect:'manual',headers:{Origin:origin,Cookie:applicant}});assert.equal(logout.status,303);
 const denied=await fetch(origin+'/api/tool',{method:'POST',headers:{Origin:origin,Cookie:applicant,'Content-Type':'application/json'},body:'{}'});assert.equal(denied.status,401);
 console.log('PASS internal HTTP: authentication, CSRF, tenant isolation, role checks, evidence binding, independent review, CAPA retest, nine-scheme learning, private practice history, logout, no legal approval');
}finally{await new Promise(resolve=>server.close(resolve));rmSync(dir,{recursive:true,force:true})}
