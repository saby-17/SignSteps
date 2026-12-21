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
const label=x=>basics[x]?.[0]||x
// Source check is distinct from independent signer validation of the renderer.
const reviewedCodes={ISL:'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',ASL:'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+-^%=!?~@#'}
function signInfo(x,lang=db.lang){
 const needsSignerReview=[...x].some(c=>!reviewedCodes[lang].includes(c))
 return {motion:!!basics[x]||lang==='ASL'&&/[JZ]/.test(x),needsSignerReview,source:needsSignerReview?null:lang==='ISL'?'ISLRTC charts':basics[x]?'ASL University':'HandSpeak / ASL University'}
}
const chapters=()=>[
 ['Alphabet','Learn all 26 letters',alphabet],
 ['Numbers','Single digits · 0 to 9',[...'0123456789']],
 ['Look closely','Compare similar handshapes',db.lang==='ISL'?[...'MNUVPEFX']:[...'MNTASUVR']],
 ['First names','Fingerspell short names',['MIRA','DEV','ANU','JAI','RIYA','ZARA','SAM','NOOR']],
 ['Number sequences','Read digits one by one',['12','34','50','67','89','102','405','962']],
 ['On campus','Fingerspell classroom words',['PEN','LAB','BOOK','DESK','CLASS','EXAM','NOTES','QUIZ']],
 ['Out and about','Fingerspell everyday words',['BUS','TAXI','PARK','TRAIN','ROAD','CAFE','HOME','SHOP']],
 ...(db.lang==='ASL'?[['First signs','Whole signs · no spelling',[...'!?~@#']],
 ['Everyday signs','Whole signs · greetings, manners and needs',[...'+-%=^']]]:[]),
 ['Camera warm-up','Make a brief, steady shape',Object.keys(shapes[db.lang])],
 ['Finger transitions','Change shapes with live hints',db.lang==='ASL'?['AV','BY','LI','VU','WA','ILY','LAV','VIA']:['LV','VL','12','34','65','28','361','548']],
 ['Meet someone','Read and spell a hometown',['DELHI','PUNE','GOA','AGRA','KOTA','HISAR','PATNA','KOCHI']],
 ['At the café','Fingerspell a menu item',['TEA','RICE','SOUP','DAL','MILK','CAKE','ROTI','JUICE']],
 ['Find your seat','Read letters and digits in order',['B2','A5','D7','E9','H14','L15','V22','C38']],
 ['At the clinic','Fingerspell short requests',['HELP','PAIN','REST','ICE','NURSE','WATER','DOCTOR','MEDICINE']],
 ['Contact details','Practise fictional digit strings',['358','614','2581','9102','4862','07325','974106','530882']],
 ['Around India','Longer place names · fingerspelling',['CHENNAI','KOLKATA','PANIPAT','JAIPUR','HARYANA','BENGALURU','CHANDIGARH','KURUKSHETRA']]
].map(([n,d,items])=>[n,d,items.filter(x=>!signInfo(x).needsSignerReview)])
let chapter=0
const record=()=>db.paths[db.lang],items=()=>chapters()[chapter][2],markKey=(n,s)=>n+'-'+s
function initPath(){
 db.hearts??=5;db.streak??=0
 if(db.lastDay!==localDay())db.hearts=5
 if(db.lastDay<localDay()-1)db.streak=0
 db.paths??={};for(const l of ['ASL','ISL'])db.paths[l]??={done:{},scores:{},last:0}
 for(let x of alphabet)if(db.robotSteps?.[x])db.paths.ASL.done['0-'+x]=db.robotSteps[x]
 chapter=record().last||0
}
function stats(i){
 let path=record(),arr=chapters()[i][2],n=arr.filter(x=>path.done[markKey(i,x)]).length,score=path.scores[i]||0,clear=n===arr.length&&score>=4
 return {n,score,clear,size:arr.length,xp:n*10+score*5+(clear?25:0)}
}
function xp(){return chapters().reduce((sum,c,i)=>sum+stats(i).xp,0)}
function award(){
 const day=localDay()
 if(db.lastDay!==day){db.streak=db.lastDay===day-1?db.streak+1:1;db.lastDay=day;db.hearts=5}
}
function localDay(){let d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000}
function unlock(i){
 return !i||stats(i-1).clear||stats(i).n>0||stats(i).score>0
}
function claim(i){
 if(!stats(i).clear)return
 let p=record();p.chests??={};p.chests[i]=true;save();mapPage()
}
function mapPage(){
 let ch=chapters(),p=record(),a=ch.map((_,i)=>stats(i)),count=a.filter(s=>s.clear).length
 let current=a.findIndex(s=>!s.clear),today=dailyMission(),stars=p.liveStars||0
 const chunks=ch.length===17?[5,4,4,4]:[5,5,5],titles=ch.length===17?['Letters, names & numbers','Everyday words','Conversation practice','Out in the world']:['Letters, names & numbers','Everyday practice','Out in the world']
 let off=0
 const path=chunks.map((len,u)=>{
 let start=off;off+=len
 return `<section class=unit><div class=banner><div><small>Section 1, Unit ${u+1} · ${db.lang}</small><h2>${titles[u]}</h2></div><span>${a.slice(start,off).filter(x=>x.clear).length} / ${len}</span></div>
 <div class=trail>${!u?'<canvas id=portrait width=480 height=320 aria-label="Your tutor"></canvas>':''}
 ${ch.slice(start,off).map(([name],j)=>{
 let i=start+j,done=a[i].clear,locked=!unlock(i),chest=j===2,bonus=chest||j===1
 return `<div class="step s${j}"><button class="node ${done?'done':locked?'locked':'open'}" ${locked?'disabled':'onclick="enter('+i+')"'} aria-label="${name}, ${a[i].n} of ${a[i].size} practised">${i===current?'<b class=start>Start</b>':''}${done?'★':locked?'◆':i+1}</button><div>${name}</div></div>
 ${bonus?'<div class="step extra s'+(j+1)+'"><button class="node '+(!done?'locked':'open')+'" '+(!done?'disabled':'onclick="'+(chest?'claim('+i+')':'chapter='+i+';mode=\'read\';show(1)')+'"')+' aria-label="'+(chest?'Reward chest':'Practice')+'">'+(chest?p.chests?.[i]?'✓':'🎁':'↻')+'</button><div>'+(chest?p.chests?.[i]?'Collected':'Chest · 10 gems':'Practice')+'</div></div>':''}`
 }).join('')}</div></section>`
 }).join('')
 main.innerHTML=`<div class=dashboard><div>${path}</div><aside><div class=chips><span title="Experience">⚡ ${xp()} · L${1+Math.floor(xp()/100)}</span><span title="Day streak">🔥 ${db.streak}</span><span title="Gems">💎 ${10*Object.keys(p.chests||{}).length}</span><span title="Hearts">♥ ${db.hearts}</span></div>
 <div class=card><div class=bar><h2>Live play</h2><small>★ ${stars}</small></div><div class=scenes>${scenes.map((s,i)=>btn('<span>'+['☕','🎟️','🧠'][i]+'</span>'+s,'show(5);beginLive('+i+')')).join('')}</div>${btn('Live play →','show(5)','primary wide')}${btn('Sign together','openCall()','wide')}</div>
 <div class=card><h2>Daily quests</h2><strong>🎯 ${scenes[today.kind]}</strong><p>${today.done?'✓ Complete · 5 bonus stars':today.kind===2?'Finish round 3 for 5 bonus stars.':'Finish this scene for 5 bonus stars.'}</p><progress max=1 value=${+today.done}></progress><p>${stars} live stars earned</p></div>
 <div class=card><h2>${count<3?'🔒':'🏆'} Leaderboards</h2><p>${count<3?'Clear '+(3-count)+' more chapter'+(count===2?'':'s')+' to unlock.':'Unlocked · Rankings coming soon.'}</p><progress max=3 value=${Math.min(3,count)}></progress></div>
 <div class=card><h2>How to progress</h2><p>Practise every item and score 4/5 on the chapter test. Earn a star and open the next chapter. Hearts refill daily and never block practice.</p>${btn('Camera practice','cameraPage()','wide')}</div></aside></div>`
 model($('#portrait'),db.lang==='ISL'?'A':'5',1,500,!db.avatar,palette[db.tone],0,false,false)
}
function enter(i,x,cam=false){
 if(x&&signInfo(x).needsSignerReview)return
 stop();view=0;nav();chapter=i;record().last=i;save();scrollTo(0,0)
 mountStudio(x||items().find(s=>!record().done[markKey(i,s)])||items()[0])
 if(cam&&!pinned)cameraMenu()
}
function warmUp(){enter(chapters().findIndex(c=>c[0]==='Camera warm-up'),undefined,true)}
function cameraPage(){
 if(view===7){translator();return}
 if(view===5&&live){if(!live.started)$('#cam').scrollIntoView();else show(5);return}
 if(!$('#trybox'))warmUp()
 else cameraMenu()
}
function cameraMenu(){
 stop()
 $('#trybox').innerHTML='<div class=camarea id=cam><b>'+label(sequence)+' · '+(canMove()?'Live motion check':graded()?'Live handshape check':'Self-check only')+'</b><p>'+(motionLesson()?motionHint():graded()?'Orange = adjust. Green = hold briefly. Check palm direction and movement yourself.':'No automatic score here. Watch the avatar and compare your hands.')+'</p><p class=muted>Allow camera access. HELLO and EAT use face position too. Both tracking views process frames on this device. Live mirror checks your signs without dots. Hand points hides your image.</p>'+btn('Live mirror','startCoach(false)','primary')+btn('Hand points only','startCoach(true)')+btn('Mirror only · no tracking','startCoach(false,false)')+(graded()?'':btn('Try live feedback','warmUp()','primary'))+btn('Cancel','practiceOptions()')+'<p class=muted>Live hints · '+checkList()+'</p></div>'
 $('#trybox').scrollIntoView({block:'nearest'})
}
function explanation(x){
 if(basics[x])return basics[x].slice(1)
 if(x.length>1)return ['Watch each handshape in order.','Follow the highlighted sequence.','Repeat slowly, then try from memory.']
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
 progress();practiceOptions();autoCoach()
}
function progress(){
 let a=stats(chapter)
 $('#below').innerHTML='<div class=bar><h2>'+chapters()[chapter][0]+' · '+a.n+'/'+a.size+'</h2><div class=buttons>'+btn('← Chapters','show(0)')+btn('Chapter test','mode="read";show(1)'.replaceAll('"',"'"),'primary')+'</div></div><div class="keys '+(chapter===0?'':'words')+'">'+items().map((x,i)=>btn(label(x)+(record().done[markKey(chapter,x)]?'<sup>✓</sup>':''),'enter(chapter,items()['+i+'])',sequence===x?'active':'')).join('')+'</div><p class=note>Beta demonstrations await fluent instructor review. '+(db.lang==='ISL'?'Compare with the <a target=_blank href="https://cdnbbsr.s3waas.gov.in/s3f7e2b2b75b04175610e5a00c1e221ebb/uploads/2025/06/'+(chapter===1||chapter===4?'20250602595994688':'202506021220778202')+'.pdf">ISLRTC chart ↗</a>.':'')+'</p>'
}
function graded(){return !!sequence&&[...sequence].every(shapeFor)}
function practiceOptions(){stop();celebrate=0
 $('#trybox').innerHTML=btn(view===6?'Practise with camera':'Camera practice','cameraMenu()','primary wide cameraBtn')+btn('Self-check without camera','selfReview()','minor')+'<p class=muted>'+(motionLesson()?motionHint():graded()?'Live hints available · finger positions only.':'Self-check only. For live hints, try Camera warm-up.')+'</p>'
}
function startCoach(mask,track=true){
 hit=0;prior='';since=0;coachStep=0;playing=true;pos=0
 let checking=track&&graded()
 if(checking)pinStep()
 $('#trybox').innerHTML='<div class=camarea id=cam></div>'+(checking?'<p class=muted>Hold each shape for about a third of a second. Palm direction and movement are unchecked.</p>':btn('Replay slowly','slow=true;pos=0;playing=true'))+btn('Self-check','selfReview()')
 camera(mask,track);if(!pinned)$('#cam').scrollIntoView({block:'nearest'})
}
function finishRobot(auto){
 clearDetail()
 if(view===6){
  stop();let e=directoryData().find(r=>r.x===sequence);award();record().done[markKey(e.i,e.x)]=auto?'guided':'self';save()
  $('#trybox').innerHTML='<p class=good>✓ Practised</p>'+btn('Back to Directory','show(6)','primary');return
 }
 stop();let path=record(),key=markKey(chapter,sequence),before=xp()
 award();path.done[key]=auto?'guided':path.done[key]||'self';save();celebrate=performance.now();playing=false;pos=1;progress()
 let remaining=items().find(x=>!path.done[markKey(chapter,x)])
 $('#trybox').innerHTML='<div class="finished good" role=status>'+(auto?'✓ '+(motionLesson()?'Movement':'Handshape')+' matched · experimental':'Self-practice complete')+' · +'+(xp()-before)+' XP</div>'+(remaining&&sequence===items().at(-1)?btn('Review · '+label(remaining),'enter(chapter,items()['+items().indexOf(remaining)+'])','wide'):'')+btn('Practise again','practiceOptions()')
}
function nextRound(){
 if(++round<5)return question()
 cancelAnimationFrame(filmFrame)
 let i=mode==='word'?3:chapter,before=xp(),p=record()
 if(mode!=='give'){award();db.hearts=Math.max(0,db.hearts-(5-total));p.scores[i]=Math.max(p.scores[i]||0,total);if(stats(i).clear&&i+1<chapters().length)p.last=i+1;save()}
 main.innerHTML='<div class="panel center"><small>'+db.lang+' · '+chapters()[i][0]+'</small><h1>'+total+' / 5</h1><p>'+(mode==='give'?'Self-reported matches · ungraded':'First-attempt matches · +'+(xp()-before)+' XP')+'</p><h2>'+(stats(i).clear?'★ Chapter cleared!': 'Practise every item and score 4/5 for a star.')+'</h2>'+btn('Play again','quiz()','primary')+' '+btn('Chapters','show(0)')+' '+btn('Review','enter('+i+')')+'</div>'
}
