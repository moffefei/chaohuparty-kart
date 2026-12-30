// Course coordinates use the same longitudinal metres and logical lanes as race.mjs.
// Keep them deterministic for time trials. Families can reshuffle the presents each outing.
export const fairPowers={
 magnet:['算力磁铁','三道吸币',7],
 double:['双倍算力','一枚顶两枚',8],
 pulse:['降噪喇叭','震开前方障碍',1.1],
 rocket:['推理火箭','接力喷射',3.2],
 bubble:['泡泡护航','挡撞反弹',7],
 clone:['分身小队','帮接包裹和彩球',8]
}
const fairLanes=[-3.55,0,3.55]
export function fairPlan(from,to,stage,items=[],gates=[],routes=[],seed=0){
 const plan=[],protectedPoints=gates.map(g=>g.d)
 for(const o of items)if(!o.used&&['chip','soft','box','drone'].includes(o.type))protectedPoints.push(o.d)
 const L=to-from
 // Three choice rows, one three-balloon slalom, one launch, and one moving target
 // per kilometre. Each stretch has a different order, mirror and racing line.
 const beats=Math.max(1,Math.round(L/1000)),span=L/beats
 let row=0
 function slot(preferred,kind){
  for(let delta=0;delta<=65;delta++){
   for(const sign of [-1,1]){
    const d=preferred+sign*delta
    if(d<from+62||d>to-(kind==='ramp'?72:36))continue
    if(protectedPoints.some(p=>Math.abs(p-d)<(kind==='ramp'?19:14)))continue
    if(routes.some(f=>d>=f.start-(kind==='ramp'?63:30)&&d<=f.end+18))continue
    if(plan.some(e=>Math.abs(e.d-d)<(kind==='balloon'&&e.kind==='balloon'?32:e.kind==='ramp'||kind==='ramp'?58:39)))continue
    return d
   }
  }
 }
 function add(kind,near,x=0,details={}){
  const d=slot(near,kind)
  if(d===undefined)return false
  const next={kind,d,x,used:false,...details}
  if(kind==='gift'){
   const types=['double','magnet','rocket','bubble','clone','pulse']
   const offset=(stage*2+Math.floor(row/2)+row%2*3+seed)%6
   fairLanes.forEach((lane,i)=>plan.push({...next,x:lane,power:types[(offset+i)%6]}))
   row++
  }else plan.push(next)
  return true
 }
 for(let i=0;i<beats;i++){
  const base=from+i*span,variant=(stage+i)%3,side=(stage+i+seed)%2?1:-1
  const place=f=>base+span*f
  add('gift',base+97)
  const ramp=variant===0?base+166:place(variant===1?.73:.49)
  const under=items.find(o=>o.type==='drone'&&o.d<ramp&&o.d+o.span>ramp)
  add('ramp',ramp,variant===0&&under?.x===0?-3.55:variant===0?0:side*3.55)
  add('gift',place(variant===1?.41:.395))
  add('gift',place(variant===1?.825:.672))
  const stream=variant===0?.475:variant===1?.195:.72
  // Never leave a partly populated set presented as a full combo.
  const chain=plan.length
  for(const alt of [stream,.5,.2,.78,.3]){
   let ok=true
   for(let j=0;j<3;j++){
    if(!add('balloon',place(alt)+j*48,[0,side*3.55,0][j],{group:i,index:j})){ok=false;break}
   }
   if(ok)break
   plan.length=chain
  }
  add('star',place(variant===0?.889:variant===1?.49:.23),0,{phase:stage+i+seed})
  if(!plan.some(e=>e.kind==='ramp'&&e.d>base&&e.d<base+span))add('ramp',place(.91))
  if(!plan.some(e=>e.kind==='star'&&e.d>base&&e.d<base+span))add('star',place(.925),0,{phase:i+stage})
 }
 return plan.sort((a,b)=>a.d-b.d||a.x-b.x)
}
export function fairClear(plan,item){
 // Preserve story chips, deliveries and calendar actions at their exact coordinates.
 if(!['monster','block','bomb','shield','coin'].includes(item.type))return false
 return plan.some(e=>{
  const offset=item.d-e.d
  if(e.kind==='ramp'&&offset>=-13&&offset<=3)return true
  return Math.abs(offset)<(item.type==='coin'?5:item.type==='monster'||item.type==='block'?20:11)
 })
}
export function fairRun(){
 return {powers:{},gifts:0,pops:0,sets:0,stars:0,tricks:0,leaps:0,cheers:0,
  chain:0,flight:null,notice:'',until:0,burst:0,events:[],setKey:null}
}
export function fairPower(run,kind,time){return time>=0&&run.powers[kind]>time}
export function fairGrant(run,car,kind){
 run.gifts++
 delete run.powers[kind]
 run.powers[kind]=car.time+fairPowers[kind][2]
 if(kind==='rocket'&&!car.ban){car.hit=0;car.boost=Math.max(car.boost,3.2)}
 if(kind==='bubble')car.shield=Math.max(car.shield,7)
}
export function fairStar(event,time){
 return 3.55*Math.sin(event.phase*1.7+time*1.45)
}
export function fairTake(run,event,car){
 if(event.used)return false
 event.used=true
 if(car.detour)return false
 const gap=Math.abs(event.x-car.x)
 if(event.kind==='balloon'){
  if(event.index===0||run.setKey!==event.group)run.chain=0
  run.setKey=event.group
  if(gap>1.94&&!fairPower(run,'clone',car.time)){run.chain=0;return false}
  run.pops++;run.chain++
  if(run.chain===3)run.sets++
  return true
 }
 if(event.kind==='gift'){
  // The painted line belongs to exactly one choice, even on a perfect split.
  const choice=Math.abs(car.x)<=1.775?0:Math.sign(car.x)*3.55
  if(event.x!==choice)return false
  fairGrant(run,car,event.power)
  return true
 }
 if(gap>(event.kind==='star'?1.84:1.775))return false
 if(event.kind==='star')run.stars++
 else if(event.kind==='ramp'){
  run.leaps++
  run.flight={start:car.time,duration:1.22,trick:null}
  car.immune=Math.max(car.immune,1.22)
 }
 return true
}
export function fairTrick(run,time){
 const f=run.flight
 if(!f||f.trick!==null||time<f.start||time>=f.start+f.duration-.04)return false
 f.trick=time
 run.tricks++
 return true
}
export function fairPose(flight,time){
 const end=flight.start+flight.duration
 const u=time>=end?1:Math.max(0,(time-flight.start)/flight.duration)
 // Ballistic launch from the 1.1 m lip. Keep the camera level when spinning.
 const height=(1-u)*(1.1+9.8*u)
 const t=flight.trick
 // With little airtime left, flick the tail and line it back up instead
 // of snapping out of a half-completed rotation on landing.
 const left=t===null?0:flight.start+flight.duration-t
 const move=left>0?Math.min(1,Math.max(0,(time-t)/left)):0
 const spin=left>=.54?move:0
 const whip=left<.54?Math.min(.7,left*2)*Math.sin(Math.PI*move):0
 return {height,whip,pitch:.24*(1-2*u),spin:spin*spin*(3-2*spin),land:u>=1}
}
export function fairScore(run){
 return run.tricks*3+run.pops+run.sets*2+run.stars*3+run.cheers
}
