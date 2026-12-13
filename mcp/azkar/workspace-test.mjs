import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { makeWorkspace } from './workspace.mjs';
const dir=mkdtempSync(join(tmpdir(),'azkar-mcp-'));
try{
 const db=join(dir,'synthetic.sqlite');
 let w=makeWorkspace(db);
 const profile={scheme:'logistics',site:'Synthetic warehouse',route:'domestic',system:'HAS',application:'first',category:'medium_large',subcategory:'warehouse'};
 assert.throws(()=>w.call('create_assessment',{profile,confirm:false}));
 const a=w.call('create_assessment',{profile,confirm:true});
 assert.equal(a.controlCount,52);assert.equal(a.controls.length,12);assert.equal(a.nextOffset,12);
 const answer={controlId:a.controls[0].id,state:'na',evidenceIds:[]};
 assert.throws(()=>w.call('save_assessment_answer',{id:a.id,revision:1,answer,confirm:false}));
 const b=w.call('save_assessment_answer',{id:a.id,revision:1,answer,confirm:true});
 assert.equal(b.revision,2);
 assert.throws(()=>w.call('save_assessment_answer',{id:a.id,revision:1,answer,confirm:true}));
 assert.throws(()=>w.call('submit_assessment_for_review',{id:a.id,revision:2,confirm:true}));
 w.close();w=makeWorkspace(db);
 assert.equal(w.call('get_assessment',{id:a.id}).controls[0].response.state,'na');
 const dossier=w.call('export_assessment_dossier',{id:a.id});assert.equal(dossier.events.length,2);assert.equal(dossier.verifiedControls,0);
 let rev=2;
 for(const c of dossier.controls.slice(1)){rev=w.call('save_assessment_answer',{id:a.id,revision:rev,answer:{controlId:c.id,state:'unknown'},confirm:true}).revision;}
 const done=w.call('submit_assessment_for_review',{id:a.id,revision:rev,confirm:true});
 assert.equal(done.status,'submitted_for_review');
 assert.throws(()=>w.call('save_assessment_answer',{id:a.id,revision:done.revision,answer,confirm:true}));
 assert.equal(w.call('get_assessment_actions',{id:a.id}).total,52);
 assert(w.call('practice_control',{profile,controlId:'SC-WAREHOUSE-PUTAWAY'}).rubric.length===4);
 w.close();console.log('PASS persistent local workspace, revision conflicts, N/A, freeze, export, learning exercise');
}finally{rmSync(dir,{recursive:true,force:true});}
