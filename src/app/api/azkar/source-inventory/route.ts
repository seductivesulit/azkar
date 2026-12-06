import {NextResponse} from "next/server";
import {resolveApiSession} from "@/lib/api/session";
import {can} from "@/lib/domain/rbac";
import fs from "node:fs/promises";import path from "node:path";
export const dynamic="force-dynamic";
export async function GET(){const r=await resolveApiSession();if(!r.ok)return r.response;const s=r.session;if(!s.organizationId||!can(s.role,"has:approve"))return NextResponse.json({error:"Source review permission required"},{status:403});
try{const dir=process.env.AZKAR_KNOWLEDGE_DIR||path.join(process.cwd(),"knowledge","azkar"),raw=await fs.readFile(path.join(dir,"import-report.json"),"utf8");const v=JSON.parse(raw);return NextResponse.json({files:v.files,unique:v.unique,inventory:v.inventory,results:v.results},{headers:{"Cache-Control":"no-store"}});}catch{return NextResponse.json({files:0,unique:0,inventory:[],results:[]},{headers:{"Cache-Control":"no-store"}});}}