// Set-out measured on the 700 px E5 first-floor diagram. See sources/e5-fit.json.
// In the building frame, U points along the long wall and V towards A1.
// The site (M) axis is 10.8 degrees, the E5 facade is at 11 degrees.
const offset=.2*Math.PI/180,c=Math.cos(offset),s=Math.sin(offset)
export const e5SitePoint=(u,v)=>[927.5+c*(u-927.5)-s*(v-176),176+c*(v-176)+s*(u-927.5)]
// The two outer stairs serve recessed entrance halls. The inner flights
// are short silver-railed door approaches, seen clearly in 4421/378.
export const flights=[
 {u:851.15,width:12.46,hall:true},
 {u:898.46,width:3.85,hall:false},
 {u:957.57,width:3.85,hall:false},
 {u:1003.58,width:12.46,hall:true}
]
export const westLandings=[[796,149.4],[797,214.65]]
// Pavement centre-lines stop in front of each door. Two doors flank the
// short north extension. No public route is inferred through the block.
export const northLandings=[[852.6,131],[904.2,126.4],[951.8,126.4],[1047.2,131]]
