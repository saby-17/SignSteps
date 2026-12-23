// Transcripts are held in memory only, separately for each language.
const translations={ASL:[],ISL:[]}
const hindi={HELLO:'नमस्ते',YES:'हाँ',NO:'नहीं',EAT:'खाना'}
let trMode='Auto',trHindi=false,trState={},trDraft='',trPlan=[]
function trOptions(){
 const keys=[...new Set([...Object.keys(shapes[db.lang]),...(db.lang==='ISL'?pairedISL:'')])]
 if(trMode==='Auto')return [...keys,...(db.lang==='ASL'?['J','Z']:[]),...callWords().map(label)]
 return trMode==='Words'?callWords().map(label):trMode==='Numbers'?keys.filter(x=>/\d/.test(x)):keys.filter(x=>/[A-Z]/.test(x)).concat(db.lang==='ASL'?['J','Z']:[])
}
function trTabs(reverse){
 return '<div class=buttons>'+btn('Camera → text','translator()',reverse?'':'active')+btn('Text → avatar','textStudio()',reverse?'active':'')+'</div>'
}
function translator(){
 warmTranslator()
 if(typeof location!=='undefined'&&location.hash!=='#translator')history.replaceState(null,'','#translator')
 stop();cancelAnimationFrame(filmFrame)
 main.innerHTML=`<small>${course()} · Beta</small><h1>Live translator</h1>${trTabs(false)}
 <section class=translateGrid><div class=panel><div class=buttons>${['Auto','Words','Letters','Numbers'].map(x=>btn(x,"switchTr('"+x+"')",trMode===x?'active':'')).join('')}</div>
 <details><summary>Built-in signs</summary><div class=lexicon>${trOptions().join(' &nbsp; ')}</div></details>
 <section class=signalBox aria-label="Recognition details"><div class=bar><strong>Live coach</strong><small id=handCount>Camera off</small></div><div id=signalInfo>Start your camera for feedback</div><div id=signalEngine></div></section>
 <div id=choices></div>
 <div id=miniText></div><div id=cam class=camarea></div>
 <p class=note>${trMode==='Auto'?'Sign freely, one sign at a time. Lower your hands between signs. Teach me unfamiliar gestures below.':trMode==='Words'?'Sign one word at a time. HELLO and EAT use face position. '+(db.lang==='ISL'?'ISL word detection is experimental and awaits signer review.':''):'Hold a shape for about a quarter second. '+(trMode==='Letters'&&db.lang==='ASL'?'Trace J or Z in motion.':'')} ${trMode==='Auto'?'':trMode==='Words'?'Lower your hand between signs.':'Change shape for the next sign. Lower your hand to repeat.'}</p></div>
 <div class=panel><div class=bar><h2>Live text</h2>${btn(trHindi?'हिन्दी':'English','toggleOutput()','outputLang')}</div>
 <div id=transcript aria-live=polite></div><div class=buttons>
 ${btn('Undo','editText(-1)')}${btn('Space','editText(1)')}${btn('Clear','editText(0)')}${btn('Copy','copyText()')}</div>
 <div id=copyStatus role=status></div>${btn('Show with avatar →','textStudio(true)','primary wide')}
 <p class=note>Auto mixes words, numbers and letters. ASL also tries extra letter predictions. Unknown signs may be missed or mistaken for similar ones. No sentence translation.</p>
 ${trMode==='Auto'?teachPanel():''}</div></section>`
 placeCamera()
 trCameraOff();renderText();if(typeof pinned!=="undefined"&&pinned?.active&&!switchingMode)trStart(privateView)
}
function trCameraOff(){
 stop();trState={}
 if(chat)clearTimeout(chat.timer)
 if($('#handCount')){ $('#handCount').textContent='Camera off';$('#signalInfo').textContent='Start your camera for feedback';$('#signalEngine').textContent='' }
 if($('#teachMessage'))$('#teachMessage').textContent=''
 $('#cam').innerHTML='<h2>Ready to sign?</h2><p>Allow camera access. Video stays on this device. Points only hides your image on screen.</p>'+btn('Start camera','trStart(false)','primary wide')+btn('Points only','trStart(true)','wide')
}
let switchingMode=false
function switchTr(mode){
 if(trMode===mode)return
 const running=stream?.active,mask=trState.mask
 trMode=mode
 if(running){
  const keep=stream;stream=null
  switchingMode=true;try{translator()}finally{switchingMode=false}stream=keep;trState={mask};camera(mask,true,keep)
 }else translator()
}
function trStart(mask){trState={mask};camera(mask);($('.translateGrid')||$('#studio')).scrollIntoView({block:'start'})}
function transcriptText(english=false){
 let text='',prev=''
 for(let code of translations[db.lang]){
  let word=code.startsWith(':')?code.slice(1):label(code),kind=code===' '?'space':code.startsWith(':')||basics[code]?'word':/\d/.test(code)?'digit':'letter'
  if(text&&!text.endsWith(' ')&&kind!=='space'&&(prev!==kind||kind==='word'))text+=' '
  text+=!english&&trHindi?(hindi[word]||word):word
  prev=kind
 }
 return text
}
function renderText(){
 if(chat){$('#chatInput').value=transcriptText(true);return}
 const out=$('#transcript'),text=transcriptText()
 $('#miniText').textContent=text.slice(-50)
 out.textContent=text||'Your signs will appear here.'
 out.classList.toggle('empty',!text);out.scrollTop=out.scrollHeight
 $('#copyStatus').textContent=''
}
function toggleOutput(){trHindi=!trHindi;$('.outputLang').textContent=trHindi?'हिन्दी':'English';renderText()}
function editText(op){
 const list=translations[db.lang]
 if(!op)list.length=0
 else if(op<0)list.pop()
 else if(list.length&&list.at(-1)!==' ')list.push(' ')
 renderText()
}
async function copyText(){
 const note=$('#copyStatus'),txt=transcriptText()
 if(!txt)return
 try{await navigator.clipboard.writeText(txt);note.textContent='Copied.'}
 catch{note.textContent='Select the text above to copy it manually.'}
}
// Translation allows a tilted wrist. Lesson grading keeps the stricter guide.
function readPose(hand,w,h){
 const p=hand.map(v=>[v.x*w,v.y*h])
 const d=(i,j)=>Math.hypot(p[i][0]-p[j][0],p[i][1]-p[j][1])
 const palm=d(0,9),span=d(5,17)
 if(hand.some(v=>v.x<.012||v.x>.988||v.y<.012||v.y>.988))return {tip:'Keep your wrist and fingers inside the frame.'}
 if(palm<h*.085||span<w*.055)return {tip:'Move your hand closer.'}
 if(p[0][1]-p[9][1]<.52*palm||span<.44*palm)return {tip:'Point your fingers up and show the broad side of your hand.'}
 const fingers=[5,9,13,17].map(i=>{
  const reach=(d(0,i+3)-d(0,i+1))/palm
  if(reach>.18&&p[i][1]-p[i+3][1]>.32*palm&&d(i+3,i)>.53*palm)return '1'
  if(reach<.06||d(i+3,i)<.43*palm)return '0'
  return '?'
 }).join('')
 const thumb=d(4,5)/span,spread=d(4,17)/span
 const wide=spread>1.38&&thumb>.46
 const folded=spread<1.16&&thumb<.92
 const gap=d(8,12)/span
 let pose=''
 if(fingers==='1000'&&folded)pose='1'
 if(fingers==='1100'&&gap>.55&&folded)pose='V'
 if(fingers==='1100'&&gap>.55&&wide)pose='3'
 if(fingers==='1111'&&wide&&d(8,20)>1.25*span)pose='5'
 if(fingers==='1111'&&folded&&d(8,20)>1.38*span)pose='4'
 if(fingers==='1110'&&folded&&gap>.41&&d(12,16)>.41*span)pose='W'
 if(fingers==='0001'&&folded)pose='I'
 if(fingers==='1000'&&wide&&Math.abs(p[4][1]-p[5][1])<palm*.45)pose='L'
 return {pose,tip:fingers.includes('?')?'Straighten raised fingers and curl the others.':'Try a sign listed above the camera.'}
}

function translateFrame(hands,w,h,msg,now=performance.now()){
 if(chatFrame(hands,msg,w,h,now))return
 if(!chat&&typeof document!=='undefined'&&$('#signalInfo')&&now-(trState.updateAt??-Infinity)>150){
  trState.updateAt=now
  const two=hands.length===2
  const clipped=hands.some(hand=>hand.some(p=>Math.min(p.x,p.y,1-p.x,1-p.y)<.012))
  $('#handCount').textContent=hands.length+' / 2 hands'
  $('#signalInfo').textContent=!hands.length?'Bring your hands into view':clipped?'Move back · keep fingertips and wrists in frame':two?'Both hands in frame':'One hand in frame'
  const asl=db.lang==='ASL'&&['Auto','Letters'].includes(trMode)
  const guess=asl&&hands.length===1&&movement.letter?.(now)
  $('#signalEngine').textContent=asl?'ASLNow · '+(movement.state==='ready'?'on device':movement.state==='loading'?'loading':'using hand rules')+(guess&&!['J','Z'].includes(guess)?' · possible '+guess:''):db.lang==='ISL'&&['Auto','Letters'].includes(trMode)?'ISL · two-hand shape matching':'Hand tracking · on device'
 }
 if(hands.length)trState.absent=null
 if(hands.length!==2){trState.pair=null;if(trState.pairList){$('#choices').innerHTML='';trState.pairList=''}}

 const s=trState,bar=$('#trMeter')
 function say(text,status='info',value=0){
  if(msg.textContent!==text)msg.textContent=text
  msg.dataset.state=status;bar.value=value
 }
 if(trMode==='Auto'){
  const response=autoFrame(s,hands,w,h,now,say)
  if(response!==false)return
 }
 if(hands.length===2&&db.lang==='ISL'&&['Letters','Auto'].includes(trMode))return pairFrame(s,hands,w,h,now,say)
 if(!hands.length){
  s.candidate=null;s.frames=0
  if(s.absent==null)s.absent=now
  if(now-s.absent>110)s.release=false
  return say('No hand visible · show your whole hand in good light.')
 }
 s.absent=null
 if(s.release&&trMode==='Words'){movement.reset();return say('Added '+label(s.release)+' · lower your hand','hold',100)}
 if(hands.length!==1){s.candidate=null;return say('Use one hand at a time.','adjust')}
 const options=trOptions(),r=movement.result()
 let code,score=0
 if(r&&options.includes(r.label)&&(!'JZ'.includes(r.label)||movement.state==='ready')){
  code=callWords().find(k=>label(k)===r.label)||r.label
  score=r.confidence
 }
 if(trMode==='Words'){
  if(!code||score<.7){
   const pose=readPose(hands[0],w,h).pose
   if(pose&&!code&&pose!=='1')return say('Hand seen · choose Letters or Numbers for held shapes.')
   return say(!s.faceSeen?(s.noFace?'Face tracking unavailable. Try YES.':'Show your face for HELLO or EAT. Try YES with a nodding fist.'):code?'Possible '+label(code):'Hand seen · move your flat hand away from your forehead for HELLO.','info',100*score)
  }
 }else if(!code||score<.7){
  const pose=readPose(hands[0],w,h)
  let candidates=Object.keys(shapes[db.lang]).filter(k=>shapeGuide(hands,w,h,shapeFor(k))==='match')
  if(!candidates.length&&pose.pose)candidates=Object.keys(shapes[db.lang]).filter(k=>shapeFor(k)===pose.pose)
  const matches=candidates.filter(k=>options.includes(k))
  if(trMode==='Auto'&&matches.length<2&&$('#choices')?.dataset?.options){
   $('#choices').innerHTML='';$('#choices').dataset.options=''
  }
  if(!matches.length&&db.lang==='ASL'&&['Auto','Letters'].includes(trMode)&&!hands[0].some(p=>p.x<.02||p.x>.98||p.y<.02||p.y>.98)){
   const guess=movement.letter?.(now)
   if(guess&&!shapeFor(guess)&&!['J','Z'].includes(guess))matches.push(guess)
  }
  if(trMode==='Auto'&&matches.length>1){
   s.candidate=null
   const area=$('#choices')
   if(area&&area.dataset.options!==matches.join('')){
    area.dataset.options=matches.join('')
    area.innerHTML='Which did you mean? '+matches.map(x=>btn(x,"chooseMeaning('"+x+"')")).join(' ')
   }
   return say('Similar handshapes · choose a meaning or switch modes.')
  }
  if(matches.length!==1){
   if(now-s.last>145)s.candidate=null
   const hint=candidates.length===1?'Looks like '+candidates[0]+' · switch to '+(trMode==='Numbers'?'Letters':'Numbers'):pose.tip
   return say(trMode==='Auto'?'Unknown sign · try another angle or teach me this sign.':'Hand seen · '+hint,'adjust')
  }
  code=matches[0]
  if(s.release===code){s.candidate=null;return say('Added '+code+' · change shape for the next sign','hold',100)}
  if(s.candidate!==code||now-s.last>450){s.candidate=code;s.start=now;s.frames=0}
  s.last=now;s.frames++
  if(now-s.start<(trMode==='Auto'?360:240)||s.frames<3)return say('Hold '+code+' steady…','hold',Math.min(100,(now-s.start)/(trMode==='Auto'?3.6:2.4)))
 }
 if(!code||s.release===code)return
 translations[db.lang].push(code);s.release=code;s.candidate=null
 movement.reset();renderText();say('Added '+label(code)+' · lower your hand','hold',100)
}
// Reuse the same two-hand geometry as the lessons. Do not guess between overlaps.
function pairFrame(s,hands,w,h,now,say){
 s.candidate=null
 if(s.release)return say('Lower both hands before the next sign.','hold',100)
 const [a,b]=hands.map(hand=>palmFeatures(hand,w,h))
 const clear=[a,b].every(f=>f.size>=h*.075&&f.p.every(([x,y])=>x>.012*w&&x<.988*w&&y>.012*h&&y<.988*h))
 const matches=clear?[...pairedISL].filter(k=>pairedGuide(a,b,k)===true||pairedGuide(b,a,k)===true):[]
 const list=matches.join('')
 if(s.pairList!==list){
  s.pairList=list
  const area=$('#choices')
  if(area){area.dataset.options='';area.innerHTML=list.length>1?'Similar signs · '+matches.map(k=>btn(k,"chooseMeaning('"+k+"')")).join(' '):''}
 }
 if(list.length!==1){
  s.pair=null
  return say(!clear?'Keep both wrists and fingertips in frame.':list?'Choose the intended letter.':'No clear match · check finger contact and palm direction.','adjust')
 }
 if(s.pair?.key!==list||now-s.pair.last>300)s.pair={key:list,start:now,count:0}
 const p=s.pair;p.last=now;p.count++
 if(p.count<3||now-p.start<240)return say('Possible '+list+' · hold briefly','hold',Math.min(99,(now-p.start)/2.4))
 chooseMeaning(list);s.pair=null
 return say('Added '+list+' · lower both hands','hold',100)
}
function planText(input){
 const words=input.toUpperCase().match(/[A-Z0-9]+/g)||[],known=Object.keys(basics).filter(x=>!signInfo(x).needsSignerReview)
 let result=[]
 for(let i=0;i<words.length;i++){
  const pair=known.find(x=>label(x)===words[i]+' '+words[i+1])
  const code=pair||known.find(x=>label(x)===words[i])||words[i]
  result.push({word:label(code),code,start:result.reduce((n,e)=>n+e.code.length,0)})
  if(pair)i++
 }
 return result
}
function textStudio(useTranscript=false){
 if(useTranscript)trDraft=transcriptText(true).trim()
 if(!trDraft)trDraft=db.lang==='ASL'?'Hello Maya':'Maya'
 trPlan=planText(trDraft);playWord(trPlan.map(e=>e.code).join(''))
 studioPanel(`${trTabs(true)}<h2>Text to signs</h2><form onsubmit="playTranslation(event)"><input id=trInput aria-label="English text" maxlength=120 required value="${esc(trDraft)}"><button class=primary>Play</button></form>
 <div id=trError role=status></div><div class=buttons id=trWords></div><p class=note>Enter English letters or digits. Known words use individual signs. Other words are fingerspelled in input order. This is not sentence-level grammar translation.</p>`,'Translator')
 showPlan()
}
function showPlan(){
 $('#trWords').innerHTML=trPlan.map((e,i)=>btn(esc(e.word)+'<br><small>'+(basics[e.code]?'Word sign':/^\d+$/.test(e.code)?'Digits':'Fingerspelled')+'</small>','pos='+e.start+'/sequence.length;playing=true')).join('')
}
function playTranslation(event){
 event.preventDefault();let input=$('#trInput').value.trim()
 if(!/[a-z0-9]/i.test(input)||/[^a-z0-9 .,!?'-]/i.test(input)){$('#trError').textContent='Use English letters or digits.';return}
 trDraft=input;trPlan=planText(input);$('#trError').textContent='';showPlan();playWord(trPlan.map(e=>e.code).join(''))
}
let trEngine=null,trWorkerFailed=false
function warmTranslator(){
 if(trEngine||trWorkerFailed||typeof Worker==='undefined'||typeof createImageBitmap==='undefined'||typeof OffscreenCanvas==='undefined')return
 try{
  let worker=new Worker('tracker-worker.js')
  const engine=trEngine={worker,ready:false,busy:false,receive:null}
  const fail=()=>{
   if(engine!==trEngine)return
   clearTimeout(engine.timer);worker.terminate();trEngine=null;trWorkerFailed=true
   engine.retry?.()
  }
  engine.fail=fail
  engine.timer=setTimeout(fail,25000)
  worker.onerror=fail
  worker.onmessage=({data})=>{
   if(engine!==trEngine)return
   if(data.error)return fail()
   if(data.noFace){engine.noFace=true;return}
   clearTimeout(engine.timer)
   if(data.ready){engine.ready=true;return}
   engine.busy=false
   if(data.id===token)engine.receive?.(data)
  }
 }catch{trWorkerFailed=true}
}
function translatorLoop(id,v,ctx,msg,mask){
 const engine=trEngine
 let last=-1,sent=-Infinity,anchor=null
 engine.retry=()=>{if(id===token)camera(mask,true,stream)}
 engine.receive=({points,side,certainty,time,anchor:next})=>{
  if(id!==token)return
  if(next!==undefined)anchor=next
  const ratio=Math.min(480/v.videoWidth,360/v.videoHeight),w=v.videoWidth*ratio,h=v.videoHeight*ratio
  if(chat)chat.face=time-anchor?.at<720?anchor:null
  if(trMode!=='Numbers')movement.push(points.length===1?points[0]:null,time,side,w/h,time-anchor?.at<720?anchor:null)
  trState.faceSeen=time-anchor?.at<720
  trState.noFace=engine.noFace
  translateFrame(points,w,h,msg,time)
  ctx.canvas.latest=[points,w,h]
  showFacing(points,[{categoryName:side,score:certainty}],w,h)
  if(!ctx.canvas.hidden){ctx.clearRect(0,0,480,360);paintHands(ctx,points,w,h,msg)}
 }
 msg.textContent=engine.ready?'Show one hand…':'Camera on · loading hand tracking…'
 function pump(now){
  if(id!==token||engine!==trEngine)return
  if(!stream?.active)return
  loop=requestAnimationFrame(pump)
  if(!engine.ready||engine.busy||v.readyState<2||last===v.currentTime||now-sent<52)return
  last=v.currentTime;sent=now;engine.busy=true
  engine.timer=setTimeout(engine.fail,6000)
  createImageBitmap(v).then(frame=>{
   if(id!==token||engine!==trEngine){frame.close();engine.busy=false;clearTimeout(engine.timer);return}
   engine.worker.postMessage({frame,time:now,words:['Auto','Words'].includes(trMode),id},[frame])
  }).catch(engine.fail)
 }
 loop=requestAnimationFrame(pump)
}

// Personal examples are stored separately from progress backups, by profile and language.
let personalSigns=[],signKey=''
function teachPanel(){
 signKey=progressKey+'.gestures.'+db.lang
 try{personalSigns=JSON.parse(localStorage.getItem(signKey)||'[]')}catch{personalSigns=[]}
 if(!Array.isArray(personalSigns))personalSigns=[]
 personalSigns=personalSigns.filter(x=>typeof x?.name==='string'&&Array.isArray(x.pattern)&&x.pattern.length===7&&x.pattern.every(row=>Array.isArray(row)&&[30,58].includes(row.length)&&row.length===x.pattern[0].length&&row.every(Number.isFinite)))
 return '<section class=teach><small>Personal training · '+db.lang+'</small><h2>Teach me a sign</h2><p>Use one or two hands. After the countdown, sign once. Add examples at different speeds under the same name. Only hand patterns are saved in this browser.</p><form onsubmit="learnGesture(event)"><input required id=gestureName aria-label="Meaning" placeholder="e.g. Good morning" maxlength=38><button class=primary>Teach</button></form><p id=teachMessage role=status></p><div id=mine>'+mySigns()+'</div></section>'
}
function mySigns(){
 const counts=new Map()
 personalSigns.forEach(({name},i)=>{const row=counts.get(name)||{i,count:0};row.count++;counts.set(name,row)})
 return [...counts].map(([name,{i,count}])=>'<div class=trainingRow><strong>'+esc(name)+'</strong><span>'+count+' sample'+(count===1?'':'s')+'</span>'+btn('+ Example','repeatExample('+i+')')+btn('Remove one','forgetGesture('+i+')')+'</div>').join('')
}
function repeatExample(i){
 $('#gestureName').value=personalSigns[i].name
 $('#gestureName').focus()
 $('#teachMessage').textContent='Tap Teach when ready for another example.'
}
function saveGestures(next){
 try{localStorage.setItem(signKey,JSON.stringify(next))}
 catch{$('#teachMessage').textContent='Could not save. Check browser storage.';return false}
 personalSigns=next;$('#mine').innerHTML=mySigns();return true
}
function forgetGesture(i){
 if(saveGestures(personalSigns.filter((_,j)=>i!==j)))$('#teachMessage').textContent='Pattern removed.'
}
function learnGesture(e){
 e.preventDefault()
 const input=$('#gestureName').value.trim(),name=personalSigns.find(x=>x.name.toLowerCase()===input.toLowerCase())?.name||input,msg=$('#teachMessage')
 if(!name||!stream?.active){msg.textContent='Start the camera and enter a meaning first.';return}
 if(personalSigns.length>=40){msg.textContent='Remove an example before adding more.';return}
 trState.learn={name,start:performance.now()+2200,frames:[]}
 msg.textContent='Get ready…';trState.history=[];movement.reset()
}
function vector(hands,w,h){
 if(!hands.length||hands.length>2||hands.some(a=>a.length!==21||a.some(p=>p.x<.01||p.y<.01||p.x>.99||p.y>.99)))return null
 const sorted=hands.slice().sort((a,b)=>a[0].x-b[0].x)
 const first=sorted[0][0],palm=sorted[0][9],size=Math.hypot((palm.x-first.x)*w,(palm.y-first.y)*h)
 if(size<.065*h)return null
 const v=sorted.flatMap(a=>[0,4,5,6,8,9,10,12,13,14,16,17,18,20].flatMap(i=>[(a[i].x-first.x)*w/size,(a[i].y-first.y)*h/size]))
 return {x:first.x*w,y:first.y*h,size,v}
}
function sampleGesture(frames){
 const first=frames[0]
 return Array.from({length:7},(_,i)=>{
  const f=frames[Math.round(i*(frames.length-1)/6)]
  return [...f.v,(f.x-first.x)/first.size,(f.y-first.y)/first.size].map(n=>Math.round(n*100)/100)
 })
}
function distanceGesture(a,b){
 if(a[0].length!==b[0].length)return Infinity
 let err=0
 for(let i=0;i<a.length;i++){
  const row=a[i],n=row.length
  for(let j=0;j<n;j++)err+=(row[j]-b[i][j])**2*(j<n-2?1/(n-2):.18)
 }
 return Math.sqrt(err/a.length)
}
// Banded dynamic time warping, with fixed endpoints to preserve direction.
function alignGesture(a,b){
 if(a[0].length!==b[0].length)return Infinity
 const n=a.length,m=b.length
 let prev=new Float64Array(m+1).fill(Infinity);prev[0]=0
 for(let i=1;i<=n;i++){
  const row=new Float64Array(m+1).fill(Infinity),x=a[i-1]
  for(let j=Math.max(1,i-2);j<=Math.min(m,i+2);j++){
   const y=b[j-1],k=x.length-2
   let cost=0
   for(let t=0;t<k;t++)cost+=(x[t]-y[t])**2
   row[j]=cost/k+.18*((x[k]-y[k])**2+(x[k+1]-y[k+1])**2)+Math.min(prev[j-1],prev[j]+.002,row[j-1]+.002)
  }
  prev=row
 }
 return Math.sqrt(prev[m]/n)
}
function recogniseExamples(history,examples){
 const scores=new Map(),last=history.at(-1).time
 let waiting=false
 for(const duration of [250,520,850,1200]){
  const window=history.filter(f=>last-f.time<=duration+75)
  if(window.length<3||last-window[0].time<duration*.8)continue
  const sample=sampleGesture(window)
  for(const {pattern,name} of examples){
   if(distanceGesture([pattern[0]],[sample[0]])>.29)continue
   const motion=distanceGesture(pattern,pattern.map(()=>pattern[0]))>.14
   if(motion&&(duration<500||window.length<5)){waiting=true;continue}
   if(!motion&&duration>250)continue
   const d=alignGesture(pattern,sample)
   scores.set(name,Math.min(d,scores.get(name)??Infinity))
  }
 }
 const best=[...scores].sort((a,b)=>a[1]-b[1])
 if(!best.length||best[0][1]>=.19)return {waiting:waiting&&last-history[0].time<470}
 if(best[1]&&best[1][1]-best[0][1]<=.035)return {ambiguous:true}
 return {name:best[0][0],distance:best[0][1]}
}
function chooseMeaning(x){
 if(trState.release)return
 translations[db.lang].push(x);trState.candidate=null;trState.release=x
 const area=$('#choices')
 if(area){area.innerHTML='';area.dataset.options=''}
 movement.reset();renderText()
}
function autoFrame(s,hands,w,h,now,say){
 if(s.learn){
  const l=s.learn,m=$('#teachMessage'),age=now-l.start
  if(age<0){m.textContent='Ready in '+Math.ceil(-age/1000)+'…';return say(m.textContent)}
  const f=vector(hands,w,h)
  if(f&&(!l.frames.length||l.frames[0].v.length===f.v.length))l.frames.push(f)
  m.textContent='Signing…'
  if(age<1100)return say('Show your sign now','info',age/11)
  if(l.frames.length<6)m.textContent='Too few clear frames. Try again with all fingers visible.'
  else if(saveGestures([...personalSigns,{name:l.name,pattern:sampleGesture(l.frames)}])){
   m.textContent='Saved. Lower your hands and try it again.';$('#gestureName').value=''
  }
  s.learn=null;s.release=true;s.absent=null;s.candidate=null;movement.reset()
  return say(m.textContent)
 }
 if(!hands.length){s.history=[];s.scanned=null;s.exampleResult=null;movement.reset();return false}
 if(s.release)return say('Lower your hands for the next sign.','hold',100)
 if(personalSigns.length){
  const f=vector(hands,w,h)
  if(!f){s.history=[];s.candidate=null;s.pair=null;return say('Fit your full hands inside the frame.')}
  if(!s.history||s.history.at(-1)?.v.length!==f.v.length||now-s.history.at(-1)?.time>300){s.history=[];s.scanned=null;s.exampleResult=null}
  s.history.push({...f,time:now})
  s.history=s.history.filter(x=>now-x.time<1350)
  if(now-(s.scanned??-Infinity)>=85){
   s.scanned=now
   s.exampleResult=recogniseExamples(s.history,personalSigns)
  }
  const result=s.exampleResult
  if(result){
   if(result.name){
    chooseMeaning(':'+result.name)
    return say('Personal sign · '+result.name,'hold',100)
   }
   if(result.ambiguous){s.candidate=null;return say('Similar saved examples · make the movement more distinct.','adjust')}
   if(result.waiting){s.candidate=null;return say('Checking your movement…')}
  }
 }
 if(hands.length===2&&db.lang!=='ISL')return say('Unknown two-hand sign · teach me this gesture.')
 return false
}
