function objects(scene,id,state){
 const {gems,bonus,gate,hero,threats,level}=state
 const fight=id===6,water=id===4
 const actors=group(scene)
 const bird=makeHero(level.mode)
 actors.add(bird.root)
 const halo=(g,c,r)=>ring(g,c,0,0,0,r,.055)
 const drops=gems.map(g=>{
  const p=group(actors,g.x,g.y+1,g.z)
  feather(p)
  if(state.flying||water){
   halo(p,0xffae13,1.5)
   ring(p,0xffefab,0,0,0,1.59,.038)
  }else{
   halo(p,0xffd236,.86)
   ring(p,0xfffed3,0,0,0,.95,.04)
  }
  batch(p)
  return p
 })
 const seal=group(actors,bonus.x,bonus.y+1,bonus.z)
 box(seal,0xffc248,0,0,0,1.18,1.18,.21)
 sign(seal,'印',0,0,.12,1.05,1.05,'#be2939','#fff1c2')
 const exit=group(actors,gate.x,gate.y,gate.z)
 const beacon=group(exit,0,1.62,0)
 const glow=new T.MeshBasicMaterial({color:0x90faff})
 ring(beacon,0x15467d,0,0,0,1.91,.24)
 ring(beacon,glow,0,0,.16,1.85,.104)
 const spinner=group(beacon)
 for(let k=0;k<8;k++){
  const a=Math.PI*k/4
  box(spinner,0xffba23,2.12*Math.cos(a),2.12*Math.sin(a),0,.32,.42,.4).rotation.z=a
 }
 batch(spinner)
 const exitPlate=sign(exit,level.next,0,4.29,0,4.1,1,'#073967','#fff4ae')
 if(!state.flying&&!water)cyl(exit,0x165892,0,.05,0,2.13,2.34,.24,32)
 const coreShip=id===8?makeHero('ship'):null
 const cell=group(exit)
 if(coreShip){
  exit.add(coreShip.root)
  coreShip.root.position.set(0,.35,0)
  coreShip.root.rotation.y=-.73
  orb(cell,new T.MeshBasicMaterial({color:0xfff4a0}),0,0,0,.4,.4,.4)
  for(let j=0;j<3;j++)ring(cell,0xff9014,0,0,0,.57,.046).rotation.set(.76,j*2,0)
 }
 const threats3=threats.map(()=>{
  const g=group(actors)
  if(water){
   for(let i=0;i<5;i++){
    const o=ring(g,i%2?0xf2fafa:0x075198,0,.04+i*.043,0,.35+i*.26,.092)
    o.rotation.set(1.57,0,.351*i)
    o.scale.x=.82
   }
  }else if(fight){
   orb(g,0x643fd4,0,.84,0,1,.89,.78)
   orb(g,0x1c2352,0,.85,.46,.87,.57,.43)
   for(const s of [-1,1]){
    orb(g,0xffd65a,s*.31,.91,.856,.18,.27,.049).rotation.z=s*-.24
    cyl(g,0xff7062,s*.64,1.59,0,.023,.265,.69,8).rotation.z=-s*.53
    orb(g,0x683cc7,s*.82,.31,.22,.34,.32,.37)
    orb(g,0xfa5873,s*1.04,.78,.162,.29,.38,.29)
   }
  }else{
   mesh(g,new T.IcosahedronGeometry(.77,1),id===9?0x815f85:0xf85c42,0,.8,0)
   ring(g,0xffbc28,0,.84,0,.79,.11).rotation.x=Math.PI/2
   for(const s of [-1,1]){
    orb(g,0x272649,s*.24,.89,.7,.092,.17,.091)
    orb(g,0x352030,s*.24,1.11,.722,.231,.053,.076).rotation.z=.3*s
   }
  }
  batch(g)
  return g
 })
 actors.traverse(m=>{if(m.isMesh&&!m.material.map)m.castShadow=m.receiveShadow=true})
 const shade=new T.MeshBasicMaterial({color:0x182049,transparent:true,opacity:.26,depthWrite:false})
 const shadow=mesh(scene,new T.CircleGeometry(1,32),shade)
 shadow.rotation.x=-Math.PI/2
 const wave=ring(scene,new T.MeshBasicMaterial({color:0x77ffff,transparent:true}),0,0,0,1,.05)
 wave.rotation.x=-Math.PI/2
 let at=-10,waveAt=-10
 const particles=[]
 for(let i=0;i<20;i++){
  const o=mesh(scene,shape('spark',()=>new T.OctahedronGeometry(1)),new T.MeshBasicMaterial({color:0xffdd66}))
  particles.push(o)
 }
 const origin=new T.Vector3()
 function effect(kind,obj){
  if(kind==='wave'){
   waveAt=state.time
   wave.position.set(obj.x,obj.y+.46,obj.z)
  }
  if(!['get','bonus','win','hurt','hit','flap','air','paddle'].includes(kind))return
  at=state.time;origin.set(obj.x,obj.y+.94,obj.z)
  particles.forEach((m,i)=>m.material.color.set(kind==='hurt'?0xff5644:['paddle','air'].includes(kind)?0x73ecff:i%2?0xfff4ab:0xffa800))
 }
 function draw(t,portrait,launch){
  const p=hero,clock=state.time
  const rising=launch>0,assembled=coreShip&&rising
  bird.root.visible=!assembled
  bird.root.position.set(p.x,p.y,p.z)
  bird.root.rotation.y=portrait?Math.PI-.57+Math.sin(t*.65)*.15:p.yaw
  bird.root.scale.setScalar(p.inv>0?.94+.06*Math.cos(clock*22):1)
  bird.animate(t,p.speed,!p.ground&&!state.flying,p.action)
  const y=floorAt(level,p.x,p.z,p.y+.29)
  shadow.position.set(p.x,Math.max(y,-1.5)+.065,p.z)
  shadow.scale.set(.74,.59,1)
  shade.opacity=.29/(1+.18*Math.max(0,p.y-y))
  shadow.visible=!assembled&&id!==9
  for(const [i,q] of drops.entries()){
   const m=threats[i]
   q.visible=!gems[i].got
   q.position.y=gems[i].y+(fight?2.8:1.14)+.13*Math.sin(t*2.63+i)
   q.rotation.y=state.flying?0:.45*Math.sin(t*2+i)
   if(fight){
    q.position.x=m.x;q.position.z=m.z
    q.scale.setScalar(.58)
   }
  }
  seal.visible=!bonus.got&&!portrait
  seal.rotation.y=Math.sin(t*2)*.75
  seal.position.y=bonus.y+1+Math.sin(t*3)*.15
  spinner.rotation.z=t*(state.ready?1:.13)
  glow.color.set(state.ready?0x51ff9f:0x6094b0)
  exitPlate.visible=state.ready&&!rising
  if(coreShip){
   const seated=clamp(launch/.36,0,1),lift=Math.max(0,(launch-.36)/.64)
   cell.visible=seated<1
   cell.position.set((seated-1)*2.65,1.05+Math.sin(Math.PI*seated)*1.46,.54)
   cell.rotation.set(t,t*3,0)
   cell.scale.setScalar(1-Math.pow(seated,5))
   coreShip.animate(t,rising?1:0,true,rising?1:0)
   coreShip.root.position.y=.38+lift*lift*16+.1*Math.sin(t*2)
   coreShip.root.rotation.y=-.73+Math.min(1,launch*3)*.73
   coreShip.root.rotation.x=lift*1.32
  }
  for(const [i,g] of threats3.entries()){
   const m=threats[i]
   g.visible=m.hp>0
   g.position.set(m.x,m.y+(water?0:.1+.14*Math.sin(t*5+i)),m.z)
   g.rotation.y=water?t*3:Math.sin(t*3)*.49
   g.scale.setScalar(m.hit>0?.72:1)
  }
  const waveTime=clamp((clock-waveAt)/.39,0,1)
  wave.visible=fight&&waveTime<1
  wave.scale.setScalar(.4+4*waveTime)
  wave.material.opacity=1-waveTime
  for(const [i,o] of particles.entries()){
   const age=clock-at
   o.visible=age<.66
   if(!o.visible)continue
   const r=age*(2+i%4)
   o.position.set(origin.x+Math.cos(i*2.4)*r,origin.y+age*(4+i%5)-age*age*10,origin.z+Math.sin(i*2.4)*r)
   o.scale.setScalar((.66-age)*.23)
  }
 }
 return {draw,effect}
}
