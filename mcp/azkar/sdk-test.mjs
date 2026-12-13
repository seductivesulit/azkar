import assert from 'node:assert/strict';
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';
const c=new Client({name:'azkar-qualification',version:'1.0.0'});
await c.connect(new StdioClientTransport({command:process.execPath,args:[new URL('./sdk-server.mjs',import.meta.url).pathname.replace(/^\/([A-Za-z]:)/,'$1').replaceAll('%20',' ')],env:{...process.env,AZKAR_MCP_TEST_DB:':memory:'}}));
try{
 const ts=await c.listTools();assert.equal(ts.tools.length,25);
 const w=await c.callTool({name:'open_workspace',arguments:{}});assert.equal(w.structuredContent.schemes.length,9);
 const a=await c.callTool({name:'create_assessment',arguments:{profile:{scheme:'logistics',site:'Synthetic',route:'domestic',system:'HAS',application:'first',category:'medium_large',subcategory:'warehouse'},confirm:true}});assert.equal(a.structuredContent.controlCount,52);
 const r=await c.readResource({uri:'ui://azkar/workspace.html'});assert(r.contents[0].text.includes('AZKAR'));
 const metadata=await c.callTool({name:'list_authorized_sources',arguments:{}});assert.equal(typeof metadata.structuredContent.configured,'boolean');
 const lessons=await c.callTool({name:'list_scheme_lessons',arguments:{}});assert.equal(lessons.structuredContent.items.length,9);
 const p=await c.listPrompts();assert(p.prompts.some(x=>x.name==='readiness-review'));
 console.log('PASS official SDK client: 25 tools, workspace, assessment, UI resource, corpus, lessons, prompt');
}finally{await c.close();}
