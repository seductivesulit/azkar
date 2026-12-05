import {prisma} from "@/lib/db";
import {randomUUID} from "node:crypto";
import type {Mode} from "@/lib/domain/preparation";
export type PreparationCase={id:string;title:string;createdAt:string};
async function ensure(){
 await prisma.$executeRaw`CREATE TABLE IF NOT EXISTS "PreparationCase" ("id" TEXT PRIMARY KEY,"organizationId" TEXT NOT NULL,"userId" TEXT NOT NULL,"mode" TEXT NOT NULL,"title" TEXT NOT NULL,"createdAt" TEXT NOT NULL)`;
 await prisma.$executeRaw`CREATE INDEX IF NOT EXISTS "PreparationCase_scope" ON "PreparationCase" ("organizationId","userId","mode")`;
}
export async function listCases(org:string,user:string,mode:Mode):Promise<PreparationCase[]>{
 await ensure();
 return prisma.$queryRaw<PreparationCase[]>`SELECT "id","title","createdAt" FROM "PreparationCase" WHERE "organizationId"=${org} AND "userId"=${user} AND "mode"=${mode} ORDER BY "createdAt" DESC`;
}
export async function createCase(org:string,user:string,mode:Mode,title:string){
 if(!org||!user||!title.trim()||title.length>120)throw Error("Invalid case title");
 const id=randomUUID(),createdAt=new Date().toISOString();await ensure();
 const n=await prisma.$executeRaw`INSERT INTO "PreparationCase" ("id","organizationId","userId","mode","title","createdAt") SELECT ${id},${org},${user},${mode},${title.trim()},${createdAt} WHERE (SELECT COUNT(*) FROM "PreparationCase" WHERE "organizationId"=${org} AND "userId"=${user} AND "mode"=${mode})<100`;
 if(n!==1)throw Error("Case limit reached");
 return {id,title:title.trim(),createdAt};
}
export async function caseScope(org:string,user:string,mode:Mode,id:string|null){
 if(!id||id==="default")return mode;
 if(!/^[0-9a-f-]{36}$/i.test(id))return null;
 await ensure();
 const found=await prisma.$queryRaw<{id:string}[]>`SELECT "id" FROM "PreparationCase" WHERE "id"=${id} AND "organizationId"=${org} AND "userId"=${user} AND "mode"=${mode}`;
 return found.length?mode+":"+id:null;
}
