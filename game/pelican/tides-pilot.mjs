// Keyboard-only validation for nets, wave launches, lock and tandem flight.
export function tidesPilot(s,goal,aHeld,bHeld){
 const p=s.hero,q=s.level.quest,i=s.gems.indexOf(goal)
 if(q==='rescue'&&s.tied){
  return {x:0,z:0,a:s.tied.dir>0,b:s.tied.dir<0}
 }
 if(q==='slalom'&&i===1&&!s.lock.open&&Math.hypot(goal.x-p.x,goal.z-p.z)<3.12){
  return {x:0,z:0,a:false,b:true}
 }
 if(q==='flock'&&i===1&&!s.glide.landed){
  if(s.glide.active){
   const dx=s.roost.x-p.x
   return {x:Math.abs(dx)<.55?0:Math.sign(dx),z:0,a:false,b:false}
  }
  const x=s.perch.x-p.x,z=s.perch.z-p.z
  const near=Math.hypot(x,z)<1.4&&Math.abs(s.perch.y-p.y)<2
  const jump=p.ground||p.jumps===1&&p.vy<1&&s.perch.y-p.y>.55
  return {x:Math.abs(x)<.35?0:Math.sign(x),z:Math.abs(z)<.4?0:Math.sign(z),
   a:!near&&(!jump||!aHeld),b:near&&!bHeld}
 }
 return null
}
