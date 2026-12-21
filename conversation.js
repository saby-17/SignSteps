// On-device sign spotting. Time, distance and relative hand geometry are used
// together. No facial identity information or raw frames are retained.
let faceFinder
async function prepareFace(id){
 if(faceFinder)return
 const base='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14'
 const {FaceDetector,FilesetResolver}=await import(base+'/vision_bundle.mjs')
 if(token!==id)return
 faceFinder=await FaceDetector.createFromOptions(await FilesetResolver.forVisionTasks(base+'/wasm'),{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite'},runningMode:'VIDEO',minDetectionConfidence:.52})
}
function locateFace(video,a=live){
 const now=performance.now()
 if(!faceFinder||now-a.scanned<120)return
 a.scanned=now
 try{
  const d=faceFinder.detectForVideo(video,now).detections
  if(d.length!==1){if(d.length>1)a.face=null;return}
  const box=d[0].boundingBox,mouth=d[0].keypoints[3]
  a.face={x:mouth.x,y:mouth.y,top:box.originY/video.videoHeight,size:box.width/video.videoWidth,at:now}
 }catch{a.face=null}
}
const callWords=()=>db.lang==='ASL'?['+','^','!','?']:['+','^','!']
const callName=()=>db.avatar?'Avi':'Maya'
const talks=[
 {name:'Meet a classmate',turns:[['+','+','Greet your new classmate.'],['1','12345','Which year of college are you in? Sign 1 to 5.'],['!','!','Shall we study together? Confirm with YES.']]},
 {name:'Lunch with friends',turns:[['^','^','It is lunchtime. Sign EAT to invite me.'],['2','12345','How many friends are joining us?'],['!','!','Ready to order? Confirm with YES.']]},
 {name:'Plan a cricket match',turns:[['+','+','Greet your teammate.'],['3','12345','Pick a start time from 1 to 5 pm.'],['2','12345','How many bats will you bring?']]},
 {name:'At the library',turns:[['+','+','Say hello to the librarian.'],['2','12345','How many books would you like?'],['1','12345','How many days will you keep them?']]}
]
function talkTurn(){
 const a=live,[demo,,prompt]=talks[a.story].turns[a.history.length]
 saySign(demo,'Turn '+(a.history.length+1)+' / 3 · '+prompt)
}
function processReply(x,now,status){
 const result=storyAnswer(x,now)
 if(!result)status('Try the requested reply. Lower your hand first.','adjust')
 return result===true
}
function storyAnswer(x,now){
 const a=live,t=talks[a.story],turn=t.turns[a.history.length]
 if(!turn[1].includes(x)){a.release=true;a.digits='';return false}
 a.history.push({input:x,reply:x,prompt:turn[2]});a.nod=now;a.release=true;historyLines()
 if(a.history.length<3){talkTurn();return 'next'}
 a.phase='done';a.ready=false;stop();playWord(x)
 const gain=award('call-'+a.story)
 record().chats=(record().chats||0)+1;save()
 $('#dialog').innerHTML='<small>Conversation complete</small><h2>'+t.name+'</h2><p>'+a.history.map(m=>label(m.input)).join(' → ')+'</p><b>+'+gain+' 💎 · '+diamonds()+' saved</b>'
 $('#cam').innerHTML=btn('Next conversation','openCall('+((a.story+1)%talks.length)+')','primary wide')+btn('Back to Live play','show(5)')
 $('#caption').textContent=label(x);$('#actions').textContent='';$('#assist').innerHTML=''
 return true
}
function openCall(story=-1){
 stop();view=5;nav();scrollTo(0,0);side=flip=slow=false;zoom=true
 live={kind:3,story,phase:'preview',history:[],pending:'+',scanned:-Infinity,samples:[],digits:'',t0:0,ready:false}
 playWord('+')
 studioPanel(`<section id=dialog><small>Get ready</small><h2>Sign with ${callName()}</h2><p>Start with Hello. Your tutor watches for a sign and responds with a sign.</p></section>
 <section id=cam class=camarea><b>Start a private practice call</b><p>Your browser uses hand and face positions to spot movement. Video stays here. No audio or recording.</p>
 ${btn('Start camera','connectCall(false)','primary wide')}${btn('Hide my face · points only','connectCall(true)','wide')}</section>
 <div id=assist></div>`,'Sign together')
 $('#studio').classList.add('talk','call')
 $('#studio .room').insertAdjacentHTML('beforeend','<div id=caption role=status>HELLO</div><div id=actions></div>')
 $('#below').innerHTML=`<section class=practiceBar><div><small>Try a sign · tap to watch</small><div class=buttons>${[...callWords(),...(db.lang==='ASL'?'JZ':''),...'12345'].map(x=>btn(label(x),"sampleSign('"+x+"')")).join('')}</div><p id=tip></p></div><section><small>Conversation · this call only</small><div id=lines></div></section></section>
 <p class=note>Experimental motion matching for the signs above. The avatar signs the bold words. Prompts provide context. Camera checks do not assess grammar or expression. <a href="https://usesignify.org/signs/hello" target=_blank rel=noopener>ISL references ↗</a> · <a href="https://www.lifeprint.com/asl101/pages-signs/y/yes.htm" target=_blank rel=noopener>ASL references ↗</a></p>`
 $('#tip').textContent=basics['+'].slice(1).join(' ')
 if(story>=0){
  $('#dialog').innerHTML='<small>Guided conversation · 1 💎</small><h2>'+talks[story].name+'</h2><p>'+talks[story].turns[0][2]+'</p>'
  playWord(talks[story].turns[0][0]);$('#caption').textContent=label(sequence)
 }
 historyLines()
}
function connectCall(mask){
 live.started=true;live.phase='loading';playing=false;live.mask=mask
 $('#dialog').innerHTML='<small>Connecting</small><h2>Keep your hand and face in view</h2>'
 $('#assist').innerHTML=btn('Replay','repeatCall()')+btn('Slower','slow=!slow;repeatCall()')+btn('Undo','undoCall()')
 camera(mask)
 $('#studio').scrollIntoView({block:'start'})
}
function historyLines(){
 if(live.story>=0){$('#lines').innerHTML=live.history.map(o=>'<p>'+o.prompt+' <b>→ '+label(o.input)+'</b></p>').join('');return}
 $('#lines').innerHTML=live.history.slice(-4).map(o=>'<div>You <b>'+label(o.input)+'</b> → '+callName()+' <b>'+label(o.reply)+'</b></div>').join('')||'<p>Your signed turns will appear here.</p>'
}
function sampleSign(x){
 if(live.phase==='loading')return
 const cue=explanation(x).join(' ')
 $('#tip').textContent=cue
 if(!live.ready){playWord(x);$('#caption').textContent=label(x);return}
 saySign(x,cue,true)
}
function repeatCall(){if(live.ready)saySign(live.pending,live.prompt,live.demo)}
function undoCall(){
 if(!live.ready)return
 live.history.pop();historyLines()
 if(live.story>=0)return talkTurn()
 let prev=live.history.at(-1)
 saySign(prev?.reply||'+',prev?.prompt||'Say hello or sign what you want.')
}
function saySign(x,prompt,demo=false){
 movement.reset()
 const a=live
 a.pending=x;a.prompt=prompt;a.phase='watch';a.samples=[];a.digits='';a.demo=demo
 playWord(x)
 $('#dialog').innerHTML='<small>'+(demo?'Practice cue':callName()+' signs')+'</small><h2>'+label(x)+'</h2><p>'+prompt+'</p>'
 $('#caption').textContent=label(x)+(x==='^'&&!demo?' ?':'')
 $('#actions').textContent='Watch first · '+(slow?'half speed':'normal speed')
}
function callTick(){
 if(live.phase==='watch'&&!playing&&pos===1){
  live.phase='listen';live.since=performance.now()
  $('#caption').textContent='Your turn'
  $('#actions').textContent='Sign one word or a number from 1 to 5'
 }
}
function answerCall(x,now){
 let a=live,prev=a.history.at(-1)?.reply,reply,prompt
 if(x==='+'){reply='+';prompt='Hi! Are you hungry? Sign EAT, or tell me how many people are here.'}
 else if(x==='^'){reply='^';prompt='Eat together? Sign YES, or show me how many meals.'}
 else if(x==='!'){reply='!';prompt=prev==='^'?'Great! How many meals?':prev&&/\d/.test(prev)?'Confirmed. Sign HELLO for another round.':'Yes! How many people?'}
 else if('JZ'.includes(x)){reply=x;prompt='I saw '+x+'. Try the other moving letter.'}
 else if(x==='?'){reply='?';prompt='Okay, let’s change it. Show a new number or start with HELLO.'}
 else{reply=x;prompt='I got '+x+'. Is that right? Sign YES or show a different number.'}
 if(a.history.length===2){award('call-99');save()}
 a.history.push({input:x,reply,prompt});a.history=a.history.slice(-30)
 a.nod=now;a.release=true;historyLines();saySign(reply,prompt)
}
function wordCheck(hands,w,h,msg,now=performance.now()){
 const a=live,bar=$('#meter')
 const status=(s,state='info',n=0)=>{if(msg.textContent!==s)msg.textContent=s;msg.dataset.state=state;bar.value=n}
 if(!a.ready){a.ready=true;if(a.story>=0)talkTurn();else saySign('+','Say hello back, or sign EAT to ask for food.')}
 if(!hands.length){a.release=false;a.samples=[];a.digits=''}
 if(a.phase==='watch')return status('Watch the sign…')
 if(!hands.length)return status('Ready · show one hand')
 if(a.release)return status('Lower your hand before the next sign.')
 if(hands.length!==1){a.samples=[];a.digits='';return status('Show one hand at a time.','adjust')}
 const guess=movement.result(),word=guess&&[...callWords(),...(db.lang==='ASL'&&movement.state==='ready'?'JZ':'')].find(x=>label(x)===guess.label)
 if(word&&guess.confidence>=.7){
  if(a.story>=0)return processReply(word,now,status)
  answerCall(word,now);return status('Detected · '+label(word)+' · '+Math.floor(guess.confidence*100)+'%','hold',100)
 }
 if(now-a.last>420)a.digits=''
 a.last=now
 let digits=[...'12345'].filter(n=>shapeGuide(hands,w,h,shapeFor(n))==='match')
 let digit=digits.length===1?digits[0]:''
 if(!digit||digit!==a.digits){a.t0=now;a.digits=digit}
 if(digit){
  if(now-a.t0>=320){if(a.story>=0)return processReply(digit,now,status);answerCall(digit,now);return status('Detected · '+digit,'hold',100)}
  return status('Hold '+digit+' steady…','hold',(now-a.t0)/3.2)
 }
 if(!a.face||now-a.face.at>750)return status('Show your face for HELLO and EAT. YES and numbers still work.','adjust')
 status(word?label(word)+' · '+Math.floor(guess.confidence*100)+'% · keep going':'Sign slowly, or tap a sign below for a demo.','adjust',word?guess.confidence*100:0)
}

// The chat has a separate camera draft. It never sends video, text or profile data to a remote API.
let chat=null
const modelOptions={expectedInputs:[{type:'text',languages:['en']}],expectedOutputs:[{type:'text',languages:['en']}]}
function endChat(){
 if(!chat)return
 clearTimeout(chat.timer);chat.model?.destroy?.()
 translations[chat.lang]=chat.saved
 chat=null
}
function startChat(){
 endChat();thumbs?.disconnect();view=7;trMode='Auto';nav();warmTranslator()
 chat={saved:translations[db.lang],lang:db.lang,history:[],busy:false,turns:0}
 translations[db.lang]=[]
 trPlan=[];playWord(db.lang==='ASL'?'+':'HI');playing=false;pos=.94
 studioPanel('<small>Live play · '+db.lang+'</small><h2>Talk with '+callName()+'</h2><div id=aiState role=status>Checking on-device AI…</div><div id=cam class=camarea></div><div id=choices></div><form id=chatForm><input id=chatInput aria-label="Your message" maxlength=100 placeholder="Sign or type a reply"><button class=primary>Send</button></form><label class=optIn><input type=checkbox checked id=autoSend> Reply after I lower my hands</label><div class=buttons>'+btn('Undo sign','editText(-1)')+btn('Space','editText(1)')+btn('Clear','editText(0)')+'</div><p class=note>Sign one at a time. Switch off automatic replies to combine signs. The camera recognises a limited vocabulary and your saved gestures.</p>','Sign chat')
 $('#studio').classList.add('talk')
 $('.room').insertAdjacentHTML('beforeend','<div class=turn id=chatReply aria-live=polite>Try HELLO or sign your question.</div><div id=trWords class=buttons></div><p class=note>Word signs where available, otherwise fingerspelling in English order.</p>')
 $('#below').innerHTML='<div class=panel><h2>Conversation</h2><div id=thread></div><div class=buttons>'+btn('Back to Live play','show(5)')+btn('Teach a gesture','show(7)')+'</div></div>'
 $('#chatForm').onsubmit=e=>{e.preventDefault();sendChat()}
 $('#chatInput').oninput=()=>clearTimeout(chat.timer)
 $('#autoSend').onchange=()=>clearTimeout(chat.timer)
 teachPanel();trCameraOff()
 if(pinned?.active)trStart(privateView)
 scrollTo(0,0);prepareChat(chat)
}
async function prepareChat(c){
 try{
  if(!window.LanguageModel)throw Error()
  const state=await LanguageModel.availability(modelOptions)
  if(c!==chat)return
  if(state==='unavailable')throw Error()
  if(state!=='available'){
   $('#aiState').innerHTML='Guided replies active. '+btn('Download browser AI','enableChatAI(chat)')
   return
  }
  await enableChatAI(c)
 }catch{if(c===chat)$('#aiState').textContent='Guided replies · browser AI unavailable'}
}
async function enableChatAI(c){
 $('#aiState').textContent='Preparing browser AI · guided replies active'
 try{
  const model=await LanguageModel.create({...modelOptions,initialPrompts:[{role:'system',content:'You are a friendly conversation partner in a sign practice game. Respond in simple English using at most five words. Prefer HELLO, YES, NO, EAT, WATER, PLEASE, THANK YOU and familiar everyday words. Ask brief follow-up questions. Never correct signing technique or claim you saw an image.'}]})
  if(c!==chat){model.destroy();return}
  c.model=model;$('#aiState').textContent='On-device AI · ready'
 }catch{if(c===chat)$('#aiState').textContent='Guided replies · AI unavailable'}
}
function guidedReply(input,c){
 const s=input.toUpperCase().trim()
 if(/NAME/.test(s))return 'I AM '+callName().toUpperCase()
 if(/HOW ARE YOU/.test(s))return 'I AM FINE THANK YOU'
 if(/THANK/.test(s))return 'YOU ARE WELCOME'
 if(/BYE/.test(s))return 'SEE YOU TOMORROW'
 if(/WATER|THIRST/.test(s))return 'YES WATER'
 if(/HUNGRY|FOOD|EAT/.test(s))return 'LET US EAT'
 if(/^(HELLO|HI|HEY)$/.test(s))return c.turns?'HELLO FRIEND':'HELLO HOW ARE YOU'
 if(s==='YES')return 'THANK YOU'
 if(s==='NO')return 'SORRY'
 if(/^[0-9]+$/.test(s))return 'YES '+s
 if(/FINE|HAPPY/.test(s))return 'GOOD'
 return 'PLEASE REPEAT'
}
async function sendChat(){
 const c=chat,field=$('#chatInput')
 if(!c||c.busy)return
 clearTimeout(c.timer)
 const input=field.value.trim().slice(0,100)
 if(!input)return
 c.busy=true;field.value='';translations[c.lang]=[];movement.reset();trState.candidate=null
 $('#chatReply').textContent='Thinking…'
 let reply
 try{
  if(c.model){
   const text=await c.model.prompt(input,{signal:AbortSignal.timeout(12000)})
   reply=text.toUpperCase().replace(/[^A-Z0-9 ]/g,' ').trim().split(/\s+/).slice(0,5).join(' ').slice(0,40)
  }
 }catch{if(c===chat)$('#aiState').textContent='AI paused · guided reply'}
 if(c!==chat)return
 reply=reply||guidedReply(input,c)
 c.turns++;c.history.push([input,reply])
 $('#thread').innerHTML=c.history.slice(-6).map(([q,a])=>'<p>You · '+esc(q)+'<br><b>'+callName()+' · '+esc(a)+'</b></p>').join('')
 $('#chatReply').textContent=reply
 trPlan=planText(reply);playWord(trPlan.map(e=>e.code).join(''));showPlan();voice(reply)
 if(c.turns===3){award('call-98');record().chats=(record().chats||0)+1;save()}
 c.busy=false;c.timer=null
}
function chatFrame(hands,msg){
 if(!chat)return false
 if(chat.busy||playing){movement.reset();msg.textContent=chat.busy?'Preparing a reply…':'Watch the reply · pause to take your turn';return true}
 if(hands.length){clearTimeout(chat.timer);chat.timer=null}
 else if($('#autoSend').checked&&translations[db.lang].length&&!chat.timer){
  chat.timer=setTimeout(sendChat,1050)
 }
 return false
}
