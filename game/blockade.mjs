// One reusable set per scene. Anchor the gull to a shoulder of the road,
// and let the grenade leave the animated wing at its real release point.
let roadCrew
function makeBlockade(){
 const root=group(world),lift=group(root),base=group(lift)
 const dark=new T.MeshStandardMaterial({color:0x12203a,metalness:.31,roughness:.31})
 const red=new T.MeshStandardMaterial({color:0xe31a10,roughness:.23,metalness:.19})
 const amber=paint(0xffac23,false),ivory=paint(0xfffae9,false)
 const hot=paint(0xff3422,false)
 cylinder(base,dark,0,.45,0,1.57,.9)
 cylinder(base,amber,0,.92,0,1.57,.2)
 cylinder(base,metal,0,1.1,0,1.54,.16)
 for(let i=0;i<16;i++){
  const r=group(base);r.rotation.y=TAU*i/16
  box(r,amber,0,.48,1.565,.25,.69,.041).rotation.z=-.47
 }
 box(base,navy,0,.84,1.63,4.14,1.13,.14)
 mesh(base,plane,plates.claude,0,.84,1.707,3.94,.985,1)
 batch(base)
 const gull=makeMarshalGull(lift)
 const bomb=group(root),shell=group(bomb)
 // Oversized red cutoff button, with enamel safety stripes and a luminous minus.
 cylinder(shell,dark,0,-.28,0,.74,.38)
 cylinder(shell,amber,0,-.15,0,.81,.29)
 for(let i=0;i<16;i++){
  const a=group(shell);a.rotation.y=i*pi/8
  box(a,dark,0,-.14,.808,.143,.32,.027).rotation.z=-.45
 }
 cylinder(shell,metal,0,.046,0,.72,.14)
 cylinder(shell,red,0,.24,0,.65,.34)
 orb(shell,red,0,.42,0,.66,.23,.66)
 ring(shell,hot,0,.32,0,.648,.037).rotation.x=pi/2
 ring(shell,ivory,0,.557,0,.502,.044).rotation.x=pi/2
 box(shell,ivory,0,.655,0,.712,.039,.135)
 cylinder(shell,dark,0,-.475,0,.56,.065)
 mesh(shell,plane,badges.claude,0,-.516,0,.75,.75,1).rotation.x=pi/2
 batch(shell)
 const spot=group(root)
 const ringMat=texture((c,w)=>{
  c.translate(w/2,w/2)
  function band(r,width,color){
   c.beginPath();c.arc(0,0,r,0,TAU);c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  band(219,58,'#311823fa')
  c.setLineDash([33,24])
  band(219,37,'#ffc13a')
  c.setLineDash([])
  band(92,184,'#dc2216dc')
  band(163,14,'#fffedc')
  c.fillStyle='#fffeee';c.fillRect(-117,-27,234,54)
 },512,512,true)
 mesh(spot,plane,ringMat,0,.105,0,3.91,7.35,1).rotation.x=-pi/2
 spot.scale.x=roadOffset(1)
 const focus=group(spot)
 ring(focus,ivory,0,.128,0,1.9,.042).rotation.x=pi/2
 for(const h of [-1,1]){
  const rail=group(spot,h*1.91,0)
  box(rail,hot,0,.17,0,.088,.115,6.85)
  for(let j=-1;j<=1;j++){
   const a=box(rail,amber,0,.3,j*2.61,.15,.54,.16)
   a.rotation.z=h*.3
  }
 }
 const flash=group(root),pulse=ring(flash,hot,0,.16,0,1,.036)
 pulse.rotation.x=pi/2
 for(let i=0;i<18;i++)mesh(flash,cube,i%3===0?hot:i%3===1?amber:ivory,0,0,0,.12,.14,.46)
 const ribbon=group(root)
 for(let i=0;i<9;i++)mesh(ribbon,ball,i%2?hot:amber,0,0,0,1,1,1)
 return {root,base,lift,gull,bomb,spot,focus,flash,pulse,ribbon,release:V(),end:V()}
}
export function blockadeArt(run){
 const hit=run?.active
 if(!hit){if(roadCrew)roadCrew.root.visible=false;return}
 const kit=roadCrew??=makeBlockade()
 const {root,lift,gull,bomb,spot,focus,flash,pulse,ribbon,release,end}=kit
 root.visible=true
 const {side,age,d,x,elapsed,result}=hit
 const phase=Math.min(1,age/vetoWindup)+clamp((age-vetoWindup)/.47,0,1)
 const f=clamp((age-vetoWindup)/vetoFlight,0,1)
 const rise=reduce?1:T.MathUtils.smootherstep(age,0,.21)
 const height=1.53
 if(kit.hit!==hit){
  kit.hit=hit
  locate(lift,d-17).translateX(side*(clearEdge+2.68))
  lift.rotation.y-=side*.32
  gull.position.y=1.17
  gull.scale.set(-side*height,height,height)
  // Sample the hand at the exact throw pose even after a long render frame.
  poseMarshalGull(gull,1,vetoWindup)
  gull.userData.grip.getWorldPosition(release)
  locate(spot,d,x);locate(flash,d,x)
  end.copy(at(d,x,.81))
 }
 lift.visible=(d-17>state.s-6)&&!result
 lift.position.y=-6.6*(1-rise)
 poseMarshalGull(gull,phase,age)
 spot.visible=!result
 bomb.visible=!result&&(!state.cockpit||d-state.s>3)
 ribbon.visible=!result&&!reduce&&f>0&&f<1
 flash.visible=!!result&&!reduce&&elapsed<.43
 if(!result){
  const trace=(v,q)=>{
   v.lerpVectors(release,end,q)
   v.y+=8.5*q*(1-q)
  }
  if(!f)gull.userData.grip.getWorldPosition(bomb.position)
  else trace(bomb.position,f)
  bomb.rotation.set(1.08+(reduce?0:f*TAU),yaw(d)-side*.31*(1-f),side*.27*(1-f),'YXZ')
  bomb.scale.setScalar(1.19)
  if(ribbon.visible)ribbon.children.forEach((o,i)=>{
   const q=f-.026*(i+1)
   o.visible=q>0
   if(o.visible){trace(o.position,q);o.scale.setScalar(.205-i*.019)}
  })
  focus.scale.set(1,1,1.83).multiplyScalar(reduce?1:1.31-.335*f)
 }else if(flash.visible){
  const q=elapsed/.43
  pulse.material=['shield','radar','immune'].includes(result)?paint(0x00f4ee,false):paint(0xff4023,false)
  pulse.scale.setScalar(.9+q*4.8)
  for(let i=1;i<flash.children.length;i++){
   const o=flash.children[i],a=i*2.4
   o.position.set(Math.cos(a)*q*4.17,.22+q*(1-q)*(5+i%5),Math.sin(a)*q*4.17)
   o.rotation.set(i*q,a,1.6*q)
   o.scale.set(.132,.124,.54).multiplyScalar(1-q)
  }
 }
}
export function blockadeHud(run,driver,token){
 const slot=$('banSignal'),warning=$('warning'),a=run?.active
 const locked=run&&driver.ban>0
 const visible=!!(a||locked)&&driver.running&&!driver.done&&!driver.drone
 slot.hidden=!visible
 warning.hidden=!token||visible||!!driver.drone
 $('game').classList.toggle('lockedOut',!!locked)
 if(!visible)return
 const icon=slot.querySelector('img')
 if(!icon.src){icon.src=assets.icons.claude;icon.alt='Claude'}
 const lane=a?(a.x<0?'左道':a.x>0?'右道':'中道'):''
 const clear=a?.result&&a.result!=='sealed'
 const label=locked?'封杀中':clear?({shield:'护盾挡下封杀弹',radar:'雷达拦截封杀弹',immune:'无敌保护',dodge:'躲过封杀弹'})[a.result]:'达里鸥 · 封杀炸弹'
 const lift=!locked&&!clear&&items.find(o=>o.type==='drone'&&!o.used&&o.d>driver.s&&o.d<a.d&&o.d+o.span>a.d&&o!==driver.lastDrone)
 const tip=locked?'投弹、加速、技能暂停':clear?(a.caught?'波及 '+a.caught+' 名对手':'继续冲刺'):
  lift?(lift.x<0?'左道':lift.x>0?'右道':'中道')+'无人机 · 飞越封锁':
  lane+(Math.abs(driver.x-a.x)<=1.87?'危险 · 快换道':'危险 · 保持距离')
 slot.dataset.kind=locked?'lock':clear?'clear':'alert'
 if($('banLabel').textContent!==label){
  $('banLabel').textContent=label
  $('banLabel').setAttribute('aria-label',locked?'封杀三秒，投弹、加速和技能暂停':clear?label:label+'，避开'+lane)
 }
 const simultaneous=token&&a&&!a.result
 $('banAdvice').textContent=simultaneous?lane+'封锁 · Token 来袭':token?'Token 来袭 · 快换道':tip
 $('banClock').textContent=locked?(Math.ceil(driver.ban*10-1e-8)/10).toFixed(1)+'s':clear?'✓':raceDistance.remaining(driver.s,a.d)+'m'
 slot.style.setProperty('--remain',locked?driver.ban/vetoLock:clear?1:clamp((a.d-driver.s)/60,0,1))
}
