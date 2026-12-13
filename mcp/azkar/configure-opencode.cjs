async function main(){
const {default:fs}=await import('node:fs'), {default:path}=await import('node:path'), {default:assert}=await import('node:assert/strict');
const {createRequire}=await import('node:module');
const [config,typescriptRoot,corpusDirectory]=process.argv.slice(2);
if(!config||!typescriptRoot||!corpusDirectory)throw Error('Usage: node configure-opencode.cjs <config.jsonc> <repo with TypeScript> <authorized corpus directory>');
const ts=createRequire(path.join(typescriptRoot,'package.json'))('typescript');
const source=fs.readFileSync(config,'utf8');
function parse(s){const r=ts.parseConfigFileTextToJson(config,s);if(r.error)throw Error('Invalid JSONC');return r.config;}
const before=parse(source);
const tree=ts.parseJsonText(config,source),root=tree.statements[0]?.expression;
function prop(o,k){return o?.properties?.find(p=>p.name?.text===k)?.initializer;}
const servers=prop(prop(root,'mcp'),'servers'),azkar=prop(servers,'azkar');
if(!azkar||!ts.isObjectLiteralExpression(azkar))throw Error('Existing AZKAR entry required; no change made');
const previous=before.mcp.servers.azkar;
if(previous.type!=='local'||!Array.isArray(previous.command)||!previous.command.some(x=>typeof x==='string'&&/[/\\]azkar[/\\](stdio|sdk-server)\.mjs$/i.test(x)))throw Error('Existing AZKAR entry not recognized; no change made');
if(!fs.existsSync(path.join(__dirname,'dist','workspace.html'))||!fs.existsSync(path.join(__dirname,'node_modules','@modelcontextprotocol','server','package.json')))throw Error('Build and install SDK first');
const directory=fs.realpathSync(corpusDirectory);
if(!fs.existsSync(path.join(directory,'manifest.json')))throw Error('Authorized corpus manifest missing');
const entry={...previous,command:[process.execPath,path.join(__dirname,'sdk-server.mjs')],environment:{...(previous.environment||{}),AZKAR_MCP_CORPUS_DIR:directory,AZKAR_MCP_ALLOW_SOURCE_TEXT:'0'}};
if(JSON.stringify(previous)===JSON.stringify(entry)){console.log('AZKAR SDK already configured');process.exit(0)}
const updated=source.slice(0,azkar.getStart(tree))+JSON.stringify(entry,null,2).replace(/\n/g,'\n      ')+source.slice(azkar.end);
const after=parse(updated);assert.deepEqual(after.mcp.servers.azkar,entry);after.mcp.servers.azkar=previous;assert.deepEqual(after,before);
const backup=config+'.azkar-sdk-backup-'+Date.now();
fs.copyFileSync(config,backup,fs.constants.COPYFILE_EXCL);
const tmp=config+'.azkar-tmp-'+process.pid;
fs.writeFileSync(tmp,updated,{flag:'wx'});
try{if(fs.readFileSync(config,'utf8')!==source)throw Error('Config changed during edit');fs.renameSync(tmp,config)}finally{if(fs.existsSync(tmp))fs.unlinkSync(tmp)}
console.log('AZKAR official SDK configured; corpus metadata only. Backup: '+backup);

}
main().catch(e=>{console.error(e.message);process.exitCode=1});
