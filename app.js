const $=s=>document.querySelector(s),main=$('main'),lang=$('#lang'),pages=['Learn','Sign test','Names','My tutor','Resources','Live play','Directory','Live translator'],palette=['#ffae74','#9fc6ff','#b4df82','#d9b9fa','#f8cc6d','#ff9d9d']
function getSave(){try{return localStorage.getItem('steps1')}catch{return null}}
let db=JSON.parse(getSave()||'{"ISL":[],"ASL":[],"tone":0,"eyes":0,"name":"Pip","lang":"ASL"}'),view=0,index=0,turn=0,unit='',query='',stream,loop,token=0,tracker
lang.value=db.lang
const done=()=>db[db.lang],save=()=>{try{localStorage.setItem('steps1',JSON.stringify(db))}catch{$('footer').textContent='Storage unavailable. Export a backup before leaving.'}},esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),btn=(s,fn,c='')=>'<button class="'+c+'" onclick="'+fn+'">'+s+'</button>',course=()=>db.lang==='ISL'?'Indian Sign Language':'American Sign Language'
let cameraWatch
function stop(){clearInterval(cameraWatch);if(typeof trEngine!=='undefined'&&trEngine){trEngine.receive=null;trEngine.retry=null}movement.reset();token++;cancelAnimationFrame(loop);stream?.getTracks().forEach(t=>t.stop());stream=null}
function nav(){
 const tab=i=>btn('<span>'+['🏠','🎯','🔤','🎧','📚','⚡','📖','💬'][i]+'</span>'+pages[i],'show('+i+')',view===i?'active':'')
 $('nav').innerHTML=[0,6,7,5,1,2,3,4].map(tab).join('')
 $('#mobile').innerHTML=[0,6,5,7].map(tab).join('').replace('Live play','Live').replace('Live translator','Translate')+btn('<span>•••</span>More','toggleMenu()')
 $('#more').hidden=true
 $('#more').innerHTML=[1,2,3,4].map(tab).join('')+btn('Camera','cameraPage();toggleMenu()')
}
function toggleMenu(){$('#more').hidden=!$('#more').hidden}
function show(v){if(v!==7&&typeof location!=='undefined'&&location.hash==='#translator')history.replaceState(null,'',location.pathname+location.search);thumbs?.disconnect();cancelAnimationFrame(filmFrame);stop();view=v;nav();scrollTo(0,0);[mapPage,quiz,names,custom,resources,lobby,directory,translator][v]()}
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('#more').hidden=true})
lang.onchange=()=>{dirSearch='';db.lang=lang.value;chapter=record().last;save();unit=query='';show(view===6||view===7?view:0)}
function resources(){main.innerHTML='<h1>Signing resources</h1><div class=panel><h2>Indian Sign Language</h2><a href="https://islrtc.nic.in/document-category/awareness-material/">ISLRTC alphabet and numbers ↗</a> · <a href="https://islrtc.nic.in/">ISLRTC · Government of India ↗</a> · <a href="https://islrtc.nic.in/isl-dictionary/">ISL Dictionary ↗</a><h2>American Sign Language</h2><a href="https://www.lifeprint.com/asl101/pages-signs/n/numbers1-10.htm">Numbers ↗</a> · <a href="https://www.lifeprint.com/asl101/pages-signs/m/momdad.htm">Family ↗</a> · <a href="https://www.handspeak.com/word/2460/">Letter A ↗</a> · <a href="https://www.strongasl.com/american-sign-language-dictionary/alphabet/b">Letter B ↗</a> · <a href="https://gallaudet.edu/asl-connect/">Gallaudet University · ASL Connect ↗</a> · <a href="https://www.nidcd.nih.gov/health/american-sign-language">NIDCD ↗</a></div><h2>'+db.lang+' video references</h2><div class=grid>'+videos.map(v=>'<a class=link target=_blank rel=noopener href="https://www.youtube.com/watch?v='+v[db.lang==='ISL'?1:2]+'">'+v[0]+' ↗</a>').join('')+'</div><div class=panel><h2>About this beta</h2><p><a href="https://www.strongasl.com/learn/asl-alphabet-and-fingerspelling/learn-the-asl-alphabet">ASL alphabet reference ↗</a></p><p>ISL and ASL signs are stylised learning models awaiting instructor review. Video links provide extra reference material. Camera checks are experimental. Only selected handshapes and movements are checked. Compare your palm direction, location, face and movement yourself. Progress is local to this browser.</p>'+btn('Export progress','backup()')+' <label>Restore <input type=file accept=".json" onchange="restore(this)"></label></div>'}
function backup(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download='SignSteps-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
async function restore(f){try{let data=JSON.parse(await f.files[0].text());for(let k of ['ISL','ASL'])if(!Array.isArray(data[k])||!data[k].every(i=>Number.isInteger(i)&&i>=0&&i<48))throw Error();for(let k of ['lastDay','hearts','streak'])if(Number.isSafeInteger(data[k])&&data[k]>=0&&data[k]<=(k==='hearts'?5:localDay()))db[k]=data[k]
db.robotSteps??={};for(let key of alphabet)if(data.robotSteps?.[key] && !db.robotSteps[key])db.robotSteps[key]='self';for(let k of ['ISL','ASL'])db[k]=[...new Set([...db[k],...data[k]])];for(const l of ['ISL','ASL']){
 let a=data.paths?.[l];if(!a)continue
 for(let [i,v] of Object.entries(a.chests||{}))if(/^\d{1,2}$/.test(i)&&v===true)(db.paths[l].chests??={})[i]=true
 if(a.mission===dailyMission().date)db.paths[l].mission=a.mission
 for(let k of ['liveStars','chats','ladder'])if(Number.isSafeInteger(a[k]))db.paths[l][k]=Math.max(db.paths[l][k]||0,a[k])
 for(let [key,value] of Object.entries(a.done||{}))if(/^\d{1,2}-[A-Z0-9!?#@~+%=^-]+$/.test(key)&&['self','guided'].includes(value))db.paths[l].done[key]=value
 for(let [key,value] of Object.entries(a.scores||{}))if(/^\d{1,2}$/.test(key)&&Number.isInteger(value)&&value>=0&&value<=5)db.paths[l].scores[key]=Math.max(db.paths[l].scores[key]||0,value)
}initPath();save();show(0)}catch{alert('Select a valid SignSteps backup.')}}
async function camera(mask,track=true,reuse=null,reconnect=true){
clearInterval(cameraWatch)
if(reuse){cancelAnimationFrame(loop);token++;movement.reset()}else stop()
let id=token
const translating=view===7,call=view===5&&live?.kind===3,temporal=track&&(translating?trMode!=='Numbers':call||canMove()),faceState=call?live:{scanned:-Infinity}
const useFace=temporal&&(translating?trMode==='Words':call||'+^'.includes(sequence))
if(temporal&&db.lang==='ASL'&&(translating?trMode==='Letters':call||'JZ'.includes(sequence)))movement.load()
$('#cam').innerHTML='<video muted playsinline></video><p id=status role=status>Waiting for camera…</p>'+(translating?'<progress id=trMeter aria-label="Sign detection" max=100 value=0></progress>':view===5?'<progress id=meter value=0 max=100></progress>':temporal?'<progress id=confidence aria-label="Motion confidence" max=100 value=0></progress>':track&&graded()?'<progress id=hold max=100 value=0></progress>':'')+'<canvas width=480 height=360></canvas>'+btn('Stop camera',translating?'trCameraOff()':view===5?'show(5)':'practiceOptions()')+(track&&!translating&&view!==5?btn('Mirror only','startCoach(false,false)'):'')
let v=$('video'),c=$('#cam canvas'),ctx=c.getContext('2d'),msg=$('#status')
function retryButton(){
 if(!msg.isConnected||$('#cameraRetry'))return
 const retry=document.createElement('button')
 retry.id='cameraRetry';retry.textContent='Retry camera'
 retry.onclick=()=>camera(mask,track,stream?.active?stream:null)
 msg.after(retry)
}
function recover(){
 if(id!==token||document.hidden||!msg.isConnected)return
 if(reconnect){camera(mask,track,null,false);return}
 stop();msg.textContent='Camera paused. Close other apps using the camera and retry.';retryButton()
}
try{
let s=reuse||await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:translating?480:640},height:{ideal:translating?360:480},frameRate:{ideal:24,max:30}},audio:false})
if(token!==id){s.getTracks().forEach(t=>t.stop());return}
stream=s;v.srcObject=s;await v.play()
if(id!==token)return
{
 const stage=document.createElement('div');stage.className='feed'
 c.before(stage);stage.append(v,c)
 if(!mask){
  v.className='visiblePreview'
  c.hidden=true
  const switches=document.createElement('div')
  switches.className='cameraTools'
  switches.innerHTML=(track?'<button type="button" id=overlayToggle aria-pressed=false>Show dots</button>':'')+'<button type="button" id=mirrorToggle aria-pressed=true>Unmirror</button>'
  stage.after(switches)
  if(track)$('#overlayToggle').onclick=e=>{
   c.hidden=!c.hidden
   ctx.clearRect(0,0,c.width,c.height)
   e.currentTarget.textContent=c.hidden?'Show dots':'Hide dots'
   e.currentTarget.setAttribute('aria-pressed',String(!c.hidden))
  }
  $('#mirrorToggle').onclick=e=>{
   let normal=stage.classList.toggle('unmirrored')
   e.currentTarget.textContent=normal?'Mirror':'Unmirror'
   e.currentTarget.setAttribute('aria-pressed',String(!normal))
  }
 }
 if(track)stage.insertAdjacentHTML('afterend','<div id=handFacing></div>')
 let lastTime=v.currentTime,changed=performance.now()
 s.getVideoTracks()[0].addEventListener('ended',recover,{once:true})
 cameraWatch=setInterval(()=>{
  if(id!==token||document.hidden)return
  if(v.currentTime!==lastTime){lastTime=v.currentTime;changed=performance.now();return}
  if(v.paused)v.play().catch(()=>{})
  if(!s.active||performance.now()-changed>4200)recover()
 },900)
 if(translating&&trEngine){translatorLoop(id,v,ctx,msg,mask);return}
}
if(track&&!tracker){msg.textContent='Loading hand tracking…'
let base='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14'
let {HandLandmarker,FilesetResolver}=await import(base+'/vision_bundle.mjs')
if(id!==token)return
tracker=await HandLandmarker.createFromOptions(await FilesetResolver.forVisionTasks(base+'/wasm'),{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'},runningMode:'VIDEO',numHands:2})}
if(id!==token)return
if(useFace){
 msg.textContent='Loading movement tracking…'
 try{await prepareFace(id)}catch{faceState.face=null}
 if(id!==token)return
}
let last=-1,lastScan=-Infinity,errors=0
function draw(){if(token!==id)return
if(performance.now()-lastScan<(translating?60:55)){loop=requestAnimationFrame(draw);return}
try{if(!stream?.active){recover();return}if(v.readyState<2||last===v.currentTime){loop=requestAnimationFrame(draw);return}
last=v.currentTime;lastScan=performance.now()
const ratio=Math.min(480/v.videoWidth,360/v.videoHeight),w=v.videoWidth*ratio,h=v.videoHeight*ratio
if(!c.hidden)ctx.clearRect(0,0,480,360)
if(!track)msg.textContent='Mirror only · Compare with the avatar yourself.'
else{if(useFace)locateFace(v,faceState)
let now=performance.now(),result=tracker.detectForVideo(v,now),hands=result.landmarks
showFacing(hands,result.handednesses?.map(a=>a[0]),w,h)
if(temporal&&(!call||live.phase==='listen'&&!live.release)){
 const handed=result.handednesses?.[0]?.[0]?.categoryName
 movement.push(hands.length===1?hands[0]:null,now,handed,w/h,now-faceState.face?.at<720?faceState.face:null)
}
if(translating)trState.faceSeen=now-faceState.face?.at<720
if((translating?translateFrame:view===5?liveCheck:coach)(hands,w,h,msg))return
if(!c.hidden)paintHands(ctx,hands,w,h,msg)}
errors=0;loop=requestAnimationFrame(draw)}catch(error){
 if(id!==token)return
 ctx.clearRect(0,0,480,360)
 if($('#handFacing'))$('#handFacing').textContent=''
 if(++errors<=3){msg.textContent='Resuming tracking…';loop=requestAnimationFrame(draw);return}
 console.warn('Hand tracking paused',error)
 tracker?.close?.();tracker=null;movement.reset()
 msg.textContent='Hand tracking paused. Retry to resume detection.'
 retryButton()
}}
draw()
}catch(error){if(id===token){
 if(stream?.active&&v.readyState>=2&&$('#cam .feed')){
  msg.textContent='Hand tracker could not load. Check your connection and retry.'
  retryButton();return
 }
 stop();retryButton();msg.textContent=error.name==='NotAllowedError'?'Camera blocked. Open browser site settings, allow Camera and retry.':error.name==='NotFoundError'?'No camera detected. Connect a camera or use self-check.':'Could not start the camera or tracker. Check your network and retry in a supported browser.';msg.insertAdjacentHTML('afterend',btn('Camera options',translating?'trCameraOff()':view===5?(live?.kind===3?'openCall()':'show(5)'):'cameraMenu()'))}}}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&$('#cam'))view===7?trCameraOff():view===5?show(5):practiceOptions()})
window.addEventListener('pagehide',stop)
initPath();show(typeof location!=='undefined'&&location.hash==='#translator'?7:0)

function paintHands(ctx,hands,w,h,msg){
for(let hand of hands){let ps=hand.map(p=>[240+(.5-p.x)*w,180+(p.y-.5)*h]);ctx.lineCap='round';ctx.lineWidth=9;ctx.strokeStyle=msg.dataset.state==='hold'?'#21da97':msg.dataset.state==='adjust'?'#ffb43e':'#7cc9ff'
for(let path of [[0,1,2,3,4],[0,5,6,7,8],[5,9,10,11,12],[9,13,14,15,16],[13,17,18,19,20],[17,0]]){ctx.beginPath();for(let i of path)ctx.lineTo(...ps[i]);ctx.stroke()}
ctx.fillStyle='white';for(let p of ps){ctx.beginPath();ctx.arc(...p,4,0,7);ctx.fill()}}
}

// Compute orientation from the raw frame before the optional CSS mirror.
function showFacing(hands,sides,w,h){
 const box=$('#handFacing')
 if(!box)return
 const face=hands.map((pts,i)=>{
  let side=sides?.[i]
  if(!side||!(side.score>=.72))return 'Angle unclear'
  const [a,b]=[5,17].map(j=>[(pts[j].x-pts[0].x)*w,(pts[j].y-pts[0].y)*h])
  let area=(a[0]*b[1]-a[1]*b[0])/(Math.hypot(...a)*Math.hypot(...b)||1)
  const right=side.categoryName==='Right'
  return (right?'Right':'Left')+' · '+(Math.abs(area)<.32?'Side / tilted':(area<0)===right?'Palm to camera':'Back to camera')
 }).join('  /  ')
 const value=face?'Estimate · '+face:''
 if(value!==box.textContent){
  if(box.dataset.pending!==value){box.dataset.pending=value;box.dataset.at=performance.now()}
  else if(performance.now()-Number(box.dataset.at)>150)box.textContent=value
 }else box.dataset.pending=''
}
