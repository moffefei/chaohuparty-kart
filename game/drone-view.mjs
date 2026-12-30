// These parts follow the rendered vehicle, including when the same kart
// mesh is reused for a different seat in a second split-screen pass.
function carryKart(model,c,time){
 const kit=model.userData
 if(!c.drone){
  if(kit.hoist)kit.hoist.visible=kit.landingShadow.visible=false
  return
 }
 if(!kit.hoist){
  if(!kit.groundShadows){
   kit.groundShadows=[]
   model.traverse(o=>{if(o.material===shadow)kit.groundShadows.push(o)})
  }
  kit.hoist=makeDroneRig(model)
  kit.landingShadow=group(model)
  shade(kit.landingShadow,0,.075,0,4.7,5.1)
 }
 const {height,lift,release,chute}=dronePose(c.drone)
 kit.hoist.visible=true
 poseDroneRig(kit.hoist,time,lift,release,chute)
 for(const o of kit.groundShadows)o.visible=height<.08
 const patch=kit.landingShadow
 patch.visible=height>=.08
 const air=Math.min(1,height*.56)
 model.position.y+=height
 model.rotation.x*=1-air
 if(!reduce){
  model.rotation.z+=air*(.036*Math.sin(time*3.7)-.075*c.steer)
  model.rotation.x+=air*(.026*Math.sin(time*4.8)+.055*chute)
 }
 // The contact patch stays on the road even while the body swings on the cables.
 patch.quaternion.copy(model.quaternion).invert()
 patch.position.set(0,-height/model.scale.y,0).applyQuaternion(patch.quaternion)
 patch.rotateY(yaw(c.s));patch.rotateX(incline(c.s))
 patch.scale.setScalar(1+height*.036)
}

function frameDrone(c,pose){
 const k=pose.frame
 const axis=V(0,1,0),bearing=yaw(c.s)
 const ratio=camera.aspect
 const back=Math.max(9.6,3.55/(ratio*Math.tan(camera.fov*pi/360)))
 // The high three-quarter view separates all six rotors and leaves the
 // dropping kart in front of the lake. Avoid a lateral sweep in reduced motion.
 const side=reduce||splitActive?0:(c.lastDrone.x>0?-1:1)*Math.min(4.85,ratio*4.45)
 const eye=V(side,7.7,back).applyAxisAngle(axis,bearing).add(kart.position)
 const aim=V(0,2.54,-.64).applyAxisAngle(axis,bearing).add(kart.position)
 const old=camera.getWorldDirection(V()).multiplyScalar(camera.position.distanceTo(kart.position)).add(camera.position)
 camera.position.lerp(eye,k)
 camera.lookAt(old.lerp(aim,k))
}

function droneNotice(c,compact=false){
 if(c.drone){
  const f=c.drone,label=dronePose(f).label
  if(f.age>=f.duration*.65&&f.age<f.duration*.94){
   const fork=junctions.find(j=>j.start>c.s&&j.start-c.s<55)
   if(fork)return (compact?'开伞 ↗ ':'开伞 · 右道')+(fork.height?'飞渡':'栈道')+(compact?'':' ↗')
  }
  return compact?label:label+' · '+(f.duration-f.age).toFixed(1)+'s'
 }
 if(c.finish||c.detour||c.time<0)return ''
 const pickup=items.find(o=>o.type==='drone'&&!o.used&&o.d>c.s&&o.d-c.s<65&&c.lastDrone!==o)
 if(!pickup)return ''
 const lane=pickup.x<0?'左道':pickup.x>0?'右道':'中道'
 return compact?lane+'无人机':'六轴无人机 · '+lane
}
