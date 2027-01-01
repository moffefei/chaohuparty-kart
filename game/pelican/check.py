"""Exercise the standalone build offline with real key events, touch and WebGL."""
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright
import sys

ROOT = Path(__file__).resolve().parents[2]


def check(browser, tmp, evidence):
    # Expose the read-only coordinates needed by the test driver in a disposable
    # copy. The game still runs on requestAnimationFrame and its own input loop.
    body = (ROOT/'pelican.html').read_text()
    assert body.count('function animate(now){') == 1
    sources = ['summit-pilot', 'tides-pilot', 'reactor-pilot', 'pilot']
    pilot = '\n'.join(line for name in sources
                      for line in (ROOT/f'game/pelican/{name}.mjs').read_text().splitlines()
                      if not line.startswith('import '))
    body = body.replace('function animate(now){', pilot + '''
    let trip,route
    window.checkModels=()=>{
      const checked=new Set()
      scene.traverse(m=>{
        if(!m.geometry||checked.has(m.geometry))return
        checked.add(m.geometry)
        for(const a of Object.values(m.geometry.attributes))
          if(!a.array.every(Number.isFinite))throw Error('Non-finite geometry in stage '+(index+1))
      })
      return checked.size
    }
    window.tickPilot=()=>{
      const s=simulation
      if(!sprint){
       if(trip!==s){trip=s;route=itinerary(s)}
       while(route[0].got||s.bubbles.includes(route[0])&&s.carry)route.shift()
      }
      const {x,z,a,b}=sprint?runPilot(s):steer(s,route[0],keys.has('Space'),keys.has('KeyE'))
      const want={ArrowLeft:x<0,ArrowRight:x>0,ArrowUp:z<0,ArrowDown:z>0,Space:a,KeyE:b}
      for(const [code,on] of Object.entries(want))if(!!on!==keys.has(code))
       window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true}))
    }
    window.rushing=()=>!!sprint
    window.readAdventure=()=>sprint?[index,phase,simulation.goals,simulation.stars,simulation.x,simulation.y,simulation.d]:
      [index,phase,simulation.taken,simulation.bonus.got,simulation.hero.x,simulation.hero.y,simulation.hero.z]
    window.inAction=()=>[simulation.gems.length,simulation.carry,simulation.orbit?.x,
      simulation.gems[0].charge,simulation.wave?.r,simulation.gold]
    function animate(now){
      if((sprint?window.driver:window.pilot)&&phase==='run')window.tickPilot()
    ''')
    file=Path(tmp)/'verify.html'
    file.write_text(body)
    context=browser.new_context(offline=True,viewport={'width':960,'height':600},has_touch=True)
    page=context.new_page()
    errors=[]
    page.on('pageerror',lambda err:errors.append(str(err)[:150]))
    page.on('console',lambda msg:errors.append(msg.text[:300]) if msg.type=='error' else None)
    page.set_default_timeout(22000)
    page.goto(file.as_uri())
    page.wait_for_selector('#start:visible')
    page.click('#route')
    assert page.locator('#levels button:disabled').count()==9
    page.keyboard.press('Escape')
    # All twenty practice entries work independently of story unlocks.
    page.tap('#trial')
    assert page.locator('#drills button:enabled').count()==10
    page.get_by_text('箱庭练习',exact=True).click()
    assert page.locator('#drills button:enabled').count()==10
    page.locator('#drills button').nth(9).click()
    assert page.locator('#name').text_content()=='太空探索'
    page.evaluate('window.pilot=true')
    page.get_by_text('更换练习',exact=True).wait_for()
    page.evaluate('window.pilot=false')
    assert '获得金羽' in page.locator('#copy').inner_text()
    page.get_by_text('更换练习',exact=True).click()
    page.get_by_text('回到标题',exact=True).click()
    assert page.evaluate("localStorage.getItem('beiyoo.chaohu.pelican.v1')") is None
    page.click('#route')
    assert page.locator('#levels button:disabled').count()==9
    page.keyboard.press('Escape')
    page.click('#start')
    client=context.new_cdp_session(page)
    def contact(kind,*points):
        client.send('Input.dispatchTouchEvent',dict(type='touch'+kind,touchPoints=[
            dict(id=i+1,x=x,y=y) for i,(x,y) in enumerate(points)]))
    def centre(name):
        r=page.locator('#'+name).bounding_box()
        assert min(r['width'],r['height'])>=44
        return r['x']+r['width']/2,r['y']+r['height']/2
    x,y=centre('stick')
    a,b=centre('act')
    page.wait_for_function('readAdventure()[6]>1')
    contact('Start',(x+30,y),(a,b))
    page.wait_for_function('readAdventure()[5]>.35 && readAdventure()[4]>.2')
    contact('End')
    page.tap('#pause')
    before=page.evaluate('readAdventure()')
    page.wait_for_timeout(320)
    assert page.evaluate('readAdventure()')==before
    page.get_by_text('重新挑战',exact=True).click()
    def snap(name):
        if evidence:
            page.screenshot(path=evidence/(name+'.jpg'),type='jpeg',quality=87)
    for n in range(10):
        page.wait_for_function("n=>rushing()&&readAdventure()[0]===n&&readAdventure()[1]==='run'",arg=n)
        assert page.evaluate('checkModels()')>0
        page.evaluate('window.driver=true')
        page.wait_for_function('readAdventure()[6]>=45')
        snap(f'ride-{n+1}')
        page.wait_for_function("readAdventure()[1]==='arrival'",timeout=40000)
        assert page.evaluate('readAdventure()[2]')>=1
        print('Ride',n+1,page.evaluate('readAdventure().slice(2,4)'),flush=True)
        page.evaluate('window.driver=false')
        page.wait_for_function("!rushing()&&readAdventure()[1]==='run'")
        assert page.evaluate('checkModels()')>0
        snap(f'stage-{n+1}')
        page.evaluate('window.pilot=true')
        try:
            if evidence and n in [2,5,9]:
                condition={2:'inAction()[1]',5:'inAction()[3]>.28',9:'inAction()[2]!=null'}
                page.wait_for_function(condition[n])
                snap(f'special-{n+1}')
            page.wait_for_function('readAdventure()[2]>=1')
            snap(f'action-{n+1}')
            if evidence and n==6:
                page.wait_for_function('inAction()[4]>1')
                snap('special-7')
            page.wait_for_selector('#sheet[open]')
        except Exception:
            print('Game state',page.evaluate('readAdventure()'),errors,flush=True)
            snap('failed')
            raise
        page.evaluate('window.pilot=false')
        state=page.evaluate('readAdventure()')
        if page.evaluate('inAction()[5]'):
            assert '获得金羽' in page.locator('#copy').inner_text()
        print('Stage',n+1,state[:4],flush=True)
        assert state[:4]==[n,'dialog',page.evaluate('inAction()[0]'),True]
        snap(f'finish-{n+1}')
        page.locator('#buttons button.gold').click()
        if n==8:
            page.get_by_text('安装能源并升空',exact=True).click()
            page.wait_for_selector('#takeoff:visible')
            page.wait_for_timeout(420)
            snap('install')
            page.wait_for_timeout(1700)
            snap('takeoff')
    page.reload()
    page.click('#route')
    assert page.locator('#levels button.gilded').count()>0
    assert page.locator('#levels button.stamped:enabled').count()==10
    snap('cleared')
    page.get_by_text('我的印册',exact=True).click()
    page.locator('#album button').nth(4).click()
    assert '陷巢州' in page.locator('#copy').inner_text()
    page.get_by_text('返回',exact=True).click()
    page.locator('#levels button').nth(2).click()
    page.get_by_text('直达箱庭',exact=True).click()
    assert page.locator('#name').text_content()=='巢湖水下'
    assert not errors,errors
    context.close()
    print('WebGL, touch, pause, 10 stages, launch and offline save passed')


if __name__=='__main__':
    out=Path(sys.argv[1]) if len(sys.argv)>1 else None
    if out:
        out.mkdir(parents=True,exist_ok=True)
    args=['--mute-audio','--disable-background-networking']
    if sys.platform=='darwin':
        args.append('--use-angle=metal')
    with TemporaryDirectory() as tmp,sync_playwright() as p,p.chromium.launch(channel='chrome',args=args) as browser:
        check(browser,tmp,out)
