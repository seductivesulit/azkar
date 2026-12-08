const base=process.env.APPWRITE_FUNCTION_API_ENDPOINT||"https://sgp.cloud.appwrite.io/v1";
const project=process.env.APPWRITE_FUNCTION_PROJECT_ID||"6b16cafc00189337f847";
export const rows="/tablesdb/azkar-board/tables/tasks/rows";
export const bucket="/storage/buckets/board-attachments/files";
export const q=(method,attribute,values)=>JSON.stringify({method,...(attribute?{attribute}:{}),...(values?{values}:{})});
export function api(headers){return async (path,method="GET",body)=>{const r=await fetch(base.replace(/\/$/,"")+path,{method,headers:{"X-Appwrite-Project":project,"Content-Type":"application/json",...headers},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(10000)});if(!r.ok){const e=new Error("Appwrite request failed");e.code=r.status;throw e;}return r.status===204?null:r.json();};}
export const admin=req=>api({"X-Appwrite-Key":req.headers["x-appwrite-key"]||""});
export function id(x){if(typeof x!=="string"||!/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,35}$/.test(x))throw Object.assign(Error("Invalid identifier"),{code:400});return x;}
export const query=qs=>"?"+qs.map(x=>"queries[]="+encodeURIComponent(x)).join("&");
export function fail(message,code=400){throw Object.assign(Error(message),{code,safe:true});}
