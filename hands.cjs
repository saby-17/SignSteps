const fs=require('fs'),assert=require('assert')
eval(fs.readFileSync('studio.js','utf8')+';globalThis.guide=shapeGuide')
let test=(hand,l)=>guide(hand,480,360,l)
function hand(a){
 let p=Array.from({length:21},()=>({x:0.5,y:0.5}));let set=(i,x,y)=>p[i]={x:x/480,y:y/360}
 set(0,240,290);set(3,303,218);set(4,a?301:230,190)
 for(let i=0;i<4;i++){set(5+4*i,280-27*i,180);set(8+4*i,280-27*i,a?205:65)}
 return p
}
for(let l of ['A','B']){
 let p=hand(l==='A')
 assert.equal(test([p],l),'match')
 assert.notEqual(test([p],l==='A'?'B':'A'),'match')
 assert.equal(test([p.map(({x,y})=>({x:1-x,y}))],l),'match')
 assert.notEqual(test([p,p],l),'match')
 assert.notEqual(test([],l),'match')
 p[4].x=.99;assert.notEqual(test([p],l),'match')
}
console.log('12 checks passed')
for(let [goal,bits] of Object.entries({I:'0001',L:'1000',U:'1100',V:'1100',W:'1110',Y:'0001',1:'1000',3:'1100',4:'1111',5:'1111'})){
 let p=hand(false),spread='V3W45'.includes(goal)
 for(let i=0;i<4;i++){
  p[8+4*i]={x:(280-27*i+(spread?(1.5-i)*26:0))/480,y:bits[i]==='1'?65/360:210/360}
 }
 if('LY35'.includes(goal))p[4]={x:355/480,y:199/360}
 assert.equal(test([p],goal),'match')
 assert.equal(test([p.map(({x,y})=>({x:1-x,y}))],goal),'match')
 assert.notEqual(test([hand(true)],goal),'match')
}
console.log('30 extra checks passed')
