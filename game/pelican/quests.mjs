// Local rules for each diorama. All timing is simulation time, including
// records and the boss telegraph. A failed gold challenge never locks the exit.
export function prepareQuest(s,{mark,emit,hurt,planar}){
 const {hero:p,level,gems,threats,bubbles,gate}=s
 const {quest}=level
 s.gold=quest!=='echo'
 s.elapsed=0
 s.jumps=0
 s.carry=false
 s.orbit=null
 s.wave=null
 let raceStart=null,nextWave=0,angle=0,departure=0
 for(const [i,g] of gems.entries()){
  g.homeX=g.x
  g.charge=0
  if(quest==='circuit')g.turn=[3,1,2][i]
 }
 const near=(g,r,h)=>planar(p,g)<r&&Math.abs(p.y-g.y)<h
 const current=()=>gems[s.taken]
 function closest(items){
  let best=gate,min=Infinity
  for(const o of items){
   const d=planar(o,p)
   if(d<min){best=o;min=d}
  }
  return best
 }
 s.target=()=>{
  if(s.ready)return gate
  if(quest==='echo')return closest(threats.filter(m=>m.hp))
  if(quest==='rescue'&&!s.carry)return closest(bubbles)
  if(['lantern','slalom','orbit'].includes(quest))return current()
  return closest(gems.filter(g=>!g.got))
 }
 function bloom(dt,input,prev){
  if(prev.landed){
   const g=s.target()
   if(near(g,1.85,.36))mark(gems.indexOf(g))
  }
  if(s.jumps>6)s.gold=false
 }
 function kite(dt,input,prev){
  if(s.taken&&prev.landed)s.gold=false
  for(const [i,g] of gems.entries()){
   if(g.got)continue
   g.x=g.homeX+Math.sin(s.time*1.25+i*2)*1.05
   if(!p.ground&&input.a&&p.y>.75&&near(g,1.84,1.85)){
    mark(i)
    p.vy=6.2;p.action=1;p.jumps=1
   }
  }
 }
 function rescue(){
  if(s.oxygen<.7)s.gold=false
  if(s.ready)return
  if(!s.carry&&bubbles.some(b=>planar(p,b)<1.85)){
   s.carry=true
   emit('bubble',p,'带上气泡，去救小鱼龙')
  }
  if(!s.carry)return
  for(const [i,g] of gems.entries())if(!g.got&&near(g,1.96,1.36)){
   s.carry=false
   mark(i)
   break
  }
 }
 function lantern(dt,input){
  if(!input.tapB)return
  const i=gems.findIndex(g=>!g.got&&near(g,2,1.65))
  if(i<0)return
  if(i===s.taken)mark(i)
  else{
   s.gold=false
   emit('miss',p,'先点「'+['四层','续三层','七层'][s.taken]+'」灯，已点的灯会保留')
  }
 }
 function slalom(dt,input,prev){
  if(raceStart===null&&(input.x||input.z||input.a||input.tap))raceStart=s.time-dt
  if(raceStart!==null)s.elapsed=s.time-raceStart
  if(s.elapsed>12)s.gold=false
  if(s.ready)return
  const g=current()
  const crossed=prev.z>g.z&&p.z<=g.z||prev.z<g.z&&p.z>=g.z
  if(crossed){
   const x=prev.x+(p.x-prev.x)*(g.z-prev.z)/(p.z-prev.z)
   if(Math.abs(x-g.x)<=2.25)mark(s.taken)
   else emit('miss',p,'漏门了！转回来，穿过两面旗之间')
  }
 }
 function hoist(dt){
  for(const [i,g] of gems.entries()){
   if(g.got)continue
   if(near(g,1.94,1.25)&&p.speed<.27&&Math.abs(p.vy)<1.7){
    g.charge=Math.min(1,g.charge+dt/1.35)
    if(g.charge===1)mark(i)
   }else if(g.charge){
    if(g.charge>.12){
     s.gold=false
     emit('miss',p,'吊绳松了，回到环中悬停')
    }
    g.charge=0
   }
  }
 }
 function echo(dt){
  const boss=threats[2]
  if(!boss.hp){s.wave=null;return}
  if(!s.wave&&s.time>=nextWave&&planar(p,boss)<9){
   s.wave={x:boss.x,z:boss.z,warning:.92,r:0}
   emit('rumble',boss,'红环来了，跳起来躲开！')
  }
  const w=s.wave
  if(!w)return
  if(w.warning>0){w.warning=Math.max(0,w.warning-dt);return}
  w.r+=dt*6.8
  if(!w.passed&&planar(p,w)<=w.r+.28){
   w.passed=true
   if(p.y<.64)hurt(false)
   else{
    s.gold=true
    emit('air',p,'跳过冲击波！')
   }
  }
  if(w.r>10){s.wave=null;nextWave=s.time+.42}
 }
 function flock(dt,input){
  for(const [i,g] of gems.entries()){
   if(!g.got&&input.tapB&&near(g,3.2,4)){
    mark(i)
    g.side=s.taken===1?-1:1
   }
   if(!g.got)continue
   const follow=1-Math.exp(-dt*4)
   g.x+=(p.x+1.6*g.side-g.x)*follow
   g.z+=(p.z+1.35-g.z)*follow
   g.y+=(Math.max(.5,p.y)+.9-g.y)*follow
  }
 }
 function circuit(dt,input){
  if(!input.tapB||!p.ground)return
  for(const [i,g] of gems.entries())if(!g.got&&near(g,1.88,.36)){
   g.turn=(g.turn+1)%4
   if(g.turn===0)mark(i)
   else emit('turn',g,'再转 '+(4-g.turn)+' 次，箭头对准前方')
  }
 }
 function orbit(){
  if(!s.orbit&&near(current(),2.7,1.55)){
   s.orbit=current()
   s.orbitTime=0
   angle=Math.atan2(p.z-s.orbit.z,p.x-s.orbit.x)
   // Meet the tangent towards the next world at full charge. The initial
   // approach can be from either side. Never propel through the planet.
   const dest=gems[s.taken+1]||gate
   const aim=Math.atan2(dest.z-s.orbit.z,dest.x-s.orbit.x)
   departure=aim-Math.acos(2.45/planar(s.orbit,dest))
   while(departure<angle)departure+=Math.PI*2
   emit('gravity',p,'已入轨，等引力蓄满')
  }
 }
 // While captured, steering is replaced by the orbital arc. Holding ascend
 // on the way in cannot accidentally fire the slingshot.
 s.advanceOrbit=(dt,input)=>{
  const g=s.orbit
  s.orbitTime+=dt
  const remaining=.64-s.orbitTime
  angle+=remaining>0?(departure-angle)*dt/(remaining+dt):departure-angle
  const position=angle+.15*Math.sin(Math.max(0,-remaining)*2)
  p.x=g.x+Math.cos(position)*2.45;p.z=g.z+Math.sin(position)*2.45
  p.y=g.y;p.yaw=Math.PI-position;p.vy=0;p.speed=.95
  if(s.orbitTime>2)s.gold=false
  if(input.tap&&s.orbitTime>=.64){
   mark(s.taken)
   s.orbit=null
   const dest=s.target(),d=planar(p,dest)
   p.action=1
   return {x:17*(dest.x-p.x)/d,z:17*(dest.z-p.z)/d}
  }
 }
 const tick={bloom,kite,rescue,lantern,slalom,hoist,echo,flock,circuit,orbit}[quest]
 s.updateQuest=(dt,input,prev)=>{
  if(!s.ready||quest==='slalom'||quest==='rescue'||quest==='flock')tick(dt,input,prev)
 }
}
