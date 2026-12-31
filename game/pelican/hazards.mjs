// Each hazard keeps the original hit volume. Eyes sit forward and high
// enough to read from the chasing camera. Build one mesh per moving part.
function hazard(parent,id,index){
 const root=group(parent),body=group(root),pi=Math.PI
 const red=0xe13925,coral=0xff6431,orange=0xff9d15,ink=0x171a3b,gold=0xffce3d,ivory=0xfff2c9
 const parts=[],sides=[-1,1]
 const sphere=shape('hazard',()=>new T.SphereGeometry(1,16,11))
 const bulb=(p,c,x,y,z,w,h,d)=>mesh(p,sphere,c,x,y,z).scale.set(w,h,d)
 function spike(p,color,from,to,width){
  const a=new T.Vector3(...from),b=new T.Vector3(...to),delta=b.clone().sub(a)
  const m=cyl(p,color,0,0,0,.013,width,delta.length(),7)
  m.position.lerpVectors(a,b,.5)
  m.quaternion.setFromUnitVectors(upVector,delta.normalize())
 }
 function stare(x,y,z,s,scale=1){
  const eye=group(body,x,y,z)
  eye.scale.setScalar(scale)
  eye.rotation.y=.22*s
  eye.rotation.x=-.25
  bulb(eye,ivory,0,0,0,.19,.204,.087)
  bulb(eye,ink,-s*.017,-.009,.065,.129,.163,.085)
  orb(eye,0xffffff,-s*.05,.05,.145,.042,.04,.013)
  const brow=orb(eye,ink,.026*s,.163,.062,.234,.061,.066)
  brow.rotation.z=s*.33
 }
 if(id===4){
  // Three breaking crests wind in towards a deep blue throat.
  for(let k=0;k<7;k++)cyl(body,[0x2fcbd4,0x2187bb,0x16669f,0x113f86,0x173669,0x172256,0x101e44][k],
    0,.013+.012*k,0,1.35-.177*k,1.37-.177*k,.019,36)
  for(let j=0;j<3;j++){
   const points=[]
   for(let k=0;k<=27;k++){
    const a=j*2*pi/3+k*.173,r=.13+k*.046
    points.push(new T.Vector3(r*Math.cos(a),.111+.062*Math.sin(k*.3),r*Math.sin(a)))
   }
   mesh(body,new T.TubeGeometry(new T.CatmullRomCurve3(points),28,.049,5),j===1?0x84fff9:0xfaffff)
   for(let k=18;k<=27;k+=2){
    const p=points[k],r=.037+.07*Math.abs(Math.sin(k*11))
    orb(body,0xffffff,p.x*1.09,.16+r,p.z*1.09,r,r,r)
   }
  }
 }else if(id===0||id===3||id===7){
  // Chestnut burr, a little lion lantern, and a pair of pincers by the shore.
  const crab=id===7,lion=id===3
  bulb(body,red,0,.75,0,.86,crab?.57:.71,.71)
  bulb(body,lion?gold:crab?orange:0xffc580,0,.68,.33,.72,.52,.51)
  for(const s of sides){
   stare(s*.272,.884,.735,s)
   orb(body,0xff7655,s*.515,.641,.669,.118,.063,.075)
   bulb(body,ink,s*.425,.208,.08,.25,.161,.345)
   if(crab){
    const claw=group(root,s*.78,.6,0)
    parts.push(t=>claw.rotation.z=s*(.19+.35*Math.sin(t*4)))
    bar(claw,orange,[0,0,0],[s*.25,.31,.13],.097)
    bulb(claw,red,s*.24,.435,.17,.31,.245,.26)
    spike(claw,coral,[s*.39,.51,.2],[s*.51,.91,.28],.14)
    spike(claw,coral,[s*.12,.51,.2],[s*.17,.82,.29],.115)
    batch(claw)
   }else{
    bulb(body,lion?gold:0x883830,s*.599,1.233,.16,.197,.173,.111)
    if(lion){
     ring(body,coral,s*.49,1.19,.458,.21,.071)
     ring(body,orange,s*.665,.73,.334,.201,.083)
     orb(body,red,s*.49,1.2,.44,.128,.128,.076)
    }
   }
  }
  if(!crab&&!lion){
   for(let row=-1;row<=1;row++)for(let k=-3;k<=3;k++){
    const a=k*.47+row*.15,x=Math.sin(a),y=Math.cos(a)
    spike(body,row===1?coral:0xb9391c,[.61*x,.75+.54*y,row*.3],[1.07*x,.76+.99*y,row*.44],.21)
   }
   bulb(body,ink,0,.66,.848,.124,.09,.081)
  }else if(lion){
   ring(body,gold,0,1.38,.57,.136,.043)
   bulb(body,0xa11423,0,.64,.86,.175,.119,.105)
   for(let k=-2;k<=2;k++)orb(body,ivory,k*.097,.372+.013*k*k,.723,.062,.122,.079)
  }else orb(body,red,0,.57,.825,.13,.088,.038)
 }else if(id===2){
  bulb(body,coral,0,.82,0,.74,.68,.79)
  bulb(body,ivory,0,.615,.052,.69,.546,.739)
  for(let j=0;j<13;j++){
   const a=j*2*pi/13,x=Math.sin(a),y=Math.cos(a)
   spike(body,gold,[.65*x,.82+.57*y,0],[1.01*x,.82+.943*y,0],.135)
  }
  for(const s of sides){
   stare(s*.268,1,.688,s)
   const fin=group(root,s*.58,.79,.17)
   for(let j=0;j<3;j++)orb(fin,orange,s*.23,j*.086-.07,0,.33,.074,.145).rotation.z=s*(j-1)*.24
   parts.push(t=>fin.rotation.y=s*Math.sin(t*6)*.68)
   batch(fin)
   for(let k=0;k<3;k++)orb(body,0xf89c29,s*(.52+k*.048),.71-.074*k,.553-k*.07,.053,.048,.048)
  }
  ring(body,red,0,.738,.797,.121,.057).scale.y=.72
  orb(body,ink,0,.738,.795,.131,.081,.044)
 }else if(id===9){
  const stone=shape('meteor'+index,()=>{
   const geom=new T.IcosahedronGeometry(.784,1),pos=geom.attributes.position
   for(let j=0;j<pos.count;j++){
    const x=pos.getX(j),y=pos.getY(j),z=pos.getZ(j)
    const f=1+.19*Math.sin(15*x+index)*Math.sin(8*y-z)
    pos.setXYZ(j,x*f,y*f,z*f)
   }
   geom.computeVertexNormals()
   return geom
  })
  mesh(body,stone,0x735677,0,.81,0)
  for(let k=0;k<6;k++){
   const pit=group(body,0,.81,0)
   pit.rotation.set(-k*.79,2.4*k,0)
   const r=.143+.064*Math.sin(4*k)
   ring(pit,coral,0,0,.69,r,.04)
   orb(pit,orange,0,0,.695,r,.92*r,.043)
  }
  parts.push(t=>body.rotation.y=t*.66+index)
 }else{
  const fight=id===6,boss=fight&&index===2,prop=id===5
  const tint=fight?[0x7734cb,0xbf2e81,0x48219e][index]:red
  bulb(body,tint,0,.86,0,fight?.995:.85,fight?.9:.659,.74)
  const mask=group(body,0,.919,.506)
  mask.rotation.x=-.21
  bulb(mask,fight?0xb764fe:orange,0,0,0,.853,.575,.445)
  bulb(mask,ink,0,0,.054,.813,.553,.465)
  for(const s of sides){
   bulb(mask,0xffab24,s*.32,.095,.479,.112,.184,.05)
   orb(mask,0xfff3a2,s*.316,.138,.523,.061,.096,.021)
   orb(mask,boss?red:coral,s*.34,.269,.467,.243,.069,.061).rotation.z=.37*s
   for(let j=0;j<2;j++)box(mask,0xec4167,s*(.482+.084*j),-.112,.441-.057*j,.043,.092,.032).rotation.z=-s*.22
   if(fight){
    spike(body,boss?gold:0xff7659,[s*.585,1.395,.096],[s*.894,2.048,.136],.258)
    bulb(body,0x2c1d61,s*.71,.244,.173,.31,.223,.39)
    bulb(body,0x352767,s*.987,.88,0,.29,.49,.48)
    const speaker=group(body,s*1.098,.9,.213)
    speaker.rotation.y=s*.57
    for(let k=0;k<3;k++)ring(speaker,[gold,0x8f3edd,coral][k],0,0,.097*k,.36-k*.103,.053)
    orb(speaker,ink,0,0,.12,.278,.288,.07)
   }else{
    bulb(body,0x23345d,s*.762,.809,0,.24,.324,.324)
    ring(body,orange,s*.829,.85,.18,.188,.049)
    bar(body,ink,[.37*s,.452,-.238],[.58*s,.139,.171],.069)
    bar(body,gold,[.58*s,.172,-.277],[.58*s,.172,.316],.065)
   }
  }
  if(fight){
   for(let j=-2;j<=2;j++)box(mask,ivory,j*.088,-.191,.495,.056,.064+.084*Math.cos(j*1.3),.041)
  }else if(prop){
   cyl(body,ink,0,1.58,0,.095,.19,.38)
   const fan=group(root,0,1.79,0)
   for(let j=0;j<3;j++){
    const blade=group(fan);blade.rotation.y=2*pi*j/3
    orb(blade,red,.464,0,0,.57,.048,.106)
    orb(blade,ivory,.886,0,0,.061,.051,.087)
   }
   orb(fan,gold,0,0,0,.184,.124,.184)
   batch(fan);parts.push(t=>fan.rotation.y=t*13)
  }else{
   for(let i=0;i<3;i++)cyl(body,i===1?gold:ink,0,1.52+.121*i,0,.256,.263,.088)
   orb(body,red,0,1.904,0,.144,.144,.144)
  }
 }
 batch(body)
 return {root,move(t){
  if(!reduced.matches)for(const animate of parts)animate(t)
  root.rotation.y=id===4?reduced.matches?0:t*2.7:.27*Math.sin(t*2.5)
 }}
}
