// All tracks are local. Decode on demand in the existing audio context,
// using a dedicated gain so the kart, bell and pickup cues remain independent.
const radioKey='beiyoo.chaohu.2026.music.v1'
const tuner=$('tuner'),panelRadio=$('radioPanel'),radioVolume=$('radioVolume')
const tracks=[['逐浪冲刺','竞速放克',60],['湖畔微风','轻松骑行',57.6],['小鹕大巡游','欢乐接力',48]]
const buffers=[]
let musicEnabled=true,musicLevel=38,track=0,musicGain,sourceNode,sourceAt=0,seekAt=0,pendingMusic=false,musicError=false
try{
 const pref=JSON.parse(localGet(radioKey))
 if(typeof pref?.enabled==='boolean')musicEnabled=pref.enabled
 if(Number.isFinite(pref?.volume))musicLevel=bound(pref.volume,0,100)
}catch{}
initEffects()
function saveMix(){localSave(radioKey,{enabled:musicEnabled,volume:musicLevel})}
function songClock(s){return Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')}
function currentSongTime(){return sourceNode?(ctx.currentTime-sourceAt)%sourceNode.buffer.duration:seekAt}
function timeRadio(){
 const duration=buffers[track]?.duration??tracks[track][2]
 const at=currentSongTime()
 $('playTime').textContent=songClock(at)
 $('endTime').textContent=songClock(Math.round(duration))
 $('songBar').max=duration;$('songBar').value=at
}
function drawRadio(){
 const live=!!sourceNode
 tuner.classList.toggle('playing',live&&musicLevel>0)
 $('trackTitle').textContent=tracks[track][0]
 $('tuneState').textContent=musicError?'音乐未能播放，点播放重试':pendingMusic?'准备中…':!musicEnabled?'已暂停':onTrip&&journey?.paused?'骑行暂停，继续后播放':musicLevel===0?'静音':tracks[track][1]+' · 原创配乐'
 $('playSong').setAttribute('aria-label',musicError?'重试播放':musicEnabled?'暂停音乐':'播放音乐')
 $('songGlyph').setAttribute('d',musicEnabled&&!musicError?'M8 5v14m8-14v14':'M6 4l13 8-13 8Z')
 radioVolume.value=musicLevel;$('mixValue').textContent=musicLevel+'%'
 timeRadio()
}
function stopNode(){
 if(!sourceNode)return
 seekAt=currentSongTime()
 sourceNode.stop();sourceNode.disconnect();sourceNode=null
}
function radioActive(){
 return !tuner.hidden&&!document.hidden&&!(onTrip&&journey?.paused)&&musicEnabled&&!book.open&&!logbook.open&&!pitOptions.open&&!shelf.open
}
async function syncRadio(){
 if(!radioActive()){stopNode();drawRadio();return}
 if(sourceNode||pendingMusic||musicError)return
 pendingMusic=true;drawRadio()
 const index=track
 try{
  ctx??=new AudioContext()
  if(ctx.state!=='running')await ctx.resume()
  if(!musicGain){musicGain=ctx.createGain();musicGain.connect(gameOutput())}
  if(!buffers[index]){
   const bytes=atob(assets.music[index].split(',')[1])
   buffers[index]=await ctx.decodeAudioData(Uint8Array.from(bytes,ch=>ch.charCodeAt(0)).buffer)
  }
  if(index!==track||!radioActive())return
  musicGain.gain.value=musicLevel/100
  sourceNode=ctx.createBufferSource()
  sourceNode.buffer=buffers[index]
  sourceNode.loop=true
  sourceNode.connect(musicGain);sourceAt=ctx.currentTime-seekAt
  sourceNode.start(0,seekAt)
 }catch{
  sourceNode=null
  if(index===track)musicError=true
 }finally{
  pendingMusic=false;drawRadio()
  if(index!==track)syncRadio()
 }
}
function playRadio(index,resume=false){
 stopNode()
 if(!resume){track=index;seekAt=0}
 musicError=false;tuner.hidden=false
 drawRadio();syncRadio()
}
function closePlayer(restore=false){
 if(panelRadio.hidden)return
 panelRadio.hidden=true;$('tune').hidden=false
 $('tune').setAttribute('aria-expanded','false')
 if(restore)$('tune').focus({preventScroll:true})
}
export function stopRadio(){tuner.hidden=true;closePlayer();stopNode()}
function openPlayer(){
 $('tune').hidden=true;panelRadio.hidden=false
 $('tune').setAttribute('aria-expanded','true')
 drawRadio();$('playSong').focus({preventScroll:true})
}
$('tune').onclick=openPlayer
$('hideTune').onclick=()=>closePlayer(true)
$('playSong').onclick=()=>toggleMusic(musicError)
function toggleMusic(retry=false){
 musicEnabled=retry||!musicEnabled;musicError=false
 saveMix();syncRadio()
}
function skipSong(delta){
 musicEnabled=true;saveMix();playRadio((track+delta+tracks.length)%tracks.length)
}
$('nextSong').onclick=()=>skipSong(1)
$('prevSong').onclick=()=>skipSong(-1)
radioVolume.oninput=()=>{
 musicLevel=Number(radioVolume.value)
 if(musicGain)musicGain.gain.setTargetAtTime(musicLevel/100,ctx.currentTime,.018)
 drawRadio()
}
radioVolume.onchange=saveMix
document.addEventListener('pointerdown',e=>{if(!tuner.contains(e.target))closePlayer()},true)
document.addEventListener('keydown',e=>{
 if(splitActive||tuner.hidden||document.querySelector('dialog[open]')||e.metaKey||e.altKey||e.ctrlKey)return
 if(e.code==='Escape'&&!panelRadio.hidden){
  e.preventDefault();e.stopPropagation();closePlayer(true)
 }else if(e.code==='KeyR'&&!e.repeat){
  e.preventDefault();if(panelRadio.hidden)openPlayer();else closePlayer(true)
 }
},true)
document.addEventListener('visibilitychange',syncRadio)
for(const d of [book,logbook,pitOptions,shelf])new MutationObserver(syncRadio).observe(d,{attributes:true,attributeFilter:['open']})
setInterval(()=>{if(!tuner.hidden&&!panelRadio.hidden&&sourceNode)timeRadio()},250)
