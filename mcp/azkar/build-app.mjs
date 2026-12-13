import {build} from 'esbuild';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('./',import.meta.url));
const template=readFileSync(new URL('./workspace-template.html',import.meta.url),'utf8');
mkdirSync(new URL('./dist/',import.meta.url),{recursive:true});
for(const internal of [false,true]){
 const result=await build({entryPoints:[fileURLToPath(new URL('./workspace-app.mjs',import.meta.url))],bundle:true,write:false,platform:'browser',format:'esm',target:'es2022',minify:true, ...(internal?{alias:{'@modelcontextprotocol/ext-apps':root+'internal-browser-adapter.mjs'}}:{})});
 const output=template.replace('<!--BUNDLE-->',()=>'<script type="module">'+result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'</script>');
 writeFileSync(new URL(internal?'./dist/internal.html':'./dist/workspace.html',import.meta.url),output);
}
console.log('Built MCP App and isolated internal UAT UI');
