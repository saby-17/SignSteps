// Orthographic 3D renderer. Each ellipsoid is ray-cast into a depth buffer.
let image3,depth3
// Coordinates are in the same 600 × 400 space as the wrist rig.
const arrows={
 '+':[[366,83],[315,54],[237,54]],'-':[[380,306],[410,287],[442,310],[418,339],[380,315]],
 '%':[[375,305],[407,282],[449,306],[413,344],[376,320]],
 '!':[[211,116],[228,154],[221,194]],'?':[[260,91],[271,117],[269,144]],
 '^':[[318,259],[360,218],[398,193]],'=':[[366,216],[401,200]],
 '~':[[411,194],[376,243],[326,276]],'@':[[337,248],[380,231]],'#':[[335,66],[381,83]]
}
function motionArrow(g,pts,zoom,ox,oy,d){
 let [x,y]=pts.at(-1),[a,b]=pts.at(-2),r=Math.atan2(y-b,x-a)
 g.save();g.scale(d,d);g.translate(ox,oy);g.scale(zoom,zoom);g.lineCap='round';g.lineJoin='round'
 g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))
 for(let j of [-1,1]){g.moveTo(x,y);g.lineTo(x-14*Math.cos(r+j*.55),y-14*Math.sin(r+j*.55))}
 for(let [w,c] of [[7,'#324349'],[4,'white']]){g.lineWidth=w;g.strokeStyle=c;g.stroke()}
 g.restore()
}
const sin=Math.sin,cos=Math.cos,blend=(a,b,k)=>a+(b-a)*k,lerp3=(a,b,k)=>a.map((x,i)=>blend(x,b[i],k))
function model(c,L,t,time,female,colour,angle,mirror,full,win=0,settle=0,inspect=false){
 const W=c.width,H=c.height,g=c.getContext('2d'),d=W/600
 if(!image3||image3.width!==W||image3.height!==H){image3=g.createImageData(W,H);depth3=new Float32Array(W*H)}
 let rgba=image3.data;rgba.fill(0);depth3.fill(-1e6)
 const dark=0x182846,ink=0x18303f,skin=female?0xb9714e:0xce8058,hair=female?0x211b23:0x20233b,shirt=female?0x8664da:0x1c8888,trim=parseInt(colour.slice(1),16),white=0xfafafa
 let zoom=full||win?1:1.035,ox=300-300*zoom,oy=200-195*zoom
 function ball(x,y,z,rx,ry,rz,col,axis){
  x=(x*zoom+ox)*d;y=(y*zoom+oy)*d;z*=zoom*d;rx*=zoom*d;ry*=zoom*d;rz*=zoom*d
  let a=1/rx**2,b=1/ry**2,e=1/rz**2,f=0,h=0,j=0,ex=rx,ey=ry
  if(axis){
   let [u,v,w]=axis,q=b-a;b=a+q*v*v;e=a+q*w*w;a+=q*u*u;f=q*u*v;h=q*u*w;j=q*v*w
   ex=Math.sqrt(rx**2+(ry**2-rx**2)*u*u);ey=Math.sqrt(rx**2+(ry**2-rx**2)*v*v)
  }
  let r=col>>16,gr=col>>8&255,bl=col&255
  for(let py=Math.max(0,Math.ceil(y-ey));py<=Math.min(H-1,y+ey);py++){
   let Y=py-y
   for(let px=Math.max(0,Math.ceil(x-ex));px<=Math.min(W-1,x+ex);px++){
    let X=px-x,m=h*X+j*Y,dis=m*m-e*(a*X*X+2*f*X*Y+b*Y*Y-1)
    if(dis<0)continue
    let nz=Math.sqrt(dis),Z=(nz-m)/e,i=py*W+px
    if(z+Z<depth3[i])continue
    depth3[i]=z+Z
    let nx=a*X+f*Y+h*Z,ny=f*X+b*Y+j*Z,n=1/Math.sqrt(nx*nx+ny*ny+nz*nz)
    let light=(-.44*nx-.61*ny+.66*nz)*n,shine=Math.max(0,(-.25*nx-.34*ny+.907*nz)*n)
    shine*=shine;shine*=shine;shine*=shine;shine*=shine;shine=shine*shine*16
    let bright=.82+.28*light
    i*=4;rgba[i]=r*bright+shine;rgba[i+1]=gr*bright+shine;rgba[i+2]=bl*bright+shine;rgba[i+3]=255
   }
  }
 }
 function orb(p,r,col){ball(...p,r,r,r,col)}
 function link(A,B,r,col){
  let axis=B.map((x,i)=>x-A[i]),len=Math.hypot(...axis)||.001
  ball(...lerp3(A,B,.5),r,len*.5+r*.59,r,col,axis.map(x=>x/len))
 }
 function chain(pts,r,col){for(let i=0;i<pts.length;i++){orb(pts[i],r*.84,col);if(i)link(pts[i-1],pts[i],r,col)}}
 function arc(x,y,z,sx,sy,start,end,r,col){let arr=[];for(let i=0;i<=12;i++){let a=blend(start,end,i/12);arr.push([x+sx*cos(a),y+sy*sin(a),z])}chain(arr,r,col)}
 function ease(a,b){let k=Math.max(0,Math.min(1,(t-a)/(b-a)));return k*k*(3-2*k)}
 const indian=db.lang==='ISL',digit=/[0-9]/.test(L),customHands=L.startsWith(':')?reelHands(L,t):indian&&!digit?indianHands(L,t):[]
 const raise=ease(0,.29),p=digit?digitPose(+L,t):handPose(L,t),dynamic=!indian&&'JZ'.includes(L),lower=!indian&&'PQ'.includes(L)
 let wrist=[blend(249,lower?132:137,raise),blend(309,lower?146:'GH'.includes(L)?171:267,raise),155]
 let scale=(full?.78:1.04)*(.73+.27*raise)
 if(!indian&&typeof sequence!=='undefined'&&sequence.length>1&&/[1-5]/.test(L))p.az=0; if(indian&&L==='9')wrist[1]-=96*raise; if("GHP".includes(L)){wrist[0]-=raise*66;scale*=1-.14*raise}
 if(dynamic&&L==='Z'){
  let arr=[[206,254],[83,254],[206,347],[83,347]],n=Math.min(p.motion*3,2.99999),idx=Math.floor(n)
  let q=lerp3(arr[idx],arr[idx+1],n-idx)
  wrist[0]+=raise*(q[0]-137);wrist[1]+=raise*(q[1]-267)
 }
 if(dynamic&&L==='J'){wrist[0]+=48-48*raise+18*raise;wrist[1]+=raise*(-28+83*sin(p.motion*2.1))}
 const rot=(pt)=>{
  let [x,y,z]=pt,ay=p.az+angle,ax=p.tilt,r=p.roll-1.95*(1-raise)
  let yy=y*cos(ax)+z*sin(ax),zz=z*cos(ax)-y*sin(ax)
  let xx=x*cos(ay)+zz*sin(ay),depth=zz*cos(ay)-x*sin(ay)
  return [wrist[0]+scale*(xx*cos(r)-yy*sin(r)),wrist[1]+scale*(xx*sin(r)+yy*cos(r)),wrist[2]+scale*depth]
 }
 let pathX=L==='Z'?206+33*scale:120,pathY=L==='Z'?254-197*scale:239-171*scale
 if(dynamic&&t>.45){
  let tip=rot(p.fingers[L==='J'?0:3][3]),m=p.motion,tx=pathX,ty=pathY
  if(L==='J'){
   if(m<=.43)ty+=58*m/.43
   else{let b=(m-.43)/.57,a=1-b;tx+=183*a*b*b+73*b*b*b;ty+=58*a*a*a+339*a*a*b+342*a*b*b+72*b*b*b}
  }else{let n=Math.min(m*3,2.99999),i=Math.floor(n);tx+=[0,-123,0][i]+(n-i)*[-123,123,-123][i];ty+=Math.max(0,Math.min(1,n-1))*93}
  wrist[0]+=(tx-tip[0])*ease(.45,.5);wrist[1]+=(ty-tip[1])*ease(.45,.5)
 }
 if(typeof basics!=='undefined'&&basics[L]){
  const k=ease(.2,.55),m=ease(.50,.97),tap=(1-Math.cos(4*Math.PI*m))*.5
  let type=L==='!'?'S':L==='?'?'U':'B',shape='@#'.includes(L)?digitPose(5,t):handPose(type,t)
  Object.assign(p,shape)
  if('+-%=^'.includes(L)){
   let u=ease(.23,.51),cycle=4*Math.PI*m
   Object.assign(p,handPose(({'+':'B','-':'A','%':'B','=':'W','^':'O'})[L],Math.min(1,t*2.1)))
   scale=.56
   function place(i,x,y){
    let tip=rot(p.fingers[i][3])
    wrist[0]+=u*(x-tip[0]);wrist[1]+=u*(y-tip[1])
   }
   if(L==='+'){p.roll=(1.04-.66*m)*u;p.az=.55*u;place(2,374-121*m,91+22*m);wrist[2]+=m*80}
   if(L==='-'||L==='%'){
    p.roll=1.15*u;p.az=Math.PI*u
    let center=rot([0,-62,0])
    wrist[0]+=u*(421+26*cos(cycle)-center[0]);wrist[1]+=u*(318-24*sin(cycle)-center[1])
   }
   if(L==='='){p.roll=.35*u;p.az=.78*u;place(3,399+22*tap,195+9*(1-tap))}
   if(L==='^'){
    p.az=1.65*u;p.roll=.30*u
    for(let i=0;i<4;i++)p.fingers[i][3]=lerp3(p.fingers[i][3],p.fingers[2][3],.45*u)
    place(2,341+83*m,256-63*m)
   }
  }
  if(L==='!'){p.az=.87*k;p.tilt=tap*1.22;wrist[1]-=45*k}
  if(L==='?'){
   p.az=.96*k;p.roll=.30*k
   for(let i of [2,3]){
    let x=p.fingers[i][0][0]
    p.fingers[i]=[[x,-98,6],[x,-142+27*tap,10+33*tap],[x,-174+59*tap,15+59*tap],[x,-194+85*tap,21+72*tap]]
   }
   p.fingers[4]=[[30,-24,10],[37,-42,44],[23,-60-20*tap,68],[21,-68-30*tap,89]]
  }
  if(L==='~'){
   scale=.79;p.az=Math.PI*k;p.roll=(1.02+.24*m)*k;p.tilt=.25*m
   let tip=rot(p.fingers[2][3])
   wrist[0]+=k*(426-m*67-tip[0]);wrist[1]+=k*(186+m*96-tip[1]);wrist[2]+=m*96
  }
  if(L==='@'||L==='#'){
   scale=.71;p.az=0;p.roll=(L==='#'?-.99:-1.05)*k
   let tip=rot(p.fingers[4][3])
   wrist[0]+=k*(387+16*tap-tip[0]);wrist[1]+=k*((L==='@'?229:78)+8*tap-tip[1])
  }
 }
 let hands=customHands.length?customHands:[{rot,p,wrist,scale}]
 if(customHands.length){wrist=hands[0].wrist}
 
 const shift=(arrows[L]||indian&&L==='I')?-85:0
 hands=hands.map(({rot,wrist,p,scale},i)=>{
  const move=q=>[q[0]+shift*(1-settle)+settle*((i?450:235)-wrist[0]),q[1]+settle*(594-wrist[1]),q[2]]
  return {rot:v=>{
    let q=rot(v)
    if(customHands.length&&angle){
     let dx=q[0]-wrist[0],dz=q[2]-wrist[2]
     q=[wrist[0]+dx*cos(angle)+dz*sin(angle),q[1],wrist[2]+dz*cos(angle)-dx*sin(angle)]
    }
    return move(q)
   },wrist:move(wrist),p,scale}
 })
 // The normal of each palm comes from its local +Z axis before the optional side view.
 if(c.id==='film'&&typeof document!=='undefined'){
  const guide=document.querySelector('#palmGuide')
  if(guide&&view!==1){
   const text=hands.map(({rot},i)=>{
    const o=rot([0,0,0]),v=rot([0,0,10]).map((x,j)=>x-o[j])
    const z=(v[2]*cos(angle)+v[0]*sin(angle))/Math.hypot(...v)
    const facing=z>.53?'Palm to camera':z<-.53?'Palm toward you · back to camera':'Side facing camera'
    return ((i===0)!==mirror?'Right':'Left')+' · '+facing
   }).join(' / ')
   if(t>.44||!guide.textContent){
    const value=(angle?'Side view · ':'')+'Tutor · '+text
    if(guide.textContent!==value)guide.textContent=value
   }
  }
 }
 if(inspect)return hands.map(h=>h.p.fingers.map(f=>f.map(h.rot)))
 const session=typeof live!=='undefined'&&typeof view!=='undefined'&&view===5&&live
 const attentive=session&&session.phase==='listen',rest=settle>=1||attentive||session&&session.phase==='done'&&t===1
 const breath=sin(time*.00165),nod=session&&session.nod?Math.max(0,1-(time-session.nod)/820):0
 const smiles=nod>0||session&&session.phase==='done'
 // A still close-up uses the actual rotated joints, including both hands for ISL.
 const detail=c.id==='film'&&typeof handDetail!=='undefined'&&handDetail&&!win
 if(detail){
  const points=hands.flatMap(({p,rot})=>[...p.fingers.flat().map(rot),rot([0,0,0]),rot([-50,-54,0]),rot([50,-54,0])])
  const xs=points.map(a=>a[0]),ys=points.map(a=>a[1])
  const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys)
  zoom=Math.min(3.25,570/(right-left+64),380/(bottom-top+64))
  ox=300-(left+right)*zoom/2;oy=200-(top+bottom)*zoom/2
 }
 if(rest&&!detail)hands=[]
 if(!detail){
 const expression=typeof chat!=='undefined'&&chat?.scene!=null&&view===7&&playing?chat.expression:''
 const cheerful=[':hello',':bye',':morning',':thanks'].includes(L)||smiles||win||L==='+'||L==='~'||db.mood===1,concern=(L==='-'||L===':sorry')&&!win
 const lift=concern?-.8:cheerful?1:db.mood===2?0:.46
 const cx=348+(attentive?4*sin(time*.002):1.4*breath),cy=147+(expression==='wh'?6*raise:0)+1.8*breath+nod*10*sin(nod*7)-(win?sin(win*Math.PI*3)**2*10:0)+((L==='!'||L===':yes')?5*sin(t*12)*raise:0)
 const cloth=female?0x85776e:trim,shadow=female?0x462638:0x231e29
 ball(cx,392,-28,119,145,79,cloth)
 ball(cx,300,-42,113,46,55,cloth)
 ball(cx,243,-9,34,55,33,skin)
 if(female){
  for(let j=0;j<9;j++){
   let y=284+j*14
   const cut=Math.sqrt(1-((y-392)/145)**2)
   for(let k=-7;k<7;k++){
    const point=i=>[cx+119*cut*i/8,y,-27+79*cut*Math.sqrt(1-(i/8)**2)]
    link(point(k),point(k+1),1.6,0xbaa99a)
   }
  }
  for(let side of [-1,1])link([cx+side*36,251,38],[cx+side*16,292,54],12,0xa8998e)
  link([cx,295,49],[cx,410,54],4,0x655750)
  for(let i=0;i<4;i++)orb([cx,305+28*i,58],4,0xecdac7)
 }else arc(cx,259+breath,26,44,31,0,3.14,6,shirt)
 for(let i=0;i<2;i++){
  let w=hands[i]?.wrist||[i?447:243,460,40],a=[cx+(i?83:-83),299+1.5*breath,-13]
  let elbow=[i?(hands[1]?Math.min(530,w[0]+148):467):rest?231:Math.max(82,w[0]+35),Math.min(410,w[1]+156),45]
  if(L===':name'&&i)elbow=[460,318,110]
  link(a,elbow,34,cloth);orb(a,34,cloth);orb(elbow,25,skin)
  link(elbow,w,20,skin);link(elbow,lerp3(elbow,w,.45),24,skin)
  link(a,lerp3(a,elbow,.66),36,cloth)
  link(lerp3(a,elbow,.54),lerp3(a,elbow,.62),35,female?0xb3a499:shirt)
  if(female){link(elbow,lerp3(elbow,w,.28),28,cloth);link(lerp3(elbow,w,.19),lerp3(elbow,w,.27),29,0xc4b2a1)}
 }
 // Hair behind the head, ears, cheeks and jaw
 ball(cx,cy-15,-20,95,106,88,hair)
 if(female){
  ball(cx,cy+27,-52,105,149,63,hair)
  arc(cx,cy-9,-3,104,111,3.1,6.36,9,0x0f1116)
  for(let side of [-1,1]){
   ball(cx+side*80,cy+91,-29,27,174,34,hair)
   for(let k=0;k<6;k++)link([cx+side*(73+3*k),cy+26,9],[cx+side*(68+5*k),cy+253-5*k,43],11,hair)
   for(let k=0;k<3;k++)link([cx+side*(75+6*k),cy+73,31],[cx+side*(72+7*k),cy+216,53],1,0x47323a)
   ball(cx+side*97,cy+1,24,19,37,24,0x101116)
   ball(cx+side*105,cy+1,35,15,29,17,0x26262a)
   ball(cx+side*108,cy+2,50,5,15,4,trim)
  }
 }
 for(let s of [-1,1]){
  ball(cx+s*77,cy+8,3,16,23,14,skin)
  ball(cx+s*82,cy+9,14,7,13,4,0xb96956)
  
 }
 ball(cx,cy-4,0,82,98,79,skin)
 ball(cx,cy+23,5,female?70:74,74,69,skin)
 for(let s of [-1,1]){
  link([cx+s*55,cy-78,36],[cx+s*79,cy-13,16],14,hair)
  if(female)link([cx+s*86,cy-26,-8],[cx+s*94,cy+106,-24],18,hair)
 }
 for(let i=0;i<5;i++){
  let x=cx+30-i*10,y=cy-90+i*6
  link([x,y,43],[cx-57-i*4,y+19+i*4,40-i*3],19-i*1.5,hair)
 }
 link([cx+22,cy-89,41],[cx+70,cy-55,37],20,hair)
 
 // Hairline, directional highlights and gaze
 for(let j=0;j<3;j++)link([cx+18-j*4,cy-97+j*5,61],[cx-30-j*5,cy-84+j*6,60],1.15,female?0x704563:0x394058)
 if(!female)for(let s of [-1,1])link([cx+s*65,cy-45,30],[cx+s*75,cy-8,27],8,hair)
 const blink=time%4100<145||time%9700<110,look=win?0:attentive?1.7*sin(time*.002):-3.4*raise*(1-ease(.48,.88))

 for(let s of [-1,1]){
  let x=cx+s*32,y=cy+1
  let brow=cy-24+(expression==='wh'?10:expression==='yn'?-7:0)*raise-(L===':how'?8*raise:0)-(session&&session.kind===3&&L==='^'&&!attentive?6:0)-(attentive?5+2*breath:0)-5*Math.sin(t*Math.PI)-(cheerful?3:0)-(db.mood===2?6:0)
  chain([[x-s*15,brow+(expression==='wh'?5:concern?-6:1),78],[x,brow-3,75],[x+s*14,brow+2,66]],3.1,shadow)
  if(blink||win&&win<.7)arc(x,y+5,84,14,7,3.22,6.20,2.3,shadow)
  else{
   ball(x,y-1,73,17,13,7,shadow)
   ball(x,y+1,75,16,12,7,white)
   ball(x+look,y,80,10,11,4,shadow)
   ball(x+look,y+1,83,8,9,3,0x805033)
   ball(x+look,y,86,6,7,2,0x1c1620)
   orb([x+look-3,y-4,89],2.9,white);orb([x+look+3,y+3,89],1.4,white)
   if(female)link([x+s*12,y-6,77],[x+s*19,y-9,74],1.8,shadow)
  }
 }
 ball(cx,cy+15,74,8,13,7,skin)
 ball(cx,cy+23,78,10,7,8,skin)
 for(let s of [-1,1]){
  ball(cx+s*5,cy+27,83,2,1.1,1,0x995645)
  for(let j=0;j<3;j++)orb([cx+s*(35+j*5),cy+21+sin(j*4)*2,70-j*3],1.05,female?0xb46f5a:0x95523a)
 }
 let lip=[]
 for(let j=-10;j<=10;j++){let u=j/10;lip.push([cx+u*(cheerful?24:19),cy+47+(lift+.055*breath)*(5-12*u*u),74-4*u*u])}
 chain(lip,2.3,0x802f3a)
 if(cheerful&&!concern){ball(cx,cy+46,74,18,8,3,0x782834);ball(cx,cy+43,77,16,4,2,white)}
 }
 for(let {rot,scale,p} of hands){
 if(detail)link(rot([0,0,0]),rot([0,52,0]),scale*22,skin)
 // Palm volumes with articulated phalanges
 for(let x=-29;x<=31;x+=12)link(rot([x*.6,-17,0]),rot([x,-90,0]),scale*19,skin)
 link(rot([0,0,0]),rot([0,-87,0]),23*scale,skin);ball(...rot([0,-50,0]),scale*38,scale*36,scale*21,skin)
 // Creases are on the inside of the palm. The depth buffer hides them on the reverse.
 for(let path of [[[-28,-69,16],[-12,-62,21],[4,-61,21],[24,-66,19]],[[-19,-47,20],[-3,-52,23],[14,-47,21],[23,-34,19],[20,-24,19]]])
  chain(path.map(rot),1.65*scale,female?0x8c4e37:0xa2533c)
 for(let i=0;i<5;i++){
  let arr=p.fingers[i].map(rot),r=(i===4?12.7:i===0?10:10.9)*scale
  for(let j=1;j<4;j++){
   let radius=r*(1-(j-1)*.055)
   if(j===3&&i<4){
    const a=p.fingers[i][2],b=p.fingers[i][3],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dy,dz)||1
    const nail=u=>{const q=lerp3(a,b,u);q[1]-=dz/len*8;q[2]+=dy/len*8;return rot(q)}
    link(nail(.38),nail(.95),5.9*scale,0xf0b496)
   }
   link(arr[j-1],arr[j],radius,skin);orb(arr[j-1],radius*.94,skin);orb(arr[j],radius*.91,skin)
  }
 }
 }
 g.clearRect(0,0,W,H);g.putImageData(image3,0,0)
 if(!detail&&arrows[L]&&!rest&&!win&&t>.35&&W>220)motionArrow(g,arrows[L],zoom,ox+shift*zoom,oy,d)
 if(!detail&&dynamic&&!win&&!rest&&W>220){
  let x=pathX,y=pathY
  motionArrow(g,L==='Z'?[[x,y],[x-123,y],[x,y+93],[x-123,y+93]]:[[x,y],[x,y+60],[x+8,y+90],[x+31,y+106],[x+57,y+97],[x+73,y+72]],zoom,ox,oy,d)
 }
 c.style.transform=mirror?'scaleX(-1)':''
}
