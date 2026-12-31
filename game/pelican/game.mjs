const number=i=>String(i+1).padStart(2,'0')
const stampCount=()=>journal.stamps.toString(2).split('1').length-1
let renderer,scene,view,stage,elements,simulation,index=0,phase='loading'
let message='',until=0,launch=0,clock=0,last=0,lag=0,frame=0,viewY=0
const actions={walk:['跳跃','冲刺'],fight:['跳跃','声波'],swim:['上浮','下潜'],kayak:['划桨','刹船'],plane:['升高','降低'],ship:['升高','降低']}
function loadLevel(i){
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
 $('sheet').close()
 resetInput()
 phase='cover'
 if(!simulation||index!==0||simulation.time>0)loadLevel(0)
 $('cover').hidden=false;$('playing').hidden=$('takeoff').hidden=true
 $('start').innerHTML=(journal.won?'继续冒险':'开始冒险')+' <span>➜</span>'
 text($('progress'),!canSave?'本次旅程仅在当前页面保留':journal.won===10?'十站已通关  ·  珍藏印章 '+stampCount()+' / 10':
   '第 '+number(journal.won)+' 站  ·  '+chapters[journal.won].name+(journal.won?'　已通关 '+journal.won+' / 10':'　全程 10 站'))
 resize()
}
function begin(i){
 unlock()
 if(i!==index||simulation.time>0)loadLevel(i)
 const c=chapters[i]
 $('cover').hidden=$('takeoff').hidden=true
 $('playing').hidden=false
 text($('number'),number(i));text($('name'),c.name)
 const [a,b]=actions[c.mode]
 text($('act'),a);text($('alt'),b)
 text($('keys'),'方向键 / WASD 移动　 空格 '+a+'　 E '+b+'　 Esc 暂停')
 $('oxygen').hidden=i!==2
 message=c.tip;until=4.8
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
 if(caption){message=caption;until=simulation.time+1.7}
 if(kind==='bonus'){journal.stamps|=1<<index;save()}
 if(kind==='win'){
  if(index!==8)journal.won=Math.max(journal.won,index+1)
  save();phase='win';clock=0
  $('playing').hidden=true;resetInput()
 }
}
function hud(){
 const s=simulation,p=s.hero,g=s.target()
 const dx=g.x-p.x,dz=g.z-p.z,dy=g.y-p.y
 const hint=s.flying&&Math.abs(dy)>1.25?(dy>0?index===2?'上浮':'升高':index===2?'下潜':'降低'):''
 let cue=s.ready?s.level.next:'收集金羽'
 if(index===6&&!s.ready)cue='靠近回声怪，按住声波'
 if(planar(p,s.gate)<3&&!s.ready)cue='还差 '+(3-s.taken)+' 枚金羽，跟着箭头找找'
 const align=hint&&planar(g,p)<1.5
 text($('tip'),align?'停止移动，按住'+hint:s.time<until?message:cue)
 text($('count'),'金羽 '+s.taken+'/3')
 text($('lives'),'♥'.repeat(s.lives)+'♡'.repeat(3-s.lives))
 if(index===2)$('oxygen').lastElementChild.value=s.oxygen
 const a=align?(dy>0?0:Math.PI):Math.atan2(dx,-dz),pointer=$('compass')
 const r=Math.min(94,innerWidth*.174,innerHeight*.17)
 pointer.style.left=(innerWidth*.5+Math.sin(a)*r)+'px'
 pointer.style.top=(innerHeight*.57-Math.cos(a)*r*.93)+'px'
 pointer.firstElementChild.style.transform='rotate('+a+'rad)'
 text(pointer.lastElementChild,hint||(s.ready?'终点':index===6&&planar(g,p)<4.3?'声波':''))
}
function resize(){
 if(!renderer||!view)return
 const w=innerWidth,h=innerHeight
 const dpr=Math.min(2.25,devicePixelRatio,Math.sqrt(2340000/(w*h)))
 renderer.setPixelRatio(dpr)
 renderer.setSize(w,h,false)
 view.clearViewOffset()
 view.aspect=w/h
 if(phase==='cover'){
  const portrait=w<=h
  view.fov=portrait?48:41
  view.setViewOffset(w,h,portrait?0:-.204*w,portrait?.161*h:0,w,h)
 }else view.fov=w<h?53:48
 view.updateProjectionMatrix()
}
function draw(dt){
 const p=simulation.hero,portrait=innerWidth<=innerHeight
 const title=phase==='cover'||(phase==='dialog'&&!$('cover').hidden)
 const t=title?(reduced.matches?0:clock):simulation.time+clock
 stage(t,title)
 elements.draw(t,title,launch)
 if(title){
  const d=portrait?7.15:5.04
  view.position.set(0,1.4+d*.175,p.z+d)
  view.lookAt(0,1.04,p.z)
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
 const dt=last?clamp((now-last)/1000,0,.09):0
 last=now
 if(phase==='run'){
  sampleInput()
  lag+=dt
  while(lag>=1/90&&phase==='run'){
   simulation.step(1/90,input);input.tap=input.tapB=false;lag-=1/90
  }
  hud()
 }else if(phase==='win'){
  clock+=dt
  if(clock>.64)celebrate()
 }else if(phase==='launch'){
  launch+=dt/(reduced.matches?.75:3.1)
  text($('takeoff'),launch<.36?'正在安装小型聚变能源':'小太阳点火，升空！')
  clock+=dt
  if(launch>=1){
   journal.won=Math.max(journal.won,9);save();begin(9)
  }
 }else if(phase==='cover')clock+=dt
 if(phase!=='dialog'||frame===0)draw(dt)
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
