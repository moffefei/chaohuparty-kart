let sprint=null
const rideScore=n=>Math.floor(n/100)+' 环 · '+n%100+' 颗星'
const trialIds=[0,3,5]
function trialMenu(){
 dialog('三种驾驶体验','极速试驾',[
  '顺着星星的指引，穿过至少一道光环。试驾不改变冒险进度。',
  '开越野车过独木，乘滑板冲出弯管，驾驶飞机穿过连廊。'],
  [...trialIds.map(i=>[runs[i][0],()=>startRun(i,true)]),['回到标题',cover]],cover)
}
function pauseSprint(){
 const {c}=simulation
 dialog(chapters[index].name+'  /  '+runs[index][0],'歇一会儿',[
  runs[index][1]+'。', '穿过至少一道光环，冲到终点。',
  c.air?'拖动画面或用摇杆控制方向和高度，松手平飞。':'拖动画面或用摇杆左右转向，对准坡道自动起跳。平地可主动跳跃。',
  '穿环可补一颗心。失去三颗心会回到检查点。'+(canSave?'':'当前浏览器无法保存进度。')],
  [['继续挑战',resume],['重新挑战',()=>startRun(index,sprint.trial)],
   sprint.trial?['换车试驾',trialMenu]:['选关',()=>mapMenu(pauseGame)],
   [journal.mute?'开启音效':'关闭音效',()=>{journal.mute=!journal.mute;save();pauseSprint()}],['回到标题',cover]],resume)
}
function sprintSummary(){
 const s=simulation,next=trialIds[(trialIds.indexOf(index)+1)%trialIds.length]
 dialog('极速试驾  /  '+runs[index][0],s.goals===3?'三环全中！':'冲线成功！',[
  '穿环 '+s.goals+' / 3　·　星星 '+s.stars+' / 18　·　'+seconds(s.time),
  '连续收星 '+s.peak+' 颗　·　碰撞 '+s.hits+' 次',
  '试驾结束，原有冒险进度已保留。'],
  [['下一辆 · '+runs[next][0],()=>startRun(next,true)],
   ['再试一次',()=>startRun(index,true)],['回到标题',cover]],cover)
}
function startRun(i,trial=false){
 unlock()
 if(scene)clearScene(scene)
 index=i
 sprint={trial}
 scene=new T.Scene()
 view=new T.PerspectiveCamera(54,1,.12,184)
 simulation=chase(i,(kind,caption)=>{
  fx(kind)
  if(kind==='win'){
   phase='arrival';clock=0;resetInput()
   const score=simulation.goals*100+simulation.stars
   if(!trial&&score>journal.rides[i]){journal.rides[i]=score;save()}
   caption=rideScore(score)+(trial?'  ·  冲线！':'  ·  进入'+chapters[i].name)
  }
  if(caption){
   message=caption;until=simulation.time+(kind==='miss'?1.75:1.07)
   text($('announce'),caption)
  }
 })
 const s=simulation,c=s.c
 const track=$('distance')
 track.replaceChildren(document.createElement('i'))
 for(const g of c.hoops){
  const tick=document.createElement('b')
  tick.style.left=100*g.d/c.length+'%'
  track.append(tick)
 }
 stage=elements=null
 sprint.draw=chaseScene(scene,s,view)
 $('cover').hidden=$('takeoff').hidden=$('compass').hidden=$('oxygen').hidden=$('raceClock').hidden=true
 $('playing').hidden=$('runLine').hidden=false
 $('playing').classList.add('rushing')
 text($('number'),trial?'试驾':number(i))
 text($('name'),runs[i][0])
 actionNames(...(c.air?['升高','降低']:['跳跃','冲刺']))
 const touch=matchMedia('(pointer:coarse)').matches
 message=c.air?(touch?'拖动转向升降，穿过一道环':'转向升降，穿过一道环'):(touch?'左右拖动，沿星星上坡穿环':'左右转向，沿星星上坡穿环')
 if(!i)message=touch?'向右拖动上独木，起跳穿环':'向右上独木，自动起跳穿环'
 until=3.2
 text($('announce'),chapters[i].name+'，'+message+'，至少穿过一道光环')
 clock=launch=0
 resume()
 resize()
 sprintHud()
}
function sprintHud(){
 const s=simulation,c=s.c
 const g=c.hoops.find(o=>!o.passed)
 let cue=''
 if(s.done||s.time<until)cue=message
 else if(g&&g.d-s.d<49){
  const dir=g.x-s.x
  const dx=dir>1.16?'向右':dir< -1.16?'向左':''
  if(c.air)cue=(dx?dx+' · ':'')+(s.y<g.y-1.35?'拉升':s.y>g.y+1.35?'降低':'保持高度')
  else if(g.d-s.d>11)cue=dx?dx+'对准星星':'稳住，自动起跳'
 }else{
  const o=c.blocks.find(a=>!a.passed)
  if(o&&o.d-s.d<32&&Math.abs(s.x-o.x)<o.w+.5)
   cue=c.air?'左右绕开前方障碍':'跳起来，或从两侧绕过'
  else if(c.air&&s.d>c.length-51)cue='冲出航道，向上飞！'
 }
 text($('tip'),cue)
 text($('lives'),'♥'.repeat(s.lives)+'♡'.repeat(3-s.lives))
 text($('count'),'穿环 '+s.goals+'/3')
 text($('stars'),'★ '+s.stars+'/18')
 $('distance').firstElementChild.style.transform='scaleX('+s.d/c.length+')'
 for(const g of c.hoops){
  const marker=$('distance').children[g.i+1]
  const state=g.got?'collected':g.passed?'missed':''
  if(marker.className!==state)marker.className=state
 }
 $('alt').classList.toggle('charging',s.cool>0)
 if(!c.air)text($('alt'),s.cool>0?Math.ceil(s.cool)+'秒':'冲刺')
}
