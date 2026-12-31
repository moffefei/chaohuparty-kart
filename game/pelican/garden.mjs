function gardens(scene,id,state){
 const base=group(scene),floor=group(base),updates=[]
 const {mode,platforms=[]}=state.level, water=mode==='kayak'
 const sky=id===9?0x0d1234:id===6?0x263854:id===2?0x1379a0:id===4?0xffdab4:0x9ee4fb
 scene.background=new T.Color(sky)
 scene.fog=new T.Fog(sky,id===2?12:21,id===2?52:68)
 const hemi=new T.HemisphereLight(id===2?0xb5faff:0xfff9e9,0x98b9ea,1.82)
 const sun=new T.DirectionalLight(id===2?0xbffbff:0xfff2dd,2.14)
 sun.position.set(-12,29,6)
 sun.target.position.set(0,0,-10)
 sun.castShadow=true
 sun.shadow.mapSize.set(1024,1024)
 Object.assign(sun.shadow.camera,{left:-23,right:23,top:23,bottom:-23,near:1,far:70})
 sun.shadow.bias=-.00045;sun.shadow.normalBias=.026
 scene.add(hemi,sun,sun.target)
 const move=id<5?heritage(base,id):future(base,id)
 const ground=water?0:id===5?-3:-1.5
 const plant=(x,y,z,seed)=>{
  const size=.5+.25*(1+Math.sin(seed*22))
  for(let i=0;i<4;i++){
   const t=i*2.4
   orb(floor,i%2?0x218d59:0x50b965,x+.18*Math.cos(t),y+.06,z+.18*Math.sin(t),size*.255,.21,.23)
  }
  for(let i=0;i<5;i++){
   const t=i*Math.PI*.4
   orb(floor,seed%2?0xfffbdf:0xff8361,x+.12*Math.cos(t),y+.39,z+.12*Math.sin(t),.11,.092,.112)
  }
  orb(floor,0xffb01a,x,y+.43,z,.087,.095,.087)
 }
 if(![6,9].includes(id)){
  const surface=id===2?0x259698:id===5?0x69b984:id===8?0x416094:0x20afd1
  box(floor,surface,0,ground-.18,-9,168,.35,155)
  for(let i=0;i<390;i++){
   const x=29*Math.cos(i*64.715),z=19-61*((i*1.618)%1)
   if(id===2){
    orb(floor,i%2?0x37adb3:0x57c5ad,x,ground,z,.3+.25*Math.cos(i),.09,.19)
   }else if(id===5){
    if(i%3===0)box(floor,i%2?0xc3db87:0x3ead79,x,ground+.01,z,1.5,.03,1.9)
   }else{
    box(floor,i%3?0x65ddec:0xbffcff,x,ground,z,.44+.4*Math.sin(i),.03,.04+.07*(i%2))
   }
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
  const tint=id===6?0xc7dcdf:id===8?0xb9e2f5:road?0xeea36d:id===7?0x76c876:i%2?0x8ed05b:0x9bda58
  slab(floor,edge,x,h-.24,z,w-.17,h+1.95,d-.17)
  slab(floor,city?0x33e5fb:road?0xffefd4:0x499c56,x,h-.14,z,w-.05,.34,d-.05)
  slab(floor,tint,x,h,z,w,.23,d)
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
   for(const k of [-1,1]){
    box(floor,0xffefd9,x+k*(w*.5-.41),h+.016,z,.12,.02,d-.88)
    for(let m=0;m<3;m++){
     const zz=z+(m-1)*(d-.9)*.49
     cyl(floor,0xff5620,x+k*(w*.5-.32),h+.38,zz,.093,.15,.77,8)
     cyl(floor,0xffffff,x+k*(w*.5-.32),h+.52,zz,.126,.126,.17,8)
    }
   }
   for(let m=0;m<d-1;m+=1.5)box(floor,0xffefdc,x,h+.016,z+d*.5-.8-m,.12,.02,.79)
  }else{
   // Inlaid stone trail, low peony borders and stratified ledges.
   const path=id===3?0xe3c39e:0xdec592
   for(let k=0;k<d-1;k+=.94){
    const xx=x+.49*Math.sin(k*.6+i),zz=z+d/2-.61-k
    cyl(floor,path,xx,h+.013,zz,.57,.57,.04,7).scale.set(1.48,.04,.72)
    cyl(floor,0xe6d2aa,xx+1,h+.01,zz+.062,.3,.32,.04,6)
   }
   for(const side of [-1,1]){
    const xx=x+side*(w*.5-.42)
    for(let k=0;k<d-1;k+=1.34){
     const zz=z-d*.5+.56+k
     if(floorAt(state.level,xx,zz)!==h)continue
     if(k<1||k>d-2.5)plant(xx,h,zz,i+side)
     else for(let j=0;j<4;j++)orb(floor,j%2?0x5bae38:0x75ba35,xx+.18*Math.sin(j),h+.06,zz+.13*j,.08,.124+.074*Math.sin(j),.07).rotation.z=.73*Math.sin(j)
    }
    for(let k=0;k<w-1;k+=1.28){
     const xx=x-w*.5+.8+k
     orb(floor,0xcd9b62,xx,h-.88,z+side*(d*.5-.12),.61,.26,.25)
    }
   }
  }
 }
 if(id===0||id===3||id===7){
  for(const [k,s] of [-1,1].entries()){
   const x=5.6*s,h=floorAt(state.level,x,4)
   cyl(floor,0x835030,x,h+1,4,.18,.27,2,9)
   for(let j=0;j<6;j++){
    const a=j*2.4
    orb(floor,[0x1a9866,0x51b635,0x91cb39][j%3],x+.51*Math.sin(a),h+2+.19*j,4+.45*Math.cos(a),.81,.74,.78)
   }
  }
 }
 const marker=group(base)
 if(platforms.length&&id!==6&&id!==7){
  const banner=sign(marker,state.level.name,-3.6,1.26,2.8,2.92,.94,'#174875','#fff3b4')
  banner.rotation.y=.26
  cyl(marker,0x83401f,-3.6,.44,2.71,.09,.13,.96,8)
 }
 for(const a of state.bubbles){
  for(let i=0;i<12;i++){
   const bubble=orb(base,0x8bf8ff,a.x+.6*Math.cos(i*2.4),0,a.z+.6*Math.sin(i*2.4),.075,.085,.075)
   updates.push(t=>{bubble.position.y=(i*.73+t*1.4)%8-1})
  }
  ring(floor,0x46fff1,a.x,-.8,a.z,1,.09).rotation.x=Math.PI/2
 }
 for(const a of state.springs){
  cyl(floor,0x086bae,a.x,a.y+.04,a.z,1.06,1.14,.1)
  for(let i=0;i<3;i++){
   const o=ring(base,0x2ff8ff,a.x,a.y+.1,a.z,.91,.056)
   o.rotation.x=Math.PI/2
   updates.push(t=>{const f=(t*1.5+i/3)%1;o.position.y=a.y+.12+f*1.15;o.scale.setScalar(1-f*.67)})
  }
 }
 for(const g of [...state.gems,state.gate]){
  if(state.flying||water){
   for(const s of [-1,1]){
    if(water){
     cyl(floor,0xff4c29,g.x+2*s,.21,g.z,.173,.371,.63,10)
     cyl(floor,0xffffff,g.x+2*s,.49,g.z,.18,.245,.19,10)
    }else{
     for(let i=0;i<g.y+1;i+=.56)orb(floor,0xa9faff,g.x,-.4+i,g.z,.045,.136,.045)
    }
   }
  }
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
 return (t,title)=>{marker.visible=!title;move(t);for(const update of updates)update(t)}
}
