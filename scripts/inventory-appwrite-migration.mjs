// Schema-only migration inventory: no reads of user data, environment secrets or cloud keys.
import {readFileSync,readdirSync} from "node:fs";
import path from "node:path";
const schema=readFileSync("prisma/schema.prisma","utf8");
const modelNames=[...schema.matchAll(/^model (\w+) \{/gm)].map(m=>m[1]);
const models=[...schema.matchAll(/^model (\w+) \{([\s\S]*?)^\}/gm)].map(m=>{
 const fields=m[2].split("\n").map(s=>s.trim()).filter(s=>/^\w+\s+\w+/.test(s)&&!s.startsWith("//")).map(s=>{const [name,type]=s.split(/\s+/);return {name,type,relation:modelNames.includes(type.replace(/[?\[\]]/g,"")),foreignKey:s.includes("@relation(")}});
 return {model:m[1],table:m[2].match(/@@map\("([^"]+)"\)/)?.[1]||m[1],tenantField:fields.some(f=>f.name==="organizationId")?"organizationId":null,fields,target:"UNMAPPED",qualification:"PENDING"};
});
const walk=d=>readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):e.name.endsWith(".ts")?[path.join(d,e.name)]:[]);
const declarations=new Map();
for(const file of [...walk("src"),"prisma/reconstruction-auth.sql"]){const s=readFileSync(file,"utf8");for(const m of s.matchAll(/CREATE TABLE IF NOT EXISTS\s+"?([A-Za-z][A-Za-z0-9_]*)"?\s*\(/gi)){const old=declarations.get(m[1])||[];declarations.set(m[1],[...new Set([...old,file.replaceAll("\\","/")])]);}}
const rawTables=[...declarations.entries()].map(([table,locations])=>({table,locations,target:"UNMAPPED",qualification:"PENDING"})).sort((a,b)=>a.table.localeCompare(b.table));
console.log(JSON.stringify({schemaVersion:1,source:"Prisma schema and idempotent raw SQL declarations",models:models.length,rawTables:rawTables.length,inventory:models,raw:rawTables,warning:"Schema inventory only. Relationships, identity, tenant permissions, consistency and migration reconciliation remain unqualified."},null,2));
