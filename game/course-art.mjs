// Cut an aperture in the lake at the tunnel. There is no per-fragment
// masking, stencil state or global water toggle to leak into other viewports.
export function courseWater(){
 const outline=new T.Shape()
 outline.moveTo(-7500,-7500);outline.lineTo(-7500,7500)
 outline.lineTo(7500,7500);outline.lineTo(7500,-7500);outline.closePath()
 for(const [run,width] of [[lakeRun,24],[metroRun,21]]){
  const path=new T.Path()
  for(const side of [-1,1]){
   for(let i=0;i<=60;i++){
    const d=run.start+(run.end-run.start)*(side<0?i:60-i)/60
    const p=at(d,side*width/roadOffset(1))
    if(side<0&&!i)path.moveTo(p.x,-p.z)
    else path.lineTo(p.x,-p.z)
   }
  }
  path.closePath();outline.holes.push(path)
 }
 return new T.ShapeGeometry(outline)
}
// Clear the coarse height-map cells at the tunnel, including diagonals.
// Use the original elevation beyond this strip so the skyline stays intact.
export function tunnelExcavation(){
 const cuts=[lakeRun,metroRun].map(({start,end})=>{
  const centers=[],bounds=new T.Box3()
  for(let d=start;d<=end;d+=12){
   const p=at(d);centers.push(p);bounds.expandByPoint(p)
  }
  return {centers,bounds:bounds.expandByScalar(48)}
 })
 return (x,z)=>cuts.some(({centers,bounds})=>{
  if(x<bounds.min.x||x>bounds.max.x||z<bounds.min.z||z>bounds.max.z)return false
  return centers.some(p=>(p.x-x)**2+(p.z-z)**2<42*42)
 })
}
export function featurePaving(d,row){
 const f=courseFeature(d)
 if(!f)return
 const aqua=f===lakeRun,park=f===parkRun,metro=f===metroRun
 const k=featureMix(f,d,park?16:28)
 const lamp=Math.cos((d-f.start)*Math.PI/(aqua?9:12))
 const asphalt=new T.Color(row[1][3]).lerp(new T.Color(park?0x334063:aqua?0x296780:metro?0x354567:0x435067),k)
 asphalt.multiplyScalar(1+(.15*lamp+(aqua?.05*Math.cos(d*.89):0))*k)
 row[1]=[...row[1].slice(0,3),asphalt]
 const edge=park?0xffb928:aqua?0x60f9ff:metro?0xff4d54:0xffda71
 for(const side of [-1,1])row.push([side*6.02,side*6.16,.031,edge])
}
const featureModels=[]
export function buildFeatureModels(){
 const makers={metro:makeMetro,lake:makeAquaTunnel,ridge:makeRidgeTunnel,park:makeParkCoaster}
 for(const f of courseFeatures){
  const model=makers[f.id](f)
  model.root.name=f.label
  model.root.visible=false
  world.add(model.root)
  featureModels.push({...model,f})
 }
}
// Set state per pass, including independent split-screen cameras.
export function stageFeatureModels(s,time,shared=false,inspect=false){
 for(const {root,frame,f} of featureModels){
  const visible=s>=f.start-(f===metroRun?230:425)&&s<=f.end+310
  root.visible=visible
  if(!visible)continue
  const ahead=shared?Math.max(...cars.map(c=>c.s)):s
  // Cut the shell only behind the lead car. The entrance stays visible
  // during the approach, and a high pack camera never clips the ceiling.
  const open=inspect||shared&&ahead>=f.start-14
  frame(s,time,open,ahead)
 }
}
