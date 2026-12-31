// A single WebGL context draws all seats. Each pass poses the full player
// model (including its cockpit) for that seat and draws everyone else from
// the existing instanced rival pool. No race state changes between passes.
const splitBufferSize=new T.Vector2()
let splitCentres=null

export function drawSplit(){
 const {x:w,y:h}=renderer.getSize(splitBufferSize)
 if(!w||!h||!cars.length)return
 if(!splitCentres){
  renderer.setPixelRatio(scenePixelRatio(w,h))
  // Use the existing contact shadows, without rebuilding the sun shadow
  // map and water reflection target up to four times every animation frame.
  renderer.shadowMap.enabled=false
  fairArt(0,0,false)
  evoArt(null,0,0)
 }

 // Cache the union of the drivers' visible road sections. Rebuilding the
 // cache per viewport would repeatedly unload the back markers' scenery.
 const centres=cars.map(c=>Math.floor(c.s/blockSize))
 if(!splitCentres||centres.length!==splitCentres.length||centres.some((v,i)=>v!==splitCentres[i])){
  refreshSections(cars[0].s,centres)
  splitCentres=centres
 }
 if(sharedView){
  camera.aspect=w/h
  for(const chunk of chunks)chunk.p.visible=true
  showFlags(state.s)
  chooseLivery(state.id)
  renderRaceView(state,true)
  projectSeats(w,h)
  return
 }
 const rects=splitLayout(localCount,w,h)
 const scale=renderer.getPixelRatio()
 const px=n=>Math.round(n*scale)/scale
 renderer.clear()
 renderer.setScissorTest(true)
 try{
  for(const [i,driver] of cars.entries()){
   const {left,top,width,height}=rects[i]
   if(width<=0||height<=0)continue
   // CSS origin is top-left. Round *edges* to buffer pixels so neighbouring
   // panes meet exactly at fractional zoom and on odd-sized displays.
   const x=px(left),y=px(h-top-height)
   const dx=px(left+width)-x,dy=px(h-top)-y
   renderer.setViewport(x,y,dx,dy)
   renderer.setScissor(x,y,dx,dy)
   camera.aspect=width/height
   for(const chunk of chunks)chunk.p.visible=chunk.n>=centres[i]-1&&chunk.n<=centres[i]+3
   showFlags(driver.s)
   chooseLivery(driver.id)
   renderRaceView(driver)
  }
 }finally{
  renderer.setScissorTest(false)
  renderer.setScissor(0,0,w,h)
  renderer.setViewport(0,0,w,h)
  camera.aspect=w/h
  camera.updateProjectionMatrix()
 }
}

export function leaveSplitView(){
 if(!splitCentres)return
 splitCentres=null
 sharedRig=null
 block=-1
 for(const {p} of chunks)p.visible=true
 renderer.shadowMap.enabled=!mobilePlay
 const {x:w,y:h}=renderer.getSize(splitBufferSize)
 if(w&&h&&!renderer.getContext().isContextLost())renderer.setPixelRatio(scenePixelRatio(w,h))
 chooseLivery()
}
