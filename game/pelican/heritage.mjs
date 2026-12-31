// Scenic models for the east shore. See the game's local photo references
// 94 (Yinping cliff), 91 (Wenfeng pagoda), and 89 (Zhongmiao lakeside hall).
export function heritage(root,id){
 const still=group(root),updates=[]
 const {sin,cos,PI}=Math,tau=2*PI
 const ink=0x1a3853,slate=0x38526a,chalk=0xfff2d9,red=0xd84129,gold=0xffbb32,wood=0x783f30
 const greens=[0x107867,0x269e59,0x78c64a,0xadd943]
 const autumn=[0xd95126,0xf97820,0xffb124,0xffcc3b]
 const stone=[0x637886,0x8899a1,0xabb6b3,0xc8d1c7]
 const sides=[-1,1]
 function inscription(){
  // Traditional right-to-left order, as on the cliff in photo 94.
  const c=document.createElement('canvas')
  c.width=512;c.height=146
  const ctx=c.getContext('2d')
  if(!ctx)return
  ctx.fillStyle='#bd291b';ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.font='900 108px "Kaiti SC",KaiTi,serif'
  ctx.fillText('花奇屏銀',256,74,458)
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  mesh(root,new T.PlaneGeometry(7,2),new T.MeshBasicMaterial({map,transparent:true}),-3.25,7.76,-28.57)
 }
 // Background greenery uses fewer segments than the hero and collectibles.
 function bud(parent,color,x,y,z,rx,ry,rz){
  const ball=shape('heritage-bud',()=>new T.SphereGeometry(1,8,5))
  const part=mesh(parent,ball,color,x,y,z)
  part.scale.set(rx,ry,rz)
  return part
 }
 function pine(x,y,z,s){
  const p=group(still,x,y,z)
  p.scale.setScalar(s)
  bar(p,wood,[0,0,0],[.15,1.85,0],.16)
  for(let i=0;i<3;i++){
   const X=(i===1?-.6:.52)-.2*i,Y=1.05+i*.62
   bar(p,wood,[.05,Y-.3,0],[X,Y,0],.09)
   bud(p,greens[i],X,Y,0,1.16-i*.15,.48,1-i*.09)
   bud(p,greens[i+1],X,Y+.22,0,1.04-i*.15,.45,.82-i*.09)
  }
 }
 function broadleaf(x,y,z,s,amber=false){
  const p=group(still,x,y,z),palette=amber?autumn:greens
  p.scale.setScalar(s)
  cyl(p,wood,0,.8,0,.1,.22,1.9,7)
  bud(p,palette[0],0,1.62,0,.9,.85,.87)
  bud(p,palette[1],-.43,1.85,.08,.75,.94,.81)
  bud(p,palette[2],.47,2.02,0,.66,.84,.75)
  bud(p,palette[3],.09,2.6,0,.68,.67,.69)
 }
 // Tapered outcrops. Keep the lowest rocks below water, even near the summit.
 function crag(x,y,z,r,d){
  const g=group(still,x,y,z)
  g.scale.z=d/r
  g.rotation.y=.12*sin(x)
  const h=y+3
  cyl(g,stone[0],0,-h/2,0,r,r*1.3,h,9)
  cyl(g,stone[1],0,-h*.24,0,r*1.02,r*1.16,h*.44,9)
  cyl(g,stone[2],0,-.44,0,r*.99,r*1.06,.62,9)
  cyl(g,greens[1],0,-.13,0,r*1.025,r*1.035,.23,9)
  cyl(g,greens[3],0,-.025,0,r*.985,r*1.025,.1,9)
 }
 function ridge(x,z,r,h){
  const p=group(still,x,-2,z)
  for(let j=0;j<3;j++){
   const y=h*(.68+.17*j)
   const x0=(j-1)*r*.62
   cyl(p,0x358982,x0,y*.5,0,r*.31,r*.94,y,9)
   bud(p,0x57a884,x0,y,0,r*.32,r*.37,r*.32)
  }
 }
 function shrubs(x,y,z,r,amber=false){
  for(let n=0;n<7;n++){
   const a=tau*n/7,s=r*(.42+.14*sin(7*n+x))
   bud(still,(amber?autumn:greens)[n%4],x+r*.68*cos(a),y+s*.18,z+r*.65*sin(a),s,s*.85,s)
  }
 }
 function reeds(x,z,y){
  for(let j=0;j<8;j++){
   const a=2.4*j,X=x+1.05*sin(a),Z=z+.8*cos(a)
   const h=.52+.4*cos(a*3)
   bud(still,greens[1+j%3],X,y+h*.49,Z,.094,h,.09).rotation.z=.48*sin(a)
   if(j%2)continue
   bar(still,0x627738,[X,y,Z],[X,y+1.58+h,Z],.038)
   bud(still,0x975536,X,y+1.58+h,Z,.126,.39,.131)
   bud(still,0x42aa64,X,y+.05,Z+.35,.67,.064,.58)
  }
 }
 function peony(x,y,z,s){
  const p=group(still,x,y,z)
  p.scale.setScalar(s)
  for(let i=0;i<7;i++){
   const g=group(p);g.rotation.y=i*tau/7
   orb(g,greens[1+i%3],.74,0,0,.86,.14,.34).rotation.z=.2+.32*cos(i*3)
  }
  for(const [x0,y0,z0,size] of [[.1,1.4,0,1],[-1,.91,.12,.72],[1.15,.75,.22,.53]]){
   bar(p,0x2c833d,[0,0,0],[x0,y0,z0],.055)
   const b=group(p,x0,y0,z0)
   b.scale.setScalar(size);b.rotation.x=.62;b.rotation.z=.23*x0
   for(let i=0;i<14;i++){
    const g=group(b),inside=i>=8
    g.rotation.y=i*tau/(inside?6:8)
    orb(g,inside?0xfff6de:0xfffeff,inside?.31:.57,inside?.19:0,0,.46,.16,.34).rotation.z=inside?.66:.36
   }
   orb(b,0xffac12,0,.32,0,.24,.16,.25)
  }
 }
 if(id===0){
  for(const k of sides){
   ridge(k*22,-38,8,19)
   for(let j=0;j<6;j++){
    const z=3-j*5.55+(k===1?1:-1),y=j*1.45+1.05*cos(j*4+k)+.4
    const x=k*(12.85+.6*sin(j))
    crag(x,y,z,3.55,3.95)
    pine(x+.36,y,z,1+.55*cos(j*4+k))
    shrubs(x-k*2,y,z-.5,1.13,(j+k+3)%3===0)
    for(let i=0;i<4;i++){
     const h=.55+.45*sin(2*i+j)
     const r=cyl(still,stone[(i+j)%3],x-k*3.55,y-1-i*.59,z-1+.69*i,.8,.64,h*1.85,7)
     r.rotation.z=.18*cos(x+i)
     bud(still,greens[(j+i)%3],x-k*3.52,y-.98-i*.59+h*.89,z-1+.69*i,.69,.18,.52)
    }
    crag(k*19,y+2.25+2*sin(j),z,4.8,6)
    pine(k*18,y+2.25+2*sin(j),z,1.8)
   }
  }
  // The cave is carved into the foot of the rear outcrop, separate from the exit.
  for(const [x,y,z,r] of [[-9,11,-34,6],[8,12.7,-37,7],[2,15.5,-41,7],[-2,10.9,-35,5]]){
   crag(x,y,z,r,r)
   pine(x-1,y,z,1.54)
   shrubs(x+1,y,z+2.7,1.92)
  }
  crag(3,5.5,-32,7,5)
  const mouth=group(still,4.8,5.5,-29.3)
  orb(mouth,0x22384b,0,0,0,3.1,4.19,.58)
  orb(mouth,0x10253d,0,.05,.44,2.5,3.55,.4)
  for(let i=0;i<=10;i++){
   const a=i*PI/10
   box(mouth,stone[1+i%3],3.15*cos(a),4.36*sin(a),.14,1.24,1.52,1.55).rotation.z=a
  }
  box(still,0xc5d1c8,-3.25,7.76,-29.34,7.3,2.17,1.5)
  inscription()
  // The famous single wild shrub growing out of a crack above the cave.
  peony(-3.9,8.9,-29.15,1.04)
  shrubs(-6.5,8.74,-28.7,.77)
  shrubs(3.32,10.1,-28.85,1.12)
 }
 function boat(x,z,size,hue){
  const g=group(root),hull=group(g)
  g.scale.setScalar(size)
  const water=id===4?0:-1.5
  const deck=cyl(hull,wood,0,.23,0,1.62,1.15,.62,8);deck.scale.z=.37
  cyl(hull,chalk,0,.54,0,1.63,1.65,.12,8).scale.z=.38
  bar(hull,wood,[0,.48,0],[0,3.81,0],.053)
  // Battened, fan-shaped sails, curved on the windward side.
  for(let j=0;j<6;j++){
   const w=1.52-.137*j
   box(hull,j===4?hue:chalk,-.39,.93+.42*j,.15+.09*sin(j*.68),w,.45,.12).rotation.z=-.09
   box(hull,0xe3ad64,-.39,1.11+.42*j,.22+.09*sin(j*.68),w+.07,.039,.06).rotation.z=-.09
  }
  bar(hull,wood,[0,3.5,0],[1.53,.55,0],.028)
  box(hull,hue,.33,3.61,0,.66,.26,.05)
  batch(hull)
  updates.push(t=>{
   g.position.set(x+.83*sin(.31*t+x),water+.073*sin(t*1.51+z),z+.37*cos(.42*t))
   g.rotation.set(.045*sin(t+z),x*.022+.15*sin(t*.33),.038*cos(t*1.5+x))
  })
 }
 if(id===1){
  ridge(-24,-39,8,9)
  ridge(18,-47,8,7)
  for(let i=0;i<8;i++){
   const z=7-i*6
   crag(-20,.45,z,4.9,4.25)
   broadleaf(-18,.45,z,1.25+i%3*.37,i%3===1)
   shrubs(-17.7,.45,z+1.77,1.5)
  }
  boat(14,-19,1.12,red)
  boat(10,-33,.85,0x117fe3)
  for(let j=0;j<5;j++)reeds(11.11+1.51*cos(j),3-6*j,-1.5)
  crag(26,.3,-42,8.5,7.24)
  for(let j=0;j<7;j++)broadleaf(20.63+j*1.5,.3,-42+1.4*cos(j),1.5+.83*sin(j),j===2)
  const path=new T.CatmullRomCurve3([[-13,0,13],[-14,0,0],[-12,0,-15],[-12,0,-25],[-6,0,-32],[4,0,-36],[16,0,-35],[27,0,-40]].map(v=>new T.Vector3(...v)))
  function roadAt(parent,u){
   const p=group(parent),v=path.getTangent(u)
   p.position.copy(path.getPoint(u))
   p.rotation.y=Math.atan2(-v.x,-v.z)
   return p
  }
  for(let i=0;i<62;i++){
   const g=roadAt(still,i/62)
   box(g,slate,0,-.94,0,5,1.89,1.77)
   box(g,0xe77b43,1.78,.023,0,1.31,.036,1.7)
   box(g,chalk,1.14,.046,0,.09,.02,1.7)
   if(i%2)box(g,gold,-.66,.026,0,.1,.03,1.45)
   if(i%3===0){
    cyl(g,ink,2.42,.33,0,.078,.078,.72,7)
    box(g,i%2?0xff8025:chalk,2.42,.67,0,.16,.29,4.46)
   }
  }
  for(const z of [-5,-21]){
   box(still,ink,-10.2,1.3,z,.11,2.6,.11)
   box(still,chalk,-10.2,2.44,z,3.08,1.3,.14).rotation.y=.6
   sign(root,z===-5?'S601':'骑行道',-10.15,2.44,z+.075,3.02,1.24,'#047e82','#ffffff').rotation.y=.6
  }
  for(const n of [0,1]){
   const rider=group(root),bike=group(rider)
   for(const z of [-.7,.7]){
    ring(bike,ink,0,.44,z,.4,.055).rotation.y=PI*.5
    bar(bike,gold,[0,.4,z],[0,.83,.19],.052)
    bar(bike,chalk,[0,.4,z],[0,.34,0],.06)
   }
   bar(bike,ink,[0,.43,-.7],[0,1.14,-.48],.04)
   bar(bike,ink,[0,.9,.28],[0,.32,0],.12)
   orb(bike,n?0x0275cf:red,0,1.23,.05,.26,.48,.24).rotation.x=-.55
   orb(bike,0xf9bb7f,0,1.69,-.25,.21,.23,.21)
   orb(bike,chalk,0,1.81,-.25,.25,.17,.32)
   for(const k of sides)bar(bike,0xf9bb7f,[k*.19,1.45,-.08],[k*.18,1.12,-.45],.071)
   batch(bike)
   updates.push(t=>{
    const u=(t*.043+n*.067+.22)%1,v=path.getTangent(u)
    rider.position.copy(path.getPoint(u))
    rider.position.x-=v.z*1.77;rider.position.z+=v.x*1.77
    rider.rotation.y=Math.atan2(-v.x,-v.z)
    rider.position.y=.065+.02*sin(7*t+n)
   })
  }
 }
 if(id===2){
  // Freshwater grasses and broken rock ledges, with an old stone arch behind.
  for(const k of sides){
   for(let i=0;i<13;i++){
    const x=k*(11.8+cos(i*2)),z=5-2.88*i,y=-1.34
    const h=1.1+.46*(sin(i*1.67)*2+1)
    bud(still,i%2?0x295b6b:0x43747d,x,y,z,1.62,h,1.68)
    bud(still,0x27757b,x+k*2.04,y,z-1.32,2.26,h*1.6,2.43)
    for(let j=0;j<6;j++){
     const r=.59+.56*(1+sin(i+j*1.18))
     const weed=bud(still,[0x178b6b,0x60ba61,0xb1d953][j%3],x-.76*k+.25*j,y+h*.55+.62*r,z+.7,.12,r,.18)
     weed.rotation.z=.5-.17*j
     weed.rotation.x=.27*cos(i+j)
    }
   }
  }
  for(let i=0;i<19;i++){
   const a=i*PI/18
   box(still,i%3===1?0x4d8689:0x6b9896,8.8*cos(a),-1.5+8.8*sin(a),-31,2.36,1.53,3.21).rotation.z=a
  }
  for(let n=0;n<4;n++){
   const school=group(root),dir=n%2?1:-1
   for(let i=0;i<9;i++){
    const p=group(school,sin(i*5)*2.3,.7*cos(i*2),sin(i*4)*1.35)
    bud(p,n%2?0xbedefa:0xc2f7f3,0,0,0,.37,.089,.077)
    cyl(p,n%2?0x8aace1:0x45c2d6,-.33,0,0,.027,.14,.26,3).rotation.z=-PI*.5
    bud(p,ink,.23,.026,.032,.032,.032,.036)
   }
   batch(school)
   updates.push(t=>{
    const a=t*.51+2*n
    school.position.set(dir*(10.9+2.23*cos(a)),1+n*.97+.39*sin(2*a),-8*n+sin(a)*3)
    school.rotation.y=Math.atan2(-cos(a),-dir*sin(a))
   })
  }
  // Low, elongated profile, four paddles and a downcurved caudal crest.
  // Each tail joint receives a delayed lateral stroke.
  for(const n of [0,1]){
   const animal=group(root),body=group(animal),fins=[],tail=[]
   const skin=0x087d9e,belly=0xffeabd
   orb(body,skin,.8,0,0,2.12,.63,.51)
   orb(body,belly,.8,-.17,0,1.82,.51,.45)
   orb(body,skin,2.51,.119,0,.7,.42,.4)
   orb(body,skin,3.08,.08,0,.98,.207,.28)
   orb(body,belly,3.14,-.023,0,.88,.129,.25)
   for(const k of sides){
    orb(body,ink,2.66,.17,k*.36,.223,.223,.067)
    orb(body,gold,2.66,.17,k*.39,.189,.19,.058)
    orb(body,ink,2.681,.17,k*.407,.156,.159,.06)
    orb(body,0xffffff,2.744,.251,k*.458,.046,.046,.022)
    for(const front of [true,false]){
     const fin=group(animal,front?1.77:-.47,-.14,k*(front?.38:.27))
     if(!front)fin.scale.setScalar(.72)
     orb(fin,skin,-.29,-.17,.54*k,.26,.12,.75).rotation.y=-.52*k
     fins.push([fin,k])
    }
   }
   for(let j=0;j<9;j++)
    orb(body,0x135a7f,1.93-j*.31,.52-.057*Math.abs(j-3),0,.085,.152,.397)
   batch(body)
   let base=animal
   for(let j=0;j<7;j++){
    const joint=group(base,j?-.55:-.59,j>4?-.095:0,0)
    orb(joint,skin,-.21,0,0,.69,.43-.051*j,.294-.039*j)
    base=joint
    tail.push(joint)
   }
   animal.scale.setScalar(n?.83:1.32)
   updates.push(t=>{
    const a=.34*t+n*PI,w=t*3.7+n
    animal.position.set(n?-14+1.62*cos(a):8.28*sin(a),3.3+.68*sin(t*.8+n),n?-10+8*sin(a):-29+2.34*cos(a))
    animal.rotation.y=n?Math.atan2(-8*cos(a),-1.62*sin(a)):Math.atan2(2.34*sin(a),8.28*cos(a))
    animal.rotation.z=.089*cos(t*.8+n)
    for(const [fin,k] of fins)fin.rotation.x=k*(.36+.33*cos(w))
    for(let j=0;j<tail.length;j++)tail[j].rotation.y=.196*sin(w-.61*j)
   })
  }
 }
 if(id===3){
  ridge(22,-46,9,9)
  ridge(-23,-43,9,6)
  crag(-3.6,3.32,-34,8,7.36)
  const tower=group(still,-3.6,3.3,-30.7)
  tower.scale.set(.52,.425,.52)
  cyl(tower,stone[1],0,.14,0,2.85,3.04,.41,8)
  for(let i=0;i<7;i++){
   const r=2.13-.134*i,h=1.81-.085*i,y=.31+i*1.81-i*(i-1)*.0425
   const floor=group(tower,0,y,0)
   floor.rotation.y=PI/8
   cyl(floor,i%2?0xdad8c9:0xe3e0cb,0,h*.5,0,r*.959,r,h,8)
   cyl(floor,stone[0],0,.043,0,r*1.034,r*1.08,.175,8)
   cyl(floor,slate,0,h-.19,0,r*1.18,r*1.11,.147,8)
   cyl(floor,0x748089,0,h-.075,0,r*.964,r*1.18,.17,8)
   for(let k=0;k<8;k++){
    const face=group(floor)
    face.rotation.y=tau*(k+.5)/8
    if(k%2===1){
     box(face,ink,0,h*.4,r*.899,.24*r,.43*h,.1)
     orb(face,ink,0,h*.61,r*.9,.12*r,.115*r,.054)
     box(face,stone[2],0,h*.21,r*.93,.36*r,.078,.19)
    }
    box(face,0x9a9e93,r*.327,h*.45,r*.899,.061*r,.69*h,.088)
   }
  }
  cyl(tower,slate,0,11.68,0,.19,1.49,.98,8)
  cyl(tower,0x946333,0,12.55,0,.042,.119,1.12,8)
  for(let i=0;i<3;i++)orb(tower,gold,0,12.06+i*.25,0,.28-.057*i,.166,.28-.057*i)
  for(const k of sides){
   for(let j=0;j<6;j++){
    const x=k*(13.42+.5*cos(j)),y=.38*j,z=4-j*6.4
    crag(x,y,z,4.3,4.25)
    broadleaf(x+.95*k,y,z-1.98,1+j%2*.51,j%4===1)
    shrubs(x-k*1.06,y,z+1.73,1.32)
    if((j+(k+1)/2)%2===0){
     const house=group(still,x+.17*k,y,z-.28)
     house.rotation.y=-k*.87
     box(house,chalk,0,1.08,0,4.31,2.17,2.92)
     box(house,slate,0,.2,0,4.36,.44,2.99)
     box(house,wood,0,.8,1.47,.96,1.64,.087)
     box(house,wood,0,1.71,1.63,1.54,.14,.5)
     box(house,ink,0,.84,1.52,.039,1.57,.04)
     for(const side of sides){
      orb(house,gold,side*.14,.86,1.54,.049,.049,.049)
      orb(house,red,side*.67,1.44,1.73,.168,.22,.168)
      bar(house,gold,[side*.67,1.71,1.73],[side*.67,1.03,1.73],.032)
      const roof=box(house,slate,0,2.37,side*.9,4.43,.21,2.08)
      roof.rotation.x=side*.43
      box(house,ink,1.39*side,1.28,1.49,.68,.89,.092)
      for(let j=-1;j<2;j++)box(house,wood,1.39*side+.19*j,1.28,1.56,.05,.92,.05)
      for(let j=-2;j<=2;j++){
       const y=3.28-.41*Math.abs(j)
       box(house,chalk,side*2.09,y*.5,.68*j,.21,y,.69)
       box(house,ink,side*2.09,y,.68*j,.31,.153,.76)
      }
     }
    }
   }
  }
  for(let j=0;j<8;j++)broadleaf(-9+j*1.53,3.32,-32-.76*cos(j),.64+.31*cos(j*2),j===6)
  boat(14,-35,1.14,red)
 }
 if(id===4){
  ridge(-22,-45,9,7)
  ridge(21,-48,10,8)
  const quay=group(still,1,0,-31.7)
  quay.scale.y=.51
  box(quay,stone[0],0,.91,0,29,2.15,9.8)
  for(let j=0;j<3;j++){
   box(quay,stone[j],0,1.87+.17*j,0,29.1+.14*j,.18,9.88+j*.12)
   for(let k=0;k<16;k++)box(quay,j%2?stone[1]:stone[0],-14+k*1.82+j*.23,.35+j*.53,4.92,1.77,.5,.16)
  }
  for(let i=0;i<11;i++)
   box(quay,stone[2],-4.15,.13+i*.19,6.61-i*.16,3.6,.24,.39)
  // Three receding storeys of the red library rising directly above the quay.
  function hall(x,z,stories,width){
   const p=group(quay,x,2.27,z)
   p.scale.x=stories>1?.65:.83
   for(let j=0;j<stories;j++){
    const y=j*2.94,w=width-.68*j,d=2.53-.25*j
    box(p,0xb52623,0,y+1.17,0,w*2,2.38,d*2)
    box(p,red,0,y+.14,0,w*2+.83,.33,d*2+.76)
    for(let i=-2;i<=2;i++){
     box(p,0x7f2e27,w*i*.385,y+1.12,d+.045,w*.31,1.66,.14)
     box(p,0x461c27,w*i*.385,y+1.29,d+.13,w*.273,1.25,.06)
     for(const k of sides)box(p,red,w*(i*.385+.06*k),y+1.29,d+.18,.081,1.31,.082)
    }
    for(let i=0;i<=5;i++){
     const a=w*(i-2.5)*.39
     cyl(p,red,a,y+1.21,d+.36,.097,.14,2.57,9)
     cyl(p,gold,a,y+2.05,d+.36,.155,.15,.12,9)
     box(p,wood,a,y+2.29,d+.43,.26,.36,.78)
    }
    for(const k of sides){
     const front=group(p,0,y+2.28,0)
     if(k<0)front.rotation.y=PI
     for(let row=0;row<4;row++){
      const s=row/4,F=d+1.03
      box(front,row?slate:ink,0,1.12*s*s,F*(.875-s),2*(w+1.07-.64*s),.21,F*.286).rotation.x=.098+.61*s
     }
     for(const corner of sides){
      const edge=group(front,corner*(w+.85),.076,d+.97)
      bar(edge,ink,[0,0,0],[corner*.68,.51,0],.121)
      bar(edge,slate,[0,0,0],[-corner*.49,.31,-d*.6],.135)
      if(k===1){
       orb(edge,red,-corner*.34,-.43,.05,.23,.33,.23)
       bar(edge,gold,[-corner*.34,-.1,.05],[-corner*.34,-.96,.05],.042)
      }
     }
    }
    box(p,slate,0,y+3.22,0,w*2+1.19,.23,.27)
   }
  }
  hall(3.4,-.5,3,4.2)
  hall(-8.46,-1.21,1,3.27)
  for(let j=0;j<6;j++)broadleaf(-11+4.37*j,1.16,-35.78,1.22,j%2===0)
  for(const x of [-12,-4.55,-.8,9.38,12.1])shrubs(x,1.16,-30.71,1.23)
  for(let i=0;i<29;i++){
   if(i>=8&&i<=11)continue
   box(quay,stone[3],i-14,2.86,4.64,.145,1.44,.145)
   box(quay,stone[2],i-14,3.29,4.64,1.02,.17,.17)
  }
  for(const k of sides){
   for(let i=0;i<3;i++)boat(k*(12.74+i*1.19),-1-i*9+k*2,.91+.26*(i%2),[red,gold,0x1d79de][i])
   reeds(k*13.35,-24,0)
   for(let i=0;i<4;i++){
    const p=group(still,k*10.5,0,-i*7+.49*k)
    cyl(p,0xff6137,0,.24,0,.24,.42,.51,9)
    cyl(p,chalk,0,.48,0,.202,.247,.14,9)
    ring(p,0xb2edf4,0,.061,0,.61,.035).rotation.x=PI*.5
   }
  }
 }
 batch(still)
 return t=>{for(const fn of updates)fn(t)}
}
