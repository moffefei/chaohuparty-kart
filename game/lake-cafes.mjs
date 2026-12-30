// 长临河“小洱海”. Three independent decks follow the bend and leave gaps
// for lake views. Measurements after locate() are physical, not lane units.
export function lakeCafes(p,d){
 const milk=0xfff6df,lagoon=0x008a88,sea=0x0959af,coral=0xec5927,oak=0xbb6c39
 const frame=0x153651,light=paint(0xffdf93,false),sides=[-1,1]
 const bulb=new T.SphereGeometry(1,8,5)
 const stripe=new T.CylinderGeometry(.03,2.42,1.04,1,1,true,0,pi/6)
 const glassPane=texture((c,w,h)=>{
  const sky=c.createLinearGradient(0,0,w*.4,h)
  sky.addColorStop(0,'#176fa2');sky.addColorStop(.44,'#96e1ea')
  sky.addColorStop(.45,'#237da1');sky.addColorStop(1,'#103850')
  c.fillStyle=sky;c.fillRect(0,0,w,h)
  c.transform(1,0,-.45,1,0,0)
  c.fillStyle='#ffffff4e';c.fillRect(148,0,29,h);c.fillRect(190,0,11,h)
  c.resetTransform()
  for(const x of [48,174]){
   c.fillStyle='#1a3444';c.fillRect(x,0,3,x*.5+28)
   c.fillStyle='#ffdf93';c.beginPath();c.arc(x,x*.5+28,11,0,TAU);c.fill()
  }
  c.strokeStyle='#19394e';c.lineWidth=18;c.strokeRect(0,0,w,h)
 },256,384)
 function sign(g,text,bg,x,y,z,w,h){
  box(g,milk,x,y,z,w+.36,h+.36,.38)
  mesh(g,plane,label(text,bg,'#fff9dd',92),x,y,z+.2,w,h,1)
 }
 function lights(g,x,z){
  const y=j=>3.83-.87*Math.sin(pi*j/12)
  for(const s of sides)box(g,frame,x,1.97,z+6*s,.12,3.94,.12)
  for(let k=0;k<12;k++){
   rod(g,frame,[x,y(k),z+k-6],[x,y(k+1),z+k-5],.036)
   mesh(g,bulb,light,x,y(k)-.14,z+k-6,.155,.19,.155)
  }
 }
 // Chalkboard, flower boxes and palms sit below or to the side of the signs.
 const menu=texture((c,w,h)=>{
  c.fillStyle='#103b42';c.fillRect(0,0,w,h)
  c.fillStyle='#fffbe5';c.font='900 54px Arial';c.textAlign='center';c.fillText('CAFE',128,72)
  c.beginPath();c.arc(179,144,26,0,TAU);c.strokeStyle='#fffbe5';c.lineWidth=12;c.stroke()
  c.beginPath();c.arc(124,122,64,0,pi);c.fill();c.fillRect(50,190,152,8)
  c.fillStyle='#ffcd6a'
  for(let k=0;k<4;k++){
   c.fillRect(36,234+32*k,k%2?106:126,9);c.fillRect(184,234+32*k,36,9)
  }
 },256,384)
 function welcome(g){
  const slate=group(g,15.47,0,4.41)
  slate.rotation.y=-.61
  for(const s of sides)box(slate,oak,0,1.26,s*.29,1.83,2.61,.14).rotation.x=-s*.23
  mesh(slate,plane,menu,0,1.34,.36,1.62,2.22,1).rotation.x=-.23
  for(const z of [-5.72,10.27]){
   const bed=group(g,14.79,0,z)
   box(bed,milk,0,.46,0,1.56,.92,4.94)
   box(bed,oak,0,.87,0,1.67,.19,5.03)
   for(let j=-2;j<=2;j++){
    mesh(bed,gem,0x318447,0,1.04,j*.97,.94,.72,.85)
    mesh(bed,gem,j%2?coral:gold,-.42,1.61,j*.97,.38,.36,.38)
    mesh(bed,gem,milk,-.71,1.31,j*.97+.33,.23,.27,.25)
   }
  }
 }
 const frond=new T.PlaneGeometry(1,1,2,8),leaves=frond.attributes.position
 for(let j=0;j<leaves.count;j++){
  const t=Math.floor(j/3)/8,k=j%3-1
  const spread=Math.sin(pi*t)*.9
  leaves.setXYZ(j,k*spread*(j%2?1:.77),t*(5.3-6.1*t)-.45*spread*Math.abs(k),4.5*t)
 }
 frond.computeVertexNormals()
 const foliage=new T.MeshStandardMaterial({color:0x318447,side:T.DoubleSide})
 function palm(g,x,z,h){
  const a=group(g,x,0,z)
  cylinder(a,milk,0,.65,0,1.11,1.3)
  rod(a,oak,[0,1,0],[.81,h,0],.32)
  for(let k=0;k<9;k++){
   const leaf=mesh(a,frond,foliage,.81,h,0,1,1,1)
   leaf.rotation.set(k%2?.44:-.18,k*2.39,0,'YXZ')
  }
 }
 function parasol(g,x,z,tint){
  const a=group(g,x,0,z)
  for(let k=0;k<12;k++){
   const rib=group(a);rib.rotation.y=k*pi/6
   const m=k%2?milk:tint
   mesh(rib,stripe,m,0,3.83,0,1,1,1)
   const hem=group(rib);hem.rotation.y=pi/12
   box(hem,m,0,3.19,2.33,1.24,.28,.065)
  }
  cylinder(a,frame,0,2.16,0,.081,4.32)
  cylinder(a,milk,0,1.11,0,1.04,.16)
  for(const s of sides){
   cylinder(a,milk,s*.68,1.34,0,.18,.34)
   cylinder(a,oak,s*.68,1.51,0,.16,.035)
   box(a,tint,0,.64,s*1.52,1.13,.22,.98)
   box(a,oak,0,.3,s*1.52,.41,.6,.46)
   box(a,tint,0,1.05,s*1.95,1.13,.72,.18).rotation.x=s*.21
  }
 }
 function deck(s){
  const a=locate(group(p),s,0,.64)
  box(a,oak,25,-.45,0,22.6,.84,31)
  for(let k=-15;k<=15;k++)box(a,0xedae6c,25,-.04,k,22.6,.08,.95)
  for(const x of [24,35.5]){
   for(const z of [-14,-7,0,7,14]){
    const h=altitude(s)+1.46
    cylinder(a,frame,x,-h*.5-.24,z,.32,h)
   }
  }
  for(let k=-15;k<=15;k+=3)box(a,milk,36,.61,k,.14,1.22,.14)
  box(a,milk,36,1.17,0,.16,.16,30.2)
  for(let k=0;k<3;k++)box(a,oak,13.46-k*.32,-.21-k*.22,0,.37,.32,5.1)
  lights(a,14.7,7.1)
  welcome(a)
  return a
 }
 function awning(g,y,z,w,tint){
  for(let k=-5;k<=5;k++){
   const m=k%2?tint:milk,x=k*w/11
   box(g,m,x,y,z,w/11,.16,2.14).rotation.x=.29
   box(g,m,x,y-.52,z+1,w/11,.48,.14)
  }
 }
 // First terrace. A mint coffee van carries the street name above the serving hatch.
 const first=deck(d-44),van=group(first,25.23,0,-1.26)
 van.rotation.y=-.72
 for(const s of sides)for(const side of sides){
  cylinder(van,frame,s*4.5,1,side*2.43,1.04,.69,'z')
  cylinder(van,milk,s*4.5,1,side*2.79,.53,.1,'z')
 }
 box(van,lagoon,0,2.2,0,13.6,2.35,5.28)
 box(van,milk,0,4.61,0,13.5,2.63,5.25)
 box(van,lagoon,0,6,0,13.94,.36,5.68)
 for(const s of sides){
  mesh(van,plane,glassPane,s*5.48,4.62,2.64,2.04,2.3,1)
  mesh(van,plane,glassPane,s*6.77,4.62,0,4.89,2.32,1).rotation.y=s*pi/2
  box(van,light,s*6.84,1.91,1.88,.11,.53,.68)
 }
 box(van,frame,0,4.55,2.67,8.3,2.45,.19)
 box(van,oak,0,3.36,3.16,8.7,.19,1.36)
 box(van,milk,0,2.04,2.66,6.12,.12,.08)
 box(van,coral,0,1.72,2.66,6.12,.24,.08)
 for(let k=-3;k<=3;k++){
  cylinder(van,k%2?milk:coral,k,3.81,3.12,.23,.72)
  cylinder(van,milk,k,4.18,3.12,.27,.1)
  box(van,coral,k+.06,4.37,3.12,.061,.33,.061).rotation.z=-.38
 }
 awning(van,5.86,3.61,8.91,coral)
 sign(van,'小洱海咖啡街','#075595',0,7.53,1.42,12.53,2.69)
 palm(first,32.47,9.4,9.6)
 parasol(first,18.1,-10.8,coral);parasol(first,26.2,10.48,lagoon)

 // The tallest shop has arched sea-blue glazing, a walk-out balcony
 // and a steaming porcelain cup visible over the first roof.
 const mid=deck(d),cafe=group(mid,25.2,0,-1.65)
 cafe.rotation.y=-.86
 box(cafe,milk,0,5.18,0,14.6,10.36,9.7)
 for(const s of sides)for(let k=-1;k<=1;k++){
  const wall=group(cafe,s*7.31,0,k*2.95);wall.rotation.y=s*pi/2
  for(const y of [2.62,7.81])mesh(wall,plane,glassPane,0,y,0,2.57,4.63,1)
 }
 for(let k=-2;k<=2;k++){
  const x=2.81*k
  mesh(cafe,plane,glassPane,x,2.45,4.88,2.49,4.65,1)
  cylinder(cafe,frame,x,8.34,4.88,1.25,.1,'z')
  cylinder(cafe,sea,x,8.34,4.95,1.14,.08,'z')
  mesh(cafe,plane,glassPane,x,6.96,5,2.49,2.86,1)
 }
 box(cafe,sea,0,5.19,.68,15.2,.44,11.34)
 box(cafe,milk,0,10.27,0,15.52,.45,10.57)
 box(cafe,sea,0,10.65,0,15.74,.31,10.72)
 for(let k=-10;k<=10;k++)box(cafe,frame,k*.71,5.99,6.08,.084,1.24,.085)
 box(cafe,frame,0,6.62,6.08,14.36,.12,.12)
 awning(cafe,4.68,5.91,14.41,sea)
 sign(cafe,'白帆咖啡','#09549e',0,5.96,7.11,10.5,2.33)
 const cup=group(cafe,0,11.06,1)
 cylinder(cup,coral,0,0,0,4.21,.48)
 mesh(cup,new T.CylinderGeometry(2.95,1.98,3.62,24),milk,0,1.98,0,1,1,1)
 cylinder(cup,oak,0,3.83,0,2.76,.14)
 mesh(cup,new T.TorusGeometry(1.29,.34,7,21),milk,2.86,2.15,0,1,1,1)
 const steam=new T.TubeGeometry(new T.CatmullRomCurve3([V(),V(.26,.87),V(-.24,1.96),V(.3,3.08)]),12,.14,6)
 for(let k=-1;k<=1;k++)mesh(cup,steam,milk,k*1.21,4.09,0,1,k?1:1.27,1)
 palm(mid,33.17,10.41,10.33)
 parasol(mid,17.65,-11.75,sea);parasol(mid,28.15,10.31,coral)

 // The last deck opens into a timber tea house with a sunset-coloured roof.
 const end=deck(d+45),tea=group(end,25.2,0,-1.42)
 tea.rotation.y=-.85
 box(tea,oak,0,3.18,0,13.48,6.36,9.57)
 for(let k=-2;k<=2;k++)mesh(tea,plane,glassPane,k*2.55,3.03,4.8,2.41,5.83,1)
 const gable=new T.Shape()
 gable.moveTo(-6.76,0);gable.lineTo(0,5.52);gable.lineTo(6.76,0)
 mesh(tea,new T.ShapeGeometry(gable),milk,0,6.31,4.79,1,1,1)
 for(const s of sides){
  box(tea,coral,s*3.65,8.98,0,9.94,.48,11.92).rotation.z=-s*.68
  box(tea,frame,s*3.65,8.98,6.02,9.94,.54,.23).rotation.z=-s*.68
  box(tea,oak,s*6.88,2.92,5.4,.39,5.84,.42)
  for(let k=-1;k<=1;k++)mesh(tea,plane,glassPane,s*6.76,3.22,k*2.96,2.58,4.59,1).rotation.y=s*pi/2
 }
 cylinder(tea,coral,0,9.08,4.86,1.27,.18,'z')
 for(let k=0;k<3;k++)box(tea,milk,0,8.91-k*.32,4.99,2.6-k*.24,.13,.12)
 sign(tea,'落日茶舍','#9e3819',0,6.17,5.27,9.1,2.19)
 palm(end,30.83,11.15,8.93)
 parasol(end,17.28,-10.64,lagoon);parasol(end,24.2,11.16,coral)
}
