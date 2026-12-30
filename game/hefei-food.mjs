// Tabletop still lifes. The front of the plinth faces +Z.
export function hefeiFood(i,p){
 const cream=0xfff6db,red=0xdd291e,green=0x13874c,jade=0x00756e,ink=0x154075
 const detail=new T.SphereGeometry(1,9,6)
 const dot=(a,m,...args)=>mesh(a,detail,m,...args)
 const bend=(points,r)=>new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v=>V(...v))),18,r,7)
 const curve=(a,g,c,x=0,y=0,z=0)=>mesh(a,g,c,x,y,z,1,1,1)
 if(i===8){
  // 白云春毫. Tilt the cup so the green infusion is visible from a kart.
  cylinder(p,ink,0,.23,0,4.85,.46)
  cylinder(p,cream,0,.54,0,5.25,.25)
  const cup=group(p,0,1.05,-.9)
  cup.rotation.x=.35
  const porcelain=new T.LatheGeometry([[0,0],[2.25,0],[2.26,.39],[3.18,.85],[3.86,1.57],
   [4.28,2.6],[4.54,3.95],[4.38,4.04],[4.14,3.62],[0,3.62]].map(v=>new T.Vector2(...v)),32)
  curve(cup,porcelain,cream)
  cylinder(cup,ink,0,.28,0,2.31,.29)
  cylinder(cup,ink,0,3.39,0,4.5,.27)
  mesh(cup,new T.TorusGeometry(4.47,.14,6,32),gold,0,3.95,0,1,1,1).rotation.x=pi/2
  cylinder(cup,0xc3e745,0,3.87,0,4.31,.22)
  for(let j=-3;j<=3;j++){
   const sprig=group(cup)
   sprig.rotation.y=j*.52
   for(const s of [-1,1]){
    const leaf=dot(sprig,ink,s*.34,2.12,4.05,.3,.84,.17)
    leaf.rotation.set(.47,0,-s*.5)
   }
  }
  const pot=group(p,1.64,8.85,-.46)
  pot.rotation.z=.66
  orb(pot,jade,0,0,0,2.88,2.18,2.34)
  const handle=new T.TorusGeometry(1.43,.37,8,24)
  mesh(pot,handle,jade,2.54,0,0,.97,1.07,1)
  cylinder(pot,gold,0,1.6,0,2.05,.27)
  orb(pot,jade,0,1.78,0,2.17,.66,1.96)
  orb(pot,gold,0,2.6,0,.61,.5,.61)
  cylinder(pot,gold,0,-1.89,0,1.47,.27)
  curve(pot,bend([[-2,-.4,0],[-3.38,.09,0],[-3.79,1.41,0],[-4.53,1.77,0]],.53),jade)
  cylinder(pot,gold,-4.54,1.76,0,.63,.31,'x')
  // The stream starts in the spout and meets the ripples in the cup.
  curve(p,bend([[-3,7.46,-.46],[-3.55,6.75,-.4],[-3.73,5.96,-.37],[-3.73,4.8,-.37]],.28),0xa6e443)
  dot(cup,cream,-3.44,4.02,-.76,.65,.12,.67)
  for(const s of [-1,1]){
   dot(cup,green,.76+s,4.01,1.03,.44,.13,1.29).rotation.y=s*.76
   dot(p,0x83cb31,-3.55+s*.55,5.76,-.24,.16,.31,.14).rotation.z=-s*.48
   dot(p,0x83cb31,.53+s*.99,9.37,1.65,.55,1.4,.32).rotation.z=-s*.8
  }
  return
 }
 if(i!==5&&i!==9)return
 // Inflate a half moon with a nearly flat fried underside. Reuse one shell
 // for every dumpling in the dish, including the one between the chopsticks.
 const shell=new T.SphereGeometry(1,24,14),pos=shell.attributes.position
 const colours=[],baked=new T.Color(0xc34a0a),dough=new T.Color(i===5?cream:0xffbb21)
 for(let j=0;j<pos.count;j++){
  const x=pos.getX(j),y=pos.getY(j),h=Math.sqrt(Math.max(0,1-x*x))
  pos.setY(j,.48*y+.52*h)
  const edge=i===5?Math.max(0,-y-.39)*1.6:Math.min(1,Math.abs(y)**3+.28*x*x)
  const colour=dough.clone().lerp(baked,edge)
  colours.push(colour.r,colour.g,colour.b)
 }
 shell.setAttribute('color',new T.Float32BufferAttribute(colours,3))
 shell.computeVertexNormals()
 const skin=new T.MeshStandardMaterial({vertexColors:true,roughness:.49})
 function dumpling(a,x,y,z,w,angle){
  const g=group(a,x,y,z)
  g.rotation.z=angle;g.scale.setScalar(w)
  mesh(g,shell,skin,0,0,0,1,1,.46)
  if(i===5){
   for(let k=-2;k<=2;k++){
    const t=k*.42
    dot(g,cream,.93*Math.sin(t),.94*Math.cos(t),.08,.114,.21,.126).rotation.z=.22-t
   }
   dot(g,gold,0,.1,0,1.02,.115,.51)
  }else{
   for(const [u,v,r] of [[-.53,.43,.066],[-.31,.59,.035],[.12,.77,.054],[.62,.41,.038],[.38,.3,.07],[-.23,.26,.043]]){
    const depth=.46*Math.sqrt(1-u*u-((v-.52*Math.sqrt(1-u*u))/.48)**2)
    dot(g,0xffde61,u,v,depth,r,r*.84,r*.56)
   }
  }
  return g
 }
 if(i===5){
  // 柘皋早茶. A sunflower of potstickers joined by a crisp sheet of egg.
  const bamboo=0xe69236,toast=0x9b431b
  cylinder(p,toast,0,.34,0,3.54,.68)
  const tray=group(p,0,2.58,-.95)
  tray.rotation.x=.48
  cylinder(tray,bamboo,0,1.24,0,5.38,2.48)
  for(const y of [.05,1.22,2.4])cylinder(tray,toast,0,y,0,5.44,.18)
  for(const y of [.26,1.46,2.57])cylinder(tray,0xffcd72,0,y,0,5.45,.19)
  for(let j=0;j<12;j++){
   const slat=group(tray)
   slat.rotation.y=j*TAU/12
   box(slat,toast,0,1.24,5.37,.19,2.28,.09)
  }
  cylinder(tray,ink,0,2.66,0,5.03,.26)
  cylinder(tray,gold,0,2.87,0,4.68,.22)
  for(let j=0;j<7;j++){
   const g=group(tray)
   g.rotation.y=j*TAU/7
   dumpling(g,0,2.94,3.3,1.39,0)
   box(g,green,1.19,3.03,2.55,.36,.16,.62).rotation.y=.35
  }
  dumpling(tray,0,2.94,0,1.72,0)
  dumpling(p,-.86,7.21,.66,2.65,.17)
  for(const s of [-1,1]){
   const a=[-.87,7.93,.7+.99*s],b=[4.85,11.44+.69*s,.55+1.25*s]
   rod(p,red,a,b,.195)
   rod(p,gold,b,[4.51,b[1]-.22,b[2]],.216)
  }
  const steam=bend([[0,0,0],[.31,.85,0],[-.2,1.76,0],[.22,2.76,0]],.15)
  for(let j=0;j<2;j++)curve(p,steam,cream,-4.54+j*1.25,7.5+j*1.35,-.72)
  return
 }
 // 三河米饺. A whitewashed horse-head gable, dark tiles and silk lanterns.
 const tile=0x21334a
 for(let j=0;j<3;j++){
  const w=9.2-j*2.99,h=7.96+j*1.36
  box(p,cream,0,h-.85,-2.84,w,1.7,1.64)
  box(p,tile,0,h,-2.84,w+.5,.38,2.09)
  for(const s of [-1,1])box(p,tile,s*(w*.5+.24),h+.2,-2.84,.75,.38,2.1).rotation.z=s*.49
 }
 box(p,cream,0,3.15,-2.84,9.2,6.3,1.64)
 box(p,ink,0,4.52,-1.98,5.32,6.52,.22)
 for(const s of [-1,1]){
  const a=group(p,s*4.38,0,-1.29)
  box(a,tile,0,7.91,-.26,.28,.3,2.15)
  cylinder(a,red,0,7.4,0,.091,1.07)
  orb(a,red,0,6.13,0,1.15,1.27,1.15)
  for(const y of [5.01,7.25])cylinder(a,gold,0,y,0,.58,.26)
  cylinder(a,red,0,4.49,0,.17,.96)
  dot(a,cream,-.45,6.56,.99,.18,.32,.1)
 }
 cylinder(p,ink,0,.29,.39,4.62,.58)
 cylinder(p,cream,0,.77,.39,5.66,.42)
 cylinder(p,ink,0,1.01,.39,5.76,.22)
 dumpling(p,-.5,1.79,.21,4.96,.14)
 dumpling(p,.74,1.69,2.81,3.93,-.14)
}
