// Road-local scenes. Buildings occupy the inland verge (-X), piers start
// beyond the lake kerb (+X). Offsets are game units from the stage gate.
export function buildHefeiDistricts(){
 const cream=0xffefcd,red=0xc73720,ink=0x16344d,teal=0x098697,light=paint(0xffcf58,false)
 const sides=[-1,1]
 const sites=[
  [0,65,'dome'],[0,215,'skyline'],[1,595,'长临河'],[2,355,'中庙'],
  [2,1405,'pier'],[3,1355,'pier'],[4,715,'skyline'],[5,718,'port'],
  [5,1890,'东湾'],[6,1195,'散兵'],[7,625,'port'],[7,1250,'槐林'],
  [8,1280,'水乡'],[9,540,'三河'],[9,1720,'skyline']
 ]
 // A common curtain wall keeps reflections and lit office windows readable
 // from the car without a separate mesh or light per window.
 const curtain=texture((c,w,h)=>{
  const sky=c.createLinearGradient(0,0,w*.45,h)
  sky.addColorStop(0,'#a9f6fc');sky.addColorStop(.37,'#229dd1')
  sky.addColorStop(.6,'#2b78b2');sky.addColorStop(1,'#124477')
  c.fillStyle=sky;c.fillRect(0,0,w,h)
  for(let j=0;j<20;j++)for(let k=0;k<8;k++){
   const n=(j*19+k*13+j*k)%17
   c.fillStyle=n<2?'#ffe9ac':n<7?'#11436869':'#c4faff3b'
   c.fillRect(k*24+2,j*20+3,21,13)
  }
  c.fillStyle='#eefff837'
  for(let x=0;x<240;x+=54){
   c.beginPath();c.moveTo(x,0);c.lineTo(x+26,0);c.lineTo(x-83,h);c.lineTo(x-109,h);c.fill()
  }
 },192,400)
 function highRise(g,x,z,w,h,c){
  const a=group(g,x,0,z)
  box(a,c,0,h*.5-2,0,w,h+4,w)
  for(const s of sides){
   for(const t of sides)box(a,cream,s*w*.49,h*.5,t*w*.49,.62,h+.5,.62)
   for(const y of [.3,.66,.98])box(a,cream,0,h*y,s*w*.5,w+.5,.53,.51)
  }
  box(a,ink,0,h+.29,0,w+.6,.58,w+.6)
  box(a,c,0,h+1.97,0,w*.81,3.5,w*.81)
  box(a,light,0,h+3.8,0,w*.83,.32,w*.83)
 }
 function sciencePark(g,dome){
  for(const [j,h] of (dome?[34,58,42,49]:[51,35,64,38]).entries()){
   highRise(g,-62-6*(j%2),j*19-27,13,h,j%2?glass:curtain)
  }
  const a=group(g,-37,0,0)
  a.rotation.y=1.28
  if(dome){
   // Exhibition hall with a glazed half-dome and radial white ribs.
   box(a,cream,0,.7,0,37,7,29)
   box(a,teal,0,6,0,35,5,27)
   for(let k=-7;k<=7;k++)box(a,cream,k*2.3,6,13.55,.18,5,.24)
   box(a,cream,0,8.6,0,37,.62,29)
   orb(a,teal,0,8.6,0,16.3,11.4,12.8)
   const rib=new T.TorusGeometry(1,.016,4,20,pi)
   for(let n=-3;n<=3;n++){
    const u=n*.25,k=Math.sqrt(1-u*u)
    mesh(a,rib,cream,u*16.3,8.65,0,12.9*k,11.52*k,15).rotation.y=pi/2
   }
   for(const s of sides)box(a,cream,s*14,4.2,14.4,.73,8.5,.73)
   box(a,ink,0,6.8,14.6,14,3.7,.51)
   mesh(a,plane,scenicLabel('合肥滨湖'),0,6.8,14.9,13.7,3.46,1)
  }else{
   // Twin stepped crowns and an elevated glazed gallery form a city gate.
   for(const s of sides){
    const h=65+s*6
    highRise(a,s*13,0,14,h,curtain)
    for(let k=0;k<3;k++)box(a,cream,s*(16-k*3),h+k*1.6,0,2.6,8,11)
    cylinder(a,cream,s*10,h+11,0,.28,12)
    cylinder(a,light,s*10,h+17,0,.41,1)
   }
   box(a,curtain,0,38,0,13,6,8)
   for(const y of [34.9,41.1])box(a,cream,0,y,0,13,.65,8.5)
   box(a,cream,0,2,0,46,9,19)
   box(a,teal,0,4,9.6,42,4,.35)
   for(let k=-8;k<=8;k++)box(a,cream,k*2.5,4,9.92,.27,4,.38)
  }
 }
 // A hipped roof with a tall ridge, shallow skirt and four upturned tips.
 // Reuse its profile at every scale, from gate wings to the three-storey hall.
 const roof=new T.BufferGeometry(),pos=[],indices=[]
 for(let level=0;level<=4;level++){
  const t=level/4
  for(const [a,b,x,z] of [[-1,1,1,1],[1,1,1,-1],[1,-1,-1,-1],[-1,-1,-1,1]]){
   for(let j=0;j<6;j++){
    const u=a+(x-a)*j/6,v=b+(z-b)*j/6
    const y=t*t+.24*(1-t)*(u*v)**4
    const n=pos.length/3
    pos.push(u*(1-.51*t),y,v*(1-t))
    if(level<4){
     const next=(n+1)%24+level*24
     indices.push(n,next,n+24,next,next+24,n+24)
    }
   }
  }
 }
 roof.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 roof.setIndex(indices);roof.computeVertexNormals()
 const tiles=new T.MeshStandardMaterial({color:ink,side:T.DoubleSide})
 function eaves(g,y,w,d,h){
  mesh(g,roof,tiles,0,y,0,w,h,d)
  box(g,ink,0,y+h,0,w*1.07,.36,.46)
  box(g,red,0,y,0,w*1.63,.44,d*1.56)
  for(const s of sides){
   box(g,light,0,y-.23,s*d*.77,w*1.62,.14,.2)
   box(g,red,s*w*.54,y+h+.18,0,.29,.77,.38).rotation.z=-s*.34
  }
 }
 const lattice=texture((c,w,h)=>{
  c.fillStyle='#513020';c.fillRect(0,0,w,h)
  for(let n=0;n<8;n++)for(let k=0;k<3;k++){
   c.fillStyle=k===2?'#a44824':n%3?'#f7c579':'#ffd994'
   c.fillRect(32*n+4,32*k+3,25,26)
   c.fillStyle='#74341b';c.fillRect(32*n+15,32*k+3,3,26)
  }
 },256,96)
 function stoneBridge(g){
  // A narrow canal set into the apron of the riverside hall.
  box(g,teal,-28,.18,0,27,.42,18)
  for(const s of sides)box(g,ink,-28,.43,9*s,27,.86,.76)
  for(let k=-9;k<=9;k++){
   const theta=k*pi/20,y=.82+4.1*Math.cos(theta)
   const step=group(g,-22,y,k)
   step.rotation.x=Math.atan(.64*Math.sin(theta))
   box(step,cream,0,0,0,5.35,1.01,1.24)
   for(const s of sides){
    box(step,ink,2.55*s,-.33,0,.38,.25,1.24)
    box(step,cream,2.45*s,1.42,0,.27,.33,1.26)
    if(k%2)box(g,cream,-22+s*2.45,y+1.13,k,.46,1.85,.45)
   }
  }
  for(const s of sides){
   mesh(g,hull,wood,-16.6,.61,s*3.9,1.24,.75,3.6)
   orb(g,ink,-16.6,1.03,s*4.15,1.14,1.21,1.93)
   box(g,wood,-16.6,1.1,s*3.83,2.3,.36,2.75)
  }
 }
 function lane(g,name){
  const hall=name==='中庙',canal=name==='三河'||name==='水乡'
  const market=name==='槐林'||name==='东湾'
  // White gables step down over the shop roofs.
  for(const s of sides)for(let j=0;j<2;j++){
   const h=7.1+j*1.67+s*.61
   const home=group(g,-26-j*1.6,0,s*(17+j*14))
   home.rotation.y=1.44
   box(home,cream,0,h*.5-1.6,0,12,h+3.2,9)
   eaves(home,h,6.62,5.7,2.87)
   for(const side of sides){
    for(let tier=0;tier<3;tier++){
     const y=h+2.38-tier*.8,w=3+tier*3.1
     box(home,cream,side*5.92,h,0,.32,(y-h)*2+1,w)
     box(home,ink,side*5.92,y+.54,0,.6,.25,w+.33)
    }
    box(home,red,side*5,h/2,4.7,.43,h,.4)
    orb(home,red,side*4.47,h-1,5.24,.6,.84,.6)
   }
   box(home,lattice,0,h-2.05,4.55,8,2.84,.16)
   box(home,ink,0,h-3.79,5.23,12,.29,2.07).rotation.x=.18
   if(market){
    const awning=group(home,0,h-3.8,5.71)
    awning.rotation.x=.27
    for(let k=-5;k<=5;k++)box(awning,k%2?cream:j?red:teal,k,0,0,1,.16,3.28)
    for(const side of sides)box(home,wood,side*4.88,1.67,6.87,.17,3.5,.17)
   }
   box(home,red,0,1.65,4.59,3.87,3.31,.31)
  }
  if(canal)stoneBridge(g)
  const a=group(g,canal?-35:-26,0,0)
  a.rotation.y=canal?1.45:1.04
  box(a,ink,0,-1,0,19,3,13)
  for(let k=0;k<3;k++)box(a,cream,0,.53+k*.25,0,18-k,.28,13-k)
  const levels=hall?3:canal?2:1
  for(let f=0;f<levels;f++){
   const w=10-f*1.4,y=8.2+6.3*f
   if(f||hall)box(a,lattice,0,y-2.53,0,w*1.36,5,6)
   for(const s of sides){
    for(const t of sides)box(a,red,s*w*.7,y-3.67,t*3.5,.75,7.22,.75)
    box(a,red,s*w*.36,y-3.67,3.5,.7,7.22,.7)
    orb(a,red,s*w*.57,y-1.62,4.35,.84,1.21,.84)
    cylinder(a,light,s*w*.57,y-2.98,4.35,.11,.62)
   }
   eaves(a,y,w,5.8,4.1)
  }
  box(a,red,0,6.2,3.94,7.5,2.52,.4)
  mesh(a,plane,scenicLabel(name,'#7c2416'),0,6.2,4.17,7.19,2.13,1)
  if(canal)return
  for(const side of sides){
   const wing=group(g,-45,0,side*15)
   wing.rotation.y=1.2
   box(wing,cream,0,5,0,19,18,15)
   box(wing,lattice,0,11.5,7.52,17,3.46,.27)
   eaves(wing,14,12,9.6,4)
  }
 }
 const hull=new T.CylinderGeometry(1,.77,1,10)
 function harbor(g,d,beacon){
  // Match the foot of the bank and place hulls at the fixed lake level.
  const h=altitude(d),edge=shoreline(d)+2.6+h*.68
  const bay=group(g,edge+11,-h,0)
  box(bay,wood,0,.5,0,5,.69,53)
  const reach=edge+11-14
  box(bay,wood,-reach/2,h*.5+.35,0,Math.hypot(reach,h-.54),.52,5).rotation.z=-Math.atan2(h-.54,reach)
  for(let k=-4;k<=4;k++)for(const s of sides){
   cylinder(bay,ink,2*s,.26,k*6,.29,3.9)
   cylinder(bay,light,2*s,2.13,k*6,.32,.38)
  }
  for(const [j,z] of [-16,1,18].entries()){
   const a=group(bay,7.9,-.48,z)
   const c=j===1?red:teal
   a.rotation.y=j*.18-.2
   mesh(a,hull,ink,0,.1,0,2.93,1.76,7.01)
   mesh(a,hull,c,0,1.12,0,3.13,.81,7.49)
   mesh(a,hull,cream,0,1.54,0,3.2,.18,7.6)
   box(a,cream,0,3,-1,4.1,3,5.2)
   box(a,ink,0,3.62,-1,4.25,1.06,5.35)
   box(a,c,0,4.54,-1,4.91,.49,6)
   for(const side of sides){
    box(a,cream,side*2.15,3.55,-1,.19,1.29,.28)
    rod(a,ink,[0,8.4,1.2],[side*2.64,1.5,3.69],.072)
   }
   cylinder(a,ink,0,6.3,1.2,.121,9.6)
   box(a,red,1.19,10.04,1.2,2.5,1.52,.12).rotation.y=.35
  }
  if(beacon){
   const b=group(bay,0,0,-25)
   cylinder(b,ink,0,.15,0,4.52,2.1)
   for(let k=0;k<5;k++)cylinder(b,k%2?red:cream,0,2.68+k*3,0,3.48-.31*k,3)
   cylinder(b,ink,0,16.43,0,3.41,.58)
   cylinder(b,light,0,18.23,0,1.94,3.17)
   for(const s of sides)for(const t of sides)box(b,ink,s*1.42,18.2,t*1.42,.24,3.21,.24)
   cylinder(b,red,0,20,0,2.73,.65)
   orb(b,red,0,20.29,0,2.46,1.77,2.46)
   cylinder(b,ink,0,22.28,0,.14,2.72)
  }
 }
 for(const [i,offset,type] of sites){
  const d=stops[i]+offset,p=group(world),g=locate(group(p),d)
  const waterside=type==='port'||type==='pier'
  if(type==='dome'||type==='skyline')sciencePark(g,type==='dome')
  else if(waterside)harbor(g,d,type==='port')
  else lane(g,type)
  batch(p);p.visible=false;sights.push({p,d,harbor:waterside,inland:!waterside})
 }
}
