// App-only hooks. The wrappers own navigation outside the offline document.
window.kartSuspend=()=>{
 clearPad()
 freeze()
 stopNode()
}

window.kartBack=()=>{
 // Use the active modal first, including the item on top of another modal.
 const modal=document.activeElement?.closest('dialog[open]')||
  [phoneLink,sprintDialog,book,logbook,shelf,roster,manual,pitOptions,result].find(d=>d.open)||
  document.querySelector('dialog[open]')
 if(modal){
  if(modal.requestClose)modal.requestClose()
  else if(modal.dispatchEvent(new Event('cancel',{cancelable:true})))modal.close()
 }else if(!panelRadio.hidden)closePlayer(true)
 else if(onTrip){
  if(!journey)$('backRace').click()
  else if(journey.paused||journey.finished)$('backTrip').click()
  else restTrip()
 }else if(state.running&&!state.done)openOptions()
 else return false
 return true
}
