from pathlib import Path
import os, tempfile, shutil, subprocess, time, json, urllib.request, sys
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
engine=os.environ.get('AZKAR_BROWSER_ENGINE','edge')
if engine not in ('edge','chromium','firefox','webkit'): raise ValueError('Unsupported browser engine')
port=int(os.environ.get('AZKAR_BROWSER_PORT','3221'))
if not 3221<=port<=3239: raise ValueError('Isolated browser test port out of range')
base=f'http://127.0.0.1:{port}'
routes=['/command-centre','/dashboard','/notifications','/forecast','/alerts','/regulatory','/knowledge','/clauses','/academy','/curriculum','/intelligence','/preparation','/simulator','/evidence-review','/controlled-documents','/team-compliance','/audits','/has/policy','/has','/certificates','/products','/suppliers','/raw-materials','/traceability','/documents','/personnel','/calendar','/help','/settings']
with tempfile.TemporaryDirectory(prefix='azkar-browser-') as tmp:
 t=Path(tmp); db=t/'fixture.db'; shutil.copyfile(ROOT/'prisma'/'dev.db',db)
 corpus=Path(os.environ['AZKAR_BROWSER_CORPUS']).resolve() if os.environ.get('AZKAR_BROWSER_CORPUS') else ROOT/'knowledge'/'azkar'
 if not (corpus/'import-report.json').exists(): corpus=ROOT/'knowledge'/'azkar-import-stage'
 log=(t/'server.log').open('w',encoding='utf-8')
 env={**os.environ,'DATABASE_URL':'file:'+db.as_posix(),'AZKAR_KNOWLEDGE_DIR':str(corpus),'AZKAR_SEMANTIC':'0','NODE_ENV':'production'}
 proc=subprocess.Popen(['node',str(ROOT/'node_modules'/'next'/'dist'/'bin'/'next'),'start','-H','127.0.0.1','-p',str(port)],cwd=ROOT,env=env,stdout=log,stderr=log)
 try:
  for _ in range(90):
   try:
    if urllib.request.urlopen(base+'/api/health',timeout=2).status==200:break
   except Exception:time.sleep(1)
  else:raise RuntimeError('fixture server not ready')
  with sync_playwright() as p:
   if engine=='edge': browser=p.chromium.launch(channel='msedge',headless=True)
   else: browser=getattr(p,engine).launch(headless=True)
   c=browser.new_context(viewport={'width':1440,'height':900},device_scale_factor=1)
   page=c.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   assert page.goto(base+'/').status==200
   page.get_by_role('heading',name='Confidence in every Halal preparation.').wait_for()
   page.locator('img[alt="AZKAR — Halal Audit & Compliance Training"]').wait_for()
   page.wait_for_function('Array.from(document.images).every(i=>i.complete&&i.naturalWidth>0)')
   output=ROOT/'knowledge'/'brand-test-evidence'/engine;output.mkdir(parents=True,exist_ok=True)
   page.screenshot(path=str(output/'home-desktop.png'),full_page=True)
   login=c.request.post(base+'/api/auth/login',headers={'origin':base},data={'email':'demo-admin@demo.taqyid.local','password':'Demo!2026'})
   assert login.status==200,login.text()
   assert page.goto(base+'/dashboard').status==200
   page.keyboard.press('Control+k');page.get_by_role('dialog',name='Navigate AZKAR').wait_for()
   page.get_by_role('textbox',name='Search modules').fill('clause')
   page.get_by_role('dialog').get_by_role('link',name='Clause Assurance').click()
   page.wait_for_url('**/clauses')
   page.get_by_role('heading',name='Clause assurance register').wait_for()
   for route in routes:
    response=page.goto(base+route,wait_until='domcontentloaded');assert response.status==200,(route,response.status)
    assert page.url.startswith(base+route),page.url
   page.goto(base+'/knowledge');page.get_by_role('heading',name='Explore the evidence.').wait_for()
   page.get_by_label('Search the knowledge library').fill('MS 2400-2 warehouse segregation')
   page.get_by_role('button',name='Search evidence').click()
   page.get_by_role('heading',name='Source coverage').wait_for(timeout=30000)
   page.get_by_role('link',name='Open source').first.wait_for()
   page.screenshot(path=str(output/'knowledge-desktop.png'),full_page=True)
   page.get_by_role('link',name='Open source').first.click()
   page.wait_for_url('**/regulatory?source=**')
   page.get_by_role('heading',name='Source reader').wait_for()
   page.locator('#source-reader pre').wait_for()
   page.get_by_label('Source part number').wait_for()
   page.goto(base+'/regulatory');page.get_by_role('heading',name='Regulatory source & version register').wait_for()
   page.get_by_role('button',name='MPPHM Domestik 2020 — base edition',exact=False).wait_for(timeout=30000)
   page.get_by_role('button',name='MPPHM Domestik 2020 — base edition',exact=False).click()
   page.get_by_role('heading',name='Source reader').wait_for()
   page.locator('pre').wait_for()
   page.get_by_role('button',name='Load inventory').click()
   inventory=json.loads((corpus/'import-report.json').read_text(encoding='utf8'))
   page.get_by_text(f"{inventory['files']} files · {inventory['unique']} distinct SHA-256 fingerprints").wait_for(timeout=15000)
   page.screenshot(path=str(output/'regulatory-desktop.png'),full_page=True)
   page.goto(base+'/academy');page.get_by_role('heading',name='Halal Learning Academy').wait_for()
   page.get_by_role('textbox',name='Find learning material').fill('Halal Executive')
   page.get_by_role('button',name='Halal Executive',exact=False).first.click()
   page.get_by_role('button',name='Mark unit read').wait_for()
   page.screenshot(path=str(output/'academy-desktop.png'),full_page=True)
   if any(x.get('id')=='local-training-competency-master' for x in json.loads((corpus/'manifest.json').read_text(encoding='utf8'))):
    page.get_by_label('Find learning material').fill('25 volumes')
    page.get_by_role('button',name='Professional development',exact=True).click()
    page.get_by_role('button',name='JAKIM-aligned competency master playbook',exact=False).click()
    page.get_by_role('heading',name='JAKIM-aligned competency master playbook — 25 volumes').wait_for(timeout=30000)
    page.get_by_text('Practice material includes worked answers.',exact=False).wait_for()
    assert page.locator('select option').count()>=190
    labels=page.locator('select option').all_text_contents()
    assert any('VOLUME 11' in x for x in labels)
    page.get_by_role('button',name='All resources',exact=True).click()
    page.get_by_label('Find learning material').fill('AZKAR practical workshop')
    page.get_by_role('button',name='AZKAR practical workshop — Halal risk control and HCP',exact=False).click()
    page.get_by_role('heading',name='AZKAR practical workshop — Halal risk control and HCP').wait_for()
    assert page.locator('select option').count()==4
    page.screenshot(path=str(output/'training-workshop-desktop.png'),full_page=True)
    print('PASS training master volume navigator, category filters and authored workshop')
   page.set_viewport_size({'width':390,'height':844});page.goto(base+'/dashboard')
   page.get_by_role('button',name='Menu',exact=True).click()
   page.get_by_role('dialog',name='Navigate AZKAR').wait_for()
   page.get_by_role('textbox',name='Search modules').fill('regulatory')
   page.get_by_role('dialog').get_by_role('link',name='Regulatory Library').click()
   page.wait_for_url('**/regulatory');page.get_by_role('heading',name='Regulatory source & version register').wait_for()
   assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')
   page.screenshot(path=str(output/'regulatory-mobile.png'),full_page=True)
   page.goto(base+'/knowledge');page.get_by_role('heading',name='Explore the evidence.').wait_for()
   page.get_by_label('Search the knowledge library').fill('MHMS internal audit')
   page.get_by_role('button',name='Search evidence').click()
   page.get_by_role('heading',name='Source coverage').wait_for(timeout=30000)
   assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')
   page.screenshot(path=str(output/'knowledge-mobile.png'),full_page=True)
   auditor=browser.new_context(viewport={'width':1440,'height':900})
   auth=auditor.request.post(base+'/api/auth/login',headers={'origin':base},data={'email':'demo-auditor@demo.taqyid.local','password':'Demo!2026'})
   assert auth.status==200
   ap=auditor.new_page();ap.goto(base+'/dashboard');ap.keyboard.press('Control+k');ap.get_by_role('dialog').wait_for()
   assert ap.get_by_role('dialog').get_by_role('link',name='Predictive Workload').count()==0
   assert ap.get_by_role('dialog').get_by_role('link',name='Clause Assurance').count()==1
   auditor.close()
   assert not errors,errors
   print(json.dumps({'engine':engine,'browserVersion':browser.version,'routes':len(routes),'desktopSearch':'passed','mobileNavigation':'passed','sourceReader':'passed','inventory':'passed','academy':'passed','knowledgeExplorer':'passed','citationNavigation':'passed','pageErrors':errors,'screenshots':str(output)}))
   browser.close()
 finally:
  proc.terminate()
  try:proc.wait(timeout=15)
  except subprocess.TimeoutExpired:proc.kill();proc.wait()
  log.close()
