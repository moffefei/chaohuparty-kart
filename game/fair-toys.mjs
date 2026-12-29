// Assemble each prize once in local coordinates, then pool visible copies only.
// +Z faces the approaching driver. Distances and lane centres stay in track units.
const fairStock=new Map()
function buildFairToy(type,variant){
 const root=new T.Group(),prop=group(root)
 const ink=0x092854,cream=0xfffcdf,lemon=0xffdf23,coral=0xff2444,aqua=0x14f8df,sea=0x0a63dc
 const shell=(p,c,x,y,z,w,h,d,r)=>
  set(p,new T.Mesh(new RoundedBoxGeometry(w,h,d,1,r),paint(c)),x,y,z)
 function star(p,c,x,y,z,r){
  const outline=new T.Shape()
  for(let i=0;i<10;i++){
   const a=i*pi/5,b=(i%2?.5:1)*r
   if(i)outline.lineTo(-b*Math.sin(a),b*Math.cos(a))
   else outline.moveTo(0,r)
  }
  outline.closePath()
  const geo=new T.ExtrudeGeometry(outline,{depth:r*.19,bevelThickness:r*.09,bevelSize:r*.105,bevelSegments:2})
  set(p,new T.Mesh(geo,paint(c)),x,y,z)
 }
 function arc(p,c,x,y,z,r,b,start,sweep){
  const curve=mesh(p,new T.TorusGeometry(r,b,8,32,sweep),c,x,y,z,1,1,1)
  curve.rotation.z=start
 }
 if(type==='ramp'){
  // Pitch around the takeoff edge. The working surface meets road level 9m back.
  const deck=group(prop,0,1.1,0),span=Math.hypot(9,1.1)
  deck.rotation.x=Math.atan2(1.1,9)
  box(deck,ink,0,-.65,span/2,4.8,1.22,span)
  box(deck,sea,0,-.085,span/2,4.48,.17,span)
  for(const side of [-1,1]){
   box(deck,cream,side*2.09,-.02,span/2,.075,.053,span)
   for(let j=0;j<8;j++)box(deck,j%2?coral:cream,side*2.32,-.034,(j+.5)*span/8,.32,.118,span/8)
  }
  for(let i=0;i<4;i++)for(const side of [-1,1]){
   const bar=box(deck,[cream,lemon,0xff9a09,coral][i],side*.793,.019,1.12+i*2.12,1.92,.034,.79)
   bar.rotation.y=-side*.46
  }
 }else if(type==='star'){
  // Open star-shaped marquee. The inner contour stays clear at eye height.
  const nodes=[]
  for(let i=0;i<10;i++){
   const a=i*pi/5,r=i%2?1.84:2.32
   nodes.push(V(r*Math.sin(a),2.07+r*Math.cos(a),0))
  }
  const track=new T.CatmullRomCurve3(nodes,true,'catmullrom',.22)
  for(const [r,z,c] of [[.215,-.07,0xef5b04],[.169,.055,lemon],[.068,.192,paint(0xfffadc,false)]]){
   mesh(prop,new T.TubeGeometry(track,90,r,8,true),c,0,0,z,1,1,1)
  }
  star(prop,coral,0,4.28,.24,.56)
  star(prop,cream,0,4.28,.43,.35)
  for(let i=0;i<10;i+=2){
   const {x,y}=nodes[i]
   if(i>0)orb(prop,paint(0xfff8bd,false),x,y,.14,.202,.202,.202)
  }
  for(const side of [-1,1]){
   box(prop,lemon,side*1.42,.115,0,.98,.23,.78)
   box(prop,coral,side*1.42,.035,0,1.04,.07,.88)
  }
 }else if(type==='balloon'){
  // A tapered, tied balloon with inset star and two enamel eyes.
  const latex=[coral,sea,0x00b890][variant]
  const skin=new T.SphereGeometry(1,28,18),v=skin.attributes.position
  for(let j=0;j<v.count;j++){
   const k=.93+.135*v.getY(j)
   v.setXYZ(j,v.getX(j)*k,v.getY(j)*1.08,v.getZ(j)*k)
  }
  skin.computeVertexNormals()
  mesh(prop,skin,latex,0,1.85,0,1,1,1)
  mesh(prop,new T.ConeGeometry(.156,.22,12),latex,0,.729,0,1,1,1)
  tube(prop,[[0,.74,0],[.04,.54,0],[-.08,.36,0],[0,.22,0]],.023,cream)
  star(prop,lemon,0,1.89,.82,.61)
  for(const side of [-1,1])orb(prop,ink,side*.145,1.93,1.006,.044,.083,.032)
  arc(prop,ink,0,1.879,1.009,.102,.025,pi*1.16,pi*.68)
  orb(prop,cream,-.47,2.54,.559,.09,.186,.067).rotation.z=-.65
  orb(prop,cream,-.63,2.33,.585,.063,.063,.058)
 }else{
  const tint={magnet:coral,double:0xff9804,pulse:0xb238f7,rocket:0xff4c00,bubble:0x00c2a0,clone:sea}[type]
  const gift=group(prop,0,.69,0)
  shell(gift,ink,0,-.04,0,1.75,.675,1.12,.16)
  shell(gift,tint,0,-.026,.045,1.68,.55,1.105,.14)
  shell(gift,lemon,0,-.024,.047,.29,.566,1.118,.04)
  shell(gift,cream,0,.247,0,1.86,.174,1.23,.075)
  for(const h of [-1,1]){
   const bow=ring(gift,lemon,h*.233,.345,.46,.149,.063)
   bow.scale.x=1.41;bow.rotation.z=h*.43
  }
  orb(gift,0xff9307,0,.333,.549,.12,.125,.113)
  const icon=group(prop,0,1.98,0)
  icon.rotation.x=-.13
  if(type==='magnet'){
   icon.rotation.z=-.32
   arc(icon,coral,0,-.085,0,.54,.235,pi,pi)
   for(const h of [-1,1]){
    cylinder(icon,coral,h*.54,.155,0,.235,.5)
    cylinder(icon,ink,h*.54,.375,0,.245,.084)
    cylinder(icon,cream,h*.54,.55,0,.24,.28)
    star(icon,lemon,h*.54,.92,0,.14)
   }
  }else if(type==='double'){
   cylinder(icon,0xdc6300,0,0,0,.822,.26,'z')
   cylinder(icon,lemon,0,0,.132,.799,.046,'z')
   ring(icon,0xff9e04,0,0,.18,.705,.061)
   const mark=texture((c,w,h)=>{
    c.fillStyle='#873110';c.textBaseline='middle';c.textAlign='center'
    c.font='italic 1000 116px Arial';c.fillText('×2',w*.49,h*.564,w*.946)
   },190,132,true)
   mesh(icon,plane,mark,0,0,.25,1.17,.814,1)
   star(icon,cream,.59,.59,.28,.226)
  }else if(type==='rocket'){
   icon.rotation.z=-.52
   cylinder(icon,cream,0,0,0,.364,1.06)
   mesh(icon,new T.ConeGeometry(.388,.56,24),coral,0,.791,0,1,1,1)
   cylinder(icon,ink,0,-.54,0,.321,.134)
   for(const h of [-1,1])orb(icon,coral,h*.373,-.343,0,.18,.31,.139).rotation.z=h*.337
   cylinder(icon,sea,0,.118,.322,.203,.103,'z')
   ring(icon,ink,0,.118,.369,.208,.045)
   orb(icon,aqua,-.056,.171,.38,.074,.074,.026)
   orb(icon,0xff8013,0,-.793,0,.207,.282,.207)
   orb(icon,lemon,0,-.736,.153,.106,.183,.094)
  }else if(type==='bubble'){
   orb(icon,0x00d6da,0,0,0,.788,.788,.788)
   ring(icon,sea,0,0,0,.779,.063)
   arc(icon,cream,0,0,.45,.613,.05,pi*.545,pi*.312)
   const shield=new T.Shape()
   shield.moveTo(0,-.52);shield.quadraticCurveTo(.437,-.31,.437,.26)
   shield.lineTo(0,.4);shield.lineTo(-.437,.26);shield.quadraticCurveTo(-.437,-.31,0,-.52)
   mesh(icon,new T.ExtrudeGeometry(shield,{depth:.07,bevelThickness:.036,bevelSize:.042,bevelSegments:2}),cream,0,0,.726,1,1,1)
   star(icon,sea,0,0,.859,.252)
   orb(icon,aqua,.635,.626,.359,.175,.175,.175)
   orb(icon,cream,.579,.679,.495,.052,.052,.044)
  }else if(type==='pulse'){
   icon.rotation.z=.18
   shell(icon,ink,-.336,-.384,0,.226,.57,.23,.066).rotation.z=-.32
   cylinder(icon,tint,-.48,0,0,.274,.584,'x')
   mesh(icon,new T.CylinderGeometry(.249,.602,.673,24),cream,0,0,0,1,1,1).rotation.z=pi/2
   ring(icon,tint,.346,0,0,.57,.082).rotation.y=pi/2
   for(const r of [.48,.76])arc(icon,lemon,.204,0,0,r,.077,-.716,1.432)
  }else if(type==='clone'){
   for(const h of [-1,1]){
    const bot=group(icon,h*.42,h*.215,h*.224)
    bot.rotation.z=-h*.18
    shell(bot,h<0?lemon:cream,0,0,0,.984,.82,.706,.257)
    shell(bot,ink,0,0,.278,.863,.534,.256,.152)
    for(const m of [-1,1])orb(bot,aqua,m*.167,0,.401,.062,.118,.038)
    cylinder(bot,ink,0,.476,0,.038,.202)
    orb(bot,coral,0,.596,0,.105,.105,.105)
   }
  }
 }
 packTourParts(prop,true)
 if(type!=='ramp')shade(root,0,.048,0,type==='star'?5.4:2.57,1.78)
 return root
}

export function fairToys(events,s,time,active){
 for(const bin of fairStock.values()){
  for(let i=0;i<bin.n;i++)bin.copies[i].visible=false
  bin.n=0
 }
 if(!active)return
 for(const event of events){
  const gap=event.d-s
  if(gap>110)break
  // Keep the ramp under the follow camera until both kart and eye have passed.
  if(event.kind==='ramp'?gap< -12:event.used||gap<0)continue
  const type=event.kind==='gift'?event.power:event.kind
  if(type!=='ramp'&&state.cockpit&&gap<3.5&&Math.abs(event.x-state.x)<1.65)continue
  const variant=type==='balloon'?(event.index??0)%3:0
  const key=variant?type+variant:type
  if(!fairStock.has(key))fairStock.set(key,{n:0,copies:[buildFairToy(type,variant)]})
  const bin=fairStock.get(key)
  const toy=bin.copies[bin.n]??(bin.copies[bin.n]=bin.copies[0].clone())
  if(!toy.parent)world.add(toy)
  bin.n++
  toy.visible=true
  // Cloning a yaw past 90° may represent it with pi pitch and roll.
  toy.rotation.set(0,0,0)
  locate(toy,event.d,event.x)
  if(type==='ramp'){toy.rotation.order="YXZ";toy.rotation.x=incline(event.d)}
  const prop=toy.children[0]
  if(type!=='ramp'&&type!=='star'&&!reduce){
   const phase=time*3+event.d*.173+event.x
   prop.position.y=.111*Math.sin(phase)
   prop.rotation.y=.197*Math.sin(phase*.61)
   prop.rotation.z=.056*Math.sin(phase*.93)
  }
 }
}
