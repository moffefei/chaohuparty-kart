// Build-time only. All progress is still measured along the horizontal spline.
import {CatmullRomCurve3,Vector3} from 'three'
import {readFileSync} from 'node:fs'
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url)))
export function geographicTrack(){
 const {gates,roadMetres}=read('gates.json')
 const terrain=read('terrain.json'),points=read('line.json')
 const make=points=>{
  const path=new CatmullRomCurve3(points.map(([x,z])=>new Vector3(x*4,0,z*4)),true)
  path.arcLengthDivisions=6400
  return path
 }
 const factor=terrain.lap/make(points).getLength()
 const centerline=points.map(p=>p.map(n=>+(n*factor).toFixed(6)))
 const path=make(centerline)
 for(const gate of gates){
  const {x,z}=path.getPointAt(gate.fraction)
  gate.xz=[x/4,z/4]
 }
 return {centerline,gates,roadMetres,...terrain}
}
