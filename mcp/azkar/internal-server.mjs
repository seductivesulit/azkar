import {createServer} from 'node:http';
import {randomBytes,timingSafeEqual,createHash} from 'node:crypto';
import {mkdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {homedir} from 'node:os';
import {makeInternalService} from './internal-service.mjs';
const defaultDir=join(process.env.LOCALAPPDATA||homedir(),'AZKAR-MCP-UAT');
const token=()=>randomBytes(24).toString('base64url');
const digest=x=>createHash('sha256').update(x).digest();
export function provision(directory=defaultDir){
 mkdirSync(directory,{recursive:true,mode:0o700});
 const file=join(directory,'internal-test-accounts.json');
 if(!existsSync(file)){const accounts=['tenant-a','tenant-b'].flatMap(tenant=>['applicant','reviewer'].map(role=>({id:tenant+'-'+role,tenant,role,password:token()})));try{writeFileSync(file,JSON.stringify({notice:'Synthetic UAT accounts for localhost only. Do not share or reuse passwords.',accounts},null,2)+'\n',{flag:'wx',mode:0o600})}catch(e){if(e.code!=='EEXIST')throw e}}
 const {accounts}=JSON.parse(readFileSync(file,'utf8'));
 if(!Array.isArray(accounts)||accounts.length!==4||new Set(accounts.map(a=>a.id)).size!==4||accounts.some(a=>!['tenant-a','tenant-b'].includes(a.tenant)||!['applicant','reviewer'].includes(a.role)||a.id!==a.tenant+'-'+a.role||typeof a.password!=='string'||a.password.length<32))throw Error('Invalid UAT accounts');
 const masterFile=join(directory,'master-test-account.json');
 if(!existsSync(masterFile)){try{writeFileSync(masterFile,JSON.stringify({id:'azkar-master',password:token(),notice:'Local synthetic UAT only'},null,2)+'\n',{flag:'wx',mode:0o600})}catch(e){if(e.code!=='EEXIST')throw e}}
 const master=JSON.parse(readFileSync(masterFile,'utf8'));
 if(master.id!=='azkar-master'||typeof master.password!=='string'||master.password.length<32)throw Error('Invalid master test account');
 return {file,accounts,master,masterFile};
}
const loginPage=String.raw`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>AZKAR | Internal UAT</title><style>body{font:16px/1.5 system-ui,sans-serif;background:#eef4f0;color:#18342b;display:grid;place-items:center;min-height:95vh;margin:0}main{width:min(440px,90vw);background:white;padding:28px;box-sizing:border-box;border:1px solid #ceded5;border-radius:14px}h1{font-size:26px}label{display:block;margin-top:14px;font-weight:600}input,button{font:inherit;box-sizing:border-box;width:100%;padding:10px;border-radius:7px;border:1px solid #a8c0b4}button{background:#176c57;color:white;margin-top:18px;cursor:pointer}small{color:#526961}input:focus,button:focus{outline:3px solid #25876b}</style><main><small>AZKAR · LOCAL INTERNAL QUALIFICATION</small><h1>Assurance workspace</h1><p>Synthetic applicant and reviewer accounts only. No real applicant data or certification authority.</p><form method="post" action="/login"><label for="username">Account ID</label><input id="username" name="username" autocomplete="username" required maxlength="80"><label for="password">Password</label><input id="password" name="password" type="password" autocomplete="current-password" required maxlength="120"><button type="submit">Sign in</button></form></main></html>`;
export function createInternalServer({directory=defaultDir,corpusDirectory=process.env.AZKAR_MCP_CORPUS_DIR,port=3274}={}){
 const {accounts,master}=provision(directory);
 const service=makeInternalService({directory,corpusDirectory});
 const sessions=new Map(),attempts=new Map();
 const app=readFileSync(new URL('./dist/internal.html',import.meta.url),'utf8');
 const js=app.match(/<script type="module">([\s\S]*?)<\/script>/)?.[1];if(!js)throw Error('Internal UI build missing');
 const scriptHash=createHash('sha256').update(js).digest('base64');
 const sessionCookie=req=>{const id=req.headers.cookie?.split(';').map(x=>x.trim()).find(x=>x.startsWith('azkar_uat='))?.slice(10);const s=sessions.get(id);if(!s)return null;if(s.expires<Date.now()){sessions.delete(id);return null}return {id,...s}};
 const origin='http://127.0.0.1:'+port;
 const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'same-origin','Content-Security-Policy':"default-src 'none'; script-src 'sha256-"+scriptHash+"'; style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"};
 const send=(res,status,body,type='application/json; charset=utf-8',extra={})=>{res.writeHead(status,{...headers,'Content-Type':type,...extra});res.end(typeof body==='string'?body:JSON.stringify(body))};
 const redirect=(res,location,extra={})=>send(res,303,'','text/plain',{Location:location,...extra});
 const read=async(req,limit=65536)=>{const parts=[];let n=0;for await(const b of req){n+=b.length;if(n>limit)throw Error('Request too large');parts.push(b)}return Buffer.concat(parts).toString('utf8')};
 function prune(){const t=Date.now();for(const [k,v] of sessions)if(v.expires<t)sessions.delete(k);for(const [k,v] of attempts)if(v.until<t)attempts.delete(k)}
 const server=createServer(async(req,res)=>{
  try{
   if(req.socket.remoteAddress!=='127.0.0.1'||req.headers.host!=='127.0.0.1:'+port)return send(res,403,{error:'Loopback only'});
   const url=new URL(req.url,origin),s=sessionCookie(req);
   if(req.method==='GET'&&url.pathname==='/health')return send(res,200,{status:'ok',mode:'synthetic-local-uat'});
   if(req.method==='GET'&&url.pathname==='/')return send(res,200,s?app:loginPage,'text/html; charset=utf-8');
   if(req.method!=='POST')return send(res,404,{error:'Not found'});
   if(req.headers.origin!==origin||req.headers['sec-fetch-site']==='cross-site')return send(res,403,{error:'Origin denied'});
   if(url.pathname==='/login'){
    prune();if(!req.headers['content-type']?.startsWith('application/x-www-form-urlencoded'))return send(res,415,{error:'Unsupported login content'});
    const f=new URLSearchParams(await read(req,2048)),username=f.get('username')||'',password=f.get('password')||'';
    const key='loopback';const prior=attempts.get(key)||{count:0,until:Date.now()+60000};if(prior.count>=12)return send(res,429,{error:'Login rate limit reached'});prior.count++;attempts.set(key,prior);
    const isMaster=username===master.id;const a=isMaster?accounts[0]:accounts.find(x=>x.id===username),expected=digest((isMaster?master.password:a?.password)||'invalid-account-placeholder');const matched=timingSafeEqual(digest(password),expected);
    if(!a||!matched)return send(res,401,'Invalid account or password. Return to the sign-in page.','text/plain; charset=utf-8');
    if(s)sessions.delete(s.id);if(sessions.size>=64)return send(res,429,{error:'Session limit reached'});
    const id=token();sessions.set(id,{actor:{id:a.id,tenant:a.tenant,role:a.role,masterTest:isMaster},expires:Date.now()+8*3600000});return redirect(res,'/',{'Set-Cookie':'azkar_uat='+id+'; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800'});
   }
   if(!s)return send(res,401,{error:'Sign in required'});
   if(url.pathname==='/switch-test-role'){
    if(!s.actor.masterTest)return send(res,403,{error:'Master test session required'});
    if(!req.headers['content-type']?.startsWith('application/x-www-form-urlencoded'))return send(res,415,{error:'Form required'});
    const target=new URLSearchParams(await read(req,2048)).get('target'),a=accounts.find(x=>x.id===target);
    if(!a)return send(res,400,{error:'Unknown test role'});
    sessions.delete(s.id);const id=token();
    sessions.set(id,{actor:{id:a.id,tenant:a.tenant,role:a.role,masterTest:true},expires:s.expires});
    return redirect(res,'/',{'Set-Cookie':'azkar_uat='+id+'; HttpOnly; SameSite=Strict; Path=/; Max-Age='+Math.max(0,Math.floor((s.expires-Date.now())/1000))});
   }
   if(url.pathname==='/logout'){sessions.delete(s.id);return redirect(res,'/',{'Set-Cookie':'azkar_uat=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0'});}
   if(url.pathname!=='/api/tool')return send(res,404,{error:'Not found'});
   if(!req.headers['content-type']?.startsWith('application/json'))return send(res,415,{error:'JSON required'});
   const b=JSON.parse(await read(req));if(!b||typeof b.name!=='string'||!b.arguments||typeof b.arguments!=='object'||Array.isArray(b.arguments))return send(res,400,{error:'Invalid request'});
   try{const data=service.call(s.actor,b.name,b.arguments);return send(res,200,{structuredContent:data})}catch(e){return send(res,200,{isError:true,content:[{type:'text',text:e.message}]})}
  }catch{return send(res,400,{error:'Invalid request'})}
 });
 server.requestTimeout=10000;server.headersTimeout=5000;server.maxConnections=32;
 server.on('close',()=>service.close());
 return server;
}
if(process.argv[1]&&process.argv[1].endsWith('internal-server.mjs')){
 const port=Number(process.env.AZKAR_UAT_PORT||3274);if(!Number.isInteger(port)||port<1024||port>65535)throw Error('Invalid UAT port');
 const server=createInternalServer({port});server.listen(port,'127.0.0.1',()=>console.log('AZKAR synthetic UAT ready: http://127.0.0.1:'+port+'/'));
}
