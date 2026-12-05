import {NextResponse} from "next/server";
import {resolveApiSession} from "@/lib/api/session";
import {isSameOrigin} from "@/lib/api/preparation-origin";
import {can} from "@/lib/domain/rbac";
import {prisma} from "@/lib/db";
import {askAzkar,personas,type Persona} from "@/lib/data/azkar-ai";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function POST(req:Request){
 const r=await resolveApiSession();if(!r.ok)return r.response;
 const {organizationId,role,context}=r.session;
 if(!organizationId||!can(role,"dashboard:view"))return NextResponse.json({error:"Forbidden"},{status:403});
 if(!isSameOrigin(req))return NextResponse.json({error:"Invalid origin"},{status:403});
 try{
 const raw=await req.text();if(raw.length>12000)return NextResponse.json({error:"Question too long"},{status:413});
 const b=JSON.parse(raw);if(!personas.includes(b.persona)||typeof b.question!=="string"||b.question.trim().length<4||b.question.length>3000||!["en","ms"].includes(b.language)||!["beginner","intermediate","advanced"].includes(b.difficulty)||b.confirmExternal!==true||(b.context!==undefined&&(typeof b.context!=="string"||b.context.length>2200)))return NextResponse.json({error:"Invalid request or external processing not confirmed"},{status:400});
 await prisma.$executeRaw`CREATE TABLE IF NOT EXISTS "AzkarAiUsage" ("organizationId" TEXT NOT NULL,"userId" TEXT NOT NULL,"minute" INTEGER NOT NULL,"count" INTEGER NOT NULL,PRIMARY KEY("organizationId","userId","minute"))`;
 const minute=Math.floor(Date.now()/60000);
 const n=await prisma.$executeRaw`INSERT INTO "AzkarAiUsage" ("organizationId","userId","minute","count") VALUES (${organizationId},${context.user.id},${minute},1) ON CONFLICT("organizationId","userId","minute") DO UPDATE SET "count"="count"+1 WHERE "count"<5`;
 if(n!==1)return NextResponse.json({error:"AI request limit reached; try again shortly"},{status:429});
 const result=await askAzkar(b.persona as Persona,b.question.trim(),b.language,b.difficulty,b.context??"",organizationId);
 return NextResponse.json(result,{headers:{"Cache-Control":"no-store"}});
 }catch(e){const code=e instanceof Error?e.message:"";if(code==="AI_PROVIDER_429")return NextResponse.json({error:"Groq request limit reached. Please retry after the provider limit resets."},{status:429,headers:{"Retry-After":"60"}});return NextResponse.json({error:code==="AI_NOT_CONFIGURED"?"AI provider is not configured":code.startsWith("AI_PROVIDER_")?"AI provider unavailable ("+code.slice(12)+")":"Unable to generate a grounded response"},{status:503});}
}
