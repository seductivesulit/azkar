from pathlib import Path
import json,hashlib,re,datetime,os,shutil,sys
import fitz
ROOT=Path(__file__).resolve().parents[1]
BASE=Path(sys.argv[1]) if len(sys.argv)>1 else ROOT.parent
TARGET=ROOT/'knowledge'/'azkar'
STAGE=TARGET.parent/'azkar-import-stage'
if STAGE.exists(): raise SystemExit('Staging exists; review before replacing')
if TARGET.is_dir():
 shutil.copytree(TARGET,STAGE,ignore=shutil.ignore_patterns('semantic-index.json','*.tmp'))
else:
 STAGE.mkdir(parents=True)
manifest=json.loads((STAGE/'manifest.json').read_text(encoding='utf-8-sig')) if (STAGE/'manifest.json').is_file() else []
byid={x['id']:x for x in manifest}
stamp=datetime.datetime.now(datetime.timezone.utc).isoformat()
sha=lambda b:hashlib.sha256(b).hexdigest()
rows=[]
def put(id,title,folder,name,kind,edition,quality='text',url='',note=''):
 p=BASE/folder/name
 if not p.is_file():
  rows.append({'id':id,'status':'missing','source':folder+'/'+name});return
 raw=p.read_bytes()
 if p.suffix.lower()=='.pdf':
  with fitz.open(p) as doc:
   pages=[x.get_text() for x in doc]
  content='\n'.join(f'===== PDF PAGE {i+1} =====\n{t}' for i,t in enumerate(pages))
  meaningful=sum(len(t.strip())>=40 for t in pages)
  if meaningful<max(1,len(pages)//2):
   rows.append({'id':id,'status':'insufficient-text','source':folder+'/'+name,'pages':len(pages),'textPages':meaningful});return
 else:
  content=raw.decode('utf-8-sig',errors='strict')
  content=re.sub(r'^--- (?:PDF )?PAGE (\d+) ---[ \t]*(?=\r?$)',r'===== PDF PAGE \1 =====',content,flags=re.M)
  content=re.sub(r'^===== PDF PAGE (\d+) \(manual page [^)]+\) =====\s*$',r'===== PDF PAGE \1 =====',content,flags=re.M)
 if len(content.strip())<200:
  rows.append({'id':id,'status':'insufficient-text','source':folder+'/'+name});return
 b=content.encode('utf-8');(STAGE/(id+'.txt')).write_bytes(b)
 byid[id]={'id':id,'title':title,'file':id+'.txt','kind':kind,'url':url,'sha256':sha(b),'bytes':len(b),'reviewStatus':'pending-review','ingestedAt':stamp,'origin':folder+'/'+name,'originSha256':sha(raw),'edition':edition,'quality':quality,'note':note}
 rows.append({'id':id,'status':'imported','kind':kind,'edition':edition,'quality':quality,'bytes':len(b),'source':folder+'/'+name})
S='jakim ms standards 2026'; T='Jakim Training'; F='FHCB'; J='jkm'
# Keep the existing MHMS exact-page anchors intact; record the verified source file provenance without rewriting its content.
p=BASE/S/'MHMS2020_OFFICIAL.pdf'
if p.is_file() and 'mhms' in byid:
 byid['mhms'].update(origin=S+'/'+p.name,originSha256=sha(p.read_bytes()),edition='2020',quality='text',note='Existing page-preserving MHMS extraction retained to preserve clause anchors.')
if 'mhms' not in byid:
 put('mhms','Malaysian Halal Management System 2020',S,'MHMS2020_OFFICIAL.pdf','official-copy','2020',url='https://www.halal.gov.my/')
if 'sertu' not in byid:
 put('sertu','Garis Panduan Sertu JAKIM',S,'GARIS_PANDUAN_SERTU_JAKIM-FULLTEXT.txt','official-copy','undated',url='https://www.halal.gov.my/')
put('mpphm-2020','MPPHM Domestik 2020 — base edition',F,'MPPHMDomestik2020.pdf','official-copy','2020',url='https://www.halal.gov.my/',note='Base edition; reconcile Circular 1/2026 before applying.')
put('mpphm-2026-ocr','MPPHM 2020 amendment — Circular 1/2026 OCR',S,'PPSHMBIL1-2026-OCR-COMPLETE.txt','ocr-review','2026','ocr',note='OCR contains recognition errors; confirm exact clauses against scanned original, not validated automatically.')
put('mpphm-2026-parse','Circular 1/2026 amended manual — research parse',S,'ppshmbil1-2026-amended-manual-full-parse.md','review-required','2026','research')
put('fhcb-gazette-2026','Recognized FHCB and authorities — 21 August 2026',S,'FHCB_GAZETTE_21AUG2026_OFFICIAL.pdf','official-copy','2026-08-21',url='https://www.halal.gov.my/',note='Dated snapshot; verify ongoing recognition and scope before reliance.')
put('fhcb-procedures','FHCB appointment procedures — updated 31 October 2025',F,'FHCBprocedureupdated31102025.pdf','official-copy','2025-10-31',url='https://www.halal.gov.my/')
put('fhcb-declaration','FHCB declaration form — 17 November 2026',F,'FHCBDECLARATION_17112026.pdf','review-required','2026-11-17',note='Form reference; verify provenance and applicability.')
put('fhcb-appointment','Procedures for appointment of FHCB',F,'ProceduresAppoinmentFHCB.pdf','review-required','undated')
put('slaughter-guidance','Slaughter guidance — local JAKIM collection',F,'persembelihan.pdf','review-required','undated')
put('hpb-plh-2026','HPB training provider register — November 2026',S,'HPB_PLH_REGISTER_NOV2026-FULLTEXT.txt','review-required','2026-11','text',note='Dated provider register; confirm against original PDF and current publisher.')
put('rs-bm-2026','Strategic partners register — November 2026 (BM)',S,'JAKIM_RS_REGISTER_NOV2026_BM-FULLTEXT.txt','review-required','2026-11')
put('rs-en-2026','Strategic partners register — November 2026 (EN)',S,'JAKIM_RS_REGISTER_NOV2026_EN-FULLTEXT.txt','review-required','2026-11')
put('self-monitoring-2025','JAKIM Circular 1/2025 self-monitoring — OCR',S,'JAKIM_PEKELILING_1-2025_Self-Monitoring-OCR.txt','ocr-review','2025','ocr')
put('ms1500-2019','MS 1500:2019 — full-text OCR',S,'MS1500-2019-FULLTEXT-OCR.txt','ocr-review','2019','ocr',note='Licensed scan; use only in authorized local deployment. OCR not a validated clause source.')
for i in (1,2,3):
 put(f'ms2400-{i}-2019',f'MS 2400-{i}:2019 — '+['Transportation','Warehousing','Retailing'][i-1],S,f'MS2400-{i}-2019-FULLTEXT.txt','standard-review','2019','text',note='Local standard text. Confirm license, completeness and edition before clause approval.')
put('ms1900-2014','MS 1900:2014 — Shariah-based QMS',S,'ms1900_2014_fulltext.txt','standard-review','2014')
put('ms2610-2015','MS 2610:2015 — Muslim friendly hospitality',S,'ms-2610-2015.pdf','standard-review','2015')
for code in ('2424','2636'):
 put('ms'+code+'-preview',f'MS {code}:2019 — MySOL preview only',S,f'MYSOL_MS{code}_2019_preview-FULLTEXT.txt','preview','2019','preview',url='https://mysol.jsm.gov.my/',note='Preview is not full normative text.')
put('ms-reference-2026','Malaysian Standards reference research 2026',S,'JAKIM_MS_Standards_Reference_2026.md','review-required','2026','research')
put('circulars-2026-research','JAKIM 2026 circulars — research analysis',S,'jakim-circulars-2026-parsed.md','review-required','2026','research')
put('mpphm-2014-archived','MPPHM 2014 — historical edition',S,'MPPHM2014_Semakan-Ketiga-FULLTEXT.txt','archived','2014','text',note='Historical reference only; excluded from current retrieval.')
if 'mpphm-2014-archived' in byid:byid['mpphm-2014-archived']['reviewStatus']='superseded'
# Preserve the 11 existing course IDs so assessments and learning progress remain linked.
courses=[('logistics','Logistics and warehousing','1_MS2400_Logistics_Warehouse'),('executive','Halal Executive','2_Halal_Executive'),('has','Halal Assurance System','3_HAS'),('ihcs','Internal Halal Control System','4_IHCS'),('portal','MYeHALAL and MyHALALINGREDIENTS','5_MYeHALAL_MyHALALINGREDIENTS'),('audit','Food safety and internal audit','6_Halal_FoodSafety_Internal_Audit'),('certification','Certification preparation','7_Ultimate_Certification_Guide'),('external-audit','External audit preparation','8_External_Audit_Preparation'),('checklist','Audit checklist','9_JAKIM_Audit_Checklist_2026'),('international','International certification','10_International_Certification'),('mhms-companion','MHMS implementation companion','11_MHMS2020_Web_Companion')]
for id,title,name in courses:put(id,title,T,'TRAINING_PLAYBOOK_'+name+'.md','training','2026-12-05','training',note='User-supplied internal learning material. Review current normative sources and accredited-provider requirements.')
for id,title,name in [('trainer-handbook','Combined trainer handbook','COMBINED_TRAINER_HANDBOOK.md'),('trainee-handbook','Combined trainee handbook','COMBINED_TRAINEE_HANDBOOK.md'),('trainee-workbook','Trainee workbook','TRAINEE_WORKBOOK.md'),('trainer-guide','Trainer guide — playbooks 1–6','TRAINER_GUIDE_PLAYBOOKS_1-6.md'),('course-materials','Eight-course materials master pack','COURSE_MATERIALS_MASTER_PACK.md'),('learning-materials','Teaching and learning materials master','TEACHING_LEARNING_MATERIALS_MASTER.md'),('training-ecosystem','JAKIM training ecosystem 2026','JAKIM_HALAL_TRAINING_ECOSYSTEM_DEEPDIVE_2026.md'),('logistics-expanded','Extended MS 2400 logistics and warehouse playbook','MS2400_Halal_Logistics_Warehouse_Training_Playbook.md')]:
 put(id,title,T,name,'training-reference','2026','training')
for p in sorted((BASE/J).glob('*.pdf')):
 put('jkm-'+re.sub('[^a-z0-9]+','-',p.stem.lower()).strip('-'),p.stem+' — Halal information',J,p.name,'review-required','undated','text',note='Local information reference; not a normative standard.')
# Recovered extracts retain original facsimile provenance and page coverage.
for pdf in sorted((BASE/S/'circulars-archive').glob('PEK*.pdf')):
 extract=pdf.with_name(pdf.stem+'-FULLTEXT.txt')
 if not extract.is_file() or extract.stat().st_size==0:
  rows.append({'status':'missing-extract','source':S+'/circulars-archive/'+pdf.name});continue
 sid='circular-'+re.sub('[^a-z0-9]+','-',pdf.stem.lower()).strip('-')
 with fitz.open(pdf) as doc: pages=len(doc)
 text=extract.read_text(encoding='utf-8-sig')
 markers=[int(x) for x in re.findall(r'^--- (?:PDF )?PAGE (\d+) ---[ \t]*$',text,re.M)]
 complete=markers==list(range(1,pages+1))
 put(sid,'JAKIM circular reference: '+pdf.stem,S,'circulars-archive/'+extract.name,'ocr-review','historical / applicability pending','ocr',note='Recovered OCR reference. Compare original facsimile and current applicability before reliance. '+('Page markers match all PDF pages.' if complete else 'Page boundaries are not independently mapped.'))
 if sid in byid:
  byid[sid].update(facsimile=S+'/circulars-archive/'+pdf.name,facsimileSha256=sha(pdf.read_bytes()),facsimilePages=pages,pageCoverageVerified=complete)
put('bph-announcement-index','BPH announcement discovery index',S,'BPH_ANNOUNCEMENT_LINKS.txt','review-required','2026-12-06','index',url='https://sites.google.com/islam.gov.my/skkbph/hebahan-halal-malaysia',note='Titles, dates and in-suite correlations only; not full announcement texts.')
for sid,title,folder,name,kind,quality in [
 ('web-reference-dne-ms2400','DNE MS 2400 industry training reference',S,'dne_ms2400_industry','review-required','secondary'),
 ('web-reference-jommohon-mhms','Jom Mohon Halal MHMS web rendering',S,'jommohonhalal_mhms2020','review-required','secondary'),
 ('web-reference-albarakah','Al-Barakah certification preparation guide',T,'albarakah_ultimate_guide','training-reference','secondary'),
 ('web-reference-scribd-hscm','Halal Supply Chain Management Insights — public preview',T,'scribd_lbb_hscm','preview','preview')]:
 original=BASE/folder/(name+'.html')
 put(sid,title,folder,name+'_from-html.md',kind,'captured 2026-12-06',quality,note='Sanitized secondary web capture; not a normative source. '+('Public front matter only; complete publication not available.' if kind=='preview' else 'Verify against primary sources.'))
 if sid in byid and original.is_file():
  byid[sid].update(facsimile=folder+'/'+original.name,facsimileSha256=sha(original.read_bytes()))
  rows.append({'id':sid,'status':'converted-to-markdown','source':folder+'/'+original.name,'replacement':folder+'/'+name+'_from-html.md'})

# Internal implementation playbooks and research: local-only learning, not normative text.
for doc in sorted((BASE/S/'Playbooks').glob('Playbook_*.md')):
 code=doc.stem.split('_')[1].lower()
 sid='local-study-'+code
 title=doc.stem.replace('Playbook_','').replace('_',' — ')
 put(sid,title+' implementation playbook',S,'Playbooks/'+doc.name,'training-reference','local 2026 study edition','research',note='Implementation learning guide; verify every mandatory claim against applicable primary text. Local retrieval only.')
for i,doc in enumerate(sorted((BASE/S).glob('DeepDives_Group*.md')),1):
 put('local-research-group-'+str(i),doc.stem.replace('_',' '),S,doc.name,'review-required','local 2026 research','research',note='Research synthesis, not a full licensed standard. Local retrieval only.')
for sid,title,name in [
 ('professional','Professional audit and compliance playbook','JAKIM_Halal_Certification_Professional_Playbook.md'),
 ('process','Certification process, training and resources','JAKIM_Halal_Certification_Process_Resources.md'),
 ('standards','Malaysian Standards elaborated reference','JAKIM_MS_Standards_Full_Elaborated_Details.md'),
 ('verification','17-standard verification dossier','JAKIM_17_MS_DEEP_CRAWL_VERIFIED_2026.md'),
 ('2025-addendum','2025 standards research addendum','RECOVERED_2025_STANDARDS_DEEP_DIVE.md')]:
 put('local-research-'+sid,title,S,name,'review-required','local 2026 research','research',note='User-supplied research; check currency and primary source. Local retrieval only.')
put('local-study-training-ecosystem','Training ecosystem — Round 5',T,'JAKIM_TRAINING_ECOSYSTEM_R5.md','training-reference','local 2026 study edition','research',note='Supplementary learning. Local retrieval only.')

from training_library import import_training
import_training(ROOT,BASE,STAGE,byid,rows,put)

# Inventory all source files, not arbitrary unreviewed content. No raw files or text copied to Git.
seen={};inventory=[]
for folder in (F,S,T,J):
 for p in sorted((BASE/folder).rglob('*')):
  if not p.is_file():continue
  digest=sha(p.read_bytes());key=folder+'/'+str(p.relative_to(BASE/folder)).replace('\\','/')
  inventory.append({'source':key,'sha256':digest,'bytes':p.stat().st_size,'duplicateOf':seen.get(digest)})
  seen.setdefault(digest,key)
(STAGE/'manifest.json').write_text(json.dumps(list(byid.values()),ensure_ascii=False,indent=2),encoding='utf-8')
(STAGE/'import-report.json').write_text(json.dumps({'files':len(inventory),'unique':len(seen),'inventory':inventory,'results':rows},ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'stage':str(STAGE),'files':len(inventory),'unique':len(seen),'sources':len(byid),'imported':sum(x['status']=='imported' for x in rows),'exceptions':[x for x in rows if x['status']!='imported'],'kinds':{k:sum(x['kind']==k for x in byid.values()) for k in sorted(set(x['kind'] for x in byid.values()))}},ensure_ascii=True))
