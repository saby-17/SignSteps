const fs=require('fs'),assert=require('node:assert/strict')
const db={lang:'ASL'},movement={result:()=>null,reset(){}},label=x=>x
const bar={},$=()=>bar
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
`)
