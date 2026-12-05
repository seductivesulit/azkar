export type AiSection={heading:string;paragraphs:string[];bullets:string[];references:number[]};
export type AiAction={action:string;owner:string;evidence:string;priority:"critical"|"high"|"normal";references:number[]};
export type AiAnswer={title:string;summary:string;sections:AiSection[];table:{heading:string;columns:string[];rows:string[][]};actions:AiAction[];uncertainties:string[];followUp:string[]};
const string={type:"string"};const strings={type:"array",items:string};const refs={type:"array",items:{type:"integer"}};
function object(properties:Record<string,unknown>){return {type:"object",properties,required:Object.keys(properties),additionalProperties:false};}
export const answerSchema=object({title:string,summary:string,sections:{type:"array",items:object({heading:string,paragraphs:strings,bullets:strings,references:refs})},table:object({heading:string,columns:strings,rows:{type:"array",items:strings}}),actions:{type:"array",items:object({action:string,owner:string,evidence:string,priority:{type:"string",enum:["critical","high","normal"]},references:refs})},uncertainties:strings,followUp:strings});
const record=(v:unknown)=>{if(!v||typeof v!=="object"||Array.isArray(v))throw Error("AI_INVALID_FORMAT");return v as Record<string,unknown>;};
function str(v:unknown,max=5000){if(typeof v!=="string"||v.length>max)throw Error("AI_INVALID_FORMAT");return v.trim();}
function arr<T>(v:unknown,fn:(x:unknown)=>T,max=30){if(!Array.isArray(v)||v.length>max)throw Error("AI_INVALID_FORMAT");return v.map(x=>fn(x));}
export function validateAnswer(v:unknown,count:number):AiAnswer{
 const x=record(v),reference=(v:unknown)=>arr(v,n=>{if(!Number.isInteger(n)||Number(n)<1||Number(n)>count)throw Error("AI_INVALID_REFERENCE");return Number(n);},12);
 const table=record(x.table),columns=arr(table.columns,x=>str(x,150),8),rows=arr(table.rows,r=>arr(r,x=>str(x,1500),8),30);
 if(rows.some(r=>r.length!==columns.length)||(!columns.length&&rows.length))throw Error("AI_INVALID_FORMAT");
 const result:AiAnswer={title:str(x.title,240),summary:str(x.summary),sections:arr(x.sections,s=>{const r=record(s);return {heading:str(r.heading,240),paragraphs:arr(r.paragraphs,str),bullets:arr(r.bullets,str),references:reference(r.references)};},12),table:{heading:str(table.heading,240),columns,rows},actions:arr(x.actions,a=>{const r=record(a),priority=str(r.priority);if(!["critical","high","normal"].includes(priority))throw Error("AI_INVALID_FORMAT");return {action:str(r.action),owner:str(r.owner,300),evidence:str(r.evidence),priority:priority as AiAction["priority"],references:reference(r.references)};},15),uncertainties:arr(x.uncertainties,str,12),followUp:arr(x.followUp,s=>str(s,500),4)};
 if(!result.title||!result.summary)throw Error("AI_INVALID_FORMAT");
 for(const m of JSON.stringify(result).matchAll(/\[(\d+)\]/g)){if(Number(m[1])<1||Number(m[1])>count)throw Error("AI_INVALID_REFERENCE");}
 if(count>0&&!result.sections.some(s=>s.references.length)&&!result.actions.some(a=>a.references.length))throw Error("AI_MISSING_REFERENCES");
 return result;
}
export function answerMarkdown(a:AiAnswer){const cite=(r:number[])=>r.length?" "+r.map(n=>"["+n+"]").join(" "):"";return ["# "+a.title,a.summary,...a.sections.flatMap(s=>["## "+s.heading,...s.paragraphs,...s.bullets.map(b=>"- "+b),cite(s.references)]),...(a.table.columns.length?["## "+a.table.heading,"| "+a.table.columns.join(" | ")+" |","| "+a.table.columns.map(()=> "---").join(" | ")+" |",...a.table.rows.map(r=>"| "+r.map(c=>c.replaceAll("|","\\|").replaceAll("\n"," ")).join(" | ")+" |")]:[]),...(a.actions.length?["## Action plan",...a.actions.map(x=>"- **"+x.priority.toUpperCase()+" — "+x.action+"** | Owner: "+x.owner+" | Evidence: "+x.evidence+cite(x.references))]:[]),...(a.uncertainties.length?["## Points to verify",...a.uncertainties.map(x=>"- "+x)]:[]),...(a.followUp.length?["## Follow-up",...a.followUp.map(x=>"- "+x)]:[])].filter(s=>s.trim()).join("\n\n");}
