// Local-space paper streamers use a single draw call and follow simulation time.
let fairKit
function makeFairKit(){
 const hub=group(world)
 const paper=new T.InstancedMesh(plane,new T.MeshBasicMaterial({side:T.DoubleSide}),80)
 paper.frustumCulled=false;hub.add(paper)
 const dyes=[0xff354f,0xffdd18,0x13ebcc,0x31acff,0xfff5d1,0xff69c3]
 const bits=Array.from({length:paper.count},(_,i)=>{
  paper.setColorAt(i,new T.Color(dyes[i%dyes.length]))
  return {side:i%2?1:-1,v:2.9+(i*37%53)*.127,z:1+(i*61%15)*.53}
 })
 const twirl=new T.Object3D()
 const bots=[-1,1].map(sign=>{
  const bot=group(hub)
  round(bot,sign===1?0xffca22:0xfff8e8,0,0,0,.97,.82,.76,.27)
  round(bot,0x0b2850,0,0,.31,.82,.57,.23,.11)
  for(const side of [-1,1]){
   orb(bot,0x2affef,side*.165,0,.424,.065,.124,.041)
   orb(bot,0x148aff,side*.47,-.02,0,.084,.22,.23)
  }
  cylinder(bot,navy,0,.48,0,.034,.21)
  orb(bot,0xff4545,0,.59,0,.12,.12,.12)
  packTourParts(bot,true)
  return bot
 })
 const pulse=ring(hub,paint(0xffe858,false),0,0,0,1,.045)
 pulse.rotation.x=-pi/2
 const patch=group(hub)
 shade(patch,0,.065,0,4.3,4.9)
 return {hub,bots,pulse,paper,twirl,bits,patch}
}
export function fairSpray(count){
 if(!reduce)fair.burst={start:state.time,count}
}
export function fairHeight(model,c,f){
 if(c.detour)return 0
 let height=0
 if(f){
  const pose=fairPose(f,state.time)
  height=pose.height
  const turn=c===state&&c.cockpit
  if(!turn&&!reduce){
   model.rotation.x+=pose.pitch
   model.rotation.y+=pose.spin*TAU+pose.whip
   model.rotation.z+=Math.sin(pi*pose.spin)*.25
  }
 }else{
  const board=fair.events.find(e=>e.kind==='ramp'&&e.d>=c.s&&e.d-c.s<=9&&Math.abs(e.x-c.x)<=1.77)
  if(board){
   height=1.1*(1-(board.d-c.s)/9)
   if(!reduce&&(c!==state||!c.cockpit))model.rotation.x+=.122
  }
 }
 if(height>0){
  model.position.y+=height
  const kit=model.userData
  if(!kit.groundShadows){
   kit.groundShadows=[]
   model.traverse(o=>{if(o.material===shadow)kit.groundShadows.push(o)})
  }
  for(const o of kit.groundShadows)o.visible=false
 }
 return height
}
export function fairArt(s,time,active){
 fairFans(s,time,active);fairToys(fair.events,s,time,active)
 if(!active){if(fairKit)fairKit.hub.visible=false;return}
 fairKit??=makeFairKit()
 const {hub,bots,pulse,twirl,paper,bits,patch}=fairKit
 hub.visible=true
 placeShore(hub,state.detour,s,state.x)
 patch.visible=!!fair.flight
 for(const [i,bot] of bots.entries()){
  bot.visible=fairPower(fair,'clone',time)&&!state.cockpit
  if(!bot.visible)continue
  const bob=reduce?0:Math.sin(time*5+i*2)
  bot.position.set((i?1:-1)*2.2,kart.position.y-hub.position.y+1.24+.26*bob,-.7)
  bot.rotation.z=bob*.16
 }
 pulse.visible=fairPower(fair,'pulse',time)&&!reduce
 if(pulse.visible){
  pulse.position.y=.3
  pulse.scale.setScalar(1+(1.1-(fair.powers.pulse-time))*13)
 }
 const burst=fair.burst,age=burst?time-burst.start:2
 paper.visible=age>=0&&age<1&&!reduce
 if(!paper.visible)return
 paper.count=burst.count
 for(let i=0;i<paper.count;i++){
  const {side,v,z}=bits[i]
  const k=.7+.3*(i%7)/6
  twirl.position.set(side*(.92+age*(7.6-v*.5)),1.62+v*age-8.1*age*age,-z+age*8)
  twirl.rotation.set(5*age+i*.23,age*6.1+i*.2,age*8+i*.42)
  const scale=k*Math.min(1,3*(1-age))
  twirl.scale.set(.125*scale,.35*scale,1);twirl.updateMatrix()
  paper.setMatrixAt(i,twirl.matrix)
 }
 paper.instanceMatrix.needsUpdate=true
}
