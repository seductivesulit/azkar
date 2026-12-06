from pathlib import Path
import json,hashlib,re,zipfile,xml.etree.ElementTree as ET
import fitz
fitz.TOOLS.mupdf_display_errors(False)
base=Path(__file__).resolve().parents[2]/'Jakim Training'
rows=[];seen={}
for p in sorted(base.rglob('*')):
 if not p.is_file():continue
 b=p.read_bytes();h=hashlib.sha256(b).hexdigest();r={'file':p.relative_to(base).as_posix(),'bytes':len(b),'sha256':h,'duplicateOf':seen.get(h),'type':p.suffix.lower()};seen.setdefault(h,p.name)
 try:
  if p.suffix.lower()=='.pdf':
   with fitz.open(p) as doc:
    ts=[page.get_text().strip() for page in doc]
    r.update(pages=len(ts),textPages=sum(len(t)>40 for t in ts),chars=sum(map(len,ts)),sample=' '.join(next((t for t in ts if len(t)>80),'').split())[:300],imagePages=sum(bool(page.get_images()) for page in doc))
  elif p.suffix.lower() in ('.md','.txt'):
   t=b.decode('utf-8-sig');r.update(chars=len(t),sample=' '.join(t[:450].split())[:300],headings=re.findall(r'^#{1,3} .+',t,re.M)[:4],markers=len(re.findall(r'(?im)^[-= ]*(?:PDF PAGE|PAGE|SLIDE)\s+\d+',t)))
  elif p.suffix.lower() in ('.docx','.pptx','.xlsx'):
   with zipfile.ZipFile(p) as z:
    r['archiveIntegrity']='valid' if z.testzip() is None else 'corrupt'
    names=[n for n in z.namelist() if n=='word/document.xml' or re.fullmatch(r'ppt/slides/slide\d+\.xml',n)]
    if names:
     texts=[' '.join(t.text or '' for t in ET.fromstring(z.read(n)).iter() if t.tag.endswith('}t')) for n in names]
     r.update(chars=sum(map(len,texts)),sample=' '.join(' '.join(texts).split())[:300])
 except Exception as e:r['error']=str(e)[:200]
 rows.append(r)
out=Path(__file__).resolve().parents[1]/'knowledge'/'training-source-analysis.json'
out.write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps({'files':len(rows),'unique':len(seen),'pdfs':[dict((k,r[k]) for k in ('file','pages','textPages','chars','sample','duplicateOf','sha256') if k in r) for r in rows if r['type']=='.pdf'],'text':[dict((k,r[k]) for k in ('file','chars','sample','markers','duplicateOf') if k in r) for r in rows if r['type'] in ('.md','.txt') and not r['file'].startswith(('TRAINING_PLAYBOOK','COMBINED_'))],'office':[dict((k,r[k]) for k in ('file','chars','sample','archiveIntegrity','duplicateOf') if k in r) for r in rows if r['type'] in ('.docx','.pptx','.xlsx')],'errors':[r for r in rows if 'error'in r]},ensure_ascii=True))
