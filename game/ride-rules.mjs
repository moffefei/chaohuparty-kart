// Per-run receipts are distinct from the persistent collection.
export function runAlbum(){
 const found=new Map()
 return {
  get count(){return found.size},
  get ids(){return [...found.keys()]},
  get newCount(){return [...found.values()].filter(Boolean).length},
  record(id,fresh){
   if(!Number.isInteger(id)||id<1||found.has(id))return false
   found.set(id,fresh)
   return true
  },
  clear(){found.clear()}
 }
}

// One short, distinct stretch per driver. Only completed legs earn points.
export function relayTotals(legs){
 return legs.reduce((sum,lap)=>({
  coins:sum.coins+lap.coins, time:sum.time+lap.time,streaks:sum.streaks+lap.streaks
 }),{coins:0,time:0,streaks:0})
}
export function assistAim(car,items,turn){
 if(turn||car.detour||car.nudge!==undefined)return turn
 const near=items.find(o=>!o.used&&o.d>car.s&&o.d-car.s<36&&(o.type==='coin'||o.type==='chip'))
 if(!near)return 0
 return Math.max(-1,Math.min(1,(near.x-car.x)*1.1))
}
export function coinStreak(car,coin){
 const gap=coin.d-car.prevCoin
 car.chainSize=gap>0&&gap<=7&&coin.x===car.prevBank?car.chainSize+1:1
 car.prevCoin=coin.d;car.prevBank=coin.x
 if(car.chainSize!==5||car.ban>0||car.hit>0)return false
 car.streaks++
 car.boost=Math.max(car.boost,1.45)
 return true
}

// A second person can time this from the keyboard or touch screen.
export function cheerFor(car){
 if(!car.running||car.done||car.time<0||car.cheerAt>car.time)return false
 car.cheerAt=car.time+8
 car.shield=Math.max(car.shield,4)
 car.boost=Math.max(car.boost,1.8)
 return true
}
