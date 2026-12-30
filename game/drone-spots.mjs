// Local road distances, measured from each sprint's start arch station.
// The first pickup sits between the gift row and the Binhu fork. The return
// journey at Guishan needs a shorter hop to leave the last delivery in reach.
export function droneSpots(stops,junctions){
 const rows=[
  [116,0,98],
  [272,1],
  [1295,-1],
  [1306,1],
  [477,-1,160],
  [1821,1],
  [424,0],
  [1442,-1],
  [852,1],
  [119,0]
 ]
 return rows.map(([offset,lane,span=210],stage)=>{
  const d=stops[stage]+offset
  const branch=junctions.find(f=>f.stage===stage&&f.start>d)
  // Let the driver take back the wheel before the next choice of lanes.
  const limit=Math.min(stops[stage+1]-24,branch?branch.start-11:Infinity)
  return {d,x:lane*3.55,span:Math.min(span,limit-d)}
 })
}
