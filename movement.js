// The local ONNX adapter scores the individual frames. Temporal rules score
// the path independently. A static network prediction alone can never pass.
const MOTION_MODEL='sid220/asl-now-fingerspelling'
const movement=(()=>{
 const registry=new Map(),frames=[]
 let last=null,state='idle',session,loading,generation=0,pending=false,hints={}
 const clamp=n=>Math.max(0,Math.min(1,n))
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
 function register(name,recogniser){registry.set(name,recogniser)}
 function reset(){frames.length=0;last=null;generation++;hints={}}
 function push(points,time,hand,aspect=1,face=null){
  if(!points||points.length!==21||points.some(p=>!Number.isFinite(p.x+p.y+(p.z??0)))){reset();return}
  const wrist=points[0],prev=frames.at(-1)
  const size=Math.max(dist(wrist,points[9]),dist(points[5],points[17]))
  if(size<.02){reset();return}
  if(prev&&(time<=prev.t||time-prev.t>400||dist(prev.wrist,wrist)>size*2.4))reset()
  if(frames.length&&time-frames.at(-1).t<38)return
  const sign=frames[0]?.sign??(hand?hand==='Left'?-1:1:points[5].x>=points[17].x?1:-1)
  const p=points.map(v=>({x:sign*(v.x-wrist.x)/size,y:(v.y-wrist.y)/(size*aspect),z:((v.z||0)-(wrist.z||0))/size}))
  frames.push({t:time,p,wrist,size,sign,aspect,raw:points,face})
  if(frames.length>30)frames.shift()
  if(session&&!pending&&frames.length>=5&&time-(hints.time||-Infinity)>170)infer(time)
  last=null
  if(frames.length<6||time-frames[0].t<240)return
  for(let [label,recogniser] of registry){
   if(prompted.has(label))continue
   const confidence=clamp(recogniser(frames,hints))
   if(confidence>0&&(!last||confidence>last.confidence))last={label,confidence}
  }
 }
 async function infer(time){
  const key=generation;pending=true
  try{
   const batch=frames.slice(-14),values=new Float32Array(batch.flatMap(f=>f.raw.flatMap(p=>[f.sign<0?1-p.x:p.x,p.y,p.z||0])))
   const out=await session.run({landmarks:new ort.Tensor('float32',values,[batch.length,21,3])})
   if(key!==generation)return
   const scores=out.letters.data
   const mean=indices=>indices.reduce((sum,i)=>sum+scores.reduce((a,v,j)=>a+(j%26===i?v:0),0),0)/batch.length
   const average=Array.from({length:26},(_,i)=>mean([i]))
   const best=Math.max(...average)
   hints={time,J:mean([8,9]),Z:mean([3,25]),letter:best>=.91?String.fromCharCode(65+average.indexOf(best)):null}
  }catch{state='fallback';session=null}finally{pending=false}
 }
 async function load(){
  if(loading)return loading
  state='loading'
  loading=(async()=>{
   try{
    const local='vendor/ort/',cdn='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.17.3/dist/'
    const script=src=>new Promise((ok,fail)=>{let el=document.createElement('script');el.src=src;el.onload=ok;el.onerror=fail;document.head.append(el)})
    let base=local
    try{await script(local+'ort.wasm.min.js')}catch{base=cdn;await script(cdn+'ort.wasm.min.js')}
    ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths=base
    session=await ort.InferenceSession.create('vendor/model/'+MOTION_MODEL.split('/').pop()+'.onnx',{executionProviders:['wasm']})
    state='ready'
   }catch{state='fallback'}
  })()
  return loading
 }
 // Keep translation separately from wrist-local joint coordinates.
 function trajectory(list,i){
  let first=list[0],s=first.size
  return list.map(f=>[(f.raw[i].x-first.raw[i].x)*f.sign/s,(f.raw[i].y-first.raw[i].y)/(s*f.aspect)])
 }
 function similarity(path,pattern){
  const span=(a,i)=>Math.max(...a.map(p=>p[i]))-Math.min(...a.map(p=>p[i]))
  const sx=span(path,0),sy=span(path,1)
  if(sx<.46||sy<.43)return 0
  let lengths=[0]
  for(let j=1;j<path.length;j++)lengths.push(lengths[j-1]+Math.hypot(path[j][0]-path[j-1][0],path[j][1]-path[j-1][1]))
  if(lengths.at(-1)>5*(sx+sy))return 0
  let error=0
  pattern.forEach(([x,y],i)=>{
   let k=i*lengths.at(-1)/(pattern.length-1),j=Math.max(1,lengths.findIndex(v=>v>=k)),t=(k-lengths[j-1])/(lengths[j]-lengths[j-1]||1)
   let at=b=>(path[j-1][b]*(1-t)+path[j][b]*t)
   error+=Math.hypot(at(0)/sx-x,at(1)/sy-y)
  })
  return clamp(1-error/pattern.length*1.5)
 }
 const patterns={Z:[[0,0],[-.5,0],[-1,0],[-.5,.5],[0,1],[-.5,1],[-1,1]],J:[[0,0],[0,.25],[0,.52],[0,.79],[.2,.98],[.56,1],[.85,.88],[1,.66]]}
 for(let key of ['J','Z'])register(key,(list,h)=>{
  const i=key==='J'?20:8
  let best=0
  for(let offset=0;offset<=list.length-6;offset+=2){
   let chunk=list.slice(offset)
   if(chunk.at(-1).t-chunk[0].t<240)continue
   let valid=chunk.filter(({p})=>dist(p[i],p[0])>dist(p[i-2],p[0])*1.08&&dist(p[12],p[0])<dist(p[10],p[0])*1.19).length
   if(valid<chunk.length*.55)continue
   best=Math.max(best,similarity(trajectory(chunk,i),patterns[key]))
  }
  return best*(h[key]==null?1:.90+.10*h[key])
 })
 function cycle(list,key,amp){
  let lo=Infinity,hi=-Infinity
  for(let f of list){
   let v=key(f)
   if(v==null){lo=Infinity;hi=-Infinity;continue}
   lo=Math.min(lo,v)
   if(v-lo>=amp)hi=Math.max(hi,v)
   if(hi-v>=amp*.65)return clamp(.7+(hi-v-amp*.65)*.9)
  }
  return 0
 }
 const raised=(p,i)=>dist(p[i],p[0])>dist(p[i-2],p[0])*1.14
 const fingers=p=>[8,12,16,20].map(i=>raised(p,i))
 register('YES',a=>cycle(a,({p})=>fingers(p).every(x=>!x)&&dist(p[4],p[9])<1.25?p[9].y:null,.26))
 register('NO',a=>cycle(a,({p})=>!raised(p,16)&&!raised(p,20)&&dist(p[8],p[12])<.63?-Math.max(dist(p[8],p[4]),dist(p[12],p[4])):null,.5))
 function byFace(list,eat){
  const f=list.at(-1),face=f.face
  if(!face)return 0
  const usable=({p})=>eat?[8,12,16,20].every(i=>dist(p[4],p[i])<.95):fingers(p).every(Boolean)&&dist(p[8],p[20])<1.65
  if(!usable(f))return 0
  const metric=v=>eat?Math.hypot(v.raw[8].x-face.x,(v.raw[8].y-face.y)/v.aspect)/face.size:Math.abs(v.raw[12].x-face.x)/face.size
  const end=metric(f)
  if(eat?end>.32:end<.85)return 0
  let distance=0
  for(let v of list)if(f.t-v.t>180&&usable(v)){
   let start=metric(v)
   if(eat?start>.57:start<.85&&Math.abs(v.raw[12].y-face.top)<face.size*.45*v.aspect)distance=Math.max(distance,eat?start-end:end-start)
  }
  return clamp(distance/(eat?.52:.68))
 }
 register('HELLO',list=>byFace(list,false))
 register('EAT',list=>byFace(list,true))
 // Camera-space proxies for contact. Only used for prompted practice.
 function wordMotion(list,name){
  const end=list.at(-1),face=end.face
  if(!face)return 0
  const xy=(f,i)=>[(f.raw[i].x-face.x)/face.size,(f.raw[i].y-face.y)/(f.aspect*face.size)]
  const circle=name==='SORRY'||name==='PLEASE',water=name==='WATER',thanks=name==='THANK YOU'
  const i=circle?9:water?8:thanks?12:4
  const target=name==='DAD'?(face.top-face.y)/(end.aspect*face.size)+.08:name==='MOM'?.21:0
  let path=[]
  for(const f of list){
   const p=f.p,mask=fingers(p).map(Number).join(''),[x,y]=xy(f,i)
   const valid=name==='SORRY'?mask==='0000'&&dist(p[4],p[5])<.95:water?mask==='1110'&&dist(p[8],p[16])>.38:
    mask==='1111'&&(circle||thanks?dist(p[8],p[20])<1.5:dist(p[8],p[20])>.78&&dist(p[4],p[5])>.47)
   if(!valid||!f.face||circle&&(Math.abs(x)>.95||y<.45||y>2.3)){path=[];continue}
   path.push({x,y,d:Math.hypot(x,y-target),t:f.t})
  }
  if(path.length<6||end.t-path[0].t<230)return 0
  const last=path.at(-1)
  if(circle){
   const mid=k=>(Math.min(...path.map(v=>v[k]))+Math.max(...path.map(v=>v[k])))/2
   const cx=mid('x'),cy=mid('y')
   let angle=0,prev
   for(const v of path){
    if(Math.hypot(v.x-cx,v.y-cy)<.085)return 0
    const a=Math.atan2(v.y-cy,v.x-cx)
    if(prev!=null)angle+=Math.atan2(Math.sin(a-prev),Math.cos(a-prev))
    prev=a
   }
   return clamp(Math.abs(angle)/(2*Math.PI))
  }
  if(thanks)return path.some(v=>v.d<.33&&last.y-v.y>.23&&last.d-v.d>.32&&last.t-v.t>180)?.82:0
  if(last.d>.32)return 0
  let taps=0,away=false
  for(const v of path){
   if(v.d>.33)away=true
   if(away&&v.d<.26){taps++;away=false}
  }
  return taps>=(water?2:1)?.84:0
 }
 const prompted=new Set(['SORRY','PLEASE','WATER','THANK YOU','MOM','DAD'])
 for(const name of prompted)register(name,list=>wordMotion(list,name))
 return {practice:name=>prompted.has(name)?(frames.length>=6?wordMotion(frames,name):0):last?.label===name?last.confidence:0,register,push,letter:now=>now-hints.time<260?hints.letter:null,result:()=>last,reset,load,has:name=>registry.has(name),get state(){return state}}
})()
if(typeof module!=='undefined')module.exports=movement
function motionLesson(){return view!==5&&sequence.length===1&&moving(sequence)}
function canMove(){return motionLesson()&&movement.has(label(sequence))}
function motionHint(){
 return !canMove()?'Watch and copy · live framing, self-checked movement.':'Trace the movement in one smooth action. Match threshold 70%.'
}
function needsAnchor(k){return '+^-%=~@#'.includes(k)||db.lang==='ISL'&&k==='I'}
function motionCoach(hands,msg,w,h,face){
 const k=sequence[coachStep],target=label(k),bar=$('#confidence')||$('#hold')
 if(!movement.has(target)||needsAnchor(k)&&!faceFinder)return guideReview(hands,w,h,msg,true)
 const score=hands.length===1&&(!needsAnchor(k)||face)?movement.practice(target):0
 if(bar)bar.value=Math.floor(score*100)
 msg.dataset.state=score>=.7?'hold':'info'
 msg.textContent=target+' · '+(hands.length!==1?'Show one hand.':needsAnchor(k)&&!face?'Keep your face and hand in view.':Math.floor(score*100)+'% motion match · '+explanation(k)[2])
 if(score>=.7)return advanceCheck(msg)
 return false
}
