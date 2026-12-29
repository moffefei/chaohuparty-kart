// Round station chainage once, so adjacent stages share the very same metre.
export function courseDistances(stations){
 const metres=stations.map(Math.round)
 const km=m=>(m/1000).toFixed(3)+' km'
 return {lap:km(metres.at(-1)-metres[0]),stages:metres.slice(1).map((end,i)=>km(end-metres[i]))}
}

// A full starting grid spans less than one pixel on the lap map. Try the
// exact anchor first, then nearby slots, without ever moving the player.
const mapSlots=[[0,0,0]]
for(const [radius,count] of [[100,6],[138,8],[200,12],[264,16],[330,20],[400,24]]){
 for(let i=0;i<count;i++){
  const a=i*2*Math.PI/count
  mapSlots.push([radius*Math.cos(a),radius*Math.sin(a),radius])
 }
}
export function placeRivals(player,markers,box){
 for(let i=0;i<markers.length;i++){
  const m=markers[i]
  // For close racing, favour the side of the player the car is really on.
  // Keep the previous slot on near ties to prevent flickering on bends.
  const vx=m.anchorX-player.x,vy=m.anchorY-player.y
  const distance=Math.hypot(vx,vy)
  let best=Infinity,chosen=mapSlots[0]
  for(const slot of mapSlots){
   const [dx,dy,radius]=slot
   if(radius>best)break
   const x=m.anchorX+dx,y=m.anchorY+dy
   if(x<box.x+48||x>box.x+box.width-48||y<box.y+48||y>box.y+box.height-48)continue
   if((x-player.x)**2+(y-player.y)**2<128**2)continue
   let clear=true
   for(let j=0;j<i;j++){
    if((x-markers[j].x)**2+(y-markers[j].y)**2<98**2){clear=false;break}
   }
   if(!clear)continue
   const alignment=distance&&radius?(vx*dx+vy*dy)/(distance*radius):1
   const cost=radius+(1-alignment)*32+(slot===m.slot?0:8)
   if(cost<best){best=cost;chosen=slot}
  }
  m.slot=chosen
  m.x=m.anchorX+m.slot[0];m.y=m.anchorY+m.slot[1]
 }
}

// Mounted only when the field changes. The ride map clones the outline and
// player pin but drops the entire station layer, including this group.
export function mountRaceMap(svg,field,driver,project){
 const pin=svg.querySelector('#pin'),layer=svg.querySelector('#mapRivals')
 const links=document.createElementNS(svg.namespaceURI,'path')
 links.setAttribute('fill','none')
 links.setAttribute('stroke-width',14)
 layer.replaceChildren(links)
 const markers=field.filter(car=>car!==driver).map(car=>{
  const dot=document.createElementNS(svg.namespaceURI,'circle')
  dot.setAttribute('r',38)
  layer.append(dot)
  return {car,dot}
 })
 svg.classList.toggle('racing',markers.length>0)
 svg.setAttribute('aria-label',markers.length?'环巢湖赛道，大橙点是你，'+markers.length+' 个小青点代表对手，白点是站点':'环巢湖赛道进度')
 return ()=>{
  const player=project(driver)
  pin.setAttribute('cx',player.x);pin.setAttribute('cy',player.y)
  if(!markers.length)return
  for(const m of markers){
   const p=project(m.car)
   m.anchorX=p.x;m.anchorY=p.y
  }
  placeRivals(player,markers,svg.viewBox.baseVal)
  let lines=''
  for(const {dot,x,y,anchorX,anchorY} of markers){
   dot.setAttribute('cx',x);dot.setAttribute('cy',y)
   if(x!==anchorX||y!==anchorY)lines+='M'+anchorX+','+anchorY+'L'+x+','+y
  }
  links.setAttribute('d',lines)
 }
}
