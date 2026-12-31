// Above 16:9, keep the horizontal angle of view stable instead of exposing
// the far edges of a wide-angle lens. Never change the projection aspect.
export function landscapeFov(fov,aspect){
 if(aspect<=16/9)return fov
 return Math.atan(Math.tan(fov*Math.PI/360)*(16/9)/aspect)*360/Math.PI
}

// Move along the optical axis so the subject keeps its screen position and
// scale. In the driver's seat the subject is the steering wheel, up close.
export function frameLandscape(camera,subject,cockpit=false){
 if(camera.aspect<=16/9)return
 const forward=camera.getWorldDirection(subject.clone())
 const depth=cockpit ? .82 : subject.clone().sub(camera.position).dot(forward)
 const factor=camera.aspect/(16/9)
 const retreat=depth*(factor-1)
 camera.position.addScaledVector(forward,-retreat)
 // A backward move along a pitched lens also raises the eye. Lower it in
 // camera space and shift the frame to preserve the road and overhead signs.
 const drop=cockpit?0:Math.min(.2,Math.max(0,-forward.y))*retreat
 if(drop)camera.translateY(-drop)
 const m=camera.projectionMatrix.elements
 const x=m[8],y=m[9]
 camera.fov=landscapeFov(camera.fov,camera.aspect)
 camera.updateProjectionMatrix()
 // Preserve off-axis framing for jets, shoreline views and group rides.
 m[8]=x;m[9]=y+(drop?drop*m[5]/(depth*factor):0)
 camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
}

// The HUD stays in CSS pixels. A shared buffer covers every seat, including
// four-way split screen, so the limit is per device, not per player.
export function mobilePixelRatio(w,h,dpr,split,level=0){
 const budget=split?1800000:2800000
 const top=Math.min(dpr,3,Math.sqrt(budget/Math.max(1,w*h)))
 return top*[1,.84,.69][level]
}

// Count only sustained slow play, not a single shader compilation, pause,
// background tab or a 30 Hz iPhone in Low Power Mode. Recover more slowly.
export function mobileResolution(){
 let level=0,elapsed=0,frames=0
 function reset(){
  elapsed=frames=0
 }
 return {
  get level(){return level},
  restore(){level=0;reset()},
  sample(seconds){
   if(!(seconds>0)||seconds>.2){reset();return false}
   elapsed+=seconds
   frames++
   const frameTime=elapsed/frames
   if(elapsed<2.4)return false
   if(frameTime>.039&&level<2){level++;reset();return true}
   if(frameTime>=.025||!level){reset();return false}
   if(elapsed<6)return false
   level--;reset();return true
  }
 }
}

export function protectGameGestures(game){
 // WebKit can promote two simultaneous button presses to a page pinch,
 // even with touch-action on each button. Keep single taps and scrolling.
 const controls='.pitModal,#roster,#result'
 function controlSurface(event){
  const target=event.target
  if(target instanceof Element){
   if(target.closest('dialog'))return !!target.closest(controls)
   if(game.contains(target))return true
  }
  // A gesture may be dispatched to the document itself in Safari.
  return !document.querySelector('dialog[open]')
 }
 function blockZoom(event){
  if(event.cancelable&&controlSurface(event))event.preventDefault()
 }
 const capture={capture:true,passive:false}
 document.addEventListener('gesturestart',blockZoom,capture)
 document.addEventListener('gesturechange',blockZoom,capture)
 document.addEventListener('touchmove',event=>{
  if(event.touches.length>1)blockZoom(event)
 },capture)

 // A player can zoom a card and return to a magnified layout viewport.
 // Keep the fixed game inside the visible area without resetting reading zoom.
 const viewport=window.visualViewport
 if(!viewport)return
 const surfaces=[game,...document.querySelectorAll(controls)]
 function fit(){
  let transform=''
  if(viewport.scale>1.01){
   // The game and its modal dialogs share the layout viewport's centre.
   const x=viewport.offsetLeft+(viewport.width-game.clientWidth)/2
   const y=viewport.offsetTop+(viewport.height-game.clientHeight)/2
   transform='translate('+x+'px,'+y+'px) scale('+(1/viewport.scale)+')'
  }
  for(const el of surfaces)el.style.transform=transform
 }
 viewport.addEventListener('resize',fit)
 viewport.addEventListener('scroll',fit)
 window.addEventListener('pageshow',fit)
 fit()
}
