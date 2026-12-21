// Transcripts are held in memory only, separately for each language.
const translations={ASL:[],ISL:[]}
const hindi={HELLO:'नमस्ते',YES:'हाँ',NO:'नहीं',EAT:'खाना'}
let trMode='Numbers',trHindi=false,trState={},trDraft='',trPlan=[]
function trOptions(){
 const keys=Object.keys(shapes[db.lang])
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
 <section class=translateGrid><div class=panel><div class=buttons>${['Words','Letters','Numbers'].map(x=>btn(x,"switchTr('"+x+"')",trMode===x?'active':'')).join('')}</div>
 <small>Recognises</small><div class=lexicon>${trOptions().join(' &nbsp; ')}</div>
 <div id=miniText></div><div id=cam class=camarea></div>
 <p class=note>${trMode==='Words'?'Sign one word at a time. HELLO and EAT use face position. '+(db.lang==='ISL'?'ISL word detection is experimental and awaits signer review.':''):'Hold a shape for about a quarter second. '+(trMode==='Letters'&&db.lang==='ASL'?'Trace J or Z in motion.':'')} ${trMode==='Words'?'Lower your hand between signs.':'Change shape for the next sign. Lower your hand to repeat.'}</p></div>
 <div class=panel><div class=bar><h2>Live text</h2>${btn(trHindi?'हिन्दी':'English','toggleOutput()','outputLang')}</div>
 <div id=transcript aria-live=polite></div><div class=buttons>
 ${btn('Undo','editText(-1)')}${btn('Space','editText(1)')}${btn('Clear','editText(0)')}${btn('Copy','copyText()')}</div>
 <div id=copyStatus role=status></div>${btn('Show with avatar →','textStudio(true)','primary wide')}
 <p class=note>Captions are estimates for the listed signs. They do not translate full sentences. Nothing here changes your XP.</p></div></section>`
 trCameraOff();renderText();if(typeof pinned!=="undefined"&&pinned?.active&&!switchingMode)trStart(privateView)
}
function trCameraOff(){
 stop();trState={}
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
function trStart(mask){trState={mask};camera(mask);$('.translateGrid').scrollIntoView({block:'start'})}
function transcriptText(english=false){
 let text='',prev=''
 for(let code of translations[db.lang]){
  let word=label(code),kind=code===' '?'space':basics[code]?'word':/\d/.test(code)?'digit':'letter'
  if(text&&!text.endsWith(' ')&&kind!=='space'&&(prev!==kind||kind==='word'))text+=' '
  text+=!english&&trHindi?(hindi[word]||word):word
  prev=kind
 }
 return text
}
function renderText(){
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
 const s=trState,bar=$('#trMeter')
 function say(text,status='info',value=0){
  if(msg.textContent!==text)msg.textContent=text
  msg.dataset.state=status;bar.value=value
 }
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
  code=trMode==='Words'?callWords().find(k=>label(k)===r.label):r.label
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
  if(matches.length!==1){
   if(now-s.last>145)s.candidate=null
   const hint=candidates.length===1?'Looks like '+candidates[0]+' · switch to '+(trMode==='Numbers'?'Letters':'Numbers'):pose.tip
   return say('Hand seen · '+hint,'adjust')
  }
  code=matches[0]
  if(s.release===code){s.candidate=null;return say('Added '+code+' · change shape for the next sign','hold',100)}
  if(s.candidate!==code||now-s.last>450){s.candidate=code;s.start=now;s.frames=0}
  s.last=now;s.frames++
  if(now-s.start<240||s.frames<3)return say('Hold '+code+' steady…','hold',Math.min(100,(now-s.start)/2.4))
 }
 if(!code||s.release===code)return
 translations[db.lang].push(code);s.release=code;s.candidate=null
 movement.reset();renderText();say('Added '+label(code)+' · lower your hand','hold',100)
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
  if(trMode!=='Numbers')movement.push(points[0],time,side,w/h,time-anchor?.at<720?anchor:null)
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
   engine.worker.postMessage({frame,time:now,words:trMode==='Words',id},[frame])
  }).catch(engine.fail)
 }
 loop=requestAnimationFrame(pump)
}
