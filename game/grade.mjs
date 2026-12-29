// World y is relative to a fixed lake. Geometry and camera offsets use the
// same continuous, periodic profile, including the grid before the start.
export function sampleGrade(rows,f,column=0){
 const at=(f-Math.floor(f))*rows.length,i=Math.floor(at),u=at-i
 return rows[i%rows.length][column]*(1-u)+rows[(i+1)%rows.length][column]*u
}
export function baseAltitude(d){return sampleGrade(map.rows,d/length)*.01}
export function altitude(d){return courseHeight(wrap(d),baseAltitude(d))}
export function incline(d){return Math.atan((altitude(d+1.5)-altitude(d-1.5))/3)}
export function roadside(d){return map.rows[Math.round(wrap(d)*map.rows.length/length)%map.rows.length]}
export function crossing(d,pad=0){return map.spans.find(b=>Math.abs(b.d-d)<b.half+pad)}
export function inBridge(d){return !!crossing(d)}
export function shoreline(d){
 return sampleGrade(map.rows,d/length,1)*.1
}
