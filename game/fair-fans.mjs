// The cheering section is a travelling pool, independent of car and item RNG.
// Sculpt each pose once and publish just three instance buffers for all stands.
let lakeCrowd
function makeLakeCrowd(){
 const root=group(world),cream=0xfff9e9,ink=0x102048,beak=0xffa418
 const colours=[0xff3955,0xffc526,0x00cbbb,0x1176ff,0xff6942]
 const sphere=new T.SphereGeometry(1,12,8)
 const triangle=new T.BufferGeometry()
 triangle.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,0,-1,0,.5,0,0],3))
 const geometry=[sphere,cube,triangle],pools=new Map()
 const tint=new T.Color(),matrix=new T.Matrix4()
 const paintFan=new T.MeshStandardMaterial({roughness:.54})
 const flagInk=new T.MeshBasicMaterial({side:T.DoubleSide})
 const models=[]
 for(const [i,geo] of geometry.entries()){
  const stack=new T.InstancedMesh(geo,i===2?flagInk:paintFan,[560,260,126][i])
  stack.frustumCulled=false
  stack.instanceMatrix.setUsage(T.DynamicDrawUsage)
  root.add(stack);pools.set(geo,stack)
 }
 for(let style=0;style<3;style++){
  const model=new T.Group(),poses=[]
  const egg=(g,c,...v)=>mesh(g,sphere,c,...v)
  const line=(g,c,x,y,u,v,r)=>{
   const cord=box(g,c,(x+u)/2,(y+v)/2,0,Math.hypot(u-x,v-y),r,r)
   cord.rotation.z=Math.atan2(v-y,u-x)
  }
  for(const side of [-1,1]){
   const base=group(model,side*11.98)
   const colour=colours[style+(side>0?2:0)]
   // Tiered podiums keep the spectators above the rail, outside the kerb.
   box(base,ink,0,.43,0,1.87,.96,3.35)
   box(base,colour,0,.68,0,1.93,.58,3.42)
   box(base,cream,0,1,0,1.97,.12,3.52)
   const g=group(base,0,1.06,.46)
   g.rotation.y=-side*.72
   for(const j of [-1,1])egg(g,beak,j*.32,.09,.19,.24,.095,.33)
   const fan=group(g)
   egg(fan,cream,0,.67,0,.63,.68,.52)
   egg(fan,colour,0,1.03,0,.62,.18,.52)
   egg(fan,cream,0,1.53,.03,.77,.69,.7)
   egg(fan,0xff7440,0,1.31,.75,.47,.27,.48)
   egg(fan,ink,0,1.44,.88,.472,.09,.51)
   egg(fan,beak,0,1.5,.88,.5,.128,.56)
   for(const j of [-1,1]){
    egg(fan,ink,j*.305,1.74,.65,.088,.123,.066)
    egg(fan,white,j*.305-.024,1.79,.705,.027,.032,.019)
    egg(fan,0xff8c72,j*.5,1.53,.56,.107,.061,.045)
    const wing=group(fan,j*.5,.72,0)
    egg(wing,0xe1f1ff,0,.34,0,.23,.48,.2)
    egg(wing,cream,0,.63,.04,.17,.27,.17)
    poses.push(t=>{wing.rotation.z=-j*(.5+.55*(1+Math.sin(t*6+j+side)))})
   }
   egg(fan,colour,0,2.01,0,.77,.41,.69)
   egg(fan,colour,0,1.99,.53,.77,.078,.53)
   egg(fan,cream,0,2.41,0,.106,.087,.106)
   egg(fan,cream,0,2.185,.615,.134,.13,.07)
   poses.push(t=>{fan.position.y=reduce?0:.13*(1+Math.sin(t*4+side))})
   const bouquet=group(base,side*.71,1.14,-1.29)
   for(let j=-1;j<=1;j++){
    const k=side*(1.08+j*.96),h=4.36+(j===0?1:j*.34)
    line(bouquet,cream,0,0,k,h,.025)
    egg(bouquet,colours[style+j+1],k,h,0,.73,.94,.73)
    egg(bouquet,cream,k-.27,h+.42,.574,.085,.165,.054).rotation.z=-.43
    egg(bouquet,colours[style+j+1],k,h-.93,0,.097,.101,.097)
   }
   poses.push(t=>{bouquet.rotation.z=.036*Math.sin(t*2+side)})
   if(style!==1){
    const pole=group(base,-side*.55,0,-.75)
    box(pole,ink,0,6.25,0,.106,12.5,.106)
    egg(pole,gold,0,12.53,0,.18,.18,.18)
   }
  }
  if(style!==1){
   const rope=group(model,0,0,-.75)
   const top=x=>10.45+1.96*(x/11.43)**2
   for(let k=0;k<19;k++){
    const w=22.86/19,x=(k-9)*w,y=top(x)
    line(rope,ink,x-w*.5,top(x-w*.5),x+w*.5,top(x+w*.5),.038)
    const flag=mesh(rope,triangle,colours[(k+style)%5],x,y,0,1.17,1.43,1)
    flag.rotation.z=Math.atan(x*.027)
    poses.push(t=>{flag.rotation.x=.36*Math.sin(3*t+k*.85)+.21})
   }
  }
  const parts=[]
  model.traverse(m=>{if(m.isMesh)parts.push([m,pools.get(m.geometry)])})
  models.push({model,poses,parts})
 }
 // A few distant balloon baskets above the water. All their lobes, ropes
 // and rails share the same draw batches as the spectators.

 for(let i=0;i<3;i++){
  const craft=new T.Group()
  const hue=[0xff474b,0xffa412,0x008bfe][i]
  for(let j=0;j<12;j++){
   const a=TAU*j/12,gores=group(craft)
   gores.rotation.y=a
   const colour=j%2?cream:hue
   mesh(gores,sphere,colour,0,0,2.54,1.27,5.11,1.98)
   mesh(gores,sphere,colour,0,-3.54,1.61,.91,2.62,1.24).rotation.x=.39
  }
  mesh(craft,sphere,hue,0,.04,0,4.3,5.22,4.3)
  box(craft,0x8d452d,0,-8.2,0,2.08,1.33,2.08)
  box(craft,beak,0,-7.65,0,2.19,.32,2.19)
  for(const u of [-1,1])for(const v of [-1,1])box(craft,ink,u*.96,-6,v*.96,.098,3.4,.098)
  const parts=[]
  craft.traverse(m=>{if(m.isMesh)parts.push([m,pools.get(m.geometry)])})
  models.push({model:craft,poses:[t=>{craft.position.y=Math.sin(t*.48)*.38}],parts})
 }
 const points=[]
 for(let i=0;i<stops.length-1;i++){
  const from=stops[i],end=stops[i+1]
  // Use the gaps between trees and avoid the marshal, junctions and signs.
  function place(d,style){
   let best=d,margin=0
   for(let z=Math.floor(d)-5;z<=d+5;z++){
    const phase=(z%blockSize+blockSize)%blockSize
    if([0,16,32,48,64,80,88].some(marker=>phase>=marker-2&&phase<marker+4))continue
    const room=Math.min(...[4,16,28,40,52,64,76,88,92].map(j=>Math.abs(phase-j)))
    if(room>margin){best=z;margin=room}
   }
   if(courseFeature(best,35)||inBridge(best)||shoreHere(best,25)||scenicClear(best)||hefeiNameAt(best))return
   // A crowd without overhead pennants leaves the rotor corridor clear.
   if(droneLanes.some(a=>best>a.d-8&&best<a.d+a.span+16))style=1
   const mount=new T.Matrix4().makeRotationY(yaw(best)).setPosition(at(best))
   points.push({d:best,style,mount})
  }
  for(let d=from+157,k=0;d<end-80;d+=303,k++){
   if(courseFeature(d,12))continue
   const side=k%2?-1:1
   const mount=new T.Matrix4().makeRotationY(yaw(d)).setPosition(at(d,side*(k%2?16:20),24+6*((k+i)%3)))
   points.push({d,style:3+(k+i)%3,mount})
  }
  place(from+8,1)
  place(from+42,0)
  place(from+95,1)
  for(let d=from+165,k=0;d<end-110;d+=108,k++)place(d,k%2?1:2)
  place(end-40,2)
 }
 function drawFans(s,time){
  for(const stack of pools.values())stack.count=0
  for(const {d,style,mount} of points){
   if(d<s-18||d>s+(style>=3?436:162))continue
   if(style<3&&blockade?.marks.some(mark=>Math.abs(mark-17-d)<14))continue
   const {model,parts,poses}=models[style]
   for(const pose of poses)pose(reduce?0:time+d*.23)
   model.updateMatrixWorld(true)
   for(const [m,stack] of parts){
    const index=stack.count++
    stack.setMatrixAt(index,matrix.multiplyMatrices(mount,m.matrixWorld))
    stack.setColorAt(index,tint.copy(m.material.color))
   }
  }
  for(const stack of pools.values()){
   stack.visible=!!stack.count
   stack.instanceMatrix.needsUpdate=true
   if(stack.instanceColor)stack.instanceColor.needsUpdate=true
  }
 }
 return {root,drawFans}
}
export function fairFans(s,time,active){
 if(!active){if(lakeCrowd)lakeCrowd.root.visible=false;return}
 lakeCrowd??=makeLakeCrowd()
 lakeCrowd.root.visible=true
 lakeCrowd.drawFans(s,time)
}
