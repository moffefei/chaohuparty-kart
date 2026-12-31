// Frame actual world positions, including the separate jetty and flight path.
// The camera follows the road tangent, not a player's steering or rank.
let sharedRig=null
export function framePack(){
 const lo=Math.min(...cars.map(c=>c.s)),hi=Math.max(...cars.map(c=>c.s))
 const s=(lo+hi)*.5,origin=at(s)
 const axis=at(s-10).sub(at(s+10));axis.y=0;axis.normalize()
 const side=V(axis.z,0,-axis.x)
 const points=cars.map(c=>shoreAt(c.detour,c.s,c.x,c.jumpHeight||0).sub(origin))
 const width=points.map(p=>p.dot(side))
 const left=Math.min(-6.7,...width),right=Math.max(6.7,...width)
 // Reset the lens after a resize, even when the race clock is paused.
 if(sharedRig?.aspect!==camera.aspect)sharedRig=null
 const narrow=clamp(1.3-camera.aspect,0,1)
 const fork=clamp((right-left-16)/32,0,1)
 // Follow the downhill grade from above the trailing driver. A flat
 // camera would disappear behind the first crest when four cars fan out.
 const descent=Math.max(featureMix(parkRun,s,32),featureMix(metroRun,s,16))*Math.max(0,-incline(s))
 const pitch=descent*.74+(reduce?.64:.38+.28*clamp((hi-lo)/29,0,1))+.14*narrow+.36*fork*narrow
 const back=axis.clone().multiplyScalar(Math.cos(pitch))
 back.y=Math.sin(pitch)
 const up=back.clone().cross(side)
 const elapsed=sharedRig?Math.max(0,state.time-sharedRig.at):0
 const blend=sharedRig?1-Math.exp(-elapsed*(reduce?3.8:6.2)):1
 const smooth=(old,target)=>old===undefined?target:old+(target-old)*blend
 const mid=smooth(sharedRig?.x,(left+right)/2)
 camera.fov=mobilePlay?landscapeFov(52,camera.aspect):52
 camera.near=.12
 camera.updateProjectionMatrix()
 const ty=Math.tan(camera.fov*pi/360),tx=ty*camera.aspect
 // Project the car envelopes into camera coordinates. For each y/z pair,
 // constrain the aim from both sides so the upper labels and lower HUD
 // never compete with the karts. Pull back immediately, ease back in.
 let distance=14,lower=-Infinity,upper=Infinity
 const bottom=innerHeight<430?.51:.60,top=innerHeight<430?.43:.52
 for(const [i,p] of points.entries()){
  const dz=p.dot(back),dy=p.dot(up)
  const wing=cars[i].detour?.height?shorePose(cars[i].detour,cars[i].s).wing:0
  const air=cars[i].drone?dronePose(cars[i].drone).frame:0
  const radius=2.15+wing*2.45+air*.73
  distance=Math.max(distance,dz+2.2+(Math.abs(width[i]-mid)+radius)/(.91*tx))
  lower=Math.max(lower,dy+2.7+wing*2.6+air*3+top*ty*(dz+1.5))
  upper=Math.min(upper,dy-1.25-bottom*ty*(dz+1.8))
 }
 distance=Math.max(distance,(lower-upper)/((top+bottom)*ty))
 const d=Math.max(distance,smooth(sharedRig?.d,distance))
 const min=lower-top*ty*d,max=upper+bottom*ty*d
 const lift=clamp(smooth(sharedRig?.lift,Math.min(max,Math.max(1.5,max*.82))),min,max)
 sharedRig={d,x:mid,lift,at:state.time,aspect:camera.aspect}
 const target=origin.addScaledVector(side,mid).addScaledVector(up,lift)
 camera.position.copy(target).addScaledVector(back,d)
 camera.lookAt(target)
 camera.updateMatrixWorld()
 // An arch already behind the pack must not slide between the eye and the karts.
 for(const [i,arch] of flags.entries()){
  const passed=wrap(lo-stops[i]-23)
  if(passed<100)arch.visible=false
 }
}

const sharedSeats=[]
let sharedBanner,sharedCount,sharedDistance,sharedBar
export function mountShared(root){
 sharedSeats.length=0
 root.innerHTML='<div id="sharedBanner"><b></b><span></span><strong></strong><i></i></div><div id="sharedCount"></div><div id="sharedStand"></div>'
 sharedBanner=$('sharedBanner')
 sharedBanner.querySelector('b').textContent=num(startAt)
 sharedBanner.querySelector('span').textContent=sprintRoute(startAt)
 sharedDistance=sharedBanner.querySelector('strong')
 sharedBar=sharedBanner.querySelector('i')
 sharedCount=$('sharedCount')
 for(const [i,c] of cars.entries()){
  const tag=document.createElement('div'),stat=document.createElement('div')
  tag.className='sharedTag'
  stat.className='sharedStat'
  tag.setAttribute('aria-hidden','true')
  tag.textContent='P'+(i+1)
  for(const el of [tag,stat])el.style.setProperty('--seat',seatColors[i])
  stat.innerHTML='<b></b><span></span><strong></strong><small></small><em></em>'
  stat.querySelector('b').textContent=tag.textContent
  stat.querySelector('span').textContent=teams[c.id][1]
  root.append(tag);$('sharedStand').append(stat)
  sharedSeats.push({tag,stat,rank:stat.querySelector('strong'),info:stat.querySelector('small'),note:stat.querySelector('em')})
 }
 sharedInfo(orderNow())
}
export function projectSeats(w,h){
 const narrow=w<=520||h<430,tw=narrow?32:42,th=narrow?23:30
 const visible=[]
 for(const [i,c] of cars.entries()){
  const tag=sharedSeats[i].tag
  tag.hidden=!!c.finish
  if(c.finish)continue
  const wing=c.detour?.height?shorePose(c.detour,c.s).wing:0
  const lift=c.drone?c.jumpHeight+3.1*dronePose(c.drone).frame:0
  const p=shoreAt(c.detour,c.s,c.x,2.5+3.55*wing+lift).project(camera)
  const x=clamp((p.x+1)*w*.5,tw/2+2,w-tw/2-2)
  const y=(1-p.y)*h*.5-8
  visible.push({tag,x,y})
 }
 // Stack markers only where silhouettes converge, keeping the same P number.
 visible.sort((a,b)=>b.y-a.y)
 const placed=[]
 for(const a of visible){
  let x=a.x,y=a.y
  const gap=tw+4
  const clear=()=>placed.every(b=>Math.abs(x-b.x)>=gap||Math.abs(y-b.y)>=th+5)
  // Keep the arrow close to its driver. First try a tiny lateral offset
  // when adjacent racers line up, then move into the next free row.
  for(let row=0;row<cars.length&&!clear();row++){
   const direction=a.x<w/2?-1:1
   for(const delta of [direction*9,-direction*9,0]){
    x=clamp(a.x+delta,tw/2+2,w-tw/2-2)
    if(clear())break
   }
   if(!clear())y-=th+5
  }
  y=Math.max(th+8,y)
  a.tag.style.transform='translate3d('+Math.round(x)+'px,'+Math.round(y)+'px,0) translate(-50%,-100%)'
  placed.push({x,y})
 }
}
export function sharedInfo(order){
 const set=(el,value)=>{if(el.textContent!==value)el.textContent=value}
 const t=state.time
 set(sharedCount,t<0?String(Math.ceil(-t)):t<.55?'GO!':'')
 set(sharedDistance,'剩 '+raceDistance.label(order[0].s))
 sharedBar.style.transform='scaleX('+raceDistance.progress(order[0].s)+')'
 for(const [i,c] of cars.entries()){
  const p=sharedSeats[i]
  set(p.rank,'第 '+(order.indexOf(c)+1)+' 名')
  const speed=Math.round(c.speed*3.6)
  set(p.info,c.finish?c.clock.toFixed(2)+' 秒':c.coins+' 币 · 弹 '+c.bomb)
  const note=c.finish?'已冲线':t<c.until?c.notice:t<0?t>=-1?'现在点火':'准备':driveManual()&&c.speed<.3?splitPedal(i):c.catching?'追赶中':c.boost>0?'冲刺中':c.shield>0?'护盾 '+Math.ceil(c.shield)+'s':''
  const compact=innerWidth<=430&&note.length>6?note.split(' · ').at(-1):note
  set(p.note,droneNotice(c,true)||compact||speed+' km/h')
 }
}
