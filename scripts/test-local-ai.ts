import assert from "node:assert/strict";
import {askLocalModel} from "../src/lib/domain/azkar-local-ai";
async function main(){
 const content=JSON.stringify({title:"Evidence",summary:"Check the source.",sections:[{heading:"Source",paragraphs:["Review [1]."],bullets:[],references:[1]}],table:{heading:"",columns:[],rows:[]},actions:[],uncertainties:[],followUp:[]});
 const mock:typeof fetch=async(url,init)=>{assert.equal(url,"http://127.0.0.1:11434/api/chat");assert.equal(init?.redirect,"error");const b=JSON.parse(String(init?.body));assert.equal(b.think,false);assert.equal(b.stream,false);assert.equal(b.model,"qwen3:4b");assert(b.format.properties.sections);return new Response(JSON.stringify({done:true,done_reason:"stop",message:{content},prompt_eval_count:12,eval_count:20}));};
 const r=await askLocalModel("qwen3:4b","system","question",1,mock);assert.equal(r.structured.title,"Evidence");assert.deepEqual(r.usage,{promptTokens:12,completionTokens:20});
 await assert.rejects(askLocalModel("qwen3:4b","system","question",0,mock));
 await assert.rejects(askLocalModel("qwen3:4b","system","question",1,async()=>new Response(JSON.stringify({done:true,done_reason:"length",message:{content}}))));
 await assert.rejects(askLocalModel("qwen3:4b","system","question",1,async()=>new Response(JSON.stringify({done:true,message:{content:"not JSON"}}))));
 console.log("PASS local native Ollama schema, bounded citations, and failure handling");
}
main().catch(e=>{console.error(e);process.exitCode=1;});
