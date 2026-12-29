// The browser's standard Gamepad map is by physical position: bottom,
// right, left, top. Nintendo prints different letters at those positions.
export function padFamily(id,override='auto'){
 if(override==='switch'||override==='xbox')return override
 return /nintendo|joy[- ]?con|switch|pro controller|057e/i.test(id)?'switch':'xbox'
}
export function stickValue(raw,dead=.17){
 if(!Number.isFinite(raw)||Math.abs(raw)<=dead)return 0
 return Math.sign(raw)*Math.min(1,(Math.abs(raw)-dead)/(1-dead))
}
export function readPad(device,family,manual=false){
 const down=i=>!!device.buttons[i]?.pressed||device.buttons[i]?.value>.5
 const axis=i=>stickValue(device.axes[i])
 const dx=Number(down(15))-Number(down(14)),dy=Number(down(13))-Number(down(12))
 const x=dx||axis(0),y=dy||axis(1)
 const confirm=family==='switch'?1:0
 // RT/ZR drives the engine in manual mode. Keep the analogue value even
 // when the trigger reports pressed, with a fallback for digital triggers.
 const trigger=device.buttons[7]
 const pull=Number.isFinite(trigger?.value)?Math.min(1,Math.max(0,trigger.value)):0
 const throttle=manual?(pull||Number(!!trigger?.pressed)):0
 const dir=dx||dy?(dx>0?'right':dx<0?'left':dy>0?'down':'up'):
  Math.max(Math.abs(x),Math.abs(y))<.54?'':Math.abs(x)>Math.abs(y)?(x>0?'right':'left'):(y>0?'down':'up')
 return {x,dx,dir,scroll:axis(3),ok:down(confirm),back:down(1-confirm),fire:down(2),gear:down(3),
  camera:down(4),right:down(5),brake:down(6)||device.buttons[6]?.value>.18,
  throttle,gas:!manual&&!device.phone&&down(7),view:down(8),menu:down(9)}
}
export function repeatDirection(nav,dir,now){
 if(!dir){nav.dir='';return false}
 const changed=nav.dir!==dir
 if(!changed&&now<nav.next)return false
 nav.dir=dir;nav.next=now+(changed?340:138)
 return true
}
