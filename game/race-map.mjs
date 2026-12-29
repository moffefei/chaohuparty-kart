// Round station chainage once, so adjacent stages share the very same metre.
export function courseDistances(stations){
 const metres=stations.map(Math.round)
 const km=m=>(m/1000).toFixed(3)+' km'
 return {lap:km(metres.at(-1)-metres[0]),stages:metres.slice(1).map((end,i)=>km(end-metres[i]))}
}

// Use only race progress, including on detours. Equal progress must land
// on the same point, regardless of lane, rank or starting slot.
export function mountRaceMap(svg,field,driver,pointAt,scale){
 const pin=svg.querySelector('#pin'),layer=svg.querySelector('#mapRivals')
 layer.replaceChildren()
 const markers=field.map(car=>{
  if(car===driver)return {car,dot:pin}
  const dot=svg.ownerDocument.createElementNS(svg.namespaceURI,'circle')
  dot.setAttribute('r',34)
  layer.append(dot)
  return {car,dot}
 })
 const count=field.length-1
 svg.classList.toggle('racing',count>0)
 svg.setAttribute('aria-label',count?'环巢湖赛道，橙色圆环是你，青点代表 '+count+' 名对手，白点是站点。距离近时标记重叠。':'环巢湖赛道进度')
 return ()=>{
  for(const {car,dot} of markers){
   const p=pointAt(car.s)
   dot.setAttribute('cx',p.x/scale);dot.setAttribute('cy',p.z/scale)
  }
 }
}
