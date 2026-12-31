// Standard Gamepad uses physical positions, independent of button lettering.
// Wait for deliberate input before switching away from keyboard or touch.
const pad={index:null,prev:{},sample:null,next:0,blocked:false,wait:false}
function padOff(){
 if(pad.index===null)return
 pad.index=null;pad.prev={};pad.sample=null;pad.wait=true
 document.body.classList.remove('using-pad')
}
window.addEventListener('pointerdown',padOff,true)
window.addEventListener('keydown',padOff,true)
window.addEventListener('blur',padOff)
window.addEventListener('gamepadconnected',()=>{pad.blocked=false})

function padReading(device){
 const down=i=>device.buttons[i]?.pressed||device.buttons[i]?.value>.5
 const axis=i=>{
  const v=device.axes[i]
  return Number.isFinite(v)&&Math.abs(v)>.2?Math.sign(v)*(Math.abs(v)-.2)/.8:0
 }
 const dx=Number(down(15))-Number(down(14)),dz=Number(down(13))-Number(down(12))
 const x=dx||dz?dx:axis(0),z=dx||dz?dz:axis(1)
 const dir=Math.max(Math.abs(x),Math.abs(z))<.52?0:Math.abs(x)>Math.abs(z)?Math.sign(x):2*Math.sign(z)
 const right=down(1)
 return {x,z,dir,right,a:down(0),b:right||down(2),start:down(9)}
}

// Follow the layout on screen, including wrapped rows, unavailable levels
// and short, scrolling dialogs. Use the same focus and actions as keyboard.
function padMenu(confirm,dir){
 const root=$(phase==='cover'?'cover':'sheet')
 const list=[...root.querySelectorAll('button:enabled,a[href]')].filter(b=>b.getClientRects().length)
 if(!list.length)return
 const current=list.includes(document.activeElement)?document.activeElement:list[0]
 if(confirm){current.click();return}
 const r=current.getBoundingClientRect(),horizontal=Math.abs(dir)===1
 let next=current,best=Infinity
 for(const b of list){
  const rect=b.getBoundingClientRect()
  const x=rect.left-r.left+(rect.width-r.width)/2,y=rect.top-r.top+(rect.height-r.height)/2
  const along=(horizontal?x:y)*Math.sign(dir),across=Math.abs(horizontal?y:x)
  if(along<5||horizontal&&across>r.height/2)continue
  const score=along+across*1.5
  if(score<best){best=score;next=b}
 }
 next.focus({preventScroll:true})
 next.scrollIntoView({block:'nearest',inline:'nearest'})
}

function pollPad(){
 pad.sample=null
 if(pad.blocked||document.hidden||!document.hasFocus())return
 let devices=[]
 try{devices=navigator.getGamepads?.()||[]}catch{pad.blocked=true}
 let p
 for(const device of devices){
  if(!device||device.connected===false||device.mapping!=='standard')continue
  if(pad.index!==null&&pad.index!==device.index)continue
  const reading=padReading(device)
  if(pad.index===null){
   if(!reading.dir&&!reading.start&&!reading.a&&!reading.b)continue
   if(pad.wait)return
   pad.index=device.index
   document.body.classList.add('using-pad')
  }
  p=reading
  break
 }
 if(!p){
  if(pad.index!==null){
   padOff()
   if(phase==='run')pauseGame()
  }else pad.wait=false
  return
 }
 const prev=pad.prev
 pad.prev=p
 if(pad.wait){
  if(!p.a&&!p.b&&!p.start&&!p.x&&!p.z)pad.wait=false
  return
 }
 const tap=p.a&&!prev.a,start=p.start&&!prev.start
 if(phase==='run'){
  if(start){pad.wait=true;pauseGame();return}
  pad.sample={...p,tap,tapB:p.b&&!prev.b}
  return
 }
 if(phase!=='cover'&&phase!=='dialog'){
  pad.wait=!!(p.a||p.b||p.start||p.x||p.z)
  return
 }
 if(phase==='dialog'&&(p.right&&!prev.right||start&&$('buttons').firstElementChild.onclick===resume)){
  pad.wait=true
  $('sheet').dispatchEvent(new Event('cancel',{cancelable:true}))
 }else if(tap||start&&phase==='cover'){
  pad.wait=true
  if(start&&phase==='cover')$('start').click()
  else padMenu(true)
 }else if(p.dir){
  const now=performance.now(),changed=prev.dir!==p.dir
  if(!changed&&now<pad.next)return
  pad.next=now+(changed?350:145)
  padMenu(false,p.dir)
 }
}

function mixPad(input){
 const p=pad.sample
 if(!p)return
 pad.sample=null
 input.x+=p.x;input.z+=p.z
 input.a||=p.a;input.b||=p.b
 input.tap||=p.tap;input.tapB||=p.tapB
}
