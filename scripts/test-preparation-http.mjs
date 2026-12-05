import assert from "node:assert/strict";
import {mkdtempSync,rmSync,copyFileSync,mkdirSync,writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import path from "node:path";
import {spawn} from "node:child_process";
import JSZip from "jszip";
import {createHash} from "node:crypto";
import {PrismaClient} from "@prisma/client";

const temp=mkdtempSync(path.join(tmpdir(),"taqyid-prep-test-"));
const db=path.join(temp,"test.db");copyFileSync(path.resolve(process.env.AZKAR_TEST_FIXTURE_DB||"prisma/dev.db"),db);
const knowledge=path.join(temp,"knowledge");mkdirSync(knowledge);const fixture="# UNIT 1 - Test training\nSynthetic receiving control exercise.\n# UNIT 2 - Evidence review\nSynthetic traceability scenario.";writeFileSync(path.join(knowledge,"fixture.txt"),fixture);writeFileSync(path.join(knowledge,"manifest.json"),JSON.stringify([{id:"fixture",title:"Synthetic training",file:"fixture.txt",kind:"training",url:"",sha256:createHash("sha256").update(fixture).digest("hex"),bytes:Buffer.byteLength(fixture),reviewStatus:"test",ingestedAt:"2026-01-01"}]));
const fixturePrisma=new PrismaClient({datasourceUrl:"file:"+db.replaceAll("\\","/")});const adminFixture=await fixturePrisma.users.findUnique({where:{email:"demo-admin@demo.taqyid.local"},select:{id:true,organizationId:true}});const auditorFixture=await fixturePrisma.users.findUnique({where:{email:"demo-auditor@demo.taqyid.local"},select:{id:true,organizationId:true}});assert(adminFixture?.organizationId&&adminFixture.organizationId===auditorFixture?.organizationId);const fixtureDocument=await fixturePrisma.documents.create({data:{organizationId:adminFixture.organizationId,name:"SYNTHETIC TEST EVIDENCE",fileUrl:"https://example.test/synthetic.pdf",isTemplate:false,approvalStatus:"APPROVED",approvedAt:new Date()}});await fixturePrisma.$disconnect();
const port=3219,base="http://127.0.0.1:"+port;
const child=spawn(process.execPath,[path.resolve("node_modules/next/dist/bin/next"),"start","-H","127.0.0.1","-p",String(port)],{env:{...process.env,DATABASE_URL:"file:"+db.replaceAll("\\","/"),NODE_ENV:"production",AZKAR_KNOWLEDGE_DIR:knowledge},stdio:["ignore","pipe","pipe"],windowsHide:true});
let log="";child.stdout.on("data",b=>log+=b);child.stderr.on("data",b=>log+=b);
const pause=ms=>new Promise(r=>setTimeout(r,ms));
let cookie="";
async function req(url,init={}){const r=await fetch(base+url,{redirect:"manual",...init,headers:{origin:base,...init.headers,...(cookie?{cookie}:{})}});const c=r.headers.getSetCookie?.()[0];if(c)cookie=c.split(";")[0];return r;}
async function login(email){cookie="";const r=await req("/api/auth/login",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({email,password:"Demo!2026"})});assert.equal(r.status,200,"demo login");}
try{
  let ready=false;for(let i=0;i<60;i++){try{if((await fetch(base+"/api/health")).ok){ready=true;break;}}catch{}await pause(500);}
  assert(ready,"Test server unavailable: "+log);
  assert.equal((await req("/api/preparation?mode=practice")).status,401);
  assert.equal((await req("/api/preparation/export?mode=practice&format=zip")).status,401);
  await login("demo-admin@demo.taqyid.local");
  assert.equal((await req("/preparation")).status,200);
  let r=await req("/api/preparation?mode=practice");assert.equal(r.status,200);const w=await r.json();
  w.applicant="SYNTHETIC TEST "+Date.now();
  r=await req("/api/preparation?mode=practice",{method:"PUT",headers:{"content-type":"application/json"},body:JSON.stringify(w)});assert.equal(r.status,200,await r.clone().text());const saved=await r.json();assert.equal(saved.revision,w.revision+1);
  assert.equal((await req("/api/preparation?mode=practice",{method:"PUT",headers:{"content-type":"application/json"},body:JSON.stringify(w)})).status,409);
  r=await req("/api/preparation?mode=application");assert.notEqual((await r.json()).applicant,w.applicant);
  const form=new FormData();form.append("requirementId","1");form.append("file",new Blob(["%PDF-1.4\nSynthetic fixture only\n%%EOF"],{type:"application/pdf"}),"test.pdf");
  r=await req("/api/preparation/evidence?mode=practice",{method:"POST",body:form});assert.equal(r.status,201,await r.clone().text());const evidence=await r.json();
  assert.equal((await req("/api/preparation/evidence?mode=application").then(x=>x.json())).some(x=>x.id===evidence.id),false);
  for(const f of ["docx","xlsx","pdf","zip"]){r=await req("/api/preparation/export?mode=practice&format="+f);assert.equal(r.status,200,await r.clone().text());const bytes=Buffer.from(await r.arrayBuffer());assert(bytes.length>100);if(f==="zip"){const zip=await JSZip.loadAsync(bytes);assert(Object.keys(zip.files).some(k=>k.includes(evidence.id)));const man=JSON.parse(await zip.file("manifest.json").async("string"));assert.equal(man.mode,"practice");}console.log("PASS HTTP "+f);}
  assert((await req("/api/preparation?mode=practice&history=1").then(x=>x.json())).some(h=>h.revision===saved.revision));
  const cr=await req("/api/preparation/cases?mode=application",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({title:"Logistics assessment"})});assert.equal(cr.status,201,await cr.clone().text());const named=await cr.json();
  const caseQuery="mode=application&case="+named.id;assert((await req("/api/preparation/cases?mode=application").then(x=>x.json())).some(c=>c.id===named.id));
  const cw=await req("/api/preparation?"+caseQuery).then(x=>x.json());assert.equal(cw.revision,0);cw.scheme="logistics";cw.applicant="CASE TEST";cw.journey.picName="Case PIC";cw.journey.picEmail="pic@example.test";cw.journey.industrySize="Small";cw.journey.milestones.assessment={status:"completed",date:"2026-12-05",reference:"Test ref",notes:""};
  r=await req("/api/preparation?"+caseQuery,{method:"PUT",headers:{"content-type":"application/json"},body:JSON.stringify(cw)});assert.equal(r.status,200,await r.clone().text());
  assert.equal((await req("/api/preparation?"+caseQuery).then(x=>x.json())).applicant,"CASE TEST");
  assert.notEqual((await req("/api/preparation?mode=application").then(x=>x.json())).applicant,"CASE TEST");
  assert.equal((await req("/api/preparation?mode=practice&case="+named.id)).status,404);
  const caseForm=new FormData();caseForm.append("requirementId","AZ-logistics-1");caseForm.append("file",new Blob(["%PDF-1.4\nFixture only\n%%EOF"],{type:"application/pdf"}),"case.pdf");
  r=await req("/api/preparation/evidence?"+caseQuery,{method:"POST",body:caseForm});assert.equal(r.status,201,await r.clone().text());const caseFile=await r.json();
  assert.equal((await req("/api/preparation/evidence?mode=application").then(x=>x.json())).some(x=>x.id===caseFile.id),false);
  const cz=await req("/api/preparation/export?"+caseQuery+"&format=zip");assert.equal(cz.status,200,await cz.clone().text());const czip=await JSZip.loadAsync(await cz.arrayBuffer());assert(Object.keys(czip.files).some(k=>k.includes(caseFile.id)));assert(!Object.keys(czip.files).some(k=>k.includes(evidence.id)));
  assert((cz.headers.get("content-disposition")||"").includes("AZKAR"));
  assert.equal((await req("/academy")).status,200);
  assert.equal((await req("/command-centre")).status,200);
  const courses=await req("/api/azkar/learning").then(r=>r.json());assert.equal(courses.length,1);assert.equal(courses[0].units,2);
  const lesson=await req("/api/azkar/learning?course=fixture").then(r=>r.json());assert.equal(lesson.units.length,2);
  r=await req("/api/azkar/learning",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({courseId:"fixture",unitId:lesson.units[0].id,completed:true})});assert.equal(r.status,200);
  assert.equal((await req("/api/azkar/learning").then(r=>r.json()))[0].completed,1);
  const command=await req("/api/azkar/command").then(r=>r.json());assert(command.cases.some(c=>c.id===named.id));
  r=await req("/api/azkar/command",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({title:"Synthetic follow-up",dueDate:"2026-12-31",priority:"high"})});assert.equal(r.status,201,await r.clone().text());const task=await r.json();
  r=await req("/api/azkar/command",{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify({id:task.id,status:"done"})});assert.equal(r.status,200);
  assert((await req("/api/azkar/command").then(r=>r.json())).tasks.some(t=>t.id===task.id&&t.status==="done"));
  for(const f of ["docx","xlsx","pdf"]){r=await req("/api/preparation/export?"+caseQuery+"&template=application&format="+f);assert.equal(r.status,200,await r.clone().text());assert((await r.arrayBuffer()).byteLength>100);}
  assert(czip.file("document-studio/management-system.docx"));assert(czip.file("document-studio/capa.docx"));
  assert.equal((await req("/simulator")).status,200);assert.equal((await req("/team-compliance")).status,200);assert.equal((await req("/regulatory")).status,200);
  const post=async(url,body)=>req(url,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});
  r=await post("/api/azkar/simulations",{kind:"audit",scheme:"logistics",track:"executive",level:"advanced",title:"Synthetic audit"});assert.equal(r.status,201,await r.clone().text());const sim=await r.json();assert(sim.questions.length>=14);assert(sim.questions.every(q=>!("correct" in q)));
  r=await post("/api/azkar/simulations?id="+sim.id,{revision:0,responses:{},finish:true});assert.equal(r.status,400);
  const answers=Object.fromEntries(sim.questions.map(q=>[q.id,{choice:0,evidence:"Synthetic exercise",notes:""}]));
  r=await post("/api/azkar/simulations?id="+sim.id,{revision:0,responses:answers,finish:false});assert.equal(r.status,200);const draft=await r.json();assert.equal(draft.revision,1);assert.equal(draft.result,null);
  r=await post("/api/azkar/simulations?id="+sim.id,{revision:1,responses:answers,finish:true});assert.equal(r.status,200,await r.clone().text());const finished=await r.json();assert.equal(finished.status,"completed");assert(finished.result.criticalErrors>0);
  assert.equal((await post("/api/azkar/simulations?id="+sim.id,{revision:2,responses:answers,finish:false})).status,409);
  const rb=await req("/api/azkar/regulatory").then(r=>r.json());assert(rb.publishers.length>=15);const source=rb.sources.find(s=>s.id==="fixture");assert(source);
  r=await post("/api/azkar/regulatory",{sourceId:"fixture",sha256:"0".repeat(64),status:"reviewed",version:"test",effectiveDate:"",scope:"Synthetic",note:"Synthetic review"});assert.equal(r.status,400);
  r=await post("/api/azkar/regulatory",{sourceId:"fixture",sha256:source.sha256,status:"reviewed",version:"test",effectiveDate:"",scope:"Synthetic",note:"Synthetic review"});assert.equal(r.status,201,await r.clone().text());
  assert.equal((await req("/api/azkar/regulatory").then(r=>r.json())).sources.find(s=>s.id==="fixture").reviewStatus,"reviewed");
  const team=await req("/api/azkar/team").then(r=>r.json());assert(team.canAssign);assert(team.members.some(m=>m.id===auditorFixture.id));
  r=await post("/api/azkar/team",{title:"Synthetic CAPA",category:"CAPA",ownerId:adminFixture.id,reviewerId:auditorFixture.id,priority:"critical",dueDate:"2026-12-31",dependencyId:""});assert.equal(r.status,201,await r.clone().text());const teamTask=await r.json();
  const taskUrl="/api/azkar/team?id="+teamTask.id;
  assert.equal((await post(taskUrl,{action:"submit",revision:0,evidenceId:"invalid",evidenceNote:"Test"})).status,400);
  r=await post(taskUrl,{action:"submit",revision:0,evidenceId:fixtureDocument.id,evidenceNote:"Synthetic evidence only"});assert.equal(r.status,200,await r.clone().text());assert.equal((await r.json()).status,"submitted");
  assert.equal((await post(taskUrl,{action:"approve",revision:1,note:"Self review"})).status,403);
  assert.equal((await req("/api/azkar/team?maintenance=1")).status,200);
  assert.equal((await req("/evidence-review")).status,200);
  const reviewWorkspace=await req("/api/preparation?"+caseQuery).then(x=>x.json());reviewWorkspace.checks["AZ-logistics-1"]={status:"verified",source:"Synthetic source reference",evidence:"Synthetic evidence",action:""};
  r=await req("/api/preparation?"+caseQuery,{method:"PUT",headers:{"content-type":"application/json"},body:JSON.stringify(reviewWorkspace)});assert.equal(r.status,200);const reviewSaved=await r.json();
  const reviewEndpoint="/api/azkar/evidence-review";
  assert.equal((await post(reviewEndpoint,{caseId:named.id,revision:reviewSaved.revision,reviewerId:adminFixture.id})).status,400);
  r=await post(reviewEndpoint,{caseId:named.id,revision:reviewSaved.revision,reviewerId:auditorFixture.id});assert.equal(r.status,201,await r.clone().text());const reviewId=(await r.json()).id,reviewUrl=reviewEndpoint+"?id="+reviewId;
  assert.equal((await post(reviewUrl,{version:0,requirementId:"AZ-logistics-1",status:"accepted",note:"Self approval"})).status,403);
  await login("demo-auditor@demo.taqyid.local");
  const detail=await req(reviewUrl).then(r=>r.json());assert(detail.canDecide&&detail.current);
  assert.equal((await req(reviewUrl+"&file="+caseFile.id)).status,200);
  assert.equal((await req(reviewUrl+"&file="+evidence.id)).status,404);
  assert.equal((await post(reviewUrl,{version:0,requirementId:"AZ-logistics-2",status:"accepted",note:"Missing evidence"})).status,400);
  r=await post(reviewUrl,{version:0,requirementId:"AZ-logistics-1",status:"accepted",note:"Synthetic test evidence inspected"});assert.equal(r.status,200,await r.clone().text());const rd=await r.json();assert.equal(rd.progress.accepted,1);assert.equal(rd.progress.complete,false);
  assert.equal((await post(reviewUrl,{version:0,requirementId:"AZ-logistics-1",status:"changes-required",note:"Stale version"})).status,409);
  await login("demo-admin@demo.taqyid.local");
  const rs=await req(reviewEndpoint+"?case="+named.id).then(r=>r.json());assert.equal(rs.review.accepted,1);assert(rs.review.current);
  r=await req("/api/preparation/evidence?"+caseQuery+"&id="+caseFile.id,{method:"DELETE"});assert.equal(r.status,200);
  const stale=await req(reviewEndpoint+"?case="+named.id).then(r=>r.json());assert.equal(stale.review.current,false);assert.equal(stale.review.complete,false);
  await login("demo-auditor@demo.taqyid.local");
  assert.equal((await req(reviewUrl+"&file="+caseFile.id)).status,404);
  assert.equal((await post(reviewUrl,{version:1,requirementId:"AZ-logistics-1",status:"accepted",note:"Changed evidence"})).status,409);
  console.log("PASS independent evidence review, attachment scoping, self-approval rejection, missing evidence rejection, revision conflict and invalidation");

  assert.equal((await req("/api/azkar/simulations?id="+sim.id)).status,404);
  assert.equal((await post("/api/azkar/regulatory",{sourceId:"fixture",sha256:source.sha256,status:"reviewed",version:"test",scope:"Test",note:"Test"})).status,403);
  r=await post(taskUrl,{action:"approve",revision:1,note:"Synthetic evidence verified"});assert.equal(r.status,200,await r.clone().text());assert.equal((await r.json()).status,"approved");
  assert((await req(taskUrl).then(r=>r.json())).some(e=>e.action==="approve"));
  console.log("PASS persistent simulation, server scoring, review conflict and user isolation; regulatory version review; independent team approval and maintenance");

  assert.equal((await req("/api/azkar/learning").then(r=>r.json()))[0].completed,0);
  assert(!(await req("/api/azkar/command").then(r=>r.json())).tasks.some(t=>t.id===task.id));
  assert.equal((await req("/api/azkar/command",{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify({id:task.id,status:"open"})})).status,404);
  console.log("PASS Academy, learning progress and task isolation, Command Centre, specialized documents and package");

  assert.equal((await req("/api/preparation?"+caseQuery)).status,404);
  assert.equal((await req("/api/preparation/evidence?"+caseQuery)).status,404);
  console.log("PASS case creation, history, milestone persistence, case/mode/user isolation and branded export");
  assert.notEqual((await req("/api/preparation?mode=practice").then(x=>x.json())).applicant,w.applicant);
  assert.equal((await req("/api/preparation/evidence?mode=practice").then(x=>x.json())).some(x=>x.id===evidence.id),false);
  assert.equal((await req("/api/preparation/export?mode=practice&format=zip")).status,403);
  console.log("PASS authentication, page render, revision conflict, mode isolation, user isolation, evidence upload, export permissions and ZIP attachment");
  const priorCookie=cookie;assert.equal((await req("/api/auth/logout",{method:"POST"})).status,200);cookie=priorCookie;assert.equal((await req("/api/auth/me")).status,401);console.log("PASS server-side logout revocation");
}catch(e){console.error(e,log);process.exitCode=1;}
finally{child.kill();await pause(1000);try{rmSync(temp,{recursive:true,force:true});}catch(e){console.warn("Temporary test database cleanup failed",e.message);}}
