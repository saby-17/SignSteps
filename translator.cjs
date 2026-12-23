const fs=require('fs'),assert=require('node:assert/strict')
const db={lang:'ASL'},movement={result:()=>null,reset(){}},label=x=>x
const bar={dataset:{}},$=()=>bar
const one=[[234,239],[249,220],[258,194],[245,181],[227,178],[233,165],[235,138],[235,119],[234,104],[215,173],[220,159],[229,184],[227,193],[201,183],[207,176],[218,198],[214,203],[188,197],[194,189],[205,202],[203,207]]
eval(['studio','conversation','translator'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n')+`
renderText=()=>{}
const msg={dataset:{}}
for(const lang of ['ASL','ISL']){
 db.lang=lang;trState={}
 const send=(p,t)=>translateFrame(p,480,360,msg,t)
 let h=one.map(([x,y])=>({x:x/480,y:y/360}))
 for(let i=0;i<18;i++)send([h],i*80)
 assert.deepEqual(translations[lang],['1'])
 send([],1600);send([],1800)
 for(let i=0;i<10;i++)send([h.map(v=>({x:1-v.x,y:v.y}))],2000+i*80)
 assert.deepEqual(translations[lang],['1','1'])
}
console.log('Tilted wrist, hold, release, mirror and language isolation passed')

const input=one.map(([x,y])=>({x:x/480,y:y/360}))
const sample=delta=>sampleGesture(Array.from({length:10},(_,i)=>vector([input.map(p=>({...p,x:p.x+i*delta}))],480,360)))
assert(distanceGesture(sample(.02),sample(.02))===0)
assert(distanceGesture(sample(.02),sample(-.02))>.19)
assert(distanceGesture(sample(.02),sample(0))>.19)
assert.equal(distanceGesture(sample(0),sampleGesture([vector([input,input],480,360)])),Infinity)
console.log('Personal gesture path and hand-count checks passed')

const example={name:'Across',pattern:sample(.02)}
const series=(ms,dir=1)=>Array.from({length:13},(_,i)=>({...vector([input.map(p=>({...p,x:p.x+dir*.18*(i/12)**1.45}))],480,360),time:i*ms/12}))
for(const duration of [520,850,1200]){
 const h=series(duration)
 assert.equal(recogniseExamples(h,[example,example]).name,'Across')
 assert.equal(recogniseExamples(h,[example,{...example,name:'Other'}]).ambiguous,true)
 assert(!recogniseExamples(series(duration,-1),[example]).name)
 assert(!recogniseExamples(series(duration,0),[example]).name)
}
assert.equal(recogniseExamples(series(280,0),[{name:'Still',pattern:sample(0)}]).name,'Still')
db.lang='ISL';trState={};translations.ISL=[]
const hand=Array.from({length:21},()=>({x:.35,y:.65}))
  for(let i of [5,9,13,17]){
   const x=.415-(i-5)*.01
   for(let j=0;j<4;j++)hand[i+j]={x,y:[.46,.4,.44,.51][j]}
  }
  hand[2]={x:.404,y:.53};hand[4]={x:.497,y:.385}
  const other=hand.map(p=>({...p,x:1-p.x}))

for(let i=0;i<10;i++)translateFrame([other,hand],480,360,msg,i*80)
assert.deepEqual(translations.ISL,['A'])
translateFrame([],480,360,msg,1000)
translateFrame([],480,360,msg,1200)
for(let i=0;i<7;i++)translateFrame([hand,other.map(p=>({...p,x:p.x+.12}))],480,360,msg,1300+i*80)
assert.deepEqual(translations.ISL,['A'])
console.log('Two-hand ISL, variable speeds, direction, stillness and ties passed')
`)
