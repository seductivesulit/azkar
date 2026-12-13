import { McpServer, fromJsonSchema } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { registerAppTool, registerAppResource, RESOURCE_MIME_TYPE } from '@modelcontextprotocol/ext-apps/server';
import { readFileSync } from 'node:fs';
import { invoke, toolList } from './engine.mjs';
import { makeWorkspace, workspaceTools } from './workspace.mjs';
import { makeCorpus, corpusTools } from './corpus.mjs';
import { lessonCall, lessonTools } from './learning-depth.mjs';
const corpus=makeCorpus();
const store=makeWorkspace(process.env.AZKAR_MCP_TEST_DB||undefined);
const uri='ui://azkar/workspace.html';
const output=fromJsonSchema({type:'object',additionalProperties:true});
const result=(data)=>({content:[{type:'text',text:JSON.stringify(data)}],structuredContent:data});
const failure=e=>({isError:true,content:[{type:'text',text:e instanceof Error?e.message:'Operation failed'}]});
function factory(){
 const server=new McpServer({name:'azkar-enterprise-mcp',version:'0.3.0'});
 for(const t of [...toolList,...workspaceTools,...corpusTools,...lessonTools]){
  const config={description:t.description,inputSchema:fromJsonSchema(t.inputSchema),outputSchema:output,annotations:t.annotations};
  const handler=async a=>{try{return result(workspaceTools.some(x=>x.name===t.name)?store.call(t.name,a):corpusTools.some(x=>x.name===t.name)?corpus.call(t.name,a):lessonTools.some(x=>x.name===t.name)?lessonCall(t.name,a):invoke(t.name,a))}catch(e){return failure(e)}};
  if(t.name==='open_workspace')registerAppTool(server,t.name,{...config,title:'AZKAR assurance workspace',_meta:{ui:{resourceUri:uri}}},handler);
  else server.registerTool(t.name,config,handler);
 }
 registerAppResource(server,'AZKAR workspace',uri,{mimeType:RESOURCE_MIME_TYPE},async()=>({contents:[{uri,mimeType:RESOURCE_MIME_TYPE,text:readFileSync(new URL('./dist/workspace.html',import.meta.url),'utf8')}]}));
 server.registerResource('Operating boundaries','azkar://governance/boundaries',{mimeType:'text/plain'},async()=>({contents:[{uri:'azkar://governance/boundaries',mimeType:'text/plain',text:'Local single-operator training. All rule mappings are provisional; evidence references are not verified. No certificate or approval authority. Never enter confidential data without authorization.'}]}));
 server.registerPrompt('readiness-review',{description:'Guide a structured evidence-based local assessment'},async()=>({messages:[{role:'user',content:{type:'text',text:'Open the AZKAR workspace. Identify the exact scheme, category, site and applicable rules. Request one evidence-backed response per candidate control. Treat N/A and unresolved criteria as review items. Never infer verified compliance. Generate proposed remediation and learning tasks.'}}]}));
 return server;
}
serveStdio(factory);
