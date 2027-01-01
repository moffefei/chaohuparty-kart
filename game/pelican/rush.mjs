// In a chase section d is arc progress, x is lane offset, y is height above
// the centre line. Rendering, pickups, gates and checkpoints share this data.
export const runs=[
 ['溪谷越野','踏水时冲刺，沿独木飞跃溪流'],
 ['沿湖飞车','跟住领航车的青色尾流，蓄力超车'],
 ['鱼龙潜流','跟着鱼龙上浮下潜，避开礁石和水母'],
 ['姥山飞滑','沿高侧壁蓄力，冲上箭头坡空翻出洞'],
 ['中庙逐浪','迎着浪尖起飞，避开横渡的帆船'],
 ['乐园穿楼','压低穿过连廊，避开摆动的吊箱再拉升'],
 ['地铁疾驰','看车灯，换道躲避迎面驶来的列车'],
 ['水库掠影','跟白鹭排成雁阵，掠过水面和泄洪闸'],
 ['云端穿廊','在磁环里找空隙，避开旋转的线圈臂'],
 ['星际冲刺','抵住引力偏转，绕开正在游移的陨石']
]
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
export function chaseCourse(id){
 const deep=id===2,air=deep||[5,7,8,9].includes(id),slide=id===3||id===4
 const length=[360,415,390,410,430,462,416,452,486,520][id]
 const wet=id===0?[[12,24],[47,105],[192,215],[272,329]]:[]
 const tubes=id===2?[[76,138],[252,308]]:id===3?[[42,114],[169,220],[282,339]]:[]
 const log=id===0?[[37,80,1.35],[244,300,-1.65]]:[]
 const bank=(d,x)=>{
  if(!slide&&!deep)return 0
  const lip=tubes.reduce((m,[a,b])=>Math.max(m,smooth((d-a+18)/18)*smooth((b+18-d)/18)),0)
  const wall=.57+.43*Math.sin(d*.053+id)
  return .103*x*x*Math.max(lip,wall*(id===4?.42:.96))
 }
 const cx=d=>{
  const a=id===6?.25:id===9?.7:1
  return a*(6*Math.sin(d*.033+id*.6)+3.3*Math.sin(d*.056-id)+3.8*Math.sin(d*.015))
 }
 const base=d=>deep?1.5*Math.sin(d*.034):air||id===6?0:slide?2.7*Math.cos(d*.039)+1.12*Math.cos(d*.08)
  -(id===3?9*smooth((d-65)/54)+7*smooth((d-203)/42):0):1.2*Math.sin(d*.056)+.42*Math.sin(d*.119)
 // The three marked jumps are authored independently for each landscape.
 // [lip, lane, goal height, obstacle lane, distance to obstacle]
 const plan=[
  [[80,1.35,4.8,-2,39],[174,3,4.5,1,35],[300,-1.65,4.9,2,32]],
  [[68,-2.9,4.4,1,44],[197,3,4.5,-1,47],[332,-2,4.4,0,38]],
  [[84,2.7,8,-2,42],[184,-3.1,2.45,2,41],[311,2.8,7.96,-2,42]],
  [[110,-2.8,4.2,1,40],[210,3.2,4.4,-1,38],[335,-2.2,4.4,0,43]],
  [[74,2.2,4.4,1,44],[217,-3,4.5,0,39],[342,2.6,4.4,-1,45]],
  [[76,2.7,3,-2.5,47],[209,-3,8.6,2,49],[351,2.8,3.1,1,43]],
  [[83,-3.1,4.2,1.7,44],[193,2.4,4.3,-2,41],[333,3,4.5,1.3,46]],
  [[87,-2.5,2.4,2,42],[213,3.26,7.6,-2,45],[343,-2.9,2.8,0,48]],
  [[89,2.4,8.5,2,48],[234,-2.3,2.4,-2,53],[372,3,8.3,2,54]],
  [[96,-2,7.9,1,48],[233,3.1,2.5,-2,49],[402,-2.8,8.9,2,46]]
 ][id]
 const hoops=[],ramps=[],blocks=[],coins=[],guides=[]
 for(const [i,[d,x,y,b,delta]] of plan.entries()){
  const trunk=log.some(([,end])=>end===d)
  if(!air&&!trunk)ramps.push({d,x,w:1.84})
  const gate={d:d+(air?0:11),x,y:air?y:y+bank(d,x),i}
  hoops.push(gate)
  if(id===1||id===7)guides.push({d:d-10,x,y:air?y:0,i})
  if(id===4){
   blocks.push({d:d+11,x,w:2.32,h:1.12,kind:'buoy'})
   blocks.push({d:d+delta,x:b,w:1.45,h:5.2,kind:'sail'})
  }else if(id===6){
   // d is the nose encounter, not the position of a stationary car.
   blocks.push({d:d-32,x:x<0?3.32:-3.32,w:2.06,h:5.4,kind:'train'})
   blocks.push({d:d+delta,x:b,w:1.83,h:1.18,kind:'bar'})
  }else if(!air){
   if(!trunk)blocks.push({d:d+10,x,w:2.15,h:1.32,kind:'bar'})
   blocks.push({d:d+delta,x:b,w:1.85,h:1.18,kind:'bar'})
   if(id!==0)blocks.push({d:d-31,x:x<0?2.5:-2.5,w:1.95,h:1.25,kind:'bar'})
  }else{
   if(id===9){
    blocks.push({d:d-16,x:0,y:y<5?8:3.5,w:2.35,kind:'meteor'})
    blocks.push({d:d+delta,x:b,y:5.9,w:2.93,kind:'meteor'})
   }else{
    blocks.push({d:d-12,x:0,w:9,h:y<5?6.2:5.35,kind:y<5?'over':'under'})
    const kind=deep?'jelly':id===7?'jet':id===8?'rotor':'crane'
    blocks.push({d:d+delta,x:kind==='rotor'?0:b,w:2.1,h:14,kind})
   }
  }
  for(let n=0;n<6;n++){
   const u=d-46+n*7
   const line=trunk?x:x*smooth(.36+n*.2)
   coins.push({d:u,x:line,y:air?y:bank(u,line)+(trunk?.91*smooth((u-d+42)/9):0)+1.02})
  }
 }
 if(!air&&id!==4)blocks.push({d:length-19,x:0,w:1.83,h:1.26,kind:'bar'})
 const speed=deep?15.65:air?18.8:slide?16.5:16
 return {id,length,wet,guides,deep,tubes,log,cx,base,bank,air,slide,speed,ramps,hoops,blocks,coins}
}

// The route animators and contact tests use the same coordinates. A player
// can see a crossing several seconds in advance, including after a rewind.
export function guideSlot(g,s){
 const f=smooth((s.d-g.d+63)/33)
 return {x:g.x*(.5+.5*f),y:g.y?4.5+(g.y-4.5)*f:0}
}
export function driftPose(o,time){
 const a=time+o.d*.21
 if(o.kind==='rotor')return {x:0,y:6,angle:a*.94}
 if(o.kind==='crane')return {x:o.x-Math.sign(o.x)*(5.22+1.74*Math.sin(a)),y:6.2+2*Math.cos(a*.79)}
 if(o.kind==='sail')return {x:4.16*Math.sin(a*.68),y:0,dir:Math.cos(a*.68)}
 if(o.kind==='meteor')return {x:o.x+2.75*Math.sin(a*.83),y:o.y+1.2*Math.cos(a)}
 if(o.kind==='jelly')return {x:o.x+1.52*Math.cos(a),y:4.8+2.5*Math.sin(a*1.32)}
 if(o.kind==='jet')return {x:o.x,y:5.72+3.37*Math.sin(a*1.55)}
 return {x:o.x,y:0}
}
export function chaseContact(o,s){
 const {x,y,angle}=driftPose(o,s.time),dx=s.x-x,dy=s.y-y
 if(o.kind==='crane')return Math.abs(s.x-o.x)<o.w+.53||Math.abs(dx)<2&&Math.abs(dy)<1.83
 if(o.kind==='rotor')return Math.hypot(dx,dy)<1.66||Math.abs(dx*Math.sin(angle)-dy*Math.cos(angle))<1.02
 if(o.kind==='meteor'||o.kind==='jelly')return Math.hypot(dx,dy)<o.w+.52
 if(o.kind==='jet')return Math.abs(dx)<1.9&&dy<.62
 const floor=s.c.air?0:s.c.bank(o.d,s.x)
 return Math.abs(dx)<o.w+.53&&(o.kind==='over'?s.y>o.h-.9:s.y<floor+o.h+.14)
}

export function chaseFloor(c,d,x){
 let h=c.bank(d,x)
 for(const [a,b,m] of c.log){
  if(d>=a&&d<=b&&Math.abs(x-m)<1.26)
   h+=smooth((d-a)/8)*(.94+.66*smooth((d-b+7)/7)-.21*(x-m)**2)
 }
 for(const r of c.ramps)if(d>=r.d-7&&d<=r.d&&Math.abs(x-r.x)<=r.w)h+=1.58*((d-r.d+7)/7)**1.4
 return h
}
export function chase(id,emit=()=>{}){
 const c=chaseCourse(id),air=c.air,limit=(x,a,b)=>Math.min(b,Math.max(a,x))
 const s={c,d:0,x:0,y:air?4.4:0,vx:0,vy:0,time:0,speed:0,ready:1.25,
  lives:3,inv:0,boost:0,cool:0,goals:0,stars:0,hits:0,combo:0,peak:0,flips:0,
  shield:0,draft:0,links:0,wall:0,flight:0,trick:0,impact:0,splash:0,done:false,rewinds:0,ground:!air,wet:false}
 const checkpoints=[0,...c.hoops.slice(0,2).map(g=>g.d+20)]
 function rewind(noGate){
  const start=noGate?checkpoints[2]:checkpoints.filter(d=>s.d>d+5).pop()||0
  for(const item of [...c.coins,...c.hoops,...c.blocks])if(item.d>=start)item.got=item.passed=false
  for(const item of c.guides)if(item.d>=start)item.got=false
  if(c.guides.length)s.links=c.guides.filter(a=>a.got).length
  s.shield=s.draft=s.wall=0
  s.goals=c.hoops.filter(g=>g.got).length
  s.stars=c.coins.filter(a=>a.got).length
  Object.assign(s,{d:start,x:0,y:air?4.4:0,ground:!air,vx:0,vy:0,speed:0,boost:0,cool:0,inv:1,
   lives:3,combo:0,trick:0,flight:0,ready:1.34,splash:0,impact:0,wet:false})
  s.rewinds++
  emit('miss',noGate?'至少穿过一道环 · 再试最后一段':'回到检查点 · 继续冲！')
 }
 function hurt(o){
  if(s.inv>0)return
  s.hits++;s.lives--;s.inv=1.3;s.combo=0;s.boost=0;s.speed*=.47;s.impact=1
  // Deflect instead of leaving the craft inside the obstruction.
  if(o.kind==='over'){s.y=o.h-1.2;s.vy=-2}
  else if(o.kind==='under'){s.y=o.h+.9;s.vy=2}
  else if(o.kind==='rotor'||o.kind==='meteor'){s.vy=s.y>6?3:-3}
  else if(o.kind==='train'){
   s.x=o.x-Math.sign(o.x)*(o.w+1.34);s.vx=0
  }else if(o.kind==='crane'&&Math.abs(s.x-o.x)>o.w+.53)s.vy=-3
  else if(air){
   const x=o.kind==='crane'?o.x:driftPose(o,s.time).x
   const side=s.x<x?-1:1
   s.x=limit(x+side*(o.w+.58),-5.72,5.72);s.vx=side*2
  }else if(s.ground){s.ground=false;s.vy=4.7;s.flight=0}
  emit('hurt',o.kind==='train'?'注意车灯，提前换到另一侧':air?'擦碰！跟着星星调整高度':'碰到障碍！左右闪避或起跳')
 }
 function jump(trick){
  s.ground=false;s.vy=trick?10.7:10.25;s.flight=0;s.trick=trick?1:0
  emit('jump',trick?(c.slide?'空翻！':'腾空！'):'')
 }
 s.step=(dt,input)=>{
  if(s.done)return
  s.time+=dt
  if(s.ready>0){
   s.ready=Math.max(0,s.ready-dt)
   if(!s.ready)emit('turn','')
   return
  }
  for(const key of ['inv','cool','boost','shield'])s[key]=Math.max(0,s[key]-dt)
  s.impact=Math.max(0,s.impact-dt*3)
  s.splash=Math.max(0,s.splash-dt*2.5)
  const prev=s.d
  const steer=limit(input.x||0,-1,1)
  if(!air&&input.tapB&&s.cool<=0){
   if(id===0&&s.wet){
    s.cool=2.1;s.boost=1.74;s.splash=1;s.shield=1.4;s.inv=Math.max(s.shield,s.inv)
    s.links++;emit('paddle','水花护盾 · 踏浪加速！')
   }else{s.cool=3.5;s.boost=1.34;emit('launch','冲刺！')}
  }
  const wanted=c.speed*(s.boost>0?1.41:1)*(s.wet&&id===0&&!s.boost?.81:1)
  s.speed+=(wanted-s.speed)*(1-Math.exp(-dt*4))
  s.d=Math.min(c.length,s.d+dt*s.speed)
  const drift=id===4?1.79*Math.cos(s.d*.065):id===9?-2.6*Math.sin(s.d*.047):0
  s.vx+=(steer*(air?9.6:8.9)+drift-s.vx)*(1-Math.exp(-dt*(c.slide?7:10)))
  s.x=limit(s.x+s.vx*dt,-5.72,5.72)
  // Only guide wheels already over the log when the stick is released.
  if(id===0&&s.ground&&Math.abs(steer)<.12)for(const [a,b,m] of c.log){
   if(s.d>=a-4&&s.d<=b&&Math.abs(s.x-m)<1.26)s.x+=(m-s.x)*(1-Math.exp(-dt*6))
  }
  if(air){
   const vertical=limit((input.a?1:0)-(input.b?1:0)-(input.z||0),-1,1)
   s.vy+=(vertical*9.1-s.vy)*(1-Math.exp(-dt*8.4))
   const px=s.y+s.vy*dt
   s.y=c.deep?limit(px,1.18+c.bank(s.d,s.x),9.4-.064*s.x*s.x):limit(px,1.08,11.6)
   if(!c.deep&&s.d>c.length-52)s.y=Math.max(s.y,1.08+smooth((s.d-c.length+52)/52)*17)
  }else{
   const floor=chaseFloor(c,s.d,s.x)
   if(s.ground){
    const lip=c.ramps.some(r=>prev<r.d&&s.d>=r.d&&Math.abs(s.x-r.x)<=r.w)||
      c.log.some(([,end,m])=>prev<end&&s.d>=end&&Math.abs(s.x-m)<1.26)
    if(lip)jump(true)
    else if(input.tap)jump(false)
    else if(s.y>floor+.22){s.ground=false;s.vy=0}
   }
   if(!s.ground){
    s.flight+=dt;s.vy-=24*dt;s.y+=s.vy*dt
    if(s.y<=floor&&s.vy<0){
     if(s.trick){s.flips++;s.boost=Math.max(s.boost,.75);emit('paddle','漂亮落地 · 加速！')}
     s.trick=0;s.ground=true;s.impact=Math.min(1,-s.vy/12);s.vy=0
    }
   }
   if(s.ground)s.y=floor
   const wet=s.ground&&s.y<.26&&(c.slide||c.wet.some(([a,b])=>s.d>=a&&s.d<=b))
   if(wet&&!s.wet){s.splash=1;if(id===0)emit('paddle','')}
   s.wet=wet
  }
  for(const o of c.blocks){
   if(o.passed||s.d<o.d-.64)continue
   if(o.kind==='train'&&s.d<o.d+14&&Math.abs(o.x-s.x)>=o.w+.53)continue
   o.passed=true
   if(chaseContact(o,s))hurt(o)
  }
  // Lean into a bank and hold it, or match the moving leader in both axes.
  if(id===3){
   if(s.ground&&c.bank(s.d,s.x)>.61&&s.wall<1){
    s.wall+=dt*1.72
    if(s.wall>=1){s.links++;s.boost=1.14;emit('air','贴壁蓄满 · 加速！')}
   }else if(!s.ground||c.bank(s.d,s.x)<.3)s.wall=0
  }
  for(const g of c.guides){
   if(g.got||s.d<g.d-52)continue
   if(prev<=g.d&&s.d>g.d)s.draft=0
   if(s.d>g.d)continue
   const slot=guideSlot(g,s)
   const lined=Math.abs(s.x-slot.x)<1.8&&(!air||Math.abs(s.y-slot.y)<1.85)
   s.draft=limit(s.draft+(lined?dt*1.48:-dt*1.14),0,1)
   if(s.draft>=1){
    g.got=true;g.breakaway=s.d;s.draft=0;s.links++
    s.boost=1.46;emit('air',air?'编队成功 · 一起加速！':'借风成功 · 超车！')
   }
  }
  if(s.lives===0){rewind(false);return}
  const bodyY=s.y+(air?0:.86)
  for(const a of c.coins)if(!a.passed&&s.d>=a.d){
   a.passed=true
   if(Math.hypot(bodyY-a.y,s.x-a.x)<1.72){
    a.got=true;s.stars++;s.combo++;s.peak=Math.max(s.peak,s.combo);emit('get','')
   }else s.combo=0
  }
  for(const g of c.hoops)if(!g.passed&&s.d>=g.d){
   g.passed=true
   if(Math.hypot(bodyY-g.y,s.x-g.x)<2.64){
    g.got=true;s.goals++;s.boost=Math.max(s.boost,.86);s.lives=Math.min(3,s.lives+1)
    emit('bonus','穿环成功 · 加速回血！')
   }else emit('miss','漏环了，跟着下一串星星')
  }
  if(s.d>=c.length){
   if(!s.goals){rewind(true);return}
   s.done=true;emit('win','')
  }
 }
 return s
}
