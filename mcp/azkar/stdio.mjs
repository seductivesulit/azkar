import { createInterface } from 'node:readline';
import { dispatcher } from './engine.mjs';
const dispatch = dispatcher();
const rl = createInterface({ input: process.stdin, crlfDelay: Infinity, terminal: false });
for await (const line of rl) {
  if (!line.trim()) continue;
  if (Buffer.byteLength(line)>262144) { process.stdout.write(JSON.stringify({jsonrpc:'2.0',id:null,error:{code:-32600,message:'Request exceeds size limit'}})+'\n'); continue; }
  let m; try { m=JSON.parse(line); } catch { process.stdout.write(JSON.stringify({jsonrpc:'2.0',id:null,error:{code:-32700,message:'Parse error'}})+'\n'); continue; }
  const r=dispatch(m); if(r!==undefined) process.stdout.write(JSON.stringify(r)+'\n');
}
