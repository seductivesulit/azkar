export class App{
 async connect(){}
 async callServerTool(payload){const r=await fetch('/api/tool',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify(payload)});if(!r.ok)throw Error('Internal workspace request failed: '+r.status);return r.json()}
 async openLink({url}){const u=new URL(url);if(u.protocol!=='https:')throw Error('HTTPS source required');window.open(u.href,'_blank','noopener,noreferrer')}
}
