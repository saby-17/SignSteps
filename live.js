function dailyMission(){
 const d=new Date(),date=[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')
 let kind=(Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)+(db.lang==='ISL'?1:0))%3
 return {kind,date,done:record().mission===date}
}
function rewardMission(a){
 let m=dailyMission()
 if(a.kind!==m.kind||m.done)return
 a.bonus=true;record().mission=m.date;record().liveStars=(record().liveStars||0)+5
}
// A turn is either an avatar demonstration, a wait for a new hand, or a held reply.
let live=null
const scenes=['Café shift','Ticket counter','Memory ladder']
const pick=a=>a[Math.floor(Math.random()*a.length)]
function lobby(){
 live=null;side=false;slow=false;flip=false;zoom=true
 playWord(db.lang==='ASL'?'+':'5')
 const path=record(),today=dailyMission()
 studioPanel(`<small>Live practice · ${db.lang}</small><h1>Take turns</h1>
 ${btn('Signed conversations','scenePicker()','primary wide')}<p class=note>Meet someone, introduce yourself, order lunch or ask for help.</p>
 ${btn('Sign with AI','startChat()','wide')}<p class=note>Chat using your camera or keyboard. Uses browser AI where available, otherwise guided replies.</p>
 ${btn("Start a sign conversation","openCall()","primary wide")}<div class=scenario>Today · ${scenes[today.kind]} ${today.done?'✓ +5 ★ earned':today.kind===2?'· Finish round 3 for +5 ★':'· Finish for +5 ★'}</div><p>Choose a scene. Your tutor signs the options. Reply with one hand and hold briefly.</p>
 ${scenes.map((name,i)=>btn('<strong>'+name+'</strong><br>'+['Choose a drink and build your order','Book a trip and find your seat','Copy a growing sequence · best '+(path.ladder||0)][i],'beginLive('+i+')','wide scene')).join('')}
 <h2>Conversation practice</h2><p>Use signs and numbers to complete three turns. Each new conversation earns 1 💎.</p>
 ${talks.map((t,i)=>btn(t.name,'openCall('+i+')','wide scene')).join('')}
 <p class=muted>${path.chats||0} scenes finished · ${path.liveStars||0} ★ earned</p>
 <p class=note>Guided turns with written prompts. Camera checks selected finger shapes only. Video stays on your device.</p>`,'Live studio')
}
function beginLive(kind){
 const pool=db.lang==='ASL'?'ABILUVWY':'1234568'
 live={kind,answers:[],mask:true,phase:'setup',chain:pick(pool),pool,score:0,attempts:0,step:0,menu:[],focus:0}
 const choices=[['Chai','Coffee','Juice','Lassi','Lemonade','Cocoa'],['Goa','Kochi','Delhi','Jaipur','Pune','Mumbai']][kind]
 if(choices)while(live.menu.length<3)live.menu.push(choices.splice(Math.floor(Math.random()*choices.length),1)[0])
 playWord(kind===2?live.chain:'123')
 studioPanel(`<div id=dialog></div><section id=cam class=camarea><b>Choose a view</b><p>Allow camera access. Hand points hides your face on screen. Both views use on-device tracking.</p>${btn('Live mirror','joinLive(false)','primary')}${btn('Hand points only','joinLive(true)')}</section><div id=assist></div>`,'Live · '+scenes[kind])
 $('#studio').classList.add('talk')
 $('#below').innerHTML='<div class=buttons>'+btn('← Change scene','show(5)')+btn('Chapters','show(0)')+'</div><p class=note>Only the highlighted choices count. This checks handshape, not palm direction, facial expression or full sentences.</p>'
 setTurn()
}
function setTurn(){
 let a=live,s=a.step,[item,qty]=a.answers
 if(a.kind===2){
  a.options=a.chain;a.prompt='Remember '+a.chain.length+' '+(db.lang==='ASL'?'letter':'digit')+(a.chain.length===1?'':'s')+'. Sign them back in order.';a.choices=[]
 }else if(!s){
  a.options='123';a.prompt=a.kind?'Where are you travelling?':'What would you like to drink?';a.choices=a.menu
 }else if(s===1){
  a.options='12345';a.prompt=a.kind?'Going to '+a.menu[item-1]+'! How many tickets?':a.menu[item-1]+'! How many cups?';a.choices=[]
 }else{
  a.options='12';a.prompt=a.kind?qty+' ticket'+(qty==='1'?'':'s')+' to '+a.menu[item-1]+'. Which coach?':qty+' × '+a.menu[item-1]+'. Staying or going?'
  a.choices=a.kind?['AC','Standard']:['Here','Takeaway']
 }
 a.focus=0;a.needsReset=false;a.candidate='';a.frames=0
 demonstrate()
}
function demonstrate(){
 let a=live
 a.phase='watch';a.candidate='';a.frames=0;playWord(a.options);current=0
 dialog()
}
function dialog(){
 let a=live,game=a.kind===2,watch=a.phase==='watch'
 $('#dialog').innerHTML=`<small>${game?'Round '+a.chain.length+(a.bonus?' · +5 daily ★':''):'Turn '+(a.step+1)+' / 3'} · ${a.score} ★</small><h2>${a.prompt}</h2>
 <div class=replyTiles>${[...a.options].map((x,i)=>'<span class="'+(game&&i<a.focus?'solved':'')+'">'+(game?(i<a.focus?x:'•'):x+(a.choices[i]?' '+a.choices[i]:''))+'</span>').join('')}</div>
 <div class=turn role=status>${watch?'Watch your tutor':game?'Your turn · '+(a.focus+1)+' of '+a.options.length:'Your turn · sign one number'}</div>`
}
function joinLive(mask){
 live.mask=mask;live.started=true;demonstrate();camera(mask)
 $('#assist').innerHTML=btn('Replay','demonstrate()')+btn('Slow replay','slow=true;demonstrate()')+btn('Undo turn','undoLive()')
 $('#studio').scrollIntoView({block:'start'})
}
function undoLive(){
 let a=live
 if(a.kind===2)a.focus=0
 else if(a.step){a.step--;a.answers.pop();a.score=Math.max(0,a.score-1)}
 if(a.kind===2)demonstrate();else setTurn()
}
function updateLive(){
 let a=live
 if(a?.kind===3)return callTick()
 if(!a||view!==5||a.phase!=='watch')return
 document.querySelectorAll('.replyTiles span').forEach((e,i)=>e.classList.toggle('lit',i===current))
 if(!playing&&pos===1&&a.started&&a.ready){a.phase='listen';a.candidate='';a.frames=0;dialog()}
}
function liveCheck(h,w,height,msg,now=performance.now()){
 if(live.phase==="done")return true
 if(live.kind===3)return wordCheck(h,w,height,msg,now)
 let a=live,bar=$('#meter'),game=a.kind===2
 a.ready=true
 function say(txt,state='info',percent=0){
  if(msg.textContent!==txt)msg.textContent=txt
  msg.dataset.state=state;bar.value=percent
 }
 if(a.phase==='watch'){if(!h.length)a.needsReset=false;say('Watch first. Wait for your turn.');return}
 if(a.needsReset){
  if(!h.length){a.needsReset=false;a.candidate='';a.frames=0}
  else{say('Lower your hand between signs.');return}
 }
 const expected=a.options[a.focus]
 let allowed=game?expected:a.options
 let matches=[...allowed].filter(x=>shapeGuide(h,w,height,shapeFor(x))==='match')
 let guess=matches.length===1?matches[0]:''
 if(!guess||a.candidate!==guess||now-a.last>600){a.since=now;a.frames=0;a.candidate=guess}
 a.last=now
 if(!guess){
  if(!h.length)say('Raise one hand to reply.')
  else if(game)say(shapeGuide(h,w,height,shapeFor(expected)),'adjust')
  else if(h.length>1)say('Use one hand only.','adjust')
  else say('Face your hand straight on. Try one of the numbers above.','adjust')
  return
 }
 let elapsed=now-a.since
 a.frames++
 say('I see '+guess+' · hold steady','hold',Math.min(100,elapsed/3.2))
 if(elapsed<320||a.frames<3)return
 a.nod=now;a.frames=0;a.candidate='';say('✓ '+guess+' received','hold',100)
 if(game){
  a.focus++
  if(a.focus<a.options.length){a.needsReset=true;dialog();return}
  award();a.score++;if(a.score===3)rewardMission(a);record().ladder=Math.max(a.score,record().ladder||0);record().liveStars=(record().liveStars||0)+1;save()
  if(a.score===8)return endLive()
  a.chain+=pick(a.pool);setTurn();a.needsReset=true
 }else{
  a.answers.push(guess);a.score++;a.step++
  if(a.step===3)return endLive()
  setTurn();a.needsReset=true
 }
}
function endLive(){
 let a=live,p=record(),[x,y,z]=a.answers,game=a.kind===2
 stop();award('scene-'+a.kind);a.phase='done';p.chats=(p.chats||0)+1
 if(!game)rewardMission(a)
 if(!game)p.liveStars=(p.liveStars||0)+a.score
 save()
 let summary=game?'All eight rounds!':a.kind?y+' × '+(z==='1'?'AC':'Standard')+' to '+a.menu[x-1]:y+' × '+a.menu[x-1]+' · '+(z==='1'?'Here':'Takeaway')
 let reply=game?a.chain:y
 playWord(reply)
 $('#dialog').innerHTML='<small>Scene complete · '+a.score+' ★'+(a.bonus?' · Daily bonus +5 ★':'')+'</small><h2>'+summary+'</h2><p>'+(game?'Watch the full sequence again.':'Your tutor signs the quantity back'+(db.lang==='ASL'?' with a smile.':'.'))+'</p>'
 $('#cam').outerHTML='<div class="finished good">Round complete · '+p.liveStars+' total ★</div>'
 $('#assist').innerHTML=btn('Play again','beginLive('+a.kind+')','primary wide')+btn('Next scene','beginLive('+((a.kind+1)%3)+')','wide')
 return true
}
