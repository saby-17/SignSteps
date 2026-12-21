const fs=require('fs'),assert=require('assert')
let elements={},el=(s)=>elements[s]??={classList:{add(){}},dataset:{},style:{setProperty(){}},scrollIntoView(){},addEventListener(){},getContext(){return {createImageData:()=>({data:new Uint8ClampedArray(0)}),clearRect(){},putImageData(){}}},width:0,height:0}
let document={querySelectorAll:()=>[],querySelector:el,body:el('body'),addEventListener(){}},localStorage={getItem(){},setItem(){}},window=el('window'),scrollTo=()=>{},requestAnimationFrame=()=>{},cancelAnimationFrame=()=>{}
eval(['data','alphabet','india','course','model','studio','live','conversation','directory','movement','translator','app'].map(x=>fs.readFileSync(x+'.js','utf8')).join('\n')+`
for(let lang of ['ASL','ISL']){
 db.lang=lang
 assert.deepEqual(planText('Hello Thank you 12').map(t=>t.code),lang==='ASL'?['+','~','12']:['HELLO','THANK','YOU','12'])
 const rows=directoryData()
 for(const item of chapters().flatMap(c=>c[2])){
  sequence=item
  assert(graded(),lang+' '+item)
  for(const k of item){
   if(moving(k)){assert(movement.has(label(k)));continue}
   assert.notEqual(lessonGuide([],480,360,k),'match')
   const bad=Array(21).fill({x:NaN,y:.4})
   assert.notEqual(lessonGuide(lang==='ISL'&&pairedISL.includes(k)?[bad,bad]:[bad],480,360,k),'match')
  }
 }
 if(lang==='ISL'){
  const hand=Array.from({length:21},()=>({x:.35,y:.65}))
  for(let i of [5,9,13,17]){
   const x=.415-(i-5)*.01
   for(let j=0;j<4;j++)hand[i+j]={x,y:[.46,.4,.44,.51][j]}
  }
  hand[2]={x:.404,y:.53};hand[4]={x:.497,y:.385}
  const other=hand.map(p=>({...p,x:1-p.x}))
  const check=(...hands)=>lessonGuide(hands,480,360,'A')
  assert.equal(check(hand,other),'match')
  assert.equal(check(other,hand),'match')
  assert.notEqual(check(hand),'match')
  assert.match(check(hand,other.map(p=>({...p,x:p.x+.12}))),/tips/)
  const open=hand.map((p,i)=>i>=5?{x:p.x,y:.46-(i-5)%4*.065}:p)
  assert.match(check(open,other),/Curl/)
  sequence='AA';coachStep=0;resetReview();prior=''
  const msg={dataset:{}}
  coach([hand,other],480,360,msg)
  since-=340;hit=3;coach([hand,other],480,360,msg)
  assert.equal(coachStep,1)
  coach([hand,other],480,360,msg);assert.match(msg.textContent,/Lower/)
  coach([],480,360,msg);assert(!review.release)
  console.log('ISL A, hand order, missing hands, open palm, spacing and repeat checks passed')
 }
 for(let k of alphabet)assert(rows.some(e=>e.group===k))
 for(let x of [...chapters().flatMap(c=>c[2]),...callWords(),...(lang==='ASL'?Object.keys(basics):[])]){
  const row=rows.find(e=>e.x===x);assert(row);assert.equal(row.group,isNaN(+label(x)[0])?label(x)[0]:'#')
 }
 for(let code of new Set(rows.map(e=>e.x).join(''))){
  for(let t of [0,.3,.55,.75,1])for(let angle of [0,-.99]){
   let hands=model(el('canvas'),code,t,500,true,'#df8756',angle,false,false,0,0,true)
   assert(hands.length>=1&&hands.length<=2)
   for(let fingers of hands){
    assert.equal(fingers.length,5)
    for(let points of fingers){
     assert.equal(points.length,4)
     for(let j=0;j<4;j++){
      assert(points[j].every(v=>Number.isFinite(v)&&Math.abs(v)<900))
      if(j){let length=Math.hypot(...points[j].map((v,k)=>v-points[j-1][k]));assert(length>.01&&length<125,code+' phalanx '+length)}
     }
    }
   }
  }
 }
 let count=0
 for(let [i,c] of chapters().entries()){
  for(let x of c[2]){enter(i,x);assert(explanation(x));assert(reviewControls().includes('💎'));count++;cameraMenu();assert(el('#trybox').innerHTML.includes('Live mirror'))}
  mode='read';quiz()
  for(let k=0;k<5;k++){el('#guess').value=label(answerWord);grade({preventDefault(){}});assert(el('#task').innerHTML.includes('Correct!'));nextRound()}
  assert.equal(record().scores[i],5)
 }
 console.log(lang,chapters().length,count,checkList())
}
let clock=500
function give(x){
 let kind=shapeFor(x)
 let p=Array.from({length:21},()=>({x:.5,y:.5})),set=(i,x,y)=>p[i]={x:x/480,y:y/360}
 set(0,240,290);set(3,303,218);set(4,kind==='A'?301:230,190)
 let bits=({A:'0000',B:'1111',I:'0001',L:'1000',U:'1100',V:'1100',W:'1110',Y:'0001',1:'1000',3:'1100',4:'1111',5:'1111'})[kind]
 for(let i=0;i<4;i++){
  set(5+4*i,280-27*i,180)
  set(8+4*i,280-27*i+('V3W45'.includes(kind)?(1.5-i)*26:0),bits[i]==='1'?65:210)
 }
 if('LY35'.includes(kind))set(4,355,199)
 let frame=h=>liveCheck(h,480,360,el('#status'),clock+=200)
 frame([]);pos=1;playing=false;updateLive()
 assert.equal(live.phase,'listen')
 for(let i=0;i<6;i++)frame([p])
}
for(let lang of ['ASL','ISL']){
 db.lang=lang
 for(let i=0;i<3;i++){
  show(5);beginLive(i);live.started=true
  if(i<2){
   give('2');assert.equal(live.step,1)
   give('4');assert.equal(live.step,2)
   undoLive();assert.equal(live.step,1)
   give('3');give('1')
   assert.equal(live.answers.join(''),'231')
  }else for(let j=0;j<8;j++){
   let chain=live.chain;assert.equal(chain.length,j+1)
   for(let x of chain)give(x)
  }
  assert.equal(live.phase,'done')
 }
 assert.equal(record().liveStars,19);assert(dailyMission().done)
 console.log(lang,'live scenes passed')
}

let today=22000
localDay=()=>today
db=newLearner();initPath()
assert.equal(award('0-A'),4);assert.equal(award('0-A'),0);assert.equal(db.streak,1)
db.lang='ISL';assert.equal(award('0-A'),1);assert.equal(diamonds(),5)
today++;assert.equal(award('0-A'),3);assert.equal(db.streak,2)
today+=2;initPath();assert.equal(db.streak,0);assert.equal(award(),3);assert.equal(db.streak,1)
assert.equal(diamonds(),11)
for(const lang of ['ASL','ISL']){
 db.lang=lang
 for(let i=0;i<talks.length;i++){
  live={story:i,kind:3,history:[],ready:true}
  assert.equal(storyAnswer('5',1),false)
  for(const [demo,choices] of talks[i].turns){
   assert(choices.includes(demo));storyAnswer(demo,2)
  }
  assert.equal(live.phase,'done')
  assert.equal(award('call-'+i),0)
 }
}
assert.equal(diamonds(),19)
console.log('Daily streaks, diamond deduplication and guided conversations passed')
`)
