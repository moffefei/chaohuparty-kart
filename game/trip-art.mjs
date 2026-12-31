// The thumbnails and the moving figures use the very same meshes.
let excursionKit
function tripPortrait(subject,animal){
 const studio=new T.Scene(),lamp=new T.DirectionalLight(0xffecd1,2.3)
 studio.environment=world.environment;studio.environmentIntensity=.43
 studio.background=new T.Color(0xffffff)
 lamp.position.set(-2,5,-3)
 const parent=subject.parent
 studio.add(subject,lamp,new T.HemisphereLight(0xfffbef,0xafc8ef,1.8))
 const bounds=new T.Box3().setFromObject(subject),c=bounds.getCenter(V()),extent=bounds.getSize(V())
 if(animal)c.set(0,.9,-.17)
 const span=animal?.80:Math.max(extent.y*.56,extent.z*.44)
 const lens=new T.OrthographicCamera(-span*1.28,span*1.28,span,-span,.1,60)
 lens.position.copy(c).add(animal?V(-4,1,-8):V(-7,3,-6))
 lens.lookAt(c)
 const orig=renderer.getViewport(new T.Vector4())
 const shot=document.createElement('canvas')
 shot.width=256;shot.height=200
 renderer.setViewport(0,0,256,200)
 renderer.render(studio,lens)
 const scale=renderer.getPixelRatio()
 shot.getContext('2d').drawImage(canvas,0,canvas.height-200*scale,256*scale,200*scale,0,0,256,200)
 renderer.setViewport(orig)
 parent.add(subject)
 return shot.toDataURL()
}
function makeExcursion(){
 const depot=group(world),frame=group(world),stock=group(depot)
 const rides=leisureRides.map((_,i)=>makeTourVehicle(stock,i))
 // Shoot the empty vehicles first. Invisible passengers still count
 // towards Box3 bounds and would shrink the wheels in the thumbnails.
 const vehiclePhotos=$('rides').querySelectorAll('img')
 rides.forEach((obj,i)=>vehiclePhotos[i].src=tripPortrait(obj,false))
 const drivers=rides.map(({userData:{seat}},ride)=>companions.map((_,i)=>makeCompanion(seat,i,ride)))
 const portraits=$('critters').querySelectorAll('img')
 const riders=drivers[3]||drivers[0]
 riders.forEach((animal,i)=>{
  companionPose(animal,0,0,false)
  portraits[i].src=tripPortrait(animal,true)
 })
 // Roadside enamel signs, set off the carriageway. Both sides readable.
 const signs=visits.map(({month,d,name,date})=>{
  const mast=group(frame),parts=new T.Group()
  const ink=0x0b4262,cream=0xfff8dd
  for(const side of [-1,1]){
   cylinder(parts,ink,side*1.33,1.55,0,.079,3.1)
   cylinder(parts,cream,side*1.33,.58,0,.142,1.16)
   orb(parts,gold,side*1.33,3.72,0,.14,.14,.14)
  }
  round(parts,ink,0,2.73,0,4.15,1.94,.21,.125)
  const face=texture((c,w,h)=>{
   c.fillStyle='#fff4cf';c.fillRect(0,0,w,h)
   c.fillStyle='#006a68';c.fillRect(0,0,184,h)
   c.fillStyle='white';c.textAlign='center';c.textBaseline='middle'
   c.font='900 116px Arial';c.fillText(num(month-1),94,97)
   c.font='bold 42px sans-serif';c.fillText('月',94,192)
   c.fillStyle='#113960';c.font='900 53px sans-serif'
   c.fillText(name,373,83,321)
   c.fillStyle='#006e68';c.font='700 36px sans-serif';c.fillText(date.replaceAll('-','.'),373,169,302)
  },560,244)
  for(const side of [-1,1])mesh(parts,plane,face,0,2.73,.115*side,3.91,1.71,1).rotation.y=side<0?pi:0
  batch(parts);mast.add(parts)
  const path=junctions.find(f=>!f.height&&d+2>=f.start&&d+2<=f.end)
  // Place the mast along the pier normal on a curve, clear of both rails.
  placeShore(mast,path,d+2)
  if(courseFeature(d+2)){
   // The old signs would stand behind the tunnel wall or float past the
   // guard rail. Attach a smaller face to the inside of the parapet.
   mast.translateX(9.66);mast.position.y+=.8;parts.scale.setScalar(.73)
   mast.rotation.y-=.17
  }else{
   mast.translateX(clearEdge+(path?3.1:2.1));mast.rotation.y-=.34
  }
  return mast
 })
 const medal=group(frame)
 cylinder(medal,metal,0,0,0,.93,.185,'z')
 cylinder(medal,white,0,0,.11,.89,.07,'z')
 const rim=ring(medal,gold,0,0,.14,.924,.082)
 rim.material=new T.MeshStandardMaterial({color:0xffb11d,metalness:.5,roughness:.31})
 const icon=mesh(medal,plane,badges.openai,0,0,.155,1.30,1.30,1)
 const hoop=mesh(medal,new T.TorusGeometry(1.18,.022,8,44),paint(0xfff8bc,false),0,0,0,1,1,1)
 for(let i=0;i<4;i++){
  const a=pi*i/2
  const star=mesh(hoop,new T.OctahedronGeometry(),paint(0xffcb49,false),Math.cos(a)*1.18,Math.sin(a)*1.18,0,.095,.146,.072)
  star.rotation.z=a+pi/2
 }
 const friends=makeRideParty(stock,rides[3].userData.axles)
 return {depot,rides,drivers,signs,frame,medal,icon,hoop,friends}
}
export function activateTripArt(){
 fairArt(0,0,false);silenceEffects()
 paintPads(0,0,false)
 blockadeArt(null)
 if(!excursionKit)excursionKit=makeExcursion()
 excursionKit.depot.visible=excursionKit.frame.visible=true
 trees.side=T.DoubleSide;trees.needsUpdate=true
 kart.visible=false
 if(jetPool)jetPool.root.visible=false
 for(const a of adSigns)a.p.visible=false
 for(const g of flags)g.visible=false
 finishLine.visible=false
 for(const a of items)a.obj.visible=false
 for(const g of rivals)g.visible=false
 for(const g of effectPool)g.visible=false
 if(grid)grid.visible=false
 evoArt(null,0,0)
 block=-1

}
export function parkTripArt(){
 restoreLakeside()
 if(excursionKit)excursionKit.depot.visible=excursionKit.frame.visible=false
 if(trees){trees.side=T.FrontSide;trees.needsUpdate=true}
 camera.near=.07
 if(kart)kart.visible=true

 block=-1
}
function composeRide(spot,s,x,centre,boxH,boxW,yawOffset){
 camera.fov=39
 const {height:h,width:w,left,top}=canvas.getBoundingClientRect()
 const p=at(s,x,centre)
 const dist=Math.max(boxH*h/spot.height,boxW*h/spot.width)/.70
 camera.near=Math.max(.07,dist-4.35)
 camera.updateProjectionMatrix()
 const angle=yaw(s)+yawOffset
 const offset=V(-Math.sin(angle),.245,-Math.cos(angle)).normalize().multiplyScalar(dist)
 camera.position.copy(p).add(offset);camera.lookAt(p)
 camera.projectionMatrix.elements[8]=1-((spot.left-left)*2+spot.width)/w
 camera.projectionMatrix.elements[9]=((spot.top-top)*2+spot.height)/h-1
 camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
}
export function paintTrip(){
 if(!excursionKit||!ready)return
 const {rides,drivers,signs,friends}=excursionKit
 const run=journey,s=run?.s??0,r=tripChoice.ride,id=tripChoice.animal
 const driver=drivers[r][id],vehicle=rides[r],t=run?.time??0
 if(run?.finished){
  paintRideArrival(excursionKit,vehicle,driver,r,run.showTime)
  return
 }
 if(Math.floor(s/blockSize)!==block){block=Math.floor(s/blockSize);refreshSections(s)}
 const month=travelMonth(run,visits)
 lightLakeside(month,t)
 cityFrame(s);showShore(s)
 const path=shoreHere(s)
 for(const [j,body] of rides.entries())body.visible=j===r
 for(const [j,animal] of drivers[r].entries())animal.visible=j===id
 for(const [j,g] of signs.entries())g.visible=!!run&&Math.abs(s-visits[j].d)<200
 const {medal,icon,hoop}=excursionKit
 const stop=run&&visits[run.index],remaining=stop?stop.d-s:0
 medal.visible=!!run&&!run.front&&remaining>0&&remaining<96
 if(medal.visible){
  placeShore(medal,shoreHere(stop.d),stop.d,3.95,2.44+(reduce?0:.1*Math.sin(t*2)))
  icon.material=badges[modelIconKey(stop.name)]||badges.openai
  hoop.rotation.z=reduce?0:t*.42
  medal.rotation.y-=.14
 }
 const log=$('logbook')
 const wideLog=log.open&&innerWidth>=930&&innerHeight>=540
 const {x,open}=rideTogether(friends,run,r,wideLog)
 const turn=run?clamp(Math.sin(yaw(s+9)-yaw(s-2))*3,-.7,.7):0
 placeShore(vehicle,path,s,x)
 vehicle.rotation.order="YXZ";vehicle.rotation.x=incline(s)
 vehicle.rotation.z=r===0?turn*.22:r===3?turn*.128:0
 tourVehiclePose(vehicle,s,turn,run?.wind)
 companionPose(driver,t,turn,!!run)
 const centre=[1.4,1.38,2.05,1.385][r],boxH=[3.9,3.96,5.72,3.52][r],boxW=[4.64,5.42,6.82,3.72][r]
 if(wideLog){
  const w=Math.max(330,log.getBoundingClientRect().left-36)
  composeRide({left:10,top:innerHeight*.085,width:w,height:innerHeight*.83},s,x,centre,boxH,boxW,.65)
 }else if(!run){
  const area=$('tripPreview').getBoundingClientRect()
  if(!area.width||!area.height)return
  composeRide(area,s,x,centre,boxH,boxW,r===3?1.08:.84)
 }else{
  const portrait=camera.aspect<1,short=innerHeight<520&&!portrait
  const far=[7.42,8.79,11.8,6.63][r]+(portrait?[2.1,3.1,4,1.39][r]:0)
  camera.near=Math.max(.07,far*.8-5)
  camera.fov=portrait?63:53;camera.updateProjectionMatrix()
  if(run.front){
   const p=shoreAt(path,s,x,centre)
   camera.position.copy(p).add(V(r===3?-.855:-.53,.25,-1).normalize().multiplyScalar(far*.85).applyAxisAngle(V(0,1,0),shoreAngle(path,s)))
   if(courseFeature(s,16))camera.position.y+=altitude(s+far*.72)-altitude(s)
   camera.lookAt(p)
   if(r===3&&short){
    camera.projectionMatrix.elements[8]=-.305
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
   }
  }else if(r===3){
   // Keep the rider in a stable three-quarter view around tight bends.
   const p=shoreAt(path,s,x),up=V(0,1,0),bearing=shoreAngle(path,s)
   camera.position.copy(p).add(V(-2.73,portrait?4.45:3.42,far).applyAxisAngle(up,bearing))
   const aim=short?V(-.72,.75,-5):portrait?V(1.51,1.86,-5):V(1.06,1.43,-5)
   if(courseFeature(s,16)){
    camera.position.y+=altitude(s-far)-altitude(s)
    aim.y+=altitude(s+5)-altitude(s)
   }
   camera.lookAt(p.add(aim.applyAxisAngle(up,bearing)))
   // Leave 150 CSS pixels for two rows of controls on short phones.
   // Framing stays fixed whether the latest card prompt is showing or not.
   if(portrait&&innerHeight<750){
    camera.projectionMatrix.elements[9]=2*(.2-150/innerHeight)
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
   }
  }else{
   camera.position.copy(shoreAt(path,s-far,x-(r?1.95:1.22),[4.38,4.85,6.28][r]+(portrait?1.05:0)))
   camera.lookAt(shoreAt(path,s+5,x*.74,[1.7,1.89,2.24][r]))
  }
 }
 if(run&&open&&!wideLog)frameRideParty(run,r,open)
 // Keep the rear wheel above the tour controls at the bottom of a dip.
 if(run&&!run.front&&!wideLog&&courseFeature(s,15)){
  camera.updateMatrixWorld()
  const rear=[1.62,1.8,2.63,1.12][r]
  const floor=at(s-rear,x,-.14).project(camera)
  const low=-(1-2*Math.max(.114,60/innerHeight))
  if(floor.y<low){
   camera.projectionMatrix.elements[9]+=floor.y-low
   camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  }
 }
 // Ease out to the water side to look back towards the landmark.
 if(run&&!run.front&&!wideLog&&!reduce){
  const view=!courseFeature(s,45)&&lakeViews.find(v=>s>=v.d-81&&s<=v.d+(v.type==='cafes'?66:24)&&!shoreHere(v.d))
  if(view){
   const cafes=view.type==='cafes',side=cafes?-1:1
   const k=shoreEase((s-view.d+81)/52)*shoreEase((view.d+(cafes?66:24)-s)/41)
   const p=vehicle.position.clone()
   const axis=V(0,1,0)
   const high=view.type==='ridge'||view.type==='peak'
   const eye=V(high?11:side*8.35,r===2?6.8:high?4.45:5.25,r===2?12:high?9:7.2).applyAxisAngle(axis,yaw(s)).add(p)
   camera.fov+=k*(high?19:3);camera.updateProjectionMatrix()
   const aim=V(side*(camera.aspect<.8?-1.1:-3.35),centre+(high?3.5:.87),camera.aspect<.8?-1.6:-5.2).applyAxisAngle(axis,yaw(s)).add(p)
   // Interpolate the two targets as well as both camera positions. Slerping
   // different bearings after moving the eye clipped the rider on narrow screens.
   const old=camera.getWorldDirection(V()).multiplyScalar(camera.position.distanceTo(p)).add(camera.position)
   camera.position.lerp(eye,k);camera.lookAt(old.lerp(aim,k))
  }
 }
 // Only at a leisurely pace, rise outside the lakeside parapet before
 // the deck begins. Hold the bicycle in view while the bridge passes.
 const bridgeView=crossing(s,69)
 if(run&&!run.front&&!wideLog&&!reduce&&!path&&bridgeView&&cruisePaces[run.rate]<=1&&
    ['chaohu','hangbu','pai'].includes(bridgeView.id)){
  const along=s-bridgeView.d,half=bridgeView.half
  const greeting=meetings.find(m=>s>m.start-60&&s<m.start+142)
  const close=greeting?shoreEase((s-greeting.start+60)/60)*shoreEase((greeting.start+142-s)/40):0
  const k=(1-close)*shoreEase((along+half+65)/77)*shoreEase((half+67-along)/52)
  const portrait=camera.aspect<.82
  const eye=V(portrait?31:45,portrait?17:20,portrait?18:26).applyAxisAngle(V(0,1,0),yaw(s))
  const aim=at(s+(portrait?4:10),x,portrait?4.6:5.9)
  const facing=camera.getWorldDirection(V()).multiplyScalar(camera.position.distanceTo(vehicle.position)).add(camera.position)
  camera.position.lerp(vehicle.position.clone().add(eye),k)
  camera.lookAt(facing.lerp(aim,k))
 }
 if(run&&path&&!wideLog)frameFishing(path,s)
 if(mobilePlay&&run&&!wideLog)frameLandscape(camera,vehicle.position)
 const anchor=shoreAt(path,s+5)
 sun.target.position.copy(anchor);sun.position.copy(anchor).add(V(-37,52,28))

 horizonFrame(s,true,true)
 lakeLifeFrame(s,t)
 stageFeatureModels(s,t,false,wideLog)
 sky.position.copy(camera.position);renderCourse(s)
 lakeFlight(excursionKit.frame,run,month,r,log.open)
 renderer.render(world,camera)
}
