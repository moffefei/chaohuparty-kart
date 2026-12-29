// Scenic scale, clockwise from Binhu. The cable layouts use outboard anchor
// shoes even on single-plane bridges to keep the three racing lanes open.
// References: atcdi.com.cn/contents/24/1597.html and
// m.thepaper.cn/baijiahao_9388109 (China Railway Construction).
const staySection=new T.CylinderGeometry(1,1,1,8)
export function buildCrossing(parent,{id,name,d,half}){
 const ivory=0xf5f2e9,stone=0xb3c2cf,slate=0x435974,steel=0x2476b7
 const red=0xd53429,bronze=0xd78a35,glow=paint(0xfff1ab,false)
 const sides=[-1,1]
 // Longitudinal distances and lateral dimensions here are both in physical
 // game metres. Each station samples the final curve, including its camber-free grade.
 const point=(u,x,y)=>at(d+u,x/roadOffset(1),y)
 const stand=(u,x)=>locate(group(parent),d+u,x/roadOffset(1))
 const up=V(0,1,0),ahead=V(0,0,1).applyAxisAngle(up,yaw(d))
 const across=V(1,0,0).applyAxisAngle(up,yaw(d))
 function joint(a,b,mat,w,depth,face=ahead){
  const axis=b.clone().sub(a),len=axis.length()
  axis.normalize()
  const centre=a.clone().lerp(b,.5)
  if(!depth){
   const cable=mesh(parent,staySection,mat,centre.x,centre.y,centre.z,w,len,w)
   cable.quaternion.setFromUnitVectors(up,axis)
   return
  }
  const right=V().crossVectors(axis,face).normalize()
  const beam=box(parent,mat,centre.x,centre.y,centre.z,w,len+.06,depth)
  beam.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(right,axis,V().crossVectors(right,axis)))
 }
 function beacon(v){
  cylinder(parent,slate,v.x,v.y+.22,v.z,.11,.55)
  mesh(parent,staySection,paint(0xff582a,false),v.x,v.y+.58,v.z,.17,.22,.17)
 }
 function foundation(u,s,x,accent){
  const g=stand(u,x*s)
  const depth=g.position.y+1.35
  box(g,stone,0,-depth/2,0,3.38,depth,4.05)
  box(g,slate,0,-depth+.58,0,3.88,1.14,4.65)
  box(g,ivory,0,.3,0,3.6,1.48,4.18)
  box(g,accent,0,1.06,0,3.23,.3,3.85)
  box(g,slate,0,1.27,0,2.92,.16,3.51)
  if(id!=='chaohu')box(g,stone,-s*(x-10.5)/2,-.69,0,x-9.5,1.01,3.45)
 }
 // The under-deck outrigger, anchor block, protective sleeve and stay are
 // separate parts. Keep their endpoints coincident even on a sloping deck.
 function tie(u,s,x,head,mat=ivory,boot=steel){
  const toe=point(u,x*s,.47),g=stand(u,x*s)
  box(g,stone,-s*(x-10.5)/2,-.49,0,x-9.8,.8,.86)
  box(g,slate,0,.22,0,.61,.72,.74)
  joint(toe,head,mat,.088)
  joint(toe,toe.clone().lerp(head,1.48/toe.distanceTo(head)),boot,.155)
 }
 // Vertical stone inscription on the approach face. The two jambs reuse
 // one texture, without adding any markers to the driving HUD.
 function inscription(u,x){
  const text=texture((c,w,h)=>{
   c.fillStyle='#fff9ee';c.fillRect(0,0,w,h)
   c.textBaseline='middle';c.textAlign='center';c.fillStyle='#ae2b21'
   c.font='900 151px STSong, "Songti SC", serif'
   const step=(h-94)/name.length
   Array.from(name).forEach((ch,i)=>c.fillText(ch,w/2,49+(i+.5)*step,w-16))
  },192,1024)
  for(const s of sides){
   const g=stand(u,s*x)
   box(g,slate,0,1.24,1.43,1.9,.32,1.02)
   box(g,stone,0,4.36,1.5,1.61,6.43,.66)
   box(g,slate,0,4.36,1.86,1.44,6.11,.14)
   mesh(g,plane,text,0,4.36,1.94,1.23,5.93,1)
   box(g,bronze,0,7.6,1.49,1.75,.17,.75)
  }
 }
 // Continuous inspection gallery under the anchor shoes. Its outboard
 // edge follows the road so the slab never cuts across a curved span.
 const outer={nanfei:13.46,chaohu:16.04,zhao:15.15,baishi:13.32,hangbu:15.65,pai:13.53}[id]
 const sections=Math.ceil(half/3)
 for(const s of sides)for(let j=-sections;j<sections;j++){
  const lo=half*j/sections,hi=half*(j+1)/sections
  const run=(x,h)=>[point(lo,x*s,h),point(hi,x*s,h)]
  joint(...run((outer+11.12)/2,-.108),stone,outer-11.12,.24,up)
  joint(...run(outer,-.34),id==='nanfei'?red:steel,.21,.61,up)
 }
 // Shielded maintenance lights. Keep both the posts and luminaires outside
 // the kerb, leaving an uninterrupted view through the rail to the water.
 for(const s of sides)for(const i of [-.91,-.3,.3,.91]){
  const light=stand(i*half,s*11.95)
  box(light,stone,0,-.48,0,3.64,.66,.69)
  box(light,slate,0,.4,0,.39,1.15,.46)
  box(light,slate,0,3.22,0,.116,5.8,.15)
  box(light,slate,-s*.4,6.18,0,1.02,.14,.39).rotation.z=-s*.24
  box(light,glow,-s*.52,6.12,0,.71,.085,.32).rotation.z=-s*.24
 }
 if(id==='nanfei'){
  // Paired vermilion low towers with compact fans of short extradosed stays.
  const x=12.91
  for(const axis of sides){
   const u=half*axis*.45
   for(const s of sides){
    foundation(u,s,x,red)
    const g=stand(u,s*x)
    box(g,red,0,7.6,0,2.06,13.3,2.68)
    for(const edge of sides){
     box(g,red,edge*.93,7.78,0,.42,13.86,3.05)
     box(g,bronze,edge*.93,8,1.55,.17,13.41,.12)
     box(g,ivory,-s*1.13,7.74,edge*1.1,.12,12.86,.17)
    }
    box(g,slate,0,14.32,0,1.6,.92,2.39)
    box(g,red,0,14.83,0,2.51,.36,3.39)
    beacon(point(u,s*x,15))
    for(const dir of sides)for(let k=0;k<6;k++){
     const dist=(dir===axis ? .52 : .427)*half
     tie(u+dir*dist*(.42+.58*k/5),s,x,point(u,s*x,8.1+k*1.1),red,ivory)
    }
   }
  }
  inscription(-half*.45,x)
 }
 if(id==='chaohu'){
  // Open lower legs, a narrow apex and a taller southern tower. The
  // suspended deck has no cross-beam tying the pylon feet together.
  for(const axis of sides){
   const u=axis*half*.43,H=axis===1?41:40.3
   for(const s of sides){
    foundation(u,s,14.4,steel)
    const foot=point(u,s*14.4,.97),knee=point(u,s*12.65,10.85)
    const peak=point(u,s*.74,H-6.8)
    for(const [a,b] of [[foot,knee],[knee,peak]]){
     joint(a,b,ivory,2.38,2.82)
     for(const side of sides){
      const offset=ahead.clone().multiplyScalar(side*1.425)
      joint(a.clone().add(offset),b.clone().add(offset),stone,.59,.09)
     }
    }
    for(const dir of sides)for(let k=0;k<11;k++){
     const y=23+k*(H-24.6)/10
     const head=peak.clone().lerp(knee,Math.max(0,(H-6.8-y)/(H-6.8-10.85)))
     head.y=foot.y+y-.97
     tie(u+dir*half*(dir===axis ? .53 : .41)*(.22+.078*k),s,15.56,head)
    }
   }
   const apex=stand(u,0)
   box(apex,ivory,0,H-3.64,0,3.72,8.99,3.76)
   box(apex,stone,0,H+.75,0,4.18,.56,4.24)
   box(apex,slate,0,H+.27,0,3.89,.35,3.98)
   for(const s of sides)beacon(point(u,s*1.53,H+1))
  }
  inscription(-half*.43,13.82)
 }
 if(id==='zhao'){
  // The arch inclines towards the shorter span. The stay heads lie on
  // the same ellipse as the box sections, in both elevation and plan.
  const u=half*.21
  function arch(a){
   return point(u+10.6*Math.sin(a),14.54*Math.cos(a),1.1+29.6*Math.sin(a))
  }
  for(const s of sides)foundation(u,s,14.54,steel)
  for(let i=0;i<36;i++){
   const a=arch(i*pi/36),b=arch((i+1)*pi/36)
   joint(a,b,steel,1.91,2.38)
   const offset=ahead.clone().multiplyScalar(1.22)
   joint(a.add(offset),b.add(offset),0x73cdea,.42,.22)
  }
  beacon(arch(pi/2))
  for(const s of sides)for(const dir of sides)for(let i=0;i<9;i++){
   const t=i/8,a=.46+t*.515
   tie(u+(dir*half*.95-u)*(.22+.78*t),s,14.7,arch(s>0?a:pi-a),ivory,steel)
  }
  inscription(u,14.54)
 }
 if(id==='baishi'){
  // The two white egret silhouettes curve towards one another over a
  // shared foundation line. Cable planes stay outside the road below 10m.
  const u=half*.18
  for(const s of sides){
   const big=s===-1,H=big?34:25
   foundation(u,s,13.78,bronze)
   const v=(x,y)=>point(u,s*x,y)
   const neck=[v(13.78,1),v(13.78,10),v(14.28,H-10),v(13.7,H-5),v(12.1,H-2.1),v(9.4,H-.29),v(7.3,H)]
   for(let j=0;j<neck.length-1;j++){
    const a=neck[j],b=neck[j+1],w=2.43-j*.16
    joint(a,b,ivory,w,2.84)
    const off=ahead.clone().multiplyScalar(1.438)
    joint(a.clone().add(off),b.clone().add(off),stone,.48,.14)
   }
   // Small dark bronze insets and tapering bills make the birds legible
   // from the driving view rather than only in silhouette from the river.
   const head=stand(u,s*7.15),bill=v(.68,big?28:27.6)
   orb(head,ivory,0,H,0,2.22,1.61,1.55)
   for(const face of sides){
    orb(head,bronze,-s*.63,H+.27,face*1.44,.39,.39,.14)
    orb(head,slate,-s*.63,H+.27,face*1.53,.23,.23,.11)
   }
   const root=v(5.92,big?H-.57:H+.26)
   for(let j=0;j<6;j++){
    const w=1.26-.196*j
    joint(root.clone().lerp(bill,j/6),root.clone().lerp(bill,(j+1)/6),bronze,w,w*1.18)
   }
   beacon(neck.at(-1).clone().add(V(0,1.53,0)))
   for(const dir of sides)for(let k=0;k<10;k++){
    const t=k/9,head=neck[1].clone().lerp(neck[2],t)
    head.y+=3.7
    tie(u+(dir*half*.952-u)*(.16+.84*t),s,12.525,head,ivory,bronze)
   }
  }
  inscription(u,13.78)
 }
 if(id==='hangbu'){
  // The walking legs meet above the road and separate into a pair of
  // raised arms. The upper faces alternate the structural and accent colours.
  for(const s of sides){
   const hip=point(0,s*12.76,11.57),chest=point(0,s*.65,24.1),arm=point(0,s*10.58,38.8)
   for(const dir of sides){
    const u=dir*6.75
    foundation(u,s,14.06,steel)
    joint(point(u,s*14.06,.85),hip,ivory,1.98,2.33)
   }
   for(const [a,b] of [[hip,chest],[chest,arm]]){
    joint(a,b,ivory,2.81,3.26)
    const off=ahead.clone().multiplyScalar(1.64)
    joint(a.clone().add(off),b.clone().add(off),steel,.79,.14)
   }
   const cap=arm.clone().lerp(chest,.051)
   joint(arm,cap,bronze,2.94,3.36)
   beacon(arm.clone().add(V(0,.38,0)))
   for(const dir of sides)for(let k=0;k<11;k++){
    const t=k/10
    tie(dir*half*(.18+.77*t),s,15.4-2.65*t,chest.clone().lerp(arm,.24+.73*t))
   }
  }
  inscription(-6.75,14.06)
 }
 if(id==='pai'){
  // Low flying-swallow arch: tied main span with vertical hangers and
  // shallow independent side wings springing from the main bearings.
  const radius=half*.56,x=12.91
  const rise=t=>1.37+16.78*(1-t*t)
  for(const s of sides){
   for(const dir of sides){
    foundation(dir*radius,s,x,steel)
    function wing(t){return point(dir*(radius+(half-radius-1)*t),s*x,1.21+2.9*Math.sin(pi*t)-t)}
    for(let j=0;j<12;j++)joint(wing(j/12),wing((j+1)/12),steel,.87,.94,across)
   }
   const arch=t=>point(t*radius,s*x,rise(t))
   for(let j=-18;j<18;j++){
    const a=arch(j/18),b=arch((j+1)/18)
    joint(a,b,steel,1.35,1.16,across)
    const inset=across.clone().multiplyScalar(-s*.59)
    joint(a.add(inset),b.add(inset),0x73cdea,.26,.1,across)
   }
   for(let j=-8;j<=8;j++)tie(radius*j/9,s,x,arch(j/9))
   joint(point(-radius,s*x,.23),point(radius,s*x,.23),steel,.73,.69,across)
  }
  const cross=t=>point(radius*t,x,rise(t))
  for(const t of [-.5,0,.5])joint(cross(t),point(radius*t,-x,rise(t)),steel,.84,1.1)
  for(const s of sides){
   joint(cross(0),point(radius*s*.5,-x,rise(.5)),steel,.39,.62)
   joint(cross(s*.5),point(0,-x,rise(0)),steel,.39,.62)
  }
  const crest=stand(-radius*.5,0)
  box(crest,ivory,0,rise(.5),.54,8.62,2.05,.53)
  mesh(crest,plane,scenicLabel(name,'#135e94'),0,rise(.5),.825,8.32,1.83,1)
 }
}
