import { build } from 'esbuild';
import { readFileSync,writeFileSync,mkdirSync } from 'node:fs';
const result=await build({entryPoints:[new URL('./workspace-app.mjs',import.meta.url).pathname.replace(/^\/([A-Za-z]:)/,'$1').replaceAll('%20',' ')],bundle:true,write:false,platform:'browser',format:'esm',target:'es2022',minify:true});
const template=readFileSync(new URL('./workspace-template.html',import.meta.url),'utf8');
mkdirSync(new URL('./dist/',import.meta.url),{recursive:true});
writeFileSync(new URL('./dist/workspace.html',import.meta.url),template.replace('<!--BUNDLE-->',()=>'<script type="module">'+result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'</script>'));
console.log('Built self-contained workspace UI');
