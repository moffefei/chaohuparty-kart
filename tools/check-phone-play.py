"""End to end controls, real HTTP game host + four phone pages. No game patches."""
from pathlib import Path
import contextlib, re, sys, threading, tempfile
from playwright.sync_api import sync_playwright

OUT = Path(tempfile.mkdtemp(prefix='chaohu-phone-'))
repo = Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parents[1]
sys.path.insert(0,str(repo))
import phone

errors=[]
phones=[]
def log(*a):
    print(*a, flush=True)
def clean(s):
    return re.sub(r'https?://[^\s]+','[url]',str(s))[:300]
def attach(page,name):
    page.set_default_timeout(12000)
    page.on('pageerror',lambda e:errors.append([name,clean(e)]))
    page.on('console',lambda e:errors.append([name,clean(e.text)]) if e.type=='error' and 'status of 401' not in e.text and 'status of 403' not in e.text and 'status of 404' not in e.text else None)
    return page
def snap(name):
    if not host.locator('#phoneLink[open]').count():
        host.screenshot(path=OUT/(name+'.jpg'),type='jpeg',quality=93,timeout=8000)
def click(id):
    host.locator('#'+id).click()
def wait(js,ms=12000):
    host.wait_for_function(js,timeout=ms,polling=70)
def speed():
    return int(host.locator('#velocity').inner_text())
def speeds():
    return [int(i) for i in host.locator('.splitSpeed b').all_text_contents()]
def shared():
    return host.locator('.sharedStat em').all_text_contents()
def pulse(*hs):
    for i,key in hs:
        p,session=phones[i-1]
        if not key:
            session.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
            continue
        pts=[]
        for n,k in enumerate(key.split('+')):
            node=p.locator('#'+k)
            box=node.bounding_box()
            assert box,(k,'not visible')
            pts.append(dict(x=int(box['x']+box['width']/2),y=int(box['y']+box['height']/2),id=n))
        session.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=pts))
def sleep(ms=140):
    host.wait_for_timeout(ms)
def touch(i,keys):
    pulse((i,keys))
def release(*ids):
    pulse(*[(i,None) for i in ids])
    sleep(125)
def focused():
    doc=host.evaluate('()=>[document.hasFocus(),document.visibilityState]')
    mobile=[p.evaluate('()=>document.visibilityState') for p,_ in phones]
    log('visibility',doc,mobile)
    assert doc==[True,'visible'] and mobile==['visible']*len(phones)
def main():
    host.goto(local.origin+'/drive.html#phone-host')
    host.locator('#phoneRoom').wait_for()
    host.locator('#start').wait_for()
    pad_url=host.locator('#padAddress').get_attribute('href')
    assert pad_url==lan.origin+'/pad.html#'+local.room.code
    assert host.locator('#mobileAddress').get_attribute('href')==lan.origin+'/mobile.html'
    wait("()=>['padCode','mobileCode'].every(k=>document.getElementById(k).naturalWidth>0)")
    for i in range(4):
        p=attach(browser.new_page(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,device_scale_factor=1,reduced_motion='reduce'),'pad%d'%(i+1))
        p.goto(pad_url)
        p.locator('#throttle').wait_for()
        assert p.locator('#phoneSeat').inner_text()=='手柄 '+str(i+1)
        phones.append((p,p.context.new_cdp_session(p)))
    host.bring_to_front()
    wait("()=>document.querySelector('#roomCount').textContent.includes('4 / 4')")
    log('paired',host.locator('#roomCount').inner_text())
    focused()
    click('phoneClose')
    click('dash')
    host.locator('#fieldSize').select_option('1')
    assert host.locator('#garageDifficulty [aria-pressed=true]').get_attribute('data-difficulty')=='standard'
    wait("()=>document.querySelector('#padStatus').textContent.includes('手机 1')")
    log('solo input',host.locator('#padStatus').inner_text())
    click('start')
    wait("()=>document.querySelector('#count').hidden")
    sleep(350)
    log('idle',speed(),host.locator('#startLight').inner_text())
    assert speed()==0
    touch(1,'throttle')
    wait("()=>Number(document.querySelector('#velocity').textContent)>26",5500)
    log('solo throttle',speed())
    snap('solo-accelerating')
    release(1)
    touch(1,'brake')
    wait("()=>Number(document.querySelector('#velocity').textContent)===0",5200)
    release(1)
    assert speed()==0
    log('solo brake',speed())
    touch(1,'pause')
    host.locator('#pitOptions[open]').wait_for(timeout=5000)
    release(1)
    log('phone pause',host.locator('#pitRace').inner_text())
    snap('solo-pit')
    click('pitExit')
    click('openSplit')
    host.locator('#splitSize > button').nth(2).click()
    click('viewMulti')
    wait("()=>!document.querySelector('#splitStart').disabled")
    seats=host.locator('#splitDrivers > div.online span').all_text_contents()
    log('4 drivers',seats)
    assert seats==['手机 1','手机 2','手机 3','手机 4']
    snap('four-setup')
    click('splitStart')
    wait("()=>document.querySelectorAll('.splitClock').length===4&&[...document.querySelectorAll('.splitClock')].every(n=>n.textContent==='')")
    sleep(250)
    log('split idle',speeds())
    assert speeds()==[0,0,0,0]
    focused()
    pulse((1,'throttle'),(3,'throttle'))
    wait("()=>[...document.querySelectorAll('.splitSpeed b')].filter((_,i)=>i%2===0).every(n=>Number(n.textContent)>22)",5400)
    v=speeds();log('split 1+3',v)
    assert len(v)==4 and min(v[::2])>20 and v[1::2]==[0,0]
    snap('four-odd')
    release(1,3)
    pulse((1,'brake'),(2,'throttle'),(3,'brake'),(4,'throttle'))
    wait("()=>[...document.querySelectorAll('.splitSpeed b')].every((n,i)=>i%2===0?Number(n.textContent)===0:Number(n.textContent)>18)",5400)
    v=speeds();log('split 2+4',v)
    assert len(v)==4 and min(v[1::2])>16 and v[::2]==[0,0]
    snap('four-even')
    release(1,2,3,4)
    click('splitPause')
    host.locator('#splitBreak[open]').wait_for()
    if host.locator('#switchView').is_enabled():
        click('switchView')
        click('splitRestart')
    else:
        click('backToSetup')
        click('viewShared')
        click('splitStart')
    wait("()=>document.querySelectorAll('.sharedStat em').length===4&&document.querySelector('#sharedCount').textContent===''")
    log('shared idle',shared())
    pulse(*[(i,'throttle') for i in (1,2,3,4)])
    wait("()=>document.querySelectorAll('.sharedStat em').length===4&&[...document.querySelectorAll('.sharedStat em')].every(n=>parseFloat(n.textContent)>24)",5500)
    log('shared all driving',shared())
    snap('four-shared')
    release(1,2,3,4)
    phones[-1][0].locator('#leave').tap()
    host.bring_to_front()
    wait("()=>document.querySelector('#splitBreak').open&&document.querySelector('#splitResume').disabled")
    log('P4 disconnected',host.locator('#breakInfo').inner_text())
    assert 'P4' in host.locator('#breakInfo').inner_text()
    snap('four-disconnected')
    phones[-1][0].locator('#retry').tap()
    host.bring_to_front()
    wait("()=>!document.querySelector('#splitResume').disabled")
    assert phones[-1][0].locator('#phoneSeat').inner_text()=='手柄 4'
    click('splitResume')
    sleep(350)
    assert not host.locator('#splitBreak[open]').count()
    log('reconnected P4 + resumed',shared())
    touch(2,'pause')
    host.locator('#splitBreak[open]').wait_for(timeout=5500)
    release(2)
    host.locator('#splitBreak [data-phone]').click()
    wait("()=>!document.querySelector('#roomReset').disabled")
    click('roomReset')
    wait("()=>document.querySelector('#roomCount').textContent.includes('0 / 4')")
    assert host.locator('#padAddress').get_attribute('href')!=pad_url
    for page,_ in phones:
        page.get_by_text('二维码已失效',exact=True).wait_for(timeout=6000)
    log('rotate room from split menu: all clients invalidated')
    assert not errors,errors
    log('Screenshots',OUT)
    log('PASS phone server -> Chrome game, solo + four-player split + shared + reconnect + reset')
if __name__=='__main__':
    local,lan=phone.listen('127.0.0.1',0)
    with contextlib.ExitStack() as cleanup:
        for server in {local,lan}:
            cleanup.enter_context(server)
            threading.Thread(target=server.serve_forever,daemon=True).start()
            cleanup.callback(server.shutdown)
        pw=cleanup.enter_context(sync_playwright())
        browser=pw.chromium.launch(channel='chrome',args=(['--use-angle=metal'] if sys.platform=='darwin' else [])+['--mute-audio','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding'])
        cleanup.callback(browser.close)
        host=attach(browser.new_page(viewport=dict(width=1280,height=800),device_scale_factor=1),'host')
        try:main()
        except Exception as exc:
            log('Failure',clean(exc),errors)
            log('visible',host.evaluate("""()=>[document.hasFocus(),...Array.from(document.querySelectorAll('dialog[open],#startLight,#splitHelp,#breakInfo,#splitCount,#padStatus,#roomError,#roomCount,#velocity,.splitSpeed b,.sharedStat em')).map(a=>a.id+':'+(a.tagName==='DIALOG'?'open':a.textContent))]"""))
            log('controller states',local.room.api('/api/state',{})[1])
            snap('failed')
            raise
