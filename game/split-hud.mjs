// Player rectangles have exactly the same integer edges as the WebGL views.
const panels=[]
function fitSplitHud(){
 if(!splitActive||sharedView)return
 const rects=splitLayout(localCount,innerWidth,innerHeight)
 for(const [i,p] of panels.entries()){
  const {left,top,width,height}=rects[i]
  Object.assign(p.node.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px'})
 }
}
window.addEventListener('resize',fitSplitHud)
export function mountSplitHud(){
 const root=$('splitCells')
 $('splitHud').classList.toggle('shared',sharedView)
 sharedRig=null
 root.classList.toggle('quad',!sharedView&&localCount>2)
 root.replaceChildren();panels.length=0
 if(sharedView){mountShared(root);return}
 for(const [i,c] of cars.entries()){
  const node=document.createElement('div')
  node.className='playerPane'
  node.style.setProperty('--seat',seatColors[i])
  node.innerHTML='<div class="splitRank"><b>P'+(i+1)+'</b><span>'+teams[c.id][1]+'</span><strong></strong></div>'+
   '<div class="splitSpeed"><b></b><span>km/h</span></div><div class="splitGear"><span></span><em></em></div>'+
   '<div class="splitNotice"></div><div class="splitClock"></div><div class="splitProgress"><i></i></div>'
  root.appendChild(node)
  const get=s=>node.querySelector(s)
  panels.push({node,rank:get('strong'),speed:get('.splitSpeed b'),coins:get('.splitGear span'),ammo:get('em'),
   text:get('.splitNotice'),clock:get('.splitClock'),progress:get('.splitProgress i')})
 }
 if(cars.length===3){
  const node=document.createElement('div')
  node.className='playerPane liveOrder'
  const title=document.createElement('b')
  title.textContent='第 '+num(startAt)+' 段 · '+sprintRoute(startAt)
  const lines=cars.map(()=>{
   const line=document.createElement('span')
   line.append(document.createElement('span'),document.createElement('span'))
   return line
  })
  node.append(title,...lines)
  root.appendChild(node);panels.push({node,lines})
 }
 fitSplitHud();updateSplitHud()
}
function updateSplitHud(){
 const order=orderNow()
 if(sharedView){sharedInfo(order);return}
 const setText=(node,v)=>{if(node.textContent!==v)node.textContent=v}
 for(const [i,c] of cars.entries()){
  const p=panels[i]
  setText(p.rank,'第 '+(order.indexOf(c)+1)+' 名')
  setText(p.speed,String(Math.round(c.speed*3.6)))
  setText(p.coins,c.coins+' 币')
  setText(p.ammo,'弹 ×'+c.bomb)
  p.progress.style.transform='scaleX('+raceDistance.progress(c.s)+')'
  const fork=junctions.find(f=>f.start>c.s&&f.start-c.s<80)
  const cue=fork?'右道'+(fork.height?'取伞':'栈道'):c.shield>0?'护盾 '+Math.ceil(c.shield)+'s':c.boost>0?'冲刺中':'剩 '+raceDistance.label(c.s)
  const note=c.finish?'已冲线 · '+c.clock.toFixed(2)+' 秒':c.time<c.until?c.notice:
    c.time<0?c.time>=-1?'现在点火！':'准备出发':driveManual()&&c.speed<.3?splitPedal(i):cue
  setText(p.text,droneNotice(c,true)||note)
  p.node.classList.toggle('arrived',!!c.finish)
  setText(p.clock,c.time<0?String(Math.ceil(-c.time)):c.time<.55?'GO!':'')
  if(localCount===3){
   const racer=order[i],line=panels[3].lines[i]
   line.style.setProperty('--seat',seatColors[racer.grid-1])
   setText(line.firstChild,(i+1)+'　P'+racer.grid+' · '+teams[racer.id][1])
   setText(line.lastChild,racer.finish?racer.clock.toFixed(2)+' s':'剩 '+raceDistance.label(racer.s))
  }
 }
}
