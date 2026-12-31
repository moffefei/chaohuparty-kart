function gardens(scene,id,state){
 const base=group(scene),floor=group(base),updates=[]
 const {mode,platforms=[]}=state.level, water=mode==='kayak'
 const sky=id===9?0x0d1234:id===6?0x263854:id===2?0x1379a0:id===4?0xffdab4:0x9ee4fb
 scene.background=new T.Color(sky)
 scene.fog=new T.Fog(sky,id===2?12:21,id===2?52:68)
 const hemi=new T.HemisphereLight(id===2?0x99f4ff:0xe4f1ff,id===2?0x447ba6:0xa39ac6,id===9?.98:1.38)
 const sun=new T.DirectionalLight(id===2?0xc8ffff:id===6?0xfff7f1:0xffedcf,id===2?2.2:2.48)
 sun.position.set(-15,24,3)
 const rim=new T.DirectionalLight(id===9?0x5aceff:id===6?0x8ed5ff:0xfff2d4,id===9?2.3:.96)
 rim.position.set(5,5,-17)
 sun.target.position.set(0,0,-10)
 sun.castShadow=true
 sun.shadow.mapSize.set(1024,1024)
 Object.assign(sun.shadow.camera,{left:-21,right:21,top:20,bottom:-20,near:1,far:62})
 sun.shadow.bias=-.00023;sun.shadow.normalBias=.023;sun.shadow.radius=2.25
 scene.add(hemi,sun,sun.target,rim)
 const background=group(base)
 const move=id<5?heritage(background,id,state):future(background,id)
 const ground=water?0:id===5?-3:-1.5
 const terrace=hillside(base,floor,id,state)
 if([0,1,2,3,4,7].includes(id))updates.push(lakeWater(scene,id,ground,state.hero))
 if(id===5||id===8){
  box(floor,id===5?0x69b984:0x416094,0,ground-.18,-9,168,.35,155)
  if(id===5)for(let i=0;i<130;i++){
   const x=29*Math.cos(i*64.715),z=19-61*((i*1.618)%1)
   box(floor,i%2?0xc3db87:0x3ead79,x,ground+.01,z,1.5,.03,1.9)
  }
 }
 if(id===9||id===2||id===5){
  const v=[]
  for(let i=0;i<(id===9?1900:235);i++){
   const a=i*71.1,b=i*.49
   v.push(29*Math.sin(a)*Math.cos(b),15*Math.sin(b)+4,28*Math.cos(a)-12)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(v,3))
  const particles=new T.Points(g,new T.PointsMaterial({color:0xe3faff,size:id===2?.095:.108,transparent:true,opacity:.79}))
  scene.add(particles)
  updates.push(t=>particles.position.y=.65*Math.sin(t*.6))
 }
 if(id===9){
  for(let i=0;i<14;i++){
   const x=11*Math.sin(i*1.7),z=8-i*2.4
   const r=.45+.32*Math.cos(i)
   mesh(floor,new T.IcosahedronGeometry(r),0x605ba9,x,-3.6,z)
  }
 }
 for(const [i,[x,z,h,w,d]] of platforms.entries()){
  const city=id===8||id===6,road=id===1
  const edge=city?0x4164ac:road?0xe7c489:0xba8457
  slab(floor,edge,x,h-.24,z,w-.17,road?.36:h+1.95,d-.17)
  slab(floor,city?0x33e5fb:road?0xffefd4:0x499c56,x,h-.14,z,w-.05,.34,d-.05)
  terrace(platforms[i],i)
  // The cover looks back across the lake. Render just the foothill there.
  if(id===0&&i===0){
   const start=group(base)
   start.add(...floor.children)
   batch(start)
  }
  if(city){
   for(let k=-Math.floor(d/4);k<=Math.floor(d/4);k++)box(floor,0x94b9d4,x,h+.009,z+k*1.82,w-.7,.01,.026)
   for(let k=-1;k<=1;k++){
    box(floor,id===6?0x98b3be:0xf2fbff,x+k*w/3,h+.009,z,.029,.012,d-.44)
   }
   if(id===6)for(const k of [-1,1]){
    box(floor,0xe43b4e,k*7.79,.015,-8,.19,.04,34.8)
    box(floor,0xffc43d,k*8.18,.015,-8,.215,.04,34.8)
    for(let j=0;j<7;j++){
     cyl(floor,0xbad3db,7.34*k,1.13,5-j*5,.22,.22,2.22)
     cyl(floor,0xdb3943,7.34*k,2.26,5-j*5,.28,.28,.24)
    }
   }
   else for(const k of [-1,1])box(floor,0x00acd9,x+k*(w*.5-.29),h+.016,z,.12,.02,d-.93)
  }else if(road){
   // Two open spans under the jump, with stone piers at the waterline.
   for(const end of [-1,1]){
    const zz=z+end*(d*.5-.75),rise=h+1.19,span=(w-1.75)/2
    for(const k of [-1,0,1]){
     cyl(floor,0x648191,x+span*k,-1.67+rise/2,zz,.32,.4,rise,8)
     cyl(floor,0xabb6bb,x+span*k,-1.4,zz,.43,.46,.29,8)
    }
    const arch=new T.Shape()
    arch.moveTo(0,0);arch.lineTo(span,0);arch.lineTo(span,-rise)
    arch.bezierCurveTo(span,-.04,0,-.04,0,-rise)
    arch.closePath()
    const stone=new T.ExtrudeGeometry(arch,{depth:.49,bevelEnabled:false,curveSegments:14})
    for(const k of [-1,0])mesh(floor,stone,0xe1c99c,x+span*k,h-.54,zz-.245)
   }
   for(const k of [-1,1]){
    box(floor,0xffefd9,x+k*(w*.5-.41),h+.016,z,.12,.02,d-.88)
    for(let m=0;m<3;m++){
     const zz=z+(m-1)*(d-.9)*.49
     cyl(floor,0xff5620,x+k*(w*.5-.32),h+.38,zz,.093,.15,.77,8)
     cyl(floor,0xffffff,x+k*(w*.5-.32),h+.52,zz,.126,.126,.17,8)
    }
   }
   for(let m=0;m<d-1;m+=1.5)box(floor,0xffefdc,x,h+.016,z+d*.5-.8-m,.12,.02,.79)
  }
 }
 const vista=id===0?overlook(scene):null
 const marker=group(base)
 if(platforms.length&&id!==6&&id!==7){
  const label=group(marker,-3.18,1.24,2.86)
  label.rotation.y=.23
  const frame=group(label)
  box(frame,0x743d22,0,0,-.08,3.06,1.055,.162)
  for(const k of [-1,1]){
   cyl(frame,0x8d4c27,.99*k,-.802,-.089,.078,.11,.948,8)
   box(frame,0xe3a751,0,k*.488,.009,3.09,.074,.096)
   for(const j of [-1,1])orb(frame,0xffce64,k*1.348,j*.327,.043,.042,.042,.037)
  }
  batch(frame)
  sign(label,state.level.name,0,0,.021,2.91,.921,'#103b61','#fff4ca')
 }
 if(state.bubbles.length){
  const column=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshStandardMaterial({
   roughness:.12,color:0xb2ffff,transparent:true,opacity:.76,depthWrite:false
  }),state.bubbles.length*18)
  column.frustumCulled=false
  column.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(column)
  const matrix=new T.Matrix4()
  for(const a of state.bubbles)ring(floor,0x46fff1,a.x,-.8,a.z,1,.09).rotation.x=Math.PI/2
  updates.push(t=>{
   let n=0
   for(const a of state.bubbles)for(let i=0;i<18;i++){
    const radius=.049+i%4*.024,angle=i*2.4+t*.56
    matrix.makeScale(radius,.95*radius,radius)
    matrix.setPosition(a.x+.58*Math.cos(angle),(i*.73+t*1.4)%8-1,a.z+.52*Math.sin(angle))
    column.setMatrixAt(n++,matrix)
   }
   column.instanceMatrix.needsUpdate=true
  })
 }
 for(const a of state.springs){
  cyl(floor,0x086bae,a.x,a.y+.04,a.z,1.06,1.14,.1)
  for(let i=0;i<3;i++){
   const o=ring(base,0x2ff8ff,a.x,a.y+.1,a.z,.91,.056)
   o.rotation.x=Math.PI/2
   updates.push(t=>{const f=(t*1.5+i/3)%1;o.position.y=a.y+.12+f*1.15;o.scale.setScalar(1-f*.67)})
  }
 }
 const gate=state.gate
 if(water)for(const side of [-1,1]){
  cyl(floor,0xff4c29,gate.x+2*side,.21,gate.z,.173,.371,.63,10)
  cyl(floor,0xffffff,gate.x+2*side,.49,gate.z,.18,.245,.19,10)
 }
 if(state.flying){
  for(let i=0;i<gate.y+1;i+=.56)orb(floor,0xa9faff,gate.x,-.4+i,gate.z,.045,.136,.045)
 }
 // Sky and glints are built locally and don't add network requests.
 if(![2,6,9].includes(id)){
  for(let i=0;i<10;i++){
   const cloud=group(floor,41*Math.sin(i*31),14+3*Math.sin(i),-42-i*3)
   for(let j=0;j<4;j++)orb(cloud,0xfffdf1,(j-1.5)*2.2,Math.sin(j),0,2.9,1.55,1.5)
  }
 }
 batch(floor)
 base.traverse(m=>{
  if(m.isMesh&&!m.material.map){m.receiveShadow=true;m.castShadow=true}
 })
 return (t,title)=>{
  if(vista){
   vista(title)
   floor.visible=background.visible=!title
   sun.position.set(-15,24,title?-20:3)
   rim.position.z=title?17:-17
  }
  marker.visible=!title
  if(!title)move(t)
  for(const update of updates)update(reduced.matches?0:t)
 }
}
