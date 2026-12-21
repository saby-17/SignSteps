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
function openCall(){
 stop();view=5;nav();scrollTo(0,0);side=flip=slow=false;zoom=true
 live={kind:3,phase:'preview',history:[],pending:'+',scanned:-Infinity,samples:[],digits:'',t0:0,ready:false}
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
 a.history.push({input:x,reply,prompt});a.history=a.history.slice(-30)
 a.nod=now;a.release=true;historyLines();saySign(reply,prompt)
}
function wordCheck(hands,w,h,msg,now=performance.now()){
 const a=live,bar=$('#meter')
 const status=(s,state='info',n=0)=>{if(msg.textContent!==s)msg.textContent=s;msg.dataset.state=state;bar.value=n}
 if(!a.ready){a.ready=true;saySign('+','Say hello back, or sign EAT to ask for food.')}
 if(!hands.length){a.release=false;a.samples=[];a.digits=''}
 if(a.phase==='watch')return status('Watch the sign…')
 if(!hands.length)return status('Ready · show one hand')
 if(a.release)return status('Lower your hand before the next sign.')
 if(hands.length!==1){a.samples=[];a.digits='';return status('Show one hand at a time.','adjust')}
 const guess=movement.result(),word=guess&&[...callWords(),...(db.lang==='ASL'&&movement.state==='ready'?'JZ':'')].find(x=>label(x)===guess.label)
 if(word&&guess.confidence>=.7){
  answerCall(word,now);return status('Detected · '+label(word)+' · '+Math.floor(guess.confidence*100)+'%','hold',100)
 }
 if(now-a.last>420)a.digits=''
 a.last=now
 let digits=[...'12345'].filter(n=>shapeGuide(hands,w,h,shapeFor(n))==='match')
 let digit=digits.length===1?digits[0]:''
 if(!digit||digit!==a.digits){a.t0=now;a.digits=digit}
 if(digit){
  if(now-a.t0>=1050){answerCall(digit,now);return status('Detected · '+digit,'hold',100)}
  return status('Hold '+digit+' steady…','hold',(now-a.t0)/10.5)
 }
 if(!a.face||now-a.face.at>750)return status('Show your face for HELLO and EAT. YES and numbers still work.','adjust')
 status(word?label(word)+' · '+Math.floor(guess.confidence*100)+'% · keep going':'Sign slowly, or tap a sign below for a demo.','adjust',word?guess.confidence*100:0)
}
