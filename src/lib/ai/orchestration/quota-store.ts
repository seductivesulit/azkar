import {randomUUID} from "node:crypto";
import type {PrismaClient} from "@prisma/client";
import type {Reserve,Audit} from "./quota";
export function createAiLedger(prisma:PrismaClient){
 const reserveQuota:Reserve=async items=>{
 if(!items.length||items.some(i=>!Number.isSafeInteger(i.amount)||i.amount<1||i.amount>i.limit||!Number.isSafeInteger(i.window)))return false;
 await prisma.$executeRaw`CREATE TABLE IF NOT EXISTS "AzkarAiQuotaV1" ("bucket" TEXT NOT NULL,"window" INTEGER NOT NULL,"amount" INTEGER NOT NULL,PRIMARY KEY("bucket","window"))`;
 try{await prisma.$transaction(async tx=>{for(const i of items){const n=await tx.$executeRaw`INSERT INTO "AzkarAiQuotaV1" ("bucket","window","amount") VALUES (${i.bucket},${i.window},${i.amount}) ON CONFLICT("bucket","window") DO UPDATE SET "amount"="AzkarAiQuotaV1"."amount"+${i.amount} WHERE "AzkarAiQuotaV1"."amount"+${i.amount}<=${i.limit}`;if(n!==1)throw Error("AI_QUOTA_LIMIT");}});return true;}catch{return false;}
};
 const auditEvaluation:Audit=async a=>{
 await prisma.$executeRaw`CREATE TABLE IF NOT EXISTS "AzkarAiEvaluationEventV1" ("id" TEXT PRIMARY KEY,"provider" TEXT NOT NULL,"model" TEXT NOT NULL,"fixture" TEXT NOT NULL,"status" TEXT NOT NULL,"elapsedMs" INTEGER NOT NULL,"promptTokens" INTEGER,"completionTokens" INTEGER,"createdAt" TEXT NOT NULL)`;
 await prisma.$executeRaw`INSERT INTO "AzkarAiEvaluationEventV1" ("id","provider","model","fixture","status","elapsedMs","promptTokens","completionTokens","createdAt") VALUES (${randomUUID()},${a.provider},${a.model},${a.fixture},${a.status},${a.elapsedMs},${a.usage?.promptTokens??null},${a.usage?.completionTokens??null},${new Date().toISOString()})`;
};

 return {reserveQuota,auditEvaluation};
}
