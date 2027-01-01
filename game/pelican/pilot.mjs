import {summitPilot} from './summit-pilot.mjs'
import {tidesPilot} from './tides-pilot.mjs'
import {reactorPilot} from './reactor-pilot.mjs'

// Verification only, never bundled. Drives the same controls in the node
// simulation and the browser. It can read positions but cannot change state.
export function steer(s,goal,aHeld,bHeld){
 const {hero:p,level:{quest,mode}}=s
 const pilot=['bloom','kite','lantern'].includes(quest)?summitPilot:
  ['rescue','slalom','flock'].includes(quest)?tidesPilot:reactorPilot
 const controls=pilot(s,goal,aHeld,bHeld)
 if(controls)return controls
 const i=s.gems.indexOf(goal)
 const m=mode==='fight'&&s.threats[i]
 const target=m||goal
 const x=target.x-p.x,z=target.z-p.z,y=target.y-p.y,d=Math.hypot(x,z)
 const stop=m&&d<3
 const key=delta=>stop||Math.abs(delta)<.42?0:Math.sign(delta)
 let a=false,b=false
 if(s.orbit)a=s.orbitTime>.73&&!aHeld
 else if(s.flying){a=y>.36;b=y<-.36}
 else if(mode==='fight'){
  b=!!m&&d<4
  a=!!s.wave&&!s.wave.passed&&s.wave.warning<.06
 }else if(mode==='kayak')a=true
 else{
  const settle=i>=0&&['bloom','lantern','circuit'].includes(quest)&&d<1.5&&Math.abs(y)<.44
  const jump=p.ground||p.jumps===1&&p.vy<1&&y>.55
  a=!(settle&&quest!=='bloom')&&(!jump||!aHeld)
  if(i>=0&&!bHeld)b=quest==='flock'?d<2.8:settle&&p.ground&&quest!=='bloom'
 }
 // To clear a slalom gate we have to cross the plane, not just touch it.
 const boat=mode==='kayak'&&i>=0
 const aim=boat&&Math.abs(z)<2.5&&Math.abs(x)>1.8?0:boat&&Math.abs(z)<1?Math.sign(z)||-1:key(z)
 return {x:key(x),z:aim,a,b}
}

export function itinerary(s){
 const {quest}=s.level
 const [a,b,c]=s.gems,red=s.bonus
 return ({
  bloom:[a,red,b,c],
  kite:[a,b,red,c],
  rescue:[s.bubbles[0],a,s.bubbles[1],red,b],
  lantern:[a,b,red,c],
  slalom:[a,b,red,c],
  hoist:[a,red,b],
  echo:[a,b,c,red],
  flock:[a,b,red],
  circuit:[a,b,red,c],
  orbit:[a,red,b]
 })[quest].concat(s.gate)
}

// Steer toward each launch line using discrete taps and the current velocity.
export function runPilot(s){
 const {c}=s
 const g=c.hoops.find(h=>!h.passed)
 let x=g?.x||0,y=g?.y||3
 const obstacle=c.blocks.find(o=>!o.passed&&o.d-s.d<32)
 if(c.air&&obstacle&&['crane','rock'].includes(obstacle.kind)&&Math.abs(obstacle.x-x)<3)
  x=obstacle.x>=0?-3.6:3.6
 const dx=x-s.x-s.vx*(c.slide?.142:.1),dy=y-s.y-s.vy*.12
 return {x:Math.abs(dx)<.22?0:Math.sign(dx),z:0,
  a:c.air?dy>.3:!!obstacle&&obstacle.d-s.d<7.4&&Math.abs(obstacle.x-s.x)<2.8&&s.ground,
  b:c.air&&dy<-.3}
}
