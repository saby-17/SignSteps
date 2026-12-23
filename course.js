const basics={
 '+':['HELLO','Flatten your dominant hand.','Start by the side of your forehead.','Move your hand forward and away in a gentle salute.'],
 '-':['SORRY','Make an A hand with your thumb beside the fist.','Bring the fist to your chest.','Circle twice with an apologetic expression.'],
 '%':['PLEASE','Open your hand with the fingers together.','Place your palm against your chest.','Rub in a small circle.'],
 '=':['WATER','Make a W with three raised fingers.','Bring the index finger to your lips.','Tap twice.'],
 '^':['EAT','Gather your fingertips and thumb into a flattened O.','Keep your lips closed.','Bring your fingertips to your mouth.'],
 '!':['YES','Close a fist.','Raise it like a head.','Nod your fist at the wrist.'],
 '?':['NO','Extend the index and middle fingers together.','Bring the thumb underneath.','Tap the fingertips and thumb together twice.'],
 '~':['THANK YOU','Start with a flat hand.','Bring your fingertips near your lips.','Move forward and a little down.'],
 '@':['MOM','Open your hand and spread the fingers.','Bring the thumb to your chin.','Gently tap the chin.'],
 '#':['DAD','Open your hand and spread the fingers.','Bring the thumb to your forehead.','Gently tap the forehead.']
}
const label=x=>basics[x]?.[0]||phrases[x]||x
const phrases={}
const wordSets=[
 ['Everyday greetings','HELLO HI WELCOME GOOD MORNING EVENING NIGHT THANKS PLEASE SORRY YES NO GOODBYE AGAIN'],
 ['People and family','ME YOU MY YOUR NAME FRIEND FAMILY MOM DAD MOTHER FATHER SISTER BROTHER CHILD TEACHER STUDENT'],
 ['Food and drink','WATER EAT DRINK HUNGRY LUNCH DINNER FOOD TEA COFFEE MILK BREAD APPLE RICE SUGAR MORE'],
 ['Asking questions','WHO WHERE WHEN WHY WHAT HOW WHICH CAN DO ARE IS AM HAVE WANT NEED KNOW'],
 ['Daily activities','HOME WORK WALK GO COME STUDY READ WRITE SLEEP PLAY MEET TALK SIGN LEARN UNDERSTAND WAIT'],
 ['Feelings and help','HAPPY SAD TIRED SICK FINE OKAY HELP SLOW REPEAT STOP THANK WELCOME LOVE LIKE SCARED'],
 ['Time and places','TODAY TOMORROW YESTERDAY NOW LATER TIME DAY SCHOOL COLLEGE MARKET HOSPITAL TRAIN STATION LIBRARY LEFT RIGHT']
]
const phraseSets=[
 ['Meeting someone',['HELLO FRIEND','GOOD MORNING','HOW ARE YOU','I AM FINE','WHAT IS YOUR NAME','MY NAME IS MAYA','NICE TO MEET YOU','SEE YOU LATER']],
 ['Everyday requests',['PLEASE HELP ME','I NEED WATER','I AM HUNGRY','CAN I SIT HERE','PLEASE SIGN SLOWLY','PLEASE REPEAT','I DO NOT UNDERSTAND','THANK YOU']],
 ['Making plans',['ARE YOU FREE','LET US MEET','WHERE ARE YOU','I AM AT HOME','LET US EAT','SEE YOU TOMORROW','WHAT TIME','I WILL COME']]
]
function phraseCode(text,lang){
 const words=text.replace(/THANK YOU/g,lang==='ASL'?'THANKYOU':'THANK YOU').split(' ')
 const code=words.map(word=>lang==='ASL'?Object.keys(basics).find(x=>basics[x][0].replace(/ /g,'')===word)||word:word).join('')
 if(!basics[code])phrases[code]=text
 return code
}
function extraChapters(lang){
 const list=wordSets.map(([name,words])=>[name,'Conversation vocabulary',words.split(' ').map(w=>phraseCode(w,lang))])
 if(lang==='ASL')list.push(['Short signed replies','Combine familiar signs',['HELLO MOM','HELLO DAD','WATER PLEASE','YES PLEASE','YES THANK YOU','NO THANK YOU','EAT PLEASE'].map(w=>phraseCode(w,lang))])
 return list.concat(phraseSets.map(([name,lines])=>[name,'Sentence practice',lines.map(w=>phraseCode(w,lang))]))
}
function chaptersFor(lang){return catalog[lang]??=buildChapters(lang)}
function kindOf(x){
 if(x.length===1)return 'Single sign'
 const signed=[...x].filter(c=>basics[c]).length
 return signed===x.length?'Sign sequence':signed?'Signs + fingerspelling':phrases[x]?.includes(' ')?'Fingerspelled sentence':'Fingerspelled'
}
function officialIndex(text=''){
 if(db.lang!=='ISL')return ''
 const letters=text?[...new Set(text.split(' ').map(w=>w[0]).filter(c=>/[A-Z]/.test(c)))]:alphabet
 const links=letters.map(letter=>'<a href="https://divyangjan.depwd.gov.in/islrtc/listpage.php?type='+letter+'" rel=noopener target=_blank>'+letter+' ↗</a>').join(' ')
 if(!links)return ''
 return '<details><summary>Official ISL signs · '+(text?'look up by first letter':'A–Z')+'</summary><p>Open the ISLRTC dictionary to compare whole signs. The tutor here spells unverified words.</p><div class=buttons>'+links+'</div></details>'
}
function islLink(){
 return db.lang==='ISL'?'<p class=note><a href="https://divyangjan.depwd.gov.in/islrtc/" target="_blank" rel="noopener">Look up whole signs in the official ISL dictionary ↗</a></p>':''
}
// Source check is distinct from independent signer validation of the renderer.
const reviewedCodes={ISL:'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',ASL:'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+-^%=!?~@#'}
function signInfo(x,lang=db.lang){
 const needsSignerReview=[...x].some(c=>!reviewedCodes[lang].includes(c))
 return {motion:!!basics[x]||lang==='ASL'&&/[JZ]/.test(x),needsSignerReview,source:needsSignerReview?null:lang==='ISL'?'ISLRTC charts':basics[x]?'ASL University':'HandSpeak / ASL University'}
}
function buildChapters(lang){return [
 ['Alphabet','Learn all 26 letters',alphabet],
 ['Numbers','Single digits · 0 to 9',[...'0123456789']],
 ['Look closely','Compare similar handshapes',lang==='ISL'?[...'MNUVPEFX']:[...'MNTASUVR']],
 ['First names','Fingerspell short names',['MIRA','DEV','ANU','JAI','RIYA','ZARA','SAM','NOOR']],
 ['Number sequences','Read digits one by one',['12','34','50','67','89','102','405','962']],
 ['On campus','Fingerspell classroom words',['PEN','LAB','BOOK','DESK','CLASS','EXAM','NOTES','QUIZ']],
 ['Out and about','Fingerspell everyday words',['BUS','TAXI','PARK','TRAIN','ROAD','CAFE','HOME','SHOP']],
 ...(lang==='ASL'?[['First signs','Whole signs · no spelling',[...'!?~@#']],
 ['Everyday signs','Whole signs · greetings, manners and needs',[...'+-%=^']]]:[]),
 ['Camera warm-up','Make a brief, steady shape',Object.keys(shapes[lang])],
 ['Finger transitions','Change shapes with live hints',lang==='ASL'?['AV','BY','LI','VU','WA','ILY','LAV','VIA']:['LV','VL','12','34','65','28','361','548']],
 ['Meet someone','Read and spell a hometown',['DELHI','PUNE','GOA','AGRA','KOTA','HISAR','PATNA','KOCHI']],
 ['At the café','Fingerspell a menu item',['TEA','RICE','SOUP','DAL','MILK','CAKE','ROTI','JUICE']],
 ['Find your seat','Read letters and digits in order',['B2','A5','D7','E9','H14','L15','V22','C38']],
 ['At the clinic','Fingerspell short requests',['HELP','PAIN','REST','ICE','NURSE','WATER','DOCTOR','MEDICINE']],
 ['Contact details','Practise fictional digit strings',['358','614','2581','9102','4862','07325','974106','530882']],
 ['Around India','Longer place names · fingerspelling',['CHENNAI','KOLKATA','PANIPAT','JAIPUR','HARYANA','BENGALURU','CHANDIGARH','KURUKSHETRA']]
,...extraChapters(lang)
].map(([n,d,items])=>[n,d,items.filter(x=>!signInfo(x,lang).needsSignerReview)])}
const catalog={}
const chapters=()=>catalog[db.lang]??=buildChapters(db.lang)
let chapter=0
const record=()=>db.paths[db.lang],items=()=>chapters()[chapter][2],markKey=(n,s)=>n+'-'+s
function initPath(){
 db.rewards??={}
 db.hearts??=5;db.streak??=0
 if(db.lastDay!==localDay())db.hearts=5
 if(db.lastDay==null||db.lastDay<localDay()-1)db.streak=0
 db.paths??={};for(const l of ['ASL','ISL'])db.paths[l]??={done:{},scores:{},last:0}
 for(let x of alphabet)if(db.robotSteps?.[x])db.paths.ASL.done['0-'+x]=db.robotSteps[x]
 chapter=resumeIndex()
}
const passScore=3,starScore=4
function stats(i){
 let path=record(),arr=chapters()[i][2],n=arr.filter(x=>path.done[markKey(i,x)]).length,score=path.scores[i]||0,clear=score>=passScore,star=score>=starScore
 return {n,score,clear,star,size:arr.length,xp:n*10+score*5+(star?25:0)}
}
function xp(){return chapters().reduce((sum,c,i)=>sum+stats(i).xp,0)}
function diamonds(){
 return Object.keys(db.rewards||{}).reduce((n,k)=>n+(k.startsWith('day:')?3:1),0)+10*['ASL','ISL'].reduce((n,l)=>n+Object.keys(db.paths[l].chests||{}).length,0)
}
function rewardCard(){
 const claimed=db.rewards['day:'+localDay()]
 return '<div class="card wallet"><small>Daily reward</small><h2>'+ (claimed?'✓ 3 💎 collected today':'Earn 3 💎 today')+'</h2><p>Finish one practice each day to keep your streak. Each new live lesson adds 1 💎. Your balance is shared across both languages.</p><b>🔥 '+db.streak+' days · 💎 '+diamonds()+' saved</b></div>'
}
function award(module){
 let gain=0
 const daily='day:'+localDay(),key=db.lang+':'+module
 db.rewards??={}
 if(!db.rewards[daily]){db.rewards[daily]=true;gain+=3}
 if(module&&!db.rewards[key]){db.rewards[key]=true;gain++}
 const day=localDay()
 if(db.lastDay!==day){db.streak=db.lastDay===day-1?db.streak+1:1;db.lastDay=day;db.hearts=5}
 if(gain&&typeof document.createElement==='function'){
  const notice=$('#prize')||document.createElement('div')
  notice.id='prize';notice.setAttribute('role','status')
  notice.textContent=(gain>=3?'Daily +3 💎  ':'')+(gain%3?'Live +1 💎  ':'')+'· 🔥 '+db.streak+' day streak'
  celebrateReward();document.body.append(notice);clearTimeout(notice.timer);notice.timer=setTimeout(()=>notice.remove(),3400)
 }
 return gain
}
function localDay(){let d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000}
function unlock(i){
 return Number.isInteger(i)&&i>=0&&i<=resumeIndex()
}
function claim(i){
 if(!unlock(i)||!stats(i).clear)return
 let p=record();p.chests??={};p.chests[i]=true;save();mapPage()
}
let trailObserver
function mapPage(){
 if(db.lastDay==null||db.lastDay<localDay()-1)db.streak=0
 let ch=chapters(),p=record(),a=ch.map((_,i)=>stats(i)),count=a.filter((s,i)=>unlock(i)&&s.clear).length
 let current=resumeIndex(),today=dailyMission(),stars=p.liveStars||0
 const chunks=db.lang==='ASL'?[5,4,4,4,4,4,3]:[5,5,5,4,3,3],titles=db.lang==='ASL'?['Letters, names & numbers','Everyday words','Conversation practice','Out in the world']:['Letters, names & numbers','Everyday practice','Out in the world']
 titles.push('Conversation words','Words in context','Everyday sentences')
 let off=0
 const path=chunks.map((len,u)=>{
 let start=off;off+=len
 return `<section class=unit><div class=banner><div><small>Section 1, Unit ${u+1} · ${db.lang}</small><h2>${titles[u]}</h2></div><span>${a.slice(start,off).filter((x,j)=>unlock(start+j)&&x.clear).length} / ${len}</span></div>
 <div class=trail>${landscape(u)}${!u?'<canvas id=portrait width=480 height=320 aria-label="Your tutor"></canvas>':''}
 ${ch.slice(start,off).map(([name],j)=>{
 let i=start+j,locked=!unlock(i),done=!locked&&a[i].clear,chest=j===2,bonus=chest||j===1
 return `<div class="step s${j}"><button class="node ${done?'done':locked?'locked':'open'}" ${locked?'disabled':'onclick="enter('+i+')"'} aria-label="${name}, ${a[i].n} of ${a[i].size} practised">${i===current?'<b class=start>'+(a[i].n?'Resume':'Start')+'</b>':''}${locked?lockIcon():a[i].star?'★':done?'✓':i+1}</button><div>${name}</div></div>
 ${bonus?'<div class="step extra s'+(j+1)+'"><button class="node '+(!done?'locked':'open')+'" '+(!done?'disabled':'onclick="'+(chest?'claim('+i+')':'chapter='+i+';mode=\'read\';show(1)')+'"')+' aria-label="'+(chest?'Reward chest':'Practice')+'">'+(chest?p.chests?.[i]?'✓':'🎁':'↻')+'</button><div>'+(chest?p.chests?.[i]?'Collected':'Chest · 10 gems':'Practice')+'</div></div>':''}`
 }).join('')}</div></section>`
 }).join('')
 main.innerHTML=`<div class="courseBar"><div class=chips><span title="Experience">⚡ ${xp()} XP · L${1+Math.floor(xp()/100)}</span><span title="Day streak">🔥 ${db.streak}d</span><span title="Gems">💎 ${diamonds()}</span><span title="Hearts">♥ ${db.hearts}</span></div><button class="installLink installHome" onclick="installHelp()" aria-label="Install SignSteps">↓ Install<span> SignSteps</span></button></div>
 <div class=dashboard><div>${resumeCard()}${path}</div><aside><button class="wide startPreview" onclick="toggleDock()">Start camera · Live mirror</button>
 <div class="card chatLaunch"><small>Conversation practice</small><h2>Talk with ${callName()}</h2><p>Watch a question, then sign your reply.</p>${btn('Signed conversations →','scenePicker()','primary wide')}<div class=buttons>${btn('Conversation chapters','openPacks()')}${btn('Sign with AI','startChat()')}</div>${db.lang==='ISL'?btn('▶ Sign reels · 54 prompts','reelPage()','wide reelLaunch'):''}</div>
 <div class=card><div class=bar><h2>Live play</h2><small>★ ${stars}</small></div><div class=scenes>${scenes.map((s,i)=>btn('<span>'+['☕','🎟️','🧠'][i]+'</span>'+s,'show(5);beginLive('+i+')')).join('')}</div>${btn('Live play →','show(5)','primary wide')}${btn('Sign together','openCall()','wide')}</div>
 ${rewardCard()}<div class=card><h2>Daily quests</h2><strong>🎯 ${scenes[today.kind]}</strong><p>${today.done?'✓ Complete · 5 bonus stars':today.kind===2?'Finish round 3 for 5 bonus stars.':'Finish this scene for 5 bonus stars.'}</p><progress max=1 value=${+today.done}></progress><p>${stars} live stars earned</p></div>
 <div class=card><h2>${count<3?'🔒':'🏆'} Leaderboards</h2><p>${count<3?'Clear '+(3-count)+' more chapter'+(count===2?'':'s')+' to unlock.':'Unlocked · Rankings coming soon.'}</p><progress max=3 value=${Math.min(3,count)}></progress></div>
 <div class=card><h2>How to progress</h2><p>Score 3/5 to unlock the next chapter. Earn a star at 4/5. Next skips to the next sign. Camera matches and confirmed self-practice earn practice ticks. Hearts refill daily and never block practice.</p>${btn('Camera practice','cameraPage()','wide')}</div></aside></div>`
 placeCamera()
 connectTrail()
 model($('#portrait'),db.lang==='ISL'?'A':'5',1,500,!db.avatar,palette[db.tone],0,false,false)
}
function enter(i,x,cam=false){
 if(!unlock(i)||!chapters()[i]||x&&!chapters()[i][2].includes(x))return
 stop();view=0;nav();chapter=i;record().last=i;save();scrollTo(0,0)
 record().cursor=x||items().find(s=>!record().done[markKey(i,s)])||items()[0]
 save();mountStudio(record().cursor)
 if(cam&&!pinned)cameraMenu()
}
function warmUp(){const {i,x}=continuation();enter(i,x,true)}
function cameraPage(){
 if(view===7){translator();return}
 if(view===5&&live){if(!live.started)$('#cam').scrollIntoView();else show(5);return}
 if(!$('#trybox'))warmUp()
 else cameraMenu()
}
function cameraMenu(){
 stop()
 $('#trybox').innerHTML='<div class=camarea id=cam><b>'+label(sequence)+' · '+(canMove()?'Live motion check':graded()?'Live handshape check':'Live guidance')+'</b><p>'+(motionLesson()?motionHint():graded()?'Orange = adjust. Green = hold briefly. Compare palm direction with the tutor.':'Check framing live and compare each pose with your tutor.')+'</p><p class=muted>Allow camera access. Signs near the head or chest may use face position. Both tracking views process frames on this device. Live mirror checks your signs without dots. Hand points hides your image.</p>'+btn('Live mirror','startCoach(false)','primary')+btn('Hand points only','startCoach(true)')+btn('Mirror only · no tracking','startCoach(false,false)')+(graded()?'':btn('Try live feedback','warmUp()','primary'))+btn('Cancel','practiceOptions()')+'<p class=muted>Live hints · '+checkList()+'</p></div>'
 $('#trybox').scrollIntoView({block:'nearest'})
}
function explanation(x){
 if(basics[x])return basics[x].slice(1)
 if(x.length>1)return [kindOf(x)+' · '+label(x),'Follow the highlighted sequence.','Repeat slowly, then try from memory.']
 if(/\d/.test(x))return [db.lang==='ASL'&&+x>=1&&+x<=5&&chapter!==4?'Face your palm toward yourself.':'Raise your dominant hand.',digitTips[db.lang][+x]+'.','Check the thumb and hold the shape.']
 return (db.lang==='ISL'?indiaTips:cues)[alphabet.indexOf(x)]
}
const situations={'Meet someone':'Where are you from? Spell your hometown.','At the café':'What would you like? Spell your order.','Find your seat':'Which seat is yours? Give the row and seat number.','At the clinic':'What do you need? Spell the key word.','Contact details':'Can you repeat the code? Read back the digits.','Around India':'Where are you going? Spell the destination.'}
function lessonNext(i){
 const next=items()[i+1]
 return next?btn('Next · '+label(next)+' →','enter(chapter,items()['+(i+1)+'])','primary wide lessonNext'):btn('Next · Chapter test →',"mode='read';show(1)",'primary wide lessonNext')
}
function mountStudio(x){
 playWord(x);let i=items().indexOf(x)
 studioPanel(`<small>Chapter ${chapter+1} · ${i+1} / ${items().length}</small> ${situations[chapters()[chapter][0]]?'<p class="scenario">'+situations[chapters()[chapter][0]]+'</p>':''}<h1>${x.length>1?'Follow ': 'Sign ' }<button onclick="openEntry(sequence)">${label(x)}</button></h1>${x.length>1?tiles(x):''}${explanation(x).map((s,k)=>'<div class=point><b>'+(k+1)+'</b>'+s+'</div>').join('')}${lessonNext(i)}<div id=trybox></div>`,chapters()[chapter][0])
 progress();practiceOptions();autoCoach();voice(label(x))
 if(x.length>1&&typeof document.createElement==='function')$('.guide h1').insertAdjacentHTML('afterend','<p class=note>'+kindOf(x)+(phrases[x]?.includes(' ')?' · English order':'')+'</p>'+officialIndex(label(x)))
}
function progress(){
 let a=stats(chapter)
 $('#below').innerHTML='<div class=bar><h2>'+chapters()[chapter][0]+' · '+a.n+'/'+a.size+'</h2><div class=buttons>'+starButton(sequence)+btn('← Chapters','show(0)')+btn('Chapter test','mode="read";show(1)'.replaceAll('"',"'"),'primary')+'</div></div><div class="keys '+(chapter===0?'':'words')+'">'+items().map((x,i)=>btn(label(x)+(record().done[markKey(chapter,x)]?'<sup>✓</sup>':''),'enter(chapter,items()['+i+'])',sequence===x?'active':'')).join('')+'</div><p class=note>Beta demonstrations await fluent instructor review. '+(db.lang==='ISL'?'Compare with the <a target=_blank href="https://cdnbbsr.s3waas.gov.in/s3f7e2b2b75b04175610e5a00c1e221ebb/uploads/2025/06/'+(chapter===1||chapter===4?'20250602595994688':'202506021220778202')+'.pdf">ISLRTC chart ↗</a>.':'')+'</p>'
}
function graded(){return !!sequence&&[...sequence].every(k=>moving(k)?movement.has(label(k)):reviewedCodes[db.lang].includes(k))}
function practiceOptions(){stop();celebrate=0
 $('#trybox').innerHTML=btn(view===6?'Practise with camera':'Camera practice','cameraMenu()','primary wide cameraBtn')+btn('Self-check without camera','selfReview()','minor')+'<p class=muted>'+(motionLesson()?motionHint():graded()?'Live feedback for each step · experimental.':'Live framing and finger cues · compare each shape.')+'</p>'
}
function startCoach(mask,track=true){
 resetReview()
 hit=0;prior='';since=0;coachStep=0;playing=true;pos=0
 let checking=track&&!motionLesson()
 if(checking)pinStep()
 $('#trybox').innerHTML='<div class=camarea id=cam></div>'+(checking?'<p class=muted>Hold each shape for about a third of a second. Follow each prompt. Check palm direction against the tutor.</p>':btn('Replay slowly','slow=true;pos=0;playing=true'))+(track?reviewControls():'')+btn('Self-check','selfReview()')
 camera(mask,track);if(!pinned)$('#cam').scrollIntoView({block:'nearest'})
}
function finishRobot(auto,reviewed=false){
 clearDetail()
 if(view===6){
  stop();let e=directoryData().find(r=>r.x===sequence);award(auto||reviewed?markKey(e.i,e.x):null);record().done[markKey(e.i,e.x)]=auto?'guided':record().done[markKey(e.i,e.x)]||'self';save()
  $('#trybox').innerHTML='<p class=good>✓ Practised</p>'+btn('Back to Directory','show(6)','primary');return
 }
 stop();let path=record(),key=markKey(chapter,sequence),before=xp()
 award(auto||reviewed?key:null);path.done[key]=auto?'guided':path.done[key]||'self';save();celebrate=performance.now();playing=false;pos=1;progress()
 let remaining=items().find(x=>!path.done[markKey(chapter,x)])
 $('#trybox').innerHTML='<div class="finished good" role=status>'+(auto?'✓ '+(motionLesson()?'Movement':'Handshape')+' matched · experimental':reviewed?'Live practice · self-checked':'Self-practice complete')+' · +'+(xp()-before)+' XP</div>'+(remaining&&sequence===items().at(-1)?btn('Review · '+label(remaining),'enter(chapter,items()['+items().indexOf(remaining)+'])','wide'):'')+btn('Practise again','practiceOptions()')
}
function nextRound(){
 if(++round<5)return question()
 cancelAnimationFrame(filmFrame)
 saveScore();let i=mode==='word'?3:chapter,before=quizBefore
 const best=stats(i),next=chapters()[i+1]
 const headline=mode==='word'&&!unlock(i)?'Name practice · chapter still locked':mode==='give'?'Take a Read a sign test to advance.':best.star?'★ Chapter cleared!':best.clear?'✓ Chapter passed · 4/5 earns a star.':'Score 3/5 to pass and 4/5 for a star.'
 const forward=mode==='read'&&best.clear&&next?btn('Next chapter · '+next[0]+' →','enter('+(i+1)+')','primary wide'):''
 scrollTo(0,0)
 main.innerHTML='<div class="panel center"><small>'+db.lang+' · '+chapters()[i][0]+'</small><h1>'+total+' / 5</h1><p>'+(mode==='give'?'Self-reported matches · ungraded':'First-attempt matches · +'+(xp()-before)+' XP')+'</p><h2>'+headline+'</h2>'+forward+btn('Review studio','reviewHub()','wide')+btn('Play again','quiz()','primary')+' '+btn('Chapters','show(0)')+' '+(unlock(i)?btn('Review','enter('+i+')'):btn('Review names','show(2)'))+'</div>'
 placeCamera()
}

function resumeIndex(){
 // Only a consecutive run of passing scores opens the path.
 const scores=record().scores
 let i=0
 while(i<chapters().length-1&&scores[i]>=passScore)i++
 return i
}
function continuation(){
 const i=resumeIndex(),p=record(),list=chapters()[i][2]
 const x=p.last===i&&list.includes(p.cursor)&&!p.done[markKey(i,p.cursor)]?p.cursor:list.find(c=>!p.done[markKey(i,c)])
 return {i,x}
}
function resumeCourse(){
 const {i,x}=continuation()
 if(x)return enter(i,x)
 chapter=i;mode='read';show(1)
}
// The mountain scene is decorative. All progress and navigation are HTML.
function summitArt(trophy=false){
 const trees=[[24,235,.54],[80,242,.8],[116,242,.44],[230,188,.44],[242,194,.31],[419,176,.4],[444,195,.6],[477,194,.82],[491,203,.48],[395,282,.8],[423,282,.5],[464,290,1.3],[506,274,.91],[171,286,.7]]
 return `<svg class="summitArt" viewBox="0 0 510 280" aria-hidden="true" focusable="false">
 <circle cx="354" cy="118" r="111" fill="var(--haze)" opacity=".12"/><circle cx="354" cy="118" r="90" fill="var(--haze)" opacity=".17"/><circle cx="354" cy="118" r="74" fill="var(--sun)"/>
 <g fill="var(--shine)">${[[180,58],[268,23],[444,51],[132,126],[249,89],[478,109]].map(([x,y],i)=>'<path class="skySpark" style="animation-delay:-'+i*.7+'s" transform="translate('+x+' '+y+')" d="M0-8Q1-1 7 0Q1 1 0 8Q-1 1-7 0Q-1-1 0-8"/>').join('')}</g>
 <g fill="var(--mist)" opacity=".8" class="mist"><path d="M97 93q1-12 19-12a21 21 0 0 1 41-1q20-6 25 8q21-1 21 5Z"/><path d="M395 86q3-12 19-11q9-28 33-10q16-9 24 10q20-3 21 11Z"/></g>
 <path fill="var(--far)" d="M0 211 159 144 210 93 264 146 290 127 343 175 438 100 510 148V280H0Z"/>
 <path fill="var(--mist)" d="m180 124 30-31 31 30-20-9-8 7-8-9Zm235-6 23-18 28 19-23-7-7 5-6-6Z"/>
 <path fill="var(--mid)" d="M0 244 123 167 184 182 237 140 295 168 359 130 408 167 510 128V280H0Z"/>
 <path fill="var(--pine)" d="M0 248Q198 205 259 174L345 115Q380 114 426 172L510 188V280H0Z"/>
 <path fill="var(--meadow)" d="M31 280Q81 224 212 205Q256 201 285 172Q302 148 314 134T363 116Q413 152 396 181Q367 202 330 225L392 280Z"/>
 <path fill="var(--trailGold)" d="M119 280Q162 238 293 221C403 203 222 183 318 152Q369 132 352 116Q390 136 326 160C249 187 460 196 309 236Q245 251 228 280Z"/>
 <path fill="var(--forest)" d="M0 264Q66 218 179 249L241 280H0ZM250 280Q360 211 510 210V280Z"/>
 ${trees.map(([x,y,s])=>'<path fill="var(--forest)" transform="translate('+x+' '+y+') scale('+s+')" d="M0-98 -19-55 -11-55 -26-31 -16-31 -33-5 -4-5 -4 3 4 3 4-5 33-5 16-31 26-31 11-55 19-55Z"/>').join('')}
 ${trophy?'<g class="cup"><path fill="none" stroke="var(--bronze)" stroke-width="8" d="M331 53H301Q302 88 345 88M376 53H407Q405 88 364 88"/><path fill="var(--bronze)" d="M346 83h16v25h20v10h-56v-10h20Z"/><path fill="var(--medal)" d="M321 42H387Q386 97 354 97T321 42"/><path fill="var(--bronze)" d="m354 50 6 12 14 2-10 10 2 13-12-7-12 7 2-13-10-10 14-2Z"/></g>':'<path stroke="var(--forest)" stroke-width="5" stroke-linecap="round" d="M350 119V36"/><path fill="var(--coral)" d="M353 39Q370 30 385 40T421 41L411 60 421 77Q402 86 385 76T353 75Z"/><path fill="var(--shine)" d="m374 45 4 8 9 2-7 6 1 9-8-4-8 3 2-9-6-7 9-1Z"/>'}
 </svg>`
}
function dailyLaunch(){
 const ready=recallData().days[localDay()]?.daily
 return '<button class="fiveLaunch" onclick="reviewHub();startDrill(\'daily\')"><span class="fiveBadge" aria-hidden="true">'+(ready?'✓':'5')+'</span><span><strong>Daily Five</strong><span>'+(ready?'Completed today · play again':'Read 5 signs from your tutor')+'</span></span><b aria-hidden="true">→</b></button>'
}
function resumeCard(){
 const {i,x}=continuation(),a=stats(i),has=Object.keys(record().scores).length||record().cursor||xp()
 const cta=(has?'Continue':'Begin')+' · '+(x!=null?(i===1?'Number ':'')+label(x):'Chapter test')+' →'
 const due=reviewSets().due.length,cleared=chapters().filter((_,n)=>unlock(n)&&stats(n).clear).length
 return `<section class="summit"><div class="summitCopy"><small>${db.lang} · Chapter ${i+1} of ${chapters().length}</small><h1>${chapters()[i][0]}</h1><div class="lessonTrack"><progress aria-label="Signs practised" value="${a.n}" max="${a.size}"></progress><p>${a.n} / ${a.size} signs practised${record().scores[i]!=null?' · Best test '+a.score+'/5':''}</p></div>${btn(esc(cta),'resumeCourse()','primary')}</div>${summitArt()}</section>
 <div class="launchGrid">${dailyLaunch()}<button class="fiveLaunch" onclick="reviewHub()"><span class="fiveBadge" aria-hidden="true">↻</span><span><strong>Review studio</strong><span>${due?due+' due for review':'Saved signs & stats'}</span></span><b aria-hidden="true">→</b></button></div>
 <div class="compactChat">${btn("Signed conversations","scenePicker()")}${db.lang==="ISL"?btn("▶ Sign reels","reelPage()"):btn("Sign with AI","startChat()")}</div>
 <div class="pathTitle"><h2>Learning path</h2><small><span class=practiceRing aria-hidden="true" style="--portion:${cleared/chapters().length*100}%"></span>${cleared} / ${chapters().length} cleared</small></div>`
}
function openPacks(){
 stop();cancelAnimationFrame(filmFrame);scrollTo(0,0)
 const first=chapters().findIndex(c=>c[0]==='Everyday greetings')
 main.innerHTML='<h1>Conversation chapters</h1><p>Pass each preceding chapter test with 3/5 to unlock the next topic. Whole signs and fingerspelled words are labelled separately. Sentence drills follow English word order.</p>'+islLink()+btn('← Course','show(0)')+'<div class=grid>'+chapters().slice(first).map(([name,desc,list],k)=>!unlock(first+k)?'<button class=pack disabled>🔒 '+name+'<br><small>Pass Chapter '+(first+k)+' first</small></button>':btn(name+'<br><small>'+desc+' · '+stats(k+first).n+'/'+list.length+'</small>','enter('+(first+k)+')','pack')).join('')+'</div>'
 placeCamera()
}
let scoreSaved=false,quizBefore=0
function saveScore(){
 if(mode==='give'||scoreSaved)return
 scoreSaved=true;quizBefore=xp()
 const i=mode==='word'?3:chapter,p=record()
 award();db.hearts=Math.max(0,db.hearts-(5-total))
 if(!unlock(i)){save();return}
 p.scores[i]=Math.max(p.scores[i]||0,total)
 if(mode==='read'){
  if(i!==p.last)p.cursor=null
  p.last=i
  if(stats(i).clear&&i+1<chapters().length){p.last=i+1;p.cursor=null}
 }
 save()
}

function lockIcon(){
 return '<svg aria-hidden=true width=24 height=27 viewBox="0 0 24 27"><path d="M6 12V8a6 6 0 0 1 12 0v4" fill="none" stroke="currentColor" stroke-width="3.5"/><rect x=2 y=11 width=20 height=15 rx=4 fill="currentColor"/><path d="M12 17v3" stroke="var(--line)" stroke-width="4" stroke-linecap="round"/></svg>'
}
function landscape(u){
 const stars=Array.from({length:15},(_,i)=>'<i style="left:'+((i*47+u*17+3)%96)+'%;top:'+((i*23+7)%88)+'%;animation-delay:-'+i*.43+'s">✦</i>').join('')
 const trees=[14,50,86,497,540,582].map((x,i)=>'<path transform="translate('+x+' 170) scale('+[1,.7,.5,.55,.8,1][i]+')" d="M0-92 -18-53 -10-53 -25-22 -14-22 -31 8 31 8 14-22 25-22 10-53 18-53Z"/>').join('')
 const scenery='<svg class=foothills viewBox="0 0 600 175" preserveAspectRatio="none"><path fill="var(--ridge)" d="M0 28 83 111 158 47 259 138 360 118 500 19 600 103V175H0Z"/><path fill="var(--peak)" d="M117 82 158 47 200 85 170 72 158 83 146 69ZM450 54 500 19 547 59 506 45 494 55 483 42Z"/><path fill="var(--hill)" d="M0 84Q76 75 208 133T600 62V175H0Z"/><g fill="var(--trees)">'+trees+'<path d="M0 128Q137 163 298 153T600 127V175H0Z"/></g></svg>'
 const balloon='<svg class=balloon viewBox="0 0 100 135"><path d="M35 87 41 110H59L65 87" stroke="var(--muted)" fill="none" stroke-width="3"/><rect x=36 y=104 width=28 height=19 rx=6 fill="var(--basket)"/><path d="M50 2C-2 2-16 50 36 93H64C116 50 102 2 50 2" fill="var(--coral)"/><path d="M50 2C18 3 16 55 43 93H57C84 55 82 3 50 2" fill="var(--sun)"/><path d="M50 2Q37 43 48 93H52Q63 43 50 2" fill="var(--coral)"/><path d="M15 37Q21 19 34 15" stroke="var(--shine)" stroke-linecap="round" stroke-width="6" fill="none"/></svg>'
 return '<div class=scenery aria-hidden=true>'+stars+'<div class=orbit></div>'+scenery+(u?balloon:'')+'</div><svg class=route aria-hidden=true><path/></svg>'
}
function connectTrail(){
 if(typeof ResizeObserver==='undefined')return
 trailObserver?.disconnect()
 trailObserver=new ResizeObserver(changes=>{
  for(const {target} of changes){
   if(!target.isConnected)continue
   const nodes=target.querySelectorAll('.node')
   let d='',prev
   for(const n of nodes){
    const x=n.parentElement.offsetLeft+n.offsetLeft+n.offsetWidth/2
    const y=n.parentElement.offsetTop+n.offsetTop+n.offsetHeight/2
    if(prev){
     const mid=(prev.y+y)/2
     d+=' C'+prev.x+' '+mid+' '+x+' '+mid+' '+x+' '+y
    }else d='M'+x+' '+y
    prev={x,y}
   }
   target.querySelector('.route path').setAttribute('d',d)
  }
 })
 document.querySelectorAll('.trail').forEach(t=>trailObserver.observe(t))
}
function celebrateReward(){
 if(!effectsOn||!document.documentElement||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return
 const bits=document.createElement('div')
 bits.className='confetti';bits.setAttribute('aria-hidden','true')
 bits.innerHTML=Array.from({length:24},(_,i)=>'<i style="--drift:'+((i*37)%91-45)+'vw;animation-delay:'+((i*13)%9)/25+'s"></i>').join('')
 document.body.append(bits);setTimeout(()=>bits.remove(),2000)
}

// Optional ISL practice stays separate from the sequential chapter record.
const shortSigns=[
 [':hello','Hello','नमस्ते','Bring a flat hand near your forehead. Sweep it out in a small salute.'],
 [':palms','Namaste','नमस्कार','Bring your palms together at chest level with your fingers upright.'],
 [':morning','Good morning','सुप्रभात','Raise your hand from your side and open the fingers near your head.'],
 [':how','How are you?','आप कैसे हैं?','Point to the other person, then raise both thumbs. Show the question on your face.'],
 [':yes','Yes','हाँ','Hold a fist near shoulder level. Bend your wrist as if the fist were nodding.'],
 [':thanks','Thank you','धन्यवाद','Start with your fingertips at your chin. Move the flat hand out and down.'],
 [':excuse','Excuse me','सुनिए','Gather your fingertips against your thumb. Lift them toward your chin.'],
 [':sorry','Sorry','माफ़ कीजिए','Touch both earlobes gently, then lower your hands.'],
 [':bye','Goodbye','अलविदा','Wave beside your head with your palm facing the other person.']
]
const signSetuPrompts=[
 ['🤟','I use sign language.','मैं सांकेतिक भाषा इस्तेमाल करता/करती हूँ।'],
 ['💼','What do you do?','आप क्या करते हैं?'],
 ['🤝','Let’s meet.','चलो मिलते हैं।'],
 ['🛍️','I want to buy this.','मुझे यह खरीदना है।'],
 ['⏳','Are you ready?','क्या आप तैयार हैं?'],
 ['💬','Please explain.','कृपया समझाइए।'],
 ['👋','See you later.','फिर मिलेंगे।'],
 ['👍','I agree with you.','मैं आपसे सहमत हूँ।'],
 ['👎','I don’t agree.','मैं सहमत नहीं हूँ।']
]
const everydaySigns=[
 [':welcome','Welcome','स्वागत है','Hold your palms up. Draw both hands in to invite someone closer.'],
 [':name','Name','नाम','Bend one arm across your body. Touch the forearm near the elbow with your opposite fingertips.'],
 [':help','Help','मदद','Place a thumbs-up on the other palm. Lift your hands together.'],
 [':food','Food','खाना','Gather the fingertips and move them to your mouth.'],
 [':wait','Wait','रुकिए','Bring a flat hand up near your shoulder. Keep your fingers up and your palm sideways.'],
 [':again','Again','फिर से','Lift your hand beside your shoulder with the index pointing up.'],
 [':understand','Understand','समझना','Touch the side of your forehead with your index fingertip.'],
 [':finish','Finish','समाप्त','Cross your flat hands facing down, then separate them.'],
 [':night','Good night','शुभ रात्रि','Move your hand up beside your face. Curve your fingers toward you.']
]
const talkingPrompts=[
 ['👋','Hello, what’s your name?','नमस्ते, आपका नाम क्या है?','hello-what-is-your-name','Hello You Name What'],
 ['🍲','Have you eaten?','खाना खा लिया?','had-your-food','You Food Finish'],
 ['🏡','Where do you live?','आप कहाँ रहते हैं?','where-do-you-stay','You Stay Where'],
 ['💭','What are you doing?','आप क्या कर रहे हैं?','what-are-you-doing','You Do'],
 ['🎂','How old are you?','आपकी उम्र क्या है?','what-is-your-age','You Age What'],
 ['☕','Tea or coffee?','चाय या कॉफ़ी चाहिए?','do-you-want-tea-or-coffee','You Want Tea Or Coffee'],
 ['🏢','Do you go to the office?','क्या आप दफ़्तर जाते हैं?','do-you-go-to-office','You Office Go Yes'],
 ['🤝','Nice to meet you.','आपसे मिलकर अच्छा लगा।','nice-to-meet-you','Nice Meet You'],
 ['📓','Finished your homework?','होमवर्क पूरा किया?','did-you-finish-homework','You Homework Finish']
]
const vocabShorts=[
 ['🕐','Time','समय','xVG12PvJrwI'],['🤝','Meet','मिलना','0Dp1Juf35Tc'],['✍️','Write','लिखना','wHe8t6tLx54'],
 ['🪶','Easy','आसान','bDRubbgNPbE'],['💬','Behaviour','व्यवहार','Ao2v9Tu1RCw'],['😟','Worry','चिंता','KAibUQXDkMk'],
 ['👍','Agree','सहमत होना','DaC4r1PzF3M'],['🏁','Finish','समाप्त','EkXZNPHo_Us'],['😣','Tension','तनाव','4HOAP78LzcI'],
 ['👎','Hate','नफ़रत','pAemu_T5VDI'],['💻','Technology','तकनीक','D2b2acsRXKc'],['💰','Rich','धनी','VAd0qmD03Is'],
 ['🎭','Actress','अभिनेत्री','usQboPjGDYI'],['👋','Welcome','स्वागत','qwoiPhHEBsQ'],['👣','Follow','पालन करना','rvkMm4vSz-8'],
 ['⏰','Punctual','समय का पाबंद','Did6_WOo1Ik'],['🌅','Greetings','अभिवादन','TMmOpBFUeLk'],['📆','Days of the week','सप्ताह के दिन','W-x-SblVNn8']
]
const reelSets=[shortSigns,signSetuPrompts,everydaySigns,talkingPrompts,vocabShorts.slice(0,9),vocabShorts.slice(9)]
const reelNames=['Greetings','Daily phrases','Useful signs','Conversations','Vocabulary 1–9','Vocabulary 10–16 + extras']
function arrangeSign(j,b){
 const s=reelState,words=talkingPrompts[s.i][4].split(' ')
 if(j!==s.step){$('#orderTip').textContent='Try again. Watch the order in the demonstration.';return}
 b.disabled=true
 s.step++
 $('#orderTip').textContent=words.slice(0,s.step).join(' → ')+(s.step===words.length?' ✓':'')
}
function signerClip(id){
 $('#signerClip').innerHTML='<iframe title="Vocabulary with ISL" allowfullscreen src="https://www.youtube-nocookie.com/embed/'+id+'"></iframe>'
}
const reelURL='https://www.instagram.com/reel/Dg7eRGNhQwo/'
let reelState
function reelPage(set=0,i=-1,test=false){
 if(db.lang!=='ISL')return show(0)
 stop();cancelAnimationFrame(filmFrame);view=0;nav();scrollTo(0,0)
 const list=reelSets[set],avatar=set===0||set===2
 const embed=set===1&&i>=0&&$('#originalReel iframe')
 const done=n=>!!record().reels?.[set+'-'+n]
 const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
 const state=reelState={set,i,list,step:0,test,speed:1,mirror:false,run:!reduced&&effectsOn,time:0}
 const back=btn('← '+(i<0?'Learn':'All 9'),i<0?'show(0)':'reelPage('+set+')')
 const head='<div class=bar>'+back+'<small>ISL · '+list.filter((_,n)=>done(n)).length+' / 9 practised</small></div>'
 let html=''
 if(i<0){
  html='<h1>Sign reels</h1><div class=buttons>'+reelNames.map((name,k)=>btn(name,'reelPage('+k+')',set===k?'active':'')).join('')+'</div><p>'+(set>=4?'Vocabulary with ISL · Watch the original Short, then practise the highlighted word.':set===3?'Talking Hands · Watch each conversation example and try its sign order.':set===1?'Choose a phrase to practise with the original SignSetu reel. Follow the matching tile in the video.':'Tap a sign to slow it down or practise in the mirror. These avatar studies await signer review.')+'</p>'
  html+='<div class=reelTiles>'+list.map(([code,name],n)=>btn((!avatar?'<span>'+code+'</span>':'<canvas id=tile'+n+' width=180 height=120 aria-hidden=true></canvas>')+'<strong>'+(done(n)?'✓ ':'')+name+'</strong><small lang=hi>'+list[n][2]+'</small>','reelPage('+set+','+n+')','signTile')).join('')+'</div>'
  if(avatar)html+='<div class=buttons>'+btn('Guess the sign','guessReel()','primary')+btn(state.run?'Pause':'Play','pauseReel(this)')+'</div>'
 }else{
  const [code,name,hindi,cue]=list[i]
  html='<h1>'+(test?'What did the tutor sign?':name)+'</h1>'
  if(!test)html+='<p lang=hi>'+hindi+'</p>'
  html+='<div class=reelPair><div>'
  if(set>=4){
   const part=(set-4)*9+i+1
   html+='<div class=panel><small>Vocabulary with ISL · '+(part<=16?'Part '+part:'Bonus')+'</small><div id=signerClip>'+btn('Load original Short','signerClip(reelState.list[reelState.i][3])','primary wide')+'</div><a target=_blank rel=noopener href="https://www.youtube.com/shorts/'+cue+'">Watch on YouTube ↗</a></div>'
  }else if(set===3){
   const words=list[i][4].split(' ')
   html+='<div class=panel><a target=_blank rel=noopener href="https://talkinghands.co.in/sentences/'+cue+'">Watch on Talking Hands ↗</a><h2>Build the sign order</h2><p>Choose the labels in the order shown by the signer.</p><div class=buttons>'+words.map((word,j)=>btn(word,'arrangeSign('+j+',this)')).reverse().join('')+'</div><p role=status id=orderTip></p></div>'
  }else if(set===1){
   html+='<div class=panel><small>SignSetu · Row '+(1+Math.floor(i/3))+' · Column '+(1+i%3)+'</small><div class=tileMap aria-hidden=true>'+list.map((_,k)=>'<i class="'+(k===i?'target':'')+'"></i>').join('')+'</div><div id=originalReel>'+btn('Load SignSetu reel','loadSignSetu()','wide')+'<p class=note>Loads Instagram here. Camera video stays on this device.</p></div><a href="'+reelURL+'" target=_blank rel=noopener>Open original reel ↗</a></div>'
  }else{
   html+='<canvas id=reelTutor width=480 height=320 aria-label="ISL signing demonstration"></canvas><div class=buttons>'+btn(state.run?'Pause':'Play','pauseReel(this)')+btn('Replay','restartReel()')+btn('½ speed','reelSpeed(this)')+btn('Left hand','mirrorReel(this)')+'</div>'
  }
  html+='</div><div>'
  if(test){
   const choices=[i,(i+2)%9,(i+5)%9],offset=Math.floor(Math.random()*3)
   html+='<div id=reelAnswers>'+choices.map((_,n)=>choices[(n+offset)%3]).map(k=>btn(list[k][1],'answerReel('+k+',this)','wide')).join('')+'</div><p id=reelResult role=status></p>'
  }else{
   html+='<p>'+(avatar?cue:set===1?'Watch your tile, then try the whole phrase from memory.':'Try the sign from memory, then compare it with the signer.')+'</p><div id=reelMirror></div>'+btn(pinned?.active&&!privateView?'Stop camera':'Practise with camera','reelCamera(this)','wide')+'<p class=note>Mirror practice · self-check only. Compare hand position, movement and expression.</p>'+btn(done(i)?'✓ Practised · next':'I practised · next','markReel()','primary wide')+btn(i===8?'Back to grid':'Next →','reelPage('+set+','+(i===8?-1:i+1)+')','wide')
  }
  html+='</div></div>'
 }
 main.innerHTML='<section class=reelLab>'+head+html+(avatar?'<p class=note>ISL references · <a href="https://usesignify.org/learn/basics" target=_blank rel=noopener>Basics</a> · <a href="https://usesignify.org/learn/phrases" target=_blank rel=noopener>Everyday signs</a></p>':'')+'</section>'
 placeCamera()
 if(i>=0&&!test&&pinned?.active)$('#mirrorFeed').play().catch(()=>{})
 if(embed&&$('#originalReel'))loadSignSetu()
 if(avatar)animateReel(state)
}
function animateReel(s){
 const grid=s.i<0
 const canvases=grid?s.list.map((_,n)=>$('#tile'+n)):[$('#reelTutor')]
 const draw=(k,t)=>model(canvases[k],s.list[grid?k:s.i][0],t,3000*t,!db.avatar,palette[db.tone],0,s.mirror,true)
 canvases.forEach((_,k)=>draw(k,.69))
 let last=0,previous=-1
 function tick(now){
  if(s!==reelState||!canvases[0].isConnected)return
  if(!document.hidden&&s.run&&now-last>=(grid?85:50)){
   s.time+=Math.min(now-last,120)*s.speed
   const phase=s.time/(grid?2300:3100),k=Math.floor(phase)%canvases.length
   if(k!==previous&&grid){
    if(previous>=0){draw(previous,.69);canvases[previous].parentElement.classList.remove('playing')}
    canvases[k].parentElement.classList.add('playing')
   }
   previous=k;draw(k,Math.min(1,phase%1*1.09));last=now
  }else if(!s.run||document.hidden)last=now
  filmFrame=requestAnimationFrame(tick)
 }
 filmFrame=requestAnimationFrame(tick)
}
function pauseReel(b){reelState.run=!reelState.run;b.textContent=reelState.run?'Pause':'Play'}
function restartReel(){reelState.time=0;reelState.run=true;$('.reelLab .buttons button').textContent='Pause'}
function reelSpeed(b){reelState.speed=reelState.speed===1?.5:1;b.textContent=reelState.speed===1?'½ speed':'Normal speed'}
function mirrorReel(b){reelState.mirror=!reelState.mirror;b.textContent=reelState.mirror?'Right hand':'Left hand';restartReel()}
function loadSignSetu(){
 $('#originalReel').innerHTML='<iframe title="SignSetu daily phrases on Instagram" src="'+reelURL+'embed/" allowfullscreen></iframe>'
}
async function reelCamera(b){
 if(pinned?.active&&!privateView){cameraOff();b.textContent='Practise with camera';return}
 setPrivacy(false)
 try{await openDock();b.textContent='Stop camera'}catch{b.textContent='Retry camera'}
}
function markReel(){
 const {i,set,test}=reelState
 if(i<0||test)return
 ;(record().reels??={})[set+'-'+i]=true
 award();save()
 reelPage(set,i===8?-1:i+1)
}
function guessReel(){reelPage(reelState.set,Math.floor(Math.random()*9),true)}
function answerReel(k,b){
 const i=reelState.i
 if(k!==i){b.disabled=true;$('#reelResult').textContent='Try again. Watch the hands and face.';restartReel();return}
 $('#reelAnswers').innerHTML=btn('Another sign','guessReel()','primary wide')+btn('Practise this sign','reelPage('+reelState.set+','+i+')','wide')
 $('#reelResult').textContent='✓ '+reelState.list[i][1]+' · '+reelState.list[i][2]
}
