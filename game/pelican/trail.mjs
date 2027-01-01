// The chase camera travels down -Z. Build short sections in course space:
// the surface, rails and terrain sample the exact same bends as the player.
function trailScenery(scene,c){
 const forest=c.id===0,metro=c.id===6
 const {sin,cos,PI}=Math
 const sides=[-1,1],sections=[]
 const fog=metro?0x233251:forest?0xb0e6cc:0xc3eeff
 scene.background=new T.Color(fog)
 scene.fog=new T.Fog(fog,metro?45:forest?24:51,108)
 let seed=83421+c.id*3
 const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 const sample=(a,b)=>a+(b-a)*random()
 const pick=list=>list[Math.floor(random()*list.length)]
 function texture(w,h,draw,roughness=.93){
  const map=paintedMap(w,h,draw)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.anisotropy=4
  return new T.MeshStandardMaterial({map,roughness})
 }
 function gradient(ctx,w,stops){
  const col=ctx.createLinearGradient(0,0,w,0)
  for(const [at,rgb] of stops)col.addColorStop(at,rgb)
  ctx.fillStyle=col
 }
 const surface=texture(768,1024,(ctx,w,h)=>{
  if(forest)gradient(ctx,w,[[0,'#497736'],[.07,'#7f8d43'],[.14,'#9b6b46'],[.37,'#bc8b59'],[.49,'#a9784a'],[.7,'#c4905c'],[.88,'#916138'],[1,'#467930']])
  else gradient(ctx,w,[[0,'#354659'],[.19,'#677a8a'],[.5,'#577086'],[.8,'#657b8b'],[1,'#334960']])
  ctx.fillRect(0,0,w,h)
  // A light grain, then uneven patches of dirt and leaf litter outside the wheel tracks.
  for(let i=0;i<14000;i++){
   const x=random()*w,y=random()*h
   const r=i<750?sample(3,forest?16:6):sample(.3,2.4)
   ctx.fillStyle=forest?(i%2?'#f5f4c71c':'#24172316'):(i%2?'#e2f8ff13':'#14263515')
   ctx.beginPath();ctx.ellipse(x,y,r,r*sample(.35,1.8),random()*2,0,PI*2);ctx.fill()
  }
  if(forest){
   // Tire paths curve softly along the packed earth.
   for(const side of sides)for(const gap of [-1,1]){
    for(let j=0;j<112;j++){
     const y=h*j/112,x=w*.5+side*(145+gap*52)+11*sin(j/112*2*PI)
     ctx.fillStyle='#42222018'
     ctx.fillRect(x-11,y,22,h/112)
     for(const k of sides){
      ctx.fillStyle='#54342520'
      ctx.fillRect(x+k*5-4,y,8,5)
     }
    }
   }
   for(let i=0;i<890;i++){
    const x=w*.5*(1+pick(sides)*(1-random()**2*.83)),y=random()*h
    const r=sample(1,6)
    ctx.beginPath();ctx.ellipse(x+1,y+2,r,r*.67,0,0,PI*2);ctx.fillStyle='#34191959';ctx.fill()
    ctx.beginPath();ctx.ellipse(x,y,r,r*.68,0,0,PI*2)
    ctx.fillStyle=pick(['#ebbe74a6','#815437ad','#6e633ba8','#fac445bd','#cb9569c5'])
    ctx.fill()
   }
  }else if(metro){
   ctx.fillStyle='#536b7b'
   for(let i=0;i<h;i+=128){
    ctx.fillRect(0,i,w,3)
    ctx.fillStyle='#afbdc3'
    ctx.fillRect(0,i+3,w,2)
    ctx.fillStyle='#354553'
   }
   for(const x of [70,228,510,668]){
    ctx.fillStyle='#263c50';ctx.fillRect(x,0,30,h)
    ctx.fillStyle='#8ca3b5';ctx.fillRect(x+7,0,16,h)
    ctx.fillStyle='#cfdcde';ctx.fillRect(x+9,0,5,h)
    for(let i=0;i<h;i+=40){
     ctx.fillStyle='#132f41'
     ctx.fillRect(x-3,i,9,8);ctx.fillRect(x+24,i,9,8)
    }
   }
   ctx.fillStyle='#ffce3b'
   for(const x of [8,w-23])for(let j=0;j<h;j+=32)ctx.fillRect(x,j,15,20)
  }else{
   ctx.fillStyle='#fffcda'
   for(const x of [29,w-38])ctx.fillRect(x,0,9,h)
   for(const x of [w/3,2*w/3])for(let i=0;i<h;i+=256)ctx.fillRect(x-5,i,10,113)
  }
 })
 const water=metro?null:texture(512,512,(ctx,w,h)=>{
  ctx.fillStyle=forest?'#37abb4':'#27bcde';ctx.fillRect(0,0,w,h)
  for(let j=0;j<770;j++){
   const x=random()*w,y=random()*h,r=sample(4,24)
   ctx.fillStyle=pick(['#0f6e9d44','#beeace77','#fffbc490','#e5fffbdf','#69ffff55'])
   for(let k=-1;k<=1;k++){
    ctx.beginPath()
    ctx.ellipse(x+k*w,y,r,random()**2*4+.5,cos(j)*.14,0,2*PI)
    ctx.fill()
   }
  }
 },.69)
 let dome
 if(!metro){
  const sky=paintedMap(4,256,(ctx,w,h)=>{
   const col=ctx.createLinearGradient(0,0,0,h)
   col.addColorStop(0,'#2770da');col.addColorStop(.38,'#40bafa')
   col.addColorStop(.5,'#c3eeff');col.addColorStop(1,'#fff4ae')
   ctx.fillStyle=col;ctx.fillRect(0,0,w,h)
  })
  dome=mesh(scene,new T.SphereGeometry(110,20,18),new T.MeshBasicMaterial({map:sky,side:T.BackSide,fog:false,depthWrite:false}))
  dome.renderOrder=-2
 }
 // Each pair in the cross-section is [lateral offset, height]. Winding follows
 // the cross-section from left to right, also allowing curved tunnel ceilings.
 function sweep(parent,mat,a,b,profile,repeat=18,steps=1.5,warp){
  const p=[],uv=[],index=[]
  const n=Math.ceil((b-a)/steps)
  let count
  for(let i=0;i<=n;i++){
   const d=a+(b-a)*i/n,line=typeof profile==='function'?profile(d):profile
   count=line.length
   for(let j=0;j<count;j++){
    const [x,y]=line[j],k=i*count+j
    const q=warp?warp(x,d):d
    p.push(c.cx(q)+x,c.base(q)+y,-q)
    uv.push(j/(count-1),d/repeat)
    if(i&&j)index.push(k-count-1,k-count,k,k-count-1,k,k-1)
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(index);geo.computeVertexNormals()
  const g=mesh(parent,geo,mat)
  g.receiveShadow=true
  return g
 }
 const rock=shape('trail-stone',()=>new T.IcosahedronGeometry(1,0))
 const bud=shape('trail-blossom',()=>new T.SphereGeometry(1,5,3))
 const leaf=foldedLeaf()
 const canopy=shape('trail-leaves',()=>new T.DodecahedronGeometry(1,0))
 function lump(parent,tone,x,y,z,w,h,d,g=rock){
  const m=mesh(parent,g,tone,x,y,z)
  m.scale.set(w,h,d)
  return m
 }
 function foliage(branch,x,y,z,r,sunny){
  for(let j=0;j<4;j++){
   const tint=sunny?[0x247747,0x349446,0x74b23d,0x8dc92e]:[0x154940,0x1e6645,0x25854e,0x489540]
   const m=lump(branch,tint[j],x+r*.72*cos(j*2.37),y+j*r*.24,z+r*.72*sin(j*2.37),r*1.15,r*.92,r*1.18,j===2?canopy:rock)
   m.rotation.set(.1,j*2.11,.23)
  }
 }
 function fernShape(){
  const g=new T.Group()
  for(let j=0;j<10;j++){
   const m=mesh(g,leaf,[0x449b40,0x71ba3a,0x1b7144,0xa9c537][j%4])
   m.rotation.set(.37-.078*j,j*2.4,.21,'YXZ')
   m.scale.set(.54,1.67-j*.09,1.46-j*.082)
  }
  return batch(g).geometry
 }
 function bouquet(tint){
  const g=new T.Group()
  for(let j=0;j<3;j++){
   const petal=group(g,cos(j*2.4)*.38,.75+.21*j,.24*sin(j*2.4))
   petal.rotation.set(.7+.16*j,-.64+.64*j,.23)
   for(let k=0;k<5;k++){
    const a=k*1.257
    lump(petal,tint,cos(a)*.18,0,sin(a)*.18,.22,.08,.15,bud).rotation.y=-a
   }
   lump(petal,0xffb329,0,.08,0,.136,.093,.136,bud)
  }
  return batch(g).geometry
 }
 const bouquets=metro?[]:[0xff775b,0xffa1bc,0xfffbea,0xfff9d8].map(bouquet)
 const frond=forest?fernShape():null
 function flowers(parent,x,y,z,h){
  lump(parent,paint,x,y,z,h,h,h,pick(bouquets)).rotation.y=sample(-.36,.36)
 }
 function trunk(g,r,h,bracket){
  // Ridges run continuously from flared buttress roots to offset crowns.
  const p=[],colors=[],ix=[]
  const rows=[[0,1.45],[.12,1],[.33,.78],[.68,.63],[1,.34]]
  const bend=sample(-.08,.14)
  for(const [i,[k,w]] of rows.entries()){
   for(let j=0;j<12;j++){
    const a=j*PI/6,rad=r*w*(j%2?.85:1.13)
    p.push(cos(a)*rad+k*h*bend,h*k,sin(a)*rad+.71*sin(k*7.3))
    const tone=new T.Color([0x834630,0x623520,0x824f31,0x462838][j%4])
    tone.multiplyScalar(i===0?.55:1)
    tone.toArray(colors,colors.length)
    if(!i)continue
    const n=i*12+j,l=i*12+(j+1)%12
    ix.push(n-12,n,l,l,l-12,n-12)
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(ix);geo.computeVertexNormals()
  mesh(g,geo,paint)
  for(let k=0;k<4;k++){
   const a=k*1.57+.62
   const root=cyl(g,0x703726,r*cos(a),.43,r*sin(a),.061,r*.52,3*r,6)
   root.rotation.set(.97,a,0,'YXZ')
  }
  const x=bend*h
  for(let k=0;k<2;k++){
   const reach=(k?1:-1)*sample(3,6)
   const y=h*(k?.82:.65)
   bar(g,0x633328,[x*.5,y,0],[reach+x,y+2,-.88],.27*r)
   foliage(g,reach+x,y+2,-.88,sample(2.4,4.1),k)
  }
  foliage(g,x,h,0,4.7,true)
  foliage(g,1.28,1.83,1.2,1.63,true)
  if(bracket)for(let j=0;j<4;j++){
   const a=2.7+j*.32,y=3.3+j*.46
   const xx=bend*y+cos(a)*r*.83,zz=sin(a)*r*.83+.6
   lump(g,0xaf542a,xx,y,zz,.45,.16,.5,bud)
   lump(g,0xfbb366,xx,y-.07,zz,.43,.108,.49,bud)
  }
 }
 // Repeat the most detailed species without copying their vertices per tree.
 // Refresh the visible instance lists only when the car crosses a 12 m marker.
 const beds=new Map()
 function plant(geo,x,y,d,scale,yaw){
  if(!beds.has(geo))beds.set(geo,[])
  const frame=new T.Matrix4().makeRotationY(yaw)
  frame.scale(new T.Vector3(scale,scale,scale)).setPosition(x,y,-d)
  beds.get(geo).push({frame,d})
 }
 const trees=[]
 let mushrooms
 if(forest){
  for(let k=0;k<4;k++){
   const g=new T.Group()
   trunk(g,sample(.83,1.45),sample(15,22),k%2===0)
   const h=sample(12,22)
   cyl(g,0x513a2e,8,h*.55,2,.65,1.8,h*1.1,6)
   foliage(g,8,h*.82,2,5.7,false)
   trees.push(batch(g).geometry)
  }
  const g=new T.Group()
  for(let j=0;j<3;j++){
   const ht=sample(.48,1.02)
   const m=group(g,j*.32,0,.42*j)
   cyl(m,0xffeda7,0,ht*.5,0,.09,.13,ht,6)
   lump(m,0xf05635,0,ht,0,.43,.21,.43,bud)
   lump(m,0xfffcdf,.13,ht+.16,.04,.072,.055,.087,bud)
  }
  mushrooms=batch(g).geometry
 }
 function valley(root,decor,a,b){
  for(const [from,to] of c.wet){
   const lo=Math.max(a,from),hi=Math.min(b,to)
   if(hi>lo){
    const profile=Array.from({length:31},(_,i)=>[(i-15)*.49,.033])
    sweep(root,water,lo,hi,profile,17,1,(x,d)=>{
     const reach=Math.max(0,1-Math.min(d-from,to-d)/3)
     return d+reach*(.92*sin(1.3*x)+.23*cos(2.5*x))
    })
   }
  }
  for(const side of sides){
   sweep(decor,0x588033,a,b,d=>{
    const edge=6.59+.19*sin(d*.83),h=3+1.4*cos(d*.16)
    const profile=[[edge,-.03],[10,.54],[15,h],[27,h+3],[41,8+3*sin(d*.22)]]
    return side<0?profile.reverse().map(([x,y])=>[-x,y]):profile
   })
   for(let i=0;i<7;i++){
    const d=a+i*7+random()*2
    const x=c.cx(d)+side*sample(9.75,12.5)
    plant(pick(trees),x,c.base(d)-.49,d,sample(.96,1.14),(side===1?0:PI)+sample(-.33,.33))
    if(i%2===0)lump(decor,0x34745c,x+side*21,6,-d,14,sample(12,24),14)
   }
   for(let i=0;i<22;i++){
    const d=a+i*2.17+random(),x=c.cx(d)+side*(7.45+random()),y=c.base(d)
    const r=sample(.45,1.85)
    const stone=lump(decor,pick([0x758078,0x596365,0x62685e]),x,y+r*.18,-d,r,r*.8,r*1.22)
    stone.rotation.y=d
    if(i%3!==0){
     const moss=lump(decor,0x79a930,x,y+r*.64,-d,r*.99,r*.421,r*1.19)
     moss.rotation.y=d
    }
    const u=x-side*.64
    const size=sample(.64,1.3)
    plant(frond,u,y,d-1,size,d)
    if(i%3===1)foliage(decor,x+side*1.76,y+.5,-d,1.7,true)
    if(i%4===0)plant(pick(bouquets),u,y,d-1,1,sample(-.36,.36))
    if(i%5===2)plant(mushrooms,u,y,d,.95,side>0?0:PI)
   }
  }
 }
 function boat(g){
  cyl(g,0x63331a,0,.15,0,1.95,1.48,.69,10).scale.z=.4
  cyl(g,0xffefd0,0,.53,0,2,2,.16,10).scale.z=.4
  cyl(g,0x7c4831,0,2.64,0,.046,.057,4.32,6)
  // Curved sail cut into alternating coloured panels.
  for(let j=0;j<6;j++){
   const m=cyl(g,j===1||j===4?0xff6e43:0xffeed1,.84-j*.12,.98+j*.66,0,.72-j*.12,.84-j*.12,.65,6)
   m.scale.z=.24
   m.rotation.z=.18
  }
  g.rotation.y=-1.07
 }
 function waymark(root,decor,d,side,title,bg='#005c61',w=3.22){
  const x=c.cx(d)+side*(forest?7.49:8.17),y=c.base(d)+3.68,z=-d
  const back=group(decor,x,y,z)
  back.rotation.y=-side*.33
  for(const k of sides)box(back,0x485366,.32*w*k,-1.93,0,.15,3.54,.2)
  box(back,0xf1f4ff,0,0,0,w+.11,1.6,.17)
  sign(root,title,x,y,z+.15,w,1.5,bg,'#ffffff').rotation.y=back.rotation.y
 }
 function shore(root,decor,a,b,sector){
  // Separate the red cycle path and the lake from the racing surface.
  sweep(decor,0x78b045,a,b,[[-59,8],[-18,1],[-9,.1],[-6.83,-.08]])
  sweep(decor,0xe4674a,a,b,[[6.8,-.04],[10.5,-.04]])
  sweep(decor,0xddd1b6,a,b,[[10.5,-3.8],[10.5,0],[11.1,0],[11.1,-4]])
  sweep(root,water,a,b,d=>[[8,-2.02-c.base(d)],[32,-2.02-c.base(d)],[56,-2.02-c.base(d)],[80,-2.02-c.base(d)],[104,-2.02-c.base(d)]],14)
  for(const side of sides){
   const rail=side*6.92
   const profile=[[rail,.45],[rail,.69],[rail+.18,.69],[rail+.18,.45]]
   sweep(decor,0xbacddd,a,b,profile)
   for(let j=0;j<12;j++){
    const d=a+j*4,x=c.cx(d)+rail
    box(decor,0x416682,x,c.base(d)+.36,-d,.17,.76,.28)
    box(decor,j%2?0xff753f:0xffda71,x,c.base(d)+.81,-d,.28,.19,.34)
    if(side>0){
     box(decor,0xecf0da,x+1.75,c.base(d)-.008,-d,.087,.035,1.42)
     box(decor,0x78604f,x+3.8,c.base(d)+.64,-d,.16,1.38,.16)
     bar(decor,0xf0eacf,[x+3.8,c.base(d)+1.27,-d],[c.cx(d+4)+10.72,c.base(d+4)+1.27,-d-4],.094)
    }
   }
   if(side<0)for(let j=0;j<8;j++){
    const d=a+j*6
    const g=group(decor,c.cx(d)-10.8,c.base(d),-d)
    const h=sample(3.4,6)
    cyl(g,0x694332,0,h*.5,0,.18,.44,h,7)
    foliage(g,0,h,0,2.4,j%2)
    foliage(g,-7,h*.87,0,3.6,false)
    foliage(g,0,.07,0,1.37,true)
    if(j%2===0)flowers(g,1.64,.33,0,1)
   }
  }
  for(let j=0;j<2;j++){
   const d=a+j*24+8
   const lamp=group(decor,c.cx(d)-7.41,c.base(d),-d)
   cyl(lamp,0x233f5a,0,3.2,0,.096,.15,6.4,7)
   bar(lamp,0x233f5a,[0,6.34,0],[1.42,7.08,0],.13)
   box(lamp,0x284057,1.95,7.12,0,1.35,.23,.49)
   box(lamp,0xfff3b3,1.95,6.97,0,1.25,.13,.43)
   const craft=group(decor,c.cx(d)+sample(17,29),-2.02,-d)
   boat(craft)
   const hill=group(decor,c.cx(d)+sample(42,66),-2.12,-d)
   lump(hill,0x638f93,0,0,0,13,sample(6,14),19)
   foliage(hill,-6,1,0,5,false)
   lump(decor,0x68aa64,-27,1,-d,17,sample(10,23),23)
   const cloud=group(decor,c.cx(d)+sample(14,39),sample(14,20),-d-25)
   for(let k=0;k<4;k++)lump(cloud,0xfffcfc,k*4-6,cos(k*4),0,5,k===2?3.75:2.4,3,sphere)
  }
  if(sector%2===0)waymark(root,decor,a+35,1,sector%4?'环巢湖大道':'S601','#007568')
  else waymark(root,decor,a+34,1,'骑行道','#185ba6')
 }
 function railway(root,decor,a,b,sector){
  const arch=[]
  for(let j=0;j<=16;j++){
   const u=j*PI/16
   arch.push([13.9*cos(u),3.4+8.7*sin(u)])
  }
  sweep(decor,0x344863,a,b,[[13.9,-2],...arch,[-13.9,-2]])
  for(let j=0;j<4;j++){
   const d=a+j*12,x=c.cx(d)
   for(let k=0;k<16;k++){
    const [u,h]=arch[k],[v,q]=arch[k+1]
    bar(decor,0x6f8aa6,[x+u,h,-d],[x+v,q,-d],.19)
   }
   for(const side of sides){
    const s=side,px=x+s*7.65
    box(decor,0x344d63,px,4.9,-d,.68,9.8,.67)
    box(decor,0xe32348,px,3.64,-d,.73,.64,.72)
    box(decor,0xd6effb,px,4.09,-d,.74,.2,.73)
    box(decor,0x5686a2,px,8.58,-d,1.17,1.35,.87)
    box(decor,0x436382,x+s*4,10.47,-d,2,.41,1.08)
    box(decor,0xffffff,x+s*4,10.21,-d,1.72,.22,.96)
    const panel=group(decor,x+s*13.46,1.62,-d)
    box(panel,0x627a95,0,0,0,.4,3.82,2.88)
    box(panel,0x1b3554,-s*.22,0,0,.12,3.4,2.48)
    for(let k=0;k<5;k++)box(panel,0x82a6bb,-s*.33,k*.38-.18,0,.08,.11,2.26)
   }
  }
  sweep(decor,0x213f5b,a,b,[[-14,-.77],[14,-.77]])
  for(const side of sides){
   const s=side,x=s*7
   for(const [u,h,w,color] of [[7,.89,.087,0x66ddff],[13,3.5,.25,0xe3273b],[13,.97,.056,0x7b9bb4],[13,1.3,.073,0x456889],[13,1.6,.052,0x668289],[4,10.3,.33,0xc0efff],[5.3,10.39,.3,0x5e8292]]){
    const X=s*u
    sweep(decor,color,a,b,[[X-w,h],[X+w,h],[X+w,h+.18],[X-w,h+.18],[X-w,h]])
   }
   for(let j=0;j<24;j++){
    const d=a+j*2
    const o=group(decor,c.cx(d),0,-d)
    box(o,0x546078,x,.43,0,.12,.86,.095)
    box(o,0x182434,s*10.3,-.49,0,4,.19,.41)
   }
   for(let k=0;k<2;k++){
    const X=s*(10.28+k*2-1)
    sweep(decor,0x93a6b9,a,b,[[X-.12,-.34],[X+.12,-.34]])
   }
  }
  const d=a+27
  if(sector%2===0){
   for(const s of sides){
    const x=c.cx(d)+s*5.68
    box(decor,0x213543,x,8,-d,3.22,1.26,.31)
    sign(root,'1 号线',x,8,-d+.18,3,1.12,'#d01532','#ffffff')
    for(const k of sides)box(decor,0x7a99ac,x+.89*k,9.68,-d,.082,2.23,.082)
   }
  }else{
   const x=c.cx(d)
   box(decor,0x0b2544,x,9.5,-d,9.61,1.76,.21)
   sign(root,'合肥地铁 · 万年埠站',x,9.5,-d+.14,9.41,1.59,'#dc1732','#ffffff')
   for(const k of sides)box(decor,0x899cb6,x+2.8*k,10.96,-d,.092,1.72,.082)
  }
 }
 function trainCar(cab){
  const g=new T.Group()
  const ink=0x173252
  box(g,0xeef1f5,0,1.86,0,4.4,3.6,13.7)
  box(g,0xc6dbe4,0,3.71,0,3.94,.32,13.62)
  box(g,0x9dbacd,0,3.94,0,2.11,.38,9.66)
  box(g,0xd8243d,0,.77,0,4.52,.67,13.81)
  box(g,ink,0,.04,0,3.89,.4,14.41)
  for(const side of sides){
   box(g,0xe52a41,side*2.24,3.52,0,.12,.31,13.7)
   for(let i=0;i<6;i++){
    const pane=group(g,side*2.216,2.34,4.94-i*2.06)
    if(i===1||i===4){
     box(pane,0x91a8bf,0,-.55,0,.1,2.96,1.9)
     box(pane,ink,0,-.53,0,.195,2.94,.046)
    }
    for(const k of sides){
     box(pane,ink,0,0,k*.39,.2,1.28,.75)
     box(pane,0x29557a,0,.017,k*.39,.23,1.12,.63)
     box(pane,0x5a9fbf,0,.33,k*.39,.242,.33,.62)
    }
   }
  }
  if(cab){
   lump(g,0xf8eee2,0,1.89,6.76,2.17,1.88,1.111,sphere)
   lump(g,ink,0,2.45,6.88,2.1,1.39,1.086,sphere)
   lump(g,0x315c7b,0,2.55,7.07,1.99,1.084,.982,sphere)
   box(g,ink,0,2.48,8.03,.14,2,.13)
   box(g,0xec2546,0,.54,7.13,3.51,.43,.65)
   for(const s of sides)box(g,0xffed99,s*1.28,1.1,7.56,.86,.26,.12)
  }
  batch(g)
  return g
 }
 // The log follows the same parabola as the wheel contact surface.
 // Draw continuous grain across each bend. Knots and edge strips lie on
 // the mesh itself, so none of them float when the trunk slopes into soil.
 function driftwood(){
  const bark=texture(384,1024,(ctx,w,h)=>{
   gradient(ctx,w,[[0,'#46251a'],[.08,'#703919'],[.17,'#a05223'],[.26,'#df9146'],[.46,'#c87c34'],[.63,'#dd933d'],[.82,'#a55022'],[1,'#52261a']])
   ctx.fillRect(0,0,w,h)
   for(let k=0;k<98;k++){
    const guide=sample(0,w),y=sample(-340,960),v=sample(170,640)
    ctx.beginPath()
    for(let j=0;j<26;j++){
     const u=y+j*v/25
     const x=guide+2.8*sin(u*.023+k)+1.4*sin(u*.036+guide)+2*sin(u*.018)
     ctx.lineTo(x,u)
    }
    ctx.strokeStyle=pick(['#4c1c0a57','#ffdd8d62','#ffe4b922','#6d251f85'])
    ctx.lineWidth=sample(.55,3.2)
    ctx.stroke()
   }
   for(const [x,y] of [[94,434],[216,154],[315,783]]){
    for(let j=3;j>0;j--){
     ctx.beginPath()
     ctx.ellipse(x,y,3*j,8*j,.06,0,PI*2)
     ctx.strokeStyle='#69330fa0'
     ctx.lineWidth=j===1?5:1.8
     ctx.stroke()
    }
   }
  })
  for(const [a,b,m] of c.log){
   const root=group(scene),rind=group(root)
   const point=(d,x)=>[c.cx(d)+m+x,c.base(d)+chaseFloor(c,d,m+x),-d]
   const radius=1.259
   // Sink the first half metre into the bank so the entry has a rounded tip.
   const crown=d=>Array.from({length:19},(_,i)=>{
    const x=(i-9)*radius/9
    const y=chaseFloor(c,d,m+x)
    return [m+x,y+.014-Math.max(0,1-d+a)*(.055+x*x*.035)]
   })
   sweep(root,bark,a,b,crown,9,.44)
   const brim=d=>chaseFloor(c,d,m+radius)
   for(const side of sides){
    sweep(rind,0x773813,a,b,d=>{
     const h=brim(d)
     const line=[[m+radius*side,h+.014],[m+radius*side,h-.25],[m+1.1*side,h-.75],[m+side*.45,-1.05]]
     return side<0?line.reverse():line
    },1,.44)
   }
   // Twin fluted shoulders and a tapered lip at the launch end.
   for(let d=a+3;d<b-.01;d+=1.8){
    const last=Math.min(d+1.8,b)
    for(const s of sides){
     const start=point(d,s*1.217),end=point(last,s*1.217)
     bar(rind,0x7e3915,start,end,.074)
     if(d>a+6&&d<b-7&&Math.round(d)%4<2){
      bar(rind,0x8da834,start,end,.106)
     }
    }
   }
   const edge=crown(b),corners=[]
   for(let i=0;i<edge.length-1;i++){
    const [x,h]=edge[i],[X,H]=edge[i+1]
    corners.push(x,h,-.001,X,H,-.001,x,-.9,-.001,x,-.9,-.001,X,H,-.001,X,-.9,-.001)
   }
   const face=new T.BufferGeometry()
   face.setAttribute('position',new T.Float32BufferAttribute(corners,3))
   face.computeVertexNormals()
   mesh(rind,face,0xb27438,c.cx(b),c.base(b),-b)
   for(const d of [b-5,b-3,b-1]){
    for(const s of sides)for(let j=0;j<5;j++){
     const tip=v=>{
      const [x,y,z]=point(d+.37-v*.94,s*.91*v)
      return [x,y+.062,z]
     }
     bar(rind,0xffc21c,tip(j/5),tip((j+1)/5),.115)
    }
   }
   const detail=batch(rind)
   detail.receiveShadow=detail.castShadow=true
   sections.push({root,a,b})
  }
 }
 const trains=[]
 if(metro){
  const carriage=trainCar(false)
  for(const side of sides){
   const train=[]
   for(let j=0;j<4;j++){
    const car=(j===0||j===3)?trainCar(true):carriage.clone()
    scene.add(car)
    train.push(car)
   }
   trains.push({train,side})
  }
 }
 for(let a=-12;a<c.length+110;a+=48){
  const root=group(scene),decor=group(root),b=a+48,k=(a+12)/48
  sweep(root,surface,a,b,[[-7,0],[7,0]],metro?24:18,1)
  if(forest){
   valley(root,decor,a,b)
   if(k%3===0)waymark(root,decor,a+36,k%2?-1:1,'银屏山','#855736')
  }else if(metro)railway(root,decor,a,b,k)
  else shore(root,decor,a,b,k)
  const layer=batch(decor)
  layer.receiveShadow=true
  layer.castShadow=!metro
  sections.push({root,a,b})
 }
 if(forest)driftwood()
 const patches=[]
 for(const [geo,plants] of beds){
  const m=new T.InstancedMesh(geo,paint,plants.length)
  m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  m.frustumCulled=false
  m.castShadow=m.receiveShadow=true
  scene.add(m)
  patches.push({m,plants})
 }
 let marker
 return (s,t)=>{
  const next=12*Math.floor(s.d/12)
  if(marker!==next){
   marker=next
   for(const {m,plants} of patches){
    let count=0
    for(const {frame,d} of plants)if(d>next-22&&d<next+132)m.setMatrixAt(count++,frame)
    m.count=count
    m.instanceMatrix.needsUpdate=true
   }
  }
  for(const {root,a,b} of sections)root.visible=s.d+121>a&&s.d-18<b
  if(water)water.map.offset.set(.09*t,.016*t)
  if(dome)dome.position.set(c.cx(s.d),0,-s.d)
  for(const {train,side} of trains){
   // Recycle only once an entire train has disappeared behind the camera.
   const lane=side>0?76-t*13:32+t*10
   const lead=lane+280*Math.floor((s.d-lane+120)/280)
   for(const [j,car] of train.entries()){
    const d=lead+side*14.27*j
    car.visible=d>s.d-21&&d<s.d+125
    if(!car.visible)continue
    car.position.set(c.cx(d)+side*10.3,0,-d)
    car.rotation.y=((side<0)!==(j===3)?PI:0)-Math.atan2(c.cx(d+3)-c.cx(d-3),6)
   }
  }
 }
}
