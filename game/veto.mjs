// The roadside marshal is a course hazard rather than a driver. It never
// borrows a kart's ammunition, target lock, or place on the timing sheet.
export const vetoWindup=.56,vetoFlight=.64,vetoLock=3
const vetoFuse=3.45
export function blockadeRoute(start,end,gates,rand=Math.random){
 const marks=[]
 if(gates){
  // Leave the numbered card itself unobstructed. Later appearances can
  // vary by a gate, but the first always comes just after January.
  for(const i of [0,4+Math.floor(rand()*2),8+Math.floor(rand()*2)]){
   marks.push(gates[i].d+64)
  }
 }else{
  for(let d=start+149+rand()*44;d<end-68;d+=304+rand()*134)marks.push(d)
 }
 return {marks,index:0,active:null,side:rand()<.5?1:-1,dodges:0,deflected:0,hits:0}
}
export function interceptVeto(c,radar=false){
 if(radar)return 'radar'
 if(c.immune>0)return 'immune'
 if(c.shield>0){c.shield=0;c.immune=1.5;return 'shield'}
 c.ban=vetoLock
 c.boost=0
 if(c.drift){c.drift.hold=c.drift.jet=c.drift.level=c.drift.charge=c.drift.dir=0}
 return 'sealed'
}
export function stepBlockade(route,player,cars,dt,radar=false){
 if(!route||player.finish||player.time<0||!(dt>0))return
 if(!route.active){
  while(route.index<route.marks.length&&route.marks[route.index]<=player.s)route.index++
  const d=route.marks[route.index]
  if(d===undefined||d-player.s>60)return
  const x=Math.round(player.x/3.55)*3.55
  route.active={d,x,side:route.side,age:0,elapsed:0,result:'',caught:0}
  route.side=-route.side
  route.index++
  return 'warn'
 }
 const a=route.active
 if(a.result){
  a.elapsed+=dt
  if(a.elapsed>.84)route.active=null
  return
 }
 const old=a.age
 a.age+=dt
 if(old<vetoWindup&&a.age>=vetoWindup)return 'throw'
 if(a.age<vetoWindup+vetoFlight)return
 // The first car to arrive is not a guaranteed hit: all three lanes
 // have the same longitudinal crossing point, only one is marked.
 const expired=a.age>=vetoFuse
 if(player.s<a.d-1&&!expired)return
 const inside=c=>Math.abs(c.x-a.x)<=1.87&&Math.abs(c.s-a.d)<5.5
 const hit=inside(player)
 a.result=hit?interceptVeto(player,radar):'dodge'
 if(a.result==='sealed')route.hits++
 else if(!hit)route.dodges++
 else route.deflected++
 if(a.result!=='radar'){
  for(const c of cars){
   if(c===player||c.finish||!inside(c))continue
   if(interceptVeto(c)==='sealed')a.caught++
  }
 }
 return a.result
}
