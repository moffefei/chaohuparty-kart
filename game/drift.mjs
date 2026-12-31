// Steering assist belongs to the active driver. The shared moveCar integrator
// still owns speed, tyre response, road limits and all collisions.
export function resetDrift(car){
 car.drift={dir:0,hold:0,startX:car.x,charge:0,level:0,slide:0,jet:0,jetLevel:0,cooldown:0,releases:0}
 return car.drift
}
function endSlide(d){
 d.dir=0;d.hold=0;d.level=0;d.charge=0
}
export function cancelDrift(car){
 if(!car.drift)return
 endSlide(car.drift);car.drift.slide=0
}
export function driftStep(car,steering,braking,dt,cue){
 if(!(dt>0))return
 const d=car.drift||resetDrift(car)
 const dir=Math.sign(steering)
 const outward=car.x*(dir||d.dir)>4.32
 const blocked=braking||car.ban>0||car.hit>0||car.finish||car.done||car.time<0||car.speed<20||outward
 d.cooldown=Math.max(0,d.cooldown-dt)
 if(d.jet>0){
  // Do not cancel a longer, independent coin or equipment boost.
  if((braking||car.hit>0)&&car.boost<=d.jet+.001)car.boost=0
  d.jet=Math.min(Math.max(0,d.jet-dt),car.boost)
 }
 if(blocked||d.cooldown>0||car.boost>0||d.dir&&dir&&dir!==d.dir){
  endSlide(d)
  d.slide*=Math.exp(-dt*15)
  return
 }
 if(!dir){
  const level=d.level
  endSlide(d)
  d.slide*=Math.exp(-dt*10)
  if(!level)return
  d.jetLevel=level
  d.jet=level===2?1.04:.64
  d.cooldown=d.jet+1.15
  d.releases++
  cue?.(car,level===2?'jetGold':'jetBlue')
  car.boost=d.jet
  return level===2?'金焰漂移 · 强喷射':'蓝焰漂移 · 短喷射'
 }
 if(!d.dir){d.dir=dir;d.startX=car.x}
 d.hold+=dt
 // A short tap behaves exactly as before. Feather the lock beyond the tap
 // window so 0.5 seconds from centre fits inside a three-lane road.
 if(d.hold>.19&&dir*car.steer>0){
  const grip=Math.min(1,(d.hold-.19)/.085)
  car.steer+=(.25*dir-car.steer)*(1-Math.exp(-dt*32*grip))
 }
 const travel=(car.x-d.startX)*dir
 d.charge=Math.max(0,Math.min(1,(d.hold-.19)/.31,travel/2.25))
 const oldLevel=d.level
 d.level=d.charge>=.999?2:(d.hold>=.28&&travel>=1.23)?1:0
 if(d.level>oldLevel)cue?.(car,d.level===2?'chargeGold':'chargeBlue')
 const yaw=dir*Math.min(1,d.charge*2.8)
 d.slide+=(yaw-d.slide)*(1-Math.exp(-dt*19))
}

// All graphics are allocated lazily. Four reusable instanced draws cover both
// wheels, including translucent tyre mist and a short trail behind each axle.
let driftFx
function makeDriftFx(){
 const rig=group(kart),scratch=new T.Object3D()
 const particle=texture((c,w,h)=>{
  const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2)
  for(const [at,alpha] of [[0,1],[.22,.82],[.47,.37],[.8,.06],[1,0]])g.addColorStop(at,'rgba(255,255,255,'+alpha+')')
  c.fillStyle=g;c.fillRect(0,0,w,h)
 },64,64,true)
 const trail=texture((c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h)
  g.addColorStop(0,'#fff');g.addColorStop(.33,'#ffffff99');g.addColorStop(1,'#ffffff00')
  c.fillStyle=g;c.fillRect(0,0,w,h)
 },8,96,true)
 trail.side=T.DoubleSide
 const dust=particle.clone();dust.color.setHex(0xdbe8fb)
 const hot=new T.MeshBasicMaterial({transparent:true,depthWrite:false})
 for(const m of [particle,trail])m.blending=T.AdditiveBlending
 function bank(geometry,material,count){
  const mesh=new T.InstancedMesh(geometry,material,count)
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.frustumCulled=false
  rig.add(mesh)
  return mesh
 }
 const sparks=bank(new T.OctahedronGeometry(1),hot,32)
 const puffs=bank(plane,dust,12)
 const lights=bank(plane,particle,4)
 const tails=bank(plane,trail,6)
 function put(obj,i,x,y,z,w,h,l,rx,ry,rz){
  scratch.position.set(x,y,z);scratch.scale.set(w,h,l)
  scratch.rotation.set(rx,ry,rz,'YXZ')
  scratch.updateMatrix()
  obj.setMatrixAt(i,scratch.matrix)
 }
 for(let i=0;i<sparks.count;i++)sparks.setColorAt(i,new T.Color(i%3===0?0xffffff:0x54aaff))
 return {rig,sparks,puffs,lights,tails,put,color:new T.Color(),level:-1}
}
export function driftArt(driver){
 if(driftFx)driftFx.rig.visible=false
 if(typeof state==='undefined'||!state.running||onTrip||reduce)return
 driver??=state
 if(driver.done||driver.finish||driver.hit||driver.cockpit)return
 const d=driver.drift
 if(!d)return
 const jet=d.jet>0&&driver.boost>0
 const level=jet?d.jetLevel:d.level
 const strength=jet?Math.min(1,d.jet*4):Math.abs(d.slide)
 if(strength<.025)return
 // Body slip is separate from the chase camera and the road-space collision box.
 kart.rotation.y-=d.slide*.36
 kart.rotation.z+=d.slide*.028
 const fx=driftFx??=makeDriftFx()
 const {rig,sparks,puffs,lights,tails,put,color}=fx
 rig.visible=true
 const now=driver.time
 const bright=level===2
 if(level!==fx.level){
  fx.level=level
  lights.material.color.setHex(bright?0xff8b16:0x1195ff)
  tails.material.color.setHex(bright?0xffba23:0x38bdff)
  for(let i=0;i<sparks.count;i++){
   const tint=bright?[0xff7913,0xffd13a,0xfff5b6]:[0x198cff,0x52ecff,0xdbffff]
   sparks.setColorAt(i,color.setHex(tint[i%3]))
  }
  sparks.instanceColor.needsUpdate=true
 }
 sparks.visible=lights.visible=tails.visible=level>0
 puffs.material.opacity=(jet?.22:.37)*strength
 sparks.material.opacity=strength
 lights.material.opacity=strength
 tails.material.opacity=(jet?.85:.48)*strength
 for(let wheel=0;wheel<2;wheel++){
  const side=wheel*2-1,x=side*1.21
  for(let i=0;i<6;i++){
   const q=(now*2.49+i*.16666+wheel*.073)%1
   const size=(.32+q*.96)*strength
   put(puffs,wheel*6+i,x+side*q*.36+d.slide*q*.48,.23+q*q*.55,1.29+q*2.63,size,size,1,-.53,0,i)
  }
  if(!level)continue
  const halo=(jet?1.75:1.42)*strength
  put(lights,2*wheel,x,.24,1.45,halo,halo,1,-.46,0,0)
  put(lights,2*wheel+1,x,.105,1.55,halo,halo*1.73,1,-1.57,0,0)
  for(let i=0;i<3;i++){
   const len=(jet?3.55:1.94)*(.83+.17*Math.cos(26*now+2.1*i))-.36*Math.abs(i-1)
   const arc=.17*d.slide+.037*(i-1)
   put(tails,wheel*3+i,x+(i-1)*.19+arc*len/2,.09,1.24+len/2,(i===1?.145:.057)*strength,len,1,-Math.PI/2,arc,0)
  }
  for(let i=0;i<16;i++){
   const k=16*wheel+i,q=(now*(3.36+.42*(i%5))+i*.618+wheel*.212)%1
   const reach=.52+.24*(i%5),spread=side*(.16+.166*(i%6))
   const width=(.038+.011*(k%3))*(1-q*.81)
   const height=.28+.206*(i%5)
   put(sparks,k,x+side*.25+q*(spread+d.slide*.31),.18+4*q*(1-q)*height,1.32+q*reach,
    width,width,(.126+.156*(k%4)/3)*(1-.6*q),Math.atan2(height*4*(2*q-1),reach),Math.atan2(spread,reach),i)
  }
 }
 for(const mesh of rig.children)if(mesh.visible)mesh.instanceMatrix.needsUpdate=true
}
