// Run outside the browser to check the same compiled module and the JS binding.
import assert from 'node:assert/strict'
import {terrain} from '../viewer/kernel.js'
import {collision} from '../viewer/walk.js'
const wall=(a,b)=>[[a,0],[b,0],[b,.13],[a,.13]]
const c=collision({obstacles:[],water:[],plants:[],perimeterSolids:[wall(-7,-1),wall(1,7)]})
assert.equal(c.version,0x40001)
assert(c.clear([0,-3],[0,3]))
assert(!c.clear([-2,-3],[-2,3]))
assert(c.sweep(3,-1,0,1.85)[1]<-.3)
assert(c.sweep(3,-1,1,1.85)[0]>3.75)
assert(terrain.lawn_height(540,651)>terrain.lawn_height(616,649)+2)
assert(terrain.look_gain(200,55)===2*terrain.look_gain(100,55))
assert(terrain.look_gain(100,55)>terrain.look_gain(100,32))
assert(terrain.pace(.24)<terrain.pace(0))
console.log('Rust/WASM · movement, terrain, gate and sliding checks passed')
