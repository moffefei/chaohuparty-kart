// Test driver for the ascent, kite line and lantern timing puzzle.
export function summitPilot(s,goal,aHeld,bHeld){
 const {hero:p,level:{quest}}=s
 const key=v=>Math.abs(v)<.42?0:Math.sign(v)
 let x=key(goal.x-p.x),z=key(goal.z-p.z)
 const dy=goal.y-p.y,d=Math.hypot(p.x-goal.x,p.z-goal.z)
 if(quest==='bloom'){
  const a=p.ground?!aHeld:true
  return {x,z,a,b:false}
 }
 if(quest==='kite'){
  return {x,z,a:p.ground&&!aHeld,b:!s.ready&&(dy>.15||!s.tether)}
 }
 if(quest==='lantern'){
  // Turn onto the second bridge before cutting across to the seal.
  if(goal===s.bonus&&p.z> -14.6)return {x:key(-4.5-p.x),z:-1,a:false,b:false}
  const inReach=d<1.65&&Math.abs(dy)<.66
  return {x,z,a:!inReach&&(p.ground?!aHeld:true),b:s.gems.includes(goal)&&inReach&&s.aligned&&!bHeld}
 }
}
