// Each pass uses a fixed local frame above the road. After take-off, velocity
// and bank belong to the bird, even when the vehicle slows at an exhibit.
let flypast
function launchFlock(run,month,ride,n){
 const clear=Math.max(0,visits[run.index].d-run.s)
 const pace=20*cruisePaces[run.rate]
 const meeting=Math.min(2.65,clear*.62/pace)
 // Predict both encounters with a detached copy, including any tailwind
 // and the automatic pass through the next sign. Never collect a card here.
 const lead={...run,paused:false},meetAgain=meeting+2.02
 const predict=seconds=>{
  for(let k=0;k<Math.round(60*seconds)&&!lead.finished;k++)cruisePast(lead,visits,1/60)
  return lead.s
 }
 const cross=predict(meeting)
 const frame=flypast.frame
 const kind=month<3.5||month>=11.8?0:1
 const reverse=(n%3===1)
 const count=kind?(n%2?1:2):3
 const row=flypast.birds[kind]
 for(const b of flypast.birds.flat())b.visible=false
 frame.position.copy(at(cross))
 frame.rotation.y=yaw(cross)
 const height=[3.58,3.88,5.16,3.62][ride]+(camera.aspect<1?.78:0)
 const speed=reverse?-8:Math.min(14.1,pace*.7)
 const span=4.2
 // Estimate one crossing point at launch; the bird does not track the camera.
 const entry=frame.worldToLocal(at(predict(meetAgain-meeting),0,height+.21))
 for(let i=0;i<count;i++){
  row[i].visible=true
  row[i].scale.setScalar((kind?.97:.89)*(1-i*.095))
 }
 flypast.pass={start:run.time,meeting:run.time+meeting,entry,delay:meetAgain-meeting,height,span,speed,kind,n,row,count,reverse,
  gap:10.8+2.8*Math.cos(n*17.1),arrival:run.index}
}
function birdTrack(p,u,i){
 // Change course gradually as the bird clears the railing. The outside wing
 // climbs into the turn. Followers take slightly wider routes.
 if(i===1){
  const t=u-p.delay
  return p.entry.clone().add(V(1.04+5.26*Math.sin(t*1.14),.81+1.51*(1-Math.cos(t*1.39)),8.6*t))
 }
 const {speed,n,reverse,height}=p
 const side=n%3===2?-1:1
 const x=side*(1.76+(i===1?3:-1.94*i)-(reverse?6.3:4.35)*u-1.5*Math.sin(1.16*u))+.32
 const climb=.89*(1-Math.cos(1.56*u))+.22*Math.sin(2.45*u+i)
 const y=height+i*.54+climb+.25*Math.cos(.72*u+n)
 const z=-speed*u-i*6.65+(reverse?0:2.9)*(u-Math.sin(1.77*u)/1.77)
 return V(x,y,z)
}
export function lakeFlight(parent,run,month,ride,reading){
 if(reduce)return
 if(!flypast&&run){
  const frame=group(parent)
  const flock=(id,n)=>Array.from({length:n},()=>lakeBird(frame,id))
  flypast={frame,birds:[flock(0,3),flock(1,2)]}
 }
 if(!flypast)return
 const {frame}=flypast
 // The close-up ride flyby must also stay out of station and tunnel scenes.
 frame.visible=!!run&&!reading&&!!visits[run.index]&&!courseFeature(run.s,14)&&!touringView(run)
 if(!frame.visible)return
 if(run!==flypast.run){
  flypast.run=run
  launchFlock(run,month,ride,0)
 }else{
  const p=flypast.pass
  const next=run.time-p.start>p.gap||run.index>p.arrival+1
  if(next&&visits[run.index].d-run.s>65)launchFlock(run,month,ride,p.n+1)
 }
 const p=flypast.pass
 const u=run.time-p.meeting
 if(u>p.span){frame.visible=false;return}
 for(let i=0;i<p.count;i++){
  const bird=p.row[i],t=run.time,j=u-.085*i
  const pos=birdTrack(p,j,i),before=birdTrack(p,j-.045,i),after=birdTrack(p,j+.045,i)
  const v=after.sub(before)
  const bank=i===1?-.4*Math.cos((j-p.delay)*1.9):(p.n%3===2?-1:1)*(.45*Math.cos(1.66*j+i*.31)+.13*Math.cos(.73*j))
  bird.position.copy(pos)
  bird.rotation.set(Math.atan2(v.y,Math.hypot(v.x,v.z)),Math.atan2(-v.x,-v.z),bank,'YXZ')
  const beat=t*(p.kind?2.07:3.14)+i*.293+.053*Math.sin(t*3.8+i)
  const stroke=.5-.5*Math.cos((i===1?j-p.delay+.07:j+.08)*3.2+(i===2?1.8:0))
  const flap=T.MathUtils.smoothstep(stroke,.06,.66)
  poseBird(bird,beat*TAU,flap,bank,t)
 }
}
