import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import {createHash} from "node:crypto";
type Source={id:string;title:string;file:string;kind:string;url:string;sha256:string;bytes:number;reviewStatus:string;ingestedAt:string};
export type Passage={id:string;source:string;title:string;locator:string;kind:string;reviewStatus:string;url:string;text:string};
const dir=process.env.AZKAR_KNOWLEDGE_DIR||path.join(process.cwd(),"knowledge","azkar");
export async function sources():Promise<Source[]>{try{return JSON.parse(await fs.readFile(path.join(dir,"manifest.json"),"utf8"));}catch(e){if((e as NodeJS.ErrnoException).code==="ENOENT")return [];throw e;}}
async function read(s:Source){const b=await fs.readFile(path.join(dir,s.id+".txt"));if(createHash("sha256").update(b).digest("hex")!==s.sha256)throw Error("Knowledge integrity mismatch");return b.toString("utf8");}
export async function course(id:string){const s=(await sources()).find(x=>x.id===id&&x.kind==="training");if(!s)return null;return {source:s,content:await read(s)};}
function words(s:string){return s.toLowerCase().normalize("NFKC").match(/[\p{L}\p{N}]{3,}/gu)??[];}
function chunks(s:Source,body:string):Passage[]{
 const out:Passage[]=[];let page="start",heading="",buffer="",lineStart=1;
 const push=(end:number)=>{if(buffer.trim().length>50)out.push({id:s.id+":"+lineStart+"-"+end,source:s.id,title:s.title,locator:page+(heading?" / "+heading:"")+" / lines "+lineStart+"–"+end,kind:s.kind,reviewStatus:s.reviewStatus,url:s.url,text:buffer.trim()});buffer="";lineStart=end+1;};
 body.split(/\r?\n/).forEach((line,i)=>{if(/^===== PDF PAGE/.test(line)||/^#{1,3} /.test(line)){if(buffer)push(i);if(/^=====/.test(line))page=line.trim();else heading=line.replace(/^#+ /,"").slice(0,160);lineStart=i+1;}buffer+=line+"\n";if(buffer.length>1250)push(i+1);});if(buffer)push(body.split(/\r?\n/).length);return out;
}
let cache:Promise<Passage[]>|undefined;
async function index(){if(!cache)cache=(async()=>{const items=await sources();const all:Passage[]=[];for(const s of items)all.push(...chunks(s,await read(s)));return all;})().catch(e=>{cache=undefined;throw e;});return cache;}
export async function retrieve(query:string,limit=7):Promise<Passage[]>{
 const terms=[...new Set(words(query))].slice(0,32);if(!terms.length)return [];
 const all=await index();const counts=new Map(terms.map(t=>[t,0]));const docs=all.map(p=>{const set=new Set(words(p.title+" "+p.locator+" "+p.text));for(const t of terms)if(set.has(t))counts.set(t,(counts.get(t)??0)+1);return {p,set};});
 return docs.map(({p,set})=>({p,score:terms.reduce((a,t)=>a+(set.has(t)?Math.log(1+all.length/(1+(counts.get(t)??0))):0),0)*(p.kind==="official-copy"?1.3:1)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,Math.min(limit,10)).map(x=>x.p);
}
