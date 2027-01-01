// Water, wind and buoyancy. Keep all collisions, moving objectives and
// timers here so the scenery never changes the outcome of a quest.
export function tidesQuest(s,{mark,emit,planar}){
 const {hero:p,gems,bubbles}=s
 if(s.level.quest==='rescue'){
  // The first net has a float to hoist, the second a bottom latch.
  // Their different depths form a loop instead of two identical pickups.
  s.lines=gems.map((g,i)=>({
   x:g.x,y:i?.68:5.35,z:g.z,dir:i?-1:1,draw:0
  }))
  s.tied=null
  s.focus=()=>s.tied||(!s.ready&&s.carry?gems[s.taken]:null)
  return ()=>{
   s.urgent=''
   if(s.oxygen<.7)s.gold=false
   if(s.ready){s.verb='';return}
   if(!s.carry&&bubbles.some(b=>planar(p,b)<1.85)){
    s.carry=true
    emit('bubble',p,'带着气泡，向缆网游')
   }
   const i=s.taken,g=gems[i],line=s.lines[i],distance=planar(p,g)
   const action=i?'下潜松锚':'上浮提网'
   s.verb=s.carry?'挂泡':'气泡'
   s.cue=s.carry?'调整深度，让气泡贴住缆网':'游进贝壳上方的气泡柱'
   if(!s.tied&&s.carry&&distance<2.08&&Math.abs(p.y-g.y)<1.18){
    s.tied=line
    emit('turn',g,'气泡已挂好，按住'+action)
   }
   if(s.tied){
    if(distance>3.05){
     s.tied=null;line.draw=0
     emit('miss',p,'绳子松了，带气泡靠近缆网')
    }else{
     s.verb=i?'松锚':'提网'
     s.urgent='松开方向，按住'+action
     line.draw=Math.max(0,Math.min(1,(p.y-g.y)/(line.y-g.y)))
     if(line.draw>=1){
      s.carry=false;s.tied=null;s.verb='';s.urgent=''
      mark(i)
     }
    }
   }
   if(s.oxygen<.24&&!s.tied)s.urgent='氧气不足，靠近气泡柱补氧'
  }
 }
 if(s.level.quest==='slalom'){
  let raceStart=null,retry=0
  const lock=s.lock={lift:0,open:false}
  const wave=s.waveRide={air:0,landed:-1,launch:-1}
  return (dt,input,prev)=>{
   if(raceStart===null&&(input.x||input.z||input.a||input.tap))raceStart=s.time-dt
   if(raceStart!==null)s.elapsed=s.time-raceStart
   if(s.elapsed>12)s.gold=false
   if(wave.air>0){
    wave.air=Math.max(0,wave.air-dt)
    const u=1-wave.air/.77
    p.y=6.5*u*(1-u)
    p.ground=!wave.air
    if(!wave.air){wave.landed=s.time;emit('air',p)}
   }
   s.urgent=''
   if(s.ready)return
   const i=s.taken,g=gems[i],dz=g.z-p.z,dx=g.x-p.x,sluice=i===1
   const braking=input.b||input.tapB
   if(sluice&&!lock.open){
    const docked=planar(p,g)<3.65&&braking&&p.speed<.38
    if(planar(p,g)<3.65)s.urgent=docked?'闸杆上升中，继续按住刹船':'按住刹船，让闸杆升起'
    lock.lift=Math.max(0,Math.min(1,lock.lift+dt*(docked?1.86:-1.1)))
    if(lock.lift===1){
     lock.open=true;s.urgent=''
     emit('turn',g,'闸杆已升起，松开刹船穿门')
    }
   }
   if(!sluice&&!wave.air&&Math.abs(dx)<2.86&&Math.abs(dz)<2.9&&
     (input.a||input.tap)&&!braking&&p.speed>.48&&(p.z-prev.z)*dz>0){
    wave.air=.77;wave.launch=s.time;p.ground=false
    emit('jump',p,'起浪，保持方向！')
   }
   s.verb=sluice?(lock.open?'穿门':'刹船'):'冲浪'
   s.cue=sluice?(lock.open?'穿过已打开的二号闸门':'靠近二号门，按住刹船开闸'):
    '对准'+(i?'三':'一')+'号门，按住划桨越浮索'
   const crossed=(prev.z>g.z&&p.z<=g.z)||(prev.z<g.z&&p.z>=g.z)
   if(!crossed)return
   const x=prev.x+(p.x-prev.x)*(g.z-prev.z)/(p.z-prev.z)
   if(Math.abs(x-g.x)>2.25){
    emit('miss',p,'漏门了，转回来从两旗之间穿过')
   }else if(sluice?lock.open:p.y>.25){
    s.verb=''
    mark(i)
   }else{
    // Keep the boat on its approach side. A missed wave can be taken from
    // either direction; there is never a need to restart the entire race.
    p.z=g.z+Math.sign(prev.z-g.z)*(sluice?.86:2.4)
    if(s.time>=retry){
     retry=s.time+1.28
     emit('miss',p,sluice?'先按住刹船，等闸杆升起':'按住划桨，冲上浪尖再越索')
    }
   }
  }
 }
 // A single bird can lift the player across the reed bed but cannot steer
 // for them. Once both are safe, rafts rise to connect the two banks.
 const pad=s.perch={x:-3,y:.8,z:-4.5}
 const nest=s.roost={...gems[1]}
 const flight=s.glide={time:0,active:false,landed:false}
 s.rafts=Array.from({length:6},(_,i)=>({x:3.35-i*.56,z:-15.6-i*.79,y:-1.82}))
 s.extraFloor=(x,z)=>s.rafts.some(r=>r.y>=.8&&Math.abs(x-r.x)<1.99&&Math.abs(z-r.z)<.57)?.8:-8
 s.focus=()=>s.taken&&!flight.landed?(flight.active?nest:pad):null
 let readyAt=0
 return (dt,input)=>{
  s.urgent=''
  // Even after losing all hearts, calling at the wind table remains possible.
  if(s.taken&&p.z>-7&&!flight.active&&flight.landed){
   flight.landed=false;flight.time=0;s.blockExit=s.ready
  }
  const near=planar(p,pad)<2.12&&Math.abs(p.y-pad.y)<2.3
  if(!s.taken){
   s.verb='呼唤'
   s.cue='向右岸跳，靠近幼鹭按呼唤'
   if(input.tapB&&planar(p,gems[0])<3.15&&Math.abs(p.y-gems[0].y)<4){
    mark(0)
   }
  }else if(!flight.landed){
   s.alt=near?'合飞':'呼唤'
   s.cue=near?'按合飞，飞到右前方的小岛':'跳上左岸的白羽风台，准备合飞'
   s.verb=near?'合飞':'风台'
   if(near)s.urgent='按合飞，落到右岸的鸟巢旁'
   if(!flight.active&&input.tapB&&near){
    Object.assign(flight,{time:0,active:true,z:p.z,y:p.y})
    emit('flap',p,'向右飞，对准第二只幼鹭')
   }
   if(flight.active){
    const dx=nest.x-p.x
    s.verb=dx>2.3?'向右':dx< -2.3?'向左':'对准'
    s.urgent=Math.abs(dx)>2.3?s.verb+'飞，对准右岸鸟巢':'对准了，松手准备降落'
    s.alt='合飞'
    flight.time=Math.min(1,flight.time+dt/1.88)
    const u=flight.time
    // The flight path controls pitch and forward motion. Ordinary
    // left/right steering and its inertia remain under player control.
    // The egret steadies the final approach over the island. A held
    // direction should not immediately walk a child off the far edge.
    if(p.x>nest.x-3.45&&u>.63)p.x+=dx*(1-Math.exp(-dt*7))
    p.z=flight.z+(nest.z-flight.z)*u
    p.y=flight.y+(nest.y-flight.y)*u+3.48*Math.sin(u*Math.PI)
    p.ground=false;p.jumps=2;p.vy=0
    p.yaw=-.46*(input.x||0)
    if(u===1){
     flight.active=false;s.urgent=''
     p.ground=true;p.jumps=0
     if(Math.abs(p.x-nest.x)<3.45){
      flight.landed=true;s.blockExit=false
      s.checkpoint={x:nest.x,y:nest.y,z:nest.z}
      s.alt='呼唤'
      emit('air',p,s.ready?'重新着陆，过桥回家':'落地了，按呼唤接上另一只幼鹭')
     }else{
      flight.time=0
      Object.assign(p,pad)
      emit('miss',p,'幼鹭把你送回风台，再试一次')
     }
    }
   }
  }else if(!s.ready){
   s.verb='呼唤'
   s.cue='靠近幼鹭，按呼唤一起升桥'
   if(input.tapB&&planar(p,nest)<3.18&&Math.abs(p.y-nest.y)<4){
    mark(1)
    readyAt=s.time;s.verb=''
   }
  }
  if(s.ready)for(const [i,r] of s.rafts.entries()){
   const u=Math.max(0,Math.min(1,(s.time-readyAt-i*.086)/.44))
   r.y=u===1?.8:-1.82+2.62*u*u*(3-2*u)
  }
  const follow=1-Math.exp(-dt*4.35)
  for(const [i,g] of gems.entries())if(g.got){
   const dx=(i?1:-1)*(flight.active?1.36:1.6)
   g.x+=(p.x+dx-g.x)*follow
   // Keep both wingmen clear of the helmet on a sharp lateral turn.
   if(!flight.active&&Math.abs(g.z-p.z)<2.8){
    g.x=i?Math.max(g.x,p.x+1.3):Math.min(g.x,p.x-1.3)
   }
   g.z+=(p.z+(flight.active?-.5:1.26)-g.z)*follow
   g.y+=(Math.max(.5,p.y)+(flight.active?1.3:.9)-g.y)*follow
  }
 }
}

export function tidesScene(parent,id,s){
 const {sin,cos,PI}=Math,turn=2*PI,sides=[-1,1]
 const blue=0x0a4c89,ink=0x123258,foam=0xfafff1,cyan=0x44f3ff
 const gold=0xffab19,red=0xec4334,wood=0xab5124
 const base=group(parent),draw=[]
 const hoop=(p,c,x,y,z,r,w)=>ring(p,c,x,y,z,r,w).rotation.x=PI/2
 // Fan shells mark the air vents at ground level. The raised halves
 // radiate from one hinge with fluted ribs on the back and pearl edges.
 if(id===2){
  for(const [i,b] of s.bubbles.entries()){
   const shell=group(base,b.x,-1.33,b.z)
   cyl(shell,0x137496,0,.11,0,1.28,1.55,.31,16)
   for(const lid of [true,false]){
    const half=group(shell,0,.33,-.84)
    half.rotation.x=lid?-1.33:.015
    for(let j=-5;j<=5;j++){
     const fold=group(half)
     fold.rotation.y=j*.223
     const h=1.1-.013*j*j
     const c=lid?(j%2?0xfb8080:0xffbc71):(j%2?0xfe9cac:0xfdd8ad)
     orb(fold,c,0,.04,h,.224,.15,h)
     orb(fold,foam,0,.035,2*h-.095,.168,.142,.14)
    }
   }
   orb(shell,0xacffff,0,.92,.05,.58,.58,.58)
   orb(shell,foam,-.23,1.22,.463,.155,.094,.14)
   hoop(shell,cyan,0,.43,0,1.415,.064)
   const pearls=group(parent,b.x,0,b.z)
   for(let n=0;n<7;n++){
    const a=turn*n/7
    orb(pearls,0xcdffff,1.08*sin(a),.2*cos(a*2),1.08*cos(a),.093,.098,.093)
   }
   batch(pearls)
   // White crescent highlights survive the blue underwater fog. They
   // reinforce the small original air particles on narrow phone screens.
   const beads=group(parent,b.x,0,b.z)
   for(let j=0;j<7;j++){
    const r=.113+.093*(1+cos(j*4+i)),x=.44*sin(j*2.3),y=.6+j*.648
    const bead=group(beads,x,y,.38*cos(j*2.3))
    bead.rotation.x=-.54
    ring(bead,0xa6f6ff,0,0,0,r,.022)
    orb(bead,foam,-r*.47,r*.53,.034,.32*r,.136*r,.084*r).rotation.z=.591
   }
   batch(beads).castShadow=false
   draw.push(t=>{
    beads.visible=!s.carry||s.oxygen<.52
    beads.position.y=.18*sin(t*2+i)
    pearls.visible=!s.carry&&!s.ready
    pearls.position.y=.53+.22*sin(2*t+i)
    pearls.rotation.y=t*.6
   })
  }
  // Branching coral fans and tube sponges grow on ledges. Set the tall
  // branches outside the swimming lane and vary them by bank.
  for(const side of sides)for(let j=0;j<6;j++){
   const fan=group(base,side*(6.65+.68*sin(5*j)), -1.42,3.2-j*5.1+side)
   fan.rotation.y=.7*side
   const scale=.69+.23*cos(j*2.7)
   fan.scale.setScalar(scale)
   for(let k=-2;k<=2;k++){
    const c=k%2?0xfc774b:0xf26276
    const branch=group(fan)
    branch.rotation.z=k*.32
    bar(branch,c,[0,0,0],[0,1.43,0],.103)
    for(const v of sides){
     const a=v*.31,b=1.23+v*.26
     bar(branch,c,[0,.78+v*.26,0],[a,b,.13],.077)
     bar(branch,c,[a,b,.13],[a,b+.39,.11],.072)
     orb(branch,0xffc067,a,b+.39,.11,.105,.109,.105)
    }
   }
   for(let m=0;m<4;m++){
    const x=.46*m-.79,h=.58+.43*cos(m*1.8+j)
    cyl(fan,0xd278cf,x,h*.5,.79,.226,.102,h,9)
    hoop(fan,0xffcdee,x,h,.79,.18,.052)
    cyl(fan,0x802f7f,x,h+.004,.79,.17,.17,.026,9)
   }
  }
  for(const [i,line] of s.lines.entries()){
   const g=s.gems[i],side=i?-1:1
   const winch=group(parent,g.x+side*1.97,g.y+.74,g.z+.24)
   const pulley=group(winch)
   ring(pulley,ink,0,0,0,.458,.137)
   ring(pulley,gold,0,0,.118,.413,.072)
   for(let j=0;j<6;j++){
    const arm=group(pulley)
    arm.rotation.z=turn*j/6
    box(arm,wood,.19,0,.046,.41,.085,.103)
    orb(arm,foam,.405,0,.2,.061,.061,.061)
   }
   orb(pulley,gold,0,0,.116,.164,.164,.122)
   batch(pulley)
   const lines=group(winch)
   bar(lines,0xffc268,[0,-.37,-.09],[0,-g.y-1.95,-.09],.066)
   bar(lines,0xffc268,[0,.06,0],[-side*.66,.98,-.22],.073)
   cyl(lines,ink,0,-g.y-2.04,-.09,.42,.62,.34,8)
   cyl(lines,gold,0,-g.y-1.85,-.09,.38,.38,.082,8)
   batch(lines)
   const arrow=group(winch,0,line.dir*.96,.32)
   for(const k of sides){
    bar(arrow,foam,[.412*k,-line.dir*.21,0],[0,line.dir*.18,0],.124)
    bar(arrow,gold,[.412*k,-line.dir*.48,.02],[0,-line.dir*.11,.02],.112)
   }
   batch(arrow)
   const rope=cyl(winch,0xffdd81,0,0,0,.044,.044,1,7)
   const v=new T.Vector3()
   draw.push(t=>{
    winch.visible=!g.got
    arrow.visible=i===s.taken&&s.carry
    arrow.position.y=line.dir*(.98+.17*sin(t*4)+2.2*line.draw)
    pulley.rotation.z=line.draw*turn*side
    rope.visible=s.tied===line
    if(rope.visible){
     v.set(s.hero.x-winch.position.x,s.hero.y+.87-winch.position.y,s.hero.z-winch.position.z)
     rope.position.copy(v).multiplyScalar(.5)
     rope.scale.y=v.length()
     rope.quaternion.setFromUnitVectors(upVector,v.normalize())
    }
   })
  }
 }
 if(id===4){
  // Slalom boom hinged on two red buoys. A braked boat pulls the two
  // counterweights, opening a wide channel directly in front of the player.
  const g=s.gems[1]
  for(const k of sides){
   const drum=group(base,g.x+2.25*k,.59,g.z)
   cyl(drum,ink,0,.03,0,.365,.415,.71)
   cyl(drum,0xffb022,0,.27,0,.379,.381,.17)
   const arm=group(parent,g.x+2.25*k,.83,g.z)
   for(let j=0;j<6;j++){
    box(arm,j%2?foam:red,-k*(.183+.36*j),0,0,.36,.242,.204)
   }
   box(arm,ink,k*.27,0,0,.75,.412,.364)
   cyl(arm,gold,0,0,.19,.176,.176,.12).rotation.x=PI/2
   batch(arm)
   draw.push(()=>{arm.rotation.z=-k*1.465*s.lock.lift})
  }
  const mooring=group(parent,g.x,.084,g.z)
  hoop(mooring,cyan,0,0,0,3.36,.075)
  for(let j=0;j<16;j++){
   const mark=group(mooring)
   mark.rotation.y=j*turn/16
   box(mark,foam,0,0,3.09,.297,.048,.137)
  }
  batch(mooring)
  draw.push(t=>{
   mooring.visible=s.taken===1&&!s.lock.open
   mooring.rotation.y=.16*t
  })
  // Sculpt each breaker from a rolling profile with a small overhang,
  // a dark underside and a soft crest. The yellow lip marks take-off.
  for(const i of [0,2]){
   const gate=s.gems[i],lane=group(parent,gate.x,0,gate.z)
   const breaker=group(lane,0,0,2.42),foamLine=group(breaker)
   const lip=[[-.94,-.12,0x157f9d],[-.46,.33,0x087da2],[-.39,.64,0x05a5b4],
    [-.54,.77,0x8efff9],[-.33,.84,foam],[-.09,.76,0xb7ffff],[.45,.43,0x20e5f1],
    [.91,.204,0x0ac1da],[1.85,-.14,0x067aae]]
   const pos=[],colors=[],indices=[],tint=new T.Color()
   for(let j=0;j<=26;j++){
    const u=(j-13)/13,x=u*2.87
    for(const [m,[z,h,c]] of lip.entries()){
     pos.push(x,h*(1-.77*u**6)+.06*sin(x*7+m*.2),z+u*u*.24)
     tint.set(c).toArray(colors,colors.length)
     if(j&&m){
      const b=pos.length/3-1,a=b-lip.length
      indices.push(a-1,a,b,b,b-1,a-1)
     }
    }
    const wash=.05+.046*cos(j*2)
    orb(foamLine,0xd9faff,x,.041,1.461+.094*sin(2*j),.163,wash,wash)
    const r=.084+.058*cos(j*4)
    orb(foamLine,foam,x,.796*(1-.77*u**6)+.041*sin(3*j),-.23+u*u*.22,r*1.77,r,r)
   }
   const water=new T.BufferGeometry()
   water.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   water.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   water.setIndex(indices);water.computeVertexNormals()
   mesh(foamLine,water,paint)
   for(const k of sides)for(let j=0;j<2;j++){
    const z=.15+j*.51,h=.748-j*.326
    bar(foamLine,gold,[0,h,z-.24],[k*.69,h-.247,z+.114],.107)
   }
   batch(foamLine)
   const chain=group(lane)
   for(let j=-5;j<=5;j++){
    const buoy=cyl(chain,j%2?red:foam,.39*j,.25,0,.153,.153,.39,8)
    buoy.rotation.z=PI/2
   }
   batch(chain)
   draw.push(t=>{
    lane.visible=!gate.got
    // Reflect the wave on a missed gate, so a reverse approach still reads.
    breaker.position.z=s.hero.z>=gate.z?2.42:-2.42
    breaker.rotation.y=s.hero.z>=gate.z?0:PI
    breaker.scale.y=.92+.08*sin(t*4)
    chain.position.y=.055*sin(t*3)
   })
  }
  const spray=group(parent)
  for(let j=0;j<26;j++){
   const a=j*2.4,r=.075+.037*sin(a)
   orb(spray,j%3?foam:cyan,1.33*cos(a),.27+.19*sin(a*3),1.7*sin(a),r,1.42*r,r)
  }
  batch(spray)
  draw.push(()=>{
   const age=s.time-Math.max(s.waveRide.landed,s.waveRide.launch)
   spray.visible=age<.39&&!reduced.matches
   if(spray.visible){
    spray.position.set(s.hero.x,.075,s.hero.z)
    spray.scale.set(.84+age*1.85,.23+sin(age*8)*2.3,.84+age*1.89)
   }
  })
 }
 if(id===7){
  const {perch:p,roost:n}=s
  // A reed-and-wicker launch dock with two broad feather emblems.
  const deck=group(base,p.x,p.y,p.z)
  cyl(deck,wood,0,.12,0,1.997,1.804,.29,20)
  cyl(deck,blue,0,.253,0,1.846,1.94,.092,20)
  hoop(deck,gold,0,.309,0,1.79,.073)
  for(const k of sides){
   for(let j=0;j<5;j++){
    const r=orb(deck,j%2?foam:0xbceaff,k*(.29+j*.234),.318,.48-.19*j,.153,.052,.43+.058*j)
    r.rotation.y=-k*.62
   }
   bar(deck,foam,[0,.359,.22],[k*1.421,.359,-.34],.049)
  }
  for(let j=0;j<9;j++){
   const a=turn*j/9
   cyl(deck,0xffc981,1.897*cos(a),.24,1.897*sin(a),.11,.123,.37,7)
  }
  // A real windsock indicates the rightward crossing. A brass pivot
  // at the far edge of the launch dock keeps the flight lane unobstructed.
  const pole=group(base,p.x-2.54,p.y,p.z-.86)
  cyl(pole,wood,0,1.46,0,.064,.111,3.14,9)
  for(let j=0;j<6;j++)cyl(pole,j%2?gold:ink,0,.13+.386*j,0,.117,.118,.127,9)
  orb(pole,gold,0,3.128,0,.147,.162,.147)
  const vane=group(parent,p.x-2.54,p.y+2.91,p.z-.86)
  for(const k of sides)bar(vane,ink,[0,0,0],[.655,k*.372,0],.033)
  ring(vane,gold,.655,0,0,.39,.042).rotation.y=PI/2
  for(let j=0;j<5;j++){
   const a=.4-.048*j
   const cloth=cyl(vane,j%2?foam:0xfe5c2f,.82+.316*j,-.013*j*j,0,a-.048,a,.335,14)
   cloth.rotation.z=-PI/2-.08*j
  }
  batch(vane)
  draw.push(t=>{vane.rotation.set(0,.147+.211*sin(3*t),.068*cos(t*5))})
  const signal=group(parent,p.x,p.y,p.z)
  for(const k of sides){
   const wing=group(signal,.21*k,0,0)
   for(let j=0;j<5;j++){
    const feather=orb(wing,j%2?0xffe1a3:foam,k*j*.234,.17*j,0,.159,.421,.077)
    feather.rotation.z=-k*(.41+.115*j)
   }
  }
  batch(signal)
  draw.push(t=>{
   signal.visible=!s.glide.active&&!s.glide.landed
   signal.position.y=p.y+1.68+.169*cos(t*3)
  })
  // The arc is angled from the takeoff pad to the far island. Feather
  // pairs fade behind the pilot rather than passing through the camera.
  for(let j=1;j<=6;j++){
   const u=j/7,mark=group(parent,p.x+(n.x-p.x)*u,.8+3.48*sin(PI*u),p.z+(n.z-p.z)*u)
   mark.rotation.y=-.655
   for(const k of sides){
    bar(mark,j%2?cyan:foam,[0,0,-.25],[k*.47,0,.24],.114)
   }
   batch(mark)
   draw.push(t=>{
    mark.visible=!s.glide.landed&&s.glide.time<u
    mark.scale.setScalar(s.taken?.89+.18*sin(3*t-j):.64)
   })
  }
  for(const side of sides)for(let i=0;i<6;i++){
   const x=side*(2.8+i*.93),z=-7.84+1.25*sin(i*4+side)
   const reeds=group(base,x,-1.49,z)
   for(let j=0;j<7;j++){
    const a=j*2.4,h=.93+.52*cos(a+i)
    const stem=group(reeds,.57*sin(a),0,.69*cos(a))
    stem.rotation.set(.26*sin(a),a,.23*cos(a))
    cyl(stem,0x679735,0,h*.5,0,.042,.046,h,6)
    orb(stem,j%2?0x9b5623:0xbd6c29,0,h,0,.086,.299,.086)
    orb(stem,0x87cc4b,-.15,h*.38,0,.104,.45,.061).rotation.z=.41
    orb(stem,0xb4cf43,.17,h*.36,0,.086,.46,.066).rotation.z=-.49
   }
  }
  for(const r of s.rafts){
   const deck=group(parent,r.x,r.y,r.z)
   for(const k of sides){
    cyl(deck,0xf67623,k*1.43,-.32,0,.271,.271,.884,12).rotation.x=PI/2
    cyl(deck,foam,k*1.43,-.32,.081,.282,.282,.139,12).rotation.x=PI/2
    cyl(deck,wood,k*1.744,.19,0,.084,.096,.61,8)
    cyl(deck,gold,k*1.744,.496,0,.133,.133,.109,8)
   }
   for(let j=-1;j<=1;j++)box(deck,j%2?0xe19645:0xffc36a,0,-.076,j*.264,3.67,.152,.242)
   for(const k of sides){
    box(deck,wood,k*1.54,.008,0,.064,.049,.759)
    bar(deck,foam,[0,.029,-.194],[.421*k,.029,.134],.054)
   }
   batch(deck)
   draw.push(()=>{
    deck.position.y=r.y
    deck.visible=r.y>-1.52
   })
  }
 }
 batch(base)
 return t=>{for(const update of draw)update(reduced.matches?0:t)}
}
