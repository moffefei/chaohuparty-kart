// Everything in an encounter uses course coordinates. A moving obstacle has
// one pose for collisions, its mesh, and any warning silhouette.
function encounters(scene,s,part,bake){
 const {c}=s,{id}=c,{sin,cos,PI}=Math
 const cream=0xfff9df,blue=0x165cbd,red=0xef3c2d,ink=0x112950,steel=0xaecfe0,gold=0xffb727
 const bright=new T.MeshBasicMaterial({color:0x87fff8})
 const foam=new T.MeshBasicMaterial({color:0xf2fff9})
 const sides=[-1,1],motion=[]
 const stone=shape('enc-rock',()=>new T.DodecahedronGeometry(1,0))
 function move(g,d,x,h){
  g.position.set(c.cx(d)+x,c.base(d)+h,-d)
  g.rotation.y=-Math.atan2(c.cx(d+1)-c.cx(d-1),2)
 }
 if(id===0){
  const shield=group(scene)
  const glaze=new T.MeshBasicMaterial({color:0x81f9ff,transparent:true,opacity:.17,depthWrite:false})
  orb(shield,glaze,0,.16,0,1.98,1.86,2.09)
  for(const k of sides)ring(shield,bright,0,.27*k,0,1.91,.024).rotation.x=PI/2+k*.22
  motion.push(t=>{
   shield.visible=s.shield>0
   if(!shield.visible)return
   move(shield,s.d,s.x,s.y+.85)
   shield.rotation.y=t*3
   shield.scale.setScalar(reduced.matches?1:smooth(s.shield/.18))
  })
 }
 // A small yellow pace car and the flying egrets leave a pocket of
 // slipstream. After charging they peel off instead of blocking the jump.
 function paceCar(g){
  const car=group(g)
  slab(car,ink,0,.59,0,1.9,.32,3,.35)
  slab(car,gold,0,1.02,0,2,.55,3.15,.38)
  slab(car,ink,0,1.54,.12,1.69,.69,1.88,.48)
  slab(car,0x246599,0,1.48,.18,1.73,.48,1.85,.48)
  slab(car,cream,0,1.68,.15,1.71,.19,1.93,.46)
  box(car,0x244570,0,.66,1.61,1.8,.21,.08)
  box(car,cream,0,.73,1.68,.57,.2,.053)
  for(const k of sides){
   for(const l of sides){
    cyl(car,ink,k*.93,.43,l*.93,.41,.41,.31,16).rotation.z=PI/2
    cyl(car,steel,k*1.1,.43,l*.93,.26,.26,.066,12).rotation.z=PI/2
   }
   box(car,red,k*.67,.9,1.575,.48,.195,.094)
   box(car,cream,k*.17,1.34,1.126,.072,.28,.022).rotation.z=k*.62
   box(car,ink,k*.5,1.8,.05,.11,.31,1.35)
   box(car,red,k*.48,2,.05,.56,.17,.392)
  }
  box(car,ink,0,1.89,.06,1.68,.13,.46)
  box(car,cream,0,2,.05,.45,.18,.38)
  bake(car)
 }
 function formation(g){
  for(let i=-2;i<=2;i++){
   const bird=group(g,1.84*i,.25*Math.abs(i),Math.abs(i)*2-1)
   const body=group(bird)
   orb(body,cream,0,0,0,.25,.24,.69)
   bar(body,cream,[0,-.08,-.33],[0,.34,-.95],.119)
   orb(body,cream,0,.34,-1,.17,.17,.21)
   cyl(body,gold,0,.35,-1.39,.008,.086,.57,7).rotation.x=-PI/2
   for(const k of sides)bar(body,ink,[.076*k,0,.41],[.124*k,-.21,1.07],.035)
   batch(body)
   for(const k of sides){
    const wing=group(bird)
    orb(wing,cream,k*.53,.078,.04,.74,.117,.35)
    for(let j=0;j<6;j++){
     orb(wing,j>3?0xcde4f6:cream,k*(1.33-j*.088),.093,.062*j,.44-j*.02,.048,.089).rotation.y=k*(.26-.17*j)
    }
    batch(wing)
    motion.push(t=>wing.rotation.z=k*(.17+sin(t*4.8+i)*.59))
   }
  }
 }
 for(const g of c.guides){
  const root=group(scene)
  if(id===1)paceCar(root)
  else formation(root)
  const trail=Array.from({length:4},()=>{
   const a=group(scene)
   for(const k of sides){
    const v=box(a,bright,k*1.29,0,0,.167,.087,1.23)
    v.rotation.y=k*.45
   }
   return a
  })
  motion.push(t=>{
   const remaining=g.d-s.d
   const away=g.got?smooth((s.d-g.breakaway)/16):smooth((10-remaining)/11)
   root.visible=remaining<74&&remaining>-1&&away<1
   const slot=guideSlot(g,s)
   const d=s.d+10+Math.max(0,remaining-46)-away*8
   if(root.visible){
    const offset=g.x>0?-1:1
    move(root,d,slot.x+offset*away*6,slot.y+(id===7?away*4+.19*sin(t*4):0))
    root.rotation.y-=offset*.39*sin(away*PI)
    root.scale.setScalar(1-smooth((away-.71)/.29))
   }
   for(const [j,a] of trail.entries()){
    a.visible=root.visible&&away<.15
    if(a.visible){
     move(a,d-2.7-2.3*j,slot.x,slot.y+.15)
     a.scale.setScalar(1+(s.draft>.25*j?.45:0))
    }
   }
  })
 }
 if(c.deep){
  // A small ichthyosaur demonstrates the vertical path through the rock arches.
  const fish=group(scene),swim=lakeDragon(fish,true)
  fish.scale.setScalar(.65)
  motion.push(t=>{
   const d=s.d+12,g=c.hoops.find(h=>h.d+11>d)
   fish.visible=!!g
   if(!g)return
   const prev=c.hoops[g.i-1],f=smooth(1-(g.d-d)/76)
   const x=(prev?.x??0)*(1-f)+g.x*f
   const h=(prev?.y??4.6)*(1-f)+g.y*f
   move(fish,d,x+(g.x>0?-1:1)*1.65+.35*cos(2*t),h+.2*sin(3*t))
   fish.rotation.y+=PI/2+.22*sin(t*2)
   swim(t*5.6)
  })
 }
 for(const o of c.blocks){
  if(o.kind==='bar')continue
  if((o.kind==='under'||o.kind==='over')&&!c.deep&&id!==7&&id!==8)continue
  const p=part(o.d,0,0,o.kind==='train'?15:0)
  const shell=group(p),art=group(shell)
  const low=o.kind==='under'
  const h=o.h
  if(o.kind==='crane'){
   // The gift hangs from two adjustable cables on a travelling trolley.
   const cargo=group(p),crate=group(cargo)
   slab(crate,red,0,1.18,0,3.08,2.36,2.24,.24)
   slab(crate,0xff5546,0,1.25,0,3.29,.49,2.44,.2)
   for(const k of sides){
    box(crate,gold,0,0,1.24*k,.4,2.51,.061)
    box(crate,gold,1.65*k,0,0,.061,2.51,.45)
    ring(crate,gold,k*.42,1.52,0,.421,.11).scale.y=.64
   }
   bake(crate)
   const trolley=group(p)
   box(trolley,ink,0,14.72,0,2.25,.68,1.27)
   for(let i=-2;i<=2;i++)box(trolley,gold,i*.402,14.72,.67,.22,.58,.1).rotation.z=-.33
   bake(trolley)
   const cables=sides.map(k=>box(p,ink,0,0,0,.082,1,.08))
   motion.push(()=>{
    const {x,y}=driftPose(o,s.time)
    cargo.position.set(x,y,0)
    trolley.position.x=x
    for(const [j,line] of cables.entries()){
     line.position.set(x+.8*sides[j],(y+1.24+14.51)/2,0)
     line.scale.y=14.51-y-1.24
    }
   })
   continue
  }
  if(o.kind==='train'){
   // Two articulated red line cars. At the nose crossing their relative speed
   // is twice that of the buggy. Fourteen metres later the tail has cleared.
   const train=group(p)
   const cars=[]
   for(let j=0;j<2;j++){
    const car=group(train),body=group(car)
    cars.push(car)
    slab(body,0xe6edf5,0,4.12,0,3.9,3.85,13,.79)
    slab(body,ink,0,.5,0,3.76,.53,13.38,.68)
    slab(body,0xd91639,0,1.46,0,3.96,.67,13.14,.73)
    slab(body,steel,0,4.32,0,3.57,.38,12.52,.7)
    box(body,0x829db8,0,4.39,0,2.25,.27,5.7)
    for(const k of sides)for(let j=-2;j<=2;j++){
     box(body,ink,k*1.98,2.78,j*2.32,.088,1.6,2.03)
     box(body,0x22648a,k*2.04,2.87,j*2.32,.024,1.29,1.81)
     box(body,0x80c1cc,k*2.06,3.3,j*2.32,.021,.25,1.81)
    }
    if(j===0){
     orb(body,ink,0,2.66,6.28,1.89,1.54,.59)
     orb(body,0x154878,0,2.58,6.42,1.72,1.04,.49)
     box(body,ink,0,2.55,6.91,.092,1.94,.11)
     for(const k of sides){
      box(body,0xe83941,k*1.16,1.5,6.65,1.09,.56,.35)
      orb(car,foam,k*1.16,1.53,6.865,.4,.166,.107)
     }
     sign(car,'1 号线',0,3.53,6.91,2.04,.69,'#ba0c2d','#ffffff')
    }
    bake(body)
   }
   for(let i=0;i<8;i++)for(const k of sides){
    box(art,red,o.x+k*1.8,.061,1+i*2.04,.23,.092,1.32)
   }
   motion.push(()=>{
    for(const [j,a] of cars.entries()){
     const d=o.d+(o.d-s.d)+6.9+j*13.4
     a.position.set(c.cx(d)-c.cx(o.d)+o.x,0,o.d-d)
     a.rotation.y=-Math.atan2(c.cx(d+3)-c.cx(d-3),6)
     a.visible=d>s.d-6
    }
    art.visible=s.d<o.d
   })
  }else if(o.kind==='sail'){
   slab(art,0xef5632,0,.57,0,1.69,.75,3.82,.8)
   slab(art,cream,0,.76,0,1.87,.25,3.95,.87)
   cyl(art,ink,0,2.73,0,.049,.08,4.66,8)
   for(const k of sides){
    for(let j=0;j<9;j++){
     const w=(1-j*.105)*(k===1?1.63:1.11)
     box(art,j===2||j===6?k===1?gold:red:cream,.014,1.17+j*.42,k*(w*.5+.05),.1,.43,w)
    }
   }
   motion.push(t=>{
    const {x,dir}=driftPose(o,s.time)
    shell.position.set(x,c.bank(o.d,x),0)
    shell.rotation.set(0,-dir*1.38,.11*sin(t*2.9))
   })
  }else if(o.kind==='buoy'){
   for(let i=-4;i<=4;i++){
    const x=o.x+i*.56
    orb(art,i%2?cream:red,x,c.bank(o.d,x)+.43,0,.36,.416,.36)
   }
   for(const k of sides){
    const x=o.x+k*o.w
    cyl(art,red,x,c.bank(o.d,x)+.72,0,.094,.194,1.44)
   }
  }else if(o.kind==='jelly'){
   const bell=group(shell)
   const skin=new T.MeshStandardMaterial({color:0xff5e86,emissive:0x952451,transparent:true,opacity:.82,roughness:.3})
   orb(bell,skin,0,.52,0,1.92,1.37,1.92)
   ring(art,0xff968d,0,.12,0,1.86,.138).rotation.x=PI/2
   for(let j=0;j<12;j++){
    const a=j*PI/6,x=sin(a),z=cos(a)
    orb(art,cream,x*1.42,.41,z*1.42,.247,.153,.244)
    bar(art,j%2?0xff529a:0xffb394,[x*1.3,.1,z*1.3],[x*.9,-1.87,z*.9],.085)
   }
   motion.push(t=>{
    const {x,y}=driftPose(o,s.time)
    shell.position.set(x,y,0)
    bell.scale.y=1+sin(t*4)*.153
    art.rotation.y=t*.6
   })
  }else if(o.kind==='jet'){
   cyl(art,blue,0,.59,0,1.39,1.65,1.18,16)
   cyl(art,cream,0,.91,0,1.51,1.56,.17)
   cyl(art,0x2cd7e8,0,3,0,1.22,.61,4.75)
   for(let i=0;i<18;i++){
    const a=i*2.4,x=cos(a),z=sin(a)
    orb(art,i%3?cream:0x89faff,x*1.15,5+.42*sin(i),z*1.15,.412,.58,.412)
    bar(art,i%3?0xb6fbff:0x12aee7,[.44*x,1,.44*z],[1.34*x,5.5,1.34*z],.066)
   }
   motion.push(t=>{
    shell.position.x=o.x
    shell.scale.y=driftPose(o,s.time).y/5.68
    shell.rotation.y=t
   })
  }else if(o.kind==='rotor'){
   shell.position.y=6
   const track=group(p,0,6)
   ring(track,ink,0,0,0,8.25,.47)
   ring(track,bright,0,0,.42,8.23,.083)
   for(let j=0;j<32;j++){
    const a=PI*j/16
    box(track,j%4?steel:gold,cos(a)*8.29,sin(a)*8.29,0,.9,.46,.95).rotation.z=a
   }
   bake(track)
   cyl(art,ink,0,0,0,1.35,1.35,1.22,24).rotation.x=PI/2
   ring(art,red,0,0,.67,1.12,.191)
   for(const k of sides){
    box(art,ink,k*4.44,0,0,7,1,.74)
    for(let j=0;j<10;j++)box(art,j%2?gold:red,k*(1.66+j*.65),0,.34,.42,.92,.28).rotation.z=.3
    box(art,red,k*7.81,0,0,.44,1.54,1.1)
   }
   motion.push(()=>shell.rotation.z=driftPose(o,s.time).angle)
  }else if(o.kind==='meteor'){
   const rock=group(art)
   mesh(rock,stone,0x967e9b)
   for(let i=0;i<14;i++){
    const a=2.4*i,x=cos(a)*sin(1.2*i),y=sin(a)*sin(1.2*i),z=cos(1.2*i)
    const chip=mesh(rock,stone,i%3===2?0xc28a74:0x716386,x*.8,y*.8,z*.8)
    chip.scale.setScalar(.21+.11*cos(i))
   }
   rock.scale.setScalar(o.w)
   ring(shell,new T.MeshBasicMaterial({color:0xff8d58}),0,0,0,o.w+.18,.049)
   motion.push(t=>{
    const pose=driftPose(o,s.time)
    shell.position.set(pose.x,pose.y,0)
    art.rotation.set(t*.43+o.d,t*.33,0)
   })
  }else if(c.deep){
   // Tiered basalt with a luminous seam at the exact safe depth.
   for(let i=-4;i<=4;i++){
    const r=mesh(art,stone,i%2?0x126781:0x185670,i*2.22,h+(low?-3.22:3.22),-.5)
    r.scale.set(2.06,3.36,2.1)
    for(const k of sides)bar(art,k===1?0xe96c65:0xff9e84,[i*2.22,h,0],[i*2.22+k*.42,h+(low?.4:-.4),.1],.085)
   }
   bar(shell,bright,[-9,h,1],[9,h,1],.087)
  }else if(id===7){
   for(const k of sides){
    const x=k*9.56
    box(art,0x91aabe,x,5.84,0,1.82,11.68,4.12)
    box(art,cream,x,11.78,0,2.61,.47,4.64)
    box(art,0x384767,x,6,2.1,.86,11.92,.11)
    box(art,steel,k*13.2,5.28,0,6.31,10.7,2.75)
    for(let j=0;j<4;j++)box(art,cream,k*(11+j*1.4),5.35,1.47,.4,10.7,.29)
   }
   box(art,cream,0,low?5.49:11.44,0,21,.34,3.18)
   // Concrete spillway. The red and white lip marks its navigable edge.
   for(let i=-4;i<=4;i++){
    const x=i*2.32
    box(art,i%2?0x729fb8:steel,x,h+(low?-3:2.6),0,2.32,low?6:5.2,2.83)
    box(art,ink,x,h+(low?-2.84:2.61),1.41,1.82,4,.34)
    box(art,i%2?red:cream,x,h,1.71,2.32,.41,.25)
    if(low)box(art,0x62e7ee,x,h-3.1,1.83,1.44,4.19,.183)
   }
  }else{
   for(const k of sides){
    cyl(art,ink,k*9.7,6,0,1.13,1.13,12,12)
    for(let j=0;j<6;j++)cyl(art,steel,k*9.7,2*j,0,1.21,1.21,.24,12)
   }
   box(art,ink,0,low?.4:11.79,0,19.5,.83,1.58)
   for(let i=-5;i<=5;i++){
    const x=i*1.8
    cyl(art,0x164174,x,h+(low?-3:3),0,.83,.83,6,12)
    for(let j=0;j<7;j++)cyl(art,j%3?0xef8139:cream,x,h+(low?-1:1)*(.51+j*.77),0,.86,.86,.32,12)
   }
   bar(shell,bright,[-9,h,1],[9,h,1],.12)
  }
  bake(art)
 }
 return t=>{for(const update of motion)update(t)}
}
