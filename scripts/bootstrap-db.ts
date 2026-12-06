import {readFileSync,readdirSync} from "node:fs";
import path from "node:path";
import {PrismaClient} from "@prisma/client";
const prisma=new PrismaClient();
function files(dir:string):string[]{return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(path.join(dir,e.name)):e.name.endsWith(".ts")?[path.join(dir,e.name)]:[]);}
async function main(){
 const pg=process.env.AZKAR_DB_PROVIDER==="postgresql";
 const url=process.env.DATABASE_URL??"";
 if(pg!==/^postgres(?:ql)?:\/\//.test(url))throw Error("Database provider and URL mismatch");
 const auth=readFileSync("prisma/reconstruction-auth.sql","utf8").split("\n").filter(l=>!l.trim().startsWith("--")).join("\n").split(";").map(x=>x.trim()).filter(Boolean);
 const sql=new Set<string>(auth);
 for(const f of files("src")){const body=readFileSync(f,"utf8");for(const m of body.matchAll(/\x60(CREATE (?:UNIQUE )?(?:TABLE|INDEX) IF NOT EXISTS [^\x60]+)\x60/g)){const statement=m[1];if(statement.includes(String.fromCharCode(36)+"{"))throw Error("Dynamic schema statement must be reviewed: "+f);sql.add(statement.replace(/\b(?:BLOB|BYTEA)\b/g,pg?"BYTEA":"BLOB"));}}
 const ordered=[...sql].sort((a,b)=>Number(!a.startsWith("CREATE TABLE"))-Number(!b.startsWith("CREATE TABLE")));
 for(const statement of ordered)await prisma.$executeRawUnsafe(statement);
 console.log("Database bootstrap complete: "+ordered.length+" idempotent schema statements.");
}
main().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>prisma.$disconnect());
