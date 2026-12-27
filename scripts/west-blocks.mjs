// West roundabout street walls. The south end of B1 and the north end
// of C1 are not mirror images. Source comparisons in sources/west-gate.json.
import {loc,meta,p,rand,rect,tone,pad} from './mesh.mjs'
import {tools} from './barrier-parts.mjs'
import {omitStairFromScatter,preservePlantingArea} from './court-steps.mjs'

// u,v use the plan's half-metre grid. Heights from the building datum are
// metres. Every elevation is written from left to right as seen outside.
const stone=0xe1ded4,shade=0xb7b5b1,cap=0x9b9990,cream=0xfffdf3
const zinc=0x8f9895,shadow=0x393f40,graphite=0x50525b
const sky=[0x394e59,0x475a62,0x41545e,0x324852,0x4a6169]
function frame(base,x=0,z=0,dx=1,dz=0){
 return tools((u,h,d)=>p(x+dx*u-dz*d,z+dz*u+dx*d,base+h))
}
const west=(base,x)=>frame(base,x,0,0,1)
const footprint=(id,poly,levels)=>{
 const pts=poly.map(v=>loc(...v))
 meta.foot.push({id,pts,levels})
}
function block(id,edges,prior=edges){
 const obstacle={id,pts:rect(...edges).map(v=>loc(...v))}
 meta.obstacles.push(obstacle)
 // Keep the original bulk as the deterministic tree-scattering exclusion.
 // Walkers instead see the real pier edges and the open gaps between them.
 if(prior===null)omitStairFromScatter(obstacle)
 else if(prior!==edges)preservePlantingArea(obstacle,rect(...prior).map(v=>loc(...v)))
}

function light(f,a,b,lo,hi,n,rows,d=.11,trim=zinc){
 const {box,quad}=f
 box(a-.109,d-.117,b+.109,d-.021,lo-.067,hi+.085,shadow)
 const heights=[lo,...rows,hi],w=(b-a)/n
 for(let j=0;j<heights.length-1;j++){
  const l=heights[j],h=heights[j+1]
  for(let i=0;i<n;i++){
   const x=a+i*w,r=x+w
   const c=sky[(Math.floor(Math.abs(a))+i+3*j)%sky.length]
   quad([x,l,d],[r,l,d],[r,h,d],[x,h,d],c,11)
  }
 }
 for(let i=0;i<=n;i++){
  const x=a+i*w,w0=i===0||i===n?.091:.061
  box(x-w0,d-.011,x+w0,d+.137,lo-.042,hi+.07,trim)
 }
 for(let h of heights)box(a-.064,d+.01,b+.064,d+.102,h-.039,h+.044,trim)
 box(a-.166,d-.095,b+.166,d+.236,lo-.087,lo-.034,cap,33)
}

// A restrained return on the less documented long sides. Keep the original
// two/three-storey rhythm there rather than suggesting new points of access.
function returnWall(f,a,b,levels,h,bays){
 const {box}=f
 const step=(b-a)/bays
 box(a,-.125,b,.093,-.411,.445,0xbcb4a6,9)
 box(a,-.123,b,.058,h-.319,h,shade,39)
 for(let i=0;i<bays;i++){
  const x=a+step*(i+.5),w=step*.309
  for(let j=0;j<levels;j++){
   const y=.844+j*(h-.417)/levels,k=(j+1)*(h-.417)/levels-.614
   light(f,x-w,x+w,y,k,2,[k-.594],.098)
  }
 }
}

function flatCap(f,x,z,r,b,h){
 f.box(x-.124,z-.112,r+.117,b+.115,h-.107,h+.093,0x999992)
 for(let u of [x+.118,r-.118])f.box(u-.175,z-.047,u+.175,b+.046,h+.072,h+.461,shade,39)
 for(let v of [z+.114,b-.114])f.box(x+.273,v-.161,r-.273,v+.161,h+.073,h+.459,shade,39)
}

// The slate mono-pitches at the two outer ends turn at right angles to
// the flat roofs. Upper edge meets the masonry blade. Closed dark soffit.
function pitch(f,a,b,d,e,h,k,y){
 const A=[a,h,d],B=[b,k,d],C=[b,k,e],D=[a,h,e]
 const lower=([x,j,z])=>[x,j-.23,z]
 f.quad(A,B,C,D,0x777270,10)
 f.quad(lower(A),lower(D),lower(C),lower(B),0x534f4c)
 for(let [p,q] of [[A,D],[D,C],[C,B],[B,A]])f.quad(p,q,lower(q),lower(p),0x514d4b)
 f.quad([a,y,d-1.24],[b,y,d-1.24],[b,k-.191,d-1.24],[a,h-.191,d-1.24],graphite)
 const z=e+.757
 f.quad([a,y,z],[a,h-.166,z],[b,k-.166,z],[b,y,z],shade,39)
}

// The inset square with the metal cross is visible at both outer shoulders.
// It is a recess, separate from the pair of large openings over the passage.
function grille(f,x,y,d){
 const {box,quad}=f
 box(x-1.024,d-.04,x+1.024,d+.007,y-.525,y+.525,0x252829)
 for(let s of [-1,1]){
  box(x+s*1.13-.111,d-.029,x+s*1.13+.111,d+.172,y-.61,y+.604,shade,39)
  box(x-1.042,d-.016,x+1.042,d+.164,y+s*.56-.064,y+s*.56+.064,shade,39)
  quad([x-.95,y-.47*s-.031,d+.054],[x+.95,y+.47*s-.031,d+.054],
       [x+.95,y+.47*s+.031,d+.054],[x-.95,y-.47*s+.031,d+.054],0xc2c0b7,21)
 }
}

function parapet(f,l,r,y,h,d,w,col=stone){
 f.box(l,d-w,r,d,y,h,col,39)
 f.box(l-.037,d-w-.072,r+.037,d+.085,h,h+.106,cap,33)
}

// Rectangular pattern of square vents between the two upper windows in
// the 2019 oblique view. The model leaves a real hole through the screen.
function vents(f){
 const {box}=f,l=969.64,r=981.84,d=.586,w=.604
 const cols=5,step=(r-l)/cols,side=.718
 let floor=7.526
 for(let y of [8.229,9.154,10.079]){
  box(l,d-w,r,d,floor,y,stone,39)
  for(let i=0;i<=cols;i++){
   const x=l+i*step
   box(Math.max(l,x-(step-side)*.5),d-w,Math.min(r,x+(step-side)*.5),d,y,y+side*.5,stone,39)
  }
  floor=y+side*.5
 }
 box(l,d-w,r,d,floor,11.599,stone,39)
 box(l-.05,d-w-.06,r+.05,d+.067,11.599,11.704,cap,33)
}

// B1 has a dark stepped west front, a glazed outer corner and a masonry
// wall rising above the roof. The B1 screen is solid next to the passage.
function bWest(base){
 const f=west(base,174.353),{box}=f
 box(930.052,-1.45,996,0,-.7,10.526,graphite)
 box(929.916,-.378,996,.514,-.57,.393,0xc6bfb3,9)
 // The outer, north-facing end of the front wing.
 box(929.966,-.32,934.62,.348,.357,9.841,stone,39)
 for(let y of [.719,4.468])light(f,930.55,934.21,y,y+2.679,2,[y+1.487],.383)
 box(934.62,-.19,952.35,.437,.389,8.36,graphite)
 box(934.62,-.105,951.811,.233,8.36,10.509,graphite)
 for(let x of [936.53,943.61,948.52]){
  for(let y of [.882,4.27,8.696])light(f,x,x+2.391,y,y+1.651,2,[],y>8?.29:.511)
 }
 box(951.798,-13.84,953.43,.804,-.711,13.65,stone,39)
 box(951.729,-13.879,953.495,.866,13.65,13.752,cap,33)
 pitch(f,928.99,952.582,1.419,-13.7,10.585,13.087,10.514)

 // The lower ribbon, upper glazing and narrow full-height return are
 // separate openings. Their mullions align across the dark spandrels.
 box(953.43,-.11,996,.451,.389,.624,graphite)
 box(953.43,-.105,970.71,.439,.606,4.56,graphite)
 box(966.626,.362,970.11,.481,.61,3.994,0xd5c7ad,7)
 for(let [l,r,n] of [[970.711,980.51,5],[980.886,992.476,6]]){
  light(f,l,r,.625,3.278,n,[1.277,2.519],.121)
 }
 box(980.51,-.047,980.886,.478,.6,3.327,graphite)
 box(970.71,-.041,992.5,.593,3.291,4.56,graphite)
 for(let [l,r,n] of [[953.548,963.207,5],[963.59,976.834,7],[977.221,992.465,8]]){
  light(f,l,r,4.556,7.577,n,[5.351,6.695])
 }
 for(let x of [963.205,976.83])box(x,-.08,x+.39,.503,4.555,7.589,graphite)
 light(f,992.716,997.254,.629,7.615,3,[1.272,2.523,4.01,5.378,6.723],.123)
 box(992.475,-.074,992.718,.477,.39,7.644,graphite)
 box(997.294,-.411,998.32,.612,-.489,11.734,stone,39)
 // The recessed centre screens a darker wall. Keep both flanks solid
 // around the two upper light wells in the west-facing grey block.
 for(let [a,b,x] of [[953.43,969.64,957.31],[981.84,997.307,985.28]]){
  box(a,-.151,b,.437,7.592,9.943,graphite)
  box(a,-.191,x,.443,9.943,11.435,graphite)
  box(x+5.54,-.178,b,.443,9.943,11.435,graphite)
  box(x,-.134,x+5.54,.449,11.19,11.435,graphite)
  box(a-.045,-.32,b+.04,.517,11.435,11.535,0x7f8180)
  light(f,x,x+5.54,9.953,11.211,4,[],.106)
 }
 vents(f)
}

function bOne(base){
 const f=frame(base),{box}=f
 // Set the higher central volume back from the street. Its top and the
 // narrower north wing are distinct in the view from the west.
 box(174.661,930,291,996,-.739,10.396,0xb7b8b2,39)
 box(187.2,930.112,290.826,995.876,10.348,14.719,stone,39)
 box(191,915,268,930.13,-.674,12.13,0xc6c1bc,39)
 flatCap(f,191,915,268,929.711,12.13)
 flatCap(f,187.153,930.21,290.853,995.8,14.719)
 box(174.612,952.728,187.279,997.36,10.34,10.518,0x8d8c84)
 box(174.56,952.592,187.122,997.355,10.511,10.605,0x999994)
 const tall=west(base,187.211)
 parapet(tall,929.741,1006.131,10.413,15.324,0,1.845)
 grille(tall,933.81,13.266,.028)
 // Freestanding end and roof of the short return at the south corner.
 const end=west(base,176.21)
 parapet(end,997.768,1006.122,-.742,15.324,.08,2.232)
 box(176.201,1004.863,187.331,1006.114,10.041,15.32,stone,39)
 box(176.229,1004.826,187.226,1006.169,15.315,15.428,cap,33)
 box(178.323,995.53,204.128,1004.715,8.776,9.16,0x978e7e)
 box(178.286,995.411,204.163,1004.795,9.151,9.253,cap,33)
 box(177.932,995.817,188.462,1004.956,9.213,10.553,stone,39)
 box(174.509,995.934,176.25,998.257,-.573,10.445,0x686764)
 for(let x of [192,201]){
  box(x,1001.9,x+1.39,1003.31,-.679,8.931,stone,39)
  box(x-.067,1001.834,x+1.443,1003.362,-.284,.422,0xc2bab2,9)
 }
 // Short curtain wall turning into the pedestrian lane.
 const side=frame(base,0,998.237)
 light(side,174.423,176.16,.824,7.736,2,[1.298,2.588,4.019,5.385,6.724])
 const south=frame(base,0,996)
 light(south,178.532,199.624,.465,8.39,10,[1.379,2.813,4.008,5.42,6.767])
 for(let h of [3.736,7.469])south.box(178.447,.156,199.718,.39,h,h+.237,graphite)
 bWest(base)
 returnWall(south,204.288,290.867,2,10.409,10)
 returnWall(frame(base,291,0,0,-1),-995.85,-930.17,2,10.418,7)
 returnWall(frame(base,0,915,-1,0),-267.892,-191.109,2,11.612,9)
 return base+15.43
}

// C1. Two long slots with small square holes above them. The piers and
// their connecting beams are separate solids, so trees show through them.
function screen(base){
 const f=west(base,172),{box}=f
 for(let [a,b] of [[1025,1029.34],[1031.18,1035.38],[1037.25,1039.134]]){
  box(a,-1.616,b,.139,-.718,12.515,stone,39)
  box(a-.021,-1.639,b+.021,.15,-.449,.222,0xc7bfb5,9)
 }
 for(let [a,b]of [[1029.34,1031.18],[1035.38,1037.25]]){
  box(a,-1.615,b,.139,10.468,11.021,stone,39)
  box(a,-1.615,b,.139,12.034,12.515,stone,39)
 }
 box(1024.953,-1.686,1039.164,.203,12.513,12.63,cap,33)
}

function balcony(f,l,r){
 const {box}=f
 box(l,-1.737,r,-1.619,9.453,11.639,0x2c3540)
 light(f,l+.09,r-.09,9.541,11.559,2,[],-1.559)
 for(let h of [9.595,10.254,10.375])box(l,-.033,r,.045,h,h+.042,zinc,21)
 for(let i=0;i<=11;i++){
  const x=l+.036+(r-l-.072)*i/11
  box(x-.018,-.019,x+.018,.024,9.59,10.292,zinc,21)
 }
}

function cWest(base){
 const f=west(base,172.278),{box}=f
 screen(base)
 // The front cladding wraps the first bay. On the north return there
 // is a vertical strip of glazing seen through the second stone opening.
 box(1038.767,-6.784,1061.097,.019,-.594,9.48,0x423e3d)
 box(1038.767,-5.941,1043.722,.362,-.593,12.153,shade,39)
 box(1038.692,-5.979,1043.792,.387,12.129,12.258,cap,33)
 light(f,1039.235,1042.783,.64,3.569,3,[2.098],.387)
 const lane=frame(base,0,1038.804,-1,0)
 light(lane,-178.11,-173.995,.534,10.359,3,[2.417,3.941,6.994,8.03],.169)
 for(let h of [3.74,7.226])lane.box(-178.291,.41,-173.942,.497,h,h+.587,0x40596a)
 // Open gallery above the front wall. The dark back is set in by 0.8 m.
 const high=west(base,177.947)
 high.box(1039.062,-2.38,1094.181,.097,11.505,12.521,stone,39)
 high.box(1038.954,-2.42,1094.262,.159,12.509,12.619,cap,33)
 high.box(1039.062,-1.847,1050.088,-.021,9.473,11.512,shade,39)
 for(let i=0;i<6;i++){
  const a=1050.075+i*7.336
  high.box(a,-1.815,a+1.391,.073,9.451,11.516,stone,39)
  balcony(high,a+1.391,a+7.336)
 }
 // Dark reveal below the gallery, a broad cream plaster surround and
 // two-storey white mullions. Openings vary across the long west wing.
 box(1043.722,-.171,1061.114,.437,8.501,9.518,cream,7)
 box(1043.722,-.187,1045.293,.486,-.278,8.504,cream,7)
 light(f,1045.292,1059.226,.42,8.459,6,[1.589,3.669,4.521,6.552,7.949])
 box(1045.233,.232,1059.39,.593,3.849,4.617,cream,7)
 box(1059.225,-.201,1061.097,.486,-.396,8.506,cream,7)
 for(let x of [1045.229,1059.33])box(x-.367,-.167,x+.366,.763,-.433,9.526,cream,7)
 box(1038.773,-1.316,1061.118,.569,-.582,.383,0xb9afa3,9)

 const w=west(base,176.287)
 w.box(1061,-2.192,1094.389,0,-.585,9.445,graphite)
 w.box(1061,.005,1094.381,.521,8.522,9.575,cream,7)
 let last=1061
 for(let [l,r,n] of [[1062.18,1072.83,4],[1075.97,1085.76,4],[1088.484,1092.57,2]]){
  w.box(last,-.186,l,.602,-.421,8.541,cream,7)
  light(w,l,r,.571,8.516,n,[1.494,3.739,4.746,6.38,7.76],.144)
  w.box(l,.252,r,.668,3.915,4.647,cream,7)
  last=r
 }
 w.box(last,-.161,1094.372,.62,-.403,8.541,cream,7)
 w.box(1061,-.348,1094.422,.658,-.418,.447,0xbeb6a8,9)
 // The recessed bay below the south mono-pitch has three tall slots.
 w.box(1094.366,-1.912,1115.93,.01,-.501,9.224,0x55555e)
 w.box(1094.399,-.04,1116.023,.635,8.23,9.492,cream,7)
 w.box(1094.41,-.17,1101.832,.631,3.935,4.762,cream,7)
 for(let [y,h]of [[.403,3.851],[4.818,8.208]])light(w,1094.592,1101.7,y,h,3,[(y+h)*.5])
 let x0=1101.832
 for(let x of [1105,1107.53,1110.06]){
  w.box(x0,-.092,x,.639,-.385,8.236,cream,7)
  light(w,x,x+.772,.855,8.185,1,[2.056,3.356,4.578,5.839,7.038],.12,0x969a98)
  w.box(x,.219,x+.772,.633,3.928,4.734,cream,7)
  x0=x+.772
 }
 w.box(x0,-.081,1116.057,.639,-.387,8.232,cream,7)
 w.box(1101.8,-.093,1116.097,.663,-.341,.783,0xc3baac,9)
 pitch(w,1093.696,1117.141,.99,-12.89,12.79,9.745,9.288)
 // Narrow stone blade turns the corner. Square cross-braced inset faces
 // the gate, separate from the classroom windows to its right.
 const fin=frame(base,0,1094.5,-1,0)
 fin.box(-191.42,-.079,-171.45,1.395,-.502,13.523,shade,39)
 fin.box(-191.475,-.11,-171.376,1.444,13.511,13.636,cap,33)
 grille(fin,-173.828,10.921,1.428)
}

// The north-facing curtain on the original C1 volume ends at the west
// return. Keep the three stone blades at the east end clear of the glass.
function cNorth(base){
 const {box}=frame(base)
 const f=frame(base,0,1061,-1,0)
 box(199.01,1061.135,245.242,1065.318,9.326,11.386,shade,39)
 box(199.015,1061.116,245.29,1065.352,11.346,11.515,cap,33)
 light(f,-239.186,-199.057,.346,11.131,9,[1.546,2.782,3.784,5.19,6.553,7.576,9.142,10.15],.564)
 for(let i=0;i<=9;i++){
  const x=199.057+(239.186-199.057)*i/9
  box(x-.106,1060.106,x+.106,1060.462,.205,11.242,0xa7b0a9)
 }
 for(let h of [3.82,7.64])box(199.01,1059.942,239.328,1060.425,h-.123,h+.147,0x646661)
 box(199.02,1060.302,239.333,1060.994,11.118,11.468,shade,39)
 box(239.246,1060.764,253.988,1061.683,.022,10.985,stone,39)
 for(let i=0;i<3;i++)box(244+3*i,1060,245.25+3*i,1066,-.644,11.79,shade,39)
}

function cOne(base){
 const f=frame(base),{box}=f
 box(176.31,1061,254,1116,-.64,9.411,stone,39)
 box(189.158,1061.201,253.875,1115.909,9.307,11.048,0xbfbeb9,39)
 box(172.418,1039.108,199,1061.187,-.656,9.418,0xcdc8bb,39)
 box(179.555,1039.144,198.923,1061.186,9.365,11.819,shade,39)
 flatCap(f,179.591,1039.172,198.91,1061.098,11.807)
 flatCap(f,189.223,1061.364,253.975,1115.92,11.052)
 box(176.278,1061,189.197,1094.403,9.37,9.504,0x8f8a82)
 box(172.292,1039.124,179.578,1061.132,9.278,9.488,0x8f8a82)
 // Back wall closes the high gallery. The west gallery and the shorter
 // body project by different amounts, as in the aerial view.
 box(179.717,1061.04,189.262,1093.822,9.414,11.427,0x777471,39)
 box(177.916,1060.889,189.323,1094.186,11.425,11.576,0x918d86)
 cWest(base)
 returnWall(frame(base,0,1116),176.616,253.847,3,9.387,10)
 returnWall(frame(base,254,0,0,-1),-1115.728,-1061.202,3,9.402,7)
 cNorth(base)
 returnWall(frame(base,199,0,0,-1),-1060.872,-1039.183,3,9.396,3)
 return base+13.636
}

export function westBlocks(q,base){
 const b=q.id==='B1'
 // Preserve the two random draws per formerly generated window elsewhere.
 const draws=b?184:162
 for(let i=0;i<draws;i++)rand()
 for(let [i,part]of q.rects.entries()){
  const [a,z,r,d,n=q.levels]=part
  let outline=rect(a,z,r,d)
  if(b&&i===0)outline=[[174,930],[291,930],[291,996],[178.442,996],[178.442,1006.122],[176.13,1006.122],[176.13,998.32],[174,998.32]]
  if(!b&&i===1)outline=[[172,1025],[173.616,1025],[173.616,1038.767],[199,1038.767],[199,1064],[172,1064]]
  footprint(q.id,outline,n)
  if(!b&&i===1)block(q.id,[172,1038.767,199,1064],part)
  else block(q.id,part)
  pad(a-2.18,z-2.18,r+2.18,d+2.18,0xd2c7af,.039+.004*i)
 }
 if(b){
  block(q.id,[176.13,997.768,178.442,1006.122],[180.9,998,183.02,1004.36])
  block(q.id,[173.743,996,176.24,998.328],null)
  for(let x of [192,201])block(q.id,[x,1001.9,x+1.39,1003.31])
  return bOne(base)
 }
 for(let [l,r] of [[1025,1029.34],[1031.18,1035.38],[1037.25,1039.134]])block(q.id,[171.861,l,173.616,r],null)
 block(q.id,[171.44,1093.1,176,1094.6])
 return cOne(base)
}
