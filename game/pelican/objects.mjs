function objects(scene,id,state){
 const {bonus,gate,hero,threats,level}=state
 const fight=id===6,water=id===4
 const actors=group(scene)
 const bird=makeHero(level.mode)
 actors.add(bird.root)
 const props=group(actors)
 const drawProps=(id<5?lakeProps:cityProps)(props,id,state)
 const drawQuest=([0,1,3].includes(id)?summitScene:[2,4,7].includes(id)?tidesScene:reactorScene)(props,id,state)
 const seal=group(actors,bonus.x,bonus.y+1,bonus.z)
 const jade=group(seal)
 box(jade,0xffc248,0,0,0,1.18,1.18,.21)
 box(jade,0x761811,0,0,-.096,1.02,1.02,.158)
 ring(jade,0xffd777,0,.689,0,.148,.041)
 for(let i=-2;i<=2;i++)bar(jade,0xe33016,[0,-.675,0],[i*.065,-1.046,0],.034)
 orb(jade,0xffc735,0,-.683,0,.123,.147,.115)
 batch(jade)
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
 const prize=feather(exit)
 prize.position.set(0,1.64,.22)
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
 const threats3=threats.map((_,i)=>hazard(actors,id,i))
 actors.traverse(m=>{if(m.isMesh&&!m.material.map)m.castShadow=m.receiveShadow=true})
 const shade=new T.MeshBasicMaterial({map:contactMap(),color:0x171638,transparent:true,opacity:.4,depthWrite:false})
 const shadow=mesh(scene,new T.PlaneGeometry(2,2),shade)
 shadow.rotation.x=-Math.PI/2
 const wave=ring(scene,new T.MeshBasicMaterial({color:0x77ffff,transparent:true}),0,0,0,1,.05)
 wave.rotation.x=-Math.PI/2
 let at=-10,waveAt=-10
 const particles=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),20)
 const spark=new T.Matrix4(),sparkColor=new T.Color()
 particles.frustumCulled=false
 particles.instanceMatrix.setUsage(T.DynamicDrawUsage)
 scene.add(particles)
 const origin=new T.Vector3()
 function effect(kind,obj){
  if(kind==='wave'){
   waveAt=state.time
   wave.position.set(obj.x,obj.y+.46,obj.z)
  }
  if(!['get','bonus','win','hurt','hit','flap','air','paddle'].includes(kind))return
  at=state.time;origin.set(obj.x,obj.y+.94,obj.z)
  for(let i=0;i<particles.count;i++){
   const color=kind==='hurt'?0xff5644:['paddle','air'].includes(kind)?0x73ecff:i%2?0xfff4ab:0xffa800
   particles.setColorAt(i,sparkColor.set(color))
  }
  particles.instanceColor.needsUpdate=true
 }
 function draw(t,portrait,launch){
  const p=hero,clock=state.time
  const rising=launch>0,assembled=coreShip&&rising
  bird.root.visible=!assembled
  bird.root.position.set(p.x,p.y,p.z)
  bird.root.rotation.y=portrait?-.44+Math.sin(t*.65)*.085:p.yaw
  bird.root.scale.setScalar(p.inv>0?.94+.06*Math.cos(clock*22):1)
  bird.animate(t,p.speed,!p.ground&&!state.flying,p.action)
  const y=Math.max(floorAt(level,p.x,p.z,p.y+.29),state.extraFloor?.(p.x,p.z)??-8)
  shadow.position.set(p.x,Math.max(y,-1.5)+.096,p.z)
  shadow.scale.set(water?1.08:1.01,water?1.8:.88,1)
  shade.opacity=.58/(1+.6*Math.max(0,p.y-y))
  shadow.visible=!assembled&&id!==9
  props.visible=!portrait
  exit.visible=!portrait&&(id!==9||state.ready&&!state.blockExit)
  if(!portrait){drawProps(t);drawQuest(t)}
  seal.visible=!bonus.got&&!portrait
  seal.rotation.y=Math.sin(t*2)*.75
  seal.position.y=bonus.y+1.25+Math.sin(t*3)*.15
  spinner.rotation.z=t*(state.ready?1:.13)
  glow.color.set(state.ready&&!state.blockExit?0x51ff9f:0x6094b0)
  exitPlate.visible=state.ready&&!state.blockExit&&!rising
  prize.visible=state.ready&&!state.blockExit&&state.gold&&!rising
  prize.position.y=coreShip?2.94:1.64
  prize.rotation.y=reduced.matches?0:.5*Math.sin(t*2)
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
  for(const [i,model] of threats3.entries()){
   const g=model.root
   const m=threats[i]
   g.visible=m.hp>0&&!portrait
   if(!g.visible)continue
   const elevation=clock?m.y:m.h??Math.max(0,floorAt(level,m.x,m.z))
   g.position.set(m.x,elevation+(water?0:.1+.14*Math.sin(t*5+i)),m.z)
   model.move(t)
   g.scale.setScalar(m.hit>0?.72:1)
  }
  const waveTime=clamp((clock-waveAt)/.39,0,1)
  wave.visible=fight&&waveTime<1
  wave.scale.setScalar(.4+4*waveTime)
  wave.material.opacity=1-waveTime
  const age=clock-at
  particles.visible=age<.66&&!reduced.matches
  if(particles.visible){
   const size=(.66-age)*.23
   for(let i=0;i<particles.count;i++){
    const r=age*(2+i%4)
    spark.makeScale(size,size,size)
    spark.setPosition(origin.x+Math.cos(i*2.4)*r,origin.y+age*(4+i%5)-age*age*10,origin.z+Math.sin(i*2.4)*r)
    particles.setMatrixAt(i,spark)
   }
   particles.instanceMatrix.needsUpdate=true
  }
 }
 return {draw,effect}
}
