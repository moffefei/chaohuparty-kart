export const companions=['鹈鹕','天鹅','大雁','麋鹿']
export const leisureRides=['张雪机车','景区观光三轮车','双层大巴','自行车']
export const cruisePaces=[1,2,3,.5]
// Approach the selected calendar stops from the roadside. The route is the
// source of truth for joins, including express travel and journal departures.
export function rideMeetings(list){
 return ['青年鹈鹕','鹈鹕爸爸','晓蓓','阿佑'].map((name,i)=>{
  const index=[2,12,18,28][i]
  const start=list.length>29?list[index].d-86:(list.at(-1)?.d??0)*(i+1)/5
  return {name,start}
 })
}
export function rideGreeting(meetings,s){
 const i=meetings.findIndex(m=>s>=m.start&&s<m.start+125)
 return i<0?'':meetings[i].name+'加入骑行 · '+(i+2)+' 人同行'
}
export const rideShowSeconds=12
export function advanceRideShow(run,dt){
 if(!run.finished||run.showPaused||run.showTime>=rideShowSeconds||dt<=0)return false
 run.showTime=Math.min(rideShowSeconds,run.showTime+dt)
 return true
}
export function modelStops(calendar,gates){
 const list=calendar.flatMap(({month,events})=>events.map(event=>({...event,month})))
 list.sort((a,b)=>a.date.localeCompare(b.date))
 if(!list.length)return []
 const end=gates.at(-1),first=Date.parse(list[0].date)
 // Blend the actual date interval with a minimum distance. Same-day releases
 // retain their own separate signs and never share a stop or cover an earlier one.
 const days=Date.parse(list.at(-1).date)-first
 const firstSign=Math.min(90,end/10),n=Math.max(1,list.length-1)
 const stride=Math.min((end-firstSign)/n,180)
 return list.map((event,i)=>{
  const part=days?(Date.parse(event.date)-first)/days:i/n
  const d=i===list.length-1?end:firstSign+stride*i+part*(end-firstSign-stride*n)
  const segment=Math.max(0,gates.slice(1).findIndex(x=>x>=d))
  return {...event,d,segment}
 })
}
export function newTrip(){
 return {s:0,index:0,arrived:0,time:0,rate:0,wind:0,paused:false,front:false,finished:false,showTime:0,showPaused:false}
}
export function advanceTrip(run,visits,dt,pace=1){
 if(run.finished||run.paused||!(dt>0)||!visits.length)return false
 const stop=visits[run.index],gap=stop.d-run.s
 const gust=Math.min(dt,run.wind)
 run.wind-=gust;run.time+=dt
 const speed=Math.max(5,Math.min(20,Math.sqrt(Math.max(0,gap)*10)))
 run.s=Math.min(stop.d,run.s+speed*pace*cruisePaces[run.rate]*(dt+gust*.65))
 if(run.s<stop.d)return false
 run.arrived=run.index+1
 run.paused=true
 run.finished=run.arrived===visits.length
 return true
}
export function continueTrip(run){
 if(run.finished)return false
 run.index=run.arrived;run.paused=false
 return true
}

// The same calendar drives the road and the printed month on a release card.
// January starts at 1.0. A gap between two releases spans the real intervening
// dates, including any months with no release. Equal dates hold the season still.
const firstDay2026=Date.UTC(2026,0,1)
const calendarDays=Array.from({length:13},(_,i)=>(Date.UTC(2026,i,1)-firstDay2026)/86400000)
export function travelMonth(run,list){
 if(!run||!list.length)return 1
 const end=list[run.index],start=list[run.index-1]
 const day=v=>(Date.parse(v.date)-firstDay2026)/86400000
 const d0=run.departure===run.index?day(end):start?day(start):0
 const a=start?.d??0
 const days=d0+(day(end)-d0)*Math.min(1,Math.max(0,(run.s-a)/(end.d-a)))
 const m=calendarDays.findIndex(d=>d>days)
 return m+(days-calendarDays[m-1])/(calendarDays[m]-calendarDays[m-1])
}
export function seasonName(month){
 return ['冬','春','夏','秋'][Math.floor(month%12/3)]
}
export function departNear(list,index){
 const run=newTrip()
 run.departure=run.index=run.arrived=index
 run.s=Math.max((list[index-1]?.d??0)+1,list[index].d-158,0)
 if(!index)run.s=0
 return run
}

export function ringBell(run){
 if(!run||run.finished||run.paused||run.wind>0)return false
 run.wind=4
 return true
}
export function modelKey(v){return v.date+'|'+v.name}
export function cruisePast(run,visits,dt,pace=1){
 if(!advanceTrip(run,visits,dt,pace))return -1
 const i=run.index
 if(!run.finished)continueTrip(run)
 return i
}
