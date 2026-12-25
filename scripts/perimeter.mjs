// School plan and image references with confidence notes are kept beside
// the editable centerlines. No screen barrier is inferred from the parcels.
import {readFileSync} from 'node:fs'
import {group,meta,use} from './mesh.mjs'
import {grid,project} from './plan.mjs'
import {wireRun} from './court-wire.mjs'
import {trackRailings} from './track-railings.mjs'
import {boundaryRails} from './boundary-rails.mjs'
import {entrances} from './entrances.mjs'
import {closedLeaves} from './gate-hardware.mjs'

const survey=JSON.parse(readFileSync('sources/boundaries.json','utf8'))
export function perimeter(){
 meta.perimeterSolids=[]
 meta.gateOpenings=survey.passages.map(([id,area,name,reference,u,v,a,b,width])=>{
  const length=Math.hypot(a,b)
  const point=m=>project(area,u+m*a/(grid[area].k*length),v+m*b/(grid[area].k*length))
  return {id,area,name,reference,center:point(0),from:point(-3),to:point(3),width,estimated:true}
 })
 wireRun('M',[86,304],[86,940],{base:1.31,top:4.7})
 trackRailings()
 boundaryRails(survey.runs)
 group('Gate_service_F')
 for(const [area,,a,b] of survey.closed)closedLeaves(area,a,b)
 entrances()
 use('W')
}
