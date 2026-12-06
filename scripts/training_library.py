"""Curated local training import. No third-party originals or private text are committed."""
import json,hashlib,re
import fitz
from pathlib import Path
def import_training(root,base,stage,byid,rows,put):
 cfg=json.loads((root/'training'/'library-catalog.json').read_text(encoding='utf-8'))
 folder=cfg['sourceFolder']
 for item in cfg['sources']:
  sid=item['id']; name=item['file']
  put(sid,item['title'],folder,name,'training-reference',item['edition'],'training-reference',note=item['note']+' Local study; not normative text or an accredited qualification.')
  if sid in byid:
   byid[sid].update(trainingCategory=item['category'],trainingMode=item['mode'])
   original=base/folder/name
   if original.suffix.lower()=='.pdf':
    with fitz.open(original) as pdf:
     sections=[{'title':title,'page':page} for level,title,page in pdf.get_toc() if level==1 and 1<=page<=len(pdf)]
     byid[sid].update(sourcePages=len(pdf),textPages=sum(len(page.get_text().strip())>=40 for page in pdf),trainingSections=sections)

 for name,status,note in cfg['archiveOnly']:
  p=base/folder/name
  if p.is_file():rows.append({'source':folder+'/'+name,'status':status,'note':note})
 # Original AZKAR learning guides are versioned in Git, independent of third-party corpus.
 for item in cfg.get('authored',[]):
  p=root/'training'/item['file']
  b=p.read_bytes(); sid=item['id']
  (stage/(sid+'.txt')).write_bytes(b)
  byid[sid]={'id':sid,'title':item['title'],'file':sid+'.txt','kind':'training-reference','url':'','sha256':hashlib.sha256(b).hexdigest(),'bytes':len(b),'reviewStatus':'pending-review','ingestedAt':'2026-12-06','origin':'repository/training/'+item['file'],'edition':'1.0','quality':'original-study-guide','note':'AZKAR original learning exercise, based on identified source documents; practical design, not a regulatory determination.','trainingCategory':item['category'],'trainingMode':'workshop'}
  rows.append({'id':sid,'source':'repository/training/'+item['file'],'status':'imported'})
 # Every original is accounted for. Existing imported source and exact duplicates retain their entries.
 used={x.get('origin') for x in byid.values()}
 listed={x.get('source') for x in rows}
 for p in sorted((base/folder).rglob('*')):
  if not p.is_file():continue
  rel=folder+'/'+p.relative_to(base/folder).as_posix()
  if rel not in used and rel not in listed:
   rows.append({'source':rel,'status':'retained-alternate-or-original','note':'Retained as original/alternate format. Review before additional indexing; avoid duplicate learning material.'})
