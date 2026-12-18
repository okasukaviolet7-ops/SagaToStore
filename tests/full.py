"""Exercise the entire exam on a temporary repository subpath with a clean profile."""
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from pathlib import Path
import json, os
from playwright.sync_api import sync_playwright

class RepoHandler(SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
    def translate_path(self,path):
        if not path.startswith('/test-repo/'):
            return str(Path.cwd()/'__unavailable')
        return super().translate_path(path[len('/test-repo'):])

with ThreadingHTTPServer(('127.0.0.1',0), RepoHandler) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':360,'height':800})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
    page.set_default_timeout(5000)
    page.goto('http://127.0.0.1:'+str(server.server_port)+'/test-repo/#tryout')
    page.click('[data-do="exam"]')
    page.click('[data-do="begin"]')
    page.wait_for_selector('.numbers')
    exam=json.loads(Path('data/questions/orbit.json').read_text())
    # Exercise all controls through the app events. Reload after the midpoint.
    def run(start,end):
        page.evaluate("""async ({start,rows})=>{
        for(let [index,q] of rows.entries()){
         let i=start+index
         if(i)document.querySelector('.numbers [data-do="jump:'+i+'"]').click()
         await new Promise(requestAnimationFrame)
         const prompt=document.querySelector('.prompt')
         if(prompt.textContent!==q.prompt||document.querySelector('.correct,.feedback'))throw Error('Prompt '+i)
         if(document.documentElement.scrollWidth>innerWidth)throw Error('Overflow '+i)
         if(q.visual&&!document.querySelector('table,.diagram'))throw Error('Visual '+i)
         if(i%3!==2){
          document.querySelector('[data-do="choose:'+((q.answer+i%3)%4)+'"]').click()
          await new Promise(requestAnimationFrame)
         }
        }}""",{'start':start,'rows':exam[start:end]})
    run(0,80)
    page.reload()
    page.wait_for_selector('.numbers')
    run(80,160)
    page.click('[data-do="end"]')
    page.click('[data-do="submit"]')
    page.wait_for_selector('.panel .saga')
    body=page.inner_text('main')
    assert '54 benar · 53 salah · 53 kosong' in body and '34% benar' in body,body
    page.click('a[href="#ulas/0/0"]')
    page.wait_for_selector('.feedback')
    assert exam[0]['explanation'] in page.inner_text('.feedback')
    page.goto(page.url.split('#')[0]+'#pengaturan')
    with page.expect_download() as dl:
        page.click('[data-do="export"]')
    backup=json.loads(dl.value.path().read_text())
    assert len(backup['history'])==1 and sum(x['ok'] for x in backup['history'][0]['rows'])==54
    # Reload from the IndexedDB copy, then reject a malformed backup.
    page.evaluate("localStorage.removeItem('sagatoedu-v2')")
    page.reload()
    page.wait_for_selector('#backup')
    page.set_input_files('#backup',{'name':'invalid.json','mimeType':'application/json','buffer':b'{"version":2,"history":[{}]}'})
    page.wait_for_selector('#toast.show')
    page.goto(page.url.split('#')[0]+'#hasil/0')
    page.wait_for_selector('.panel .saga')
    assert '34% benar' in page.inner_text('main')
    assert not errors,errors
    print('160 exam pages checked at 360px on a subpath. Score 54/160. Recovery, export, review and invalid import passed.')
    browser.close()
    server.shutdown()
