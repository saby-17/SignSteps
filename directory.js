let thumbs,dirSearch='',dirMode='All',lastLetter=''
const filters=['All','Practised','Not yet','Moving']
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
 main.innerHTML=`<small>${course()}</small><h1>Sign directory</h1>${islLink()+officialIndex()}<input id=search type=search aria-label="Search signs" placeholder="Search words, letters or digits" value="${esc(dirSearch)}"><div id=filters class=buttons></div><div id=az></div><div id=entries></div>`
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
 return !block.length?'':'<section id="group-'+k+'"><h2>'+k+'</h2>'+block.map(e=>`<article class=entry><div><strong>${e.word} ${e.done?'<sup>✓</sup>':''}</strong> <small>${e.needsSignerReview?'Needs review by a signer':e.motion?'Moving':''}</small><p>${e.chapter} · ${e.kind}</p><div class=previews>${e.needsSignerReview?"":[...e.x].map(s=>'<figure><canvas width=144 height=96 data-sign="'+s+'"></canvas><figcaption>'+label(s)+'</figcaption></figure>').join('')}</div></div>${btn('Play ▶',"openEntry('"+e.x+"')",'primary')}</article>`).join('')+'</section>'
 }).join('')||'<div class=panel>No signs found. Try a different search or filter.</div>'
 const draw=c=>model(c,c.dataset.sign,.91,720,!db.avatar,palette[db.tone],0,false,false)
 if(typeof IntersectionObserver==='function')thumbs=new IntersectionObserver(changes=>changes.forEach(e=>{if(e.isIntersecting){draw(e.target);thumbs.unobserve(e.target)}}))
 document.querySelectorAll('[data-sign]').forEach(c=>thumbs?thumbs.observe(c):draw(c))
}
function filteredEntries(){
 return directoryData().filter(e=>e.word.includes(dirSearch.trim().toUpperCase())&&[true,e.done,!e.done,e.motion][filters.indexOf(dirMode)])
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
 studioPanel(`<small>${e.chapter} · ${e.kind}</small><h1>${e.word}</h1>${x.length>1?tiles(x):''}${explanation(x).map((v,i)=>'<div class=point><b>'+(i+1)+'</b>'+v+'</div>').join('')}${directoryNext(x)}<div id=trybox></div>`,'Directory')
 practiceOptions();autoCoach();voice(label(x))
 $('#below').innerHTML=officialIndex(e.word)+btn('← Directory','show(6)')+' '+btn('Replay','playWord(sequence)')+(e.i===90?'':!unlock(e.i)?'<span class=note>🔒 Pass Chapter '+e.i+' to open this lesson</span>':btn('Open lesson','enter(chapter,sequence)'))
}
