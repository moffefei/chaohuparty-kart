// Yinping mountain pass. Sections use physical metres in the cross-section
// and the same centreline / grade as the asphalt, karts and chase camera.
export function makeRidgeTunnel({start,end}){
 const root=new T.Group(),cover=group(root),span=end-start,half=11.9
 const sides=[-1,1],count=Math.ceil(span/3),step=span/count
 const light=0xffedb3,trim=0xf2b740,dark=0x172736
 let seed=824
 function rnd(){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  return seed/4294967296
 }
 // Cache the local basis: each of the 145 stations has dozens of vertices.
 const stations=new Map()
 function pos(s,x,y){
  if(!stations.has(s)){
   const p=at(s),v=at(s,1).sub(p).multiplyScalar(1/roadOffset(1))
   stations.set(s,[p,v])
  }
  const [p,v]=stations.get(s)
  return [p.x+x*v.x,p.y+y,p.z+x*v.z]
 }
 const basic=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 function sheet(parent,material=basic){
  const vertices=[],colors=[],uv=[],idx=[],tint=new T.Color()
  function vertex(p,hex,k,u,v){
   vertices.push(...p)
   tint.setHex(hex).multiplyScalar(k)
   colors.push(tint.r,tint.g,tint.b)
   if(material.map)uv.push(u,v)
  }
  function face(a,b,c,d,hex,k=1,l=k,m=k,n=l,u=0,v=0,w=1,h=1){
   const i=vertices.length/3
   vertex(a,hex,k,u,v);vertex(b,hex,l,w,v)
   vertex(c,hex,m,u,h);vertex(d,hex,n,w,h)
   idx.push(i,i+1,i+2,i+1,i+3,i+2)
  }
  function finish(){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   if(material.map)geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   geo.setIndex(idx)
   parent.add(new T.Mesh(geo,material))
  }
  return {face,finish}
 }
 // Repeated details share one instanced draw per shape, including paint.
 function instances(parent,geo,lit=false){
  const parts=[],mat=lit?new T.MeshStandardMaterial({roughness:.9,flatShading:true}):new T.MeshBasicMaterial()
  function add(s,x,y,z,w,h,d,color,roll=0,turn=0){
   const a=new T.Object3D()
   a.position.fromArray(pos(s,x,y))
   a.rotation.set(incline(s),yaw(s),0,'YXZ')
   if(z)a.translateZ(z)
   if(turn)a.rotateY(turn)
   if(roll)a.rotateZ(roll)
   a.scale.set(w,h,d);a.updateMatrix()
   parts.push([a.matrix,color])
  }
  function finish(){
   const mesh=new T.InstancedMesh(geo,mat,parts.length),tint=new T.Color()
   parts.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,tint.setHex(c))})
   parent.add(mesh)
  }
  return {add,finish}
 }
 const sill=sheet(root),roof=sheet(cover)
 const block=instances(cover,cube),stripe=instances(root,cube)
 const rock=instances(cover,new T.IcosahedronGeometry(1,0),true)
 const trees=instances(cover,new T.ConeGeometry(1,1,7),true)
 // A glazed ceramic mountain frieze and a tiled service gallery.
 const tiles=texture((c,w,h)=>{
  const grad=c.createLinearGradient(0,0,0,h)
  grad.addColorStop(0,'#1c304a');grad.addColorStop(.15,'#718198')
  grad.addColorStop(.42,'#bac5cb');grad.addColorStop(.82,'#687588')
  grad.addColorStop(1,'#294050')
  c.fillStyle=grad;c.fillRect(0,0,w,h)
  for(let j=0;j<3;j++){
   c.fillStyle=['#77919b','#496e80','#24465b'][j]
   c.beginPath();c.moveTo(0,h)
   for(let i=0;i<=32;i++){
    const a=TAU*i/32
    c.lineTo(w*i/32,h*(.48+.145*j+.095*Math.sin(a*(j+2)+j)+.042*Math.sin(7*a+j)+.026*Math.sin(15*a+j)))
   }
   c.lineTo(w,h);c.fill()
  }
  c.fillStyle='#14233d45'
  for(let i=0;i<w;i+=96)c.fillRect(i,0,2,h)
  for(let i=0;i<h;i+=32)c.fillRect(0,i,w,1)
  c.fillStyle='#d0e0e8';c.fillRect(0,h-37,w,4)
  c.fillStyle='#eea237';c.fillRect(0,h-29,w,16)
 },1536,256)
 tiles.map.wrapS=T.RepeatWrapping;tiles.vertexColors=true;tiles.side=T.DoubleSide
 const walls=sheet(root,tiles)
 const arch=(s,t,r=0)=>pos(s,(half+r)*Math.cos(t),4.7+(7.85+r)*Math.sin(t))
 const edgeGlow=s=>Math.max(0,1-Math.min(s-start,end-s)/27)
 const spill=s=>.73+.24*Math.cos((s-start)*TAU/(step*4))+.72*edgeGlow(s)
 for(let j=0;j<count;j++){
  const a=start+j*step,b=a+step,L=spill(a),R=spill(b)
  for(const sign of sides){
   const pt=(s,x,y)=>pos(s,x*sign,y)
   const run=(x,y,u,v,c,k=1,m=k)=>sill.face(pt(a,x,y),pt(b,x,y),pt(a,u,v),pt(b,u,v),c,k*L,k*R,m*L,m*R)
   run(10.55,-.08,10.55,.39,0x48515b,.38,1)
   run(10.55,.39,11.36,.39,0x8996a0,1,.54)
   run(11.36,.39,11.53,1.11,0xa8b2bf,.52,.98)
   run(11.53,1.11,11.92,1.11,0xe7ddc9)
   run(11.89,1.11,11.89,1.85,0x233653)
   walls.face(pt(a,half,1.8),pt(b,half,1.8),pt(a,half,4.7),pt(b,half,4.7),white,L,R,L,R,j/6,0,(j+1)/6,1)
   if(j%2===0)stripe.add(a+step*.5,10.53*sign,.25,0,.07,.105,1.5,light)
   if(j%4===0){
    const d=a+step*1.5
    block.add(d,sign*9.47,8.8,0,1.14,.35,8.75,dark,-sign*.72)
    block.add(d,sign*9.35,8.65,0,.69,.14,8.47,0xffe3a3,-sign*.72)
    block.add(d,sign*9.29,8.59,0,.39,.14,8.34,0xfff6d4,-sign*.72)
   }
  }
  for(let i=0;i<28;i++){
   const angle=i=>pi*i/28
   const shine=i=>.42+.34*Math.abs(Math.cos(angle(i)))+1.35*Math.exp(-.83*(Math.min(i,28-i)-6)**2)
   const u=angle(i),v=angle(i+1),K=shine(i),M=shine(i+1)
   const tone=Math.min(i,27-i)===5?0x947656:i<9||i>=19?0x545970:0x434959
   roof.face(arch(a,u),arch(b,u),arch(a,v),arch(b,v),tone,L*K,R*K,L*M,R*M)
  }
 }
 // Individual ribs are extruded longitudinally; the underside, reveal and
 // front/rear fascia use separate tints for depth even with shadows off.
 function rib(s,z,inner,outer,color,panels=false){
  for(let i=0;i<32;i++){
   const a=pi*i/32,b=pi*(i+1)/32
   const p=(d,t,r)=>arch(s+d,t,r)
   const stone=panels&&i%2?0xc2b9a7:color
   for(const side of sides)roof.face(p(z*side,a,inner),p(z*side,b,inner),p(z*side,a,outer),p(z*side,b,outer),stone,.72,.72,1,1)
   roof.face(p(-z,a,inner),p(-z,b,inner),p(z,a,inner),p(z,b,inner),color,.55)
   if(panels)roof.face(p(-z,a,outer),p(-z,b,outer),p(z,a,outer),p(z,b,outer),color)
  }
 }
 for(let i=1;i<12;i++){
  const d=start+span*i/12
  rib(d,.27,-.58,.08,0x657286)
  if(i%3===0)rib(d-.3,.06,-.56,-.3,0xffda82)
  for(const side of sides){
   const x=side*11.63
   stripe.add(d,x,3.14,0,.58,3.18,.53,0x526077)
   if(i%3===0)stripe.add(d,x-.07*side,3.15,.31,.26,3.2,.08,0xffda82)
   // Reflective stacked chevrons on both sides, pointing toward the exit.
   for(const z of [4.3,5.6,6.9]){
    const sign=side*11.68
    stripe.add(d,sign,3.02,z,.14,1.83,1.24,0x152937)
    for(const k of sides)stripe.add(d,sign-side*.17,3.02+k*.314,z-.015,.28,.96,.15,trim,k*.78,pi/2)
   }
   if(i%3===1){
    stripe.add(d,side*11.7,2.47,-3,.41,2.75,1.71,0x102533)
    stripe.add(d,side*11.44,2.47,-3,.21,2.47,1.51,0xb8392a)
    stripe.add(d,side*11.26,3.34,-3,.15,.27,1.08,0xffdfbd)
    stripe.add(d,side*11.28,2.28,-3,.13,.85,.7,0x4c232b)
   }
  }
 }
 const title=texture((c,w,h)=>{
  c.fillStyle='#073873';c.fillRect(0,0,w,h)
  c.strokeStyle='#f6cf70';c.lineWidth=8;c.strokeRect(10,10,w-20,h-20)
  c.textBaseline='middle';c.textAlign='center'
  c.fillStyle='white';c.font='900 152px STSong,"Songti SC",serif'
  c.fillText('银屏山隧道',w/2,104,w-85)
  c.fillStyle='#ffe4a1';c.font='bold 42px Arial,sans-serif'
  c.fillText('Y I N P I N G S H A N    /    '+rideDistance.label(start,end),w/2,205)
 },1024,256)
 const lanes=texture((c,w,h)=>{
  c.fillStyle='#0e2635';c.fillRect(0,0,w,h)
  c.strokeStyle='#50ffb3';c.lineWidth=15;c.lineCap='round'
  c.beginPath();c.moveTo(64,21);c.lineTo(64,105)
  c.moveTo(26,64);c.lineTo(64,105);c.lineTo(102,64);c.stroke()
 },128,128)
 function arrows(d){
  for(const sign of sides)block.add(d,sign*4.18,11.28,0,.21,2,.24,dark)
  block.add(d,0,10.39,0,15.5,.31,.41,dark)
  const g=locate(group(cover),d)
  for(const x of [-5.32,0,5.32]){
   block.add(d,x,9.47,0,1.95,1.91,.4,dark)
   mesh(g,plane,lanes,x,9.47,.21,1.81,1.81,1)
  }
 }
 arrows(start+7)
 arrows(start+span*.54)
 // The two facades are separate masonry rings, with the mountainside
 // beginning behind them, never a box passing through the roadway.
 for(const dir of sides){
  const d=dir>0?start:end
  rib(d,1.35,-.13,2.28,0xe4d8bd,true)
  rib(d-dir*1.32,.16,-.32,.07,0xf6ad37,true)
  rib(d-dir*1.35,.17,2.28,2.55,0x384653,true)
  for(const side of sides){
   block.add(d,side*13.25,1.95,0,2.99,5.5,2.65,0xc1b8a4)
   block.add(d,side*12.08,2.33,dir*1.335,.53,4.81,.2,trim)
   block.add(d,side*13.36,4.66,0,3.58,.54,3.11,0xece4ca)
   block.add(d,side*13.65,.58,0,3.86,1.42,3.35,0x525c65)
   for(let j=0;j<4;j++)block.add(d,side*13.4,1.54+j*.74,dir*1.34,1.54,.11,.1,0x736960)
   const column=side*16.94
   block.add(d,column,3.65,0,4.4,8.4,2.4,0x778085)
   block.add(d,column,7.94,0,4.94,.43,3.05,0x424e56)
   for(let k=0;k<9;k++)block.add(d,column,1+k*.71,dir*1.2,4.38,.08,.14,0x475357)
  }
  const entrance=locate(group(cover),d)
  if(dir<0)entrance.rotation.y+=pi
  box(entrance,paint(0x293d52,false),0,15.24,.56,15.13,4.04,2.94)
  mesh(entrance,plane,title,0,15.24,2.05,14.68,3.66,1)
  // Graduated rock cap. Front vertices are pinned to the arch's outside;
  // upper terraces rise irregularly from the tunnel mouth toward the crest.
  const ridge=[0,7,17,28,39,52,67,84,107,134,171,span/2+3]
  let last
  for(const [j,depth] of ridge.entries()){
   const row=[]
   for(let k=-14;k<=14;k++){
    const x=k*5.7
    const shape=Math.max(0,1-(x/90)**2)
    const y=shape*(17+Math.min(34,depth*.69)+9*Math.sin(.042*depth+.11*x)+14*rnd())
    const h=Math.max(Math.abs(x)<18?18:0,y-(Math.abs(k)>11?12:0))
    const u=d+dir*depth
    row.push(pos(u,x,h))
    if(j&&k>-14){
     const c=[0x365f4b,0x477153,0x597352,0x59734a,0x406842][Math.floor(5*rnd())]
     const i=k+14
     roof.face(last[i-1],last[i],row[i-1],row[i],c,.68+rnd()*.25,.7,.84,1)
    }
    if(j&&Math.abs(k)===14){
     const bottom=t=>pos(d+dir*t,x,-10)
     roof.face(bottom(ridge[j-1]),bottom(depth),last[k+14],row[k+14],0x555952,.36,.4,.8,1)
    }
    if(j===0){
     // The rock stratum below the forest closes the annulus outside the ring.
     if(k>-14){
      const atTop=xx=>Math.abs(xx)<=14?4.7+10*Math.sqrt(Math.max(0,1-(xx/14.05)**2)):Math.abs(xx)>18?-10:-1
      const y0=atTop(x-5.7),y1=atTop(x)
      roof.face(pos(d,x-5.7,y0),pos(d,x,y1),row[k+13],row[k+14],0x676b65,.46,.54,1,.78)
     }
     if(Math.abs(x)<18){
      const y=20+rnd()*3
      rock.add(d,x,y,dir*1.2,5.7,3,3.5,0x595b52,rnd()*.3,rnd()*.55)
      rock.add(d,x,y+2.8,dir,5.2,2.2,4,k%2?0x356d3d:0x47793a,.1,rnd()*.5)
      const ht=4+rnd()*7
      trees.add(d,x,y+ht*.5+2,0,ht*.32,ht,ht*.32,0x2c6242)
     }else for(let a=0;a<3;a++){
      const r=Math.min(7.5,Math.abs(x)-15.2)
      rock.add(d,x,(.1+a*.31)*h,dir*2,r,r,4+rnd()*3,0x595b52,rnd()*.35,rnd()*.3)
     }
    }
    if(j<6&&Math.abs(x)>18&&Math.abs(x)<68){
     rock.add(u,x,h-1.4,0,7,3.8,6,[0x28513a,0x345d33,0x407538][(k+15)%3])
     for(let a=0;a<2;a++){
      const ht=4+rnd()*9,xx=x+rnd()*3
      trees.add(u,xx,h+ht*.36,2*a,ht*.32,ht,ht*.32,a?0x245741:0x396a42)
      trees.add(u,xx,h+ht*.64,2*a,ht*.22,ht*.84,ht*.22,a?0x2a6842:0x4b8042)
     }
    }
   }
   last=row
  }
  for(const side of sides){
   for(let k=0;k<52;k++){
    const r=2.5+rnd()*6,x=side*(r+15+rnd()*26),u=d-dir*(rnd()*23)
    const y=Math.max(0,(Math.abs(x)-17)*.47+rnd()*6-(Math.abs(u-d)*.46))
    rock.add(u,x,y*.5-3,0,r*.95,y*.5+7.5,r*.96,0x525754,0,rnd())
    rock.add(u,x,y,0,r,r*1.3,r,0x60625a,rnd()*.5,rnd())
    rock.add(u,x,y+r,0,r*.98,r*.62,r,[0x3f7539,0x42693a,0x628343][k%3],0,rnd())
   }
  }
 }
 for(const part of [sill,roof,walls,block,stripe,rock,trees])part.finish()
 // Expose the rock shoulders, rather than empty space alongside the bore,
 // when a wide shared view can see the pass from above.
 const shoulders=group(root),slopes=sheet(shoulders)
 for(const side of sides){
  let last
  for(let j=0;j<=60;j++){
   const d=start+span*j/60,pt=(x,y)=>pos(d,side*x,y)
   const row=[pt(10.66,8.38),pt(11.74,8.38),pt(12.25,7.4),pt(14+rnd(),7+rnd()),
    pt(19+rnd()*4,7+rnd()*4),pt(28+rnd()*3,4+rnd()*5),pt(39+rnd()*4,-6)]
   if(last){
    const colors=[0x9b9a8c,0x585b57,0x464f49,0x59624d,0x436d40,0x6c7549]
    for(let i=0;i<colors.length;i++){
     const k=i>1?.6+rnd()*.4:1
     slopes.face(last[i],row[i],last[i+1],row[i+1],colors[i],k,k,k*.95,k*.95)
    }
   }
   last=row
  }
 }
 slopes.finish()
 // Slice only the roof between the shared camera and the leading driver.
 // The same uniforms feed dedicated materials, including instanced parts.
 // This keeps the cut local to the pass without changing renderer state.
 const cut={value:new T.Vector4(0,0,0,1)},cap={value:0}
 const clipped=new Map()
 cover.traverse(o=>{
  if(!o.isMesh)return
  if(!clipped.has(o.material)){
   const mat=o.material.clone()
   mat.onBeforeCompile=shader=>{
    shader.uniforms.ridgeSlice=cut;shader.uniforms.ridgeCap=cap
    shader.vertexShader='uniform vec4 ridgeSlice;uniform float ridgeCap;varying vec2 ridgeFront;\n'+shader.vertexShader.replace('#include <project_vertex>',`
     #include <project_vertex>
     vec4 ridgePos=vec4(transformed,1.);
     #ifdef USE_INSTANCING
      ridgePos=instanceMatrix*ridgePos;
     #endif
     ridgePos=modelMatrix*ridgePos;
     ridgeFront=vec2(dot(ridgePos,ridgeSlice),ridgePos.y-ridgeCap);`)
    shader.fragmentShader='varying vec2 ridgeFront;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',
     '#include <clipping_planes_fragment>\nif(ridgeFront.x<0.&&ridgeFront.y>0.)discard;')
   }
   clipped.set(o.material,mat)
  }
  o.material=clipped.get(o.material)
 })
 return {root,frame(s,time,open,ahead=s){
  shoulders.visible=open
  if(!open){cut.value.set(0,0,0,1);return}
  const d=ahead+14,p=at(d),t=road.getTangentAt(wrap(d)/length)
  cut.value.set(t.x,0,t.z,-t.dot(p))
  cap.value=altitude(s)+8.1
 }}
}
