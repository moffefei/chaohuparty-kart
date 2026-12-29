// Pure game rules. The same module runs in the single-file build and in Node.
export function loadStamps(value,limit=10) {
 try {
  const data=JSON.parse(value)
  if (Array.isArray(data)) return new Set(data.filter(i=>Number.isInteger(i)&&i>=1&&i<=limit))
 } catch {}
 return new Set()
}

// Isolated replay of the episode 08 fixture. No race or renderer state is shared.
export function repeatDodge({raceGrid,blockadeRoute,moveCar,stepBlockade,teams}) {
 // Freeze the episode's original sample even as more playable teams join.
 const sample=teams.slice(0,10),hits=[0,0]
 for(const hz of [60,90,120]) for(const id of sample.keys()) for(const lane of [-1,0,1]) {
  for (const [i,delay] of [.45,.50].entries()) {
   const route=blockadeRoute(0,1007,null,()=>0)
   const car=raceGrid(id,0)[4],dt=1/hz
   Object.assign(car,{time:1,s:route.marks[0]-60,speed:46,boost:2,x:lane*3.55})
   if(stepBlockade(route,car,[car],dt)!=='warn') throw Error('Missing warning')
   let thrown, verdict
   for(let f=0;f<2*hz;f++) {
    const turn=thrown!==undefined && f>=thrown+delay*hz && f<thrown+(delay+.36)*hz
    moveCar(car,turn?(lane===1?-1:1):0,false,dt,30,false)
    const event=stepBlockade(route,car,[car],dt)
    if(event==='throw') thrown=f
    if(event==='sealed'||event==='dodge'){verdict=event;break}
   }
   if(!verdict) throw Error('Missing verdict')
   if(verdict==='sealed') hits[i]++
  }
 }
 return {pairs:sample.length*9,hits}
}

// A single loadout slot. No questions, consumable items or stacking.
export const perks=['算力币 +2','Token 炸弹 +1','护盾 6 秒']
export function supplyOf(id){
 return Number.isInteger(id)&&id>=1&&id<=99?(id-1)%3:-1
}
export function startSupply(car,id){
 const bonus=supplyOf(id)
 if(bonus===0)car.coins+=2
 if(bonus===1)car.bomb=Math.min(3,car.bomb+1)
 if(bonus===2)car.shield=6
 return perks[bonus]
}
