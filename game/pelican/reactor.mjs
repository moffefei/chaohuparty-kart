// The HUD and scene both read the same fixed-step mechanism state.
export function reactorQuest(s,{mark,emit,hurt,planar}){
 const {hero:p,gems,threats}=s
 const near=(g,r,h)=>planar(p,g)<r&&Math.abs(p.y-g.y)<h
 if(s.level.quest==='hoist'){
  s.baskets=[{x:-4,y:3.8,z:-8},{x:4.6,y:2.1,z:-19}]
  s.cargo=null
  s.focus=()=>s.cargo?.approach
  return dt=>{
   const c=s.cargo
   if(c){
    // Damped cable with a hard extension limit. Test the dangling box,
    // not the rotor centre, so changing direction swings it past the bin.
    const b=c.basket
    for(const axis of ['x','z']){
     const key='v'+axis
     c[key]+=dt*(48*(p[axis]-c[axis])-7.8*c[key])
     c[axis]+=dt*c[key]
    }
    const lag=planar(p,c)
    if(lag>1.35){
     c.x=p.x+(c.x-p.x)*1.35/lag
     c.z=p.z+(c.z-p.z)*1.35/lag
    }
    c.y=p.y+.24-Math.sqrt(1.75**2-Math.min(1.35,lag)**2)
    const aligned=planar(c,b)<1.47&&planar(p,b)<1.75
    // Crossing the rim from above is required. A failed approach simply
    // resets the catch, without losing the parcel or its source.
    if(planar(p,b)>2.35)c.above=false
    if(aligned&&p.y>=b.y+.7)c.above=true
    c.approach.y=b.y+(c.above?0:1.4)
    s.verb='投递'
    s.cue='带礼物飞向同色花篮'
    s.urgent=aligned?(c.above?'松开方向，降低让礼物入筐':'先升高到篮口上方'):''
    if(aligned&&c.above&&c.y<b.y-1.16&&p.speed<.38){
     // The receiver catches the box before the rotor can sink into it.
     p.y=Math.max(p.y,b.y);p.vy=Math.max(p.vy,0)
     b.at=s.time
     s.cargo=null
     s.cue=s.urgent=''
     s.verb=undefined
     mark(c.i)
     s.checkpoint={x:b.x,y:b.y,z:b.z}
    }
    return
   }
   for(const [i,g] of gems.entries()){
    if(g.got)continue
    if(near(g,1.94,1.25)&&p.speed<.27&&Math.abs(p.vy)<1.7){
     g.charge=Math.min(1,g.charge+dt/1.35)
     if(g.charge===1){
      const basket=s.baskets[i]
      s.cargo={i,basket,approach:{...basket,y:basket.y+1.4},x:p.x,y:p.y-1.51,z:p.z,vx:0,vz:0}
      g.lifted=true
      emit('air',p,'吊稳了！送到'+(i?'紫':'红')+'色花篮')
     }
    }else if(g.charge){
     if(g.charge>.12){
      s.gold=false
      emit('miss',p,'吊绳松了，回到环中悬停')
     }
     g.charge=0
    }
   }
  }
 }
 if(s.level.quest==='echo'){
  const boss=threats[2]
  let nextWave=0,missed=false
  s.shield=2
  s.closed=true
  s.canHit=(m,i)=>i!==2||!s.shield||s.shield===1&&m.hp>3
  return dt=>{
   s.closed=boss.hp>0&&!s.canHit(boss,2)
   s.cue=s.urgent=''
   s.verb=undefined
   if(!boss.hp){s.wave=null;return}
   if(!s.closed){
    s.wave=null
    if(planar(p,boss)<9){
     s.cue='护盾裂开了！靠近按住声波'
     s.verb='声波'
    }
    return
   }
   if(!s.wave&&s.time>=nextWave&&planar(p,boss)<9){
    s.wave={x:boss.x,z:boss.z,warning:.92,r:0}
    emit('rumble',boss,'红环来了，跳起来破盾！')
   }
   const w=s.wave
   if(!w)return
   s.urgent=w.warning>.25?'首领蓄力，准备起跳':'跳过红环，击碎护盾'
   s.verb='跳跃'
   if(w.warning>0){w.warning=Math.max(0,w.warning-dt);return}
   w.r+=dt*(s.shield===1?8.1:6.8)
   if(!w.passed&&planar(p,w)<=w.r+.28){
    w.passed=true
    if(p.y<.64||p.ground||!p.jumps){
     missed=true;s.gold=false
     hurt(false)
    }else{
     s.shield--;s.closed=false;s.cracked=s.time
     s.gold=!missed
     emit('air',p,'护盾过载！靠近按住声波')
    }
   }
   if(w.passed){s.urgent='';s.verb=undefined}
   if(w.r>10){s.wave=null;nextWave=s.time+.42}
  }
 }
 if(s.level.quest==='circuit'){
  s.coils=[{x:-2.6,y:3.4,z:-6.1},{x:2.45,y:3.25,z:-11.75}]
  s.focus=()=>s.coil||gems[s.taken]
  return (dt,input)=>{
   if(s.coil){
    s.cue='跳进亮起的磁环，给下一台充电'
    s.verb='穿环'
    if(!p.ground&&near(s.coil,1.68,1.46)){
     s.coil.at=s.time
     s.coil=null
     p.vy=Math.max(p.vy,4.4)
     p.jumps=1
     s.cue=''
     s.verb=undefined
     emit('air',p,'接力成功！落到下一座转盘')
    }
    return
   }
   const i=s.taken,g=gems[i]
   if(!g||!input.tapB||!p.ground||!near(g,1.88,.36))return
   g.turn=(g.turn+1)%4
   if(g.turn===0){
    mark(i)
    if(s.coils[i]){
     s.coil=s.coils[i]
     s.coil.started=s.time
     // The last quarter turn kicks the magnetic launcher. Missed coils
     // stay live for another jump from either side.
     p.ground=false;p.jumps=1;p.vy=11.7;p.action=1
    }
   }else emit('turn',g,'再转 '+(4-g.turn)+' 次，箭头对准前方')
  }
 }
 // The ship leaves each orbit along a tangent. Switching flight plane at
 // the solar sail is required before the next gravity well can capture it.
 let angle=0,departure=0
 s.sails=[{x:.35,y:1.35,z:-9.7},{x:-2.2,y:5.05,z:-20.25}]
 s.focus=()=>s.sail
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
   s.sail=s.sails[s.taken]
   s.blockExit=true
   mark(s.taken)
   s.orbit=null
   const dest=s.sail,d=planar(p,dest)
   p.action=1
   return {x:17*(dest.x-p.x)/d,z:17*(dest.z-p.z)/d}
  }
 }
 return ()=>{
  if(s.sail){
   s.verb='变轨'
   s.cue=s.taken===1?'降低飞船，钻进低处的星帆':'升高飞船，钻进高处的星帆'
   if(near(s.sail,1.84,1.3)){
    s.sail.at=s.time
    s.sail=null
    s.blockExit=false
    s.cue=s.verb=''
    emit('air',p,s.ready?'星门已开启，回家！':'变轨成功，接近冰星')
   }
   return
  }
  const g=gems[s.taken]
  if(g&&!s.orbit&&near(g,2.7,1.55)){
   s.orbit=g
   s.orbitTime=0
   angle=Math.atan2(p.z-g.z,p.x-g.x)
   const dest=s.sails[s.taken]
   departure=Math.atan2(dest.z-g.z,dest.x-g.x)-Math.acos(2.45/planar(g,dest))
   while(departure<angle)departure+=Math.PI*2
   emit('gravity',p,'已入轨，等引力蓄满')
  }
 }
}
export function reactorScene(parent,id,s){
 const {hero:p}=s
 const {PI:pi,cos,sin}=Math,tau=2*pi,sides=[-1,1]
 const navy=0x102856,cyan=0x32ebff,amber=0xffb823,cream=0xfff5da,jade=0x43ffab
 const updates=[]
 const flat=(g,c,x,y,z,r,w)=>ring(g,c,x,y,z,r,w).rotateX(pi/2)
 const phase=(at,duration)=>at===undefined?0:reduced.matches?1:Math.min(1,(s.time-at)/duration)
 // The two parade floats have petal carousels and a stationary receiver.
 if(id===5){
  for(const [i,b] of s.baskets.entries()){
   const root=group(parent,b.x,b.y-1.51,b.z)
   const tone=i?0x8c34cf:0xe82341,edge=i?0xe89aff:0xff91ae
   const stem=group(root),height=b.y+1.34
   cyl(stem,navy,0,-height+.28,0,1.35,1.65,.56,20)
   cyl(stem,tone,0,-height+.49,0,1.45,1.54,.36,20)
   cyl(stem,cream,0,-height/2,0,.48,.68,height,16)
   for(let j=0;j<8;j++)flat(stem,j%2?tone:amber,0,-.8-j*(height-1.4)/7,0,.48+j*.03,.075)
   cyl(stem,tone,0,-.52,0,1.64,1.08,.93,24)
   cyl(stem,cream,0,-.06,0,1.53,1.52,.1,24)
   cyl(stem,navy,0,-.007,0,1.23,1.23,.085,24)
   flat(stem,amber,0,.04,0,.77,.06)
   flat(stem,amber,0,-.86,0,1.2,.077)
   flat(stem,tone,0,.046,0,1.59,.147)
   for(let j=0;j<24;j++){
    const a=tau*j/24
    orb(stem,j%2?cream:amber,1.63*cos(a),.13,1.63*sin(a),.079,.079,.079)
   }
   batch(stem)
   const petals=group(root)
   for(let j=0;j<12;j++){
    const blade=group(petals)
    blade.rotation.y=j*tau/12
    orb(blade,j%2?tone:edge,0,-.49,1.7,.52,.16,.84).rotation.x=-.32
    orb(blade,amber,0,-.26,2.24,.1,.08,.15)
   }
   batch(petals)
   const arrow=group(root)
   for(const k of sides){
    const a=group(arrow,k*1.68,1,0)
    for(const h of [0,.45]){
     for(const dir of sides)box(a,amber,.192*dir,h,0,.53,.18,.18).rotation.z=.65*dir
    }
   }
   batch(arrow)
   const gift=group(parent)
   slab(gift,tone,0,.32,0,.92,.69,.92,.096)
   slab(gift,edge,0,.38,0,1,.22,1,.099)
   for(const side of sides){
    const band=group(gift)
    band.rotation.y=side<0?pi/2:0
    box(band,amber,0,.02,0,.18,.87,1.12)
    const loop=ring(gift,amber,side*.206,.55,0,.19,.065)
    loop.scale.set(1.22,.67,1)
    loop.rotation.z=side*.57
   }
   orb(gift,cream,0,.49,0,.097,.097,.097)
   batch(gift)
   const cord=cyl(parent,navy,0,0,0,.044,.044,1,8),rope=new T.Vector3()
   const lit=flat(root,new T.MeshBasicMaterial({color:cyan}),0,.16,0,1.44,.083)
   updates.push(t=>{
    const c=s.cargo,carried=c?.i===i
    const open=phase(b.at,.45),drop=b.at!==undefined
    petals.rotation.y=t*.44
    petals.scale.setScalar(1+.21*open)
    arrow.visible=carried
    const up=carried&&!c.above&&planar(p,b)<1.7
    arrow.position.y=sin(t*4)*.12+(up?2.45:0)
    arrow.rotation.z=up?pi:0
    lit.visible=drop||carried
    lit.material.color.set(drop?jade:cyan)
    gift.visible=drop||carried
    cord.visible=carried
    if(carried){
     gift.position.set(c.x,c.y,c.z)
     rope.set(p.x-c.x,p.y+.24-c.y,p.z-c.z)
     cord.position.copy(gift.position).addScaledVector(rope,.5)
     cord.scale.y=rope.length()
     cord.quaternion.setFromUnitVectors(upVector,rope.normalize())
     gift.quaternion.copy(cord.quaternion)
    }else if(drop){
     gift.quaternion.identity()
     gift.position.set(b.x,b.y-1.11+sin(pi*open)*.83,b.z)
    }
   })
  }
 }
 // The two banks of speakers react to the shield’s charging pulse.
 if(id===6){
  const boss=s.threats[2]
  const arena=group(parent)
  for(const side of sides){
   for(let j=0;j<7;j++){
    const z=4-j*4.1,x=side*6.26
    box(arena,navy,x,.04,z,.64,.06,3.86)
    box(arena,0x1587ca,x,.076,z,.23,.036,3.64)
    for(const k of sides)box(arena,cream,x+.131*k,.1,z,.39,.048,.12).rotation.y=-k*.71
   }
  }
  batch(arena)
  for(const [i,m] of s.threats.entries()){
   const set=group(parent)
   const iron=group(set),cones=group(set),signal=group(set)
   for(const side of sides){
    const boxX=i===2?2.2:1.38
    const unit=group(iron,side*boxX,1,0)
    slab(unit,navy,0,.87,0,1,1.72,.71,.15)
    box(unit,0x2a4e7c,0,.016,.401,.92,1.46,.055)
    ring(unit,amber,0,-.23,.441,.393,.054)
    ring(unit,cream,0,.449,.441,.188,.046)
    orb(unit,0x16ccf2,0,.449,.445,.15,.15,.07)
    const cone=group(cones,side*boxX,.77,.445)
    cyl(cone,navy,0,0,0,.2,.36,.16,18).rotation.x=pi/2
    orb(cone,0x70f6ff,0,0,.075,.172,.172,.103)
    for(let k=-2;k<=2;k++){
     box(unit,0x84aed2,k*.163,-.715,.449,.089,.049,.032)
     box(signal,k%2?amber:0xff395a,side*boxX+k*.18,1.87,0,.124,.37-.079*Math.abs(k),.18)
    }
   }
   batch(iron);batch(cones);batch(signal)
   if(i<2)set.scale.setScalar(.64)
   updates.push(t=>{
    set.visible=m.hp>0
    if(!set.visible)return
    set.position.set(m.x,m.y+.15,m.z)
    const beat=i===2&&s.wave?1+2*(1-s.wave.warning):.66+.34*cos(t*5)
    signal.position.y=1.87*(1-beat)
    signal.scale.y=beat
    cones.position.z=.06*sin(t*7)+(i===2&&s.wave?.warning ? .097 : 0)
    iron.rotation.z=m.hit*.3
   })
  }
  const guard=group(parent),rim=group(guard),shell=group(guard)
  const glow=new T.MeshBasicMaterial({color:0x5fecff,transparent:true,opacity:.17,depthWrite:false})
  const dome=mesh(guard,new T.IcosahedronGeometry(1.99,1),glow)
  dome.scale.y=.83
  for(let j=0;j<14;j++){
   const a=tau*j/14
   const cell=group(shell)
   cell.rotation.y=a
   for(const side of sides){
    box(cell,side>0?cyan:0xeffeff,.2*side,.69,1.89,.484,.102,.139).rotation.z=-.46*side
   }
   box(cell,0x1fc9f3,0,-.42,1.98,.71,.164,.144)
  }
  batch(shell)
  flat(rim,navy,0,-1.08,0,1.83,.136)
  flat(rim,amber,0,-.955,0,1.83,.081)
  batch(rim)
  updates.push(t=>{
   const crack=phase(s.cracked,.38)
   guard.position.set(boss.x,boss.y+1.36,boss.z)
   guard.visible=boss.hp>0&&(s.closed||!!s.cracked&&crack<1)
   const flash=!!s.wave&&s.wave.warning>0
   glow.color.set(flash?0xff364c:cyan)
   shell.rotation.y=t*.91
   shell.scale.setScalar(s.closed?1:1+crack*.63)
   rim.visible=s.closed
   dome.visible=s.closed
  })
 }
// Split copper windings rise on the live pad, then a bright slug follows
 // the conductor to the next rotor without introducing another control.
 if(id===8){
  for(const [i,c] of s.coils.entries()){
   const base=group(parent,c.x,c.y+1,c.z)
   base.rotation.y=-.53
   const fixed=group(base)
   for(const k of sides){
    const post=group(fixed,k*2.32,0,0)
    cyl(post,navy,0,-2.16,0,.21,.29,3.9,12)
    for(let j=0;j<5;j++){
     cyl(post,j%2?0x5271a2:0x2a3c66,0,-.62-.34*j,0,.34,.36,.29,12)
    }
    box(post,0xff9048,0,-1.29,.346,.099,1.55,.074)
    slab(post,navy,0,.43,0,.96,.86,1.06,.125)
    ring(post,cream,0,0,.595,.288,.061)
    cyl(post,0x149fbb,0,0,.625,.196,.196,.07,14).rotation.x=pi/2
   }
   ring(fixed,navy,0,0,0,2.06,.23)
   ring(fixed,0xbb6b3a,0,0,.09,2.19,.082)
   ring(fixed,0xd2905e,0,0,.165,1.91,.058)
   const rotor=group(base)
   for(let j=0;j<12;j++){
    const pole=group(rotor)
    pole.rotation.z=j*tau/12
    for(let n=-1;n<=1;n++){
     const winding=group(pole)
     winding.rotation.z=n*.119
     box(winding,0xe37c26,2.07,0,0,.57,.174,.58)
     box(winding,n===0?0xf3d297:0xfcb353,2.07,0,.313,.49,.129,.074)
    }
    for(const k of sides)box(pole,0x1a3d71,2.07,k*.439,0,.59,.086,.66)
   }
   batch(rotor);batch(fixed)
   const light=new T.MeshBasicMaterial({color:0x5482a1})
   const winding=ring(base,light,0,0,.178,1.736,.09)
   const current=group(base)
   for(const k of sides){
    for(let j=0;j<3;j++){
     const n=group(current)
     n.rotation.z=j*.3*k
     box(n,cream,0,1.55,.28,.3,.13,.1)
     box(n,cream,0,-1.55,.28,.3,.13,.1)
    }
   }
   batch(current)
   const charge=group(parent)
   orb(charge,cream,0,0,0,.39,.39,.39)
   for(let k=0;k<3;k++)ring(charge,amber,0,0,0,.54,.052).rotation.y=k*pi/3
   batch(charge)
   const next=s.gems[i+1]
   updates.push(t=>{
    const active=s.coil===c,done=c.at!==undefined
    const f=phase(c.at,.64)
    const fired=s.gems[i].got
    base.visible=!done||f<1
    current.visible=active
    winding.scale.setScalar(active?1+.026*sin(6*t):1)
    light.color.set(active?cyan:done?jade:0x507d99)
    const powered=c.started&&!reduced.matches?(c.at??s.time)-c.started:0
    rotor.rotation.z=t*.084+powered*1.2
    base.scale.setScalar(done?1-f*.97:fired?1:.77)
    charge.visible=done&&f<1
    charge.position.set(c.x+(next.x-c.x)*f,c.y+1+(next.y-c.y-.6)*f+1.2*sin(pi*f),c.z+(next.z-c.z)*f)
    charge.rotation.set(2*t,t*4,0)
   })
  }
 }
 // Folded reflective panels unfurl into two six-metre sails. Matte blue
 // photovoltaic stripes keep their silhouette readable against both planets.
 if(id===9){
  for(const [i,a] of s.sails.entries()){
   const frame=group(parent,a.x,a.y+1,a.z),axle=group(frame)
   const bronze=0xd57a26
   ring(axle,navy,0,0,0,2.06,.176)
   for(const k of sides){
    ring(axle,amber,0,0,.132*k,2.07,.082)
    cyl(axle,bronze,2.14*k,0,0,.35,.35,.74,12).rotation.x=pi/2
    orb(axle,cream,2.14*k,0,.31,.26,.26,.12)
    for(let j=0;j<5;j++){
     const led=group(axle)
     led.rotation.z=(j-2)*.31
     box(led,cream,0,2.066*k,.201,.32,.083,.069)
    }
   }
   batch(axle)
   const opening=ring(frame,new T.MeshBasicMaterial({color:cyan}),0,0,.049,1.84,.076)
   const indicator=group(frame)
   for(const side of sides)for(let j=0;j<2;j++){
    const arrow=group(indicator,side*2.14,0,.61)
    for(const k of sides)box(arrow,cream,k*.175,(j-.5)*.37,0,.44,.108,.07).rotation.z=k*.56
   }
   batch(indicator)
   const wings=[]
   for(const side of sides){
    const hinge=group(frame,2.14*side,0,0)
    const root=group(hinge)
    root.scale.x=side
    bar(root,cream,[0,0,0],[4.28,0,0],.063)
    for(const k of sides){
     // A double triangle on each side, creased along its longest spar.
     const points=[0,0,0,2.11,2.84*k,0,2.04,0,.34,4.18,0,0,2.04,0,.34,2.11,2.84*k,0]
     const tri=new T.BufferGeometry()
     tri.setAttribute('position',new T.Float32BufferAttribute(points,3))
     if(k>0)tri.setIndex([0,2,1,3,5,4])
     tri.computeVertexNormals()
     mesh(root,tri,i?0x248bbf:0xe0912e)
     for(const [begin,end,r] of [
      [[0,0,0],[2.11,2.84*k,0],.046],
      [[2.11,2.84*k,0],[4.18,0,0],.046],
      [[2.11,2.84*k,0],[2.04,0,.34],.033]
     ])bar(root,amber,begin,end,r)
     for(let n=1;n<=6;n++){
      const f=n/7,y=2.84*k*f
      bar(root,0x23538f,[2.11*f,y,.05],[2.04+.07*f,y,.34*(1-f)+.05],.061)
      bar(root,cream,[2.04+.07*f,y,.34*(1-f)+.05],[4.18-2.07*f,y,.05],.024)
     }
     orb(root,cream,2.11,2.84*k,0,.14,.14,.14)
    }
    batch(root)
    wings.push(hinge)
   }
   updates.push(t=>{
    const f=phase(a.at,.53),active=s.sail===a
    // A charged sail peels away above the ship instead of filling the
    // camera when turning back for the hidden seal beside the first sail.
    const rise=phase(a.at,1.34)
    frame.visible=rise<1&&(i===0||s.taken>=1)
    frame.position.y=a.y+1+rise*rise*14
    frame.position.z=a.z-rise*2.1
    frame.rotation.z=.043*sin(t*1.5)
    opening.material.color.set(active?cyan:a.at?jade:0x5478ae)
    indicator.visible=active&&Math.abs(p.y-a.y)>1.1
    indicator.rotation.z=p.y<a.y?pi:0
    for(const [k,g] of wings.entries()){
     g.scale.set(.39+.61*f,.44+.56*f,1)
     g.rotation.x=sides[k]*(.42-.39*f)
    }
   })
  }
 }
 return t=>{
  for(const update of updates)update(reduced.matches?0:t)
 }
}
