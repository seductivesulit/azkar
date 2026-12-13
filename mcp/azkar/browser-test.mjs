import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync,readFileSync,writeFileSync,existsSync,rmSync,mkdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createInternalServer,provision} from './internal-server.mjs';
const path=process.env.AZKAR_UAT_BROWSER||'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
if(!existsSync(path))throw Error('Set AZKAR_UAT_BROWSER to an installed Chromium browser');
const dir=mkdtempSync(join(tmpdir(),'azkar-browser-')),port=32750,origin='http://127.0.0.1:'+port;
const server=createInternalServer({directory:dir,port});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn,label){for(let i=0;i<120;i++){try{const r=await fn();if(r)return r}catch{}await pause(250)}throw Error('Timeout: '+label)}
let browser,ws,seq=0;const pending=new Map(),errors=[];
async function cdp(method,params={}){const id=++seq;return new Promise((resolve,reject)=>{pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));setTimeout(()=>{if(pending.delete(id))reject(Error('CDP timeout '+method))},10000).unref()})}
async function js(expression){const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error('Browser JS evaluation failed');return r.result.value}
const click=t=>js('(()=>{const b=[...document.querySelectorAll("button")].find(x=>x.textContent.trim()==='+JSON.stringify(t)+');if(!b||b.disabled)return false;b.click();return true})()');
const fill=(label,value)=>js('(()=>{const l=[...document.querySelectorAll("label")].find(x=>x.textContent.trim()==='+JSON.stringify(label)+');if(!l)return false;const e=document.getElementById(l.htmlFor);if(!e)return false;if(e.type==="checkbox")e.checked=Boolean('+JSON.stringify(value)+');else e.value='+JSON.stringify(value)+';e.dispatchEvent(new Event("input",{bubbles:true}));e.dispatchEvent(new Event("change",{bubbles:true}));return true})()');
const textContains=t=>js('document.body.innerText.includes('+JSON.stringify(t)+')');
const waitText=t=>until(()=>textContains(t),t);
try{
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',resolve)});
 const account=provision(dir).accounts.find(a=>a.id==='tenant-a-applicant');
 browser=spawn(path,['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-address=127.0.0.1','--remote-debugging-port=0','--user-data-dir='+join(dir,'browser'),'--window-size=1280,900','about:blank'],{stdio:'ignore',windowsHide:true});
 const dev=join(dir,'browser','DevToolsActivePort');
 const debugPort=await until(()=>existsSync(dev)&&readFileSync(dev,'utf8').split(/\r?\n/)[0],'browser debugging port');
 const targets=await (await fetch('http://127.0.0.1:'+debugPort+'/json/list')).json();const page=targets.find(t=>t.type==='page');
 ws=new WebSocket(page.webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true})});
 ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result)}if(m.method==='Runtime.exceptionThrown')errors.push('runtime exception');if(m.method==='Log.entryAdded'&&m.params.entry.level==='error'&&!String(m.params.entry.text).includes('favicon'))errors.push(m.params.entry.text.slice(0,300))});
 await cdp('Page.enable');await cdp('Runtime.enable');await cdp('Log.enable');await cdp('Page.navigate',{url:origin+'/'});
 await waitText('Sign in');
 assert(await js('(()=>{document.getElementById("username").value='+JSON.stringify(account.id)+';document.getElementById("password").value='+JSON.stringify(account.password)+';document.querySelector("form").requestSubmit();return true})()'));
 await waitText('Nine-scheme assurance navigator');assert(await textContains('tenant-a-applicant'));
 assert(await click('Start assessment'));await waitText('Define assessment scope');
 assert(await fill('Certification scheme','logistics'));assert(await fill('Category and activity','10'));assert(await fill('Site / synthetic training identifier','Browser UAT warehouse'));
 assert(await fill('Declared management system','HAS'));assert(await fill('Create a local training record',true));assert(await click('Create assessment'));await waitText('Browser UAT warehouse');await waitText('Controls 1–12');
 assert(await js('(()=>{document.querySelector("details").open=true;return true})()'));
 assert(await click('Evidence & review'));await waitText('Evidence & independent training review');
 assert(await fill('Synthetic evidence title','Browser evidence fixture'));assert(await fill('Synthetic evidence text','Synthetic evidence for the policy control.'));assert(await fill('Confirm synthetic evidence only',true));assert(await click('Record evidence'));await waitText('Browser evidence fixture');
 const evidenceId=await js('(()=>{const dt=[...document.querySelectorAll("dt")].find(x=>x.textContent==="Evidence ID");return dt?.nextElementSibling?.textContent})()');
 assert.match(evidenceId,/^[a-f0-9-]{36}$/);
 assert(await click('Back to assessment'));await waitText('Controls 1–12');
 await js('document.querySelector("details").open=true');
 assert(await fill('Declaration','yes'));assert(await fill('Evidence references (one per line)',evidenceId));assert(await click('Save response'));await waitText('Response saved');
 assert(await click('Saved assessments'));await waitText('Saved local assessments');assert(await textContains('Browser UAT warehouse'));assert(await click('Resume'));await waitText('Controls 1–12');
 assert(await textContains('1/52'));
 assert(await click('Gates (Blocking Conditions)'));await waitText('Source reconciliation required');await waitText('Blocking NCR status');assert(await textContains('5 of 5 blocking'));
 assert(await fill('Gate evidence title','Browser synthetic gate fixture'));assert(await fill('Synthetic gate record','Synthetic source reconciliation training record'));assert(await click('Save gate evidence'));await waitText('Browser synthetic gate fixture');assert(await click('Back to assessment'));await waitText('Controls 1–12');

 const shot=await cdp('Page.captureScreenshot',{format:'png'});mkdirSync(new URL('./dist/',import.meta.url),{recursive:true});writeFileSync(new URL('./dist/browser-uat-desktop.png',import.meta.url),Buffer.from(shot.data,'base64'));
 await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await pause(400);
 assert(await js('document.documentElement.scrollWidth<=window.innerWidth+2'),'mobile horizontal overflow');
 const mobile=await cdp('Page.captureScreenshot',{format:'png'});writeFileSync(new URL('./dist/browser-uat-mobile.png',import.meta.url),Buffer.from(mobile.data,'base64'));
 assert.deepEqual(errors,[]);
 console.log('PASS Chromium UI: login, scope selection, create, evidence record, response save, resume, desktop/mobile render');
}finally{
 if(ws)ws.close();if(browser&&!browser.killed)browser.kill();await new Promise(resolve=>server.close(resolve));for(let i=0;i<10;i++){try{rmSync(dir,{recursive:true,force:true});break}catch{await pause(300)}}
}
