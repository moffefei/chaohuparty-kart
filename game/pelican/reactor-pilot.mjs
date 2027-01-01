// Test driver only. The actuator keys obey the same edges as player input.
export function reactorPilot(s,goal,aHeld,bHeld){
 const p=s.hero,target=s.cargo?.basket||s.coil||s.sail
 if(!target)return null
 const key=v=>Math.abs(v)<.46?0:Math.sign(v)
 const x=key(target.x-p.x),z=key(target.z-p.z),y=target.y+(s.cargo&&!s.cargo.above?1.4:0)-p.y
 if(s.coil)return {x,z,a:p.ground&&!aHeld,b:false}
 return {x,z,a:y>.38,b:y<-.22}
}
