import "server-only";
import {prisma} from "@/lib/db";
import {randomUUID} from "node:crypto";
import {listCases} from "./preparation-cases";
import {loadPreparation} from "./preparation";
import {evaluate,activeCatalogue,blankCheck,type Mode} from "@/lib/domain/preparation";
import {selectedScheme} from "@/lib/domain/azkar-journey";
import {courseList} from "./azkar-learning";
export type Task={id:string;title:string;dueDate:string;priority:"high"|"normal"|"low";status:"open"|"done";createdAt:string};
async function ensure(){await prisma.$executeRaw`CREATE TABLE IF NOT EXISTS "AzkarTask" ("id" TEXT PRIMARY KEY,"organizationId" TEXT NOT NULL,"userId" TEXT NOT NULL,"title" TEXT NOT NULL,"dueDate" TEXT NOT NULL,"priority" TEXT NOT NULL,"status" TEXT NOT NULL,"createdAt" TEXT NOT NULL)`;await prisma.$executeRaw`CREATE INDEX IF NOT EXISTS "AzkarTask_scope" ON "AzkarTask" ("organizationId","userId")`;}
export async function listTasks(org:string,user:string):Promise<Task[]>{await ensure();return prisma.$queryRaw<Task[]>`SELECT "id","title","dueDate","priority","status","createdAt" FROM "AzkarTask" WHERE "organizationId"=${org} AND "userId"=${user} ORDER BY "status" DESC,"dueDate","createdAt" DESC`;}
export async function createTask(org:string,user:string,title:string,dueDate:string,priority:Task["priority"]){if(!title.trim()||title.length>240||!["high","normal","low"].includes(priority)||!/^\d{4}-\d{2}-\d{2}$/.test(dueDate)||!Number.isFinite(Date.parse(dueDate))||new Date(dueDate).toISOString().slice(0,10)!==dueDate)throw Error("Invalid task");await ensure();const id=randomUUID(),createdAt=new Date().toISOString();const n=await prisma.$executeRaw`INSERT INTO "AzkarTask" ("id","organizationId","userId","title","dueDate","priority","status","createdAt") SELECT ${id},${org},${user},${title.trim()},${dueDate},${priority},'open',${createdAt} WHERE (SELECT COUNT(*) FROM "AzkarTask" WHERE "organizationId"=${org} AND "userId"=${user})<1000`;if(n!==1)throw Error("Task limit reached");return {id,title:title.trim(),dueDate,priority,status:"open" as const,createdAt};}
export async function changeTask(org:string,user:string,id:string,status:Task["status"]){if(!["open","done"].includes(status))throw Error("Invalid status");await ensure();return prisma.$executeRaw`UPDATE "AzkarTask" SET "status"=${status} WHERE "id"=${id} AND "organizationId"=${org} AND "userId"=${user}`;}
export async function commandData(org:string,user:string){
 const cases=[];
 for(const mode of ["application","practice"] as Mode[]){
 const named=await listCases(org,user,mode);
 for(const c of [{id:"default",title:"Main workspace"},...named]){const w=await loadPreparation(org,user,c.id==="default"?mode:mode+":"+c.id);if(!w.revision&&c.id==="default")continue;const s=evaluate(w);cases.push({id:c.id,title:c.title,mode,applicant:w.applicant,scheme:selectedScheme(w.scheme)?.name??w.scheme,revision:w.revision,reviewDueDate:w.journey.reviewDueDate,score:s.score,gaps:s.gaps,pending:s.pending,reviewComplete:s.reviewComplete,actions:activeCatalogue(w).filter(r=>{const c=w.checks[r.id]??blankCheck;return c.status==="gap"||c.status==="pending"||(c.status==="verified"&&(!c.source||!c.evidence))||(c.status==="not-applicable"&&(!c.source||!c.action));}).slice(0,5).map(r=>({title:r.title,action:w.checks[r.id]?.action||"Review evidence and record action"}))});}
 }
 const [tasks,courses]=await Promise.all([listTasks(org,user),courseList(org,user).catch(()=>[])]);
 const application=cases.filter(c=>c.mode==="application");
 return {cases,tasks,courses,summary:{applications:application.length,practice:cases.length-application.length,gaps:application.reduce((n,c)=>n+c.gaps,0),pending:application.reduce((n,c)=>n+c.pending,0),reviewComplete:application.filter(c=>c.reviewComplete).length,openTasks:tasks.filter(t=>t.status==="open").length,courseUnitsRead:courses.reduce((n,c)=>n+c.completed,0),courseUnits:courses.reduce((n,c)=>n+c.units,0)}};
}
