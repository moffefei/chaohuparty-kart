// Chaohu landmarks are compressed scenic interpretations of the real places.
export const places=['滨湖 · 渡江战役纪念馆','长临河老街','姥山岛 · 文峰塔','芦溪湿地','龟山公园','巢湖大桥','散兵 · 银屏山','槐林渔网','南岸河口湿地','三河古镇 · 望月阁']
const sights=[],slate=0x29394c,stone=0xebdfc6,wood=0x853824,reed=0xae993e
const tile8=new T.CylinderGeometry(1,1,1,8)
const hill=new T.IcosahedronGeometry(1,1)
const storyMats=new Map()
function scenicLabel(title,bg='#074475'){
 if(!storyMats.has(title))storyMats.set(title,label(title,bg,'white',66))
 return storyMats.get(title)
}
function bank(p,x,z,w,h,d){
 mesh(p,hill,0x738374,x,-.38,z,w,h,d)
 mesh(p,hill,0x71a941,x,h*.28,z,w*.94,h*.87,d*.95)
 for(let j=0;j<23;j++){
  const a=TAU*j/23,r=.52+Math.sin(j*473)*.19
  const y=h*(1.03-r*r*.4)
  mesh(p,hill,[0x286453,0x518643,0x3e754d][j%3],x+Math.cos(a)*w*r,y,z+Math.sin(a)*d*r,3.8,1.7+(j%3),4.7)
 }
}
function plaque(p,title,x,z){
 const a=group(p,x,0,z)
 a.rotation.y=x>0?-.65:.66
 for(const j of [-1,1])box(a,slate,j*1.84,1.4,0,.1,2.8,.1)
 box(a,white,0,3.1,0,5.93,1.63,.15)
 mesh(a,plane,scenicLabel(title),0,3.1,.083,5.77,1.45,1)
}
function tower(p,floors,clay){
 const wall=clay?0xf1eadb:0xa2a4a4,roof=clay?0x473b33:0x31424c
 const step=clay?3.1:3.7
 for(let i=0;i<floors;i++){
  const r=(clay?4.9:4.05)*(1-i*.072),y=i*step
  mesh(p,tile8,wall,0,y+step*.5,0,r,step,r)
  mesh(p,tile8,roof,0,y+.16,0,r*1.04,.32,r*1.04)
  for(let j=0;j<8;j++){
   const a=group(p,0,y,0);a.rotation.y=(j+.5)*TAU/8
   box(a,slate,0,1.53,r*.924,r*.29,1.89,.12)
   for(const side of [-1,1])box(a,clay?wood:stone,side*r*.28,1.57,r*.927,.12,step,.13)
   box(a,stone,0,.64,r*.938,r*.48,.125,.19)
   if(clay)for(let k=-2;k<=2;k++)box(a,wood,k*.25,1.41,r*.946,.07,1.6,.06)
   const b=group(a,0,step-.25,0);b.rotation.y=pi/8
   rod(b,roof,[0,.35,r*.86],[0,-.19,r*1.29],.106)
   rod(b,roof,[0,-.19,r*1.29],[0,.28,r*1.54],.084)
   orb(b,clay?orange:gold,0,.31,r*1.54,.1,.14,.1)
  }
  for(let j=0;j<5;j++){
   const radius=r*(1.42-.105*j+.009*j*j)
   mesh(p,tile8,j===0?0x14263c:roof,0,y+step-.59+j*.183,0,radius,.2,radius)
  }
 }
 cylinder(p,gold,0,floors*step+1.07,0,.095,2.7)
 for(let j=0;j<4;j++)orb(p,0xbc8237,0,floors*step+.6+j*.38,0,.44-j*.08,.33,.44-j*.08)
}
function wharf(p,len){
 for(let i=0;i<len;i++){
  const g=group(p,0,0,i*2.4)
  box(g,0x99603e,0,.57,0,4.4,.28,2.365)
  for(const j of [-1,1]){
   cylinder(g,0x613a22,j*2,.45,0,.115,3.1)
   cylinder(g,stone,j*2,1.93,0,.127,.15)
   for(const y of [1.12,1.76])box(g,wood,j*2,y,0,.076,.085,2.4)
  }
 }
}
function hall(p,w,h){
 box(p,stone,0,h/2,0,w,h,6)
 for(const s of [-1,1]){
  const roof=group(p,0,h+.73,1.86*s)
  roof.rotation.x=s*.447
  box(roof,slate,0,0,0,w+1,.34,4.35)
  for(let j=0;j<12;j++)box(roof,0x455568,((j+.5)/12-.5)*(w+.94),.201,0,.105,.09,4.34)
  for(let i=0;i<3;i++){
   box(p,0xfff9e7,(w*.5-.065)*s,h+.05-i*.33,0,.24,3.8-i*.35,2.5+i*2)
   box(p,slate,(w*.5-.065)*s,h+1.97-i*.505,0,.37,.18,2.7+i*2)
  }
  box(p,wood,s*(w/2-.23),h*.48,3.08,.17,h,.15)
  for(const y of [1.8,h-1.35]){
   box(p,wood,s*w*.26,y,3.03,w*.34,2.05,.27)
   box(p,0x233c50,s*w*.26,y,3.21,w*.29,1.76,.06)
   for(let i=-2;i<=2;i++)box(p,0x996649,s*w*.26+i*w*.046,y,3.27,.07,1.77,.066)
  }
  cylinder(p,gold,s*w*.39,h-.69,3.64,.06,1.64)
  orb(p,0xf34022,s*w*.39,h-.93,3.64,.41,.62,.41)
 }
 for(const side of [-1,1]){
  for(let j=0;j<3;j++)box(p,0x888682,0,.15+j*.19,side*3.25,w+.28,.16,.45)
  for(let j=0;j<3;j++)box(p,slate,side*(w*.5+.02),2.6+j*1.41,0,.12,.73,1.18)
 }
 box(p,0x442629,0,1.56,3.08,w*.174,3.12,.22)
 box(p,0x413333,0,h+.91,0,w+1.55,.55,.54)
}
function memorial(p){
 const a=group(p,-20,0,0);a.scale.setScalar(.61)
 for(let i=0;i<5;i++){
  const f=group(a);f.rotation.y=TAU*i/5
  const geo=new T.BufferGeometry()
  const vs=[]
  for(const k of [-1,1])vs.push(0,0,3.4, k*1.16,0,1.28,0,41,2.48, k*1.16,0,1.28,k*.85,41,.94,0,41,2.48)
  geo.setAttribute('position',new T.Float32BufferAttribute(vs,3));geo.computeVertexNormals()
  f.add(new T.Mesh(geo,new T.MeshStandardMaterial({color:0xe2c5a6,side:T.DoubleSide,flatShading:true})))
  rod(f,0xfff3dd,[0,0,3.42],[0,41,2.5],.095)
 }
 for(let i=0;i<7;i++)cylinder(a,stone,0,.12+i*.225,0,8-i*.64,.23)
 const ship=group(p,-30,0,-27);ship.rotation.y=pi*.45
 for(const j of [-1,1]){
  const deck=group(ship,j*9,3,0);deck.rotation.z=j*.154
  box(deck,0x72453d,0,0,0,17.8,6,15)
  box(deck,0x372e32,0,1.65,.15,18,.85,15)
  box(deck,0xaa6650,0,2.9,0,18,.37,15.6)
  for(let i=0;i<11;i++)box(deck,0x8e4b39,i*1.5-7.6,1,7.8,.44,3.6,.53)
 }
 for(let i=0;i<17;i++)box(ship,stone,0,i*.17,17-i*.53,11,.22,1.28)
}
function birds(g){
 for(let i=-3;i<=3;i++){
  const b=group(g,5*i,9-Math.abs(i)*.6,Math.abs(i)*4)
  orb(b,white,0,0,0,.12,.128,.51)
  for(const j of [-1,1]){
   rod(b,white,[0,0,0],[j*.72,.4,.11],.08)
   rod(b,white,[j*.72,.4,.11],[j*1.23,.24,.22],.045)
  }
  rod(b,orange,[0,0,-.39],[0,.065,-.8],.049)
 }
}
function wetland(g,variant){
 for(let j=0;j<4;j++){
  const t=group(g,j*4,.01,j*7)
  mesh(t,hill,0x91b752,0,-.74,0,5,1.19,8)
  for(let k=0;k<29;k++){
   const x=Math.sin(k*9)*3.94,z=Math.cos(k*13)*6.8,h=1.1+Math.sin(k*76)*.49
   rod(t,variant?reed:0x568232,[x,0,z],[x+.33,h,z],.04)
   orb(t,variant?0xe5ba79:0xfbdbac,x+.355,h+.14,z,.071,.28,.07).rotation.z=-.28
  }
 }
 birds(g)
}
function village(g,wide){
 for(let i=0;i<(wide?5:3);i++){
  const a=group(g,0,0,-10*i);a.rotation.y=1.34+(i%2)*.15
  hall(a,8.85,6.6+(i%3)*.73)
 }
}
function nets(g){
 for(let j=0;j<4;j++){
  const n=group(g,4*j,0,-j*8)
  for(const k of [-1,1]){
   rod(n,wood,[0,-.2,3*k],[.6,3.5,3.55*k],.105)
   orb(n,orange,0,.11,k*3,.16,.16,.16)
  }
  for(let i=0;i<=12;i++){
   const z=-3.5+7*i/12
   rod(n,0x9ae7e5,[.6,3.3,z],[.3,.32,z*.9],.023)
   rod(n,i%4===0?orange:0xffeece,[.3+i*.025,.32+i*.248,-3.28],[.3+i*.025,.32+i*.248,3.28],.024)
  }
 }
}
function scenicBuild(i,g,d){
 const land=group(g,-vergeShift),lakeSide=group(g,vergeShift,-altitude(d))
 if(i===0)memorial(land)
 if(i===1)village(group(land,-15),true)
 if(i===2){
  laoshan(lakeSide,d)
  wharf(group(lakeSide,shoreline(d)+1,0,-23),15)
 }
 if(i===3||i===8){
  wetland(group(lakeSide,shoreline(d),0,-20),i===8)
  const dock=group(lakeSide,shoreline(d)+2,0,-9)
  wharf(dock,10)
  if(i===8){const hide=group(dock,0,.7,0);hide.scale.setScalar(.55);tower(hide,2,true)}
 }
 if(i===4){
  bank(land,-32,0,23,14,32)
  const dock=group(lakeSide,34,0,-18)
  dock.rotation.y=-1.14
  wharf(dock,12);const pavilion=group(dock,0,.7,0);tower(pavilion,1,true)
 }

 if(i===6){
  for(let j=0;j<4;j++){
   bank(land,-58-j*14,-j*31,48,24+(j%3)*11,45)
   for(let l=0;l<6;l++)mesh(land,hill,0x849388,-24-j*3,l*1.3,-j*29-l*1.88,6,4.9+l*1.4,7.01)
  }
 }
 if(i===7){nets(group(lakeSide,shoreline(d)+1));wharf(group(lakeSide,shoreline(d)+2,0,-34),9);birds(group(g,34,2,-29))}
 if(i===9){
  tower(group(land,-19,0,-5),5,true)
  village(group(land,-16,0,-21),false)
  const b=group(lakeSide,shoreline(d)+2,0,-20)
  for(let j=-18;j<=18;j++){
   const y=Math.cos(j*pi/37)*4.1
   box(b,stone,0,y,j,4.1,.68,1.03)
   for(const h of [-1,1]){
    box(b,stone,h*1.95,y+.6,j,.16,1.38,.19)
    box(b,stone,h*1.95,y+1.2,j,.16,.15,1.27).rotation.x=Math.sin(j*pi/37)*.34
   }
  }
 }
}
export function buildCity(){
 for(let i=0;i<10;i++){
  const len=stops[i+1]-stops[i]
  for(const [n,part] of [.078,.44,.79].entries()){
   const d=stops[i]+Math.max(128,len*part)
   if(crossing(d,49)||courseFeature(d,45)||junctions.some(f=>d>f.start-46&&d<f.end+15))continue
   const p=group(world),g=locate(group(p),d)
   if(n===0)plaque(locate(group(p),d-(i===0?9:28)),places[i],clearEdge+2.56,0)
   if(n===1&&[0,2,4,5,6,9].includes(i)){
    wetland(group(g,shoreline(d)+4,-altitude(d),-12),i===9)
   }else if(n===2&&[0,2,4,5,9].includes(i)){
    village(group(g,-15-vergeShift),false)
   }else scenicBuild(i,g,d)
   batch(p);p.visible=false;sights.push({d,p,islet:i===2&&n===0})
  }
 }
}
export function cityFrame(s){
 for(const entry of sights)entry.p.visible=wrap(entry.d-s)<320||wrap(s-entry.d)<194
}

// A second line of scenery gives the fields and wetland banks depth.
const glass=texture((c,w,h)=>{
 const grad=c.createLinearGradient(0,0,w,h)
 grad.addColorStop(0,'#e1eff5');grad.addColorStop(.32,'#8fbeda');grad.addColorStop(.8,'#47799f');grad.addColorStop(1,'#476282')
 c.fillStyle=grad;c.fillRect(0,0,w,h)
 for(let i=0;i<22;i++){
  c.fillStyle='rgba(25,69,104,.47)';c.fillRect(0,i*h/22,w,3)
  for(let j=0;j<8;j++){
   c.fillStyle='rgba(255,255,255,.27)';c.fillRect(j*w/8,0,2,h)
   if((j*7+i*17)%9===0){c.fillStyle='#3761826b';c.fillRect(j*w/8+2,i*h/22+3,w/8-2,h/22-3)}
  }
 }
},192,512)
const trim=0xaccad9
// WorldCover classes control the mix of housing, fields and wooded slopes.
// Combine trim, glass and roof geometry in the same batch as the verge.
function watersideHomes(p,d,index){
 const g=locate(group(p),d).translateX(-26.6)
 g.rotation.y+=1.48+Math.sin(index*61)*.17
 const h=4.1+(index%3)*1.36,w=8+index%4
 box(g,0x978c79,0,-.46,0,w+1.8,1.22,8.65)
 box(g,stone,0,h/2,0,w,h,6.32)
 for(const s of [-1,1]){
  box(g,0x394350,0,h+.73,s*1.81,w+1.08,.28,4.21).rotation.x=s*.414
  for(let j=0;j<3;j++){
   box(g,white,s*w*.49,h-.28*j,0,.32,3.62-j*.26,2.43+2.07*j)
   box(g,slate,s*w*.49,h+1.81-.42*j,0,.46,.19,2.65+j*2.05)
  }
  for(const y of [1.72,h-1.16]){
   box(g,wood,s*w*.29,y,3.18,1.92,1.57,.16)
   box(g,0x405765,s*w*.29,y,3.285,1.66,1.33,.1)
   box(g,stone,s*w*.29,y,3.37,.1,1.38,.09)
  }
  box(g,0xd45630,s*1.21,2.34,3.29,.19,2.17,.24)
 }
 box(g,wood,0,1.44,3.2,1.74,2.91,.22)
 box(g,slate,0,h+1.54,0,w+1.38,.31,.46)
}
function lakesideTower(p,d,n,built){
 const a=locate(group(p),d).translateX(-31-(n%3)*6)
 a.rotation.y+=.21*(n%4)
 const h=11+(14+Math.sin(n*78)*11)*(.7+built/90),w=10.8
 box(a,glass,0,h/2-1,0,w,h+2,11)
 for(const x of [-1,1]){
  for(const z of [-1,1])box(a,trim,x*w*.5,h/2,z*5.5,.66,h+.56,.66)
  for(const y of [.32,.67])box(a,white,x*w*.5,h*y,0,.51,.4,11.23)
 }
 box(a,trim,0,h,0,11,.65,11.3)
 box(a,0x75879e,0,h+.73,0,6.5,1.5,7.7)
 box(a,0xe3dccc,0,1.2,0,14,5.6,13)
}
export function backdrop(p,base,n,area){
 for(let j=0;j<5;j++){
  const d=base+j*17.6
  if(d>=length||courseFeature(d,25)||crossing(d,25)||scenicClear(d)||sights.some(a=>Math.abs(a.d-d)<50))continue
  const [,,forest,crops,built,marsh,local,near,far]=roadside(d)
  const index=n*5+j
  if((built>28||area===0&&d<330||d>15130)&&(area===0||area===5||area===9||area===4)){
   lakesideTower(p,d,index,built)
  }else if(built>12&&index%4!==0){
   watersideHomes(p,d,index)
  }else if(forest>32||near>42){
   const row=locate(group(p),d)
   const height=clamp((local+near+far-27)*.021,1.2,9)
   // Discontinuous rock shelves, then small stands of woodland, with the
   // sampled ridgeline still visible behind the tree canopy.
   for(let k=0;k<4;k++){
    const v=Math.sin(index*73+k*37),x=-25-5*(v+1),z=k*4.3-7
    if(local>34&&v>.14){
     const stone=mesh(row,hill,k%2?0x8e9684:0x798472,x-4,.32,z,5+v*2,height*(1+v*.65),4.8)
     stone.rotation.z=v*.36
    }
    const h=5+v*2.3+height*.7
    if((k+index)%3!==1){
     mesh(row,plane,trees,x,h*.46,z,1.08*h,h*1.18,1).rotation.y=1.26+v*.27
     mesh(row,hill,k%2?0x457856:0x55873e,x-6,h*.34,z,4,h*.48,3.8)
    }
   }
  }else if(crops>35){
   const row=locate(group(p),d)
   row.rotation.order='YXZ';row.rotation.x=incline(d)
   for(let k=0;k<3;k++){
    const x=-21.9-4.7*k
    box(row,[0xc1c958,0xe4ba51,0x98be45,0x76a550][(Math.floor(n/2)+k)%4],x,.013,0,4.5,.19,17.2)
    for(let a=0;a<4;a++)box(row,0x93a03b,x-1.8+a*1.18,.177,0,.16,.14,16.8)
   }
  }
  if(shoreHere(d,24))continue
  // Small reed beds and exposed riprap follow the foot of the slope at water level.
  if(marsh>=4||index%4===1){
   for(let k=0;k<6;k++){
    const atD=d+k*1.96,h=altitude(atD),w=shoreline(atD)+2.66+h*.68
    const g=locate(group(p),atD).translateX(w)
    g.position.y=-.49
    const v=Math.cos(index*11+k*17)
    mesh(g,hill,k%2?0xaca891:0x868774,v*.38,.02,0,.66+v*.2,.42+.17*v,1.04)
    if(marsh>=4)for(let i=0;i<6;i++){
     const y=1.08+.28*Math.cos(i*91+k)
     mesh(g,gem,i%2?0x749342:0x9fa342,.68+v+i*.23,y*.44,.7*Math.cos(i),.073,y*.69,.103).rotation.z=.16*v
    }
   }
  }
 }
}

// The island keeps its WorldCover footprint and its own DSM contours. Bring
// it towards the tour route for visibility from the low cockpit.
function laoshan(parent,d){
 const island=group(parent,83,0,-10)
 island.rotation.y=-yaw(d)
 const h=map.island.length,w=map.island[0].length
 const pos=[],tints=[],indices=[],summit=V(),tint=new T.Color()
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const k=j*w+i,y=map.island[j][i]*.159-.48
  const x=(i-(w-1)/2)*1.59,z=(j-(h-1)/2)*1.59
  pos.push(x,y,z)
  if(y>summit.y)summit.set(x,y,z)
  tint.setHex(y<.9?0xb2ad88:y<2.9?0x89ab55:0x39764f)
  tint.multiplyScalar(.94+.12*Math.sin(k*113))
  tints.push(tint.r,tint.g,tint.b)
  if(j&&i)indices.push(k-w-1,k-1,k,k,k-w,k-w-1)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(tints,3));geo.setIndex(indices)
 geo.computeVertexNormals()
 island.add(new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})))
 const pagoda=group(island,summit.x,summit.y-.68,summit.z)
 cylinder(pagoda,stone,0,.12,0,4.18,.84)
 pagoda.scale.setScalar(.74);tower(pagoda,7,false)
 for(let k=0;k<pos.length;k+=9){
  const x=pos[k],y=pos[k+1],z=pos[k+2]
  if(y<.13||Math.hypot(x-summit.x,z-summit.z)<4.3)continue
  const v=Math.sin(k*43),r=1.33+.54*v
  mesh(island,hill,[0x32744d,0x5b933f,0x306755,0x629444][k%4],x,y+.81,z,r,r*1.42,r)
  if(k%5===0)mesh(island,plane,trees,x,y+2,z,5.34,5.45,1).rotation.y=yaw(d)+.43
 }
}
