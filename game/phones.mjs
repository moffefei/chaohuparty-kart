// The default file and offline launcher never poll the network. Only the
// loopback host page uses the optional LAN relay. Codes stay on this device.
const roomHost=['127.0.0.1','localhost'].includes(location.hostname)&&location.hash==='#phone-host'
let roomPads=[],roomSeen=-Infinity,roomEpoch=0,roomPolling=false,roomCode=''
function asPhonePad(pad){
 const buttons=Array.from({length:17},(_,i)=>{
  const value=i===7?pad.throttle:i===6?pad.brake:Number(pad.buttons.includes(i))
  return {value,pressed:value>.5}
 })
 return {phone:true,id:'手机 '+pad.seat,index:15+pad.seat,connected:true,mapping:'standard',buttons,axes:[pad.x,0,0,0]}
}
export function raceDevices(){
 let devices=[]
 if(!padBlocked&&navigator.getGamepads){
  try{devices=Array.from(navigator.getGamepads())}catch{padBlocked=true}
 }
 if(performance.now()-roomSeen<650)for(const pad of roomPads)devices[pad.index]=pad
 return devices
}
async function roomRequest(path){
 const ctrl=new AbortController()
 const timer=setTimeout(()=>ctrl.abort(),path==='state'?540:3000)
 try{
  const response=await fetch('/api/'+path,{signal:ctrl.signal,cache:'no-store',method:path==='reset'?'POST':'GET'})
  if(!response.ok)throw Error('Room offline')
  return await response.json()
 }finally{clearTimeout(timer)}
}
function roomAlert(message){
 $('roomError').hidden=!message
 $('roomError').textContent=message
}
async function pollRoom(){
 const epoch=roomEpoch
 let wait=33
 try{
  const {pads}=await roomRequest('state')
  if(epoch!==roomEpoch)return
  roomPads=pads.map(asPhonePad);roomSeen=performance.now()
  const label='手柄已连 '+pads.length+' / 4'
  if($('roomCount').textContent!==label)$('roomCount').textContent=label
  if(!roomCode)await connectRoom()
 }catch{
  roomPads=[];roomCode='';wait=1300
  $('phoneRoom').hidden=true
  roomAlert('房间连接中断，正在重试。请检查电脑上的启动窗口是否还在运行。')
 }finally{setTimeout(pollRoom,wait)}
}
async function connectRoom(reset=false){
 $('roomReset').disabled=true
 try{
  const info=await roomRequest(reset?'reset':'host')
  if(roomCode!==info.code){
   roomCode=info.code;roomPads=[];roomEpoch++
   for(const key of ['pad','mobile']){
    const url=new URL(info[key+'Url'])
    if(!['http:','https:'].includes(url.protocol))throw Error('Invalid room URL')
    $(key+'Code').src=phoneQr(url.href)
    $(key+'Address').href=url.href
    $(key+'Address').textContent=url.href
   }
  }
  roomAlert('');$('phoneRoom').hidden=false
  if(!roomPolling){roomPolling=true;pollRoom()}
 }catch{
  roomCode='';$('phoneRoom').hidden=true
  roomAlert('未连接到房间，请重新启动电脑上的手机联机服务。')
 }finally{$('roomReset').disabled=false}
}
function openRoom(){
 $('phoneOffline').hidden=roomHost
 phoneLink.showModal();phoneLink.scrollTop=0
 if(roomHost)connectRoom()
}
for(const b of document.querySelectorAll('[data-phone]'))b.onclick=openRoom
$('phoneClose').onclick=()=>phoneLink.close()
$('roomReset').onclick=()=>connectRoom(true)
export function mobileOnlyRoom(){
 if(!roomHost)return
 $('roomIntro').textContent='电脑无法运行 3D 赛道。同一 Wi-Fi 下扫码，仍可在支持 WebGL 2 的手机上开一局。'
 $('phoneRoom').classList.add('offlineTrack')
 if(!phoneLink.open)openRoom()
}
phoneLink.onclose=()=>{if(splitActive||splitSetup.open)clearSeats();else clearPad()}
if(roomHost){
 document.documentElement.classList.add('roomHost')
 openRoom()
}
