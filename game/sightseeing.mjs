// Shore dioramas in road-local metres. +Z faces approaching cars. Keep all
// details landward of x=-8.8 and inside the 42 m clearings, including eaves.
// The caller batches by shared geometry and material after placing the scene.
export function lakeAttraction(type,g){
 const cream=0xfff4db,cedar=0x98512f,pine=0x215947,leaf=0x548a44,sunleaf=0x91b644
 const sand=0xe7bf80,brick=0xbd4828,teal=0x046c73,ink=0x142f42
 const sides=[-1,1]
 // Local deterministic variations must never advance the challenge's RNG.
 const wave=i=>.5+.5*Math.sin(i*4.937+Math.cos(i*1.36)*3.8)
 function shrub(x,y,z,r){
  for(let i=0;i<3;i++)mesh(g,gem,[pine,leaf,sunleaf][i],x+r*(i-1)*.35,y+i*.18*r,z+.21*r*Math.cos(i*4),r*(1-i*.19),r*.72,r*.82)
 }
 if(type==='cafe'){
  // Changlinhe lakeside café. A recessed arched glass wall, a roof terrace
  // and a projecting cup make the silhouette readable from the driver's seat.
  const stucco=0xf5edde,steel=0x164454
  const glassPane=texture((c,w,h)=>{
   const sky=c.createLinearGradient(0,0,w*.45,h)
   sky.addColorStop(0,'#4294ad');sky.addColorStop(.42,'#8cdbed');sky.addColorStop(.46,'#28768b')
   sky.addColorStop(.71,'#185365');sky.addColorStop(1,'#723d28')
   c.fillStyle='#f8ead3';c.fillRect(0,0,w,h)
   c.beginPath();c.arc(128,128,116,pi,TAU);c.lineTo(244,h);c.lineTo(12,h);c.closePath()
   c.fillStyle=sky;c.fill();c.lineWidth=12;c.strokeStyle='#8a5036';c.stroke();c.clip()
   c.fillStyle='#efffff47'
   for(const [x,b] of [[33,38],[83,12],[230,56]]){
    c.beginPath();c.moveTo(x,0);c.lineTo(x+b,0);c.lineTo(x+b-140,h);c.lineTo(x-140,h);c.fill()
   }
   c.fillStyle='#10354a'
   for(const u of [72,180])c.fillRect(u,0,5,h)
   c.fillRect(0,128,w,5)
   for(const u of [41,151,199]){
    c.fillRect(u,0,2,89+u*.32)
    c.fillStyle='#ffd580';c.beginPath();c.arc(u,88+u*.32,9,0,TAU);c.fill();c.fillStyle='#10354a'
   }
  },256,384)
  box(g,stucco,-20,3.61,-2,10.4,7.22,15.4)
  box(g,cedar,-17.4,.13,-1.5,16.5,.34,25)
  for(let f=0;f<2;f++){
   const y=.37+f*3.43
   for(const [x,z,n,angle] of [[-20,5.7,4,0],[-14.8,-2,6,pi/2]]){
    const face=group(g,x,y,z);face.rotation.y=angle
    for(let j=0;j<n;j++)mesh(face,plane,glassPane,(j-(n-1)/2)*2.48,1.525,.033,2.31,3.05,1)
   }
   box(g,cedar,-19.9,y+3.17,-1.75,11.2,.21,16.2)
   box(g,stucco,-19.9,y+3.35,-1.75,11.4,.21,16.4)
  }
  // Open pergola above the outdoor counter.
  for(const x of [-23,-16])for(const z of [-7,1])box(g,cedar,x,8.63,z,.21,2.9,.21)
  for(let a=0;a<12;a++)box(g,cedar,-19.5,10,-7.6+a*.83,8.4,.22,.39)
  for(const x of [-23,-16])box(g,cedar,x,9.81,-3,.26,.25,9.7)
  box(g,teal,-16.3,7.92,-3,1.28,1.22,7.8)
  box(g,cream,-16.3,8.58,-3,1.47,.1,8.02)
  for(let i=0;i<=12;i++){
   const z=-9.4+i*1.28
   box(g,steel,-14.55,7.91,z,.075,1.06,.075)
   if(i%2===0)box(g,steel,-24.2+i*.8,7.91,5.98,.075,1.06,.075)
  }
  for(const y of [7.89,8.42]){
   box(g,steel,-14.55,y,-1.72,.08,.085,15.45)
   box(g,steel,-19.35,y,5.98,9.7,.085,.08)
  }
  const sunshade=new T.CylinderGeometry(.045,1.82,.66,12,1,true,0,pi/6)
  const cloth=colour=>new T.MeshStandardMaterial({color:colour,side:T.DoubleSide})
  const stripe=[cloth(cream),cloth(brick),cloth(teal)]
  for(const [i,z] of [-10,-3,4,9].entries()){
   const canopy=group(g,-11.98,.3,z)
   for(let j=0;j<12;j++){
    const rib=group(canopy);rib.rotation.y=j*pi/6
    const mat=stripe[j%2?0:1+i%2]
    mesh(rib,sunshade,mat,0,2.92,0,1,1,1)
    const hem=group(rib);hem.rotation.y=pi/12
    box(hem,mat,0,2.48,1.753,.948,.23,.05)
   }
   cylinder(canopy,cedar,0,1.65,0,.05,3.3)
   cylinder(canopy,cream,0,.86,0,.89,.1)
   cylinder(canopy,ink,0,.43,0,.13,.8)
   cylinder(canopy,ink,0,.05,0,.44,.1)
   for(const j of sides){
    const chair=group(canopy,0,0,1.23*j);chair.rotation.y=j>0?.35:pi-.35
    box(chair,teal,0,.5,0,.67,.12,.62)
    for(const sk of sides)for(const a of sides)box(chair,cedar,sk*.25,a<0?.25:.53,a*.25,.064,a<0?.5:1.06,.064)
    box(chair,teal,0,.93,.25,.68,.34,.1)
    cylinder(canopy,cream,j*.43,1,j*.32,.106,.19)
    cylinder(canopy,cedar,j*.43,1.102,j*.32,.083,.015)
   }
  }
  const board=group(g,-15,0,6.95);board.rotation.y=.4
  for(const j of sides)box(board,steel,1.87*j,4,0,.14,7.4,.18)
  box(board,cream,0,5.56,0,5.75,1.92,.32)
  mesh(board,plane,label('湖畔咖啡','#07595b','#fff5da',93),0,5.56,.18,5.46,1.67,1)
  const mug=group(board,0,7.73,0)
  mesh(mug,new T.CylinderGeometry(1.13,.79,1.45,32),cream,0,0,0,1,1,1)
  cylinder(mug,cedar,0,.733,0,1.02,.05)
  cylinder(mug,brick,0,-.83,0,1.8,.19)
  mesh(mug,new T.TorusGeometry(.51,.139,8,28),cream,1.1,0,0,1,1,1)
  for(let i=0;i<3;i++){
   const p=group(mug,(i-1)*.52,.84,0)
   for(let j=0;j<7;j++)rod(p,cream,[.11*Math.sin(j),j*.18,0],[.11*Math.sin(j+1),(j+1)*.18,0],.047)
  }
  for(let j=0;j<5;j++)box(g,sand,-14,.25-.06*j,11.2+.31*j,6,.1,.32)
  for(const z of [-15,12.8]){
   box(g,stucco,-11.15,.32,z,3.8,.72,1.4)
   for(let j=0;j<4;j++)shrub(-12.6+j*.96,1,z,.81)
  }
  return
 }
 if(type==='marsh'||type==='reeds'){
  const forest=type==='marsh'
  const pool=texture((c,w,h)=>{
   const grad=c.createLinearGradient(0,0,w,h)
   grad.addColorStop(0,'#156956');grad.addColorStop(.53,'#319e9d');grad.addColorStop(1,'#85d0bc')
   c.fillStyle=grad;c.fillRect(0,0,w,h)
   for(let i=0;i<560;i++){
    c.fillStyle=i%3?'#e1fff86b':'#09747888'
    c.fillRect(w*wave(i),h*wave(i+419),1+7*wave(i*3),1.1)
   }
  },512,512)
  mesh(g,new T.CircleGeometry(1,48),pool,-24,.054,0,14.56,19.84,1).rotation.x=-pi/2
  for(let i=0;i<40;i++){
   const a=i*TAU/40,x=-24+14.44*Math.sin(a),z=19.48*Math.cos(a)
   mesh(g,gem,i%3?leaf:sunleaf,x,.08,z,.53,.21+.35*wave(i),1.18).rotation.y=a+pi/2
  }
  if(forest){
   // A red cycle path, a curved timber bridge and rows of pond cypress.
   box(g,brick,-10,.087,0,1.8,.045,40.6)
   for(const dx of sides)box(g,cream,-10+dx*.8,.116,0,.065,.02,40.6)
   const b=group(g,-22.9,0,-2);b.rotation.y=-.84
   // The timber ends meet the paved path and a vegetated island.
   mesh(g,hill,leaf,-35.3,-.44,9.9,4.28,.84,3.75)
   box(b,cedar,0,.226,-15.84,3.1,.2,.96)
   box(b,cedar,0,.165,-16.48,2.88,.15,.43)
   box(b,cedar,0,.226,15.76,3.28,.2,1.26)
   for(let i=-10;i<=10;i++){
    const y=.25+2.65*Math.cos(i*pi/20),z=i*1.48
    const rot=.282*Math.sin(i*pi/20)
    box(b,cedar,0,y,z,3.35,.21,1.52).rotation.x=rot
    for(const j of sides){
     cylinder(b,wood,j*1.54,y*.5+.61,z,.095,y+1.37)
     cylinder(b,sand,j*1.54,y+1.34,z,.14,.13)
     for(const rail of [.62,1.21])box(b,wood,j*1.54,y+rail,z,.114,.14,1.53).rotation.x=rot
    }
   }
   for(let i=0;i<27;i++){
    const x=-27.6-(i%3)*4.6,z=-15.5+Math.floor(i/3)*3.83+wave(i)
    if(i%3!==2&&z>0&&z<13)continue
    const h=7+wave(i+27)*8.6
    cylinder(g,cedar,x,h*.3,z,.19,h*.6)
    for(let a=0;a<5;a++){
     const w=1.95-.26*a
     mesh(g,gem,[pine,leaf,leaf,leaf,sunleaf][a],x,h*(.43+.125*a),z,w,h*.195,w).rotation.y=i+3*a
    }
   }
  }else{
   // A pair of birdwatching hides over a reed bed.
   for(const [x,z] of [[-19,6],[-27,-6]]){
    const lookout=group(g,x,0,z);lookout.rotation.y=.55
    for(const j of sides)for(const k of sides)cylinder(lookout,cedar,j*2.15,2.02,k*1.89,.15,4.1)
    box(lookout,wood,0,1.16,0,5.52,.32,4.95)
    for(const j of sides){
     box(lookout,cedar,0,1.87,j*1.95,4.5,1.2,.135)
     box(lookout,cedar,j*2.16,1.87,0,.135,1.2,3.92)
     box(lookout,sand,0,3.66,j*1.9,4.56,.55,.15)
     box(lookout,wood,0,4.31,j*1.47,5.93,.24,3.19).rotation.x=j*.27
     for(let k=-9;k<=9;k++)box(lookout,sand,.307*k,4.47,j*1.47,.28,.125,3.22).rotation.x=j*.27
    }
   }
   const pier=group(g,-18.88,0,6.21);pier.rotation.y=.59
   for(let n=-8;n<=7;n++){
    box(pier,cedar,0,1.12,1.9*n,2.48,.22,1.92)
    for(const j of sides){
     cylinder(pier,wood,1.08*j,1,1.9*n,.08,2)
     box(pier,sand,1.08*j,1.96,1.9*n,.08,.12,1.92)
    }
   }
  }
  const reeds=forest?11:26
  for(let j=0;j<reeds;j++){
   const x=-12.64-wave(j*4)*(forest?8:20),z=wave(j-3)*30-15
   if(forest&&Math.abs((x+22.9)*.67+(z+2)*.745)<2.2)continue
   if(!forest&&Math.abs((x+18.88)*.83-(z-6.21)*.56)<2.7)continue
   for(let k=0;k<11;k++){
    const u=x+1.31*Math.sin(k*3.14+j*.94),v=z+1.81*Math.cos(k*1.7)
    const h=(.74+wave(j*11+k)*1.06)*(forest?1:1.52)
    mesh(g,gem,k%2?leaf:reed,u,h*.39,v,.118,h*.49,.13).rotation.z=Math.sin(k)*.19
    if(k%2===1)continue
    cylinder(g,reed,u,h*.5,v,.03,h)
    mesh(g,gem,sand,u,h,v,.111,.34,.092).rotation.z=.19
   }
  }
  // Small groups of lotus pads interrupt the silhouette of the two banks.
  for(const [x,z] of [[-15.1,-7],[-19.7,8.5],[-24,13.5],[-28,-10.2]]){
   for(let j=0;j<8;j++){
    const px=x+1.5*Math.sin(2.4*j),pz=z+1.63*Math.cos(2.43*j)
    mesh(g,tile8,j%2?leaf:sunleaf,px,.067+j*.002,pz,.48,.016,.52)
    if(j%3)continue
    for(let k=0;k<5;k++){
     const a=k*TAU/5
     mesh(g,gem,0xffaaaa,px+.13*Math.cos(a),.22,pz+.13*Math.sin(a),.115,.23,.117)
    }
    orb(g,sand,px,.24,pz,.098,.12,.098)
   }
  }
  // The beaks and feet of the wading egrets remain clear of the path.
  for(const [i,z] of [-7,-3,4].entries()){
   const b=group(g,-12.6-.56*i,.05,z);b.rotation.y=.4+.65*i
   for(const side of sides){
    cylinder(b,ink,.115*side,.36,0,.023,.73)
    orb(b,cream,.148*side,.81,-.08,.13,.19,.48)
   }
   orb(b,cream,0,.78,0,.25,.25,.53)
   const neck=[[0,.87,.3],[0,1.06,.48],[0,1.37,.29],[0,1.54,.53]]
   for(let k=1;k<neck.length;k++)rod(b,cream,neck[k-1],neck[k],.081)
   orb(b,cream,0,1.55,.54,.128,.127,.204)
   for(const side of sides)orb(b,ink,.112*side,1.58,.59,.023,.023,.023)
   mesh(b,gem,orange,0,1.55,.92,.048,.049,.32)
  }
  return
 }
 if(type!=='peak'&&type!=='ridge')return
 const cliff=type==='peak'
 // Style the two landmark silhouettes separately. A wooded saddle connects the
 // four summits; on Yinping the limestone escarpment faces the approach.
 const ridges=cliff?[[-51,-10,27],[-43,0,29],[-33,9,15.5]]:[[-62,10,19],[-49,4,26],[-37,-4,21],[-26,-10.5,16]]
 const cone=new T.ConeGeometry(1,1,9)
 for(const [i,[x,z,h]] of ridges.entries()){
  const side=cliff?14.5:12
  const groundColour=[0x438569,0x3d7f55,0x538746,0x528948][i]
  // Layered shoulders soften the transition to the verge at eye level.
  mesh(g,hill,groundColour,x,-h*.36,z,side,h*1.36,8.75)
  mesh(g,hill,leaf,x+4,-h*.42,z,side*.92,h*1.07,8.4)
  mesh(g,hill,0x668e43,x+7,-h*.2,z,side*.78,h*.52,7.6)
  for(let k=0;k<19;k++){
   const a=k*2.4,t=wave(k+15*i)
   mesh(g,gem,[pine,0x33603d,leaf][k%3],x+side*.85*Math.cos(a),t*h*.33,z+7.4*Math.sin(a),
    3.45,3.4+t*1.4,2.55)
  }
  for(let j=0;j<30;j++){
   const a=j*2.4,r=Math.sqrt((j+1)/32)
   const u=x+side*.93*r*Math.cos(a),v=z+7.72*r*Math.sin(a)
   const y=h*(1.36*Math.sqrt(1-r*r*.92)-.36)
   const life=wave(j+i*9)
   mesh(g,gem,[pine,leaf,0x367057][j%3],u,y-.5,v,2.1,1.45+life,1.8)
   if(j%2===0)mesh(g,cone,pine,u,y+1.34,v,1.34,4.6,1.4)
  }
 }
 if(cliff){
  const pavilion=group(g,-43,28.5,0);pavilion.scale.setScalar(.89);tower(pavilion,3,true)
  const wall=group(g,-23,0,-1);wall.rotation.y=.66
  for(let j=-5;j<=5;j++){
   const h=15+4*Math.cos(j*.57)+wave(j)*2.85
   const x=j*1.87,z=wave(4*j)*1.62
   mesh(wall,hill,j%2?0x898d80:0xb3ac95,x,.15,z,2.54,h,4.55)
   for(let k=0;k<3;k++){
    const h0=h*(.28+.22*k)
    mesh(wall,gem,k===1?0x978f7f:0xbdb59f,x,h0,z+3.2-k*.45,1.87,h*.27,1.71).rotation.x=-.13
   }
   mesh(wall,gem,j%2?leaf:pine,x,h-.58,z,2.4,2.12,3.04)
  }
  // One white peony bush rooted in a cleft, with an enlarged bloom cluster.
  const peony=group(wall,1,9.9,5)
  for(let i=0;i<9;i++){
   const x=1.66*Math.sin(2.4*i),y=.66+.75*wave(i),z=.56*Math.cos(2.4*i)
   rod(peony,cedar,[0,-.75,-.72],[x,y,z],.071)
   mesh(peony,gem,leaf,x*.81,y-.63,z,.61,.32,.31)
   for(let j=0;j<6;j++){
    const a=j*TAU/6
    orb(peony,white,x+.28*Math.cos(a),y+.28*Math.sin(a),z,.229,.275,.14)
   }
   orb(peony,gold,x,y,z+.1,.18,.18,.136)
  }
 }
 for(let i=0;i<8;i++){
  const x=-17.45-2.2*wave(i),z=4.1*i-14.4
  mesh(g,hill,i%2?leaf:sunleaf,x,-.86,z,6.3,2.4+wave(i),4.6)
  shrub(-12.96-wave(i)*2,.7,z,1.26+wave(i)*.9)
  const h=3+wave(i)*4
  cylinder(g,cedar,x,h*.42,z,.19,h*.77)
  for(let j=0;j<3;j++)mesh(g,cone,j===2?leaf:pine,x,h*(.62+.2*j),z,1.83-.32*j,h*.55,1.8-.35*j)
 }
}
