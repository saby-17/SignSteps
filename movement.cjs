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
// Prompted recognisers must reject a stationary hand at the target.
function traceWord(name,still){
 m.reset()
 const face={x:.5,y:.36,size:.2,top:.2}
 for(let j=0;j<=20;j++){
  const t=still?1:j/20,angle=t*2*Math.PI
  const p=Array.from({length:21},()=>({x:0,y:0}))
  for(let i of [8,12,16,20]){
   const x=(i-14)*.011
   p[i-3]={x:x*.6,y:-.1};p[i-2]={x,y:-.14}
   p[i]={x,y:name==='SORRY'||name==='WATER'&&i===20?-.08:-.22}
  }
  p[4]={x:-.11,y:-.11}
  const circle=['SORRY','PLEASE'].includes(name),thanks=name==='THANK YOU',water=name==='WATER'
  const anchor=p[circle?9:thanks?12:water?8:4]
  const dx=.5+(circle?.04*Math.cos(angle):thanks?0:.05*(1+Math.cos(angle*(water?1.5:.5))))-anchor.x
  const dy=(circle?.6+.04*Math.sin(angle):thanks?.36+.12*t:name==='DAD'?.216:name==='MOM'?.402:.36)-anchor.y
  m.push(p.map(v=>({x:v.x+dx,y:v.y+dy})),j*50,'Right',1,face)
 }
 return m.practice(name)
}
for(const name of ['SORRY','PLEASE','THANK YOU','MOM','DAD','WATER']){
 assert(traceWord(name,false)>=.7,name)
 assert(traceWord(name,true)<.7,name)
}
console.log('Six prompted word paths and stationary controls passed')
