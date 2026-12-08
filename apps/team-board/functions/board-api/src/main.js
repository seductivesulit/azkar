import {randomUUID} from "node:crypto";
import {api,admin,rows,bucket,q,query,id,fail} from "./shared.js";
const states=["todo","doing","done"],priorities=["low","normal","high"];
const text=(v,max,required=false)=>{if(typeof v!=="string"||v.length>max||(required&&!v.trim()))fail("Invalid text");return v.trim();};
const date=v=>{if(v===null||v==="")return null;if(typeof v!=="string"||!Number.isFinite(Date.parse(v)))fail("Invalid due date");return new Date(v).toISOString();};
const acl=t=>'read("team:'+t+'")';
export default async({req,res,error})=>{
 try{
 if(req.method!=="POST")return res.json({error:"Method not allowed"},405);
 const jwt=req.headers["x-appwrite-user-jwt"];if(!jwt)return res.json({error:"Authentication required"},401);
 const userApi=api({"X-Appwrite-JWT":jwt});const user=await userApi("/account");
 const input=req.bodyJson;if(!input||typeof input!=="object"||JSON.stringify(input).length>12000)fail("Invalid request");
 const team=id(input.teamId),db=admin(req);
 const members=await db("/teams/"+team+"/memberships"+query([q("equal","userId",[user.$id]),q("limit",null,[1])]));
 if(!members.memberships?.some(m=>m.userId===user.$id&&m.confirm===true))fail("Team membership required",403);
 const assignee=async v=>{if(!v)return null;const x=id(v);const a=await db("/teams/"+team+"/memberships"+query([q("equal","userId",[x]),q("limit",null,[1])]));if(!a.memberships?.some(m=>m.userId===x&&m.confirm===true))fail("Assignee is not a confirmed teammate");return x;};
 if(input.action==="create"){
 const status="todo",priority=input.priority||"normal";if(!priorities.includes(priority))fail("Invalid priority");
 const row=await db(rows,"POST",{rowId:randomUUID(),data:{teamId:team,title:text(input.title,200,true),description:text(input.description||"",4000),status,priority,createdBy:user.$id,assignee:await assignee(input.assignee),dueAt:date(input.dueAt||null),completedAt:null,archived:false,attachmentIds:[]},permissions:[acl(team)]});
 return res.json({row},201);
 }
 const rowId=id(input.rowId),path=rows+"/"+rowId,old=await db(path);
 if(old.teamId!==team||!old.$permissions?.includes(acl(team)))fail("Task not found",404);
 if(input.expected!==old.$updatedAt)fail("Task changed; refresh and retry",409);
 if(old.archived&&input.action!=="restore")fail("Restore an archived task before editing",409);
 let data={};
 if(input.action==="move"){
 if(!states.includes(input.status))fail("Invalid status");
 data={status:input.status,completedAt:input.status==="done"?(old.status==="done"?old.completedAt:new Date().toISOString()):null,archived:false};
 }else if(input.action==="edit"){
 if(!priorities.includes(input.priority))fail("Invalid priority");data={title:text(input.title,200,true),description:text(input.description||"",4000),priority:input.priority,assignee:await assignee(input.assignee),dueAt:date(input.dueAt||null)};
 }else if(input.action==="restore"){if(!old.archived)fail("Not archived",409);data={status:"todo",completedAt:null,archived:false};}
 else if(input.action==="attach"){
 const fileId=id(input.fileId),f=await db(bucket+"/"+fileId);
 const allowed=[acl(team),'delete("user:'+user.$id+'")'];
 if(!f.$permissions?.includes(allowed[0])||!f.$permissions.includes(allowed[1])||f.$permissions.some(v=>!allowed.includes(v)))fail("Attachment permissions do not match this team",403);
 const ids=old.attachmentIds||[];if(ids.length>=10)fail("Maximum 10 attachments per task");
 data={attachmentIds:[...new Set([...ids,fileId])]};
 }else fail("Unknown operation");
 const changed=await db(rows,"PATCH",{queries:[q("equal","$id",[rowId]),q("equal","$updatedAt",[old.$updatedAt])],data});
 if(changed.total!==1)fail("Task changed; refresh and retry",409);
 return res.json({row:await db(path)});
 }catch(e){const status=[400,401,403,404,409,429].includes(e.code)?e.code:503;error("Board operation failed: "+status);return res.json({error:e.safe?e.message:status===404?"Task or team not found":status===401?"Authentication required":status===403?"Access denied":"Operation failed; refresh and retry"},status);}
};
