// The building order, colour and open water gaps vary between the six
// piers. Fractions refer to the route, never a second distance counter.
const waterGardens=[
 {stage:1,theme:0,fish:.436,sites:[[.214,1,'gate'],[.374,-1,'rock'],[.652,1,'hall'],[.74,-1,'gate']]},
 {stage:3,theme:1,fish:.567,sites:[[.17,1,'rock'],[.30,-1,'gate'],[.376,1,'hall'],[.668,-1,'rock'],[.862,1,'rock']]},
 {stage:4,theme:2,fish:.534,sites:[[.235,1,'rock'],[.394,-1,'hall'],[.747,1,'gate']]},
 {stage:5,theme:3,fish:.472,sites:[[.215,1,'hall'],[.335,-1,'rock'],[.625,1,'gate'],[.716,-1,'hall']]},
 {stage:7,theme:4,fish:.566,sites:[[.226,1,'gate'],[.298,-1,'hall'],[.401,1,'rock'],[.677,-1,'gate'],[.794,1,'hall']]},
 {stage:8,theme:5,fish:.48,sites:[[.162,1,'rock'],[.292,1,'hall'],[.491,-1,'gate'],[.683,1,'rock'],[.728,-1,'rock']]}
]
export function pierSite(f){
 const plan=waterGardens.find(v=>v.stage===f.stage)
 return {...plan,d:f.start+plan.fish*f.span}
}

// A single pass from bite to empty hook. The speeding kart gets an
// earlier cue; the sightseeing camera can stay on the face a little longer.
export function fishingPhase(gap,ride){
 return Math.max(0,Math.min(1,ride?(55-gap)/58:(78-gap)/68))
}
export function fishingView(gap){
 const ease=u=>{
  const k=Math.max(0,Math.min(1,u))
  return k*k*(3-2*k)
 }
 return ease((78-gap)/51)*ease((gap+44)/37)
}
