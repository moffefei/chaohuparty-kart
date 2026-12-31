// Small hand-shaped details share geometry. Each terrace owns one painted
// texture in world units, including the contact shading for its scenery.
function paintedMap(w,h,draw){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 draw(c.getContext('2d'),w,h)
 const texture=new T.CanvasTexture(c)
 texture.colorSpace=T.SRGBColorSpace
 return texture
}
function contactMap(){
 return paintedMap(96,96,c=>{
  const fade=c.createRadialGradient(48,48,0,48,48,48)
  for(const [radius,alpha] of [[0,1],[.28,.83],[.62,.34],[1,0]])fade.addColorStop(radius,'rgba(255,255,255,'+alpha+')')
  c.fillStyle=fade;c.fillRect(0,0,96,96)
 })
}
// A folded leaf with a central vein and a downturned tip.
function foldedLeaf(){
 return shape('alpine-leaf',()=>{
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute([
   0,0,0,-.5,.38,.3,0,.56,.28,.5,.38,.3,-.31,.63,.67,0,.79,.65,.31,.63,.67,0,.8,1
  ],3))
  const a=[0,1,2,0,2,3,1,4,2,2,4,5,2,5,6,2,6,3,4,7,5,5,7,6]
  g.setIndex(a)
  g.computeVertexNormals()
  return g
 })
}
function hillside(parent,floor,id,state){
 const {sin,cos,PI}=Math
 let seed=91574+id*739
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const blade=foldedLeaf()
 const rock=shape('granite',()=>new T.DodecahedronGeometry(1))
 const tuft=(x,y,z,size,palette,n=7)=>{
  const seed=random()*6
  for(let j=0;j<n;j++){
   const a=seed+j*2.4
   const m=mesh(floor,blade,palette[j%palette.length],x,y,z)
   m.rotation.set(j*.066-.24,a,j%2?.24:-.2,'YXZ')
   m.scale.set(size*.42,size*(.48+.62*random()),size*(.45+.67*random()))
  }
 }
 const jade=[0x1b8a62,0x5ab93f,0xc3dd46,0x98d639,0x2bb76e]
 function blossom(x,y,z,r,color){
  const bloom=group(floor,x,y,z)
  bloom.rotation.set(.62*random(),random()*6,.52*(random()-.5))
  const bud=shape('wild-petal',()=>new T.SphereGeometry(1,5,3))
  for(let j=0;j<5;j++){
   const a=j*2*PI/5
   const petal=mesh(bloom,bud,color,r*.56*sin(a),0,r*.56*cos(a))
   petal.scale.set(r*.42,r*.25,r*.59)
   petal.rotation.set(-.27,a,0,'YXZ')
  }
  mesh(bloom,bud,0xffb61b,0,.038,0).scale.set(r*.41,r*.33,r*.41)
 }
 function meadow(x,y,z,size){
  tuft(x,y,z,size,jade,10)
  const color=[0xfff9ec,0xffd038,0xff694d,0xff8ca9][Math.floor(random()*4)]
  for(let i=0;i<3;i++){
   const h=size*(.33+.46*random())
   const xx=x+size*(i-1)*.36,zz=z+size*(random()-.5)*.57
   bar(floor,0x308740,[xx,y,zz],[xx,y+h,zz],.019)
   blossom(xx,y+h,zz,.12+h*.165,i===2?0xfff9e9:color)
  }
 }
 function pineRock(x,y,z,rx,ry,rz,tone){
  const r=mesh(floor,rock,tone,x,y,z)
  r.scale.set(rx,ry,rz)
  r.rotation.set(.1*random(),random()*.65,.16*(random()-.5))
 }
 function tree(x,h,z,side,pink){
  const wood=0x864a34,bark=0x632f25
  const trunk=group(floor,x,h,z)
  trunk.rotation.y=side*.5
  trunk.scale.setScalar(side<0?1.05:.91)
  const limb=(a,b,r1,r2)=>{
   const start=new T.Vector3(...a),end=new T.Vector3(...b)
   const delta=end.clone().sub(start)
   const m=cyl(trunk,r2>.13?bark:wood,0,0,0,r2,r1,delta.length(),8)
   m.position.lerpVectors(start,end,.5)
   m.quaternion.setFromUnitVectors(upVector,delta.normalize())
  }
  const clump=shape('canopy',()=>{
   const g=new T.IcosahedronGeometry(1,1),pos=g.attributes.position
   for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
    const f=1+.09*sin(11*x+2*z)*cos(4*y+z)
    pos.setXYZ(i,x*f,y*f,z*f)
    g.attributes.normal.setXYZ(i,x,y,z)
   }
   return g
  })
  for(let j=0;j<5;j++)limb([.56*sin(1.25*j),-.04,.54*cos(1.25*j)],[0,.56,0],.074,.19)
  limb([0,-.05,0],[.14,1.04,.04],.31,.234)
  limb([.14,1,.04],[-.04,1.93,0],.256,.16)
  const tones=pink?[0xb93855,0xf1687b,0xff9891,0xffc3a6,0xffecce]:[0x056551,0x138a48,0x4cae32,0x87c834,0xdbe641]
  for(let k=0;k<5;k++){
   const a=k*2.4+.6,r=k===4?.12:.98,y=2.05+.273*k
   const tx=r*cos(a),tz=r*sin(a)
   limb([.12,1.14+k*.17,0],[tx*.69,y-.29,tz*.68],.152,.094)
   limb([tx*.69,y-.31,tz*.68],[tx,y+.16,tz],.103,.042)
   const puff=(tone,x,h,z,size)=>mesh(trunk,clump,tone,x,h,z).scale.set(size*1.14,size*.81,size)
   puff(tones[0],tx,y,tz,.73)
   for(let j=0;j<10;j++){
    const rad=j*2.4,reach=.64*(1-j*.069)
    const X=tx+reach*sin(rad),Y=y+.063*j,Z=tz+reach*cos(rad)
    puff(tones[1+Math.floor(j/4)],X,Y,Z,.37+random()*.22)
    for(let l=0;l<4;l++){
     const theta=rad+.91*l
     const sprig=mesh(trunk,blade,tones[j>=6?4:2+l%2],X+.26*sin(theta),Y+.2,Z+.26*cos(theta))
     sprig.rotation.set(.52,theta,0,'YXZ')
     sprig.scale.set(.173,.28,.27)
    }
   }
  }
  tuft(x,h,z,.72,jade)
  meadow(x-side*.38,h,z+.56,.66)
 }
 function terrace([x,z,h,w,d],i){
  const city=id===6||id===8,road=id===1,wild=!city&&!road
  const res=Math.min(58,640/w,768/d)
  const colors=city?['#b1d2e3','#f5faf6','#a3c7cd']:road?['#e38558','#ffc184','#f09069']:
    id===7?['#46a775','#9ad761','#4dc685']:['#58ad4d','#b6de57','#77cc46']
  const map=paintedMap(Math.ceil(w*res),Math.ceil(d*res),(c,W,H)=>{
   c.scale(W/w,H/d);c.translate(w/2,d/2)
   const wash=c.createLinearGradient(-w*.45,-d*.29,w*.47,d*.46)
   colors.forEach((color,j)=>wash.addColorStop(j*.5,color))
   c.fillStyle=wash;c.fillRect(-w/2,-d/2,w,d)
   function blob(x,z,rx,rz,color,rotation=0){
    c.beginPath();c.ellipse(x,z,rx,rz,rotation,0,2*PI);c.fillStyle=color;c.fill()
   }
   function contact(X,Z,r,alpha=.4){
    const fade=c.createRadialGradient(X,Z,r*.22,X,Z,r)
    fade.addColorStop(0,'rgba(22,68,45,'+alpha+')')
    fade.addColorStop(1,'rgba(16,87,57,0)')
    c.fillStyle=fade;c.fillRect(X-r,Z-r,2*r,2*r)
   }
   // Pigment mottling, patches of grasses and tiny windblown petals.
   for(let j=0;j<w*d*(wild?25:8);j++){
    const u=(random()-.5)*w,v=(random()-.5)*d
    const size=.01+random()**5*(wild?.18:.06)
    blob(u,v,size*1.8,size*.69,j%2?'#fff3a51f':'#00533b0e',random()*.44)
    if(!wild||j%5)continue
    for(let k=-1;k<=1;k++)blob(u+.046*k,v+.014*k*k,.014,.047,j%3?'#fff57880':'#19944757',.74*k)
   }
   if(!wild)return
   // Darken the grass along the foot of every higher terrace.
   for(const [tx,tz,th,tw,td] of state.level.platforms){
    if(th<=h)continue
    c.fillStyle='#246132';c.shadowColor='#184c37aa';c.shadowBlur=res*.66
    c.fillRect(tx-x-tw/2,tz-z-td/2,tw,td)
    c.shadowBlur=0
   }
   for(const g of [...state.gems,...state.springs,state.gate])if(Math.abs(g.y-h)<.2)contact(g.x-x,g.z-z,2.3,.46)
   if(id===0&&i===0){
    for(const side of [-1,1])for(let j=0;j<9;j++){
     const X=side*(1.51+random()*.41+j*.295),Z=.65+cos(j*1.38)*1.03+random()*.6
     contact(X,Z,.73,.6)
     if(j%3)meadow(X,h,z+Z,.38+random()*.33)
     else tuft(X,h,z+Z,.55,jade)
    }
   }
   for(let k=0;k<d-1;k+=.88){
    const u=.66*sin(k*.8+i),v=d/2-.59-k
    for(const side of [-1,1]){
     const rx=side<0?.61:.38,rz=.31+random()*.115
     const X=u+side*rx,Z=v+.09*random()
     if(floorAt(state.level,x+X,z+Z)!==h)continue
     const tone=[0xeac797,0xf5d7a8,0xe0bb92,0xf8daa8][Math.floor(random()*4)]
     contact(X,Z,rx*1.41,.48)
     const tile=mesh(floor,rock,tone,x+X,h-.07,z+Z)
     tile.rotation.y=.48*(random()-.5)
     tile.scale.set(rx*1.13,.155,rz*1.23)
    }
   }
   for(const side of [-1,1]){
    for(let j=0;j<d-1;j+=.65){
     const X=side*(w/2-.38-random()*.24),Z=-d/2+.65+j
     if(floorAt(state.level,x+X,z+Z)!==h)continue
     const r=random()*.24+.26
     contact(X,Z,r*1.42)
     if(random()<.29)meadow(x+X,h,z+Z,r+.14)
     else tuft(x+X,h,z+Z,r,jade)
     if(j<1||j>d-2)pineRock(x+X-side*.23,h+.08,z+Z,r*.57,r*.57,r*.7,0x959b81)
    }
    if(!i){
     const tx=side*(w/2-.86),tz=id===7?-1:0
     tree(x+tx,h,z+tz,side,side===1&&id!==7)
     contact(tx,tz,2.26,.72)
    }
   }
  })
  map.anisotropy=2
  const tile=slab(parent,new T.MeshStandardMaterial({map,roughness:.91}),x,h,z,w,.23,d)
  tile.receiveShadow=true
  const {uv,position}=tile.geometry.attributes
  for(let k=0;k<uv.count;k++)uv.setXY(k,position.getX(k)/w+.5,position.getY(k)/d+.5)
  if(!wild)return
  // Strata break the straight edge. Deep overhangs stay inside the physics lip.
  const zFront=z+d*.5-.12
  for(let j=.61;j<w-.31;j+=.8+random()*.51){
   const X=x-w/2+j
   if(floorAt(state.level,X,zFront+.51)>=h)continue
   const depth=.52+random()*.8
   pineRock(X,h-.27-depth*.64,zFront-.075,.62+random()*.35,depth*.77,.3,[0xbd7d50,0xaa6f48,0xd89b60,0xc98b62][j*9&3])
   if(random()<.54){
    const n=3+Math.floor(5*random())
    for(let k=0;k<n;k++){
     const side=k%2?1:-1
     const m=mesh(floor,blade,jade[(k+3)%5],X+side*k*.015,h-.12*k,zFront+.2)
     m.rotation.set(1.98,side*.5,side*.22,'YXZ')
     m.scale.set(.24,.16,.25)
    }
   }
  }
 }
 return terrace
}
