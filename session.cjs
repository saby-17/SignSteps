const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const data=new Map()
function boot(){
 const els={},el=k=>els[k]??={style:{},setAttribute(){},dataset:{},classList:{toggle(){},remove(){},add(){}},addEventListener(){},remove(){},insertAdjacentHTML(){},getContext(){return {createImageData:()=>({data:new Uint8ClampedArray(0)}),clearRect(){},putImageData(){}}},width:0,height:0,scrollIntoView(){},value:''}
 const document={documentElement:{dataset:{}},querySelector:el,querySelectorAll:()=>[],addEventListener(){},body:{classList:{remove(){}},append(){}},createElement(){return {setAttribute(){},remove(){}}}}
 const localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}
 const context=vm.createContext({document,localStorage,location:{hash:'',reload(){}},window:el('window'),AbortSignal,crypto:require('node:crypto').webcrypto,TextEncoder,btoa,performance,setTimeout:()=>0,clearTimeout,clearInterval,scrollTo(){},requestAnimationFrame(){},cancelAnimationFrame(){}})
 const run=code=>vm.runInContext(code,context)
 run(['data','alphabet','india','course','model','studio','live','conversation','directory','movement','translator','app'].map(x=>fs.readFileSync(x+'.js','utf8')).join('\n'))
 return {el,run}
}
;(async()=>{
 let a=boot()
 assert(a.run("appReady&&view===0&&progressKey==='steps1'&&!pinned"))
 assert(a.el('main').innerHTML.includes('dashboard'))
 assert(!/loginBox|logout|id=welcome/.test(fs.readFileSync('index.html','utf8')))
 for(const theme of ['day','night','dark']){
  a.run("applyAppearance('"+theme+"')")
  a=boot();assert.equal(a.run('document.documentElement.dataset.theme'),theme)
 }
 a.run('setEffects(false)');a=boot();assert(!a.run('effectsOn'))
 assert(a.el('main').innerHTML.includes('class=practiceRing'))
 a.run("enter(0,'H')")
 a=boot();assert(a.run('appReady'));assert.equal(a.run('continuation().x'),'H')
 a.run("mode='read';show(1);for(let j=0;j<5;j++){$('#guess').value=label(answerWord);grade({preventDefault(){}});if(j<4)nextRound()}")
 a=boot();assert.equal(a.run('record().scores[0]'),5);assert.equal(a.run('continuation().i'),1)
 data.set('steps.progress.legacy',JSON.stringify({ASL:[],ISL:[],lang:'ISL',tone:0}))
 data.set('steps.active',JSON.stringify({key:'steps.progress.legacy'}))
 a=boot();assert(a.run("db.lang==='ISL'&&progressKey==='steps.progress.legacy'"))
 data.delete('steps.active');a=boot()
 assert.equal(a.run('continuation().i'),1);assert.equal(a.run('stats(0).n'),0)
 a.run("lang.value='ISL';lang.onchange()");assert.equal(a.run('continuation().i'),0)
 assert(a.run("directoryData().some(e=>e.word==='GOOD MORNING')"))
 // Existing ISL save from before the pass threshold changed.
 a.run("enter(0,'Z');record().scores[0]=3;save()")
 a=boot()
 assert(a.run("db.lang==='ISL'&&chapter===1&&unlock(1)&&!stats(0).star&&stats(0).n===0"))
 assert(a.el('main').innerHTML.includes('Continue · Number 0'))
 a.run("resumeCourse()")
 assert(a.run("chapter===1&&sequence==='0'"))
 for(const lang of ['ASL','ISL']){
  for(const score of [2,3,4,5]){
   a.run("db.lang='"+lang+"';record().scores={};enter(0,'Z');mode='read';show(1);round=4;total="+score+";nextRound()")
   assert.equal(a.run('unlock(1)'),score>=3)
   assert.equal(a.run('stats(0).star'),score>=4)
   assert.equal(a.el('main').innerHTML.includes('Next chapter · Numbers'),score>=3)
   a=boot()
   assert.equal(a.run('continuation().i'),score>=3?1:0)
  }
 }
 console.log('Existing Z cursor, graded chapter results and reload passed')
 a.run("lang.value='ASL';lang.onchange()");assert.equal(a.run('continuation().i'),1)
 a.run("startChat();$('#chatInput').value='Hello'");await a.run('sendChat()')
 assert.equal(a.run('chat.turns'),1);assert.equal(a.run('sequence[0]'),'+')
 a.run('show(0)');assert.equal(a.run('chat'),null)
 const dock=a.el('#dock'),positions=[]
 for(const [key,method] of [['.dashboard aside','prepend'],['#trybox, #cam','before'],['#studio .guide','append'],['','append']]){
  const destination={[method](n){assert.equal(n,dock);positions.push(key)}}
  a.el('main').querySelector=s=>s===key?destination:null
  if(!key)a.el('#workspace').append=destination.append
  a.run('placeCamera()')
 }
 assert.equal(positions.length,4)
 assert(!fs.readFileSync('index.html','utf8').split('</header>')[0].includes('id=dock'))
 console.log('Camera placement checks passed')
 console.log('Direct entry, reload, final answer persistence, previous progress, language isolation and guided chat passed')
})().catch(e=>{console.error(e);process.exitCode=1})

// Video, markers and the mirrored feed must share the same frame after rotation.
const preview=boot()
for(const [width,height] of [[480,640],[640,480],[720,1280],[1280,720]]){
 const stage=preview.el('stage'),canvas=preview.el('canvas')
 preview.run('fitFeed({videoWidth:'+width+',videoHeight:'+height+'},$("canvas"),$("stage"))')
 assert.equal(stage.style.aspectRatio,width+' / '+height)
 assert(Math.abs(canvas.width/canvas.height-width/height)<.005)
 const dots=[]
 preview.el('ctx').canvas=canvas
 Object.assign(preview.el('ctx'),{beginPath(){},lineTo(){},stroke(){},fill(){},arc(x,y){dots.push([x,y])}})
 preview.run('paintHands($("ctx"),[Array(21).fill({x:.25,y:.6})],480,360,$("status"))')
 assert.equal(dots[0][0],canvas.width*.75)
 assert.equal(dots[0][1],canvas.height*.6)
}
console.log('Portrait and landscape camera ratios and marker placement passed')

const pathTest=boot()
for(const lang of ['ISL','ASL']){
 pathTest.run("db.lang='"+lang+"';record().scores={0:3,19:5};record().last=20;record().done['20-A']='self';save()")
 const restored=boot()
 assert.equal(restored.run('resumeIndex()'),1)
 assert.equal(restored.run('record().scores[19]'),5)
 assert(restored.run('chapters().every((_,i)=>unlock(i)===(i<=1))'))
 restored.run('enter(20)')
 assert.equal(restored.run('chapter'),1)
 restored.run('openPacks()')
 assert(!restored.el('main').innerHTML.includes('onclick="enter('))
 restored.run("chapter=20;mode='read';quiz()")
 assert.equal(restored.run('chapter'),1)
 assert(restored.el('main').innerHTML.includes('value=20 disabled'))
 restored.run("record().scores={}")
 const n=restored.run('chapters().length')
 for(let i=0;i<n;i++){
  assert.equal(restored.run('resumeIndex()'),i)
  assert.equal(restored.run('unlock('+(i+1)+')'),false)
  restored.run('record().scores['+i+']=3')
 }
 assert.equal(restored.run('resumeIndex()'),n-1)
}
console.log('Sequential chapter locks, skipped progress and test selector passed')

const reels=boot()
reels.el('#reelMirror').append=()=>{}
reels.run("db.lang='ISL';record().scores={};initPath();show(0)")
assert(reels.el('main').innerHTML.includes('Sign reels'))
reels.run("reelPage()")
assert.equal((reels.el('main').innerHTML.match(/class="signTile"/g)||[]).length,9)
for(let i=0;i<9;i++){
 for(const t of [0,.35,.62,.9,1]){
  const xyz=reels.run('model($("#tile0"),shortSigns['+i+'][0],'+t+',500,true,"#246abb",0,false,true,0,0,true)')
  assert(xyz.length===([1,3,7].includes(i)?2:1))
  assert(xyz.flat(3).every(Number.isFinite))
 }
 reels.run('reelPage(0,'+i+')')
 assert(reels.el('main').innerHTML.includes('reelTutor'))
 reels.run('reelPage(1,'+i+')')
 assert(reels.el('main').innerHTML.includes('Open original reel'))
}
reels.run("reelPage(0,3,true);answerReel(3,{});db.rewards['day:'+localDay()]=true;reelPage(0,3);markReel()")
assert(reels.el('#reelResult').textContent.includes('How are you?'))
assert(boot().run("record().reels['0-3'] && !unlock(1)"))
console.log('Reel grid, avatar poses, phrase links, quiz and separate practice marks passed')
for(let set=0;set<6;set++){
 reels.run('reelPage('+set+')')
 assert.equal((reels.el('main').innerHTML.match(/class="signTile"/g)||[]).length,9)
 for(let i=0;i<9;i++){
  reels.run('reelPage('+set+','+i+')')
  const html=reels.el('main').innerHTML
  assert(html.includes(['reelTutor','Open original reel','reelTutor','talkinghands.co.in','youtube.com','youtube.com'][set]))
  if(set===3){
   reels.run('arrangeSign(1,{});reelState.list[reelState.i][4].split(" ").forEach((_,j)=>arrangeSign(j,{}))')
   assert(reels.el('#orderTip').textContent.includes('✓'))
  }
 }
}
reels.run("reelPage(2,2,true);answerReel(2,{})")
assert(reels.el('#reelResult').textContent.includes('Help'))
console.log('All 54 bilingual prompts, sign order and both guessing games passed')

async function testDialogue(){
 const a=boot(),run=a.run
 for(const lang of ['ASL','ISL']){
  run("db.lang='"+lang+"';db.rewards['day:'+localDay()]=true;for(let n=70;n<74;n++)db.rewards[db.lang+':call-'+n]=true")
  run('scenePicker();challengeMode=true;startChat(3)')
  assert(run("chat.masked&&!$('#translation').textContent"))
  run("demoReply('HELP')")
  assert(run("sequence[0]===':help'&&!chat.turns&&!chat.masked"))
  run('showTurn()')
  assert(run("chat.masked&&sequence[0]===':you'"))
  run("revealTurn();challengeMode=false")
  assert(run("!chat.masked&&$('#translation').textContent"))
  const lift=run(`(delta=>{
   const c={}
   function hand(open,dy){
    return Array.from({length:21},(_,i)=>({x:.5,y:.55+(open?.12:0)-dy-(i===4?.2:i>=5?.1+(open?(i-5)%4*.04:0):0)}))
   }
   let result
   for(let i=0;i<5;i++)result=helpLift(c,[hand(true,i*delta),hand(false,i*delta)],480,360,i*80)
   return result
  })`)
  assert.equal(lift(0),0)
  assert(lift(.023)>.7)
  for(const [scene,answers] of [['0',['HELLO','FINE','NO']],['1',['Sam','NO','Mira','YES','THANKS']],['2',['YES','NO','YES','YES']],['3',['HELP','EAT','YES','YES']]]){
   run('startChat('+scene+')')
   assert(run('Array.isArray(sequence)'))
   for(const answer of answers){
    assert(run("sequence.every(k=>model($('#test'),k,.65,100,true,'#00aaaa',0,false,true,0,0,true).flat(3).every(Number.isFinite))"))
    await run('replyScene('+JSON.stringify(answer)+')')
   }
   assert.equal(run('chat.choices.length'),0,scene+' '+run('chat.node'))
   assert.equal(run('chat.turns'),answers.length)
  }
  run("startChat(2);playing=false;movement.result=()=>({label:'YES',confidence:.69});chatFrame([[]],$('#status'),480,360,100)")
  assert.equal(run("$('#chatInput').value"),'')
  run("movement.result=()=>({label:'YES',confidence:.8});chatFrame([[]],$('#status'),480,360,200)")
  assert.equal(run("$('#chatInput').value"),'Yes')
  await run('sendChat()')
  assert.equal(run('chat.node'),'finished')
  run("chat.model={prompt:async()=> 'NO'}")
  await run("replyScene('not yet')")
  assert.equal(run('chat.node'),'lunch')
  await run("replyScene('NO')")
  assert.equal(run('chat.node'),'bye')
  run("startChat(1);spellPractice('SAM');playing=false;lessonGuide=()=> 'match';for(let t=0;t<1200;t+=100)spellFrame(chat,[[]],480,360,t,$('#status'))")
  assert.equal(run("$('#chatInput').value"),'SAM')
  await run('sendChat()')
  assert.equal(run("sequence.join('')"),'SAM')
  run('show(0)')
 }
 console.log('Bilingual branching, camera threshold, model selection and name practice passed')
}
testDialogue().catch(error=>{console.error(error);process.exitCode=1})

function testRecall(){
 const {run}=boot()
 run("db.lang='ASL';record().recall=null;record().scores={};db.rewards['day:'+localDay()]=true;toggleStar({},'A');reviewHub()")
 assert(run("reviewSets().saved.includes('A')"))
 assert(boot().run("db.lang='ASL';recallData().stars.A"))
 run("db.lang='ISL';record().recall=null")
 assert(!run('recallData().stars.A'))
 for(const lang of ['ISL','ASL']){
  run("db.lang='"+lang+"';record().scores={};chapter=0;mode='read';quiz();result(false)")
  const missed=run('answerWord')
  assert.equal(run('reviewSets().due[0]'),missed)
  run("reviewHub();startDrill('daily')")
  assert.equal(run('sequence'),missed)
  for(let n=0;n<5;n++){
   assert.equal(run('drill.options.length'),4)
   run("checkDrill(drill.options.findIndex(x=>"+(n?'x===sequence':'x!==sequence')+"));checkDrill(0);nextDrill()")
  }
  assert.equal(run('drill.hits'),4)
  assert.equal(run('recallData().days[localDay()].tries'),6)
  assert(run('recallData().days[localDay()].daily'))
  assert.equal(run('resumeIndex()'),0)
  run('retryDrill();checkDrill(drill.options.indexOf(sequence));nextDrill()')
  assert.equal(run('reviewSets().due.length'),0)
  assert.equal(run('recallData().cards[sequence].due'),run('localDay()+1'))
  assert(run("(()=>{const p={};restoreRecall(p,recallData(),db.lang);return p.recall.days[localDay()].daily&&p.recall.cards[sequence].level===1})()"))
  run("globalThis.oldDay=localDay;localDay=()=>oldDay()+1")
  assert.equal(run('reviewSets().due.length'),5)
  run("localDay=oldDay")
 }
 console.log('Daily challenge, mistakes, spacing, favourite reload, isolation and restore passed')
}
testRecall()
