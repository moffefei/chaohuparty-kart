// Blue-green compute strips. Placement uses race coordinates, so bends and
// rendering frame rate never change which lane earns the sprint.
export const padSeconds=1.2
const padHalfWidth=1.52
let speedStrips=[],stripMesh,visibleStrip

export function planPads(from,to,items=[],gates=[],marks=[]){
 const strips=[],path=[0,-3.55,3.55,0,3.55,-3.55]
 // Leave the whole warning and dodge interval clear. Even a moving monster
 // cannot overlap a strip; leave extra steering distance after the boost.
 const occupied=items.filter(o=>!o.used)
 function open(d,x){
  if(marks.some(m=>d>=m-60&&d<=m+11)||gates.some(g=>Math.abs(d-g.d)<15))return false
  for(const o of occupied){
   const gap=o.d-d
   if(gap< -12||gap>32)continue
   const hazard=o.type==='monster'||o.type==='block'
   if(Math.abs(gap)<(hazard?12:o.type==='coin'||o.type==='bomb'||o.type==='shield'?5:9))return false
   if(hazard&&gap>0&&Math.abs((o.home??o.x)-x)<3)return false
  }
  return true
 }
 const end=to-65
 let target=from+(gates.length?156:69)
 while(target<=end+24){
  const min=strips.length?strips.at(-1).d+157:from+55
  let pick
  // Search nearby in both directions. If a warning or a crowd of objects
  // blocks every candidate, skip the strip instead of hiding an obstacle.
  for(let delta=0;delta<=80&&!pick;delta++){
   for(const d of [target+delta,target-delta]){
    if(d<min||d>end)continue
    const lane=path[strips.length%path.length]
    for(const x of [lane,0,-3.55,3.55]){
     if(x===strips.at(-1)?.x||!open(d,x))continue
     pick={d,x};break
    }
    if(pick)break
   }
  }
  if(pick)strips.push(pick)
  target=(pick?.d??target)+205
 }
 return strips
}

export function preparePads(from,to,items,gates,marks){
 speedStrips=planPads(from,to,items,gates,marks).map(p=>({...p,crossed:new WeakSet()}))
 visibleStrip=null
 if(stripMesh)stripMesh.visible=false
}

export function crossPad(car,before,braking){
 if(car.finish||car.s<=before)return false
 for(const pad of speedStrips){
  if(pad.d>car.s)break
  if(pad.d<=before||pad.crossed.has(car))continue
  // A rear-end collision can push the same car back across the trigger.
  pad.crossed.add(car)
  if(Math.abs(car.x-pad.x)>padHalfWidth||braking||car.hit>0||car.ban>0||car.boost>=padSeconds)return false
  car.boost=padSeconds
  return true
 }
 return false
}

function createStrip(){
 const surface=texture(c=>{
  const deck=c.createLinearGradient(0,0,0,768)
  deck.addColorStop(0,'#02d7bb');deck.addColorStop(.41,'#0079df');deck.addColorStop(1,'#003b9e')
  c.lineJoin='round';c.lineWidth=7;c.strokeStyle='#042653'
  c.beginPath()
  for(const [x,y] of [[33,5],[223,5],[252,40],[252,730],[224,763],[32,763],[4,730],[4,40]])c.lineTo(x,y)
  c.closePath();c.fillStyle=deck;c.fill();c.stroke()
  c.fillStyle='#a6fff3'
  for(const x of [12,236]){
   c.fillRect(x,43,8,683)
   for(let i=0;i<11;i++)c.fillRect(x===12?24:227,56+i*61,5,28)
  }
  // Forward is the top edge of the texture in both driving cameras.
  for(const y of [36,273,510]){
   c.beginPath()
   c.moveTo(128,y);c.lineTo(218,y+115);c.lineTo(218,y+205)
   c.lineTo(128,y+103);c.lineTo(38,y+205);c.lineTo(38,y+115);c.closePath()
   c.lineWidth=18;c.strokeStyle='#033980';c.stroke()
   c.lineWidth=9;c.strokeStyle='#00efd3';c.stroke()
   c.fillStyle='#ffffff';c.fill()
  }
 },256,768,true)
 surface.transparent=false;surface.depthWrite=true;surface.alphaTest=.45
 const geo=new T.PlaneGeometry(1,1,1,12)
 const m=new T.Mesh(geo,surface)
 world.add(m)
 return m
}

export function paintPads(s,time,active){
 // Only one strip can be in the 155 m window. Reuse one texture and draw
 // call for the entire circuit, resampling the road only when it changes.
 const next=active&&speedStrips.find(p=>p.d>s-16&&p.d<s+139)
 if(!next){if(stripMesh)stripMesh.visible=false;return}
 const mesh=stripMesh??=createStrip()
 if(visibleStrip!==next){
  const geo=mesh.geometry,{position,uv}=geo.attributes
  for(let i=0;i<position.count;i++){
   const offset=(uv.getX(i)*2-1)*padHalfWidth
   const p=at(next.d+(uv.getY(i)-.5)*8.6,next.x+offset,.052)
   position.setXYZ(i,p.x,p.y,p.z)
  }
  position.needsUpdate=true;geo.computeBoundingSphere()
  visibleStrip=next
 }
 mesh.visible=true
 mesh.material.color.setScalar(reduce?1:.93+.15*Math.sin(time*6))
}
