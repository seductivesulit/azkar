from pathlib import Path
import json,hashlib,sys,re
root=Path(__file__).resolve().parents[1]
p=Path(sys.argv[1]) if len(sys.argv)>1 else root/'knowledge'/'azkar'
base=root.parent
sha=lambda f:hashlib.sha256(f.read_bytes()).hexdigest()
m=json.loads((p/'manifest.json').read_text(encoding='utf8'))
r=json.loads((p/'import-report.json').read_text(encoding='utf8'))
for s in m:
 f=p/(s['id']+'.txt')
 assert f.stat().st_size==s['bytes'] and sha(f)==s['sha256'],s['id']
for x in r['inventory']:
 f=base/x['source']
 assert f.stat().st_size==x['bytes'] and sha(f)==x['sha256'],x['source']
circs=[s for s in m if s['id'].startswith('circular-')]
web=[s for s in m if s['id'].startswith('web-reference-')]
assert len(circs)>=13 and len(web)==4
for s in circs+web:
 assert sha(base/s['facsimile'])==s['facsimileSha256'],s['id']
 if s in circs:
  assert s['kind']=='ocr-review'
  if s['pageCoverageVerified']:
   markers=re.findall(r'^===== PDF PAGE (\d+) =====$',(p/(s['id']+'.txt')).read_text(encoding='utf8'),re.M)
   assert list(map(int,markers))==list(range(1,s['facsimilePages']+1)),s['id']
assert any(s['id']=='bph-announcement-index' for s in m)
assert next(s for s in web if s['id']=='web-reference-scribd-hscm')['kind']=='preview'
assert len([x for x in r['results'] if x['status']=='converted-to-markdown'])==4
allowed={'.pdf','.txt','.md','.docx','.pptx','.xlsx','.png','.jpg','.jpeg','.webp'}
unavailable=[x['source'] for x in r['inventory'] if not(0<x['bytes']<=100*1024*1024 and Path(x['source']).suffix.lower() in allowed)]
print(json.dumps({'sources':len(m),'originals':r['files'],'unique':r['unique'],'circularReferences':len(circs),'pageMatchedCirculars':sum(s['pageCoverageVerified'] for s in circs),'pagesMatched':sum(s['facsimilePages'] for s in circs if s['pageCoverageVerified']),'webConversions':len(web),'emptyFiles':sum(x['bytes']==0 for x in r['inventory']),'unavailableRawFiles':unavailable,'availableOriginals':r['files']-len(unavailable),'integrity':'pass'}))
