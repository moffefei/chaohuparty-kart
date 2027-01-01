import {prepareQuest} from './quests.mjs'

export const clamp = (v,a,b)=>Math.max(a,Math.min(b,v))
export const planar = (a,b)=>Math.hypot(a.x-b.x,a.z-b.z)

// Platform data use top centres. A small foot radius forgives edge landings.
export function floorAt(level,x,z,ceiling=Infinity){
 if (!level.platforms) return level.mode==='kayak'?0:-1.5
 let top=-8
 for(const [cx,cz,h,w,d] of level.platforms){
  if(h>ceiling || h<=top) continue
  const dx=Math.max(0,Math.abs(x-cx)-w/2+.55)
  const dz=Math.max(0,Math.abs(z-cz)-d/2+.55)
  if(dx*dx+dz*dz<.73*.73) top=h
 }
 return top
}

export function expedition(level,emit=()=>{}){
 if(level.quest==='lantern')level={...level,platforms:level.platforms.slice()}
 const {mode,quest}=level, flying=['swim','plane','ship'].includes(mode)
 const water=mode==='kayak', fight=mode==='fight'
 function place([x,z,y]){return {x,z,y:y??floorAt(level,x,z)}}
 const start=place([0,5,flying?mode==='swim'?1:2:0])
 const hero={...start,vy:0,yaw:Math.PI,jumps:0,ground:!flying,inv:0,action:0,speed:0}
 const gems=level.targets.map(place)
 const gate=place([0,-23,level.exit])
 const bonus=place(level.bonus)
 const threats=(fight?level.targets:level.traps).map(([x,z,amp,h],i)=>{
  const hp=fight?i===2?6:2:1
  return {x,z,y:0,x0:x,z0:z,amp:fight?1.8:amp,h,hp,maxHp:hp,hit:0}
 })
 const springs=(level.springs||[]).map(place)
 const bubbles=(level.air||[]).map(place)
 const s={level,hero,gate,gems,bonus,threats,springs,bubbles,time:0,lives:3,oxygen:1,taken:0,
  done:false,ready:false,flying,checkpoint:start}
 let coyote=.1,boost=0,stroke=0,attack=0,held=0
 let vx=0,vz=0,inBubble=false,sling=0
 s.current=z=>z>-1?0:1.65*Math.sin(.48*z+.68*s.time)
 prepareQuest(s,{mark,emit,hurt,planar})
 function mark(i){
  const g=gems[i]
  if(g.got)return
  g.got=true
  s.taken++
  s.ready=s.taken===gems.length
  s.checkpoint=quest==='kite'?place(level.targets[i].slice(0,2)):{x:g.x,y:g.y,z:g.z}
  if(mode==='swim')s.oxygen=Math.min(1,s.oxygen+.23)
  emit('get',g,level.finds[i])
 }
 function hurt(drop){
  if(hero.inv>0&&!drop)return
  if(quest==='circuit'||drop&&(quest==='flock'||quest==='kite'&&s.taken&&!s.ready))s.gold=false
  if(quest==='rescue'&&s.oxygen<=0)s.gold=false
  if(--s.lives===0){
   s.lives=3
   s.checkpoint=start
   drop=true
  }
  if(drop){
   Object.assign(hero,s.checkpoint,{vy:0,ground:!flying,jumps:0})
   vx=vz=0
   sling=0
   s.oxygen=1
  }else{
   vz=4
   if(!flying&&!water)hero.vy=5
  }
  hero.inv=1.7
  emit('hurt',hero,drop?'再试一次，任务进度还在':'小心！绕开障碍')
 }
 s.step=(dt,input)=>{
  if(s.done)return
  const p=hero,special=input.b||input.tapB
  const prev={x:p.x,z:p.z,landed:false}
  s.time+=dt
  for(const k of ['inv','action'])p[k]=Math.max(0,p[k]-dt*(k==='action'?2.6:1))
  if(s.orbit){
   const launch=s.advanceOrbit(dt,input)
   if(launch){vx=launch.x;vz=launch.z;sling=.34}
   return
  }
  attack=Math.max(0,attack-dt)
  boost=Math.max(0,boost-dt)
  stroke=Math.max(0,stroke-dt)
  held=input.a?held+dt:0
  if(flying){
   const rate=mode==='swim'?4.1:5.4
   const vertical=(input.a||input.tap?1:0)-(special?1:0)
   p.vy+=(vertical*rate-p.vy)*Math.min(1,dt*12)
   p.y=clamp(p.y+p.vy*dt,0,6.4)
   if(mode==='swim'){
    s.oxygen-=dt/44
    const inside=bubbles.some(b=>planar(b,p)<1.85)
    if(inside){
     if(!inBubble&&s.oxygen<.83)emit('air',hero,'气泡补氧')
     s.oxygen=Math.min(1,s.oxygen+dt*1.8)
    }
    inBubble=inside
    if(s.oxygen<=0)hurt(true)
   }
  }else if(water){
   if((input.a||input.tap)&&stroke<=0){
    boost=.51;stroke=.64;p.action=1;emit('paddle',hero)
   }
  }else{
   coyote=p.ground?.1:coyote-dt
   if(input.tap&&(coyote>0||p.jumps<2)){
    const second=coyote<=0
    if(!second)s.jumps++
    p.vy=second?8.2:10.5
    p.ground=false;p.jumps=second?2:1;coyote=0
    p.action=1;emit(second?'flap':'jump',hero)
   }
   if(quest==='bloom'&&special&&boost<=0)boost=.56
   if(fight&&special&&attack<=0){
    attack=.5;p.action=1;emit('wave',hero)
    for(const [i,m] of threats.entries()){
     if(m.hp<=0||planar(m,p)>4.35||s.canHit?.(m,i)===false)continue
     m.hp--;m.hit=.22
     if(!m.hp)mark(i)
     else emit('hit',m)
    }
   }
  }
  const power=water?boost>0?9.3:3.9:mode==='swim'?5.5:flying?7.6:boost>0?9.8:6.4
  const length=Math.hypot(input.x,input.z)
  const ratio=power/Math.max(1,length)
  const response=sling>0?0:1-Math.exp(-dt*(water?6:flying?10:16))
  sling=Math.max(0,sling-dt)
  const brake=water&&special
  vx+=((brake?0:input.x*ratio)-vx)*response
  vz+=((brake?0:input.z*ratio)-vz)*response
  if(brake){vx*=.71;vz*=.71}
  if(water&&!brake&&length>.1)vx+=s.current(p.z)*response
  p.speed=clamp(Math.hypot(vx,vz)/6.4,0,1)
  if(length>.12){
   const angle=Math.atan2(-input.x,-input.z)-p.yaw
   p.yaw+=Math.atan2(Math.sin(angle),Math.cos(angle))*(1-Math.exp(-dt*14))
  }
  function move(key,v,min,max){
   const prior=p[key]
   p[key]=clamp(prior+dt*v,min,max)
   // The tops are solid. A jump has to clear the lip before stepping up.
   if(level.platforms&&p.y>=-.2&&floorAt(level,p.x,p.z)>p.y+.28)p[key]=prior
  }
  move('x',vx,-8.3,8.3)
  move('z',vz,-25,8.2)
  if(!water&&!flying){
   const altitude=p.y,wasAirborne=!p.ground
   p.vy=Math.max(input.a&&held>.15?-2.65:-20,p.vy-23.5*dt)
   p.y+=p.vy*dt
   const ground=Math.max(floorAt(level,p.x,p.z,altitude+.28),s.extraFloor?.(p.x,p.z)??-8)
   p.ground=false
   if(p.vy<=0&&p.y<=ground&&ground>-7){
    prev.landed=wasAirborne
    p.y=ground;p.vy=0;p.ground=true;p.jumps=0
    for(const spring of springs){
     if(planar(spring,p)<1.24&&Math.abs(spring.y-p.y)<.5){
      p.vy=14;p.ground=false;p.jumps=1;emit('flap',p)
     }
    }
   }
   if(p.y<-1.45)hurt(true)
  }
  for(const [i,m] of threats.entries()){
   if(!m.hp)continue
   m.hit=Math.max(0,m.hit-dt)
   const phase=s.time*(fight?1.35:1.05)+i*2.5
   m.x=m.x0+m.amp*Math.sin(phase)
   if(fight)m.z=m.z0+Math.cos(phase)*1.4
   m.y=m.h??Math.max(0,floorAt(level,m.x,m.z))
   if(!sling&&m.hit===0&&planar(p,m)<(water?1.48:1.18)&&Math.abs(m.y-p.y)<1.45)hurt(false)
  }
  const near=(g,range)=>planar(g,p)<range&&Math.abs(p.y-g.y)<(flying?1.32:1.75)
  s.updateQuest(dt,input,prev)
  if(!bonus.got&&near(bonus,1.5)){
   bonus.got=true;s.lives=3;emit('bonus',bonus,'珍藏印章 · '+level.seal)
  }
  if(s.ready&&!s.blockExit&&near(gate,2.12)&&
    (quest!=='flock'||gems.every(g=>planar(g,p)<3.9))){
   s.done=true;emit('win',gate)
  }
 }
 return s
}
