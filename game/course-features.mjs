// Fictional rides on the existing centreline. Chainage stays horizontal so
// gates, fork offsets, the ten distance labels and all race modes still agree.
export const courseFeatures=[
 {id:'metro',stage:0,start:390,end:638,ramp:62,floor:-13,title:'合肥地铁 1 号线 · 地下站',label:'合肥地铁 1 号线'},
 {id:'lake',stage:2,start:2660,end:3260,title:'湖底隧道 · 巢湖鱼龙',label:'湖底隧道 · 巢湖鱼龙'},
 {id:'ridge',stage:5,start:7180,end:7610,title:'过山隧道',label:'银屏山隧道'},
 {id:'park',stage:9,start:14935,end:15415,title:'融创乐园过山车',label:'滨湖融创乐园'}
]
const [metroRun,lakeRun,ridgeRun,parkRun]=courseFeatures
const liftProfile=[[0,0],[123,39],[210,5],[284,25],[354,3],[412,12],[480,0]]
export function courseFeature(d,pad=0){
 for(const f of courseFeatures)if(d>=f.start-pad&&d<=f.end+pad)return f
}
function fadeGrade(t){
 return t<=0?0:t>=1?1:t*t*(3-2*t)
}
export function featureMix(f,d,margin){
 return fadeGrade(Math.min(d-f.start,f.end-d)/margin)
}
function liftHeight(d,derivative=false){
 const along=d-parkRun.start
 if(along<=0||d>=parkRun.end)return 0
 for(let i=1;i<liftProfile.length;i++){
  const [b,y]=liftProfile[i]
  if(along<=b){
   const [a,x]=liftProfile[i-1]
   const u=(along-a)/(b-a)
   // The derivative of smoothstep reaches zero at both ends of a hill.
   if(derivative)return (y-x)*6*u*(1-u)/(b-a)
   return x+(y-x)*fadeGrade(u)
  }
 }
 return 0
}
export function courseHeight(d,base){
 if(d>=metroRun.start&&d<=metroRun.end)return base+(metroRun.floor-base)*featureMix(metroRun,d,metroRun.ramp)
 if(d>=lakeRun.start&&d<=lakeRun.end)return base+(-21-base)*featureMix(lakeRun,d,125)
 if(d>=ridgeRun.start&&d<=ridgeRun.end)return base+(2.65-base)*featureMix(ridgeRun,d,94)
 return base+liftHeight(d)
}
// Signed rail grade changes the cruise target, not the throttle. Keep manual
// cars stopped when the pedal is up and let braking and boost take priority.
export function coursePace(d,pace){
 if(d<parkRun.start||d>parkRun.end)return pace
 const slope=liftHeight(d,true)
 return pace-slope*(slope>0?14:20)
}
