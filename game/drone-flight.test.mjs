import test from 'node:test'
import assert from 'node:assert/strict'
import {raceGrid,catchDrone,dronePose,moveCar,lockOn,impact,shoot,fly} from './race.mjs'

const pickup={type:'drone',d:16,x:0,span:98}

test('the sling lifts before release, the canopy opens in descent and the kart lands in its clear span',()=>{
 for(const span of [98,160,210])for(const hz of [30,60,120])for(const speed of [0,46]){
  const [c]=raceGrid(0,0,1)
  c.speed=speed
  if(speed)c.boost=2
  assert.ok(catchDrone(c,{...pickup,span}))
  let carried=false,descending=false,ticks=0
  while(c.drone&&ticks<6*hz){
   const {height,lift,release,chute}=dronePose(c.drone)
   assert.equal(c.jumpHeight,height)
   assert.ok(height>=0&&height<=8)
   if(height>4&&lift===1&&!release&&!chute)carried=true
   moveCar(c,0,true,1/hz,30,false,0)
   if(c.jumpHeight<height&&release===1&&chute===1){
    assert.ok(carried)
    descending=true
   }
   assert.ok(c.immune>0)
   ticks++
  }
  assert.ok(descending&&ticks>=3*hz)
  assert.equal(c.drone,null)
  assert.equal(c.jumpHeight,0)
  assert.ok(Math.abs(c.s-pickup.d-span)<1)
  assert.ok(c.speed>20)
  for(let i=0;i<hz;i++)moveCar(c,0,true,1/hz,30,false,0)
  assert.equal(c.speed,0)
  assert.equal(impact(c,1),'hit')
 }
})

test('a carried driver can steer and throw from altitude while protected from retaliation',()=>{
 const [c]=raceGrid(0,0,1),[rival]=raceGrid(1,0,1)
 const field=[c,rival]
 c.shield=9
 assert.ok(catchDrone(c,pickup))
 for(let i=0;i<80;i++)moveCar(c,i<30?1:0,false,1/60,30,false,0)
 assert.ok(c.x>1&&c.jumpHeight>4)
 rival.s=c.s+20
 assert.equal(lockOn(rival,field),null)
 assert.equal(impact(c,1),'miss')
 assert.ok(c.shield>0)
 const bomb=shoot(c,field,[])
 assert.equal(bomb.aim,rival)
 assert.equal(bomb.fromHeight,c.jumpHeight)
 fly(bomb,bomb.life,field,()=>{})
 assert.ok(rival.hit>0)
 for(let i=0;i<150;i++)moveCar(c,-1,false,1/60,30,false,0)
 assert.ok(!c.drone&&c.x<0&&c.x>=-4.5)
})

test('only eligible karts can take a drone and a new heat clears the previous lift',()=>{
 const [c]=raceGrid(0,0,1)
 for(const blocked of [{finish:1},{detour:{}},{fairLift:{}},{jumpHeight:1},{x:3.55}]){
  assert.equal(catchDrone({...c,...blocked},pickup),false)
 }
 assert.ok(catchDrone(c,pickup))
 assert.equal(catchDrone(c,{...pickup}),false)
 const restarted=Object.assign({},c,raceGrid(0,0,1)[0])
 assert.ok(catchDrone(restarted,pickup))
 for(let i=0;i<210;i++)moveCar(c,0,false,1/60,30,false)
 assert.equal(c.drone,null)
 assert.equal(catchDrone(c,pickup),false)
 assert.ok(catchDrone(c,{...pickup,d:c.s}))
})
