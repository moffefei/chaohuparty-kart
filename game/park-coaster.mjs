// Scenic, rideable fairground on the run back to Binhu. All offsets below
// are world metres from the shared centreline, not extra driving distance.
export function makeParkCoaster({start,end}){
 const root=new T.Group(),up=V(0,1,0),sides=[-1,1]
 const red=0xed3633,ruby=0xb32042,amber=0xffae08,cream=0xfff4ce,marine=0x15628b,teal=0x07bec2
 const palette=[red,amber,teal,0xff639b,0x3982ee]
 const tube=new T.CylinderGeometry(1,1,1,8,1,true)
 const atM=(d,x,y=0)=>at(d,x/roadOffset(1),y)
 const floor=(d,x,y=0)=>atM(d,x).setY(baseAltitude(d)+y)
 const roofSlice=new T.CylinderGeometry(.08,1,1,1,1,true,0,TAU/16)
 // Each material and geometry pair shares a single instance buffer.
 const enamel=new T.MeshLambertMaterial(),neon=new T.MeshBasicMaterial()
 const dummy=new T.Object3D(),colour=new T.Color()
 function pack(parent){
  const batches=new Map()
  function add(shape,c,lit=true){
   const key=lit?shape.id:-shape.id-1
   if(!batches.has(key))batches.set(key,{shape,lit,records:[]})
   dummy.updateMatrix()
   batches.get(key).records.push([dummy.matrix.clone(),c])
  }
  function beam(a,b,r,c,lit=true,capped=false){
   dummy.position.copy(a).lerp(b,.5)
   dummy.scale.set(r,a.distanceTo(b)+Math.min(.08,r),r)
   dummy.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize())
   add(capped?pipe:tube,c,lit)
  }
  function brick(p,w,h,z,c,bearing=0,pitch=0,lit=true){
   dummy.position.copy(p);dummy.scale.set(w,h,z)
   dummy.rotation.set(pitch,bearing,0,'YXZ')
   add(cube,c,lit)
  }
  function endPack(){
   for(const {shape,lit,records} of batches.values()){
    const m=new T.InstancedMesh(shape,lit?enamel:neon,records.length)
    records.forEach(([matrix,c],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,colour.setHex(c))})
    parent.add(m)
   }
   batches.clear()
  }
  function canopy(p,r,accent){
   const h=.74*r
   dummy.position.copy(p);dummy.position.y+=h*.5
   dummy.scale.set(r,h,r)
   for(let i=0;i<16;i++){
    dummy.rotation.set(0,i*TAU/16,0)
    add(roofSlice,i%2?cream:accent)
   }
   beam(p,p.clone().addScaledVector(up,h+1.5),.17,amber)
   brick(p.clone().addScaledVector(up,h+1.5),1,1,1,accent,pi/4,pi/4)
  }
  return {beam,brick,canopy,endPack}
 }
 const {beam,brick,canopy,endPack}=pack(root)
 // The running rails follow each side of the actual grade. Footings
 // instead sit on the original shoreline, even on the highest drop.
 const n=Math.ceil((end-start)/3),span=(end-start)/n
 for(let i=0;i<n;i++){
  const a=start+i*span,b=a+span,d=(a+b)/2
  brick(atM(d,0,-.42),21.23,.69,(span+.24)/Math.cos(incline(d)),marine,yaw(d),incline(d))
  beam(atM(a,-11.52,-.8),atM(a,11.52,-.8),.24,red)
  for(const side of sides){
   const here=(x,y)=>atM(a,x*side,y),there=(x,y)=>atM(b,x*side,y)
   beam(here(10.84,-.3),there(10.84,-.3),.43,red)
   beam(here(11.34,-1.73),there(11.34,-1.73),.32,ruby)
   beam(here(10.84,-.3),there(11.34,-1.73),.16,amber)
   beam(here(11.34,-1.73),there(10.84,-.3),.16,red)
   beam(here(10.63,-.26),here(10.63,1.27),.115,ruby)
   for(const [height,r,c] of [[.33,.15,red],[.77,.07,cream],[1.21,.17,red]])
    beam(here(10.63,height),there(10.63,height),r,c)
   if(i%2===0)brick(here(10.63,1.27),.4,.22,.38,0xffec82,yaw(a),0,false)
   if(i%6===0&&altitude(a)-baseAltitude(a)>2.4){
    const foot=floor(a,12.4*side,-.7),head=here(10.9,-.75)
    brick(foot,3.2,2.42,3.1,0xb8c7cb,yaw(a))
    beam(foot,head,.69,marine)
    beam(floor(a,-12.4*side),head,.27,teal)
    if(i>=6&&altitude(a-6*span)-baseAltitude(a-6*span)>2.4){
     beam(foot,atM(a-6*span,10.9*side,-.75),.24,marine)
     beam(head,floor(a-6*span,12.4*side),.19,teal)
    }
   }
  }
 }
 // Bulb-lined midway marquee. Its uprights remain beyond both kerbs.
 const portal=group(root),arch=locate(group(portal),start+5)
 for(const side of sides){
  box(arch,ruby,side*11.67,4.94,0,1.1,12.2,1.2)
  for(let j=0;j<6;j++)box(arch,cream,side*11.67,.35+j*1.8,0,1.2,.88,1.3)
  box(arch,amber,side*11.67,10.2,0,1.9,1,1.7)
  orb(arch,red,side*11.67,11.65,0,.88,1.22,.88)
 }
 box(arch,red,0,10.25,0,23.6,1,1.1)
 box(arch,ruby,0,10.28,.4,17.43,4.2,1.27)
 const banner=texture((c,w,h)=>{
  c.fillStyle='#fdb323';c.fillRect(0,0,w,h)
  c.fillStyle='#075090';c.fillRect(12,12,w-24,h-24)
  c.textAlign='center';c.textBaseline='middle'
  c.fillStyle='#fff4ca';c.font='italic 900 138px system-ui,sans-serif'
  c.fillText('滨湖融创乐园',w/2,102,w-166)
  c.fillStyle='#ffe161';c.font='800 47px system-ui,sans-serif'
  c.fillText('★    云  霄  飞  车    ★',w/2,196)
  for(const x of [44,w-44])for(let y=39;y<240;y+=44){
   c.beginPath();c.arc(x,y,11,0,TAU);c.fill()
  }
 },1024,256)
 mesh(arch,plane,banner,0,10.28,1.054,16.96,4,1)
 batch(portal)
 // A cantilevered wheel over the lake. The moving spokes and the fixed
 // trestles use separate spaces so each gondola hangs vertically.
 const station=start+232,angle=yaw(station)-.69
 const wheel=group(root),rotor=group(wheel)
 wheel.position.copy(floor(station,51,37));wheel.rotation.y=angle
 const frameKit=pack(wheel),spokes=pack(rotor)
 frameKit.brick(V(0,-37,0),42,2.5,23,marine)
 frameKit.brick(V(0,-39.5,0),40,4,21,0xc2cfd8)
 frameKit.brick(V(0,-35.8,0),42,.36,23,cream)
 brick(floor(station,27,.77),26,1.45,6,cream,yaw(station))
 for(const side of sides){
  const x=side*10
  frameKit.brick(V(x,-33.8,7),5,3.8,4,teal)
  frameKit.brick(V(x,-33,9),4,1.6,.12,marine)
  frameKit.canopy(V(x,-32,7),4,red)
  frameKit.beam(V(-20,-34.3,side*11),V(20,-34.3,side*11),.21,red)
  for(let j=-20;j<=20;j+=5)frameKit.beam(V(j,-35.8,side*11),V(j,-34.3,side*11),.13,marine)
  for(const s of sides){
   frameKit.beam(V(0,0,s*3),V(16*side,-37,s*7),.91,cream)
   frameKit.beam(V(0,0,s*3),V(12*side,-37,s*7),.39,red)
  }
  frameKit.beam(V(side*16,-37,7),V(side*16,-37,-7),.86,amber)
 }
 frameKit.endPack()
 const rim=(i,r,z)=>V(Math.cos(i*TAU/48)*r,Math.sin(i*TAU/48)*r,z)
 for(let i=0;i<48;i++){
  for(const s of sides){
   spokes.beam(rim(i,31,s),rim(i+1,31,s),.39,red)
   spokes.beam(rim(i,29,s),rim(i+1,29,s),.27,amber)
   spokes.beam(rim(i,29,s),rim(i+1,31,s),.14,cream)
   if(i%2===0)spokes.beam(V(0,0,s*2),rim(i,31,s),.14,cream)
  }
  if(i%2===0)spokes.beam(rim(i,31,-1.8),rim(i,31,1.8),.27,marine)
 }
 spokes.beam(V(0,0,-3.9),V(0,0,3.9),3.8,red,true,true)
 spokes.beam(V(0,0,-4),V(0,0,4),2.9,amber,true,true)
 spokes.endPack()
 const pods=new T.InstancedMesh(cube,enamel,24*4)
 pods.frustumCulled=false;wheel.add(pods)
 const cabin=[[0,.48,.95,.48],[-.6,3.6,.43,2.5],[-1.51,3.17,1.41,2.22],[-2.6,3.48,.86,2.41]]
 for(let i=0;i<24;i++)
  [marine,palette[i%5],0x224171,palette[i%5]].forEach((c,j)=>pods.setColorAt(i*4+j,colour.setHex(c)))
 // A separate closed coaster. Its vertical loop advances longitudinally,
 // leaving enough clearance for the train under the returning track.
 const coords=[[97,-39,7],[116,-60,18],[140,-78,34],[170,-76,24],[192,-64,11],[196,-57,9]]
 for(let i=0;i<=24;i++){
  const a=i*TAU/24
  coords.push([197+i*.74,-46+21*Math.sin(a),9+21*(1-Math.cos(a))])
 }
 coords.push([216,-32,10],[232,-25,18],[268,-30,30],[303,-30,15],[333,-48,9],
  [331,-76,12],[292,-89,28],[240,-101,16],[189,-110,23],[137,-110,11],[93,-89,17],[70,-62,14],[76,-38,9])
 const ribbon=new T.CatmullRomCurve3(coords.map(([u,x,y])=>floor(start+u,x,y)),true)
 ribbon.arcLengthDivisions=1600
 const count=320,step=ribbon.getLength()/count
 const route=ribbon.getSpacedPoints(count),axes=ribbon.computeFrenetFrames(count,true)
 const clock=[0],poses=[],track=[]
 for(let i=0;i<=count;i++){
  const pos=route[i],normal=axes.normals[i],cross=axes.binormals[i]
  track.push([pos.clone().addScaledVector(normal,1.17),pos.clone().addScaledVector(normal,-1.17)])
  poses.push(new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(normal,cross,axes.tangents[i])))
  if(i===0)continue
  clock.push(clock[i-1]+step/Math.sqrt(19.62*(64-pos.y)))
  for(const k of [0,1])beam(track[i-1][k],track[i][k],.38,k?red:amber)
  beam(track[i][0],track[i][1],.16,red)
  if(i%7===1){
   // Keep the interior of the loop clear.
   const toCentre=floor(start+207,-46,30).distanceTo(pos)
   if(toCentre<26&&pos.y>12)continue
   beam(pos.clone().setY(-.7),pos,.46,marine)
   beam(route[i-1].clone().setY(-.7),pos,.19,teal)
  }
 }
 // Lakeside midway, with a striped carousel pavilion and a drop tower
 // framing the second descent.
 for(const [offset,x,r,c] of [[151,-34,8,teal],[226,-58,11,red],[314,-62,12,amber],
                             [382,40,15,red],[411,-34,11,teal],[437,-29,8,red]]){
  const d=start+offset,y=yaw(d),h=r*.64
  const ring=(i,z)=>floor(d,x,z).add(V(Math.cos(i*TAU/12)*r*.83,0,Math.sin(i*TAU/12)*r*.83))
  if(x>0)brick(floor(d,x/2,.32),x-28,1.24,6,cream,y)
  brick(floor(d,x,-1.18),2*r,4,2*r,marine,y)
  brick(floor(d,x,.84),2*r,.3,2*r,cream,y)
  canopy(floor(d,x,h),r,c)
  for(let i=0;i<12;i++){
   beam(ring(i,.9),ring(i,h+.9),.2,amber)
   beam(ring(i,h),ring(i+1,h),.37,c)
   brick(ring(i,2.2),r*.23,1.38,r*.21,palette[i%5],i*TAU/12)
  }
 }
 const tower=start+376,mid=x=>floor(tower,-35,x)
 for(let i=0;i<15;i++)brick(mid(i*3+1.5),3.2,3,3.2,i%2?cream:red,yaw(tower))
 for(const side of sides){
  const rail=x=>floor(tower,-35+side*1.9,x)
  beam(rail(0),rail(45),.32,marine)
  beam(floor(tower,-35+side*7),rail(9),.6,teal)
 }
 canopy(mid(45),6,amber)
 const liftCar=group(root),seats=pack(liftCar)
 liftCar.position.copy(mid(0));liftCar.rotation.y=yaw(tower)
 seats.brick(V(),10,1,10,amber)
 for(let i=0;i<6;i++)for(const side of sides)
  seats.brick(V(i*1.54-3.85,1.33,side*3.93),1.34,2.25,1.7,palette[i%5])
 seats.endPack()
 const liftBase=liftCar.position.y
 endPack()
 const train=new T.InstancedMesh(cube,enamel,12)
 train.frustumCulled=false;root.add(train)
 for(let i=0;i<6;i++){
  train.setColorAt(2*i,colour.setHex(i%2?amber:red))
  train.setColorAt(2*i+1,colour.setHex(cream))
 }
 const lift=V(),q=new T.Quaternion()
 let lastTime
 function frame(s,time,open){
  portal.visible=!open
  const t=reduce?0:time
  if(lastTime===t)return
  lastTime=t
  const phase=t%10
  liftCar.position.y=liftBase+3+34*(phase<6?phase/6:1-Math.pow(clamp((phase-7)/2.5,0,1),2))
  rotor.rotation.z=t*.096
  dummy.quaternion.identity()
  for(let i=0;i<24;i++){
   const a=i*TAU/24+rotor.rotation.z,x=31*Math.cos(a),y=31*Math.sin(a)
   for(let j=0;j<4;j++){
    const c=cabin[j]
    dummy.position.set(x,y+c[0],0);dummy.scale.set(c[1],c[2],c[3])
    dummy.updateMatrix();pods.setMatrixAt(i*4+j,dummy.matrix)
   }
  }
  pods.instanceMatrix.needsUpdate=true
  const lapTime=clock[count],tick=((t+5)%lapTime+lapTime)%lapTime
  let k=0
  while(k<count-1&&clock[k+1]<=tick)k++
  const head=k+(tick-clock[k])/(clock[k+1]-clock[k])
  for(let i=0;i<6;i++){
   const v=(head+count-3.1*i/step)%count,j=Math.floor(v),u=v-j
   q.slerpQuaternions(poses[j],poses[j+1],u)
   lift.set(0,1,0).applyQuaternion(q)
   dummy.position.lerpVectors(route[j],route[j+1],u).addScaledVector(lift,1.13)
   dummy.quaternion.copy(q);dummy.scale.set(2.49,1.55,2.9)
   dummy.updateMatrix();train.setMatrixAt(i*2,dummy.matrix)
   dummy.position.addScaledVector(lift,.96);dummy.scale.set(2.15,.41,2.63)
   dummy.updateMatrix();train.setMatrixAt(i*2+1,dummy.matrix)
  }
  train.instanceMatrix.needsUpdate=true
 }
 frame(start,0,false)
 return {root,frame}
}
