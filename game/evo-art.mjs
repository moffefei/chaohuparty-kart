// Three reusable roadside sets span the visible part of the first sector.
// Batch in local coordinates, then attach each assembly to the road or kart.
let evoKit
function makeEvoKit(){
 const roadKit=group(world),bodyKit=group(kart)
 const ice=paint(0x6ff8ff,false),amber=paint(0xffb11e,false),light=paint(white,false)
 const graphite=new T.MeshStandardMaterial({color:0x132849,metalness:.48,roughness:.25})
 const ceramic=new T.MeshStandardMaterial({color:0xfafcff,metalness:.18,roughness:.23})
 const arc=new T.TorusGeometry(1,.048,8,48)
 const halo=texture((c,w)=>{
  const a=w/2,g=c.createRadialGradient(a,a,0,a,a,a)
  g.addColorStop(0,'#fff');g.addColorStop(.32,'#ffffff8e');g.addColorStop(1,'#ffffff00')
  c.fillStyle=g;c.fillRect(0,0,w,w)
 },128,128,true)
 halo.blending=T.AdditiveBlending
 const labels=months.map(({month})=>{
  const title=pitMonths.includes(month)?'技能装配 · 收卡':'知识补给 · 收卡'
  const pit=pitMonths.includes(month),color=pit?'#ffb01b':'#60f5ff'
  const number=String(month).padStart(2,'0')
  const sign=texture((c,w,h)=>{
   c.fillStyle='#081e49';c.fillRect(0,0,w,h)
   c.fillStyle=color;c.beginPath()
   c.moveTo(0,0);c.lineTo(202,0);c.lineTo(166,h);c.lineTo(0,h);c.fill()
   c.textBaseline='middle';c.fillStyle='#071d49'
   c.font='italic 900 91px Arial';c.fillText(number,15,84)
   c.font='bold 46px sans-serif';c.fillText('月',119,91)
   c.fillStyle='#fff';c.font='bold 76px "PingFang SC",sans-serif'
   c.fillText(title,218,84,625)
   for(let j=0;j<3;j++)for(let k=0;k<5;k++)if((j+k)%2===0){
    c.fillStyle=k===2?color:'#fff';c.fillRect(891+j*18,35+k*18,18,18)
   }
  },960,160)
  const face=texture((c,w,h)=>{
   const gilded='#ffe398'
   const enamel=c.createLinearGradient(0,0,w,h)
   const dyes=pit?['#743502','#ffc244','#a35300','#ffb42f','#723400']:['#06184c','#0768dd','#002679','#0551b0','#071335']
   dyes.forEach((v,i)=>enamel.addColorStop(i/4,v))
   c.fillStyle=enamel;c.fillRect(0,0,w,h)
   c.fillStyle='#ffffff22'
   c.fill(new Path2D('M0 110 L200 0 H245 L0 138 Z M0 144 L256 0 V6 L0 150 Z'))
   c.lineWidth=6;c.strokeStyle=gilded;c.strokeRect(4,4,w-8,h-8)
   c.strokeStyle=pit?'#fff3b4':'#81efff';c.lineWidth=2;c.strokeRect(13,13,w-26,h-26)
   c.translate(w/2,h/2)
   for(const x of [-1,1])for(const y of [-1,1]){
    c.save();c.scale(x,y);c.fillStyle=gilded
    c.fill(new Path2D('M118 182 L68 182 L93 170 L106 170 L106 154 L118 129 Z'))
    c.restore()
   }
   const diamond=new Path2D('M0 -150 L111 0 L0 150 L-111 0 Z')
   c.fillStyle=pit?'#b95700':'#0038ac';c.fill(diamond)
   c.strokeStyle=pit?'#fff4b4':'#61f5ff';c.lineWidth=5;c.stroke(diamond)
   c.fillStyle=gilded
   c.fill(new Path2D('M-3 -114 L21 -114 L4 -88 L19 -88 L-14 -57 L-5 -80 L-20 -80 Z'))
   c.textAlign='center';c.textBaseline='middle';c.font='italic 900 152px Arial'
   c.shadowColor='#001243';c.shadowBlur=5;c.shadowOffsetY=6
   c.fillStyle='#fff';c.fillText(number,-6,9,198)
   c.shadowBlur=c.shadowOffsetY=0;c.fillStyle=gilded
   c.font='900 31px Arial';c.fillText('2026',0,82)
  },256,384)
  return {sign,face,accent:pit?amber:ice}
 })
 const trim=new T.MeshStandardMaterial({color:0xffc555,metalness:.54,roughness:.23})
 const backing=new RoundedBoxGeometry(1.72,2.58,.156,2,.077)
 // Slanted stripes run around a low pressure plate, below the kart floor.
 const stripes=texture((c,w,h)=>{
  c.fillStyle='#101828';c.fillRect(0,0,w,h)
  c.fillStyle='#ffbf22'
  for(let j=-2;j<18;j++){
   const x=j*w/16
   c.beginPath();c.moveTo(x,0);c.lineTo(x+16,0);c.lineTo(x-6,h);c.lineTo(x-22,h);c.fill()
  }
 },512,48)
 const tyreBand=new T.CylinderGeometry(1.42,1.53,.109,48,1,true)
 const warning=texture((c,w)=>{
  c.translate(w/2,w/2)
  c.fillStyle='#0a2045';c.fillRect(-256,-256,512,512)
  for(let j=0;j<24;j++){
   c.rotate(TAU/24)
   c.fillStyle='#ffc91e';c.fill(new Path2D('M-46 -258 L-13 -258 L30 -189 L3 -189 Z'))
  }
  c.strokeStyle='#ffb01b';c.lineWidth=8;c.beginPath();c.arc(0,0,176,0,TAU);c.stroke()
  c.fillStyle='#ffb01b';c.fill(new Path2D('M0 -141 L134 89 L-134 89 Z'))
  c.fillStyle='#10182d';c.fillRect(-13,-63,26,77);c.fillRect(-13,34,26,26)
 },512,512)
 const plateTop=new T.CircleGeometry(1.42,48)
 const plateGlow=halo.clone();plateGlow.color.setHex(0xffa41c)
 const floorGlow=plateGlow.clone();floorGlow.opacity=.29
 function portal(){
  const root=group(roadKit),frame=group(root)
  // Keep the whole beam above the chase camera after the road widening.
  const signY=9.8,postY=signY-2.6
  box(frame,graphite,0,signY,0,10.35,1.84,.28)
  for(const h of [-1,1]){
   const x=h*roadOffset(6.49)
   box(frame,graphite,x,postY/2,0,.22,postY,.29)
   rod(frame,graphite,[x,postY-.04,0],[h*5.08,signY,0],.14)
   box(frame,metal,x,.58,0,.44,1.14,.64)
   for(let j=0;j<3;j++)box(frame,light,x,1.35+j*.41,.155,.175,.21,.04)
   box(frame,blue,x,.65,.35,.41,.65,.08)
  }
  batch(frame)
  const board=mesh(root,plane,light,0,signY,.151,10.1,1.685,1)
  const rail=box(root,ice,0,signY-.94,0,10.15,.09,.29)
  const target=group(root)
  const card=group(target)
  mesh(card,backing,trim,0,0,0,1,1,1)
  const number=mesh(card,plane,light,0,0,.083,1.55,2.33,1)
  const aura=mesh(card,plane,plateGlow,0,0,-.118,3.24,4.45,1)
  const shine=mesh(card,plane,halo,0,0,.09,.41,.38,1)
  const plate=group(target)
  mesh(plate,tyreBand,stripes,0,.099,0,1,1,1)
  mesh(plate,plateTop,warning,0,.156,0,1,1,1).rotation.x=-pi/2
  mesh(plate,arc,amber,0,.134,0,1.45,1.45,.73).rotation.x=-pi/2
  mesh(plate,arc,amber,0,.298,0,.88,.88,.56).rotation.x=-pi/2
  shade(plate,0,.042,0,3.76,3.76)
  mesh(plate,plane,floorGlow,0,.165,0,4.55,4.55,1).rotation.x=-pi/2
  batch(plate)
  const arrows=group(target)
  for(const h of [-1,1]){
   box(arrows,ice,h*.28,4.43,.04,.72,.19,.18).rotation.z=h*.55
   for(let j=0;j<3;j++){
    box(arrows,ice,h*.57,.056,2.22+j*1.44,1.32,.02,.27).rotation.y=h*-.56
   }
  }
  batch(arrows)
  return {root,target,card,shine,setGate(g){
   locate(root,g.d)
   // Raise the gantry inside the drone corridor. Keep the monthly target
   // on the selected lane, reachable on the ground or in the air.
   const extra=droneLanes.some(a=>g.d>=a.d&&g.d<=a.d+a.span+12)?7:0
   frame.scale.y=1+extra/signY
   board.position.y=signY+extra;rail.position.y=signY+extra-.94
   const l=labels[g.month-1]
   board.material=l.sign;number.material=l.face
   rail.material=arrows.children[0].material=l.accent
   aura.material=l.accent===amber?plateGlow:halo
  }}
 }
 const portals=Array.from({length:3},portal)
 // Compact ducted-fan companion, with its own eye and underside thruster.
 const drone=group(bodyKit)
 round(drone,ceramic,0,0,0,.805,.613,.61,.23)
 round(drone,graphite,0,.012,.178,.752,.447,.34,.16)
 cylinder(drone,metal,0,.303,0,.086,.12)
 orb(drone,amber,0,.404,0,.088,.088,.088)
 cylinder(drone,graphite,0,-.299,0,.161,.116)
 cylinder(drone,ice,0,-.37,0,.14,.044)
 for(const h of [-1,1]){
  orb(drone,ice,h*.152,.034,.348,.052,.101,.025)
  cylinder(drone,graphite,h*.478,-.02,0,.083,.25,'x')
  cylinder(drone,metal,h*.597,0,0,.165,.103)
  cylinder(drone,ice,h*.597,.062,0,.134,.03)
  orb(drone,graphite,h*.597,.091,0,.067,.062,.067)
  mesh(drone,arc,ceramic,h*.597,.084,0,.187,.187,.38).rotation.x=-pi/2
  box(drone,amber,h*.334,-.136,.278,.078,.051,.077)
 }
 batch(drone)
 const trail=mesh(drone,plane,halo,0,-.58,0,.58,1.08,1)
 // The sweep tracks the same forward range as the hazard check.
 const radar=group(bodyKit)
 for(const h of [-1,1]){
  box(radar,graphite,h*.97,1.02,1.512,.385,.28,.284)
  cylinder(radar,metal,h*.97,1.022,1.677,.136,.082,'z')
  cylinder(radar,ice,h*.97,1.022,1.732,.111,.035,'z')
  cylinder(radar,graphite,h*.97,1.022,1.758,.056,.031,'z')
 }
 batch(radar)
 const scanMap=texture((c,w)=>{
  for(let j=0;j<3;j++){
   c.beginPath();c.ellipse(w/2,400+j*78,333,298,0,pi,TAU)
   c.lineWidth=13-j*3;c.strokeStyle=['#cdffff','#58edffbc','#38deff91'][j];c.stroke()
   if(j===0){
    const beam=c.createLinearGradient(0,102,0,395)
    beam.addColorStop(0,'#3ffeff81');beam.addColorStop(1,'#02dfff00')
    c.fillStyle=beam;c.fill()
   }
  }
 },512,512,true)
 const scan=group(roadKit)
 mesh(scan,plane,scanMap,0,0,0,roadOffset(11.6),7.8,1).rotation.x=-pi/2
 const wings=group(bodyKit),jets=group(bodyKit)
 const taper=new T.ConeGeometry(1,1,20)
 const plume=texture((c,w,h)=>{
  const fire=c.createLinearGradient(0,h,0,0)
  fire.addColorStop(0,'#fff');fire.addColorStop(.23,'#fff996')
  fire.addColorStop(.48,'#ffc62fee');fire.addColorStop(.8,'#ff620087')
  fire.addColorStop(1,'#ff620000');c.fillStyle=fire;c.fillRect(0,0,w,h)
 },16,128,true)
 plume.blending=T.AdditiveBlending
 for(const h of [-1,1]){
  box(wings,graphite,h*1.44,1.405,1.35,.69,.154,.38).rotation.z=h*.18
  box(wings,amber,h*1.44,1.46,1.547,.705,.073,.043).rotation.z=h*.18
  box(wings,ceramic,h*1.747,1.55,1.339,.126,.396,.484).rotation.z=-h*.27
  cylinder(wings,metal,h*1.433,1.29,1.364,.206,.737,'z')
  cylinder(wings,graphite,h*1.433,1.29,1.758,.178,.084,'z')
  cylinder(wings,amber,h*1.433,1.29,1.818,.126,.05,'z')
  mesh(jets,taper,plume,h*1.433,1.29,.87,.213,1.74,.213).rotation.x=pi/2
  mesh(jets,taper,plume,h*1.433,1.29,.48,.147,.96,.147).rotation.x=pi/2
  mesh(jets,plane,halo,h*1.433,1.29,.106,.94,.94,1)
 }
 batch(wings);batch(jets);jets.position.z=1.835
 return {roadKit,bodyKit,portals,drone,trail,radar,scan,wings,jets}
}
export function evoArt(run,s,time){
 if(!run&&!evoKit)return
 evoKit??=makeEvoKit()
 const {roadKit,bodyKit,portals,drone,trail,radar,scan,wings,jets}=evoKit
 roadKit.visible=bodyKit.visible=!!run&&state.running
 if(!roadKit.visible)return
 const t=reduce?0:time
 let n=0
 for(const gate of run.gates){
  const gap=gate.d-s
  if(gap< -10||gap>141)continue
  const p=portals[n++]
  if(p.gate!==gate){p.gate=gate;p.setGate(gate)}
  p.root.visible=true
  // The April card follows the player's route, once, in either direction.
  const f=state.detour
  const lift=f&&gate.d>f.start&&gate.d<f.end?shorePose(f,gate.d):null
  const carried=state.drone&&gate.d<=state.lastDrone.d+state.lastDrone.span
  p.target.position.set(roadOffset(gate.x+(lift?.x||0)),carried?state.jumpHeight:lift?.y||0,0)
  p.target.visible=!gate.passed&&!gate.taken&&gap>0
  p.card.position.y=1.95+.081*Math.sin(t*3)
  p.card.rotation.set(-.093,.22*Math.sin(t*2.6),-.051)
  p.card.scale.setScalar(state.cockpit&&!state.drone?clamp((gap-1.1)*.28,0,1):1)
  p.shine.position.set(.763,1.15*Math.sin(t*2.6+gate.month),.09)
 }
 for(;n<portals.length;n++)portals[n].root.visible=false
 const live=run.active>0
 drone.visible=run.gear[0]&&!state.cockpit&&!state.drone
 drone.position.set(1.37+.083*Math.sin(t*2),2.24+.083*Math.cos(t*4),.92)
 drone.rotation.set(-.24,-.18,state.steer*.19)
 trail.visible=live
 radar.visible=run.gear[1]
 scan.visible=live&&radar.visible
 if(scan.visible)locate(scan,s+(reduce?8:3+13*((t*1.2)%1)),0,.077)
 wings.visible=run.gear[2]
 jets.visible=live&&wings.visible
 jets.scale.z=1+.12*Math.cos(t*24)
}
