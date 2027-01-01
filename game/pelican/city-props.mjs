// Foreground toys respond to the same fixed-step simulation as the pilot.
// Static pieces are baked together, leaving only the moving joints separate.
function cityProps(parent,id,s){
 const {gems,hero,threats}=s,updates=[]
 const pi=Math.PI,tau=2*pi,sides=[-1,1],sin=Math.sin,cos=Math.cos
 const ink=0x102856,snow=0xfff8dc,cyan=0x48f5ff,gold=0xffb912,green=0x27ff97
 const coral=0xff3a52,orange=0xff7621
 // A single continuous mesh for progress. Reveal whole tube sections in
 // order, avoiding geometry rebuilds and a separate draw call per segment.
 function arc(parent,r,horizontal){
  const points=[]
  for(let j=0;j<32;j++){
   const a=tau*j/32
   points.push(horizontal?new T.Vector3(r*cos(a),0,r*sin(a)):new T.Vector3(r*sin(a),r*cos(a),0))
  }
  const geometry=new T.TubeGeometry(new T.CatmullRomCurve3(points,true),72,.125,6,true)
  const line=mesh(parent,geometry,new T.MeshBasicMaterial({color:green}))
  return ratio=>{
   line.visible=ratio>0
   geometry.setDrawRange(0,Math.round(72*Math.min(1,ratio))*36)
  }
 }
 if(id===5)for(const [i,g] of gems.entries()){
  const root=group(parent,g.x,g.y+1,g.z),hoop=group(root)
  const red=i?0x9b3ad8:0xef2346,light=i?0x2dd7ff:0xff7960
  ring(hoop,ink,0,0,0,2,.155)
  ring(hoop,light,0,0,.075,2,.123)
  for(let j=0;j<16;j++){
   const a=tau*j/16
   orb(hoop,j%2?gold:snow,2*sin(a),2*cos(a),.142,.104,.104,.104)
  }
  batch(hoop)
  const meter=group(root,0,0,.26),progress=arc(meter,2,false)
  const gift=group(root)
  slab(gift,red,0,.35,0,1.13,.84,1.13,.12)
  slab(gift,light,0,.49,0,1.21,.24,1.21,.14)
  for(let j=0;j<4;j++){
   const face=group(gift)
   face.rotation.y=j*pi/2
   for(const s of sides){
    box(face,0xffdda0,s*.308,-.083,.599,.135,.135,.035).rotation.z=pi/4
    box(face,gold,s*.32,-.385,.594,.29,.049,.036)
   }
  }
  for(const j of [0,1]){
   const wrap=group(gift)
   wrap.rotation.y=j*pi/2
   box(wrap,gold,0,0,0,.23,1.01,1.28)
  }
  for(const side of sides){
   const loop=ring(gift,gold,side*.24,.67,0,.23,.077)
   loop.scale.set(1.22,.67,1)
   loop.rotation.z=side*.53
  }
  orb(gift,snow,0,.58,0,.155,.14,.14)
  batch(gift)
  const cord=cyl(root,ink,0,0,0,.043,.043,1,8)
  const delta=new T.Vector3(),eye=new T.Vector3()
  updates.push(t=>{
   root.visible=!g.got&&!g.lifted
   if(g.got)return
   const q=g.charge,lift=q*q,scale=1-.68*lift
   progress(q)
   gift.rotation.y=.34+.12*sin(t*2)
   gift.scale.setScalar(scale)
   delta.set(hero.x-g.x,hero.y-g.y-.72,hero.z-g.z)
   // Take up the slack first. A small pendulum swing keeps the bow
   // readable beneath the rear rotors while the winch reels it in.
   const swing=(reduced.matches?0:1.14*sin(pi*q))+.48*(1-q)
   gift.position.set(delta.x*q,-2.2+(delta.y+2.2-scale*.58)*lift,delta.z*q+swing)
   cord.visible=q>0
   if(!cord.visible)return
   eye.copy(gift.position)
   eye.y+=.57*scale
   cord.position.lerpVectors(eye,delta,.5)
   delta.sub(eye)
   cord.scale.y=delta.length()
   cord.quaternion.setFromUnitVectors(upVector,delta.normalize())
  })
 }
 if(id===6){
  for(const [i,m] of threats.entries()){
   const boss=i===2,root=group(parent),barY=boss?3.45:2.48
   const trim=group(root),width=boss?2.46:1.48
   let crown
   box(trim,ink,0,barY,0,width+.15,.38,.12)
   for(let j=1;j<m.maxHp;j++)box(trim,ink,width*(j/m.maxHp-.5),barY,.109,.048,.29,.042)
   if(boss){
    crown=group(root,0,1.85,0)
    cyl(crown,gold,0,0,0,.62,.53,.34,10)
    cyl(crown,orange,0,-.11,0,.6,.6,.096,10)
    for(let k=0;k<5;k++){
     const a=tau*k/5,x=.48*sin(a),z=.48*cos(a)
     cyl(crown,gold,x,.35,z,.04,.24,.55,5)
     orb(crown,snow,x,.6,z,.077,.077,.077)
    }
    orb(crown,coral,0,.1,.59,.126,.174,.083)
    batch(crown)
   }
   batch(trim)
   const health=box(root,boss?0xff3f3e:0xffb42c,0,barY,.067,width,.216,.05)
   updates.push(t=>{
    root.visible=m.hp>0
    root.position.set(m.x,m.y+.1+.14*sin(t*5+i),m.z)
    if(crown){
     const scale=m.hit>0?.72:1
     crown.scale.setScalar(scale)
     crown.position.y=1.85*scale
    }
    health.scale.x=width*m.hp/m.maxHp
    health.position.x=(health.scale.x-width)*.5
   })
  }
  const shock=group(parent),charge=group(shock)
  for(let j=0;j<12;j++){
   const a=tau*j/12
   box(charge,orange,sin(a),.09,cos(a),.23,.095,.13).rotation.y=a
  }
  batch(charge)
  const pulse=ring(shock,new T.MeshBasicMaterial({color:0xff1439}),0,.19,0,1,.027)
  const inner=ring(shock,new T.MeshBasicMaterial({color:0xffef9c}),0,.206,0,1,.014)
  pulse.rotation.x=inner.rotation.x=pi/2
  updates.push(()=>{
   const w=s.wave
   shock.visible=!!w
   if(!w)return
   const r=w.warning>0?1.4+2.4*w.warning:Math.max(.07,w.r)
   shock.position.set(w.x,0,w.z)
   charge.visible=w.warning>0
   charge.scale.set(r,1,r)
   pulse.scale.set(r,r,4)
   inner.scale.set(.95*r,.95*r,3)
  })
 }
 if(id===7)for(const [i,g] of gems.entries()){
  const nest=group(parent,g.x,g.y,g.z),bird=group(parent)
  const body=group(bird),legs=group(bird,0,.46,0),wings=[]
  const accent=i?0xff6233:0x159bd8
  cyl(nest,0x916034,0,.11,0,.83,.68,.2,10)
  for(let j=0;j<9;j++){
   const stem=group(nest)
   stem.rotation.y=j*2.399
   const leaf=mesh(stem,shape('nest-leaf',()=>new T.SphereGeometry(1,6,4)),j%2?0x72c341:0x239654,.82,.134,0)
   leaf.scale.set(.422,.074,.184)
   leaf.rotation.z=.29+.14*sin(j*2.3)
  }
  for(let j=0;j<20;j++){
   const a=tau*j/20
   const twig=orb(nest,j%2?0xffc965:0xc58637,.74*sin(a),.21,.74*cos(a),.32,.108,.098)
   twig.rotation.set(0,a,.27,'YXZ')
  }
  batch(nest)
  // Small white egrets with long beaks, cheek down and trailing legs.
  orb(body,0xf4fbff,0,.68,0,.36,.37,.462)
  orb(body,0xf4fbff,0,.93,.19,.216,.43,.215).rotation.x=.18
  orb(body,0xffffff,0,1.25,.269,.39,.365,.375)
  orb(body,gold,0,1.19,.62,.154,.087,.18)
  cyl(body,orange,0,1.18,.849,.015,.141,.601,9).rotation.x=pi/2
  orb(body,accent,0,.945,.17,.251,.074,.264)
  for(const side of sides){
   orb(body,0xe0f2ff,side*.105,1.54,.08,.071,.213,.081).rotation.set(-.86,0,-side*.25)
   orb(body,ink,side*.186,1.294,.588,.067,.089,.041)
   orb(body,snow,side*.177,1.32,.62,.019,.023,.018)
   bar(legs,ink,[side*.111,0,0],[side*.111,-.342,0],.037)
   orb(legs,gold,side*.111,-.343,.036,.092,.045,.165)
   const wing=group(bird,side*.29,.79,0)
   for(let j=0;j<4;j++){
    orb(wing,j%2?0xe5f6ff:0xffffff,side*(.28-.03*j),0,.138-.11*j,.43-.04*j,.085,.118)
   }
   batch(wing)
   wings.push(wing)
  }
  batch(body);batch(legs)
  const call=group(parent,g.x,g.y+2.2,g.z)
  orb(call,ink,0,0,0,.46,.46,.1)
  orb(call,gold,0,0,.06,.394,.394,.071)
  box(call,ink,0,.102,.157,.105,.27,.045)
  orb(call,ink,0,-.172,.152,.066,.068,.04)
  batch(call)
  updates.push(t=>{
   const fly=g.got
   const flap=sin(t*9.1+i*2)
   call.visible=!fly
   call.position.y=g.y+2.2+.103*sin(t*3+i)
   bird.position.set(g.x,g.y+(fly?.07*flap:.11),g.z)
   bird.rotation.y=fly?Math.atan2(hero.x-g.x,hero.z-g.z):-.6+.25*sin(t*2+i)
   legs.rotation.x=fly?1.33:0
   for(let j=0;j<2;j++)wings[j].rotation.z=sides[j]*(fly?.18+.68*flap:-1.26+.09*flap)
  })
 }
 if(id===8)for(const [i,g] of gems.entries()){
  const dest=gems[i+1]||s.gate
  const base=group(parent,g.x,g.y,g.z)
  cyl(base,ink,0,.05,0,1.76,1.86,.12,36)
  cyl(base,0x204e8b,0,.127,0,1.51,1.55,.068,36)
  for(let j=0;j<16;j++){
   const a=tau*j/16
   box(base,j%4?0x417eb5:snow,1.61*sin(a),.155,1.61*cos(a),.13,.06,j%4?.1:.29).rotation.y=a
  }
  // The fork is fixed. The amber pointer rotates separately, with the tip
  // extending past the player silhouette when standing on the rotary switch.
  for(const side of sides){
   box(base,ink,side*.52,.215,-1.97,.29,.36,.66)
   box(base,cyan,side*.52,.423,-1.97,.18,.07,.54)
  }
  box(base,ink,0,.104,-2.19,1.16,.19,.29)
  batch(base)
  const rotor=group(parent,g.x,g.y+.23,g.z)
  box(rotor,gold,0,0,0,.26,.084,2.19)
  for(const side of sides){
   box(rotor,gold,side*.357,0,-.997,.27,.084,1.11).rotation.y=side*.77
  }
  cyl(rotor,ink,0,.02,.02,.41,.48,.11)
  cyl(rotor,gold,0,.074,.02,.342,.375,.082)
  cyl(rotor,snow,0,.123,.02,.229,.253,.051)
  for(const side of sides){
   for(let j=0;j<5;j++){
    const az=side*(.79+j*.375)
    box(rotor,cyan,1.32*sin(az),-.039,1.32*cos(az),.341,.045,.067).rotation.y=az
   }
  }
  batch(rotor)
  // Keep dark support and live traces separate so power can advance
  // between platforms without rebuilding the static geometry.
  const wire=group(parent)
  const shell=group(parent)
  const endZ=dest.z+(dest===s.gate?2.28:1.76)
  // Each cable rises or drops just outside its terrace edge. Sloping a
  // wire directly between pad heights would bury it under the taller slab.
  const [x,z]=[[-1.86,-6.6],[1.86,-11.87],[4.2,-18.15]][i]
  const path=[[g.x,g.y+.21,g.z-1.69],[g.x,g.y+.21,g.z-2.45],
    [x,g.y+.21,z],[x,dest.y+.21,z],[dest.x,dest.y+.21,endZ+.7],[dest.x,dest.y+.21,endZ]]
  for(let k=1;k<path.length;k++){
   bar(shell,ink,path[k-1],path[k],.124)
   const trace=bar(wire,green,path[k-1],path[k],.073)
   if(k===3)trace.position.z+=.104
   else trace.position.y+=.104
   orb(wire,green,...path[k],.159,.159,.159)
  }
  ring(wire,green,g.x,g.y+.24,g.z,1.76,.064).rotation.x=pi/2
  batch(shell);batch(wire)
  updates.push(()=>{
   wire.visible=!!g.got
   rotor.rotation.y=-g.turn*pi/2
  })
 }
 if(id===9)for(const [i,g] of gems.entries()){
  const root=group(parent,g.x,g.y+1,g.z),planet=group(root)
  const tone=i?0x149eb8:0x9853dd,edge=i?0x6cfdee:0xff93db
  const crust=new T.SphereGeometry(1.12,46,28)
  const pos=crust.attributes.position,tint=new T.Color(),highlight=new T.Color(i?0x70faff:0xff7bd7),shade=[]
  for(let j=0;j<pos.count;j++){
   const x=pos.getX(j),y=pos.getY(j),z=pos.getZ(j)
   const field=sin(4*x-8*y+2*z)*.4+cos(6*y+5*z)*.6
   tint.set(tone).lerp(highlight,.24+.22*field)
   tint.multiplyScalar(.76+.286*y+.17*field)
   tint.toArray(shade,j*3)
  }
  crust.setAttribute('color',new T.Float32BufferAttribute(shade,3))
  mesh(planet,crust,tone)
  if(i){
   // Ice world with a scalloped polar shelf and little crystal spires.
   mesh(planet,new T.SphereGeometry(1.131,28,6,0,tau,0,.73),snow)
   for(let j=0;j<6;j++){
    const a=j*tau/6
    const spire=group(planet,.485*cos(a),.954,.485*sin(a))
    spire.rotation.z=-.39*cos(a)
    spire.rotation.x=.39*sin(a)
    cyl(spire,j%2?cyan:snow,0,.166,0,.098,.153,.41,5)
    cyl(spire,0xc6fbff,0,.469,0,.003,.098,.203,5)
    cyl(spire,0x19c7ed,.143,.109,0,.039,.111,.31,5).rotation.z=-.27
   }
   for(let j=0;j<8;j++){
    const a=j*tau/8
    mesh(planet,new T.SphereGeometry(1.135,6,4,a,.59,1+.19*sin(6*a),.31),edge)
   }
  }else{
   // A crater moon, each crater oriented along its surface normal.
   for(let j=0;j<12;j++){
    const crater=group(planet),r=.14+.119*(1+sin(j*5))*.5
    crater.rotation.set(.96*sin(j*2.3),j*2.4,0,'YXZ')
    ring(crater,edge,0,0,1.104,r,.031)
    orb(crater,0x4a258b,0,0,1.08,1.19*r,1.2*r,.041)
    orb(crater,0xff95d6,.314,.223,1.038,.037,.032,.044)
    orb(crater,0x6831a6,0,0,1.105,r,.99*r,.036)
   }
  }
  batch(planet)
  const trail=group(root)
  ring(trail,cyan,0,0,0,2.45,.046).rotation.x=pi/2
  for(let j=0;j<8;j++){
   const marker=group(trail)
   marker.rotation.y=-tau*j/8
   for(const side of sides)box(marker,gold,2.45+side*.131,0,0,.107,.096,.415).rotation.y=-side*.83
  }
  batch(trail)
  const progress=arc(root,2.45,true)
  updates.push(t=>{
   const active=s.orbit===g
   progress(active?s.orbitTime/.64:0)
   trail.visible=!g.got
   trail.rotation.y=-t*.55
   planet.rotation.set(.225,t*.36,-.36)
  })
 }
 return t=>{
  const motionTime=reduced.matches?0:t
  for(const update of updates)update(motionTime)
 }
}
