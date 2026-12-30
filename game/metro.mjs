// The branch is entirely underground, physically separated from the karts.
// Trains move on the race clock, so stopping and switching cameras are safe.
function metroDepartures(time,station){
 const period=8
 const offset=16*(time-period*Math.floor(time/period))
 return [station+114-offset,station-14-offset]
}

export function makeMetro({start,end,ramp,floor}){
 const root=new T.Group(),cover=group(root),gates=[]
 const entry=start+ramp-12,exit=end-ramp+12,centre=(entry+exit)/2
 const ink=0x142842,steel=0x5d7792,pearl=0xfffdf5,scarlet=0xe22239
 const light=0xe4f4ff,stone=0xb8c9d5,warm=0xffbf38,glass=0x3171a2
 const red='#df142e',blueInk='#112c49'
 const lambert=new T.MeshLambertMaterial(),enamel=new T.MeshBasicMaterial()
 const dummy=new T.Object3D(),color=new T.Color()
 const point=(d,x,y)=>at(d,x/roadOffset(1)).setY(y)
 const parts=new Map()
 function brick(parent,d,x,y,w,h,l,c,turn=0,pitch=0){
  if(!parts.has(parent))parts.set(parent,[])
  dummy.position.copy(point(d,x,y));dummy.scale.set(w,h,l)
  dummy.rotation.set(pitch,yaw(d)+turn,0,'YXZ');dummy.updateMatrix()
  parts.get(parent).push([dummy.matrix.clone(),c])
 }
 function board(parent,material,x,y,z,w,h,angle=0){
  const face=mesh(parent,plane,material,x,y,z,w,h,1)
  face.rotation.y=angle
 }
 function sign(parent,d,x,y,mat,w,h,turn=0){
  const g=group(parent)
  g.position.copy(point(d,x,y));g.rotation.y=yaw(d)+turn
  brick(parent,d,x,y,w+.23,h+.23,.34,ink,turn)
  board(g,mat,0,0,.232,w,h)
 }
 function gantry(d){
  const g=group(root)
  gates.push({d,g})
  return g
 }
 function title(c,s,x,y,size,fill,w){
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=fill
  c.font='900 '+size+'px "PingFang SC", "Microsoft YaHei", sans-serif'
  c.fillText(s,x,y,w)
 }
 function disc(c,x,y,r,fill){
  c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=fill;c.fill()
 }
 const route=texture((c,w,h)=>{
  c.fillStyle='#fffef8';c.fillRect(0,0,w,h)
  c.fillStyle=red;c.fillRect(0,0,592,h)
  disc(c,122,128,94,'#fff')
  title(c,'1',122,134,161,red,164)
  title(c,'合肥地铁',404,96,81,'white',337)
  title(c,'HEFEI METRO',400,188,42,'white',334)
  c.fillStyle=red;c.fillRect(592,88,w-592,18)
  for(const [i,s] of ['万年埠','丙子铺','九联圩'].entries()){
   const x=758+307*i
   disc(c,x,97,35,blueInk);disc(c,x,97,24,'white')
   if(i===1)disc(c,x,97,15,red)
   title(c,s,x,187,76,i===1?red:blueInk,287)
  }
 },1536,256)
 const stop=texture((c,w,h)=>{
  c.fillStyle=red;c.fillRect(0,0,w,h)
  disc(c,130,128,96,'#fff')
  title(c,'1',130,133,164,red,162)
  title(c,'丙子铺站',540,96,129,'#fff',592)
  title(c,'BINGZIPU',536,202,48,'#fff',502)
 },870,256)
 const entrance=texture((c,w,h)=>{
  c.fillStyle=red;c.fillRect(0,0,w,h)
  disc(c,117,128,91,'#fff');title(c,'1',117,131,158,red,165)
  title(c,'合肥地铁 1 号线',720,98,121,'white',913)
  title(c,'HEFEI METRO    /    LINE 1',720,205,46,'white',899)
 },1240,256)
 // Extrude in short sections on the actual spline. The coping lines up
 // with the uncut ground above; the low racing barriers follow the ramp.
 function shell(parent){
  const positions=[],colors=[]
  function face(k,a,b,p,q){
   // Repeated points separate bands of solid colour on a continuous wall.
   if(a.pt===b.pt&&p.pt===q.pt)return
   for(const {pt,c} of [a,p,b,b,p,q]){
    positions.push(pt.x,pt.y,pt.z)
    color.setHex(c).multiplyScalar(k);colors.push(color.r,color.g,color.b)
   }
  }
  function extrude(from,to,profile){
   function sample(d){
    let last
    return profile(d).map(([x,y,c])=>{
     const pt=last&&x===last.x&&y===last.y?last.pt:point(d,x,y)
     last={x,y,c,pt}
     return last
    })
   }
   let row=sample(from)
   for(let d=from;d<to;d++){
    const next=sample(d+1),k=.87+.13*Math.cos((d-entry)*pi/6)
    for(let i=1;i<row.length;i++)face(k,row[i-1],row[i],next[i-1],next[i])
    row=next
   }
  }
  function finish(){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   parent.add(new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})))
  }
  return {extrude,finish}
 }
 const fixed=shell(root),roof=shell(cover)
 for(const j of [-1,1]){
  fixed.extrude(start,end,d=>{
   const y=altitude(d)
   return [[j*10.04,y-.15,ink],[j*10.04,y+.23,steel],[j*10.04,y+.31,light],
    [j*10.04,y+.62,scarlet],[j*10.04,y+.73,pearl],[j*10.62,y+.73,stone],[j*10.62,y-.19,steel]]
  })
  for(const [a,b] of [[start,entry],[exit,end]]){
   fixed.extrude(a,b,d=>{
    const y=altitude(d),h=baseAltitude(d)+1.08
    return [[j*10.32,y+.44,steel],[j*10.32,h-.38,0xc9dbe7],[j*10.32,h-.13,scarlet],
      [j*10.32,h,pearl],[j*11.12,h,light],[j*11.12,h-1.46,steel]]
   })
   for(let d=a+1;d<b;d+=4){
    const y=altitude(d),h=baseAltitude(d)+1.07
    brick(root,d,j*10.28,(h+y)/2,.19,h-y,.17,0x8699b1)
    if(h-y<2.65)continue
    brick(root,d,j*10.14,y+1.72,.14,.16,2.94,pearl,0,incline(d))
    brick(root,d,j*10.17,y+1.99,.1,.18,3.95,scarlet,0,incline(d))
   }
  }
 }
 // Left: the running tunnel. Right: a lit platform with tiled piers,
 // platform screen doors and a tactile yellow strip.
 fixed.extrude(entry,exit,()=>[
  [-19,floor+11.7,ink],[-19,floor+6.8,0x203b58],[-19,floor+6.8,scarlet],[-19,floor+5.8,scarlet],
  [-19,floor+5.8,glass],[-19,floor,ink],[-19,floor,0x313951],[-10.1,floor,0x313951]
 ])
 fixed.extrude(entry,exit,()=>[
  [10.1,floor-.09,steel],[10.1,floor+.95,stone],[10.83,floor+.95,pearl],[10.83,floor+.95,warm],
  [11.27,floor+.95,warm],[11.27,floor+.95,pearl],[16.94,floor+.95,stone],[16.94,floor+2,ink],
  [16.94,floor+6,glass],[16.94,floor+6.68,scarlet],
  [16.94,floor+7.3,light],[16.94,floor+11.7,steel]
 ])
 roof.extrude(entry,exit,()=>[
  [-19.05,floor+11.56,0x14283f],[-10,floor+11.56,0x344c68],[0,floor+11.56,0x1d334e],
  [17,floor+11.56,0x40576d]
 ])
 roof.extrude(entry,exit,d=>[[-10.55,baseAltitude(d)-.05,0x90bd4c],[10.55,baseAltitude(d)-.05,0x90bd4c]])
 const track=-13.94
 for(let d=entry+2;d<exit;d+=4){
  for(const j of [-1,1]){
   brick(root,d,track+1.02*j,floor+.2,.23,.16,4.1,stone)
   brick(root,d,10.23*j,floor+1.25,.12,.13,4.08,steel)
   brick(root,d,10.23*j,floor+.94,.14,.72,.11,ink)
   brick(root,d,j*10.29,floor+6.74,.35,.87,4.07,scarlet)
   brick(root,d,j*10.27,floor+6.26,.43,.13,4.08,pearl)
   brick(cover,d,j*8.82,floor+11.22,1.82,.46,4.08,steel)
   brick(cover,d,j*8.82,floor+10.96,1.13,.15,3.74,light)
   brick(cover,d,j*3.48,floor+11.36,.39,.24,4.06,pearl)
  }
  for(let k=-1;k<=1;k++)brick(root,d+k*1.33,track,floor+.08,3.91,.17,.47,steel)
  brick(root,d,-18.86,floor+2.91,.21,5.83,.23,steel)
  brick(root,d,-18.84,floor+5.58,.31,.18,3.18,light)
  brick(root,d,16.24,floor+3.52,.22,5.16,4.06,glass)
  brick(root,d,15.96,floor+1.61,.35,1.33,4.06,steel)
  brick(root,d,15.96,floor+5.53,.35,.29,4.06,ink)
  brick(root,d,15.82,floor+3.49,1.1,5.15,.36,ink)
  brick(root,d,15.59,floor+3.49,.76,4.85,.23,0x7798b1)
  brick(root,d,15.95,floor+3.43,.12,.36,4.06,pearl)
  brick(root,d,15.87,floor+3.11,.1,.2,4.07,scarlet)
  brick(root,d,13.5,floor+6.73,6.36,.88,4.1,0x334964)
  brick(root,d,13.5,floor+6.28,1,.18,3.67,pearl)
 }
 for(let d=entry+8;d<exit;d+=12){
  brick(cover,d,0,floor+11.29,20.65,.42,.47,0x597087)
  brick(root,d,-10.96,floor+8.62,1.56,5.7,.75,0x334963)
  brick(root,d,11.34,floor+5.85,1.62,10.89,1.64,stone)
  brick(root,d,10.5,floor+5.87,.18,10.86,.68,pearl)
  brick(root,d,11.34,floor+3.2,1.81,.47,1.76,scarlet)
  brick(root,d,11.34,floor+1.14,1.85,.68,1.86,steel)
  if((d-entry)%24===8&&d+12<exit){
   sign(root,d+8,11.9,floor+4.45,stop,5.75,1.72,-1.18)
   brick(root,d+8,11.9,floor+5.92,.18,1.21,.18,ink)
  }
 }
 // At both ends the rail continues into dark side bores. The race lane
 // stays between full-height jambs and emerges through a separate mouth.
 for(const d of [entry,exit]){
  brick(root,d,-14.73,floor+5.2,8.98,12.8,.61,0x091423)
  brick(root,d,13.66,floor+5.2,6.87,12.8,.61,0x284760)
  for(const j of [-1,1]){
   brick(root,d,j*10.68,floor+5.95,.88,12.36,1.85,steel)
   brick(root,d,j*10.17,floor+5.88,.19,11.98,1.28,scarlet)
   brick(root,d,j*10.05,floor+5.88,.09,11.48,.67,pearl)
  }
  const g=gantry(d)
  brick(g,d,0,floor+12.18,21.45,2.16,2.47,steel)
  brick(g,d,0,floor+14.36,22.53,2.37,2.52,0xeaf2fc)
  brick(g,d,0,floor+15.58,22.74,.39,2.65,scarlet)
  brick(g,d,0,floor+11.18,20.52,.42,2.6,light)
  if(d===entry)sign(g,entry-1.48,0,floor+12.9,entrance,17.82,3.68)
 }
 for(const d of [entry+46,exit-30]){
  const g=gantry(d)
  brick(g,d+.31,0,floor+7.07,20.72,.42,.38,ink)
  sign(g,d,0,floor+7.47,route,18,3)
 }
 fixed.finish();roof.finish()
 for(const [parent,rows] of parts){
  const m=new T.InstancedMesh(cube,enamel,rows.length)
  rows.forEach(([matrix,c],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,color.setHex(c))})
  parent.add(m)
 }
 // Cut the roof further ahead for high pack cameras. Each gantry can
 // then stay in view until the lead kart approaches it, lettering intact.
 const cut={value:new T.Vector4(0,0,0,1)}
 cover.traverse(obj=>{
  if(!obj.isMesh)return
  obj.material=obj.material.clone()
  obj.material.onBeforeCompile=shader=>{
   shader.uniforms.metroCut=cut
   shader.vertexShader='uniform vec4 metroCut;varying float front;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    vec4 pt=vec4(transformed,1.);
    #ifdef USE_INSTANCING
     pt=instanceMatrix*pt;
    #endif
    front=dot(metroCut,modelMatrix*pt);`)
   shader.fragmentShader='varying float front;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',
    '#include <clipping_planes_fragment>\nif(front<0.)discard;')
  }
 })
 // Each carriage is posed as a rigid body between its two bogies.
 const sidePanel=texture((c,w,h)=>{
  c.fillStyle='#fcfcf7';c.fillRect(0,0,w,h)
  const windows=c.createLinearGradient(0,35,0,178)
  windows.addColorStop(0,'#082239');windows.addColorStop(.58,'#4493be');windows.addColorStop(1,'#173d61')
  c.fillStyle=red;c.fillRect(0,177,w,49);c.fillRect(0,0,w,13)
  for(let i=0;i<3;i++){
   const x=34+i*334
   c.lineWidth=4;c.strokeStyle=blueInk;c.strokeRect(x,22,123,h-23)
   for(let j=0;j<2;j++){
    c.fillStyle=windows;c.fillRect(x+9+j*61,41,45,102)
   }
   c.fillStyle=blueInk;c.fillRect(x+60,22,4,h-22)
   c.fillStyle=windows;c.fillRect(x+140,32,178,126)
   c.fillStyle='#66889b';c.fillRect(x+144,38,170,9)
   // Racing fans ride along too. The duck bills and caps echo the stands.
   for(const j of [0,1]){
    const mid=x+182+j*88,y=109+(i+j)%2*7
    disc(c,mid,y+3,32,'#fff8de')
    disc(c,mid,y-19,27,['#ffb718','#eb334d','#1dc1c5'][i])
    c.fillRect(mid-31,y-20,62,6)
    for(const k of [-1,1])disc(c,mid+13*k,y+3,4,blueInk)
    c.fillStyle='#ff9927';c.beginPath();c.ellipse(mid,y+17,23,8,0,0,TAU);c.fill()
   }
   c.fillStyle=blueInk;c.fillRect(x+225,32,6,126)
   c.fillStyle='#cceaff4f'
   c.beginPath();c.moveTo(x+202,32);c.lineTo(x+224,32);c.lineTo(x+174,158);c.lineTo(x+152,158);c.fill()
   disc(c,x+266,201,21,'white');title(c,'1',x+266,203,37,red,40)
  }
 },1024,288)
 const cab=texture((c,w,h)=>{
  c.fillStyle=blueInk;c.fillRect(0,0,w,h)
  title(c,'九联圩',w/2,38,49,'#ffdf55',w-48)
  const reflection=c.createLinearGradient(0,72,w,h*.75)
  reflection.addColorStop(0,'#7899ae');reflection.addColorStop(.49,'#254964');reflection.addColorStop(.51,'#16314d');reflection.addColorStop(1,'#476987')
  c.fillStyle=reflection;c.fillRect(12,72,w-24,h-138)
  c.fillStyle=red;c.fillRect(0,h-57,w,57)
  for(const x of [49,w-49])disc(c,x,h-32,19,'white')
 },384,352)
 const coach=new RoundedBoxGeometry(3.6,3.69,10.8,2,.33)
 const prototypes=[]
 function car(end){
  const g=new T.Group()
  g.add(new T.Mesh(coach,lambert))
  for(const j of [-1,1]){
   board(g,sidePanel,j*1.804,.04,0,10.27,3.04,j*pi/2)
   box(g,ink,0,-2.13,j*3.46,3,.87,2.1)
   box(g,steel,0,1.88,j*2.87,2.4,.26,3.4)
  }
  box(g,steel,0,-1.81,0,2.95,.49,9.36)
  if(end!==-1)box(g,ink,0,-.23,-5.59,2.4,3.06,1.24)
  if(end)board(g,cab,0,.02,end*5.406,3.04,2.84,end===1?0:pi)
  g.updateMatrixWorld(true)
  const pieces=[]
  g.traverse(o=>{
   if(!o.isMesh)return
   const material=o.material,shape=o.geometry
   let target=prototypes.find(p=>p.shape===shape&&p.material===material)
   if(!target){
    target={material,shape,slots:0}
    prototypes.push(target)
   }
   // Two trains share the underground stretch.
   target.slots+=end?2:8
   pieces.push({target,local:o.matrixWorld.clone()})
  })
  return pieces
 }
 const first=car(1),middle=car(0),last=car(-1)
 for(const p of prototypes){
  const m=p.mesh=new T.InstancedMesh(p.shape,p.material,p.slots)
  m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  m.frustumCulled=false
  root.add(m)
 }
 const temp=new T.Matrix4()
 let savedTime
 function frame(s,time,open,ahead=s){
  for(const {d,g} of gates)g.visible=!open||d>ahead+13
  if(open){
   const rise=Math.max(0,camera.position.y-floor-11.56)
   const d=ahead+13+rise*3.3,pos=at(d),dir=road.getTangentAt(wrap(d)/length)
   cut.value.set(dir.x,0,dir.z,-dir.dot(pos))
  }else cut.value.set(0,0,0,1)
  const t=reduce?0:time
  if(t===savedTime)return
  savedTime=t
  for(const p of prototypes)p.mesh.count=0
  for(const head of metroDepartures(t,centre)){
   for(let i=0;i<6;i++){
    const d=head+i*11.48
    if(d<entry-6||d>exit+6)continue
    dummy.position.copy(point(d,track,floor+2.93))
    dummy.rotation.set(0,yaw(d),0)
    dummy.scale.setScalar(1);dummy.updateMatrix()
    for(const {target,local} of i===0?first:i===5?last:middle){
     const m=target.mesh
     m.setMatrixAt(m.count++,temp.multiplyMatrices(dummy.matrix,local))
    }
   }
  }
  for(const {mesh} of prototypes)mesh.instanceMatrix.needsUpdate=true
 }
 frame(start,0,false)
 return {root,frame}
}
