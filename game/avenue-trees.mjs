// Lake promenade. One reusable skeleton and a small set of leaf meshes per species.
// The scene's batch() can instance these across each road section without copying textures.
const avenueNursery=[],avenueClock={value:0}
let avenueMonth=6
function treeNoise(seed){
 return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
function treePaper(kind){
 const rng=treeNoise(9114+kind),cn=document.createElement('canvas')
 cn.width=cn.height=256
 const c=cn.getContext('2d')
 c.lineCap='round'
 function path(x,y,u,v,w,ink){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=ink;c.lineWidth=w;c.stroke()
 }
 function leaf(x,y,angle,length,width,light){
  const dx=Math.cos(angle),dy=Math.sin(angle)
  c.beginPath();c.moveTo(x,y)
  c.quadraticCurveTo(x+dx*length*.6-dy*width,y+dy*length*.6+dx*width,x+dx*length,y+dy*length)
  c.quadraticCurveTo(x+dx*length*.33+dy*width,y+dy*length*.33-dx*width,x,y)
  const k=Math.floor(light)
  c.fillStyle='rgba('+k+','+k+','+k+','+(.46+.54*rng())+')';c.fill()
 }
 if(kind===0){
  // Compound leaves on branching sprays, with holes of sky between the leaflets.
  for(let j=0;j<26;j++){
   const a=TAU*(j+rng())/26,l=48+65*rng()
   let x=128,y=138
   for(let k=0;k<7;k++){
    const h=a+.28*(rng()-.5),u=x+Math.cos(h)*l/7,v=y+Math.sin(h)*l/7
    path(x,y,u,v,1.8,'#969696')
    for(const side of [-1,1])leaf(u,v,h+side*(.68+rng()*.83),14+14*rng(),5+7*rng(),158+97*rng())
    x=u;y=v
   }
  }
 }else if(kind===1){
  // Long willow leaves grow alternately along six pendant shoots.
  for(let j=0;j<8;j++){
   const span=116+124*rng(),base=24+29*j,phase=rng()*TAU
   let x=128,y=2
   for(let k=1;k<=32;k++){
    const f=k/32,u=128+(base-128)*Math.min(1,Math.sqrt(f*3))+9*Math.sin(phase+f*5),v=span*f
    path(x,y,u,v,1.6,'#a2a2a2')
    leaf(u,v,pi/2+(k%2?1:-1)*(.43+.72*rng()),10+12*rng(),3.8+3.4*rng(),161+94*rng())
    x=u;y=v
   }
  }
 }else if(kind===2){
  // Feathered, opposite sprays attached to a tapering rachis.
  for(let j=0;j<17;j++){
   const t=j/17,reach=(1-t*.81)*(80+44*rng())
   for(const side of [-1,1]){
    let x=128,y=248-t*210
    for(let k=1;k<=16;k++){
     const u=x+reach*side/16,v=y-2.4-2*rng()
     path(x,y,u,v,2.3,'#bbb')
     for(const s of [-1,1])leaf(u,v,side>0?-.54+s*.99:pi+.54+s*.99,6+rng()*11,3+rng()*4,163+rng()*92)
     x=u;y=v
    }
   }
  }
 }else{
  // Upright yellow panicles give way to papery three-lobed lanterns in autumn.
  const bloom=kind===3
  for(let j=0;j<12;j++){
   const a=(rng()-.5)*2,span=103+124*rng(),u=128+Math.sin(a)*span*.56,v=237-Math.cos(a)*span
   path(128,246,u,v,2.2,'#897655')
   for(let k=0;k<(bloom?20:6);k++){
    const f=rng()*.56,x=u+(128-u)*f+rng()*31-15,y=v+(244-v)*f+rng()*11-5
    const r=bloom?4+rng()*5:8+rng()*6
    if(bloom){
     c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=rng()<.5?'#fffdeb':'#ffda65';c.fill()
    }else{
     for(const side of [-1,1,0])leaf(x+side*r*.26,y,pi/2+side*.31,r*2.05,r*.98,side?197:255)
    }
   }
  }
 }
 const map=new T.CanvasTexture(cn)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=2
 const mat=new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:.21})
 mat.onBeforeCompile=shader=>{
  shader.uniforms.avTime=avenueClock
  shader.vertexShader='uniform float avTime;\nattribute float flex;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float phase=position.x*.7+position.z*.52+position.y*.28;
   #ifdef USE_INSTANCING
    phase+=instanceMatrix[3].x*.09+instanceMatrix[3].z*.071;
   #endif
   transformed.x+=flex*(sin(avTime*1.68+phase)+.28*sin(avTime*3.3+2.4*phase));
   transformed.z+=flex*.57*cos(avTime*1.31+phase);
  `)
 }
 return mat
}
// Longitudinal fissures, broken highlights and patches of pale lichen.
// All three woods use one small tile; their pigments come from the bark material.
let avenueBark
function barkGrain(){
 if(avenueBark)return avenueBark
 const c=document.createElement('canvas'),r=treeNoise(69113)
 c.width=192;c.height=384
 const ctx=c.getContext('2d')
 ctx.fillStyle='#dedbd7';ctx.fillRect(0,0,c.width,c.height)
 ctx.lineCap='round'
 for(let i=0;i<570;i++){
  const x=r()*192,y=r()*384,w=.25+r()*2.4,h=3+r()*63
  ctx.lineWidth=w
  ctx.strokeStyle=r()<.46?'#fff7dd99':'#3017025c'
  for(const offset of [-384,0]){
   ctx.beginPath();ctx.moveTo(x,y+offset)
   ctx.bezierCurveTo(x+4,y+h*.35+offset,x-2,y+h*.64+offset,x+1,y+h+offset)
   ctx.stroke()
  }
 }
 for(let i=0;i<550;i++){
  ctx.fillStyle=i%2?'#fff9cb55':'#53422255'
  ctx.beginPath();ctx.ellipse(r()*192,r()*384,.35+r()*2.5,.28+r()*1.7,.6,0,TAU);ctx.fill()
 }
 avenueBark=new T.CanvasTexture(c)
 avenueBark.colorSpace=T.SRGBColorSpace
 avenueBark.wrapT=T.RepeatWrapping
 return avenueBark
}
function treeLayer(){
 const points=[],indices=[],colors=[],uv=[],wind=[]
 function vertex(p,tone,u=0,v=0,flex=0){
  points.push(p.x,p.y,p.z);colors.push(tone*.966,tone,tone*.93);uv.push(u,v);wind.push(flex)
 }
 function quad(i,j,k,l){indices.push(i,j,k,k,l,i)}
 // Branch profiles are joined rings perpendicular to the local growth direction.
 function branch(chain,base,tip,sides=4){
  if(chain.length===3&&base>.038){
   chain=new T.CatmullRomCurve3(chain).getPoints(base>.08?6:4)
  }
  const axis=chain.at(-1).clone().sub(chain[0]).normalize()
  const lateral=V(0,0,1).cross(axis)
  if(lateral.lengthSq()<.02)lateral.set(1,0,0)
  lateral.normalize()
  for(let k=0;k<chain.length;k++){
   const p=chain[k],t=k/(chain.length-1),r=base*(1-t)+tip*t
   const tangent=chain[Math.min(chain.length-1,k+1)].clone().sub(chain[Math.max(k-1,0)]).normalize()
   const across=tangent.cross(lateral).normalize(),at=points.length/3
   for(let j=0;j<sides;j++){
    const a=TAU*j/sides
    const pt=p.clone().addScaledVector(lateral,r*Math.cos(a)).addScaledVector(across,r*Math.sin(a))
    vertex(pt,.76+.126*Math.cos(3*a)+.15*t,j/sides,t*Math.max(1,chain.length*.39))
    if(k){const i=at+j,n=at+(j+1)%sides;quad(i-sides,n-sides,n,i)}
   }
  }
 }
 function spray(a,b,width,angle,light,drift,down=false){
  const side=V(Math.cos(angle),0,Math.sin(angle)).multiplyScalar(width*.5)
  const i=points.length/3
  vertex(a.clone().sub(side),light*.72,0,down?1:0)
  vertex(a.clone().add(side),light*.82,1,down?1:0)
  vertex(b.clone().add(side),light*1.16,1,down?0:1,drift)
  vertex(b.clone().sub(side),light,0,down?0:1,drift)
  quad(i,i+1,i+2,i+3)
 }
 function bake(material){
  const geo=new T.BufferGeometry()
  for(const [name,values,size] of [['position',points,3],['color',colors,3],['uv',uv,2],['flex',wind,1]])
   geo.setAttribute(name,new T.Float32BufferAttribute(values,size))
  geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingSphere()
  return {geo,material}
 }
 return {branch,spray,bake}
}
function growAvenue(kind){
 const rng=treeNoise(77833+kind),willow=kind===1,redwood=kind===2
 const wood=treeLayer(),green=treeLayer(),buds=treeLayer()
 const h=redwood?10.8:willow?7.84:8.4
 const centre=t=>V((redwood?.061:.31)*Math.sin(5*t),h*t,(redwood?.037:.29)*Math.sin(3*t))
 function reach(from,a,d,y){
  return from.clone().add(V(Math.cos(a)*d,y,Math.sin(a)*d))
 }
 const top=redwood?1:.88
 const trunk=Array.from({length:10},(_,i)=>centre(top*i/9))
 wood.branch(trunk,redwood?.267:.315,.026,11)
 for(let j=0;j<10;j++){
  const a=TAU*j/10,l=.42+.27*rng()
  wood.branch([centre(.095),reach(centre(.03),a,l*.52,-.148),reach(centre(0),a,l,-.069)],.139,.05,5)
 }
 if(redwood){
  for(let j=0;j<79;j++){
   const t=.17+.81*j/79,a=j*2.4+rng()*.25
   const start=centre(t),span=(2.48-.075*rng())*Math.pow(1-t,.54)*(.74+.32*rng())
   const elbow=reach(start,a,span*.62,.1+.13*rng())
   const end=reach(start,a,span,.38+.55*rng())
   wood.branch([start,elbow,end],.05*(1-t)+.016,.008)
   for(const s of [-1,1]){
    const twig=reach(elbow,a+.54*s,span*.36,.41+.23*rng())
    wood.branch([elbow,twig],.021,.005,3)
    green.spray(start,twig,span*.61+.24,a+pi/2+s*.51,.87+t*.48,.075)
   }
   green.spray(start,end,.59*span+.27,a+pi/2,.92+t*.4,.066)
   green.spray(start,end,.53*span+.11,a+.16,1.14+t*.48,.058)
  }
 }else{
  for(let j=0;j<11;j++){
   const t=.286+j*.053,a=2.4*j+rng()*.49
   const start=centre(t),reachOut=(willow?3.65:3.25)*Math.sqrt(1.21-t)*(.77+.34*rng())
   const joint=reach(start,a-.11,reachOut*.39,1.12)
   const fork=reach(joint,a+.15,reachOut*.28,.91+rng()*.6)
   wood.branch([start,joint,fork],.155-t*.07,.065,7)
   for(let k=0;k<4;k++){
    const az=a+(k-1.5)*.7+rng()*.26
    const elbow=reach(fork,az,.62+.56*rng(),.33+rng()*.61)
    const end=reach(elbow,az+.28,.25+.59*rng(),willow?-.29:.05+.49*rng())
    wood.branch([fork,elbow,end],.063,.015,4)
    const light=.58+.083*end.y+.33*rng()
    for(let s=-1;s<=1;s++){
     const tip=reach(end,az+s*1.04,.47+rng()*.47,.29+.43*rng())
     if(willow){
      const ridge=end.clone().lerp(tip,.61)
      ridge.y+=.21
      wood.branch([end,ridge,tip],.029,.008,3)
     }else wood.branch([end,tip],.029,.008,3)
     if(willow){
      const drop=Math.min(tip.y-1.35,1.25+3.67*rng())
      const p=reach(tip,az,.24,-drop*.43),q=reach(p,az+.6,-.11,-drop*.57)
      wood.branch([tip,p,q],.013,.004,3)
      green.spray(tip,q,.78+.85*rng(),az+pi/2+.41*s,light,.165,true)
      green.spray(tip,p,1.1+rng()*.85,az+s*.4,light*1.08,.12,true)
     }else{
      const base=reach(end,az,-.12,-.74)
      green.spray(base,reach(tip,az,.138,.83),1.95+.66*rng(),az+pi/2+s*.58,light,.072)
      if(s===0||rng()<.23){
       const from=reach(tip,az,.14,-.15)
       const to=reach(from,az,.12,.68+.52*rng())
       buds.spray(from,to,.74+.38*rng(),az+pi/2,light,.075)
       buds.spray(from,to,.86,az+.13,light,.075)
      }
     }
    }
   }
  }
 }
 const trunkMat=new T.MeshStandardMaterial({vertexColors:true,map:barkGrain(),color:redwood?0x9a6040:0x85644d,roughness:.94})
 const layers=[wood.bake(trunkMat),green.bake(treePaper(kind))]
 if(!kind){
  const flowers=buds.bake(treePaper(3))
  const lanterns=treePaper(4)
  lanterns.polygonOffset=true;lanterns.polygonOffsetUnits=-1
  layers.push(flowers,{geo:flowers.geo,material:lanterns})
 }
 // Cache the horizontal span once per species. Include the two wind terms
 // in the leaf shader, even if the tree is bare in the current season.
 let radius=0
 for(const {geo} of layers){
  const {position,flex}=geo.attributes
  for(let i=0;i<position.count;i++){
   radius=Math.max(radius,Math.hypot(position.getX(i),position.getZ(i))+1.41*flex.getX(i))
  }
 }
 layers.radius=radius
 return layers
}
const avenueTints=[
 [0xa08765,0x96af50,0xb4d75b,0xa6d44d,0x82c139,0x66ad3c,0x559c3b,0x579834,0x79aa38,0xbdba37,0xf1a039,0xc5823e,0xa08765],
 [0xa89061,0x9eaf45,0xc0d959,0xa9d84d,0x89ce48,0x76bd42,0x66aa3e,0x629e3f,0x78ae40,0x92ac43,0xceae45,0xc8883d,0xa89061],
 [0x86432a,0xa27642,0xacca64,0x98c756,0x6aaf52,0x529a4f,0x428450,0x33784a,0x478448,0x899341,0xd4672c,0xba411d,0x86432a]
].map(row=>row.map(c=>new T.Color(c)))
function treeSeason(layers,kind,m){
 const ramp=(a,b)=>T.MathUtils.smoothstep(m,a,b)
 const visible=(mat,amount)=>{
  mat.visible=amount>.003
  mat.alphaTest=.988-.833*amount
 }
 const leaves=layers[1].material,i=Math.floor(m)-1
 leaves.color.copy(avenueTints[kind][i]).lerp(avenueTints[kind][i+1],m-i-1)
 const early=kind===1?.46:0
 visible(leaves,ramp(2.95-early,4.93-early)*(1-ramp(kind===2?12:11.15,12.96)))
 if(!kind){
  const flowers=layers[2].material,fruit=layers[3].material
  flowers.color.setHex(0xffe746)
  fruit.color.setHex(0xff8362)
  visible(flowers,ramp(6.78,7.72)*(1-ramp(8.3,9.2)))
  visible(fruit,ramp(8.65,9.65)*(1-ramp(11.6,12.76)))
 }
}
export function avenueTree(parent,kind,x,scale,angle){
 if(!avenueNursery[kind]){
  avenueNursery[kind]=growAvenue(kind)
  treeSeason(avenueNursery[kind],kind,avenueMonth)
 }
 const span=avenueNursery[kind].radius*scale
 const root=group(parent,Math.sign(x)*Math.max(Math.abs(x),clearEdge+span),0,0)
 root.scale.setScalar(scale);root.rotation.y=angle
 for(const {geo,material} of avenueNursery[kind])root.add(new T.Mesh(geo,material))
 return root
}
export function leafCalendar(month,time){
 avenueClock.value=reduce?0:time
 const m=clamp(month,1,12.9999)
 if(m===avenueMonth)return
 avenueMonth=m
 avenueNursery.forEach((layers,i)=>treeSeason(layers,i,m))
}
