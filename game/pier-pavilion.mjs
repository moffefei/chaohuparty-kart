// Garden miniatures face +Z. Keep the wall openings and the space under
// the roof open to the lake, including when viewed from the reverse camera.
const pierGlaze=[
 {tile:0x264569,edge:0x5184a3,post:0xbd3621,light:0xff4523},
 {tile:0x21535c,edge:0x51a49b,post:0xa53b22,light:0xff7915},
 {tile:0x313c63,edge:0x687caa,post:0xcc412a,light:0xff3345}
]
const pierDrum=new T.CylinderGeometry(1,1,1,10)
const pierHex=new T.CylinderGeometry(1,1,1,6,1,false,pi/6)
const pierSilk=new T.SphereGeometry(1,12,7)
function pierLantern(p,x,y,z,color){
 const lamp=group(p,x,y,z)
 mesh(lamp,pierDrum,0x6d321e,0,-.21,0,.034,.44,.034)
 mesh(lamp,pierSilk,color,0,-.74,0,.422,.46,.422)
 for(const h of [-1,1]){
  mesh(lamp,pierDrum,0xffc148,0,-.74+h*.396,0,.242,.095,.242)
  mesh(lamp,pierDrum,0xff8835,0,-.74+h*.184,0,.395,.039,.395)
 }
 mesh(lamp,pierDrum,0xf4431c,0,-1.34,0,.076,.387,.076)
 mesh(lamp,pierDrum,0xffd85b,0,-1.215,0,.084,.084,.084)
}

// Indexed surfaces allow the lifted corners, edge bands and soffit to
// share the same sweep. Rows run outward from the apex of each roof face.
function pierSweep(p,color,cols,rows,sample,reverse=false){
 const points=[],indices=[]
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  points.push(...sample(i*2/cols-1,j/rows))
  if(!j||!i)continue
  const a=j*(cols+1)+i,b=a-cols-1
  if(reverse)indices.push(b-1,b,a-1,b,a,a-1)
  else indices.push(b-1,a-1,b,b,a-1,a)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setIndex(indices);g.computeVertexNormals()
 set(p,new T.Mesh(g,paint(color)),0,0,0)
}

export function pierPavilion(p,variant=0){
 const {tile,edge,post,light}=pierGlaze[variant%3]
 const sun=0xffc449,stone=0xffebcd,red=0x83261c,slate=0x172842
 for(const [y,r,h,c] of [[.16,4.15,.32,0x958f89],[.43,4,.24,0xcbbbab],[.61,4.12,.14,stone]]){
  mesh(p,pierHex,c,0,y,0,r,h,r)
 }
 for(let i=0;i<3;i++){
  box(p,stone,0,.085+i*.17,3.95-i*.26,2.53,.17+i*.34,1.14)
 }
 const cos30=Math.cos(pi/6)
 // Rising corner horns and longitudinal ridges on each tiled face.
 function roof(u,v,dy=0){
  const flare=u**4*v**3
  const r=.16+4.24*v+.39*flare
  const y=5.99+3.19*(1-v)**2+.81*flare
  return [r*u*.5,y+dy,r*cos30]
 }
 const bay=group(p)
 pierSweep(bay,tile,32,9,(u,v)=>roof(u,v,.067*v*Math.cos(u*8*pi)))
 pierSweep(bay,red,12,5,(u,v)=>roof(u,v,-.29),true)
 for(const [c,top,h] of [[edge,.073,.14],[slate,-.067,.129],[sun,-.196,.097]]){
  pierSweep(bay,c,16,1,(u,v)=>roof(u,1,top-v*h))
 }
 // A raised, gold-edged hip joins adjacent roof faces.
 for(const [c,start,r] of [[edge,0,.122],[sun,.115,.049]]){
  pierSweep(bay,c,6,9,(u,v)=>{
   const [x,y,z]=roof(1,v)
   return [x+r*cos30*Math.cos(pi*u),y+start-r*Math.sin(pi*u),z-r*.5*Math.cos(pi*u)]
  })
 }
 const corner=group(bay)
 corner.rotation.y=pi/6
 mesh(corner,pierSilk,sun,0,6.96,4.8,.142,.17,.142)
 mesh(corner,pierDrum,post,0,3.17,3.16,.19,5.02,.19)
 for(const [y,r,h,c] of [[.87,.31,.38,stone],[1.075,.275,.11,slate],[1.23,.221,.09,sun],
   [4.84,.21,.1,sun],[5.06,.28,.31,red],[5.36,.34,.29,post],[5.56,.38,.13,sun]]){
  mesh(corner,pierDrum,c,0,y,3.16,r,h,r)
 }
 // Cantilevered brackets carry the eaves and the corner lanterns.
 for(let i=0;i<3;i++)box(corner,i===1?sun:post,0,5.35+i*.24,3.43+i*.13,.34,.25,1.25+i*.27)
 box(corner,red,0,6.025,4.1,.23,.25,1.37).rotation.x=-.42
 pierLantern(corner,0,5.68,4.32,light)
 const z=cos30*3.16
 box(bay,post,0,5.29,z,3.22,.53,.36)
 box(bay,edge,0,5.34,z,2.53,.225,.402)
 for(const y of [5.18,5.49])box(bay,sun,0,y,z,2.74,.045,.413)
 for(let i=-1;i<=1;i++)box(bay,sun,i*.65,5.34,z,.16,.16,.424).rotation.z=pi/4
 // Leave the stair bay open. The five other bays have leaning backrests.
 for(let i=1;i<6;i++){
  const side=bay.clone()
  side.rotation.y=i*pi/3
  p.add(side)
  box(side,red,0,1.31,z,2.97,.19,.72)
  box(side,post,0,1.41,z,2.95,.085,.73)
  box(side,post,0,2.06,z+.24,2.97,.15,.16)
  for(let j=-2;j<=2;j++){
   box(side,red,j*.56,1.72,z+.12,.098,.72,.1).rotation.x=.38
   if(Math.abs(j)===2)box(side,red,j*.56,.96,z,.18,.62,.42)
  }
 }
 // Pair of low stone balustrades framing the steps.
 for(const side of [-1,1]){
  for(const [d,h] of [[3.32,1.66],[4.41,.97]]){
   box(p,stone,side*1.37,h/2,d,.29,h,.29)
   mesh(p,gem,stone,side*1.37,h+.09,d,.226,.226,.226)
  }
  box(p,stone,side*1.37,1.16,3.86,.22,.19,1.29).rotation.x=.565
 }
 const finial=[[0,8.87],[.56,9.02],[.48,9.22],[.23,9.34],[.42,9.58],[.42,9.89],
  [.17,10.11],[.23,10.22],[.12,10.36],[0,10.71]].map(([r,y])=>new T.Vector2(r,y))
 mesh(p,new T.LatheGeometry(finial,14),sun,0,0,0,1,1,1)
}

export function pierMoonGate(p,variant=0){
 const {tile,edge,light}=pierGlaze[variant%3]
 const chalk=0xfff6dd,ink=0x203146,trim=0xc6b9a1
 const opening=new T.Shape()
 opening.moveTo(-2.48,0);opening.lineTo(-2.48,4.81)
 opening.lineTo(2.48,4.81);opening.lineTo(2.48,0);opening.closePath()
 const moon=new T.Path()
 moon.absarc(0,2.21,1.98,0,TAU,false)
 opening.holes.push(moon)
 const surround=new T.ExtrudeGeometry(opening,{depth:.61,bevelEnabled:false,curveSegments:24})
 set(p,new T.Mesh(surround,paint(chalk)),0,0,-.305)
 for(const [radius,wire,c] of [[2.05,.129,ink],[2.222,.041,trim]]){
  const rim=new T.TorusGeometry(radius,wire,6,48)
  for(const face of [-1,1])mesh(p,rim,c,0,2.21,face*.309,1,1,1)
 }
 box(p,trim,0,.073,0,1.95,.146,1.38)
 // Wall caps rise at the ends, with a dark ridge, eaves and tile ends.
 function cap(parent,y,w,wall){
  const roof=group(parent,0,y,0)
  // Fill the gable between the level plaster and each rising corner.
  box(roof,chalk,0,.073,0,2*wall-.012,.162,.49)
  for(const face of [-1,1]){
   const side=group(roof)
   if(face<0)side.rotation.y=pi
   pierSweep(side,tile,16,1,(u,v)=>[u*w,.4-.364*v+.38*u**4,.66*v])
   pierSweep(side,ink,16,1,(u,v)=>[u*w,.038-.164*v+.38*u**4,.66])
   pierSweep(side,ink,16,1,(u,v)=>[u*w,-.126+.38*u**4,.66*(1-v)])
   pierSweep(side,ink,2,1,(u,v)=>[w,.254+(1-v)*(.526-.364*Math.abs(u)),u*.66],true)
   pierSweep(side,edge,16,1,(u,v)=>[u*w,.481-.137*v+.38*u**4,.103])
   for(let j=-6;j<=6;j++){
    const u=j/6.4
    mesh(side,pierDrum,edge,u*w,.38*u**4,.67,.088,.09,.088).rotation.x=pi/2
   }
  }
  pierSweep(roof,ink,16,1,(u,v)=>[u*w,.484+.38*u**4,.206*v-.103])
  for(const side of [-1,1])mesh(roof,gem,ink,w*side,.69,0,.116,.228,.125)
 }
 cap(p,4.78,2.93,2.48)
 for(const sign of [-1,1]){
  const wing=group(p,4.36*sign,0,0)
  box(wing,chalk,0,.76,0,3.76,1.52,.5)
  box(wing,0x819098,0,.24,0,3.76,.48,.6)
  box(wing,ink,0,.53,0,3.76,.1,.64)
  box(wing,chalk,0,3.64,0,3.76,.69,.5)
  for(const j of [-1,1]){
   box(wing,chalk,j*1.35,2.41,0,1.06,1.81,.5)
   box(wing,tile,j*.884,2.41,0,.176,1.89,.619)
   box(wing,tile,0,2.412+j*.886,0,1.91,.154,.623)
   box(wing,edge,0,2.41+j*.37,0,1.58,.066,.15)
   box(wing,edge,j*.37,2.41,0,.066,1.58,.15)
   for(const h of [-1,1])box(wing,tile,j*.4,2.41+h*.4,0,.092,1.13,.193).rotation.z=j*h*pi/4
  }
  box(wing,tile,0,2.41,0,.48,.48,.194).rotation.z=pi/4
  box(wing,0xffbf45,0,2.41,0,.31,.31,.212).rotation.z=pi/4
  cap(wing,3.95,2.05,1.88)
  const end=group(wing,sign*1.787,0,0)
  box(end,chalk,0,2.155,0,.46,4.31,.685)
  box(end,ink,0,4.34,0,.74,.24,.97)
  box(end,tile,0,4.58,0,.45,.26,.56)
  box(p,ink,sign*2.51,4.59,0,.14,.125,1.93)
  for(const side of [-1,1])pierLantern(p,sign*2.51,4.54,.91*side,light)
 }
}
