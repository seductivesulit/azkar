from pathlib import Path
import json,hashlib,sys
root=Path(__file__).resolve().parents[1]
target=Path(sys.argv[1]) if len(sys.argv)>1 else root/'knowledge'/'azkar-import-stage'
m=json.loads((target/'manifest.json').read_text(encoding='utf8')); r=json.loads((target/'import-report.json').read_text(encoding='utf8'))
cfg=json.loads((root/'training'/'library-catalog.json').read_text(encoding='utf8'))
rows={s['id']:s for s in m}; entries={x['source']:x for x in r['inventory']}
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
for x in cfg['sources']:
 s=rows[x['id']]; assert s['kind']=='training-reference' and s['trainingMode']==x['mode'],x['id']
 original=root.parent/s['origin']; assert sha(original)==s['originSha256'],x['id']
 assert sha(target/s['file'])==s['sha256'],x['id']
for x in cfg['authored']:
 s=rows[x['id']]; assert sha(root/'training'/x['file'])==s['sha256']==sha(target/s['file'])
source_paths=[x for x in entries if x.startswith('Jakim Training/')]
classified={x.get('source') for x in r['results']}|{x.get('origin') for x in m}
assert all(x in classified for x in source_paths)
master=rows['local-training-competency-master']
assert master['sourcePages']==195 and len(master['trainingSections'])==25
assert rows['local-training-audit-sample']['sourcePages']==20
assert rows['local-training-risk-sop']['sourcePages']==7
assert rows['local-training-governance-maqasid']['sourcePages']==24
assert not any(s.get('origin')=='Jakim Training/oic-standards-halal.pdf' for s in m)
assert any(x['source']=='Jakim Training/oic-standards-halal.pdf' and x['status']=='damaged-pdf' for x in r['results'])
old=root/'knowledge'/'azkar'/'manifest.json'
changed=[]
if old.is_file():
 for s in json.loads(old.read_text(encoding='utf8')):
  if s['id'] in rows and s['sha256']!=rows[s['id']]['sha256']:changed.append(s['id'])
assert not changed,changed
print(json.dumps({'trainingFolderFiles':len(source_paths),'classified':len(source_paths),'addedSources':len(cfg['sources'])+len(cfg['authored']),'totalKnowledgeSources':len(m),'learningResources':sum(s['kind'] in ('training','training-reference') for s in m),'masterPages':master['sourcePages'],'masterVolumeBookmarks':len(master['trainingSections']),'oldSourceContentChanges':changed,'hashVerification':'passed'}))
