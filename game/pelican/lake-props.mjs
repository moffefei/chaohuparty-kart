// Five shoreline toys. Quest state lives in the simulation; these animations
// only respond to it, including when the player returns to an earlier marker.
function lakeProps(parent,id,s){
 const {PI,sin,cos}=Math, tau=2*PI
 const gold=0xffad12, cream=0xfff5c9, ink=0x173b58, red=0xed3923, jade=0x08cca4
 const sides=[-1,1],updates=[]
 function hoop(p,color,y,r,w){
  ring(p,color,0,y,0,r,w).rotation.x=PI/2
 }
 // Faceted paper sails, kept solid when approached from either direction.
 function paper(p,color,points,z=0){
  const outline=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
  mesh(p,new T.ExtrudeGeometry(outline,{depth:.04,bevelEnabled:false}),color,0,0,z)
 }
 function peony(root,g){
  const base=group(root),target=group(root)
  cyl(base,0x9b511c,0,.039,0,1.76,1.81,.17,32)
  cyl(base,0x158074,0,.124,0,1.64,1.68,.07,32)
  hoop(base,cream,.163,1.51,.034)
  hoop(target,gold,.183,1.72,.106)
  for(let j=0;j<8;j++){
   const leaf=group(base)
   leaf.rotation.y=j*PI/4
   orb(leaf,0x36ae82,0,.16,.72,.24,.027,.52)
   const tip=group(target)
   tip.rotation.y=j*PI/4
   box(tip,cream,0,.198,1.35,.19,.063,.19).rotation.y=PI/4
  }
  // Keep the bloom to one side of the player's landing area.
  const x=g.x<0?-1.05:1.05
  const bush=group(base,x,.18,-.68)
  cyl(bush,0x17722f,0,.4,0,.057,.095,.88,8)
  for(let j=0;j<6;j++){
   const stem=group(bush)
   stem.rotation.y=j*tau/6
   orb(stem,j%2?0x50bc34:0x178352,.34,.25,0,.48,.118,.219).rotation.z=.48
  }
  const bud=group(root,x,1.02,-.68),flower=group(root,x,1.02,-.68)
  flower.rotation.x=.65
  // Interleaved petals and green bracts give the unlit flower its shape.
  const profile=[[0,.02], [.125,.329], [.333,.494], [.61,.46], [.822,.32], [.942,.176], [1,0]]
  shoreSurface(bud,profile.length,23,(i,t)=>{
   const [y,w]=profile[i],fold=.91+.102*cos(6*t+2*y)
   return [w*fold*cos(t),y-.3+.05*sin(6*t+y)*w,w*fold*sin(t),[0x4c901b,0x9bc045,0xffe0dc,0xfff9ee,0xfffef8,0xffe5ce,0xffcdbb][i]]
  })
  for(let j=0;j<7;j++){
   const calyx=group(bud)
   calyx.rotation.y=j*tau/7
   const blade=shoreSurface(calyx,5,6,(i,a)=>{
    const r=[.035,.191,.207,.118,0][i]
    return [r*cos(a),i*.154-.323,r*.393*sin(a)+.074*i+.176*sin(i*.72)+.04, [0x197547,0x3d934f,0x76b344,0x9fd34a,0xc5e866][i]]
   })
   blade.rotation.x=.323
  }
  peonyHead(flower)
  for(const part of [base,target,bud,flower])batch(part)
  return (t,a)=>{
   target.visible=!g.got
   bud.visible=a<.8
   bud.scale.setScalar(1-.96*a+.046*sin(t*3))
   flower.visible=a>0
   flower.scale.setScalar(.13+1.04*a+.18*sin(a*PI))
  }
 }
 function kite(root,g,i){
  const hoopFrame=group(root),body=group(root,0,2.65,0)
  const color=[red,0x046eff,0xee2671][i]
  ring(hoopFrame,gold,0,0,0,1.88,.116)
  ring(hoopFrame,cream,0,0,0,2.02,.052)
  for(const k of sides){
   for(let j=-2;j<=2;j++){
    const band=group(hoopFrame)
    band.rotation.z=j*.42
    orb(band,j%2?color:cream,1.87*k,0,0,.166,.196,.166)
   }
   paper(body,k<0?color:gold,[[0,0],[k*.98,0],[0,.82]])
   paper(body,k<0?gold:color,[[0,0],[k*.98,0],[0,-1.11]])
   bar(body,ink,[0,.82,0],[k*.98,0,0],.039)
   bar(body,ink,[0,-1.11,0],[k*.98,0,0],.039)
   bar(body,cream,[0,0,.057],[k*.98,0,.057],.028)
  }
  bar(body,cream,[0,.82,.055],[0,-1.11,.055],.028)
  box(body,ink,0,0,.079,.454,.454,.06).rotation.z=PI/4
  box(body,cream,0,0,.12,.241,.241,.06).rotation.z=PI/4
  batch(body);batch(hoopFrame)
  const ribbons=sides.map(k=>{
   const tail=group(body,.94*k,0,0)
   for(let j=0;j<5;j++){
    const dx=.48*sin(j*.39)
    bar(tail,j%2?cream:color,[k*dx,-j*.366,0],[k*.48*sin((j+1)*.39),-(j+1)*.366,0],.055)
    if(j%2)for(const d of sides)orb(tail,color,k*dx+d*.118,-j*.366,0,.167,.107,.075).rotation.z=d*.38
   }
   batch(tail)
   return tail
  })
  return (t,a)=>{
   root.position.set(g.x,g.y+1.05,g.z)
   root.visible=a<1
   hoopFrame.scale.setScalar(1+.44*a)
   hoopFrame.visible=a<.4
   body.position.y=2.65+7*a*a
   body.rotation.z=.128*sin(t*2+i)
   for(const [j,ribbon] of ribbons.entries())ribbon.rotation.z=.28*sin(t*4+j+i)
  }
 }
 function hatchling(root,g,i){
  const net=group(root),fish=group(root)
  root.position.y=g.y+1
  for(const k of sides){
   hoop(net,0xe77b24,k*.89,1.44,.061)
   for(let j=0;j<10;j++){
    const a=j*tau/10,b=a+k*PI/5
    bar(net,0xffbe68,[1.44*cos(a),-.89,1.44*sin(a)],[1.44*cos(b),.89,1.44*sin(b)],.023)
    if(k>0)orb(net,j%2?cream:red,1.44*cos(b),.9,1.44*sin(b),.129,.128,.129)
   }
  }
  const swim=lakeDragon(fish,true)
  fish.scale.setScalar(.358)
  batch(net)
  return (t,a)=>{
   const line=s.lines[i],side=g.x<0?1:-1
   net.scale.y=1-.96*a-.19*line.draw*(1-a)
   net.position.y=-1.4*a+line.dir*.41*line.draw*(1-a)
   net.visible=a<.61
   const u=a*a*(3-2*a)
   fish.rotation.y=(side===1?0:PI)-side*(.31+.86*u)
   fish.position.set((s.hero.x+side*2.16-g.x)*u,
    (s.hero.y+.18-g.y)*u+.129*sin(2*t+i)+.8*sin(PI*u),(s.hero.z+1.04-g.z)*u)
   fish.rotation.x=.26*side
   swim(t*6+i)
  }
 }
 function lantern(root,g,i){
  const stand=group(root,0,0,-.78),frame=group(stand),focus=group(root)
  cyl(frame,ink,0,.138,0,.692,.79,.277,8)
  cyl(frame,red,0,.49,0,.211,.296,.466,8)
  cyl(frame,gold,0,.71,0,.667,.52,.16,8)
  const paperLight=new T.MeshBasicMaterial()
  cyl(stand,paperLight,0,1.24,0,.554,.554,1.06,8)
  for(let j=0;j<8;j++){
   const edge=group(frame)
   edge.rotation.y=j*PI/4
   cyl(edge,red,0,1.25,.54,.051,.052,1,6)
   bar(edge,ink,[0,1.857,.694],[0,2.017,1.007],.067)
   orb(edge,gold,0,2.028,1.004,.083,.089,.083)
  }
  cyl(frame,red,0,1.761,0,.711,.626,.146,8)
  cyl(frame,ink,0,1.996,0,.24,.942,.368,8)
  orb(frame,gold,0,2.25,0,.13,.205,.13)
  hoop(focus,gold,.088,1.52,.078)
  hoop(focus,cream,.09,1.4,.039)
  const shell=batch(frame)
  shell.material=paint.clone()
  batch(focus)
  const label=sign(stand,['四层','续三层','七层'][i],0,2.967,0,2.28,.944,'#7e221e','#fff0bd')
  label.rotation.x=-.39
  for(const m of [shell.material,paperLight,label.material])m.transparent=true
  return (t,a)=>{
   focus.visible=s.taken===i
   paperLight.color.set(g.got?0xffe168:s.taken===i?0xff713f:0x6e5260)
   stand.scale.y=1+.135*sin(a*PI)
   // Walking behind a lamp should never hide the player or their landing.
   const dx=Math.abs(s.hero.x-g.x),dz=g.z-.78-s.hero.z
   const h=s.hero.y-g.y+dz*.65
   const blocked=dx<1.48&&dz>-.29&&h<3.65&&h>-2
   paperLight.opacity=shell.material.opacity=blocked?.19:1
   label.material.opacity=blocked&&h>1?.19:1
  }
 }
 function slalom(root,g,i){
  const frame=group(root),active=group(root),flags=[]
  for(const k of sides){
   const buoy=group(frame,2.25*k,0,0),flag=group(root,2.25*k,2.94,0)
   flags.push(flag)
   cyl(buoy,red,0,.34,0,.22,.44,.72,10)
   cyl(buoy,cream,0,.45,0,.264,.343,.194,10)
   hoop(buoy,0xb5ffff,.056,.511,.037)
   cyl(buoy,ink,0,1.91,0,.049,.066,2.52,8)
   orb(buoy,gold,0,3.183,0,.112,.124,.112)
   for(let j=0;j<3;j++)cyl(buoy,cream,0,.937+.426*j,0,.071,.071,.223,8)
   paper(flag,k<0?0x1454d2:red,[[0,0],[1.34*k,-.251],[1.63*k,-1.728],[0,-1.426]])
   bar(flag,cream,[0,0,.054],[1.34*k,-.251,.054],.055)
   bar(flag,cream,[0,-1.426,.054],[1.63*k,-1.728,.054],.055)
   batch(flag)
   sign(flag,String(i+1),.723*k,-.841,.073,.907,1.014,'#133255','#fff8d4')
   bar(active,gold,[0,.07,-.636],[k*.837,.07,.452],.116)
   for(let j=0;j<3;j++)box(active,cream,k*(1.022+j*.386),.077,0,.237,.072,.157)
  }
  batch(frame);batch(active)
  const passed=group(root)
  for(const k of sides)hoop(group(passed,2.25*k,0,0),jade,.103,.682,.092)
  batch(passed)
  return (t,a)=>{
   active.visible=s.taken===i
   passed.visible=!!g.got
   frame.position.y=.05*sin(t*2+i)
   for(const flag of flags){
    flag.position.y=2.94-a*1.35+.052*sin(t*2+i)
    flag.rotation.y=.169*sin(3*t+i)
    flag.scale.y=1-a*.52
   }
  }
 }
 const build=[peony,kite,hatchling,lantern,slalom][id]
 for(const [i,g] of s.gems.entries()){
  const draw=build(group(parent,g.x,g.y,g.z),g,i)
  let start
  updates.push(t=>{
   if(g.got)start??=s.time
   const a=g.got?reduced.matches?1:Math.min(1,(s.time-start)/(id===2?1.95:.64)):0
   draw(t,a)
  })
 }
 // Small wakes reverse with the actual water flow. They remain directional
 // when the player has opted out of the drifting animation.
 if(id===4)for(const z of [-2.5,-6.9,-11,-15.5,-20.8]){
  const wake=group(parent,0,.045,z)
  for(const x of [-6,-2,2,6]){
   box(wake,0x86e9ed,x-.46,0,0,.97,.045,.074)
   for(const k of sides)bar(wake,0xd7fdff,[x-.27,0,.269*k],[x+.14,0,0],.057)
  }
  batch(wake)
  let last=0
  updates.push(t=>{
   const v=s.current(z)
   wake.visible=Math.abs(v)>.34
   wake.rotation.y=v<0?PI:0
   wake.position.x+=v*clamp(t-last,0,.1)
   if(Math.abs(wake.position.x)>2)wake.position.x-=4*Math.sign(wake.position.x)
   last=t
  })
 }
 if(id===2){
  const bubble=group(parent),gleam=group(bubble)
  const film=orb(bubble,new T.MeshBasicMaterial({color:0x99ffff,opacity:.128,transparent:true,depthWrite:false}),0,0,0,1.61,1.61,1.61)
  gleam.rotation.x=-.54
  ring(gleam,0x80ffff,0,0,0,1.59,.036)
  orb(gleam,0xffffff,-.819,.952,.991,.352,.117,.067).rotation.z=.709
  orb(gleam,0xf2ffff,-1.131,.611,1,.111,.111,.093)
  batch(gleam)
  updates.push(t=>{
   bubble.visible=s.carry
   film.castShadow=false
   bubble.position.set(s.hero.x,s.hero.y+.79,s.hero.z)
   bubble.scale.setScalar(1+.025*sin(t*3))
  })
 }
 return t=>{for(const update of updates)update(reduced.matches?0:t)}
}
