// Flying districts use the course centreline for roads, traffic and banks.
// Keep the flight envelope clear: only gameplay objects enter the middle.
function airwayScenery(scene,c){
 const {id,cx,length}=c,space=id===9,bay=id===7,campus=id===8,park=id===5
 const {sin,cos,PI}=Math,turn=2*PI,sides=[-1,1]
 const sections=[],motion=[]
 let seed=314047+id
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const white=0xf7fbef,blue=0x155990,steel=0x708bad,night=0x203853,cyan=0x48e6ff
 const amber=0xffb746,red=0xe54741
 const fog=space?0x11143d:campus?0xffdfc4:0xb9eaff
 scene.background=new T.Color(fog)
 scene.fog=new T.Fog(fog,space?76:62,137)

 // A spherical painting stays at infinity. Only the foreground has parallax.
 const skyMap=paintedMap(1792,896,(ctx,w,h)=>{
  function oval(x,y,a,b,col){
   ctx.fillStyle=col
   ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,turn);ctx.fill()
  }
  const grad=ctx.createLinearGradient(0,0,0,h)
  const tones=space?['#040525','#102966','#100f38','#030526']:
   campus?['#303c9d','#738be2','#ffdfc4','#ffc78f']:['#0666d9','#3098f1','#b9eaff','#e0f5ff']
  ;[0,.32,.5,1].forEach((n,i)=>grad.addColorStop(n,tones[i]))
  ctx.fillStyle=grad;ctx.fillRect(0,0,w,h)
  if(space){
   ctx.globalCompositeOperation='lighter'
   for(let j=0;j<550;j++){
    const x=rnd()*w,y=h*.51+84*sin(.008*x)+115*(rnd()-.5)+38*cos(.051*x)
    const r=10+86*rnd(),fade=ctx.createRadialGradient(x,y,0,x,y,r)
    fade.addColorStop(0,j%4?'#137ade2a':'#d559d047')
    fade.addColorStop(1,'#00000000')
    ctx.fillStyle=fade
    ctx.fillRect(x-r,y-r,r*2,r*2)
   }
   for(let i=0;i<4200;i++){
    const x=rnd()*w,y=rnd()*h,r=.32+.78*rnd()
    oval(x,y,r,r,i%4?'#c1edffbc':'#fff1da')
    if(i%53===0){
     oval(x,y,3,.57,'#91beffaf')
     oval(x,y,.57,4,'#91beffaf')
    }
   }
  }else for(let j=0;j<41;j++){
   const x=rnd()*w,y=h*(.19+.28*rnd()),s=.7+rnd()
   const lit=campus?'#ffebd6':'#fffdf3',shade=campus?'#dfa6a6':'#d7f4fe'
   const lobes=[]
   for(let i=-3;i<=3;i++){
    const r=(17-4*Math.abs(i)+5*rnd())*s
    lobes.push([x+i*10*s,y-(1+rnd()*3)*s,r*1.13,r*.85])
   }
   for(const [X,Y,A,B] of lobes)oval(X,Y,A,B,shade)
   oval(x,y+1*s,41*s,8*s,shade)
   for(const [X,Y,A,B] of lobes)oval(X,Y-4*s,A,B,lit)
   oval(x,y-3*s,40*s,7*s,lit)
   oval(x-21*s,y+9*s,25*s,1.2*s,shade)
  }
 })
 const sky=mesh(scene,new T.SphereGeometry(98,48,24,PI-.58,PI+1.16),
  new T.MeshBasicMaterial({map:skyMap,side:T.BackSide,depthWrite:false,fog:false}))
 sky.renderOrder=-1000
 motion.push(s=>sky.position.set(cx(s.d),s.y,-s.d))
 function stone(g,col,x,y,z,w,h,b){
  const lump=mesh(g,shape('flight-rock',()=>new T.IcosahedronGeometry(1,0)),col,x,y,z)
  lump.scale.set(w,h,b)
  lump.rotation.y=turn*rnd()
  return lump
 }
 function tree(g,x,z,r){
  const leaf=rnd()>.17?[0x28775c,0x42ab57,0x9bd441]:[0xc26033,0xf38423,0xffc145]
  cyl(g,0x75432a,x,.95*r,z,.12,.19,r*1.9,6)
  for(let i=0;i<4;i++){
   const a=i*2.4,b=i===3?0:.48*r
   stone(g,leaf[i===3?2:i%2],x+b*cos(a),r*(1.77+i*.27),z+b*sin(a),r*.89,r*.81,r*.94)
  }
 }
 // One facade buffer per district. Repeating panes get physical mullions,
 // roof trim and ground-floor awnings from the solid-colour batch.
 const glazing=park||campus?new T.MeshStandardMaterial({roughness:.4,vertexColors:true,
  map:paintedMap(512,512,(p,w,h)=>{
   const sky=p.createLinearGradient(0,0,0,h)
   sky.addColorStop(0,'#e9fbff');sky.addColorStop(.58,'#a7d8f4');sky.addColorStop(1,'#4273a3')
   p.fillStyle=sky;p.fillRect(0,0,w,h)
   for(let k=0;k<4;k++){
    p.fillStyle='#f9ffff35'
    p.beginPath();p.moveTo(k*221,0);p.lineTo(k*221+53,0);p.lineTo(k*221-232,h);p.lineTo(k*221-311,h);p.fill()
   }
   for(let i=0;i<8;i++)for(let j=0;j<12;j++){
    const x=64*i,y=j*h/12
    p.fillStyle=rnd()<.24?'#21345753':'#ffffff23';p.fillRect(x,y,63,41)
    p.fillStyle='#132849c4';p.fillRect(x,y,64,3);p.fillRect(x,y,2.5,h/12)
    p.fillStyle='#dbefff99';p.fillRect(x+2,y+3,62,1.5);p.fillRect(x+3,y,1,h/12)
    if(rnd()>.88){p.fillStyle='#ffefb68a';p.fillRect(x+6,y+6,54,12)}
   }
  })}):null
 function facades(parent){
  const vertices=[],uv=[],col=[],indices=[]
  function wall(x,z,w,b,h,color){
   const tint=new T.Color(color)
   function quad(ax,az,bx,bz){
    const n=vertices.length/3
    vertices.push(ax,.32,az,bx,.32,bz,bx,h,bz,ax,h,az)
    for(let i=0;i<4;i++)col.push(tint.r,tint.g,tint.b)
    uv.push(0,0,1,0,1,1,0,1)
    indices.push(n,n+1,n+2,n,n+2,n+3)
   }
   const l=x-w/2,r=x+w/2,a=z-b/2,f=z+b/2
   quad(l,f,r,f);quad(r,f,r,a);quad(r,a,l,a);quad(l,a,l,f)
  }
  function finish(){
   if(!vertices.length)return
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
   g.setAttribute('color',new T.Float32BufferAttribute(col,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(indices);g.computeVertexNormals()
   const m=mesh(parent,g,glazing)
   m.castShadow=m.receiveShadow=true
  }
  return {wall,finish}
 }
 function tower(g,glass,x,d,w,b,h,detail){
  const brick=park&&h<24
  const band=campus?white:brick?0xc57354:[0xe9ddc9,0xe6edf3,0xb2cde0,0x6a89a5][Math.floor(rnd()*4)]
  const tint=campus?0x448ffc:[0x72afff,0x68b8e8,0x8fd5ff,0xaacbff,0xe8f1ff][Math.floor(rnd()*5)]
  const frame=campus?blue:night
  glass.wall(x,-d,w,b,h,tint)
  box(g,band,x,h,-d,w+.32,.46,b+.32)
  if(!detail)return
  box(g,frame,x,.31,-d,w+.2,.59,b+.2)
  box(g,band,x,2.6,-d,w+.84,.27,b+.86)
  box(g,frame,x,h+.53,-d,w*.59,1,b*.6)
  box(g,band,x,h+1,-d,w*.54,.12,b*.56)
  for(const s of sides){
   for(const n of sides)box(g,band,x+s*w/2,h*.5,-d+n*b/2,.42,h,.42)
   box(g,band,x+s*w/2,h*.5,-d,.27,h,.38)
   box(g,band,x+s*w*.25,h*.5,-d+b/2,.24,h,.27)
  }
  if(brick)for(const k of [-.375,-.125,.125,.375]){
   box(g,band,x+w*k,h*.5,-d+b/2,.44,h,.48)
   for(const side of sides)box(g,band,x+side*w/2,h*.5,-d+b*k,.46,h,.45)
  }
  if(park){
   const sign=[0xff9f32,0xe95149,0x16a998,0x187cbe][Math.floor(4*rnd())]
   const wing=-Math.sign(x)
   box(g,sign,x+wing*(w/2+.46),2.28,-d,1.15,.51,b-.62)
   box(g,sign,x,2.28,-d+(b/2+.46),w-.62,.51,1.15)
   for(const s of sides){
    box(g,frame,x+s*w*.35,1.35,-d+b/2,.16,2.3,.67)
    box(g,frame,x+wing*w/2,1.35,-d+s*b*.35,.67,2.3,.16)
   }
  }
  const n=brick||h>25?6:4
  for(let i=1;i<n;i++)box(g,band,x,(h-.32)*i/n+.32,-d,w+.17,brick?.46:.17,b+.17)
  if(campus){
   box(g,cyan,x,h-.46,-d,w+.2,.27,b+.22)
   cyl(g,steel,x,h+2,-d,.12,.24,4,7)
   stone(g,red,x,h+4,-d,.29,.3,.29)
  }
 }
 function road(g,a){
  // Bent roadway and markings from the same d samples, with no seams.
  const p=[],colors=[],indices=[]
  function strip(start,end,x1,x2,y,col){
   const tint=new T.Color(col)
   for(let d=start;d<=end;d++){
    const n=p.length/3,x=cx(d)
    p.push(x+x1,y,-d,x+x2,y,-d)
    colors.push(tint.r,tint.g,tint.b,tint.r,tint.g,tint.b)
    if(d!==end)indices.push(n,n+1,n+2,n+2,n+1,n+3)
   }
  }
  strip(a,a+48,-60,60,-.05,campus?0x4776a6:0xb7c4cb)
  strip(a,a+48,-7.21,7.21,0,campus?0x3277ab:0x475669)
  for(const side of sides){
   function line(x,w,y,col,start=a,d=48){strip(start,start+d,side*x-w/2,side*x+w/2,y,col)}
   line(.15,.125,.018,campus?cyan:amber)
   line(6.91,.11,.018,white)
   line(7.39,.4,.018,campus?cyan:0xf3d6a5)
   if(park){
    for(let j=0;j<8;j++)line(3.53,.1,.018,white,a+j*6,3)
    if(a%96===0){
     for(let j=0;j<9;j++)line(.74+j*.71,.42,.038,0xdbe0dd,a+21,3)
     for(const lane of [1.78,5.1]){
      const d=a+22.5-side*11
      const arrow=group(g,cx(d)+lane*side,.025,-d)
      arrow.rotation.y=(side<0?PI:0)-Math.atan(cx(d+.5)-cx(d-.5))
      box(arrow,white,0,0,.33,.17,.016,2.22)
      for(const s of sides)box(arrow,white,s*.23,0,-.51,.19,.018,1).rotation.y=s*.51
     }
    }
   }else{
    // The campus apron is marked out like an instrumented runway.
    for(let i=0;i<8;i++){
     const d=a+i*6
     line(5.78,1.28,.024,0x89bcd6,d,1)
     line(4.76,.07,.018,cyan,d,6)
     line(6.59,.22,.018,cyan,d,4)
     line(1.57,.26,.018,white,d,3)
    }
   }
   for(let i=0;i<6;i++){
    const d=a+3+i*8,x=cx(d)+9.05*side
    if(i%3===0){
     cyl(g,night,x,2.42,-d,.078,.145,4.93,6)
     box(g,night,x-.61*side,4.85,-d,1.44,.17,.25)
     box(g,0xfff5d1,x-1.14*side,4.72,-d,.88,.12,.34)
     box(g,campus?cyan:i?red:amber,x,3.35,-d,.11,1.64,.97)
    }else{
     cyl(g,0x627b81,x,.1,-d,1.06,1.19,.32,9)
     cyl(g,0x86b557,x,.29,-d,1.02,1.02,.09,9)
     tree(g,x,-d,1.1+rnd()*.52)
    }
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(indices);geo.computeVertexNormals()
  mesh(g,geo,white)
 }
 function traffic(){
  const models=[0xe64230,0xffb61a,0x1899fc,white].map(color=>{
   const g=group(scene)
   box(g,night,0,.22,0,1.34,.21,2.59)
   box(g,color,0,.44,0,1.42,.35,2.72)
   box(g,0x163d5e,0,.71,.15,1.24,.42,1.62)
   box(g,color,0,.93,.18,1.22,.09,1.34)
   box(g,night,0,.39,1.36,.46,.14,.07)
   for(const k of sides)box(g,color,k*.72,.68,-.41,.2,.105,.19)
   for(const k of sides){
    box(g,0xff4f26,.47*k,.48,1.36,.31,.15,.08)
    box(g,0xfff7db,.47*k,.48,-1.36,.31,.15,.08)
    for(const m of sides)cyl(g,0x192136,k*.69,.22,m*.9,.217,.217,.142,7).rotation.z=PI/2
   }
   const car=batch(g);car.castShadow=true
   g.removeFromParent()
   return car
  })
  // Recessed vehicle entrances below the low obstacle, clear of the flight markers.
  const tunnels=c.blocks.filter(o=>o.kind==='under')
  for(const {d} of tunnels){
   const portals=group(scene,cx(d),0,-d)
   for(const side of sides){
    const x=side*5.24
    box(portals,steel,x,.88,1.52,3.64,1.8,.26)
    box(portals,0x151e2b,x,.76,1.66,3.01,1.58,.04)
    box(portals,0xfff7c4,x,1.67,1.68,1.2,.13,.1)
   }
   batch(portals)
   motion.push(s=>portals.visible=d>s.d-1.22&&d<s.d+122)
  }
  for(let i=0;i<12;i++){
   const side=i%2?1:-1,car=models[i%4].clone()
   scene.add(car)
   const lane=5.24
   motion.push((s,t)=>{
    const d=((i*15+side*t*7-s.d)%180+180)%180+s.d-15
    car.position.set(cx(d)+side*lane,0,-d)
    car.rotation.y=(side<0?PI:0)-Math.atan(cx(d+.5)-cx(d-.5))
   })
  }
 }
 function wheel(parent,g,d,side){
  const x=cx(d)+side*24,h=15.5
  const frame=group(g,x,h,-d),rim=group(parent,x,h,-d)
  frame.rotation.y=rim.rotation.y=-.63*side
  for(const [y,r,color] of [[.08,12,0x68b95f],[.21,9.1,white],[.35,8.3,blue],[.51,7.8,0xffc96f]])
   cyl(g,color,x,y,-d,r,r,.17,24)
  for(const k of sides){
   for(const s of sides)bar(frame,white,[s*6,-h,k*1.8],[0,0,k*1.32],.41)
   ring(rim,k<0?red:white,0,0,k*.49,12,.25)
   cyl(frame,blue,0,0,k*1.38,1.58,1.58,.4).rotation.x=PI/2
  }
  ring(rim,amber,0,0,0,10.35,.185)
  for(let i=0;i<18;i++){
   const theta=i*turn/18,X=12*cos(theta),Y=12*sin(theta)
   bar(rim,blue,[0,0,0],[X,Y,0],.1)
   const col=[0xff6461,0x22c7dd,amber][i%3]
   orb(rim,col,X,Y,0,1.14,1.14,1)
   orb(rim,0x214367,X,Y,.58,.87,.87,.56)
   orb(rim,0x9fd7e5,X-.24,Y+.32,1.05,.37,.32,.09)
  }
  batch(rim)
  motion.push((s,t)=>rim.rotation.z=t*.094)
 }
 function coaster(g,a,side){
  const path=(i,k)=>[cx(a+i)+side*(16+2*cos(i*.14)+k),7+3.6*sin(i*.23)+1.43*cos(i*.39),-a-i]
  for(let i=0;i<48;i+=2){
   for(const k of sides)bar(g,red,path(i,k),path(i+2,k),.21)
   bar(g,amber,path(i,1),path(i,-1),.12)
   if(i%6===0)for(const k of sides){
    const [x,y,z]=path(i,k)
    bar(g,blue,[x,y,z],[x+.9*k,0,z],.21)
   }
  }
  for(const n of [9,33]){
   const x=cx(a+n)+side*28,z=-a-n
   cyl(g,0x71c15a,x,.07,z,9.5,9.5,.19,16)
   cyl(g,0xffe4ab,x,3,z,5,5.3,6,16)
   cyl(g,red,x,.64,z,5.36,5.45,.74,16)
   cyl(g,amber,x,5.84,z,5.38,5.38,.56,16)
   for(let j=0;j<8;j++){
    const wall=group(g,x,0,z)
    wall.rotation.y=j*PI/4
    box(wall,red,0,3.18,5.16,1.82,4.61,.36)
    box(wall,night,0,3.42,5.36,1.42,1.94,.36)
   }
   for(let k=0;k<12;k++)
    mesh(g,shape('circus-cone'+k,()=>new T.CylinderGeometry(.04,6,7,2,1,true,k*turn/12,turn/12)),
     k%2?white:red,x,9.5,z)
   cyl(g,amber,x,13,z,.05,.15,2.5,5)
   box(g,red,x+.88,13.74,z,1.84,.81,.11)
  }
 }
 function lab(g,d,side,reactor){
  const lab=group(g,cx(d)+side*18,0,-d)
  const top=reactor?3.6:6
  for(const [color,y,h,r] of [[night,top/2,top,7],[cyan,top*.37,.38,7.1],[white,top*.72,.55,7.28],[blue,top,.52,7.34]])
   cyl(lab,color,0,y,0,r,r,h,18)
  if(reactor){
   ring(lab,cyan,0,7,0,4.55,1.23).rotation.x=PI/2
   for(let i=0;i<14;i++){
    const mount=group(lab,0,7,0)
    mount.rotation.y=turn*i/14
    mesh(mount,shape('field-coil',()=>new T.TorusGeometry(2.57,.34,6,16)),i%2?amber:0xe67620,4.55,0,0)
    box(mount,steel,4.86,-2.43,0,3.72,1.48,.8)
   }
   cyl(lab,white,0,6,0,1.21,2.32,5.33,14)
   cyl(lab,blue,0,8.7,0,1.56,1.57,.65,14)
  }else{
   const dome=group(lab,0,top+.24,0)
   dome.rotation.y=-side*.82
   for(const k of sides){
    const half=group(dome,k*.6,0,0)
    half.rotation.y=k<0?PI:0
    mesh(half,shape('observatory-half',()=>new T.SphereGeometry(5.5,10,8,PI/2,PI,0,PI/2)),white)
    ring(half,steel,.03,0,0,5.4,.16).rotation.y=PI/2
   }
   const telescope=group(dome)
   telescope.rotation.x=1
   cyl(telescope,steel,0,5,0,.91,.91,6.89,12)
   cyl(telescope,blue,0,8.41,0,1.37,1.37,.61,12)
   cyl(telescope,night,0,8.77,0,1,1,.11,12)
  }
 }
 function district(parent,g,a,i){
  road(g,a)
  const glass=facades(parent)
  for(const k of sides){
   const fun=park&&((i===1&&k===1)||(i===4&&k===-1)||(i===8&&k===1))
   const rail=park&&((i===2&&k===-1)||(i===5&&k===1)||(i===9&&k===-1))
   if(fun||rail){
    for(let j=0;j<6;j++){
     const d=a+4+j*8,x=cx(d)
     // Low beds and kiosks flank the plaza between the rides.
     const flower=group(g,x+k*12.63,0,-d)
     cyl(flower,white,0,.22,0,1.45,1.3,.44,8)
     cyl(flower,0x3ab36c,0,.5,0,1.38,1.38,.18,8)
     for(let n=0;n<5;n++){
      const angle=n*turn/5
      stone(flower,n%2?red:amber,.74*sin(angle),.83,.74*cos(angle),.48,.5,.51)
     }
     if(j!==0&&j!==5)continue
     const booth=group(g,x+k*18.9,0,-d)
     box(booth,white,0,1.4,0,5.5,2.88,4.5)
     box(booth,night,0,1.62,0,5.57,1.29,4.56)
     for(const n of sides)for(const m of sides)
      box(booth,red,n*2.5,1.5,m*2,.69,3,.73)
     for(let n=-4;n<=4;n++)
      box(booth,n%2?white:red,n*.72,3.01,0,.721,.64,5.92)
     box(booth,amber,0,3.49,0,6.75,.33,6.21)
    }
   }
   if(fun)wheel(parent,g,a+22,k)
   else if(rail)coaster(g,a,k)
   else for(let j=0;j<3;j++){
    const d=a+8+j*16
    if(campus&&(i+j+k)%3===0){
     lab(g,d,k,(i+j)%2)
     continue
    }
    const h=8+26*rnd()+(i===0?8:0),w=8+rnd()*4
    const edge=Math.max(k*cx(d-8),k*cx(d),k*cx(d+8))
    tower(g,glass,k*(edge+10.5+w/2),d,w,14,h,true)
   }
   for(let j=0;j<2;j++){
    const d=a+11+j*24
    tower(g,glass,k*(41+8*rnd()),d,15,18,rnd()*42+14,false)
   }
  }
  glass.finish()
 }
 function reservoir(parent,g,a,i){
  for(const side of sides){
   const d=a+24+side*11
   // Distant overlapping ridgelines and a distinct waterline around each skerry.
   const hill=shape('ridge-flight',()=>new T.IcosahedronGeometry(1,1))
   mesh(g,hill,0x417f73,cx(d)+side*68,-5,-d).scale.set(31,18+rnd()*19,41)
   for(let j=0;j<4;j++){
    const x=cx(d)+side*(34+7*rnd()),z=-d-j*13
    mesh(g,hill,0x73ab67,x,-2,z).scale.set(13,7+rnd()*5,18)
    for(const n of [-1,1])stone(g,0x4d8651,x-11*side,1.19,z+3*n,4,3.92,6)
   }
   const bank=group(g,cx(d)+side*(19+4*rnd()),0,-d)
   for(const [color,y,r,h] of [[0x9cf0ef,.012,8.04,.08],[0xa29d82,.2,7.52,.45],[0x81c74b,.59,7,.44]])
    cyl(bank,color,0,y,0,r-.76,r,h,12).scale.z=1.23
   for(let j=0;j<10;j++){
    const x=3.87*cos(j*2.4),z=4.36*sin(j*2.4)
    tree(bank,x,z,1.14+1.22*rnd())
    stone(bank,j%2?0x84c23a:0x478347,x*1.31,.82,z*1.31,1.54,.83,1.32)
    stone(bank,j%2?0x876953:0x796e68,x*1.77,.24,z*1.81,.8+rnd(),.63,.95)
   }
   if(i%3===0){
    cyl(bank,white,0,4,0,1.12,1.89,8,12)
    cyl(bank,red,0,6,0,1.4,1.55,1.51,12)
    cyl(bank,night,0,8,0,1.86,1.76,.53,12)
    cyl(bank,0xffd373,0,9,0,1.14,1.14,1.6,12)
    cyl(bank,red,0,10.24,0,.03,1.89,1.26,12)
   }
   if(i%3===1){
    const dam=group(g,cx(a+24)+side*30,0,-a-24)
    dam.rotation.y=-side*.43
    box(dam,0x8fa6b1,0,3.4,0,29,6.85,3.8)
    box(dam,white,0,7,0,30,.42,4.25)
    for(let j=-3;j<=3;j++){
     box(dam,steel,j*4,3.3,2.12,3.43,5.83,.6)
     box(dam,white,j*4+1.8,3.5,2.5,.56,7,1.82)
     box(dam,blue,j*4,7.67,0,1.96,1.32,2.74)
     box(dam,night,j*4,7.74,1.44,1.72,.53,.12)
     box(dam,0x5bc8f2,j*4,1.94,3.03,3.27,4.36,.24).rotation.x=-.38
     stone(dam,white,j*4,.064,4.37,2.32,.51,1.79)
    }
   }
   for(let j=0;j<6;j++){
    const n=a+8*j
    const x=cx(n)+side*8.27
    cyl(g,red,x,.23,-n,.16,.36,.56,7)
    cyl(g,white,x,.39,-n,.224,.238,.12,7)
   }
  }
  for(let j=0;j<3;j++){
   const d=a+6+4*j,side=(a%96===0?1:-1)
   const egret=group(parent,cx(d)+side*(10+2*j),3+1.51*j,-d)
   egret.rotation.y=side*.6
   const body=group(egret)
   orb(body,white,0,0,0,.17,.18,.42)
   bar(body,white,[0,0,-.21],[0,.2,-.66],.098)
   orb(body,white,0,.2,-.68,.13,.13,.18)
   cyl(body,amber,0,.2,-.94,.012,.066,.32,6).rotation.x=-PI/2
   batch(body)
   for(const s of sides){
    const wing=group(egret)
    stone(wing,white,.47*s,.07,.11,.62,.099,.27)
    stone(wing,white,.86*s,.06,.26,.48,.083,.18)
    batch(wing)
    motion.push((_,t)=>wing.rotation.z=s*sin(4*t+j)*.47)
   }
  }
 }
 function planet(parent,x,y,d,r,variant){
  const giant=variant%2===0
  const map=paintedMap(512,256,(p,w,h)=>{
   const tones=giant?[['#ffd384','#e07e58','#ffae6a','#fff5a9','#ffdda0'],['#60a9ef','#3475ef','#dadffc','#a9f7ff','#4dd7eb']][variant/2]:
    ['#6e87b0','#4a5296','#9087d4','#57599a']
   p.fillStyle=tones[0];p.fillRect(0,0,w,h)
   if(giant){
    for(let i=0;i<28;i++){
     p.fillStyle=tones[Math.floor(rnd()*tones.length)]
     p.beginPath()
     for(let j=0;j<=128;j++){
      const a=j*turn/128
      p.lineTo(j*4,i*10+2.8*cos(4*a+i*.36)+4*sin(2*a+i*.21)+1.8*cos(11*a+i*.36))
     }
     p.lineTo(w,h);p.lineTo(0,h);p.fill()
    }
   }else for(let j=0;j<270;j++){
    const u=w*rnd(),v=h*rnd(),a=1+19*rnd()**5
    for(const k of [0,1,2]){
     p.fillStyle=tones[2-k]
     p.beginPath();p.ellipse(u,v-k*a*.19,a,a*.72,0,0,turn);p.fill()
    }
   }
  })
  const globe=group(parent,x,y,-d)
  globe.scale.setScalar(r)
  globe.rotation.z=variant%3===0?.35:-.38
  const ball=mesh(globe,shape('sky-planet',()=>new T.SphereGeometry(1,40,24)),
   new T.MeshStandardMaterial({map,emissive:0x17132c,roughness:.89}))
  motion.push((_,t)=>ball.rotation.y=.05*t)
  if(!giant)return
  for(const [radius,w,color] of [[1.12,.065,white],[1.2,.33,variant?0x97edff:0xffd786],[1.58,.07,white]]){
   const band=mesh(globe,new T.RingGeometry(radius,radius+w,52),new T.MeshBasicMaterial({color,side:T.DoubleSide}))
   band.rotation.x=-1.33
  }
 }
 function orbit(parent,g,a,i){
  const side=i%2?1:-1
  if(i%3===1)planet(parent,side*24,18+sin(i)*5,a+26,14,i%4)
  if(i%3===2)planet(parent,side*34,-21,a+18,20,i%4===2?0:3)
  for(let j=0;j<28;j++){
   const d=a+rnd()*48,s=j%2?1:-1
   const r=.34+rnd()**3*4
   const rock=stone(g,[0x796493,0x8193c7,0x53457c][j%3],cx(d)+s*(12+r+32*rnd()),-22+rnd()*46,-d,r,r*.84,r*1.23)
   rock.rotation.x=i+j
  }
  const sat=group(parent,side*19,9+6*cos(i),-a-27)
  sat.rotation.z=.58*sin(i)
  cyl(sat,white,0,0,0,1.71,1.71,3.22,12).rotation.x=PI/2
  cyl(sat,amber,0,0,1.3,1.82,1.82,.49,12).rotation.x=PI/2
  cyl(sat,night,0,0,1.67,.84,.84,.32,12).rotation.x=PI/2
  bar(sat,steel,[-6,0,0],[6,0,0],.21)
  for(const k of sides){
   box(sat,0xc7f7ff,k*5.6,0,0,6.2,3.54,.22)
   for(let u=0;u<4;u++)for(let v=-1;v<=1;v++)
    box(sat,0x2856c4,k*(3.36+u*1.51),v*1.11,0,1.44,1.03,.26)
  }
  const dish=group(sat,0,1.54,0)
  dish.rotation.x=.71
  cyl(dish,white,0,1,0,1.78,.38,1,18)
  for(const k of sides)bar(dish,amber,[0,2.35,0],[1.58*k,1.5,0],.079)
  orb(dish,amber,0,2.41,0,.22,.34,.22)
  batch(sat)
  motion.push((_,t)=>sat.rotation.y=t*.22)
 }
 if(park)traffic()
 if(bay){
  const water=group(scene)
  const update=lakeWater(water,id,0)
  const lake=water.children[0]
  lake.geometry.scale(1.7,(length+190)/155,1)
  lake.position.z=-length/2
  motion.push((_,t)=>update(t))
 }
 if(space){
  const points=[]
  for(let i=0;i<3900;i++){
   const d=rnd()*(length+122)
   points.push(cx(d)+46*(rnd()-.5),54*(rnd()-.38),-d)
  }
  const stars=new T.BufferGeometry()
  stars.setAttribute('position',new T.Float32BufferAttribute(points,3))
  scene.add(new T.Points(stars,new T.PointsMaterial({color:0xb8eeff,size:.071,transparent:true,opacity:.79})))
 }
 // 48 metres per static batch; visibility only changes at section edges.
 for(let a=-48;a<length+124;a+=48){
  const root=group(scene),g=group(root),i=a/48
  if(space)orbit(root,g,a,i)
  else if(bay)reservoir(root,g,a,i)
  else district(root,g,a,i)
  const m=batch(g)
  m.receiveShadow=m.castShadow=!space
  sections.push({a,root})
 }
 return (s,t)=>{
  for(const {a,root} of sections)root.visible=s.d>a-137&&s.d<a+83
  for(const update of motion)update(s,t)
 }
}
