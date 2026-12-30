// Reuse the little step-through's wheel meshes on four independently driven
// bicycles. The kitten rides in the only extra basket.
function makeRideParty(stock,wheels){
 return [0x17af9b,0xe55422,0xd82646,0x2463e8].map((color,i)=>{
  const bike=lakeBicycle(stock,color,wheels,i===0)
  const rider=(i<2?makeRidePelican:makeRideHost)(bike.userData.seat,i)
  bike.visible=false
  return {bike,rider,pose:i<2?poseRidePelican:poseRideHost}
 })
}

function rideTogether(friends,run,r,wideLog){
 const s=run?.s??0,t=run?.time??0
 // Centre the lead rider ahead of the first greeting. Give the bus its
 // full width. Stagger the pairs along the road so all wheels follow grades.
 const open=shoreEase((s-meetings[0].start+56)/52)
 const x=run?1.25*(1-open):0
 const spacing=[1.35,1.59,1.8,1.26][r]
 for(const [i,{bike,rider,pose}] of friends.entries()){
  const delta=s-meetings[i].start
  bike.visible=delta>=0&&!wideLog
  if(!bike.visible)continue
  const side=i%2?1:-1,outer=i>=2
  const join=reduce?1:shoreEase(delta/65)
  const lane=spacing+(outer?1.55:0)
  const drift=reduce?0:.088*Math.sin(.99*t+i*1.7)
  const offset=side*(lane+(6.25-lane)*(1-join)+drift)
  const d=s+(outer?1.43:.78)-(1-join)*1.5+(reduce?0:.22*Math.sin(t*1.46+2*i))
  const turn=clamp(Math.sin(yaw(d+9)-yaw(d-2))*3,-.7,.7)
  const steer=side*join*(1-join)*.48
  placeShore(bike,shoreHere(d),d,offset)
  bike.rotation.order='YXZ';bike.rotation.y+=steer
  bike.rotation.x=incline(d);bike.rotation.z=turn*.128+steer*.42
  tourVehiclePose(bike,d+i*3.6,turn+steer)
  const wave=reduce?0:shoreEase((delta-33)/18)*shoreEase((110-delta)/23)
  pose(rider,t+i*.58,turn,wave)
 }
 return {x,open}
}

// Widen smoothly to fit each pair, preserving the same world positions when
// the viewer switches between the rear and front cameras.
function frameRideParty(run,r,open){
 const {s,front}=run,aspect=camera.aspect
 const short=innerHeight<520&&aspect>1
 const outer=shoreEase((s-meetings[2].start+50)/51)
 const height=r===2?1.98:1.4
 const field=aspect<1?63:53
 const span=[3.7,4.2,4.45,3.55][r]+outer*2.08
 const minDist=span/Math.tan(field*pi/360)/aspect
 const distance=Math.max(minDist,[7.7,8.5,10.2,7.1][r]+outer*.52+(short?.9:0))+(front?1.42*outer+1.25:0)
 const center=shoreAt(shoreHere(s),s)
 const bearing=shoreAngle(shoreHere(s),s),axis=V(0,1,0)
 const lift=(front?2.92:4.3)+(r===2?1.39:0)+(aspect<.9?.78:0)
 const eye=V(front?-.6:-.43,lift,front?-distance:distance).applyAxisAngle(axis,bearing).add(center)
 const target=V(0,height+(front?.32:.24),front?0:-2.15).applyAxisAngle(axis,bearing).add(center)
 if(courseFeature(s,distance+6)){
  eye.y+=altitude(s+(front?distance:-distance))-altitude(s)
  target.y+=altitude(s+(front?0:2.15))-altitude(s)
 }
 const current=camera.getWorldDirection(V()).multiplyScalar(camera.position.distanceTo(center)).add(camera.position)
 camera.position.lerp(eye,open)
 camera.lookAt(current.lerp(target,open))
 camera.near=.12
 const px=camera.projectionMatrix.elements[8],py=camera.projectionMatrix.elements[9]
 camera.updateProjectionMatrix()
 camera.projectionMatrix.elements[8]=px*(1-open)
 camera.projectionMatrix.elements[9]=py*(1-open)+open*(short?-.035:aspect<1?0:.09)
 camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
}

function makeRideStage(){
 const scene=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,.1,80)
 const canvas=document.createElement('canvas'),texture=new T.CanvasTexture(canvas)
 texture.colorSpace=T.SRGBColorSpace
 texture.generateMipmaps=false;texture.minFilter=T.LinearFilter
 scene.background=texture
 scene.environment=world.environment;scene.environmentIntensity=.37
 const lamp=new T.DirectionalLight(0xffecd9,2.04)
 lamp.position.set(-3,6,4)
 const rim=new T.DirectionalLight(0xffbf89,3.1)
 rim.position.set(2,4,-4)
 scene.add(lamp,rim,new T.HemisphereLight(0xfff8ff,0xb3a9ef,1.55))
 lens.position.set(0,3.1,24);lens.lookAt(0,0,0)
 return {scene,lens,canvas}
}

// Borrow the five live vehicles for the picture, including the selected
// passenger. Restore their original parent before the next ride or race.
function paintRideArrival(kit,vehicle,driver,r,time){
 const stage=kit.stage??=makeRideStage()
 const {canvas:back,scene,lens}=stage
 const scale=Math.min(1,1440/canvas.width,1080/canvas.height)
 const w=Math.max(1,Math.round(canvas.width*scale)),h=Math.max(1,Math.round(canvas.height*scale))
 if(back.width!==w||back.height!==h){
  back.width=w;back.height=h
  scene.background.dispose()
 }
 const aspect=w/h,narrow=aspect<.94,short=innerHeight<440
 drawRideFireworks(back.getContext('2d'),w,h,time,short)
 scene.background.needsUpdate=true
 const height=Math.max(short?10.4:9.3,(r===2?10.5:9.05)/aspect)
 const width=height*aspect
 lens.left=-width/2;lens.right=width/2
 lens.top=height*(short?.779:.851);lens.bottom=lens.top-height
 lens.updateProjectionMatrix()
 const gap=Math.min(2.85,width*.187)
 const stock=vehicle.parent
 function stand(obj,x,z,angle,size=1){
  scene.add(obj);obj.visible=true
  obj.position.set(x,0,z);obj.rotation.set(0,pi+angle,0)
  obj.scale.setScalar(size)
 }
 stand(vehicle,0,0,r===2?.135:narrow?.14:.31,[.93,.86,.69,1][r])
 tourVehiclePose(vehicle,0,0)
 companionPose(driver,time,0,false)
 for(const [i,{bike,pose,rider}] of kit.friends.entries()){
  const side=i%2?1:-1,outer=i>=2
  const distance=gap*(outer?2:1)+(r===2&&!outer?.35:0)
  stand(bike,-side*distance,outer?-1.55:-.79,side*(narrow?.21:outer?.61:.45))
  tourVehiclePose(bike,1.6*i,0)
  const wave=reduce?1:shoreEase((time-.21*i)/.82)*(.86+.14*Math.sin(time*3+i))
  pose(rider,time+i*.58,0,wave)
 }
 try{renderer.render(scene,lens)}
 finally{
  for(const body of [vehicle,...kit.friends.map(f=>f.bike)]){
   stock.add(body)
   body.scale.setScalar(1)
  }
 }
}
