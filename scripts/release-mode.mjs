import {existsSync} from 'node:fs'

// A clean checkout always creates the distributable, photo-free version.
// Keep its outputs separate so a local comparison build cannot be packaged
// as a public release by mistake.
export const openBuild=process.argv.includes('--open')||!existsSync('sources/field/high1.jpg')
export const outDir=openBuild?'web':'dist'
export const roadSource='sources/roads.json'
export const signage=openBuild?'sources/inscriptions.json':'sources/signs.json'
export const sceneCache=openBuild?'work/model-public.bin':'work/scene.bin'
export const exportFile=file=>outDir+'/'+file
