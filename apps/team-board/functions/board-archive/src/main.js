import {admin,rows,q,query} from "./shared.js";
export default async({req,res,error,log})=>{
 try{
 const db=admin(req),cutoff=new Date(Date.now()-7*86400000).toISOString();
 const conditions=[q("equal","status",["done"]),q("equal","archived",[false]),q("lessThan","completedAt",[cutoff])];
 let count=0;for(let i=0;i<5;i++){
 const result=await db(rows,"PATCH",{queries:[...conditions,q("limit",null,[100])],data:{archived:true}});
 const n=Number(result.total??0);count+=n;if(n<100)break;
 }log("Archived "+count+" tasks");return res.json({archived:count,cutoff});
 }catch(e){error("Archive failed: "+(e.code||500));return res.json({error:"Archive failed"},500);}
};
