from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]; stage=root/'knowledge'/'azkar-import-stage'
a=json.loads((root/'knowledge'/'training-source-analysis.json').read_text(encoding='utf8'))
m=json.loads((stage/'manifest.json').read_text(encoding='utf8'));r=json.loads((stage/'import-report.json').read_text(encoding='utf8'))
by={x.get('origin'):x for x in m}; status={x.get('source'):x for x in r['results']}
aliases={
'DECK_Competency_Playbook_195p.txt':'local-training-competency-master',
'DECK_Halal_Audit_23p.txt':'local-training-audit-consumerism',
'DECK_HAS_Academy_120p.txt':'local-training-has-academy',
'DECK_HAS_Foodservice_142p.txt':'local-training-has-foodservice',
'DECK_HAS_IDCP_115p.txt':'local-training-has-idcp',
'DECK_HQA_Practices_97p.txt':'local-training-quality-audit',
'DECK_Internal_Halal_Audit_83p.txt':'local-training-audit-deck',
'DECK_Kursus_Eksekutif_Halal_43p.txt':'local-training-he-risk',
'DECK_TOT_MPPHM_MIHA_79p.txt':'local-training-tot-mpphm',
'HALAL_INTEGRITY_BOOK_FULLTEXT.txt':'local-training-logistics-integrity',
'HPB_PLH_REGISTER_JUN2026-FULLTEXT.txt':'local-training-hpb-june',
'SIRIM_ATP_2026-FULLTEXT.txt':'local-training-sirim-catalogue',
'TEACHING_Deck_PolyCC_HalalExecutive.txt':'local-training-he-polytechnic',
'TEACHING_Deck_PolyCC_HalalExecutive.pdf':'local-training-he-polytechnic',
'TEACHING_MHMS2020_ENG.txt':'local-training-mhms-english',
'UITM_74866_HE_TRAINING_ASSESSMENT-FULLTEXT.txt':'local-training-competency-evaluation',
'albarakah_ultimate_guide.md':'web-reference-albarakah',
'albarakah_ultimate_guide.html':'web-reference-albarakah',
'scribd_lbb_hscm.md':'web-reference-scribd-hscm',
'scribd_lbb_hscm.html':'web-reference-scribd-hscm'
}
for x in a:
 if x['file'].startswith('JAKIM-Aligned_Halal_Competency_Training_Playbook') and x['file'].endswith('.docx'):aliases[x['file']]='local-training-competency-master'
out=[]
for x in a:
 path='Jakim Training/'+x['file']; source=by.get(path); decision=status.get(path,{})
 row={k:x[k] for k in ['file','sha256','bytes','type','pages','textPages','chars','archiveIntegrity','duplicateOf'] if k in x}
 row['classification']='indexed' if source else ('alternate-format' if x['file'] in aliases else decision.get('status','retained-original'))
 row['linkedSource']=source['id'] if source else aliases.get(x['file'])
 if source: row['category']=source.get('trainingCategory','Existing resource')
 if decision.get('note'):row['note']=decision['note']
 out.append(row)
p=root/'training'/'source-audit-2026-12-06.json';p.write_text(json.dumps({'files':len(out),'uniqueHashes':len({x['sha256'] for x in out}),'sourceRoot':'Jakim Training','records':out},ensure_ascii=False,indent=2),encoding='utf8')
from collections import Counter
print(json.dumps(dict(Counter(x['classification'] for x in out))))
