"""End-to-end checks. Run with Playwright against a local HTTP server."""
import os,json,pathlib
from playwright.sync_api import sync_playwright
base=os.getenv('SITE','http://127.0.0.1:3000/')
out=pathlib.Path(os.getenv('CAPTURES','../.work'))
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox'])
 page=browser.new_page(viewport=dict(width=1440,height=960),reduced_motion='reduce')
 page.set_default_timeout(4000)
 errors=[];requests=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
 page.on('request',lambda r:requests.append(r.url))
 page.on('response',lambda r:errors.append((r.status,r.url)) if r.status>=400 else None)
 def route(r):
  page.goto(base+'#'+r)
  page.wait_for_timeout(125)
  assert 'tidak dapat dimuat' not in page.locator('body').inner_text(),r
 def click(sel):
  page.locator(sel).first.click()
  page.wait_for_timeout(90)
 def act(a): click('[data-do="'+a+'"]')
 def state():return page.evaluate("JSON.parse(localStorage.getItem('sagatoedu-v2'))")
 def shot(key):
  page.screenshot(path=out/(key+'.png'))
 def widths(key,snap=True):
  for w in [320,360,390,412,768,1024,1440]:
   page.set_viewport_size(dict(width=w,height=935))
   page.wait_for_timeout(38)
   dim=page.evaluate('[document.documentElement.scrollWidth,innerWidth]')
   if dim[0]>dim[1]:errors.append((key,dim))
   if snap and w in (390,1440):shot(key+str(w))
 try:
  route('beranda');widths('landing')
  assert not any('/questions/practice' in x or 'orbit.json' in x for x in requests)
  act('next');act('prev');act('demo:1');act('quiz:99000')
  assert 'Tepat!' in page.inner_text('#verdict')
  act('pose:0')
  for pos in range(1,16):act('pose:'+str(pos))
  act('close')
  for i in [0,2,3,4]:act('demo:'+str(i))
  page.keyboard.press('Tab')
  act('help');act('close');act('theme');page.reload();page.wait_for_selector('html.dark');shot('dark');act('theme')
  click('.ctas a');page.fill('[name=name]','Aruna');click('#profile button')
  assert state()['name']=='Aruna'
  route('profil');assert page.locator('.saga.wave').bounding_box()['height']>110
  route('baca/2');act('read:2');assert state()['read']==[2]
  route('jadwal');click('#plan button');assert len(state()['plans'])==1;act('remove:0')
  route('baca/15');page.locator('#scale').focus();page.keyboard.press('ArrowRight')
  assert '150 cm²' in page.inner_text('#area')
  route('latihan');click('#explorer summary');page.fill('#search','00-01')
  act('store:00-01');assert state()['saved']==['00-01']
  act('store:00-01');assert state()['saved']==[]
  page.select_option('[name=size]','10');click('#launch');widths('practice')
  assert len(state()['active']['ids'])==10
  act('bookmark');act('flag');act('choose:0');act('check');shot('feedback')
  page.reload();page.wait_for_selector('.feedback')
  assert state()['active']['flags'] and state()['saved']
  act('jump:1');act('choose:2');act('end');act('submit')
  h=state()['history'][-1];assert len(h['rows'])==10 and sum(r['choice'] is None for r in h['rows'])==8
  print('Basics, immediate feedback, bookmarks and persistence passed',flush=True)
  for mode in range(11):
   route('latihan/'+str(mode))
   if mode==6 and page.is_disabled('#launch'):
    route('latihan');click('main summary');act('single:00-01');act('choose:0');act('end');act('submit');route('latihan/6')
   if mode==2:page.select_option('[name=subject]','4')
   if mode==1:page.select_option('[name=topic]','8')
   if mode==4:page.select_option('[name=size]','50')
   page.select_option('[name=feedback]','0')
   click('#launch')
   active=state()['active']
   assert active and active['mode']==mode,(mode,active)
   if mode==4:assert len(active['ids'])==len(set(active['ids']))==50
   if mode==8: assert active['end']>active['started']
   if mode==10:assert len(active['ids'])==7
   act('choose:1');assert not page.locator('.feedback').count()
   act('end');act('submit')
  print('Practice mode loop passed',flush=True)
  route('latihan/1/3/1')
  assert page.input_value('[name=size]')=='5'
  page.select_option('[name=subject]','2')
  assert page.input_value('[name=topic]')=='5'
  route('tryout');act('exam');act('begin');page.wait_for_selector('.numbers')
  end=state()['active']['end'];assert len(state()['active']['ids'])==160
  assert page.locator('.num').count()==160
  act('choose:1');act('flag');page.reload();page.wait_for_selector('.numbers')
  assert state()['active']['end']==end and page.locator('.option.picked').count()==1
  assert not page.locator('.feedback,.correct').count()
  page.select_option('[name=jump]','140');assert state()['active']['pos']==140
  act('jump:144');widths('exam');act('choose:1');act('jump:159');widths('geometry');assert page.locator('img.diagram').count()
  page.evaluate("t=>Date.now=()=>t+1",end)
  page.wait_for_selector('.testing',state='detached')
  assert not state()['active']
  h=state()['history'][-1];assert len(h['rows'])==160 and h['exam']
  page.reload();page.wait_for_selector('.panel');widths('results')
  route('ulas/'+str(len(state()['history'])-1)+'/144');widths('review')
  assert page.locator('.feedback').count()
  print('Exam, navigation, recovery, answer hiding, expiry, review passed',flush=True)
  for r in ['materi','subtes/0','baca/8','latihan','statistik','dasbor','tryout','peta','pencapaian','jadwal','profil','pengaturan','utbk','faq','tentang','kontak','privasi','syarat','fitur','mulai']:
   route(r);widths(r.replace('/','-'),r in ('materi','latihan','statistik','dasbor','tryout','baca/8','peta','pencapaian','profil','jadwal'))
  for i in range(16):
   route('baca/'+str(i))
   assert 'Konsep inti' in page.inner_text('main')
  route('pengaturan')
  with page.expect_download() as dl:act('export')
  file=dl.value.path()
  history=state()['history']
  act('reset');act('erase');assert not state()['history']
  route('pengaturan');page.set_input_files('#backup',file);act('restore');assert state()['history']==history
  page.set_viewport_size(dict(width=320,height=760));act('menu');click('nav a[href="#materi"]')
  assert page.locator('main .subject').count()==7
  print('Routes, widths, backup restore and navigation passed')
 finally:
  print('Errors',errors,flush=True)
  shot('last')
 assert not errors
