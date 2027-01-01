function chaseScene(scene,s,view){
 const c=s.c,{id,air,slide}=c
 const {PI,sin,cos}=Math
 const night=id===9||id===6,wet=id===2
 const gold=0xffb315,navy=0x0c2955,white=0xfff7db,red=0xec382b,cyan=0x38f7ff
 const sun=new T.DirectionalLight(wet?0xacffff:night?0xc9eaff:0xfff2d4,night?1.82:2.16)
 const bounce=new T.HemisphereLight(wet?0xaaffff:0xe0f6ff,night?0xb788de:0xb9a2a4,1.68)
 sun.castShadow=id!==9;sun.shadow.mapSize.set(1024,1024)
 Object.assign(sun.shadow.camera,{left:-22,right:22,bottom:-23,top:23,near:1,far:78})
 sun.shadow.bias=-.00032;sun.shadow.normalBias=.035
 scene.add(bounce,sun,sun.target)
 const backdrop=(c.deep?flumeScenery:air?airwayScenery:slide?flumeScenery:trailScenery)(scene,c)
 const road=[],sides=[-1,1]
 function part(d,x,y,beyond=0){
  const p=group(scene,c.cx(d)+x,c.base(d)+y,-d)
  road.push({d,p,beyond})
  return p
 }
 function bake(p){
  const m=batch(p)
  m.castShadow=m.receiveShadow=true
  return m
 }
 function chevron(parent,x,y,z,scale,tilt=0){
  const g=group(parent,x,y,z);g.rotation.x=tilt
  for(const k of sides)box(g,navy,k*scale*.459,0,0,scale*1.14,.35*scale,.058).rotation.z=-k*.55
 }
 const rampMap=c.ramps.length&&paintedMap(256,512,(ctx,w,h)=>{
  if(id===4){
   const sea=ctx.createLinearGradient(0,0,0,h)
   sea.addColorStop(0,'#e9ffff');sea.addColorStop(.26,'#50fbf2');sea.addColorStop(1,'#138fae')
   ctx.fillStyle=sea;ctx.fillRect(0,0,w,h)
   ctx.fillStyle='#efffff'
   for(let j=0;j<22;j++){
    ctx.beginPath()
    for(let i=0;i<=w;i+=4)ctx.lineTo(i,12+j*22+9*sin(.03*i+j)+2*cos(.123*i))
    ctx.lineWidth=j<6?7:3;ctx.strokeStyle='#ffffffa0';ctx.stroke()
   }
   return
  }
  ctx.fillStyle='#ffb30a';ctx.fillRect(0,0,w,h)
  for(const x of [6,244]){
   ctx.fillStyle='#fff6ca';ctx.fillRect(x,0,6,h)
  }
  for(let j=0;j<3;j++){
   ctx.beginPath()
   for(const [x,y] of [[28,96],[128,24],[228,96],[228,149],[128,78],[28,149]])
    ctx.lineTo(x,y+j*163)
   ctx.closePath();ctx.fillStyle='#15284b';ctx.fill()
  }
 })
 for(const r of c.ramps){
  // One continuous launch surface with texture coordinates following the
  // bank. Separate slices would expose their joins at grazing angles.
  const p=part(r.d,r.x,0),pos=[],uv=[],idx=[]
  if(id===4){
   const spray=group(p)
   for(let j=0;j<38;j++){
    const x=r.w*(j/18.5-1)
    orb(spray,j%4?0xdaffff:0x28ddea,x,c.bank(r.d,r.x+x)+1.58+.17*sin(j*2.37),.06,.188,.12+.12*(1+cos(j)),.296)
   }
   bake(spray)
  }
  const columns=12,rows=22
  for(let i=0;i<=rows;i++)for(let j=0;j<=columns;j++){
   const d=r.d-7+7*i/rows,x=(j/columns*2-1)*(r.w-.001)
   pos.push(c.cx(d)-c.cx(r.d)+x,c.base(d)-c.base(r.d)+chaseFloor(c,d,x+r.x)+.088,r.d-d)
   uv.push(j/columns,i/rows)
   if(i&&j){
    const k=i*(columns+1)+j
    idx.push(k-columns-2,k-columns-1,k,k-columns-2,k,k-1)
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx);g.computeVertexNormals()
  mesh(p,g,new T.MeshStandardMaterial({map:rampMap,side:T.DoubleSide})).receiveShadow=true
 }
 for(const g of c.hoops){
  const p=part(g.d,g.x,g.y)
  ring(p,navy,0,0,0,2.67,.226)
  ring(p,gold,0,0,.131,2.65,.166)
  for(let i=0;i<16;i++){
   const a=i*PI/8
   box(p,i%4?white:gold,2.68*cos(a),2.68*sin(a),.26,i%4?.186:.52,i%4?.18:.39,.128).rotation.z=a
  }
  bake(p)
  ring(p,new T.MeshBasicMaterial({color:0xffec81}),0,0,.044,2.405,.062)
 }
 function stripe(p,x,y,z,w){
  box(p,navy,x,y,z,w,.57,.32)
  for(let j=-w*.5+.34;j<w*.5-.07;j+=.69)
   box(p,gold,x+j,y,z+.168,.34,.54,.045).rotation.z=-.45
 }
 const encounter=encounters(scene,s,part,bake)
 for(const o of c.blocks){
  if(o.kind!=='bar'&&id!==5)continue
  const p=part(o.d,o.x,0)
  if(!air){
   const b=group(p,0,c.bank(o.d,o.x),0)
   b.rotation.z=Math.atan2(c.bank(o.d,o.x+1)-c.bank(o.d,o.x-1),2)
   if(id===0){
    bar(b,0x704225,[-o.w,.52,0],[o.w,.52,0],.578)
    for(const k of sides){
     bar(b,0xe2a252,[k*o.w,.52,0],[k*(o.w+.036),.52,0],.49)
     bar(b,0x904c2d,[k*.96,.6,0],[k*1.54,1.35,0],.19)
    }
   }else for(const k of sides){
    cyl(b,red,k*(o.w-.29),.65,0,.17,.32,1.3,10)
    cyl(b,white,k*(o.w-.29),.98,0,.23,.25,.196,10)
    box(b,navy,k*(o.w-.29),.074,0,.81,.152,.81)
   }
   stripe(b,0,.748,.469,2*o.w-.21)
   for(const k of sides)orb(b,red,k*(o.w-.44),1.124,.48,.162,.162,.16)
  }else if(o.kind==='crane'){
   for(const k of sides)for(const m of sides)box(p,gold,k*1.31,7.6,m*1.31,.332,15.2,.332)
   for(let j=0;j<5;j++)for(const k of sides){
    box(p,gold,0,3*j+.8,k*1.31,2.75,.21,.25)
    bar(p,gold,[-1.31,3*j,k*1.31],[1.31,3*j+3,k*1.31],.136)
    bar(p,gold,[k*1.31,3*j,-1.31],[k*1.31,3*j+3,1.31],.136)
   }
   box(p,gold,0,15.32,0,18,.72,2)
   box(p,navy,0,13,0,2.93,2.22,2.93)
   for(let i=0;i<3;i++)stripe(p,0,1.6+i*4.4,1.54,3.76)
  }else{
   const y=o.h+(o.kind==='over'?2.61:-2.61)
   box(p,0x38547b,0,y,0,21,5.2,2.1)
   box(p,0x2f96c7,0,y,.98,21,3.49,.42)
   for(let j=-9;j<10;j++)box(p,0xbddde3,j,y,1.236,.129,3.54,.22)
   for(const k of sides){
    box(p,0xdde5e9,0,y+1.85*k,1.11,21,.235,.33)
    box(p,0x577592,k*9.41,5,0,1.3,12,2.34)
   }
   stripe(p,0,o.h,1.29,18.8)
   for(const k of [-1,0,1])chevron(p,k*5,y,1.54,1.28,o.kind==='over'?PI:0)
  }
  bake(p)
 }
 const end=part(c.length,0,c.deep?1:air?18:0)
 if(c.deep)end.scale.y=1.52
 for(const k of sides){
  box(end,0x1765c8,7*k,3.28,0,.46,7.12,.57)
  for(let i=0;i<9;i++)box(end,i%2?white:red,7*k,.39+.72*i,.31,.49,.72,.081)
 }
 for(let i=0;i<24;i++)for(let j=0;j<2;j++)box(end,(i+j)%2?navy:white,(i-11.5)*.61,6.56+j*.6,0,.61,.61,.55)
 bake(end)
 const coinShape=new T.Shape()
 for(let i=0;i<10;i++){
  const r=i%2?.225:.476,a=i*PI/5
  coinShape[i?'lineTo':'moveTo'](r*sin(a),r*cos(a))
 }
 const polygon=new T.ExtrudeGeometry(coinShape,{depth:.112,bevelSize:.048,bevelThickness:.053,bevelSegments:2})
 const tokens=c.coins.map(o=>{
  const g=part(o.d,o.x,o.y)
  mesh(g,polygon,new T.MeshStandardMaterial({color:gold,emissive:0xf07402,emissiveIntensity:.58,roughness:.39}))
  ring(g,new T.MeshBasicMaterial({color:0xffed8c}),0,0,0,.589,.048)
  return g
 })
 const drive=chaseCraft(scene,c)
 // Each wing leaves a short ribbon in world space. Keep the most recent
 // positions on the actual rolling airframe so the trails stay attached.
 const ribbons=air&&!c.deep?sides.map(k=>{
  const length=24,verts=new T.BufferAttribute(new Float32Array(length*6),3)
  const g=new T.BufferGeometry(),tri=[],colors=[]
  for(let i=0;i<length;i++){
   for(let j=0;j<2;j++)colors.push(.56,.94,1,Math.pow(1-i/(length-1),1.6)*.78)
   const v=i*2
   if(i)tri.push(v-2,v-1,v,v-1,v+1,v)
  }
  verts.setUsage(T.DynamicDrawUsage)
  g.setAttribute('position',verts);g.setIndex(tri)
  g.setAttribute('color',new T.Float32BufferAttribute(colors,4))
  const line=mesh(scene,g,new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,vertexColors:true}))
  line.frustumCulled=false
  const point=new T.Vector3()
  let last=-1
  return (frame,t)=>{
   line.visible=t>0&&!s.ready
   if(!line.visible){last=-1;return}
   if(t===last)return
   const buf=verts.array
   buf.copyWithin(6,0,buf.length-6)
   for(const [j,edge] of sides.entries()){
    point.set(k*(id===9?.81:2.315)+edge*.052,id===9?.46:.635,id===9?1.15:-.26)
    frame.localToWorld(point).toArray(buf,3*j)
   }
   if(last<0||s.d<2)for(let i=1;i<length;i++)buf.copyWithin(i*6,0,6)
   verts.needsUpdate=true;last=t
  }
 }):[]
 const spray=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshBasicMaterial({transparent:true,opacity:.82,depthWrite:false}),80)
 const tmp=new T.Object3D(),color=new T.Color()
 spray.frustumCulled=false;scene.add(spray)
 spray.instanceMatrix.setUsage(T.DynamicDrawUsage)
 function wind(){
  spray.visible=!reduced.matches&&!s.ready&&!air&&(s.wet||s.splash>0||s.boost>0||s.impact>0)
  if(!spray.visible)return
  const isWater=s.wet||s.splash>0
  const n=isWater?80:34
  spray.count=n
  for(let i=0;i<n;i++){
   const v=(i*.618+s.time*(1.77+i%5*.098))%1,k=i%2?1:-1
   const r=isWater?.044+i%6*.012:.052
   const d=s.d-v*4.95
   const side=isWater?.53+v*(1.04+s.splash*1.59):.41+v*.49
   const arc=isWater?4*v*(1-v)*(.4+.12*(i%6)+s.splash*1.66):.31+v*.22
   tmp.position.set(c.cx(d)+s.x+k*side-s.vx*v*.24,c.base(d)+s.y+arc-s.vy*v*.14,-d)
   tmp.scale.setScalar(r*(1-v*.85));tmp.scale.z*=isWater?2:9
   tmp.rotation.set(0,-Math.atan2(c.cx(d+1)-c.cx(d-1),2),k*v)
   tmp.updateMatrix();spray.setMatrixAt(i,tmp.matrix)
   spray.setColorAt(i,color.setHex(isWater?i%3?white:cyan:i%2?gold:red))
  }
  spray.instanceMatrix.needsUpdate=spray.instanceColor.needsUpdate=true
 }
 return ()=>{
  const d=s.d,t=reduced.matches?0:s.time
  backdrop(s,t)
  encounter(t)
  for(const obj of road)obj.p.visible=obj.d+obj.beyond>d-1.22&&obj.d<d+122
  for(const [i,coin] of tokens.entries()){
   coin.visible&&=!c.coins[i].passed
   coin.rotation.y=.58*sin(t*4+i*.57)
  }
  const slope=Math.atan2(c.base(d+1)-c.base(d-1),2)
  const yaw=Math.atan2(c.cx(d+1)-c.cx(d-1),2)
  const tilt=s.ground?Math.atan2(c.bank(d,s.x+.5)-c.bank(d,s.x-.5),1):0
  const craft=drive(s,t,slope,yaw,tilt)
  for(const ribbon of ribbons)ribbon(craft,t)
  wind()
  const x=c.cx(d)+s.x,y=c.base(d)+s.y
  sun.target.position.set(x,y,-d-9)
  sun.position.set(x-12,y+26,-d+4)
  const narrow=Math.min(1,Math.max(0,(1.2-view.aspect)/.73))
  const back=c.deep?6.95+2.42*narrow:air?9+4.6*narrow:7.66+2.77*narrow
  const up=(c.deep?2.45:air?3.3:4.23)+narrow*1.16
  const ahead=air?14:10
  const fov=52+17*narrow+(!reduced.matches?4*Math.min(1,s.boost*2):0)
  if(view.fov!==fov){view.fov=fov;view.updateProjectionMatrix()}
  // Project the rider below the horizon even on steep downhills. A bend
  // affects the viewing direction without pushing a wing out of frame.
  const angle=Math.atan2(c.cx(d+ahead)-c.cx(d-back),ahead+back)
  const follow=air?0:Math.min(s.y*.37,1.17)
  const pitch=Math.atan2(c.base(d+ahead)-c.base(d-back),ahead+back)
  const centre=y+(air?0:.89)
  const lift=up-follow-back*pitch*.78
  view.position.set(x-sin(angle)*back-s.x*.062,centre+lift,-d+cos(angle)*back)
  const dip=Math.atan2(lift,back)-Math.atan((c.deep?.133:air?.225:.288)*Math.tan(fov*PI/360))
  view.rotation.set(-dip,-angle,0,'YXZ')
  if(!reduced.matches)view.rotateZ(-s.vx*(air?.007:.0024))
  renderer.render(scene,view)
 }
}
