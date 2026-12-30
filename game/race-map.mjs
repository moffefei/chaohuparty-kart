// S601 has one published length. The ten game stations are estimates along
// that alignment. Round cumulative marks once to avoid losing metres per leg.
export function courseDistances(stations,roadMetres){
 const end=stations.length-1
 const marks=stations.map(s=>Math.round(s/stations[end]*roadMetres))
 const km=m=>(m/1000).toFixed(3)+' km'
 function section(first=0,last=end,grid=stations[first]){
  // The front row starts beyond the gate. Give the whole grid the full
  // distance at launch, then meet every subsequent gate at its exact mark.
  function position(s){
   if(s<=grid)return marks[first]
   for(let i=first;i<last;i++)if(s<stations[i+1]){
    const from=i===first?grid:stations[i]
    return marks[i]+(s-from)/(stations[i+1]-from)*(marks[i+1]-marks[i])
   }
   return marks[last]
  }
  const remaining=(s,to=stations[last])=>Math.max(0,Math.ceil(position(to)-position(s)))
  const progress=s=>(position(s)-marks[first])/(marks[last]-marks[first])
  const label=(s,to)=>{
   const left=remaining(s,to)
   return left<1000?left+' m':km(left)
  }
  return {remaining,progress,label}
 }
 return {lap:km(roadMetres),stages:marks.slice(1).map((end,i)=>km(end-marks[i])),section}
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
