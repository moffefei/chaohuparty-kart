// Keep steering, lane selection, AI and pickup rules in track coordinates.
// Convert only lateral displacement to metres, never the kart or lap length.
export function roadOffset(x){return x*1.5}
export const teams=[
 ['openai','GPT',0x00b994,3,5,4],['claude','Claude',0xed6633,4,3,5],
 ['gemini','Gemini',0x3862ff,5,4,3],['grok','Grok',0x272c3b,5,3,4],
 ['deepseek','DeepSeek',0x0062ff,4,5,3],['qwen','Qwen',0x7543ec,3,4,5],
 ['kimi','Kimi',0x09aff3,4,5,3],['zhipu','GLM',0x2343c9,5,3,4],
 ['minimax','MiniMax',0xe82c73,3,5,4],['doubao','豆包',0xf43765,4,3,5],
 ['mimo','MiMo',0xff6900,5,3,4],['mistral','Mistral',0xe8420c,4,5,3],
 ['meta','Llama',0x1162da,3,4,5],['stepfun','Step',0x375ee3,4,4,4],
 ['gemma','Gemma',0x00a6ca,3,5,4]
]
export const ads=[['openclaw','OpenClaw'],['codex','Codex'],['cursor','Cursor'],['jimeng','即梦 AI'],['kling','可灵 AI'],['notebooklm','NotebookLM']]
const lanes=[-3.55,0,3.55]
const bound=(x,l,h)=>Math.max(l,Math.min(x,h))
const lane=x=>bound(Math.round(x/3.55)+1,0,2)
// Car identity is always the stable index in teams, never a slot on the grid.
export const maxGrid=10
export function fieldSize(value){
 return Number.isInteger(value)?bound(value,1,maxGrid):maxGrid
}
export function startSlot(count){
 return count===2?1:Math.floor((fieldSize(count)-1)/2)
}
export function opponentOrder(player,picks=[]){
 const roster=new Set()
 for(const id of [...picks,...teams.keys()]){
  if(Number.isInteger(id)&&teams[id]&&id!==player)roster.add(id)
 }
 return [...roster]
}
export function shuffledField(player,rand=Math.random){
 const ids=opponentOrder(player)
 for(let i=ids.length-1;i>0;i--){
  const j=Math.floor(rand()*(i+1))
  ;[ids[i],ids[j]]=[ids[j],ids[i]]
 }
 return ids
}
export function raceGrid(selection,start,count=maxGrid,picks=[]){
 if(!Number.isInteger(selection)||!teams[selection])throw RangeError('Unknown team')
 const size=fieldSize(count)
 const order=opponentOrder(selection,picks).slice(0,size-1)
 order.splice(startSlot(size),0,selection)
 return order.map((id,i)=>{
  const row=Math.floor(i/3),inRow=size-row*3
  const col=inRow===1?1:inRow===2?(i%3)*2:i%3
  return {id,grid:i+1,s:start+16-row*6.7-i%3*.55,x:lanes[col],col,speed:0,
    bomb:2,ban:0,cool:0,shield:0,boost:0,hit:0,immune:0,kills:0,coins:0,shots:0,finish:0,
    steer:0,think:.25+i*.17,fireAt:3+i*.71,slip:0,launch:0,
    drone:null,lastDrone:null,jumpHeight:0}
 })
}
// Snap the throttle once under the final light. An early key repeat cannot
// turn an ordinary start into a perfect one. No coins are spent.
export function primeLaunch(car){
 if(car.time< -1||car.time>=0||car.launch||car.done||car.ban>0)return false
 car.launch=car.time>=-.35?1.35:.75
 return true
}
export function startJet(car){
 if(!car.launch||car.hit||car.ban)return false
 car.boost=Math.max(car.boost,car.launch)
 car.speed=Math.max(car.speed,car.launch>1?24:16)
 return true
}
export function lockOn(car,cars){
 let near=null
 for(const dir of [1,-1]){
  let score=Infinity
  for(const other of cars){
   const gap=(other.s-car.s)*dir
   if(other===car||other.finish||gap<1||gap>61||other.immune>0)continue
   const weight=gap+Math.abs(other.x-car.x)*2
   if(weight<score){near=other;score=weight}
  }
  if(near)return near
 }
 return null
}
export function shoot(car,cars,shots){
 if(car.ban>0||car.finish||car.cool>0||!car.bomb||car.hit>0)return
 const aim=lockOn(car,cars)
 const dir=aim&&aim.s<car.s?-1:1
 const delta=aim?Math.abs(car.s-aim.s):27
 const life=bound(.48+delta/104,.55,1.08)
 const end=aim?aim.s+aim.speed*life:car.s+car.speed*life+dir*delta
 const b={owner:car,aim,life,t:0,x:car.x,s:car.s,from:car.s,fromX:car.x,fromHeight:car.drone?car.jumpHeight:0,end,toX:aim?aim.x:car.x}
 shots.push(b);car.cool=1.85;car.bomb--;car.shots++
 return b
}
export function impact(c,seconds){
 if(c.immune>0||c.finish)return 'miss'
 if(c.shield>0){c.shield=0;c.immune=1.5;return 'block'}
 c.hit=seconds;c.speed*=.53;c.immune=seconds+1.85;c.boost=0
 c.coins=Math.max(0,c.coins-1)
 return 'hit'
}
export function fly(b,dt,cars,report){
 b.t+=dt
 const f=Math.min(1,b.t/b.life)
 b.s=b.from+(b.end-b.from)*f
 b.x=b.fromX+(b.toX-b.fromX)*f
 if(f<1)return false
 for(const c of cars){
  if(c===b.owner||Math.abs(c.s-b.s)>5||Math.abs(c.x-b.x)>2.38)continue
  const result=impact(c,1.05)
  if(result==='hit')b.owner.kills++
  if(result!=='miss')report(b,c,result)
 }
 return true
}
export function driveAI(c,cars,targets,shots,time,dt,rand){
 c.think-=dt
 if(c.think<=0){
  c.think=.28+rand()*.34
  const favor=lanes.map((x,i)=>{
   let score=rand()*1.6-Math.abs(i-lane(c.x))*.88
   for(const t of targets){
    const gap=t.d-c.s
    if((t.used&&t.type!=='coin')||gap<4||gap>41||Math.abs(t.x-x)>1.5)continue
    score+=({monster:-6,block:-6,bomb:2,shield:2,chip:1,drone:3,coin:.32})[t.type]||0
   }
   for(const r of cars)if(r!==c&&r.s>=c.s&&r.s-c.s<12&&Math.abs(r.x-x)<2.7)score-=4
   for(const b of shots)if(b.aim===c&&Math.abs(b.toX-x)<2.5&&rand()<.4)score-=6
   return score
  })
  c.col=favor.indexOf(Math.max(...favor))
 }
 if(!c.drone&&!c.ban&&c.coins>=5&&!c.hit&&!c.boost){c.coins-=5;c.boost=2.5}
 if(!c.ban&&c.bomb&&c.fireAt<time&&!c.hit&&lockOn(c,cars)){
  shoot(c,cars,shots);c.fireAt=time+6+rand()*7
 }
 return bound((lanes[c.col]-c.x)*.8,-1,1)
}
// A flight belongs to the kart, never to a viewport. Reserve the same
// pickup for each driver and prevent a bump backwards from awarding it twice.
export function catchDrone(c,item){
 if(c.finish||c.detour||c.drone||c.lastDrone===item||c.fairLift||c.jumpHeight>0||
    item.used||Math.abs(c.x-item.x)>1.64)return false
 const duration=Math.min(5.25,item.span/29)
 const initial=bound(c.speed,0,48)
 // Integrate two linear speed ramps (12% in, 24% out). This keeps even
 // a boosted start within the clear span before the next fork or arch.
 const cruise=(item.span/duration-.06*initial-.12*27)/.82
 c.drone={age:0,duration,initial,cruise,peak:Math.min(8,duration*1.62)}
 c.lastDrone=item
 c.hit=0;c.slip=0
 c.immune=Math.max(c.immune,duration+.35)
 return true
}
export function dronePose(f){
 const u=bound(f.age/f.duration,0,1)
 function ease(start,end){
  const k=bound((u-start)/(end-start),0,1)
  return k*k*(3-2*k)
 }
 const lift=ease(0,.125),release=ease(.55,.704)
 const chute=ease(.603,.711)*(1-ease(.94,.998))
 const height=f.peak*(ease(.125,.347)-ease(.55,.944))
 const frame=ease(0,.158)*(1-ease(.874,1))
 const label=u<.28?'无人机起飞':u<.55?'无人机吊运':u<.94?'开伞降落':'平稳着陆'
 return {height,lift,release,chute,frame,label}
}
function moveDrone(c,dt){
 const f=c.drone
 const u=Math.min(1,(f.age+dt*.5)/f.duration)
 const v=f.cruise+(f.initial-f.cruise)*Math.max(0,1-u/.12)
 c.speed=v+(27-v)*Math.max(0,(u-.76)/.24)
 c.s+=c.speed*dt
 f.age+=dt
 if(f.age>=f.duration-1e-9){
  c.drone=null;c.jumpHeight=0
 }else c.jumpHeight=dronePose(f).height
}
// Omitted throttle keeps the original auto-cruise for easy mode and bots.
// On a manual kart, zero is a released pedal, even in a slipstream.
export function moveCar(c,turn,brake,dt,pace,slipstream,throttle){
 const [,,,top,acc,grip]=teams[c.id]
 const manual=throttle!==undefined
 const pedal=manual?bound(throttle||0,0,1):1
 if(c.ban>0)c.ban=c.ban<=dt+1e-9?0:c.ban-dt
 for(const k of ['hit','boost','immune','cool','shield'])c[k]=Math.max(0,c[k]-dt)
 c.steer+=(turn-c.steer)*(1-Math.exp(-(7+grip*2)*dt))
 const steering=c.drone ? .52 : manual?Math.min(1,c.speed/5):1
 c.x=bound(c.x+c.steer*dt*(7.5+grip*.6)*steering,-4.5,4.5)
 if(c.drone){moveDrone(c,dt);return}
 c.slip=slipstream?Math.min(1,c.slip+dt*1.8):Math.max(0,c.slip-dt*1.6)
 const cruise=pace+(top-4)*.55+c.slip*2.4-Math.abs(c.steer)*1.25
 const target=brake?8:c.hit?10*pedal:c.boost?46:cruise*pedal
 // Let an active jet carry the kart. Coasting and braking both end at rest.
 if(manual&&brake)c.speed=Math.max(0,c.speed-36*dt)
 else if(manual&&c.speed>target)c.speed=Math.max(target,c.speed-9*dt)
 else c.speed+=(target-c.speed)*(1-Math.exp(-(brake?5:1.35+acc*.4)*dt))
 c.s+=c.speed*dt
}
export function separate(cars){
 for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++){
  const a=cars[i],b=cars[j]
  if(a.finish||b.finish||Math.abs((a.jumpHeight||0)-(b.jumpHeight||0))>2.25)continue
  // One player kart and a rival span about 3 m, including the rear tyres.
  const dx=roadOffset(a.x-b.x),ds=a.s-b.s
  if(Math.abs(ds)>3.4||Math.abs(dx)>3)continue
  if(Math.abs(ds)>2.4&&Math.abs(dx)<1.85){
   const rear=ds>0?b:a,front=ds>0?a:b
   rear.s=front.s-3.42
   rear.speed=Math.min(rear.speed,front.speed*.97)
  }else{
   const step=(3.02-Math.abs(dx))*.52*(dx>=0?1:-1)/roadOffset(1)
   a.x=bound(a.x+step,-4.5,4.5);b.x=bound(b.x-step,-4.5,4.5)
  }
 }
}
