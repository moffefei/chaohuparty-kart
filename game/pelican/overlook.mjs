// The title camera looks back across Chaohu from the starting terrace.
// Keep all the skyline details in a single, title-only, unshadowed batch.
function overlook(scene){
 const vista=group(scene),shore=group(vista)
 const {sin,cos,PI}=Math
 const sky=paintedMap(8,256,(c,w,h)=>{
  const sky=c.createLinearGradient(0,0,0,h)
  for(const [t,color] of [[0,'#1780df'],[.41,'#42bff8'],[.78,'#aff3fc'],[1,'#fff7c5']])sky.addColorStop(t,color)
  c.fillStyle=sky;c.fillRect(0,0,w,h)
 })
 mesh(vista,new T.PlaneGeometry(172,32),new T.MeshBasicMaterial({map:sky,fog:false,side:T.DoubleSide}),0,14.3,54)
 const puff=shape('cloudbank',()=>new T.SphereGeometry(1,16,9))
 const cloud=group(vista)
 for(let i=0;i<7;i++){
  const x=-26+i*10,z=23+4*sin(i*19),y=6.3+.93*cos(5*i)
  for(let k=0;k<6;k++){
   const size=1.22+.39*cos(k*4+i)
   mesh(cloud,puff,0xfffdf6,x+k*1.3,y+.3*sin(k),z).scale.set(size*1.4,size*(k===3?.99:.5),size*.61)
  }
 }
 batch(cloud).material=new T.MeshBasicMaterial({color:0xfffdf4})
 // Layered forest ridges under the distant shoreline.
 for(let row=0;row<2;row++){
  const strips=[],indices=[],colors=[]
  for(let i=0;i<=140;i++){
   const x=i*.55-38
   const height=2.85+.7*cos(x+.76*row)+.43*sin(1.33*x)+1.04*cos(.45*x+row)+row*1.33
   for(let j=0;j<4;j++){
    const y=height-j*(height+1.66)/3
    strips.push(x,y,31+row*9-j*.69+.53*cos(.65*x))
    const shade=new T.Color(row?0x698bb0:0x238d89)
    shade.lerp(new T.Color(0x9bdbdf),.2*j).toArray(colors,colors.length)
    const n=4*i+j
    if(i&&j)indices.push(n-5,n-4,n,n-5,n,n-1)
   }
  }
  const ridge=new T.BufferGeometry()
  ridge.setAttribute('position',new T.Float32BufferAttribute(strips,3))
  ridge.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  ridge.setIndex(indices)
  mesh(vista,ridge,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 }
 // A small, wooded island with the seven-storey octagonal tower.
 const island=group(vista,-3.63,-1.61,20)
 island.scale.set(.96,.9,.96)
 mesh(island,puff,0x257858,0,0,0).scale.set(4.8,1.96,3.92)
 for(let j=0;j<53;j++){
  const a=j*2.4,r=3.95*Math.sqrt((j+1)/53),h=1.84-r*r*.094
  const g=mesh(island,shape('shore-crown',()=>new T.IcosahedronGeometry(1,1)),[0x32ad65,0x53ac4c,0x24835b,0x79bf46][j%4],r*sin(a),h,r*.78*cos(a))
  g.scale.set(.97,.72+.21*sin(j),.84)
 }
 const tower=group(island,-.35,2.26,0)
 tower.rotation.y=PI/8
 for(let i=0;i<7;i++){
  const h=.51*i,r=.66-i*.049
  cyl(tower,0xffefca,0,h+.24,0,r*.89,r,.51,8)
  cyl(tower,0x213854,0,h+.44,0,r*1.26,r*1.19,.085,8)
  cyl(tower,0x507487,0,h+.51,0,r*.89,r*1.26,.105,8)
  for(let k=0;k<8;k++){
   const panel=group(tower,0,h,0)
   panel.rotation.y=(k+.5)*PI/4
   box(panel,0x183d53,0,.24,r*.9,.12,.2,.047)
   orb(panel,0x193853,0,.335,r*.901,.06,.057,.027)
   box(panel,0xb7a993,.328*r,.222,r*.9,.038,.41,.05)
  }
 }
 cyl(tower,0x255173,0,3.71,0,.063,.46,.37,8)
 cyl(tower,0xffda67,0,4.12,0,.012,.065,.55,8)
 batch(island)
 for(const [x,z,size] of [[-4.9,12,.54],[3.44,14,.74],[6.83,17,.63],[8.26,11,.67]]){
  const boat=group(shore,x,-1.46,z)
  boat.scale.setScalar(size)
  boat.rotation.y=.29*sin(x)
  cyl(boat,0x794222,0,.13,0,1.25,.81,.32,10).scale.z=.3
  bar(boat,0x4b3044,[0,0,0],[0,2.5,0],.046)
  for(let j=0;j<5;j++){
   const r=.89-j*.136
   box(boat,j===1?0xe95939:0xfff6d1,r*.4,.57+j*.374,.025,r,.36,.065).rotation.z=-.115
  }
 }
 // A slatted guardrail and ropes give scale to the edge of the lookout.
 for(let i=-4;i<=4;i++){
  const x=i*1.5
  cyl(shore,0x95532e,x,.31,7.87,.078,.087,.69,10)
  cyl(shore,0x5c4337,x,.59,7.87,.095,.095,.088,10)
  cyl(shore,0xffcc67,x,.66,7.87,.086,.102,.062,10)
  if(i===4)continue
  const cord=new T.QuadraticBezierCurve3(new T.Vector3(x,.55,7.87),new T.Vector3(x+.75,.16,7.87),new T.Vector3(x+1.5,.55,7.87))
  mesh(shore,new T.TubeGeometry(cord,9,.027,6),0xffdc92)
 }
 for(const side of [-1,1]){
  const flower=group(shore,side*1.43,.712,4.88)
  flower.rotation.set(-.89,.06,side*.16)
  flower.scale.setScalar(.35)
  peonyHead(flower)
  bar(shore,0x35874d,[side*1.72,.015,5.02],[side*1.43,.72,4.88],.031)
  for(let k=0;k<6;k++){
   const l=group(shore,side*1.68,.046,5.03)
   l.rotation.y=k*2.4
   const leaf=mesh(l,foldedLeaf(),k%2?0x4d9d3b:0x1d835a)
   leaf.scale.set(.32,.49+.13*sin(k*4),.47)
  }
 }
 batch(shore)
 return visible=>{
  vista.visible=visible
  if(!visible)return
  const portrait=innerWidth<=innerHeight
  island.position.x=portrait?-2.88:-3.63
  island.scale.y=portrait?.74:.88
 }
}
