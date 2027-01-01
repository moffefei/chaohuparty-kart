// Side lengths are the actual walking surfaces. The same boards that rise
// above the lake are inserted into this expedition's private collision map.
const islandBridges=[
 [-.28,-5.6,.85,3.86,2.82],
 [-4.5,-10.84,.9,2.82,3.71],
 [-1.78,-19.89,1.05,2.82,1.59]
]
export function summitQuest(s,{mark,emit,planar}){
 const {hero:p,gems,level}=s
 const near=(g,r,h)=>planar(g,p)<r&&Math.abs(p.y-g.y)<h
 s.focus=()=>gems[s.taken]
 if(level.quest==='bloom'){
  // A normal double jump tops out below each of the three 4.2m cliff
  // faces. A flower can launch again even after the checkpoint is earned.
  let airborne=false
  function pad(){
   return gems.find(g=>near(g,1.86,.41))
  }
  s.focus=()=>{
   const next=gems[s.taken]||s.gate
   if(p.ground&&p.y<next.y-4){
    return gems.find(g=>g.got&&g.y>=p.y-.25)||next
   }
   return next
  }
  return (dt,input,prev)=>{
   const g=pad()
   // A missed jump settles back onto the flower rather than bouncing
   // forever. Jump again from a flower to retry without clearing it twice.
   if(g&&(!g.got&&prev.landed||g.got&&input.tap&&p.jumps===1)){
    const i=gems.indexOf(g)
    if(i===s.taken)mark(i)
    else emit('flap',g,'再借一次花力！')
    g.burst=s.time
    p.vy=18.6;p.ground=false;p.jumps=1;p.action=1
    airborne=true
   }else if(p.ground)airborne=false
   if(s.jumps>6)s.gold=false
   const returning=s.focus().got
   s.blockExit=Boolean(s.ready&&returning)
   s.verb=returning?'再跳':s.ready?'':airborne?'滑翔':'花台'
   s.cue=returning?'回到开过的花台，跳起再借力':
    airborne?'按住跳跃滑翔，左右调整落点':'跳起来，落在牡丹花心上'
  }
 }
 if(level.quest==='kite'){
  s.alt='收线'
  s.tether=false
  s.wind=0
  return (dt,input,prev)=>{
   if(s.taken&&!s.ready&&prev.landed)s.gold=false
   if(p.ground||s.ready)s.tether=false
   else if(input.b||input.tapB)s.tether=true
   if(s.ready){s.verb='';return}
   const reeling=s.tether&&input.b
   for(const [i,g] of gems.entries()){
    if(!g.got)g.x=g.homeX+Math.sin(s.time*1.03+i*2.7)*1.17
   }
   // Pay out the line to descend. The open wing limits the fall speed.
   // Gusts affect the paper kite and the flyer together.
   s.wind=Math.sin(s.time*1.64+p.z*.21)
   if(s.tether){
    const lift=reeling?Math.min(5.7,5*(8.25-p.y)):-3.7
    p.vy=Math.max(-4.7,Math.min(8.6,p.vy+(lift-p.vy)*(1-Math.exp(-dt*11))+dt*23.5))
    if(p.y>1.35)p.x=Math.min(8.3,Math.max(-8.3,p.x+1.42*dt*s.wind))
   }
   const g=gems[s.taken]
   const dy=g.y-p.y
   s.cue=p.ground?'起跳后按住收线，也可以踩风柱':
    !s.tether?'按住收线，展开燕子风筝':
    dy>1.15?'按住收线向上飞':dy< -1.15?'松开收线，降低高度':'左右对准，飞入风圈'
   s.verb=p.ground?'跳跃':!s.tether||dy>1.15?'收线':dy< -1.15?'放线':'穿圈'
   if(s.tether&&near(g,1.97,1.7)){
    mark(s.taken)
    p.action=1
   }
  }
 }
 // The fire bead and the alignment window are entirely simulation-driven.
 // Each failed cast widens this lantern's window without skipping the task.
 s.spark=-1
 s.window=.55
 const labels=['四层','续三层','七层']
 let phase=-Math.PI/2,misses=0
 return (dt,input)=>{
  if(s.ready)return
  const g=gems[s.taken]
  const inReach=near(g,2.03,1.6)
  g.charge=inReach?1:0
  if(inReach)phase+=(1.57+.24*s.taken)*dt
  else phase=-Math.PI/2
  s.spark=Math.sin(phase)
  s.window=Math.min(.92,.56-.05*s.taken+.13*misses)
  s.aligned=inReach&&Math.abs(s.spark)<=s.window
  s.verb=inReach?(s.aligned?'点灯':'等候'):labels[s.taken]
  s.cue=inReach?(s.aligned?'对准了！按点灯':'等火珠进入金框再点灯'):'到「'+labels[s.taken]+'」灯旁，准备点灯'
  s.urgent=inReach&&s.aligned?s.cue:''
  if(!input.tapB)return
  const i=gems.findIndex(a=>!a.got&&near(a,2.03,1.6))
  if(i<0)return
  if(i!==s.taken||!s.aligned){
   s.gold=false
   if(i===s.taken)misses++
   emit('miss',p,i===s.taken?'再等一等，火珠要进金框':'先去点「'+labels[s.taken]+'」灯')
   return
  }
  mark(i)
  s.verb=''
  s.urgent=''
  phase=-Math.PI/2;misses=0
  s.spark=-1;s.aligned=false
  g.lit=s.time
  level.platforms.push(islandBridges[i])
 }
}

// One batch for rock and falls, then a single instanced foam pass. The
// cascade curves out over each rock lip and spreads into a shallow pool.
function peonyFalls(parent,s){
 const {sin,cos,PI}=Math
 const still=group(parent)
 // A broken strata profile covers the tall faces below the landings.
 // Draw only the exposed front, keeping the rock lip inside the climb.
 const granite=shape('granite',()=>new T.DodecahedronGeometry(1))
 const palette=[0x867572,0x6f6468,0x847574,0xa38c7a,0x988679]
 for(const [x,z,y,w,d] of s.level.platforms){
  if(y<4)continue
  const u=z+d/2
  const rows=Math.ceil((y+1.36)/.84)
  for(let i=0;i<rows;i++){
   const count=Math.ceil(w/1.57)+i%2
   for(let j=0;j<count;j++){
    const a=i*117+j*28.7+x
    const X=x+w*((j+.5)/count-.5),Y=y-.95-i*.84+.142*sin(a)
    const ledge=mesh(still,granite,palette[(3*i+7*j)%5],X,Y,u-.074)
    ledge.rotation.set(.16*sin(a),.036*cos(4*a),.11*sin(8*a))
    ledge.scale.set(w/count*(.87+.1*sin(a)),.77+.14*cos(a),.32+.061*cos(a))
    if(sin(a*2)>.53){
     orb(still,0x438043,X,Y+.41,u+.09,.57,.18,.164)
     orb(still,0x70a92c,X+.19,Y+.51,u+.1,.29,.126,.151)
     if(i<4)for(let k=0;k<5;k++){
      const leaf=mesh(still,foldedLeaf(),k%2?0x33944b:0x7fbe32,
       X+.18*sin(k*4),Y+.38-k*.21,u+.247)
      leaf.scale.set(.31,.21,.39);leaf.rotation.set(1.76,.44*sin(k*4),.06,'YXZ')
     }
    }
   }
  }
 }
 const falls=[[.29,5.1,-5.2],[-.35,9.3,-11.85],[3.19,13.5,-19]]
 for(const [x,y,z] of falls){
  const fan=group(still,x,y,z)
  orb(fan,0x10a4c0,0,-.01,-.86,1.3,.072,1.25)
  orb(fan,0x63e2ed,0,.042,-.69,1.05,.034,.92)
  for(let j=-6;j<=6;j++){
   const f=j/6
   const color=[0xa2ffef,0x26c9df,0x0aa8ce,0x4adddc,0x65edeb][(j+6)%5]
   shoreSurface(fan,14,7,(i,a)=>{
    const t=i/13
    const w=1+.15*t+.09*sin(j*4)
    return [f*w+.155*cos(a),.06-t*t*4.25,
      .46+t*.47-.69*Math.exp(-14*t)+.17*sin(a)+.09*cos(6*f),
      i===13?0xd5ffff:i<2?0x94fff9:color]
   })
   for(const side of [-1,1]){
    const r=mesh(fan,granite,[0x68717b,0x96928c,0x51605a][(j+6)%3],
     side*(1.68+.21*sin(j)),.15-.34*(j+6),-.11)
    r.scale.set(.6+.24*sin(11*j),.51+.13*cos(j*5),.52+.23*sin(j*3))
    r.rotation.set(j,j*.34,0)
    if(j%2)orb(fan,0x438950,r.position.x,r.position.y+.22,.1,.46,.18,.42)
   }
  }
  for(let i=0;i<28;i++){
   const a=i*2.4
   orb(fan,i%2?0xf6ffff:0x91faff,1.33*cos(a),-4.19+.15*cos(i),.9+.38*sin(a),
    .25+.15*cos(i),.18+.1*sin(i),.29)
  }
  for(let i=0;i<3;i++)orb(fan,i===0?0x038bb6:0x27cace,0,-4.21+i*.036,1.13,
   1.53-i*.22,.049,.97-.22*i)
 }
 batch(still)
 const spray=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshBasicMaterial({color:0xd3fffe}),falls.length*28)
 spray.frustumCulled=false
 spray.instanceMatrix.setUsage(T.DynamicDrawUsage)
 parent.add(spray)
 const mat=new T.Matrix4()
 const pads=s.gems.map(g=>{
  const p=group(parent,g.x,g.y+.24,g.z)
  for(let i=0;i<10;i++){
   const leaf=group(p)
   leaf.rotation.y=i*PI/5
   orb(leaf,i%2?0xffdcdc:0xfff6de,0,0,.73,.32,.09,.72).rotation.x=-.15
   orb(leaf,0xffb024,0,.082,.4,.115,.043,.36)
  }
  cyl(p,0xff9012,0,.056,0,.46,.51,.16,16)
  for(let i=0;i<7;i++)orb(p,0xffe455,.35*cos(i*.9),.144,.35*sin(i*.9),.082,.075,.082)
  batch(p)
  const petals=group(parent,g.x,g.y,g.z)
  for(let i=0;i<24;i++){
   const a=i*2.4,r=1+sin(i)*.39
   const petal=orb(petals,[0xff7497,0xfffce9,0xffb727][i%3],r*cos(a),.6+cos(i*.9)*.4,r*sin(a),
    .056,.047,.108)
   petal.rotation.set(a,a*1.3,i*.37)
  }
  batch(petals)
  return t=>{
   const u=Math.min(1,(s.time-(g.burst??-3))/.95)
   p.scale.y=1+(reduced.matches?0:.6*sin(PI*u)*cos(u*8))
   petals.visible=u<1&&!reduced.matches
   if(petals.visible){
    petals.position.y=g.y+5.1*u-2*u*u
    petals.scale.setScalar(1+2.2*u-3.2*u**5)
    petals.rotation.y=t*1.66
   }
  }
 })
 return t=>{
  if(reduced.matches)t=0
  for(const pad of pads)pad(t)
  spray.castShadow=false
  let index=0
  for(const [x,y,z] of falls)for(let j=0;j<28;j++){
   const u=(j*.3348+t*(j%2?1.55:.81))%1
   mat.makeScale(.039,j%2?.25:.078,.05)
   mat.setPosition(x+1.19*sin(5*j),j%2?y-u*u*4:y-4.05+3.3*u*(1-u),
    z+(j%2?.68+.53*u:1.14+.65*u))
   spray.setMatrixAt(index++,mat)
  }
  spray.instanceMatrix.needsUpdate=true
 }
}

function swallowKite(parent,s){
 const {hero:p}=s
 const {sin,cos,PI}=Math
 const ink=0x102954,cream=0xfff9cc,gold=0xffb11b,red=0xe92930
 const rig=group(parent),bird=group(rig),head=group(bird)
 const ribbons=[]
 // Folded wings, forked tail and painted paper markings.
 for(const k of [-1,1]){
  function paper(color,verts,z){
   const outline=new T.Shape(verts.map(([x,y])=>new T.Vector2(k*x,y)))
   mesh(head,new T.ExtrudeGeometry(outline,{depth:.027,bevelEnabled:false}),color,0,0,z)
  }
  paper(ink,[[0,.27],[.81,.54],[1.88,.45],[1.25,.29],[1.48,.14],[1,.14],
    [1.17,-.03],[.56,.03],[.21,-.14],[.82,-1],[0,-.43]],0)
  paper(red,[[.14,.25],[.84,.46],[1.39,.42],[.71,.25],[.32,.03]],.036)
  paper(cream,[[.28,.04],[.83,.26],[1.07,.19],[.67,.14]],.066)
  paper(gold,[[.14,-.21],[.61,-.79],[.13,-.37]],.045)
  orb(head,cream,.127*k,.397,.13,.115,.104,.067)
  orb(head,ink,.119*k,.417,.19,.064,.069,.043)
  const tail=group(bird,.776*k,-.944,0)
  ribbons.push(tail)
  for(let j=0;j<5;j++){
   const u=j*.76
   bar(tail,j%2?cream:red,[.18*k*sin(u),-j*.21,0],[.18*k*sin(u+.76),-(j+1)*.21,0],.039)
  }
  batch(tail)
 }
 orb(head,ink,0,.28,0,.334,.38,.167)
 orb(head,red,0,.191,.146,.26,.18,.083)
 orb(head,cream,0,-.13,.1,.21,.327,.05)
 orb(head,gold,0,.305,.254,.104,.055,.1)
 batch(head)
 // The real tether connects the harness on the bird to the actual kite.
 const line=cyl(rig,cream,0,0,0,.019,.018,1,6)
 const cord=new T.Vector3()
 const socks=[]
 for(const [i,[x,z,h]] of s.level.platforms.entries()){
  const side=x<0?-1:1
  const pole=group(parent,x+side*(i?2.48:4.36),h,z-1.29)
  cyl(pole,ink,0,1.81,0,.04,.062,3.64,8)
  orb(pole,gold,0,3.67,0,.095,.12,.095)
  batch(pole)
  const flag=group(pole,0,3.56,0)
  for(let j=0;j<6;j++){
   const w=.39-.043*j
   cyl(flag,j%2?cream:red,0,-j*.36,0,w,w-.043,.37,12)
  }
  ring(flag,ink,0,.18,0,.385,.021).rotation.x=PI/2
  batch(flag)
  socks.push(flag)
 }
 return t=>{
  if(reduced.matches)t=0
  for(const sock of socks)sock.rotation.z=1.45*s.wind
  rig.visible=s.tether
  if(!rig.visible)return
  rig.position.set(p.x,p.y+.87,p.z)
  bird.position.set(1.57*s.wind,3.16+.11*sin(t*4),1.58)
  bird.rotation.set(-.38,0,-.42*s.wind)
  for(const [j,ribbon] of ribbons.entries())ribbon.rotation.z=.37*sin(5*t+j)+.32*s.wind
  cord.copy(bird.position)
  line.position.copy(cord).multiplyScalar(.5)
  line.scale.y=cord.length()
  line.quaternion.setFromUnitVectors(upVector,cord.normalize())
 }
}
function wenfengLights(parent,s){
 const {sin,PI}=Math
 const gold=0xffba1b,wood=0x713a26,ink=0x152344,red=0xd43424
 const bridgeParts=islandBridges.map(([x,z,h,w,d],i)=>{
  const span=group(parent,x,h,z),length=Math.max(w,d),width=Math.min(w,d)
  span.rotation.y=i?0:PI/2
  const boards=Math.ceil(length/.29)
  for(let j=0;j<boards;j++){
   const u=length*((j+.5)/boards-.5)
   box(span,[0xdc7247,0xffad52,0xef9151][j%3],0,-.074,u,width,.14,length/boards-.014)
   for(const k of [-1,1])cyl(span,wood,k*(width/2-.27),.003,u,.049,.049,.019,6)
  }
  for(const k of [-1,1]){
   const side=group(span,k*(width/2-.1))
   box(side,wood,0,-.17,0,.18,.24,length)
   for(let j=0;j<3;j++){
    const u=(j-1)*(length/2-.13)
    cyl(side,red,0,.16,u,.09,.108,.89,8)
    orb(side,gold,0,.64,u,.117,.137,.117)
   }
   box(side,red,0,.46,0,.096,.089,length)
   box(side,gold,0,.51,0,.064,.021,length)
  }
  batch(span)
  return span
 })
 // Each lamp sends a wave of light through the corresponding storeys of
 // the existing seven-storey octagonal tower, all the way to its finial.
 const tower=group(parent,-6.55,3.17,-29.38)
 tower.scale.set(.669,.472,.669)
 const floors=[]
 const fire=new T.MeshBasicMaterial({color:0xffda51})
 for(let i=0;i<7;i++){
  const h=1.81-.085*i,r=2.13-.134*i,y=.31+i*1.81-i*(i-1)*.0425
  const floor=group(tower,0,y,0)
  for(let j=0;j<8;j++){
   const side=group(floor)
   side.rotation.y=j*PI/4
   bar(side,gold,[-r*.447,h-.16,r*1.1],[r*.447,h-.16,r*1.1],.044)
   if(j%2===0){
    box(side,gold,0,h*.411,r*.975,.24*r,.44*h,.075)
    orb(side,gold,0,h*.6,r*.975,.116*r,.121*r,.049)
   }
  }
  batch(floor).material=fire
  floors.push(floor)
 }
 const beacon=group(tower,0,12.85,0)
 for(let j=0;j<8;j++){
  const petal=group(beacon);petal.rotation.y=j*PI/4
  orb(petal,gold,0,.36,.54,.25,.72,.22).rotation.x=.78
 }
 orb(beacon,gold,0,.88,0,.41,.86,.41)
 batch(beacon).material=fire
 const sparkTrail=[]
 for(let j=0;j<6;j++){
  const r=.22-j*.031
  sparkTrail.push(orb(parent,fire,0,0,0,r,r,r))
 }
 const gauge=group(parent)
 gauge.rotation.x=-.49
 const dial=group(gauge)
 dial.rotation.x=PI/2
 slab(dial,ink,0,.027,0,4,.23,.91,.34)
 // Mount the bright bead on top of the dark dial, above the lamp sign.
 const rail=group(gauge)
 box(rail,0xffefd0,0,0,.099,3.41,.036,.049)
 for(const k of [-1,1]){
  box(rail,gold,1.76*k,0,.1,.18,.19,.059).rotation.z=PI/4
  for(let j=0;j<4;j++)box(rail,0x90aac0,(.91+.2*j)*k,0,.13,.03,.14,.047)
 }
 batch(rail)
 const frame=group(gauge)
 for(const k of [-1,1]){
  box(frame,gold,1.57*k,0,.134,.10,.67,.07)
  box(frame,gold,0,.301*k,.134,3.13,.066,.07)
 }
 batch(frame)
 const cursor=group(gauge)
 const ember=orb(cursor,new T.MeshBasicMaterial({color:0xff653a}),0,0,0,.176,.176,.176)
 ring(cursor,0xfffbed,0,0,0,.196,.041)
 const ready=box(gauge,new T.MeshBasicMaterial({color:0x116957}),0,0,.095,3.12,.53,.016)
 return t=>{
  const motion=!reduced.matches
  for(const [i,span] of bridgeParts.entries()){
   const lamp=s.gems[i]
   span.visible=!!lamp.got
   if(!lamp.got)continue
   const a=motion?Math.min(1,(s.time-lamp.lit)/.44):1
   span.position.y=islandBridges[i][2]-2.64*(1-a)**3
  }
  const lamp=s.gems[s.taken]
  gauge.visible=!!lamp&&Math.hypot(s.hero.x-lamp.x,s.hero.z-lamp.z)<3.7
  if(lamp){
   gauge.position.set(lamp.x,lamp.y+4.03,lamp.z-.81)
   frame.scale.x=ready.scale.x=s.window
   cursor.position.set(s.spark*1.56,0,.29)
   ember.material.color.set(s.aligned?0x6bfff2:0xff642f)
   ready.visible=s.aligned
  }
  for(const [j,floor] of floors.entries()){
   const i=j<4?0:1,g=s.gems[i]
   floor.visible=!!g.got&&(!motion||s.time-g.lit>.79+(j-i*4)*.136)
  }
  beacon.visible=s.ready&&(!motion||s.time-s.gems[2].lit>.81)
  beacon.rotation.y=motion?t:0
  const g=s.gems[s.taken-1]
  for(const [j,orb] of sparkTrail.entries()){
   const a=g?(s.time-g.lit)*1.26-j*.04:-1
   orb.visible=motion&&a>0&&a<1
   if(orb.visible)orb.position.set(g.x-(g.x+6.55)*a,
    g.y+1.55+(1.54+s.taken*1.68)*a+4.61*sin(PI*a),g.z-.78-(28.6+g.z)*a)
  }
 }
}

export function summitScene(parent,id,s){
 if(id===0)return peonyFalls(parent,s)
 if(id===1)return swallowKite(parent,s)
 return wenfengLights(parent,s)
}
