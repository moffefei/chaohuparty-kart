// Stations along the original closed centreline. Both routes share the same
// race progress; local x and the offset use the same track units.
export function shoreRoutes(stations){
 return [
  [0,225,140,22,8,'滨湖飞渡'],
  [1,518,342,31,0,'长临河栈道',[1,0,-1,0]],
  [2,238,228,29,14,'中庙飞渡'],
  [3,874,390,29,0,'芦溪栈道',[1,0,-1,0,1]],
  [3,1615,212,26,12,'湿地飞渡',[1,0,1]],
  [4,170,245,27,0,'龟山栈道',[1,1,0,-1]],
  [5,363,232,30,15,'东湾飞渡'],
  [5,1335,343,30,0,'东湾栈道',[0,-1,0,1]],
  [6,970,218,27,13,'银屏山飞渡'],
  [7,210,184,26,10,'渔港飞渡',[1,0,1]],
  [7,852,400,28,0,'槐林栈道',[1,0,1,0,-1]],
  [8,298,323,29,0,'河口栈道',[0,1,0,-1]],
  [9,483,222,27,13,'西岸飞渡']
 ].map(([stage,offset,span,width,height,name,lanes])=>{
  const start=stations[stage]+offset,end=start+span
  // Each second fork has its own line. Even a novice can take both
  // opening rings at Guishan by staying right after entering the pier.
  const line=lanes||(stage%2?[1,0,-1]:[1,-1,0])
  const beats=height?[.28,.5,.72]:line.length===5?[.18,.34,.5,.66,.82]:[.22,.406,.594,.78]
  const rings=stage===0?[[.33,3.55],[.75,0]]:line.map((lane,i)=>[beats[i],lane*3.55])
  return {start,end,stage,name,width,height,span,rings:rings.map(([fraction,x])=>({d:start+fraction*span,x}))}
 })
}
function shoreEase(n){
 const u=Math.min(1,Math.max(0,n))
 return u*u*(3-2*u)
}
export function shorePose(path,s){
 const a=s-path.start,b=path.end-s,edge=Math.min(a,b)
 if(edge<=0)return {x:0,y:0,wing:0}
 // Reach open water early. Two shallow bays leave long views along the
 // waterline without a kink where the straight and the bends join.
 const approach=path.height?path.span*.4:Math.min(path.span*.32,92)
 let width=path.width*shoreEase(edge/approach)
 if(!path.height&&edge>approach){
  const t=(a-approach)/(path.span-2*approach)
  width+=Math.min(5,path.span*.012)*Math.sin(Math.PI*t)**2*Math.sin(2*Math.PI*t)
 }
 // Keep the entire width flush until the inside edge has cleared all
 // three main lanes. The launch and landing ramps are symmetric.
 const lead=path.span*(path.stage===0 ? .237 : .21)
 const lift=Math.max(0,edge-lead)/(path.span/2-lead)
 const y=path.height?path.height*Math.sin(Math.PI*.5*lift)**2:.46*shoreEase((width-13.4)/5)
 return {x:width,y,wing:path.height?shoreEase((edge-lead+10)/16):0}
}
export function passJunction(car,before,route){
 if(!route||car.finish||car.s<=before)return
 if(before<route.start&&car.s>=route.start&&car.lastJunction!==route){
  car.lastJunction=route
  if(car.x<1.85)return 'main'
  car.detour=route;car.rings=0;car.nextRing=0
  if(route.height)car.flights++
  else car.piers++
  return 'fork'
 }
 if(car.detour!==route)return
 if(car.s>=route.end){
  car.detour=null
  if(car.rings>=2&&!car.hit&&!car.ban){car.boost=Math.max(car.boost,1.45);return 'jet'}
  return 'merge'
 }
 const ring=route.rings[car.nextRing]
 if(ring&&car.s>=ring.d){
  car.nextRing++
  if(Math.abs(car.x-ring.x)<=1.98){
   car.coins+=2;car.rings++;car.goldRings++
   return 'gold'
  }
  return 'miss'
 }
}
// Never put a ground ambush across the open-water route. Keep every
// appearance in sequence, and allow a full warning after the merge.
export function shoreMarks(marks,routes){
 return marks.map(d=>{
  const fork=routes.find(f=>d>f.start-34&&d<f.end+70)
  if(!fork)return d
  return d<(fork.start+fork.end)/2?fork.start-40:fork.end+77
 })
}
export function shoreTarget(c,route){
 if(!route)return
 if(c.detour)return route.rings[c.nextRing]?.x??0
 if(c.s<route.start&&c.s>=route.start-54&&(c.grid+route.stage)%3===0)return 3.55
}
export function sameRoad(car,field){
 return field.some(c=>c.detour!==car.detour)?field.filter(c=>c.detour===car.detour):field
}
