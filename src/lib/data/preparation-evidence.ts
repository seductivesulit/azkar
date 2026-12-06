import {prisma} from "@/lib/db";
import {createHash,randomUUID} from "node:crypto";
import {catalogue} from "@/lib/domain/preparation";
export type EvidenceMeta={id:string;requirementId:string;name:string;mime:string;size:number;sha256:string;createdAt:string};
type EvidenceRecord=EvidenceMeta&{content:Uint8Array};
const MAX_FILE=10*1024*1024, MAX_TOTAL=50*1024*1024;
async function ensure(){
  if(process.env.AZKAR_DB_PROVIDER==="postgresql"){await prisma.$executeRaw`CREATE TABLE IF NOT EXISTS "PreparationEvidence" ("id" TEXT PRIMARY KEY,"organizationId" TEXT NOT NULL,"userId" TEXT NOT NULL,"mode" TEXT NOT NULL,"requirementId" TEXT NOT NULL,"name" TEXT NOT NULL,"mime" TEXT NOT NULL,"size" INTEGER NOT NULL,"sha256" TEXT NOT NULL,"createdAt" TEXT NOT NULL,"content" BYTEA NOT NULL)`;}else{await prisma.$executeRaw`CREATE TABLE IF NOT EXISTS "PreparationEvidence" ("id" TEXT PRIMARY KEY,"organizationId" TEXT NOT NULL,"userId" TEXT NOT NULL,"mode" TEXT NOT NULL,"requirementId" TEXT NOT NULL,"name" TEXT NOT NULL,"mime" TEXT NOT NULL,"size" INTEGER NOT NULL,"sha256" TEXT NOT NULL,"createdAt" TEXT NOT NULL,"content" BLOB NOT NULL)`;}
  await prisma.$executeRaw`CREATE INDEX IF NOT EXISTS "PreparationEvidence_scope" ON "PreparationEvidence" ("organizationId","userId","mode")`;
}
export async function listEvidence(org:string,user:string,mode:string):Promise<EvidenceMeta[]>{
  await ensure();
  return prisma.$queryRaw<EvidenceMeta[]>`SELECT "id","requirementId","name","mime","size","sha256","createdAt" FROM "PreparationEvidence" WHERE "organizationId"=${org} AND "userId"=${user} AND "mode"=${mode} ORDER BY "createdAt"`;
}
export async function readEvidence(org:string,user:string,mode:string):Promise<EvidenceRecord[]>{
  await ensure();
  return prisma.$queryRaw<EvidenceRecord[]>`SELECT "id","requirementId","name","mime","size","sha256","createdAt","content" FROM "PreparationEvidence" WHERE "organizationId"=${org} AND "userId"=${user} AND "mode"=${mode} ORDER BY "createdAt"`;
}
function detect(b:Buffer){
  if(b.subarray(0,5).toString()==="%PDF-")return {mime:"application/pdf",ext:".pdf"};
  if(b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))return {mime:"image/png",ext:".png"};
  if(b[0]===255&&b[1]===216&&b[2]===255)return {mime:"image/jpeg",ext:".jpg"};
  throw Error("Only PDF, PNG and JPEG evidence is accepted");
}
export async function addEvidence(org:string,user:string,mode:string,requirementId:string,originalName:string,bytes:Buffer){
  if(!org||!user||!catalogue.some(r=>r.id===requirementId)||bytes.length<8||bytes.length>MAX_FILE)throw Error("Invalid evidence or size exceeds 10 MB");
  const t=detect(bytes),name=(originalName.replace(/[^a-zA-Z0-9_.-]/g,"_").replace(/\.[^.]*$/,"").slice(0,100)||"evidence")+t.ext;
  const id=randomUUID(),sha256=createHash("sha256").update(bytes).digest("hex"),createdAt=new Date().toISOString(),size=bytes.length;
  await ensure();
  const changed=await prisma.$executeRaw`INSERT INTO "PreparationEvidence" ("id","organizationId","userId","mode","requirementId","name","mime","size","sha256","createdAt","content") SELECT ${id},${org},${user},${mode},${requirementId},${name},${t.mime},${size},${sha256},${createdAt},${bytes} WHERE (SELECT COALESCE(SUM("size"),0) FROM "PreparationEvidence" WHERE "organizationId"=${org} AND "userId"=${user} AND "mode"=${mode})+${size}<=${MAX_TOTAL} AND (SELECT COUNT(*) FROM "PreparationEvidence" WHERE "organizationId"=${org} AND "userId"=${user} AND "mode"=${mode})<100`;
  if(changed!==1)throw Error("Evidence limit reached (50 MB or 100 files)");
  return {id,requirementId,name,mime:t.mime,size,sha256,createdAt};
}
export async function removeEvidence(org:string,user:string,mode:string,id:string){
  await ensure();
  return prisma.$executeRaw`DELETE FROM "PreparationEvidence" WHERE "organizationId"=${org} AND "userId"=${user} AND "mode"=${mode} AND "id"=${id}`;
}
