let handDetail=false,filmFrame,letter='A',pos=0,playing=true,slow=false,side=false,flip=false,zoom=true,hit=0,prior='',since=0,feedbackAt=0,celebrate=0,sequence='',current=0,reveal=false,answerWord='',miss=false,round=0,total=0,mode='read',lastWord='MIRA',targets=[],renderKey=''
const roster=()=>'<div class=avatars>'+['Maya · Female','Avi · Male'].map((n,i)=>btn(n,'swap('+i+')',(db.avatar||0)===i?'active':'')).join('')+'</div>'
function swap(i){db.avatar=i;save();$('.avatars').outerHTML=roster();renderKey='';if(view===3)custom()
 if(view===5&&live?.kind===3)historyLines()}
function studioPanel(body,tag){
 handDetail=false;stop();cancelAnimationFrame(filmFrame);celebrate=0;renderKey=''
 main.innerHTML=`<section id=studio><div class=room><div class=bar><span class=badge>${db.lang} · ${tag}</span>${roster()}</div><div id=signTitle hidden></div><canvas id=film width=840 height=560 role=img aria-label="Animated fingerspelling tutor"></canvas><div class=palmGuide id=palmGuide></div><div id=cue hidden></div><input type=range id=seek min=0 max=1000 value=0 aria-label="Animation timeline"><div class=controls>${btn('Pause','pauseFilm()')}${btn('½ speed','toggleFilm(1)')}${btn('Side view','toggleFilm(2)')}${btn('Left hand','toggleFilm(3)')}${btn('Zoom','toggleFilm(4)')}${view===0||view===6||view===2||view===3?btn('Hold pose','holdPose()')+btn('Hand close-up','focusHands(this)','detailButton'):''}${view!==1?btn('🔊 Listen','voice(label(sequence),true)'):''}</div></div><div class=guide>${body}</div></section><div id=below></div>`
 placeCamera()
 const mobile=typeof matchMedia==='function'&&matchMedia('(max-width: 640px)').matches
 if(mobile||pinned){$('#film').width=mobile?600:720;$('#film').height=mobile?400:480}
 $('#seek').oninput=e=>{clearDetail();playing=false;pos=+e.target.value/1000;celebrate=0}
 let last=performance.now(),reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
 function tick(now){
  let c=$('#film');if(!c)return
  const repeat=(view===0||view===6||view===2||view===3)&&!$('#hold')&&!celebrate
  if(playing){pos=Math.min(1,pos+Math.min(100,now-last)/((sequence.length>1?sequence.length*(view===5?1250:view===7?1950:4000):view===5?2150:repeat?7300:4400)*(slow?2:1)));if(pos===1)playing=false}
  last=now;$('#seek').value=Math.round(pos*1000)
  let bs=document.querySelectorAll('#studio .controls button')
  ;[playing?'Ⅱ Pause':pos>=1?'↻ Replay':'▶ Play','½ speed',side?'Front view' :'Side view',flip?'Right hand':'Left hand',zoom?'Full view':'Zoom in'].forEach((v,i)=>{if(bs[i].textContent!==v)bs[i].textContent=v;bs[i].classList.toggle('active',!![false,slow,side,flip,!zoom][i])})
  let phase=repeat&&pos<1?(2*pos)%1:pos
  let n=Math.min(sequence.length-.000001,phase*sequence.length);current=Math.floor(n)
  let q=n-current,L=sequence[current]||'A',t=repeat?Math.min(1,q*1.35):sequence.length>1?Math.min(1,.2+q*1.21):pos
  if(handDetail)t=1
  let settle=handDetail?0:repeat?Math.max(0,1-q/.17,(q-.81)/.19):0
  if(pos===1&&repeat&&!handDetail)settle=1
  if(repeat||$('#hold')){
   const title=$('#signTitle'),cue=$('#cue'),line=explanation(L)[t<.3?0:t<.64?1:2]
   title.hidden=cue.hidden=false
   const name=label(L)+(sequence.length>1?' · '+(current+1)+' / '+sequence.length:'')
   if(title.textContent!==name)title.textContent=name
   if(cue.textContent!==line)cue.textContent=line
  }
  document.querySelectorAll('#studio .point').forEach((el,i)=>el.classList.toggle('on',i===(t<.3?0:t<.64?1:2)))
  document.querySelectorAll('.tiles span').forEach((el,i)=>el.classList.toggle('on',i===current))
  if(view===7){
   document.querySelectorAll('#trWords button').forEach((b,i)=>b.classList.toggle('active',current>=trPlan[i].start&&current<trPlan[i].start+trPlan[i].code.length))
   $('#signTitle').hidden=false
   if($('#signTitle').textContent!==label(L))$('#signTitle').textContent=label(L)
  }
  if(view===5)updateLive()
  let win=celebrate?Math.min(1,(now-celebrate)/1150):0
  const stamp=[L,handDetail,t,settle,side,flip,zoom,win,reduced||handDetail?0:Math.floor(now/110),view===5&&live?.phase].join(',')
  if(stamp!==renderKey){renderKey=stamp;model(c,L,t,reduced?650:now,!db.avatar,palette[db.tone],side?('CO'.includes(L)?-1.2:-.99):0,flip,!zoom,win,settle)}
  filmFrame=requestAnimationFrame(tick)
 }
 filmFrame=requestAnimationFrame(tick)
}
function focusHands(button){
 handDetail=!handDetail
 if(handDetail)holdPose()
 button.classList.toggle('active',handDetail)
 button.setAttribute('aria-pressed',String(handDetail))
 button.textContent=handDetail?'Show tutor':'Hand close-up'
 renderKey=''
}
function clearDetail(){
 const button=$('.detailButton')
 if(handDetail&&button)focusHands(button)
}
function playWord(s){clearDetail();current=0;sequence=s;letter=s[0];pos=0;playing=true;celebrate=0;renderKey=''}
function holdPose(){
 playing=false;celebrate=0
 pos=$('#hold')?(coachStep+.94)/sequence.length:(current+.75)/(2*sequence.length)
 renderKey=''
}
function pauseFilm(){clearDetail();celebrate=0;if(pos>=1)pos=0;playing=!playing}
function toggleFilm(n){if(n===1)slow=!slow;if(n===2)side=!side;if(n===3)flip=!flip;if(n===4)zoom=!zoom}
function selfReview(){stop();holdPose();$('#trybox').innerHTML='<p>Compare your fingers, palm direction and movement with the tutor.</p>'+btn('I practised this','finishRobot(false)','primary')+btn('Show slowly','again()')}
function again(){clearDetail();practiceOptions();slow=true;pos=0;playing=true;celebrate=0}
function tiles(s,hide=false){return '<div class=tiles>'+Array.from(s,x=>'<span>'+(hide?'•':label(x))+'</span>').join('')+'</div>'}
function names(){
 playWord(lastWord)
 studioPanel('<small>Fingerspelling</small><h1>Sign your name</h1><p>Watch each letter, then copy the sequence.</p><form onsubmit="spell(event)"><input id=namefield required maxlength=16 pattern="[A-Za-z ]+" aria-label="Name in English letters" value="'+lastWord+'"><button class=primary>Show me</button></form>'+tiles(sequence)+'<div class=buttons>'+btn('Practise each letter','stepThrough()')+btn('Test me','mode=\'word\';show(1)')+'</div><p class=note>Use A–Z. This spells a name letter by letter.</p>','Names')
}
function spell(e){e.preventDefault();lastWord=$('#namefield').value.toUpperCase().replace(/[^A-Z]/g,'')||'MIRA';names()}
function single(x){playWord(x);$('.tiles').outerHTML=tiles(x)}
function stepThrough(){$('#below').innerHTML='<div class=panel><h2>Watch one letter</h2>'+Array.from(lastWord,x=>btn(x,"single('"+x+"')")).join(' ')+' '+btn('Whole name','names()','primary')+'</div>';$('#below').scrollIntoView({block:'nearest'})}
function quiz(){scoreSaved=false;round=total=0;targets=(mode==='word'?['MIRA','DEV','ANU','JAI','RANI','ZARA','LEO','RIYA','SAM','MAYA','ARUN','NOOR']:items()).slice()
 for(let j=targets.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[targets[j],targets[k]]=[targets[k],targets[j]]}
 question()}
function question(){
 answerWord=targets[round];miss=false;playWord(answerWord)
 let tabs=['Read a sign','Read a name','Sign it'].map((n,i)=>btn(n,'mode=[\'read\',\'word\',\'give\']['+i+'];quiz()',mode===['read','word','give'][i]?'active':'')).join('')
 studioPanel('<select aria-label="Test chapter" onchange="chapter=+this.value;mode=\'read\';quiz()">'+chapters().map((c,i)=>'<option value='+i+(chapter===i?' selected':'')+'>'+c[0]+'</option>').join('')+'</select><div class=buttons style="margin-top:12px">'+tabs+'</div><p class=note>Round '+(round+1)+' of 5</p><div id=task></div>','Practice test')
 if(mode==='give'){
  playing=false;$('#film').style.visibility='hidden';$('.controls').hidden=true;$('#seek').hidden=true
  $('#task').innerHTML='<h1>Sign '+label(answerWord)+'</h1><p>Try from memory first. Reveal the tutor to compare your handshape.</p>'+btn('Show the sign','revealSign()','primary wide')
 }else{
  $('#task').innerHTML='<h2>'+(mode==='word'?'Which name did you see?':chapter===0?'Which letter is this?':basics[answerWord]?'What does the sign mean?':'What did you see?')+'</h2>'+tiles(sequence,true)+'<form onsubmit="grade(event)"><input required autocomplete=off id=guess maxlength=60 placeholder="Type your answer" aria-label="Your answer"><button class=primary>Check</button></form><div id=feedback role=status></div>'+btn('Show answer','miss=true;result()','minor')
 }
}
function revealSign(){$('#film').style.visibility='visible';$('.controls').hidden=false;$('#seek').hidden=false;playing=true;pos=0;$('#task').innerHTML='<h2>Compare your '+label(answerWord)+'</h2><p>'+explanation(answerWord).join(' ')+'</p>'+btn('Matched · self-check','total++;nextRound()','primary wide')+btn('Needs practice','nextRound()')}
function grade(e){e.preventDefault();let val=$('#guess').value.trim().toUpperCase()
 if(val.replace(/[^A-Z0-9]/g,'')===label(answerWord).replace(/[^A-Z0-9]/g,'')||answerWord==='@'&&['MOTHER','MUM'].includes(val)||answerWord==='#'&&val==='FATHER'||answerWord==='~'&&val==='THANKS'){if(!miss)total++;result(true)}
 else{miss=true;slow=true;playWord(answerWord);$('#feedback').innerHTML='<p class=warn>Try again. Watch the slow replay.</p>';$('#guess').select()}}
function result(right){if(round===4)saveScore();$('#task').innerHTML='<div class=good>'+(right?'Correct!':'Answer')+' · '+label(answerWord)+'</div>'+(basics[answerWord]?'':tiles(answerWord))+btn(round===4?'Finish':'Next →','nextRound()','primary wide')+btn('Replay','pos=0;playing=true');pos=0;playing=true}
function custom(){
 playWord('L');studioPanel('<small>Character studio</small><h1>'+(db.avatar?'Avi':'Maya')+'</h1><p>Choose your tutor above the animation. Choose an accent colour and expression.</p><div class=buttons>'+palette.map((v,i)=>'<button aria-label="Colour '+(i+1)+'" style="background:'+v+';width:43px;height:43px" onclick="db.tone='+i+';save();custom()">'+(db.tone===i?'✓':'')+'</button>').join('')+'</div><p></p>'+['Relaxed','Smile','Curious'].map((n,i)=>btn(n,'db.mood='+i+';save();custom()',(db.mood||0)===i?'active':'')).join(' ')+btn('Learn with this tutor','show(0)','primary wide'),'My tutor')
}
const shapes={
 ASL:{A:'A',B:'B',I:'I',L:'L',U:'U',V:'V',W:'W',Y:'Y',1:'1',2:'V',3:'3',4:'4',5:'5'},
 ISL:{L:'L',V:'V',1:'1',2:'V',3:'W',4:'4',5:'5',6:'I',8:'3'}
}
const shapeFor=x=>shapes[db.lang][x]
const checkList=()=>Object.keys(shapes[db.lang]).filter(x=>isNaN(+x)).join(' ')+' · '+Object.keys(shapes[db.lang]).filter(x=>!isNaN(+x)).join(' ')
let coachStep=0
function shapeGuide(hands,w,h,target){
 if(hands.length!==1)return hands.length?'Show just one hand.':'Bring one hand into view.'
 let pts=hands[0]
 if(pts.length!==21||pts.some(p=>!Number.isFinite(p.x+p.y)||p.x<.025||p.x>.975||p.y<.025||p.y>.975))return 'Move your full hand inside the frame.'
 let p=pts.map(t=>[t.x*w,t.y*h]),dist=(a,b)=>Math.hypot(p[a][0]-p[b][0],p[a][1]-p[b][1]),width=dist(5,17),height=dist(0,9)
 if(width<.10*w||height<.14*h)return 'Move a little closer so I can see your hand.'
 if(width/height<.57||Math.abs(p[5][1]-p[17][1])>width*.55||p[0][1]-p[9][1]<height*.75)return 'Keep your wrist below your fingers and show the whole hand straight on.'
 let extended=[5,9,13,17].map(i=>(p[i][1]-p[i+3][1])/height)
 let thumbSide=(p[4][0]-p[5][0])*(p[5][0]-p[17][0])/(width*width)
 if(target==='A'){
  if(extended.some(x=>x>.25))return 'Curl all four fingers into a fist.'
  if(thumbSide<.025)return 'Move your thumb off the front of your fist and rest it beside your index finger.'
  if(thumbSide>.55||dist(4,5)>.68*width)return 'Bring your thumb closer to the side of your index finger.'
  if(p[4][1]>p[3][1])return 'Point the tip of your thumb upward.'
 }else{
  const patterns={B:'1111',I:'0001',L:'1000',U:'1100',V:'1100',W:'1110',Y:'0001',1:'1000',3:'1100',4:'1111',5:'1111'}
  const bits=patterns[target],names=['index','middle','ring','little']
  if(!bits)return 'Self-check only.'
  for(let i=0;i<4;i++){
   if(bits[i]==='1'&&extended[i]<(i===3?.41:.52))return 'Straighten your '+names[i]+' finger upward.'
   if(bits[i]==='0'&&extended[i]>.24)return 'Curl your '+names[i]+' finger toward your palm.'
  }
  const gap=(i)=>Math.abs(p[i][0]-p[i+4][0])/width
  if('BU'.includes(target)&&[8,12,16].slice(0,target==='B'?3:1).some(i=>gap(i)>.54))return 'Bring your raised fingers together.'
  if('V3'.includes(target)&&gap(8)<.58)return 'Spread your index and middle fingers into a V.'
  if('W45'.includes(target)&&[8,12,16].slice(0,target==='W'?2:3).some(i=>gap(i)<.42))return 'Leave more space between your raised fingers.'
  if('LY35'.includes(target)){
   if(thumbSide<.40)return 'Stretch your thumb out to the side.'
   if(target==='L'&&Math.abs(p[4][1]-p[5][1])>.48*height)return 'Keep your thumb roughly horizontal.'
  }else if(thumbSide>-.08||thumbSide< -1.1||p[4][1]<p[9][1]-.23*height||p[4][1]>p[0][1]-.12*height)return 'Bring your thumb in across the palm.'
 }
 return 'match'
}
function pinStep(){
 playing=false;pos=(coachStep+.94)/sequence.length
}
function coach(hands,w,h,msg){
 if(motionLesson())return motionCoach(hands,msg)
 if(review.release){
  if(hands.length){msg.textContent='Lower your hand before repeating the same sign.';return false}
  review.release=false
 }
 if(!graded())return guideReview(hands,w,h,msg)
 let goal=sequence[coachStep],now=performance.now(),result=shapeGuide(hands,w,h,shapeFor(goal))
 let prefix=goal+' · '+(sequence.length>1?(coachStep+1)+'/'+sequence.length+' · ':'')
 if(result!==prior||now-feedbackAt>350){since=now;prior=result;hit=0}
 feedbackAt=now;hit++
 let bar=$('#hold')
 if(bar)bar.value=result==='match'?Math.min(100,(now-since)/3.2):0
 if(result==='match'){
  msg.dataset.state='hold';msg.textContent=prefix+'Hold steady… '+Math.min(100,Math.floor((now-since)/3.2))+'%'
  if(now-since>=320&&hit>=3){
   if(sequence[coachStep]===sequence[coachStep+1])review.release=true
   if(++coachStep===sequence.length){finishRobot(true);return true}
   pinStep();prior='';bar.value=0;msg.textContent=goal+' matched! Next · '+sequence[coachStep]
  }
 }else if(now-since>170||!hands.length){msg.dataset.state='adjust';msg.textContent=prefix+result}
 else {msg.dataset.state='info';msg.textContent=prefix+'Checking…'}
 return false
}
let review={}
function resetReview(){review={}}
function reviewControls(){
 const i=view===6?directoryData().find(e=>e.x===sequence)?.i:chapter
 const earned=db.rewards[db.lang+':'+markKey(i,sequence)]
 return '<div class=liveReward>'+(earned?'✓ Live diamond earned':'Earn 1 💎 for live practice')+'</div><button id=compareStep hidden disabled class="primary wide" onclick="confirmReview()"></button>'
}
function confirmReview(){
 if(!review.ready||!stream?.active||performance.now()-review.last>550)return
 if(++coachStep>=sequence.length){finishRobot(false,true);return}
 resetReview();review.release=sequence[coachStep]===sequence[coachStep-1];movement.reset();pinStep();$('#compareStep').disabled=true
}
function guideReview(hands,w,h,msg,motion=false){
 const goal=sequence[coachStep],now=performance.now(),button=$('#compareStep'),bar=$('#hold')||$('#confidence')
 const need=db.lang==='ISL'&&'ABDEFGHJKMNPQRSTWXYZ'.includes(goal)?2:1
 const code=shapeFor(goal)
 const prefix=label(goal)+' · '+(sequence.length>1?(coachStep+1)+'/'+sequence.length+' · ':'')
 let tip='',detail=''
 if(hands.length!==need)tip=need===2?'Show both hands together.':'Show one hand.'
 else if(hands.some(a=>a.length!==21||a.some(p=>p.x<.015||p.x>.985||p.y<.015||p.y>.985)))tip='Fit your wrist and fingertips inside the frame.'
 else if(hands.some(a=>Math.hypot((a[0].x-a[9].x)*w,(a[0].y-a[9].y)*h)<h*.075))tip='Move a little closer.'
 else if(code){
  const hint=shapeGuide(hands,w,h,code)
  if(hint!=='match')tip=hint
  else detail='Finger positions match.'
 }else{
  const raised=hands.map(a=>[5,9,13,17].filter(i=>{
   const d=(j,k)=>Math.hypot((a[j].x-a[k].x)*w,(a[j].y-a[k].y)*h)
   return d(i,i+3)>.58*(d(i,i+1)+d(i+1,i+2)+d(i+2,i+3))&&d(0,i+3)>d(0,i+1)
  }).length)
  detail='Extended fingers excluding thumb ≈ '+raised.join(' / ')+'. '+explanation(goal)[1]
 }
 if(tip||!review.start||now-review.last>400)review={start:now}
 review.last=now
 const pct=tip?0:Math.min(100,(now-review.start)/(motion?7:3.2))
 review.ready=pct>=100
 if(bar)bar.value=pct
 if(button){
  button.hidden=false;button.disabled=!review.ready
  const text=coachStep+1<sequence.length?'I compared '+label(goal)+' · next':'I compared my sign · finish'
  if(button.textContent!==text)button.textContent=text
 }
 msg.dataset.state=tip?'adjust':'info'
 msg.textContent=prefix+(tip||detail)+' · '+(motion?'Watch and copy · movement ungraded.':'Compare with tutor · self-check.')
 return false
}
