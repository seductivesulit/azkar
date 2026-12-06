import {prisma} from "@/lib/db";
import {blankWorkspace,validateWorkspace,evaluate,type Workspace} from "@/lib/domain/preparation";
async function ensureTable(){
 await prisma.$executeRaw`CREATE TABLE IF NOT EXISTS "PreparationWorkspace" ("organizationId" TEXT NOT NULL,"userId" TEXT NOT NULL,"mode" TEXT NOT NULL,"payload" TEXT NOT NULL,"revision" INTEGER NOT NULL DEFAULT 0,"updatedAt" TEXT NOT NULL,PRIMARY KEY ("organizationId","userId","mode"))`;
 await prisma.$executeRaw`CREATE TABLE IF NOT EXISTS "PreparationHistory" ("organizationId" TEXT NOT NULL,"userId" TEXT NOT NULL,"mode" TEXT NOT NULL,"revision" INTEGER NOT NULL,"payload" TEXT NOT NULL,"updatedAt" TEXT NOT NULL,PRIMARY KEY ("organizationId","userId","mode","revision"))`;
}
export async function loadPreparation(org:string,user:string,mode:string):Promise<Workspace>{
 if(!org||!user)throw Error("Organization membership required");await ensureTable();
 const rows=await prisma.$queryRaw<{payload:string;revision:number}[]>`SELECT "payload","revision" FROM "PreparationWorkspace" WHERE "organizationId"=${org} AND "userId"=${user} AND "mode"=${mode}`;
 if(!rows.length)return blankWorkspace();return validateWorkspace({...JSON.parse(rows[0].payload),revision:rows[0].revision});
}
export async function loadHistory(org:string,user:string,mode:string){
 if(!org||!user)throw Error("Organization membership required");await ensureTable();
 const rows=await prisma.$queryRaw<{payload:string;revision:number;updatedAt:string}[]>`SELECT "payload","revision","updatedAt" FROM "PreparationHistory" WHERE "organizationId"=${org} AND "userId"=${user} AND "mode"=${mode} ORDER BY "revision" DESC LIMIT 50`;
 return rows.map(r=>{const s=evaluate(validateWorkspace({...JSON.parse(r.payload),revision:r.revision}));return {revision:r.revision,updatedAt:r.updatedAt,score:s.score,gaps:s.gaps,pending:s.pending};});
}
export async function savePreparation(org:string,user:string,mode:string,w:Workspace){
 if(!org||!user)throw Error("Organization membership required");await ensureTable();
 const next={...w,revision:w.revision+1},data=JSON.stringify(next),now=new Date().toISOString();
 return prisma.$transaction(async tx=>{
  if(w.revision===0){const changed=await tx.$executeRaw`INSERT INTO "PreparationWorkspace" ("organizationId","userId","mode","payload","revision","updatedAt") VALUES (${org},${user},${mode},${data},1,${now}) ON CONFLICT("organizationId","userId","mode") DO NOTHING`;if(changed!==1)throw Error("Workspace changed; reload before saving");}
  else{const changed=await tx.$executeRaw`UPDATE "PreparationWorkspace" SET "payload"=${data},"revision"=${next.revision},"updatedAt"=${now} WHERE "organizationId"=${org} AND "userId"=${user} AND "mode"=${mode} AND "revision"=${w.revision}`;if(changed!==1)throw Error("Workspace changed; reload before saving");}
  await tx.$executeRaw`INSERT INTO "PreparationHistory" ("organizationId","userId","mode","revision","payload","updatedAt") VALUES (${org},${user},${mode},${next.revision},${data},${now})`;
  return next;
 });
}
