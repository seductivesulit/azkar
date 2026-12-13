import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {makeCorpus} from './corpus.mjs';
const dir=mkdtempSync(join(tmpdir(),'azkar-corpus-'));
try{
 const body='===== PDF PAGE 1 =====\nSynthetic training warehouse segregation evidence.';
 const record={id:'sample',title:'Synthetic warehouse training',kind:'training',sha256:createHash('sha256').update(body).digest('hex'),bytes:Buffer.byteLength(body),reviewStatus:'pending-review'};
 writeFileSync(join(dir,'manifest.json'),JSON.stringify([record,{...record,id:'licensed',kind:'standard-review'},{...record,id:'old',reviewStatus:'superseded'}]));
 writeFileSync(join(dir,'sample.txt'),body);
 const disabled=makeCorpus({directory:dir,allowText:false});
 assert.equal(disabled.call('list_authorized_sources',{}).total,1);
 assert.throws(()=>disabled.call('retrieve_source_passages',{query:'warehouse',confirm:true}));
 const c=makeCorpus({directory:dir,allowText:true});
 assert.throws(()=>c.call('retrieve_source_passages',{query:'warehouse',confirm:false}));
 assert.equal(c.call('retrieve_source_passages',{query:'warehouse',confirm:true}).results[0].source.id,'sample');
 assert.equal(c.call('read_training_section',{sourceId:'sample',confirm:true}).text,body);
 assert.throws(()=>c.call('read_training_section',{sourceId:'licensed',confirm:true}));
 writeFileSync(join(dir,'sample.txt'),body+'!');
 assert.throws(()=>c.call('read_training_section',{sourceId:'sample',confirm:true}));
 console.log('PASS corpus permission, exclusion, metadata, retrieval, source integrity');
}finally{rmSync(dir,{recursive:true,force:true})}
