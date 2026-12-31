import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Script} from 'node:vm'

const script=new Script(readFileSync(new URL('./pad.mjs',import.meta.url),'utf8'))
function setup(){
 const buttons=Array.from({length:16},()=>({pressed:false}))
 const device={index:1,mapping:'standard',axes:[0,0],buttons}
 const classes=new Set()
 const view={body:{classList:{add:k=>classes.add(k),remove:k=>classes.delete(k)}},hasFocus:()=>true}
 const item=(left,top,onclick)=>({
  onclick,click:onclick,focus(){view.activeElement=this},scrollIntoView(){},
  getBoundingClientRect:()=>({left,top,width:100,height:50}),
  getClientRects:()=>[{}]
 })
 function resume(){g.phase='run'}
 const sheet=new EventTarget()
 const start=item(0,0,resume),route=item(125,0,()=>{g.phase='dialog';back.focus()})
 const stage=item(0,0,resume),back=item(0,75,()=>{g.phase='cover'})
 sheet.addEventListener('cancel',()=>nodes.buttons.firstElementChild.onclick())
 sheet.querySelectorAll=()=>[stage,back]
 const nodes={start,cover:{querySelectorAll:()=>[start,route]},sheet,buttons:{firstElementChild:back}}
 const g={
  phase:'cover',window:new EventTarget(),navigator:{getGamepads:()=>[null,device]},Event,
  document:view,performance:{now:()=>0},$:id=>nodes[id],resume,
  pauseGame(){g.phase='dialog';nodes.buttons.firstElementChild=stage;stage.focus()}
 }
 script.runInNewContext(g)
 function frame(...pressed){
  for(const [i,b] of buttons.entries())b.pressed=pressed.includes(i)
  g.pollPad()
  const input={x:0,z:0,a:false,b:false,tap:false,tapB:false}
  g.mixPad(input)
  return input
 }
 return {g,view,device,frame,classes,stage,route}
}

test('D-pad and stick move actual menu focus. Confirm and back require a fresh press',()=>{
 const {g,view,device,frame,classes,stage,route}=setup()
 device.axes=[.07,-.13]
 frame()
 assert.equal(classes.size,0)
 assert.equal(view.activeElement,undefined)
 frame(15)
 assert.equal(view.activeElement,route)
 assert.ok(classes.has('using-pad'))
 frame(0)
 frame(0)
 assert.equal(g.phase,'dialog')
 frame()
 frame(1)
 assert.equal(g.phase,'cover')
 frame()
 frame(15)
 frame(0)
 frame()
 device.axes=[0,-.94]
 frame()
 assert.equal(view.activeElement,stage)
 frame(0)
 assert.equal(g.phase,'run')
 assert.equal(frame(0).a,false)
 device.axes=[0,0]
 frame()
 assert.equal(frame(0).tap,true)
 assert.equal(frame(0).tap,false)
 assert.equal(frame(0).a,true)
})

test('Analogue movement, both action mappings and pause do not leak inputs across dialogs',()=>{
 const {g,frame,device}=setup()
 frame(9)
 frame()
 device.axes=[.6,-1]
 const first=frame(2)
 assert.ok(Math.abs(first.x-.5)<.001)
 assert.equal(first.z,-1)
 assert.ok(first.tapB&&first.b)
 assert.equal(frame(2).tapB,false)
 assert.equal(frame(12).x,0)
 assert.equal(frame(1).tapB,true)
 device.axes=[0,0]
 frame(9)
 frame(9)
 assert.equal(g.phase,'dialog')
 frame()
 frame(9)
 assert.equal(g.phase,'run')
 frame()
 frame(9)
 frame()
 frame(1)
 assert.equal(g.phase,'run')
 assert.equal(frame(1).b,false)
})

test('Only disconnect of a controller in use pauses. Keyboard or touch can reclaim control',()=>{
 for(const input of ['disconnect','keydown','pointerdown']){
  const {g,frame,device,classes}=setup()
  g.phase='run'
  frame(0)
  if(input!=='disconnect'){
   g.window.dispatchEvent(new Event(input))
   assert.equal(frame(0).a,false)
  }
  device.connected=false
  assert.equal(frame(0).a,false)
  assert.equal(classes.size,0)
  assert.equal(g.phase,input==='disconnect'?'dialog':'run')
 }
})

test('Unsupported, background, and blocked Gamepad access leave existing controls usable',()=>{
 const {g,frame,view,device}=setup()
 device.mapping=''
 frame(0)
 device.mapping='standard'
 view.hidden=true
 frame(0)
 view.hidden=false
 delete g.navigator.getGamepads
 frame(0)
 let calls=0
 g.navigator.getGamepads=()=>{calls++;throw Error('denied')}
 frame(0)
 frame(0)
 assert.equal(calls,1)
 assert.equal(g.phase,'cover')
 const input={x:.8,z:0,a:false,b:true,tap:false,tapB:true}
 g.mixPad(input)
 assert.deepEqual(input,{x:.8,z:0,a:false,b:true,tap:false,tapB:true})
})
