const number=i=>String(i+1).padStart(2,'0')
const stampCount=()=>journal.stamps.toString(2).split('1').length-1
let practice=false
let renderer,scene,view,stage,elements,simulation,index=0,phase='loading'
let message='',until=0,launch=0,clock=0,last=0,lag=0,frame=0,viewY=0
const actions={walk:['跳跃','冲刺'],fight:['跳跃','声波'],swim:['上浮','下潜'],kayak:['划桨','刹船'],plane:['升高','降低'],ship:['升高','降低']}
const altAction={lantern:'点灯',flock:'呼唤',circuit:'旋转'}
function actionNames(a,b){
 text($('act'),a);text($('alt'),b)
 $('alt').hidden=!b
 text($('keys'),b?'方向键 / WASD 移动　 空格 '+a+'　 E '+b+'　 Esc 暂停':'空格 弹射　 Esc 暂停')
 text($('padKeys'),b?'左摇杆移动　 下键 '+a+'　 右键 '+b+'　 Start 暂停':'下键 弹射　 Start 暂停')
}
function loadLevel(i){
 sprint=null
 $('runLine').hidden=true
 $('playing').classList.remove('rushing')
 $('alt').classList.remove('charging')
 if(scene)clearScene(scene)
 index=i
 scene=new T.Scene()
 view=new T.PerspectiveCamera(48,1,.12,142)
 simulation=expedition(chapters[i],event)
 stage=gardens(scene,i,simulation)
 elements=objects(scene,i,simulation)
 viewY=simulation.hero.y
 last=lag=clock=launch=0
}
function cover(){
 practice=false
 $('sheet').close()
 resetInput()
 phase='cover'
 if(sprint||!simulation||index!==0||simulation.time>0)loadLevel(0)
 $('cover').hidden=false;$('playing').hidden=$('takeoff').hidden=true
 $('start').innerHTML=(journal.won?'继续冒险':'开始冒险')+' <span>➜</span>'
 text($('progress'),!canSave?'本次旅程仅在当前页面保留':journal.won===10?'十站已通关  ·  珍藏印章 '+stampCount()+' / 10':
   '第 '+number(journal.won)+' 站  ·  '+chapters[journal.won].name+(journal.won?'　已通关 '+journal.won+' / 10':'　全程 10 站'))
 resize()
 if(reduced.matches&&frame)draw(0)
}
function begin(i,training=false){
 practice=training
 unlock()
 if(sprint||training||i!==index||simulation.time>0)loadLevel(i)
 const c=chapters[i]
 $('cover').hidden=$('takeoff').hidden=true
 $('playing').hidden=false
 text($('number'),training?'练习':number(i));text($('name'),c.name)
 const [a,b]=actions[c.mode]
 actionNames(a,altAction[c.quest]||b)
 $('oxygen').hidden=i!==2
 $('raceClock').hidden=i!==4
 message=c.tip;until=4.8
 text($('announce'),c.name+'。'+message)
 hud()
 resume()
 resize()
}
function resume(){
 resetInput();unlock()
 $('sheet').close()
 phase='run';last=lag=0
}
function event(kind,obj,caption){
 fx(kind)
 elements.effect(kind,obj)
 if(caption){
  message=caption;until=simulation.time+1.7
  text($('announce'),caption+(kind==='get'?'。'+simulation.taken+' / '+simulation.gems.length:''))
 }
 if(kind==='bonus'&&!practice){journal.stamps|=1<<index;save()}
 if(kind==='win'){
  if(!practice){
   if(simulation.gold)journal.gold|=1<<index
   if(index===4)journal.best=Math.min(journal.best||Infinity,simulation.elapsed)
   if(index!==8)journal.won=Math.max(journal.won,index+1)
   save()
  }
  phase='win';clock=0
  $('playing').hidden=true;resetInput()
 }
}
function hud(){
 const s=simulation,p=s.hero,g=s.target()
 const dx=g.x-p.x,dz=g.z-p.z,dy=g.y-p.y
 const air=s.bubbles.includes(g),dist=planar(g,p)
 const hint=s.flying&&!air&&!s.orbit&&Math.abs(dy)>1.2?(dy>0?index===2?'上浮':'升高':index===2?'下潜':'降低'):''
 let cue=s.level.tip,verb='',urgent=''
 if(s.ready&&!s.blockExit)cue=s.level.next+' · 前往终点环'
 else if(!s.cue)switch(s.level.quest){
  case 'bloom':
   if(dist<1.85&&p.ground){verb='跳跃';urgent='跳起来，落在金色花台上'}
   break
  case 'kite':
   verb=p.ground?'起跳':'滑翔'
   break
  case 'rescue':
   cue=air?'游进气泡柱，带走一颗气泡':'带着气泡靠近小鱼龙'
   verb=air?'气泡':'救援'
   if(s.oxygen<.24)urgent='氧气不足，快去气泡柱补氧'
   break
  case 'lantern':
   cue='下一盏 · '+['四层','续三层','七层'][s.taken]
   if(dist<2&&Math.abs(dy)<1.65){verb='点灯';urgent=cue+'，按点灯'}
   break
  case 'slalom':
   cue='穿过 '+(s.taken+1)+' 号旗门 · 按住划桨加速'
   break
  case 'hoist':
   if(dist<1.94&&!hint){verb='悬停';urgent=g.charge?'正在吊起礼物，保持悬停':'松开摇杆和升降，保持悬停'}
   break
  case 'echo':
   if(dist<4.35)verb='声波'
   if(s.wave&&!s.wave.passed&&s.wave.warning<=.43)urgent='跳起来，躲开红色冲击波！'
   break
  case 'flock':
   if(dist<3.2&&Math.abs(dy)<4){verb='呼唤';urgent='现在按呼唤，带幼鹭一起飞'}
   break
  case 'circuit':
   if(dist<1.88&&p.ground&&Math.abs(dy)<.36){verb='旋转';urgent='再点 '+(4-g.turn)+' 次旋转，让箭头朝前'}
   break
  case 'orbit':
   if(s.orbit)urgent=s.orbitTime<.64?'已入轨，松开升高键，等引力蓄满':'引力已蓄满！按弹射飞出去'
   break
 }
 const [aName,bName]=actions[s.level.mode]
 actionNames(s.act||(s.orbit?'弹射':aName),s.alt??(s.orbit?'':altAction[s.level.quest]||bName))
 if(s.cue&&(!s.ready||s.blockExit))cue=s.cue
 if(s.verb)verb=s.verb
 if(index===4)text($('raceClock'),seconds(s.elapsed))
 const align=hint&&dist<1.9&&!s.orbit
 text($('tip'),s.urgent||(align?'松开方向，按住'+hint:urgent||(s.time<until?message:cue)))
 text($('count'),s.level.unit+' '+s.taken+'/'+s.gems.length)
 text($('lives'),'♥'.repeat(s.lives)+'♡'.repeat(3-s.lives))
 if(index===2)$('oxygen').lastElementChild.value=s.oxygen
 const a=align?(dy>0?0:Math.PI):Math.atan2(dx,-dz),pointer=$('compass')
 const r=Math.min(94,innerWidth*.174,innerHeight*.17)
 pointer.style.left=(innerWidth*.5+Math.sin(a)*r)+'px'
 pointer.style.top=(innerHeight*.57-Math.cos(a)*r*.93)+'px'
 pointer.firstElementChild.style.transform='rotate('+a+'rad)'
 pointer.hidden=!!s.orbit||g.charge>0||verb==='旋转'||!!s.urgent&&!!s.cargo
 text(pointer.lastElementChild,s.ready&&!s.blockExit?hint||'终点':align?hint:verb||hint)
}
function resize(){
 if(!renderer||!view)return
 const w=innerWidth,h=innerHeight
 const dpr=Math.min(2.25,devicePixelRatio,Math.sqrt(2340000/(w*h)))
 renderer.setPixelRatio(dpr)
 renderer.setSize(w,h,false)
 view.clearViewOffset()
 view.aspect=w/h
 const onTitle=phase==='cover'||phase==='dialog'&&!$('cover').hidden
 view.near=onTitle?2.8:.12
 if(onTitle){
  const portrait=w<=h
  view.fov=portrait?48:41
  view.setViewOffset(w,h,portrait?0:-.204*w,portrait?.161*h:0,w,h)
 }else view.fov=w<h?53:48
 view.updateProjectionMatrix()
}
function draw(dt){
 if(sprint){sprint.draw();return}
 const p=simulation.hero,portrait=innerWidth<=innerHeight
 const title=phase==='cover'||(phase==='dialog'&&!$('cover').hidden)
 const t=title?(reduced.matches?0:clock):simulation.time+clock
 stage(t,title)
 elements.draw(t,title,launch)
 if(title){
  const d=portrait?7.15:5.04
  view.position.set(0,1.61+d*.057,p.z-d)
  view.lookAt(0,1.12,p.z)
 }else{
  const focus=simulation.flying?p.y*.55:Math.max(p.y,-.2)
  viewY+=(focus-viewY)*(1-Math.exp(-dt*7))
  const ratio=Math.min(1,view.aspect)
  const distance=1+Math.max(0,.75-ratio)*.5
  const x=p.x*(portrait?.99:.85)
  const up=Math.pow(Math.max(0,(launch-.36)/.64),2)*11
  view.position.set(x,viewY+9.4*distance+up*.8,p.z+12.1*distance)
  view.lookAt(x,viewY+1.22+up,p.z-3.18)
 }
 renderer.render(scene,view)
}
function animate(now){
 pollPad()
 const dt=last?clamp((now-last)/1000,0,.09):0
 last=now
 if(phase==='run'){
  sampleInput()
  lag+=dt
  while(lag>=1/90&&phase==='run'){
   simulation.step(1/90,input);input.tap=input.tapB=false;lag-=1/90
  }
  if(sprint)sprintHud()
  else hud()
 }else if(phase==='arrival'){
  clock+=dt
  if(clock>1.12){
   if(sprint.trial)sprintSummary()
   else begin(index)
  }
 }else if(phase==='win'){
  clock+=dt
  if(clock>.64)celebrate()
 }else if(phase==='launch'){
  launch+=dt/(reduced.matches?.75:3.1)
  text($('takeoff'),launch<.36?'正在安装小型聚变能源':'小太阳点火，升空！')
  clock+=dt
  if(launch>=1){
   journal.won=Math.max(journal.won,9);save();startRun(9)
  }
 }else if(phase==='cover')clock+=dt
 if(phase!=='dialog'&&(phase!=='cover'||!reduced.matches))draw(dt)
 frame=requestAnimationFrame(animate)
}
function trouble(){
 phase='error';cancelAnimationFrame(frame)
 $('sheet').close();$('boot').hidden=false
 $('boot').querySelector('h2').textContent='暂时打不开立体场景'
 $('boot').querySelector('p').textContent='请关闭其他占用显卡的页面，用支持 WebGL 2 的浏览器重试。'
 const retry=document.createElement('button')
 retry.textContent='重新加载';retry.onclick=()=>location.reload()
 $('boot').prepend(retry)
}
try{
 renderer=new T.WebGLRenderer({canvas:$('world'),antialias:true,alpha:false,powerPreference:'high-performance'})
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 $('world').addEventListener('webglcontextlost',trouble,{once:true})
 if(location.hash==='#garage'&&$('door').getAttribute('href')==='/'){
  $('door').href='play.html';text($('door'),'返回车库')
 }
 if($('door').getAttribute('href')==='drive.html')text($('door'),'返回车库')
 controls();cover();draw(0)
 $('boot').hidden=true
 window.addEventListener('resize',()=>{resetInput();resize();draw(0)})
 frame=requestAnimationFrame(animate)
}catch(error){console.error(error);trouble()}
