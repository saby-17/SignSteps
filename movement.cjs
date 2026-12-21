const assert=require('node:assert/strict'),m=require('./movement.js')
const paths={Z:[[0,0],[-1,0],[0,1],[-1,1]],J:[[0,0],[0,.4],[0,.85],[.25,1],[.75,.95],[1,.66]]}
function run(shape,coords,left,still=false){
 m.reset()
 let n=0
 for(let i=1;i<coords.length;i++)for(let j=0;j<5;j++){
  const [x,y]=coords[i-1].map((v,k)=>still?0:v+(coords[i][k]-v)*j/4)
  const p=Array.from({length:21},()=>({x:.54+x*.17,y:.57+y*.17,z:0}))
  p[9].y-=.15;p[5].x+=.065;p[17].x-=.065
  p[10].y-=.17;p[12].y-=.1
  if(shape){let tip=shape==='Z'?8:20;p[tip-2].y-=.20;p[tip].y-=.3}
  if(left)p.forEach(v=>v.x=1-v.x)
  m.push(p,n++*65)
 }
 return m.result()
}
for(let letter of ['J','Z']){
 for(let mirrored of [false,true]){
  let r=run(letter,paths[letter],mirrored);assert.equal(r?.label,letter);assert(r.confidence>=.7)
  for(let bad of [run(letter,paths[letter],mirrored,true),run(letter,paths[letter].slice().reverse(),mirrored),run(null,paths[letter],mirrored)])assert(!bad||bad.label!==letter||bad.confidence<.7)
 }
}
console.log('Motion paths, mirrored hands and negative controls passed')
for(let mirrored of [false,true]){
 m.reset()
 for(let i=0;i<13;i++){
  const p=Array.from({length:21},()=>({x:.5,y:.6,z:0}))
  p[5].x=.59;p[17].x=.41;p[9].y=.41+.10*Math.sin(Math.PI*i/12)
  p[4].y=.45
  m.push(p,90*i,mirrored?'Left':'Right')
 }
 assert.equal(m.result().label,'YES')
 assert(m.result().confidence>=.7)
}
m.push([],5000)
assert.equal(m.result(),null)
console.log('Fist motion and lost tracking checks passed')
