// Pure race logic. Dates and sources live in months.json, outside the simulation.
export const pitMonths=[3,6,11]
export const modules2026=['拾币助手','核验雷达','算力尾翼']
export function seasonRun(start,end){
 const path=[0,-1,0,1,0,-1,0,1,0,-1,0,1]
 const gates=path.map((column,i)=>({
  d:start+58+i*(end-start-133)/11,x:column*3.55,month:i+1,taken:false,passed:false
 }))
 return {gates,index:0,chain:0,best:0,collected:0,charge:0,active:0,uses:0,
  gear:[false,false,false],level:0,manual:0,extra:0,saved:0,sprints:0,coupon:false}
}
export function crossMonth(run,car){
 const g=run.gates[run.index]
 if(!g||g.d>car.s)return
 g.passed=true
 // The coin assistant never collects cards across lanes.
 g.taken=Math.abs(car.x-g.x)<=1.95
 if(g.taken){
  run.collected++
  const slot=pitMonths.indexOf(g.month)
  if(slot>=0){
   run.gear[slot]=true
   run.level++
  }
  if(g.month===5)run.coupon=true
  run.charge=Math.min(3,run.charge+1)
  run.best=Math.max(run.best,++run.chain)
  if(run.chain%3===0)car.bomb=Math.min(3,car.bomb+1)
 }else run.chain=0
 run.index++
 return g
}
export function relayReach(run,gap){
 return !!run&&run.gates[6].taken&&gap<5.3
}
export function canDeploy(run,car){
 return !!run&&run.level>0&&run.charge>0&&!run.active&&!car.ban&&!car.hit&&!car.finish&&car.time>=0
}
export function deploy(run,car){
 if(!canDeploy(run,car))return false
 run.uses++;run.charge--;run.active=3.2
 if(run.gear[2]){
  car.boost=Math.max(car.boost,run.active)
  run.sprints++
 }
 return true
}
export function assistCoin(run,gap){
 if(!run||!run.gear[0]||!run.active||gap<1.64)return false
 run.extra++
 return true
}
export function sweepHazards(run,car,targets,missiles,intercept){
 if(!run||!run.gear[1]||!run.active)return
 for(const t of targets){
  if(t.used||t.type!=='monster'||t.d<car.s||t.d>car.s+19)continue
  t.used=true;run.saved++;intercept(t.d,t.x)
 }
 for(let i=missiles.length-1;i>=0;i--){
  const b=missiles[i]
  if(b.owner===car||b.aim!==car||Math.abs(b.s-car.s)>15)continue
  missiles.splice(i,1);run.saved++;intercept(b.s,b.x)
 }
}
