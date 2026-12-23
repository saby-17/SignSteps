let thumbs,dirSearch='',dirMode='All',lastLetter=''
const filters=['All','Practised','Not yet','Moving','Saved']
function moving(x){return signInfo(x).motion}
function directoryData(){
 const entries=new Map()
 const add=(x,i,title)=>{
  const word=label(x),key=markKey(i,x)
  if(!entries.has(x))entries.set(x,{word,x,i,chapter:title,group:/^\d/.test(word)?'#':word[0].toUpperCase(),kind:/^\d{2,}$/.test(x)?'Digit sequence':kindOf(x),...signInfo(x),done:false})
  if(record().done[key])entries.get(x).done=true
 }
 chapters().forEach(([title,_,list],i)=>list.forEach(x=>add(x,i,title)))
 callWords().forEach(x=>add(x,90,'Sign together'))
 return [...entries.values()].sort((a,b)=>a.word.localeCompare(b.word,'en',{sensitivity:'base'}))
}
function rememberDirectory(){
 try{localStorage.setItem('directory-'+db.lang,JSON.stringify([dirMode,lastLetter]))}catch{}
}
function directory(){
 dirMode='All';lastLetter=''
 try{const [mode,k]=JSON.parse(localStorage.getItem('directory-'+db.lang)||'[]');if(filters.includes(mode))dirMode=mode;if(['#',...alphabet].includes(k))lastLetter=k}catch{}
 main.innerHTML=`<small>${course()}</small><h1>Sign directory</h1>${btn('Review studio','reviewHub()')}${islLink()+officialIndex()}<input id=search type=search aria-label="Search signs" placeholder="Search words, letters or digits" value="${esc(dirSearch)}"><div id=filters class=buttons></div><div id=az></div><div id=entries></div>`
 placeCamera()
 $('#search').oninput=e=>{dirSearch=e.target.value;lastLetter='';listDirectory()}
 listDirectory()
 if(lastLetter&&document.getElementById('group-'+lastLetter))jumpLetter(lastLetter)
}
function jumpLetter(k){
 lastLetter=k;rememberDirectory()
 document.getElementById('group-'+k)?.scrollIntoView({block:'start'})
}
function listDirectory(){
 thumbs?.disconnect();rememberDirectory()
 let rows=filteredEntries()
 $('#filters').innerHTML=filters.map((f,i)=>btn(f,'dirMode=filters['+i+'];lastLetter=\'\';listDirectory()',f===dirMode?'active':'')).join('')
 const groups=['#',...alphabet]
 $('#az').innerHTML=groups.map(k=>'<button '+(rows.some(e=>e.group===k)?'onclick="jumpLetter(\''+k+'\')"':'disabled')+'>'+k+'</button>').join('')
 $('#entries').innerHTML=groups.map(k=>{
 let block=rows.filter(e=>e.group===k)
 return !block.length?'':'<section id="group-'+k+'"><h2>'+k+'</h2>'+block.map(e=>`<article class=entry><div><strong>${e.word} ${e.done?'<sup>✓</sup>':''}</strong> <small>${e.needsSignerReview?'Needs review by a signer':e.motion?'Moving':''}</small><p>${e.chapter} · ${e.kind}</p>${e.needsSignerReview?"":starButton(e.x)}<div class=previews>${e.needsSignerReview?"":[...e.x].map(s=>'<figure><canvas width=144 height=96 data-sign="'+s+'"></canvas><figcaption>'+label(s)+'</figcaption></figure>').join('')}</div></div>${btn('Play ▶',"openEntry('"+e.x+"')",'primary')}</article>`).join('')+'</section>'
 }).join('')||'<div class=panel>No signs found. Try a different search or filter.</div>'
 const draw=c=>model(c,c.dataset.sign,.91,720,!db.avatar,palette[db.tone],0,false,false)
 if(typeof IntersectionObserver==='function')thumbs=new IntersectionObserver(changes=>changes.forEach(e=>{if(e.isIntersecting){draw(e.target);thumbs.unobserve(e.target)}}))
 document.querySelectorAll('[data-sign]').forEach(c=>thumbs?thumbs.observe(c):draw(c))
}
function filteredEntries(){
 return directoryData().filter(e=>e.word.includes(dirSearch.trim().toUpperCase())&&[true,e.done,!e.done,e.motion,!!recallData().stars[e.x]][filters.indexOf(dirMode)])
}
function directoryNext(x){
 const rows=filteredEntries(),index=rows.findIndex(e=>e.x===x)
 const next=index<0?null:rows.slice(index+1).find(e=>!e.needsSignerReview)
 return next?btn('Next · '+next.word+' →',"openEntry('"+next.x+"')",'primary wide lessonNext'):''
}
function openEntry(x){
 let e=directoryData().find(row=>row.x===x);if(!e)return
 thumbs?.disconnect()
 if(e.needsSignerReview){main.innerHTML='<h1>'+e.word+'</h1><p>Needs review by a signer. This entry is excluded from lessons.</p>'+btn('← Directory','show(6)');placeCamera();return}
 lastLetter=e.group;rememberDirectory();stop();view=6;nav();scrollTo(0,0)
 chapter=e.i===90?record().last:e.i
 playWord(x)
 studioPanel(`<small>${e.chapter} · ${e.kind}</small><h1>${e.word}</h1>${starButton(x)}${x.length>1?tiles(x):''}${explanation(x).map((v,i)=>'<div class=point><b>'+(i+1)+'</b>'+v+'</div>').join('')}${directoryNext(x)}<div id=trybox></div>`,'Directory')
 practiceOptions();autoCoach();voice(label(x))
 $('#below').innerHTML=officialIndex(e.word)+btn('← Directory','show(6)')+' '+btn('Replay','playWord(sequence)')+(e.i===90?'':!unlock(e.i)?'<span class=note>🔒 Pass Chapter '+e.i+' to open this lesson</span>':btn('Open lesson','enter(chapter,sequence)'))
}

// Recall practice is independent of the chapter score and camera checks.
let drill=null
const recallData=()=>record().recall??={stars:{},cards:{},days:{}}
const recallNames=['MIRA','DEV','ANU','JAI','RANI','ZARA','LEO','RIYA','SAM','MAYA','ARUN','NOOR']
function restoreRecall(path,source,lang){
 if(!source)return
 const dst=path.recall??={stars:{},cards:{},days:{}}
 const valid=new Set([...chaptersFor(lang).flatMap(c=>c[2]),...recallNames])
 const today=localDay(),count=n=>Number.isSafeInteger(n)&&n>=0&&n<=1000000
 for(const x of valid){
  if(signInfo(x,lang).needsSignerReview)continue
  if(source.stars?.[x]===true)dst.stars[x]=true
  const c=source.cards?.[x]
  if(c&&count(c.at)&&c.at<=today&&count(c.due)&&c.due<=today+14&&count(c.level)&&c.level<=4&&(!dst.cards[x]||dst.cards[x].at<c.at))dst.cards[x]={at:c.at,due:c.due,level:c.level}
 }
 for(let day=today-6;day<=today;day++){
  const row=source.days?.[day]
  if(row&&count(row.tries)&&count(row.hits)&&row.hits<=row.tries){
   const old=dst.days[day]
   dst.days[day]={...(old?.tries>=row.tries?old:{tries:row.tries,hits:row.hits}),daily:!!old?.daily||row.daily===true}
  }
 }
}
function recallMark(x,ok){
 if(!x||signInfo(x).needsSignerReview)return
 const r=recallData(),today=localDay(),old=r.cards[x]
 const level=ok?Math.min(4,(old?.level||0)+(old?.at===today&&old.level?0:1)):0
 r.cards[x]={level,at:today,due:today+[0,1,3,7,14][level]}
 const row=r.days[today]??={tries:0,hits:0}
 row.tries++;if(ok)row.hits++
 for(const day of Object.keys(r.days))if(+day<today-6)delete r.days[day]
 save()
}
function starButton(x){
 const active=!!recallData().stars[x]
 return '<button class="starSign" aria-pressed="'+active+'" aria-label="Favourite '+esc(label(x))+'" onclick="toggleStar(this,\''+x+'\')">'+(active?'★ Saved':'☆ Save')+'</button>'
}
function toggleStar(button,x){
 const stars=recallData().stars
 if(stars[x])delete stars[x];else stars[x]=true
 save()
 if(view===6&&dirMode==='Saved'&&$('#entries'))listDirectory()
 else button.outerHTML=starButton(x)
}
function reviewSets(){
 const r=recallData(),day=localDay()
 const due=Object.keys(r.cards).filter(x=>r.cards[x].due<=day).sort((a,b)=>r.cards[a].level-r.cards[b].level||r.cards[a].due-r.cards[b].due)
 const saved=Object.keys(r.stars)
 const pool=[...new Set(chapters().slice(0,resumeIndex()+1).flatMap(c=>c[2]).filter(x=>!signInfo(x).needsSignerReview))]
 const shift=day*5%pool.length
 const rotated=pool.slice(shift).concat(pool.slice(0,shift))
 const daily=[...new Set([...due,...rotated.filter(x=>!r.cards[x]),...rotated])].slice(0,5)
 return {daily,due,saved}
}
function reviewHub(){
 window.speechSynthesis?.cancel();pickingScene=false;endChat();stop();cancelAnimationFrame(filmFrame);thumbs?.disconnect();drill=null;view=1;nav();scrollTo(0,0)
 if(typeof history!=='undefined'&&location.hash!=='#review')history.replaceState(null,'','#review')
 const r=recallData(),day=localDay(),sets=reviewSets()
 const week=Array.from({length:7},(_,i)=>r.days[day-6+i]||{tries:0,hits:0})
 const tries=week.reduce((n,v)=>n+v.tries,0),hits=week.reduce((n,v)=>n+v.hits,0),peak=Math.max(1,...week.map(v=>v.tries))
 const bars=week.map((v,i)=>{
  const date=new Date((day-6+i)*86400000).toLocaleDateString('en',{weekday:'short',timeZone:'UTC'})
  return '<div><b>'+v.tries+'</b><span style="height:'+Math.max(3,Math.round(68*v.tries/peak))+'px"></span><small>'+date+'</small></div>'
 }).join('')
 const deck=(key,title,hint)=>'<div class="panel deck"><div class="deckIcon" aria-hidden="true">'+(key==='due'?'↻':'★')+'</div><small>'+sets[key].length+' signs</small><h2>'+title+'</h2><p>'+hint+'</p>'+(sets[key].length?btn('Practise →',"startDrill('"+key+"')",'wide'):key==='saved'?btn('Open directory','show(6)','wide'):btn('Take a test','show(1)','wide'))+'</div>'
 main.innerHTML='<section class=reviewHub><small>'+db.lang+' · Personal practice</small><h1>Review studio</h1><div class="summit dailyFive"><div class="summitCopy"><small>'+(week[6].daily?'✓ Completed today':'Today’s challenge')+'</small><h2>Daily five</h2><p>Read 5 signs. Due signs come first.</p>'+btn(week[6].daily?'Play again':'Start challenge →',"startDrill('daily')",'primary')+'</div>'+summitArt(true)+'</div><div class=deckGrid>'+deck('due','Due for review','Missed signs return now. Correct answers return after 1, 3, 7 and 14 days.')+deck('saved','Favourites','Save signs in the directory to build your own practice set.')+'</div><div class=panel><small>Last 7 days · answers per day</small><h2>'+(tries?hits+' / '+tries+' first try':'Your week')+'</h2><div class=recallChart>'+bars+'</div><p class=note>Includes sign and name tests plus Review studio. Self-checks are excluded.</p></div>'+btn('← Learn','show(0)')+'</section>'
 placeCamera()
}
function startDrill(key){
 const list=reviewSets()[key]
 if(!list?.length)return reviewHub()
 drill={key,list:list.slice(),i:0,hits:0,missed:[],answered:false}
 drillRound()
}
function drillRound(){
 const d=drill,x=d.list[d.i]
 d.answered=false;slow=false;playWord(x)
 const pool=chapters().find(c=>c[2].includes(x))?.[2]||recallNames
 const alternatives=[...new Set([...pool,...alphabet].filter(v=>label(v)!==label(x)&&!signInfo(v).needsSignerReview))]
 d.options=[x]
 while(d.options.length<4){
  const v=alternatives.splice(Math.floor(Math.random()*alternatives.length),1)[0]
  if(!d.options.some(a=>label(a)===label(v)))d.options.splice(Math.floor(Math.random()*(d.options.length+1)),0,v)
 }
 studioPanel('<small>Review · '+(d.i+1)+' / '+d.list.length+'</small><progress value='+d.i+' max='+d.list.length+'></progress><h2>What did you see?</h2><div id=recognise class=deckGrid>'+d.options.map((v,i)=>btn(esc(label(v)),'checkDrill('+i+')')).join('')+'</div><div id=drillHint role=status></div>'+btn('Exit review','reviewHub()','minor'),'Sign challenge')
 scrollTo(0,0)
}
function checkDrill(index){
 const d=drill
 if(!d||d.answered||!d.options[index])return
 d.answered=true
 const x=d.list[d.i],ok=d.options[index]===x
 if(ok)d.hits++;else d.missed.push(x)
 recallMark(x,ok)
 const end=d.i+1===d.list.length
 if(end&&d.key==='daily'){
  recallData().days[localDay()].daily=true
  d.reward=award();save()
 }
 $('#recognise').innerHTML=''
 $('#drillHint').innerHTML='<div class="'+(ok?'good':'warn')+'">'+(ok?'Correct · ':'Answer · ')+esc(label(x))+'</div><p>'+esc(explanation(x).at(-1))+'</p>'+btn(end?'Results':'Next →','nextDrill()','primary wide')+' '+starButton(x)+' '+btn('Slow replay','slow=true;playWord(sequence)')
 slow=!ok;playWord(x)
}
function nextDrill(){
 const d=drill
 if(!d?.answered)return
 if(++d.i<d.list.length)return drillRound()
 stop();cancelAnimationFrame(filmFrame)
 main.innerHTML='<div class="panel center reviewResult"><small>'+db.lang+' · Review complete</small><h1>'+d.hits+' / '+d.list.length+'</h1>'+(d.reward?'<p>Daily practice +'+d.reward+' 💎</p>':'')+(d.missed.length?'<p>Try again · '+d.missed.map(x=>esc(label(x))).join(' · ')+'</p>'+btn('Repeat missed signs','retryDrill()','primary wide'):'<p>All correct! Come back for spaced review.</p>')+btn('Review studio','reviewHub()')+' '+btn('Learn','show(0)')+'</div>'
 placeCamera();scrollTo(0,0)
}
function retryDrill(){
 drill={key:'retry',list:drill.missed,i:0,hits:0,missed:[]}
 drillRound()
}
