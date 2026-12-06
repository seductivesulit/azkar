import {NextResponse} from "next/server";
import {resolveApiSession} from "@/lib/api/session";
import {isSameOrigin} from "@/lib/api/preparation-origin";
import {can} from "@/lib/domain/rbac";
import {prisma} from "@/lib/db";
import {lookupRequest,referenceUrl,retrievePublicReference} from "@/lib/domain/azkar-public-references";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const reply=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{"Cache-Control":"no-store"}});
export async function POST(req:Request){
 const session=await resolveApiSession();if(!session.ok)return session.response;
 const {organizationId,role,context}=session.session;
 if(!organizationId||!can(role,"dashboard:view")||!isSameOrigin(req))return reply({error:"Forbidden"},403);
 if(process.env.AZKAR_PUBLIC_REFERENCES!=="1")return reply({error:"Public reference providers are disabled by the administrator."},503);
 try{
  const raw=await req.text();if(raw.length>2048)return reply({error:"Request too large"},413);
  const input=lookupRequest(JSON.parse(raw));referenceUrl(input);
  await prisma.$executeRaw`CREATE TABLE IF NOT EXISTS "AzkarPublicLookupUsage" ("organizationId" TEXT NOT NULL,"userId" TEXT NOT NULL,"minute" INTEGER NOT NULL,"count" INTEGER NOT NULL,PRIMARY KEY("organizationId","userId","minute"))`;
  const minute=Math.floor(Date.now()/60000);
  await prisma.$executeRaw`DELETE FROM "AzkarPublicLookupUsage" WHERE "organizationId"=${organizationId} AND "userId"=${context.user.id} AND "minute"<${minute-60}`;
  const n=await prisma.$executeRaw`INSERT INTO "AzkarPublicLookupUsage" ("organizationId","userId","minute","count") VALUES (${organizationId},${context.user.id},${minute},1) ON CONFLICT("organizationId","userId","minute") DO UPDATE SET "count"="AzkarPublicLookupUsage"."count"+1 WHERE "AzkarPublicLookupUsage"."count"<5`;
  if(n!==1)return reply({error:"Lookup quota reached; try again in a minute."},429);
  const host=input.provider.startsWith("quran-")?"quran":input.provider;
  const cap=host==="malaysia"?3:20;
  await prisma.$executeRaw`CREATE TABLE IF NOT EXISTS "AzkarPublicProviderUsage" ("provider" TEXT NOT NULL,"minute" INTEGER NOT NULL,"count" INTEGER NOT NULL,PRIMARY KEY("provider","minute"))`;
  await prisma.$executeRaw`DELETE FROM "AzkarPublicProviderUsage" WHERE "provider"=${host} AND "minute"<${minute-60}`;
  const permitted=await prisma.$executeRaw`INSERT INTO "AzkarPublicProviderUsage" ("provider","minute","count") VALUES (${host},${minute},1) ON CONFLICT("provider","minute") DO UPDATE SET "count"="AzkarPublicProviderUsage"."count"+1 WHERE "AzkarPublicProviderUsage"."count"<${cap}`;
  if(permitted!==1)return reply({error:"Shared publisher request quota reached; try again later."},429);
  return reply(await retrievePublicReference(input));
 }catch(e){const code=e instanceof Error?e.message:"";if(code==="INVALID_QUERY"||e instanceof SyntaxError)return reply({error:"Invalid lookup or publisher response."},400);if(code==="NOT_FOUND")return reply({error:"No matching public record."},404);if(code==="UPSTREAM_LIMIT")return reply({error:"Publisher quota or availability limit reached."},429);return reply({error:"Public reference unavailable; no paid fallback was used."},503);}
}
