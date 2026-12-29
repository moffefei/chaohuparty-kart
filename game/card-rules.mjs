// Fixed collector numbers. Rarity has no effect on game balance.
const printRuns={
 SSS:[4,32,49,64,85],
 SSR:[2,9,19,25,37,41,61,77,89,95],
 SR:[1,7,11,18,24,30,38,39,45,50,59,68,73,78,83,90,97,98],
 R:[3,5,12,13,17,20,21,28,31,35,40,42,47,51,52,55,60,62,65,69,71,75,80,84,87,91,94]
}
export const cardRanks=[...Object.keys(printRuns),'N']
export function cardRank(id){
 return Object.keys(printRuns).find(k=>printRuns[k].includes(id))||'N'
}
export function cardSeries(id){
 return id<=36?'模型基础':id<=60?'厂商产品':id<=84?'创业实战':'环湖风景'
}
// 42 calendar stops. One landscape per three stops and one at the finish.
export function tourSeed(i){
 if(i===41)return 99
 return i%3===0?85+i/3:22+i-Math.floor(i/3)
}
// 37 is coprime to 99. Even replaying just one stage can complete the set.
// After completion still prefer distinct cards within a single ride.
export function nextCollectible(seed,owned,used){
 for(const seen of [owned,used]){
  for(let k=0;k<99;k++){
   const id=1+(seed-1+k*37)%99
   if(!seen.has(id))return id
  }
 }
 return seed
}
// Direct awards occupy 1–49 and 85–99. The other 35 are the next award
// after 13–47. This keeps every locked target reachable within two visits.
export function routeToCard(id,owned){
 const first=id>=50&&id<=84?id-37:id
 const times=first===id||owned.has(first)?1:2
 if(first<=10)return {mode:'sprint',index:first-1,times}
 if(first<=22)return {mode:'annual',index:first-11,times}
 for(let index=0;index<42;index++)if(tourSeed(index)===first)return {mode:'ride',index,times}
 throw Error('No route for card '+id)
}
