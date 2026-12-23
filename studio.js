let handDetail=false,filmFrame,letter='A',pos=0,playing=true,slow=false,side=false,flip=false,zoom=true,hit=0,prior='',since=0,feedbackAt=0,celebrate=0,sequence='',current=0,reveal=false,answerWord='',miss=false,round=0,total=0,mode='read',lastWord='MIRA',targets=[],renderKey=''
const roster=()=>'<div class=avatars>'+['Maya · Female','Avi · Male'].map((n,i)=>btn(n,'swap('+i+')',(db.avatar||0)===i?'active':'')).join('')+'</div>'
function swap(i){db.avatar=i;save();$('.avatars').outerHTML=roster();renderKey='';if(view===3)custom()
 if(view===5&&live?.kind===3)historyLines()}
function studioPanel(body,tag){
 handDetail=false;stop();cancelAnimationFrame(filmFrame);celebrate=0;renderKey=''
 main.innerHTML=`<section id=studio><div class=room><div class=bar><span class=badge>${db.lang} · ${tag}</span>${roster()}</div><div id=signTitle hidden></div><canvas id=film width=840 height=560 role=img aria-label="Animated fingerspelling tutor"></canvas><div class=palmGuide id=palmGuide></div><div id=cue hidden></div><input type=range id=seek min=0 max=1000 value=0 aria-label="Animation timeline"><div class=controls>${btn('Pause','pauseFilm()')}${btn('½ speed','toggleFilm(1)')}${btn('Side view','toggleFilm(2)')}${btn('Left hand','toggleFilm(3)')}${btn('Zoom','toggleFilm(4)')}${view===0||view===6||view===2||view===3?btn('Hold pose','holdPose()')+btn('Hand close-up','focusHands(this)','detailButton'):''}${view!==1?btn('🔊 Listen','voice(Array.isArray(sequence)?chat?.line:label(sequence),true)'):''}</div></div><div class=guide>${body}</div></section><div id=below></div>`
 placeCamera()
 const mobile=typeof matchMedia==='function'&&matchMedia('(max-width: 640px)').matches
 if(mobile||pinned){$('#film').width=mobile?600:720;$('#film').height=mobile?400:480}
 $('#seek').oninput=e=>{clearDetail();playing=false;pos=+e.target.value/1000;celebrate=0}
 let last=performance.now(),reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
 function tick(now){
  let c=$('#film');if(!c)return
  const repeat=(view===0||view===6||view===2||view===3)&&!$('#hold')&&!celebrate
  if(playing){pos=Math.min(1,pos+Math.min(100,now-last)/((sequence.length>1?sequence.length*(view===5?1250:view===7?1950:4000):view===5?2150:repeat?7300:4400)*(slow?2:1)));if(pos===1&&!($('#hold')&&moving(sequence[coachStep])))playing=false}
  if(playing&&$('#hold')&&moving(sequence[coachStep])&&pos*sequence.length>=coachStep+1)pos=coachStep/sequence.length
  last=now;$('#seek').value=Math.round(pos*1000)
  let bs=document.querySelectorAll('#studio .controls button')
  ;[playing?'Ⅱ Pause':pos>=1?'↻ Replay':'▶ Play','½ speed',side?'Front view' :'Side view',flip?'Right hand':'Left hand',zoom?'Full view':'Zoom in'].forEach((v,i)=>{if(bs[i].textContent!==v)bs[i].textContent=v;bs[i].classList.toggle('active',!![false,slow,side,flip,!zoom][i])})
  let phase=repeat&&pos<1?(2*pos)%1:pos
  let n=Math.min(sequence.length-.000001,phase*sequence.length);current=Math.floor(n)
  let q=n-current,L=sequence[current]||'A',t=repeat?Math.min(1,q*1.35):sequence.length>1?Math.min(1,.2+q*1.21):pos
  if(Array.isArray(sequence))t=Math.min(1,q*1.13)
  if(handDetail)t=1
  let settle=handDetail?0:repeat?Math.max(0,1-q/.17,(q-.81)/.19):0
  if(Array.isArray(sequence))settle=Math.max(0,(q-.88)/.12)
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
   document.querySelectorAll('#trWords button').forEach((b,i)=>b.classList.toggle('active',current>=trPlan[i].start&&current<trPlan[i].start+(Array.isArray(sequence)?1:trPlan[i].code.length)))
   $('#signTitle').hidden=false
   const shown=chat?.masked?'Sign '+(current+1)+' / '+sequence.length:Array.isArray(sequence)?signTitle(L):label(L)
   if($('#signTitle').textContent!==shown)$('#signTitle').textContent=shown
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
function quiz(){if(!unlock(chapter))chapter=resumeIndex();scoreSaved=false;round=total=0;targets=(mode==='word'?recallNames:items()).slice()
 for(let j=targets.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[targets[j],targets[k]]=[targets[k],targets[j]]}
 question()}
function question(){
 answerWord=targets[round];miss=false;playWord(answerWord)
 let tabs=['Read a sign','Read a name','Sign it'].map((n,i)=>btn(n,'mode=[\'read\',\'word\',\'give\']['+i+'];quiz()',mode===['read','word','give'][i]?'active':'')).join('')
 studioPanel('<select aria-label="Test chapter" onchange="chapter=+this.value;mode=\'read\';quiz()">'+chapters().map((c,i)=>'<option value='+i+(chapter===i?' selected':'')+(unlock(i)?'>':' disabled>🔒 ')+c[0]+'</option>').join('')+'</select><div class=buttons style="margin-top:12px">'+tabs+'</div><p class=note>Round '+(round+1)+' of 5</p><div id=task></div>','Practice test')
 if(mode==='give'){
  playing=false;$('#film').style.visibility='hidden';$('.controls').hidden=true;$('#seek').hidden=true
  $('#task').innerHTML='<h1>Sign '+label(answerWord)+'</h1><p>Try from memory first. Reveal the tutor to compare your handshape.</p>'+btn('Show the sign','revealSign()','primary wide')
 }else{
  $('#task').innerHTML='<h2>'+(mode==='word'?'Which name did you see?':chapter===0?'Which letter is this?':basics[answerWord]?'What does the sign mean?':'What did you see?')+'</h2>'+tiles(sequence,true)+'<form onsubmit="grade(event)"><input required autocomplete=off id=guess maxlength=60 placeholder="Type your answer" aria-label="Your answer"><button class=primary>Check</button></form><div id=feedback role=status></div>'+btn('Show answer','result()','minor')
 }
}
function revealSign(){$('#film').style.visibility='visible';$('.controls').hidden=false;$('#seek').hidden=false;playing=true;pos=0;$('#task').innerHTML='<h2>Compare your '+label(answerWord)+'</h2><p>'+explanation(answerWord).join(' ')+'</p>'+btn('Matched · self-check','total++;nextRound()','primary wide')+btn('Needs practice','recallMark(answerWord,false);nextRound()')}
function grade(e){e.preventDefault();let val=$('#guess').value.trim().toUpperCase()
 if(val.replace(/[^A-Z0-9]/g,'')===label(answerWord).replace(/[^A-Z0-9]/g,'')||answerWord==='@'&&['MOTHER','MUM'].includes(val)||answerWord==='#'&&val==='FATHER'||answerWord==='~'&&val==='THANKS'){if(!miss)total++;result(true)}
 else{if(!miss)recallMark(answerWord,false);miss=true;slow=true;playWord(answerWord);$('#feedback').innerHTML='<p class=warn>Try again. Watch the slow replay.</p>';$('#guess').select()}}
function result(right){if(!miss)recallMark(answerWord,!!right);if(round===4)saveScore();$('#task').innerHTML='<div class=good>'+(right?'Correct!':'Answer')+' · '+label(answerWord)+'</div>'+(basics[answerWord]?'':tiles(answerWord))+btn(round===4?'Finish':'Next →','nextRound()','primary wide')+btn('Replay','pos=0;playing=true');pos=0;playing=true}
function custom(){
 playWord('L');studioPanel('<small>Character studio</small><h1>'+(db.avatar?'Avi':'Maya')+'</h1><p>Choose your tutor above the animation. Choose an accent colour and expression.</p><div class=buttons>'+palette.map((v,i)=>'<button aria-label="Colour '+(i+1)+'" style="background:'+v+';width:43px;height:43px" onclick="db.tone='+i+';save();custom()">'+(db.tone===i?'✓':'')+'</button>').join('')+'</div><p></p>'+['Relaxed','Smile','Curious'].map((n,i)=>btn(n,'db.mood='+i+';save();custom()',(db.mood||0)===i?'active':'')).join(' ')+btn('Learn with this tutor','show(0)','primary wide'),'My tutor')
}
const shapes={
 ASL:{A:'A',B:'B',I:'I',L:'L',U:'U',V:'V',W:'W',Y:'Y',1:'1',2:'V',3:'3',4:'4',5:'5'},
 ISL:{L:'L',V:'V',1:'1',2:'V',3:'W',4:'4',5:'5',6:'I',8:'3'}
}
const shapeFor=x=>shapes[db.lang][x]
const checkList=()=> 'A–Z · 0–9 · '+(db.lang==='ASL'?'10 word motions':'two-hand poses')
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
 playing=moving(sequence[coachStep]);pos=(coachStep+(playing?0:.94))/sequence.length
}
function advanceCheck(msg,manual=false){
 const goal=sequence[coachStep]
 const reviewed=manual||review.manual
 if(++coachStep===sequence.length){finishRobot(!reviewed,!!reviewed);return true}
 review={release:goal===sequence[coachStep],manual:reviewed}
 movement.reset();pinStep();prior='';hit=0
 const bar=$('#hold')||$('#confidence')
 if(bar)bar.value=0
 const button=$('#compareStep')
 if(button)button.hidden=button.disabled=true
 msg.textContent='Next · '+label(sequence[coachStep])
 return false
}
function coach(hands,w,h,msg,face){
 if(review.release){
  if(hands.length){msg.textContent='Lower your hand before repeating the same sign.';return false}
  review.release=false
 }
 if(moving(sequence[coachStep]))return motionCoach(hands,msg,w,h,face)
 if(db.lang==='ISL'&&sequence[coachStep]==='I'&&!faceFinder)return guideReview(hands,w,h,msg,true)
 let goal=sequence[coachStep],now=performance.now(),result=lessonGuide(hands,w,h,goal,face)
 let prefix=goal+' · '+(sequence.length>1?(coachStep+1)+'/'+sequence.length+' · ':'')
 if(result!==prior||now-feedbackAt>350){since=now;prior=result;hit=0}
 feedbackAt=now;hit++
 let bar=$('#hold')
 if(bar)bar.value=result==='match'?Math.min(100,(now-since)/3.2):0
 if(result==='match'){
  msg.dataset.state='hold';msg.textContent=prefix+'Hold steady… '+Math.min(100,Math.floor((now-since)/3.2))+'%'
  if(now-since>=320&&hit>=3){
   return advanceCheck(msg)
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
 advanceCheck($('#status'),true)
}
function guideReview(hands,w,h,msg,motion=false){
 const goal=sequence[coachStep],now=performance.now(),button=$('#compareStep'),bar=$('#hold')||$('#confidence')
 const need=db.lang==='ISL'&&pairedISL.includes(goal)?2:1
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
 if(tip||!review.start||now-review.last>400)review={start:now,manual:review.manual}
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
 msg.textContent=prefix+(tip||detail)+' · '+(motion?'Watch and copy · position or movement ungraded.':'Compare with tutor · self-check.')
 return false
}

// Practice compares the requested pose only. Distances are in palm lengths.
const pairedISL='ABDEFGHJKMNPQRSTWXYZ'
function palmFeatures(hand,w,h){
 const p=hand.map(v=>[v.x*w,v.y*h])
 const gap=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
 const size=Math.max(gap(p[0],p[9]),gap(p[5],p[17]))
 const d=(a,b)=>gap(p[a],p[b])/size
 const x=(i,j)=> (p[i][0]-p[j][0])/size,y=(i,j)=>(p[i][1]-p[j][1])/size
 const tips=[8,12,16,20]
 const bits=tips.map(i=>d(i,i-3)>.72*(d(i,i-1)+d(i-1,i-2)+d(i-2,i-3))&&d(i,0)>d(i-2,0)+.12?'1':'0').join('')
 const hook=i=>y(i-2,i-3)<-.18&&y(i,i-1)>-.02&&d(i-2,0)>1
 return {p,size,d,x,y,bits,hook,open:bits==='1111',closed:bits==='0000',one:bits==='1000',pair:bits==='1100',
 up:y(8,5)<-.46,side:Math.abs(x(8,5))>.46,ring:d(4,8)<.33,thumb:d(4,5)>.53}
}
function pairedGuide(a,b,k){
 const near=(i,j,r=.38)=>Math.hypot(a.p[i][0]-b.p[j][0],a.p[i][1]-b.p[j][1])<r*(a.size+b.size)/2
 const across=(i,j)=>near(i,j,.5)||near(j,i,.5)
 const above=(i,j)=>a.p[i][1]<b.p[j][1]
 const inward=i=>(b.p[0][0]-a.p[0][0])*a.x(i,i===4?2:5)>0
 switch(k){
 case 'A':
  if(!a.closed||!b.closed)return 'Curl all four fingers on each hand into a loose fist.'
  if(a.d(4,5)<.4||b.d(4,5)<.4||!inward(4)||b.x(4,2)*a.x(4,2)>=0||a.y(4,2)>-.12||b.y(4,2)>-.12)return 'Point both thumbs up and toward each other.'
  return near(4,4,.31)||'Bring your thumb tips together.'
 case 'B':return a.ring&&b.ring&&near(8,8)&&a.d(4,12)<.6&&b.d(4,12)<.6
 case 'D':return a.one&&a.up&&!b.ring&&b.d(4,12)>.4&&near(8,12,.54)&&near(6,4,.55)
 case 'E':return a.one&&b.one&&a.up&&b.up&&inward(8)&&a.x(8,5)*b.x(8,5)<0&&near(8,8)
 case 'F':return a.pair&&b.pair&&a.d(8,12)<.44&&b.d(8,12)<.44&&across(7,11)
 case 'G':return a.closed&&b.closed&&above(9,9)&&near(0,9,.7)&&!near(9,9,.55)
 case 'H':return a.open&&b.open&&a.up&&b.side&&near(9,10,.8)
 case 'J':return a.pair&&a.side&&a.y(4,2)<-.3&&b.one&&near(7,8,.58)
 case 'K':return a.one&&a.up&&b.hook(8)&&near(7,6,.48)
 case 'M':case 'N':return a.open&&b.bits===(k==='M'?'1110':'1100')&&near(9,11,.72)
 case 'P':case 'Q':return a.one&&a.up&&b.ring&&near(8,8,.52)&&(k==='P'?Math.abs(a.p[8][0]-b.p[6][0])>.18*a.size:!above(6,6)&&!above(8,6))
 case 'R':return a.open&&b.hook(8)&&near(0,8,.72)
 case 'S':return a.closed&&b.closed&&near(19,19)&&near(20,20,.52)&&a.d(20,18)>.12&&b.d(20,18)>.12
 case 'T':return a.one&&b.one&&a.up&&b.side&&near(8,7)
 case 'W':return a.open&&b.open&&near(11,11,.7)&&across(8,15)
 case 'X':return a.one&&b.one&&near(7,7)&&a.x(8,5)*b.x(8,5)<0&&(a.p[5][0]-b.p[5][0])*(a.p[8][0]-b.p[8][0])<0
 case 'Y':return a.one&&a.thumb&&b.one&&near(7,8,.65)&&near(4,7,.8)
 case 'Z':return a.open&&a.up&&b.open&&b.side&&near(9,12,.55)
 default:return false
 }
}
function soloGuide(a,k,isl,face,w,h){
 const {d,x,y,bits,one,pair,closed,side,up,ring,thumb}=a
 if(k==='O'||k==='0')return ring&&d(4,12)<.4&&d(4,16)<.55&&d(6,2)>.45
 if(k==='C')return d(4,8)>.4&&d(4,8)<1.36&&d(8,12)<.48&&y(4,8)>.28&&d(8,0)>1.05
 if(isl){
  if(k==='I')return one&&!!face&&Math.abs(a.p[8][0]/w-face.x)/face.size<.65&&Math.abs(a.p[8][1]/h-(face.y-.22*face.size*w/h))*h<face.size*w*.19
  if(k==='U')return one&&up&&thumb&&y(4,2)<-.38&&d(8,4)>.24&&d(8,4)<1.13
  if(k==='7')return a.hook(8)&&bits.slice(1)==='000'
  if(k==='9')return closed&&thumb&&y(4,2)>.45
  return false
 }
 if(/[6789F]/.test(k)){
  const i=k==='F'?8:20-(Number(k)-6)*4
  return d(4,i)<.32&&[8,12,16,20].every((j,n)=>j===i||bits[n]==='1'&&d(4,j)>.41)
 }
 const width=x(17,5),slot=x(4,5)/width
 switch(k){
 case 'D':return one&&up&&d(4,12)<.34
 case 'E':return closed&&y(8,4)<0&&d(8,4)<.46&&d(12,4)<.46
 case 'G':return one&&side&&Math.abs(y(8,5))<.5&&x(4,2)*x(8,5)>.1&&d(4,8)>.18
 case 'H':return pair&&side&&Math.abs(y(8,5))<.5&&d(8,12)<.42
 case 'K':case 'P':return bits.slice(2)==='00'&&d(4,10)<.49&&d(8,12)>.36&&(k==='K'?up&&y(12,9)<-.1:y(12,9)>.38)
 case 'Q':return one&&y(8,5)>.5&&y(4,2)>.28&&d(8,4)>.16
 case 'R':return pair&&up&&x(8,12)*x(5,9)<0&&d(8,12)<.48
 case 'S':return closed&&slot>.12&&slot<.87&&y(4,9)>.03&&d(4,9)<.51
 case 'M':case 'N':case 'T':return closed&&Math.abs(width)>.45&&y(4,9)<=.03&&Math.abs(slot-({M:.83,N:.5,T:.17})[k])<.16
 case 'X':return a.hook(8)&&bits.slice(1)==='000'
 default:return false
 }
}
function lessonGuide(hands,w,h,k,face){
 if(shapeFor(k))return shapeGuide(hands,w,h,shapeFor(k))
 const isl=db.lang==='ISL',two=isl&&pairedISL.includes(k)
 if(hands.length!==(two?2:1))return two?(hands.length?'One hand visible. Move back or turn your phone sideways.':'Show both hands together.'):'Show one hand.'
 if(hands.some(a=>a.length!==21||a.some(p=>!Number.isFinite(p.x+p.y)||Math.min(p.x,p.y,1-p.x,1-p.y)<.012)))return 'Fit your wrists and fingertips inside the frame.'
 const palms=hands.map(p=>palmFeatures(p,w,h)),[a,b]=palms
 if(palms.some(p=>p.size<h*.075))return 'Move a little closer.'
 if(isl&&k==='I'&&!face)return 'Show your cheek and pointing finger together.'
 const first=two?pairedGuide(a,b,k):soloGuide(a,k,isl,face,w,h)
 if(first===true||two&&pairedGuide(b,a,k)===true)return 'match'
 return typeof first==='string'?first:explanation(k).at(-1)
}
