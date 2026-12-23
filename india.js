// Original pose studies based on ISLRTC bilingual alphabet and digit posters.
const indiaTips=`Make two loose fists.|Extend both thumbs diagonally inwards.|Touch the tips of your thumbs.
Curve both hands into small rings.|Turn the rings toward one another.|Bring the fingertips together in the middle.
Turn one hand sideways.|Curve your fingers above your thumb.|Leave an open gap like a C.
Point one index finger straight up.|Curve the other hand around it.|Touch the upright finger at the top and lower down.
Point one index up at a slant.|Extend the other index toward it.|Meet at the tips, making a peaked roof.
Extend two fingers together on each hand.|Point the pairs toward one another.|Overlap the two pairs at an angle.
Make two closed fists.|Place one above the other.|Rest the upper fist on the lower one.
Raise one open palm.|Flatten the opposite hand.|Lay it across the first hand at an angle.
Extend your index finger.|Move it toward your face.|Point beside the cheek below the eye.
Extend the index and middle fingers sideways, thumb up.|Point your other index toward them.|Touch the top finger with that index.
Hold one index upright.|Bend the other index into a hook.|Rest the bend against the upright finger.
Extend your index up.|Stretch your thumb out to the side.|Keep the other three fingers closed.
Hold one palm open.|Extend three fingers on your other hand.|Lay the three fingers across your palm.
Hold one palm open.|Extend two fingers on your other hand.|Lay the two fingers across your palm.
Round your fingers together.|Bring the thumb up to meet the tips.|Leave a round opening.
Raise one index finger.|Make a small circle with the other thumb and index.|Touch the circle to the side of the raised fingertip.
Make a ring with thumb and index.|Point the other index upward.|Bring the fingertip to the ring from below.
Hold one palm open.|Curve the other index finger like a hook.|Touch the hook to the lower palm.
Close both hands except the little fingers.|Bend both little fingers.|Hook them together.
Point one index up.|Extend the other index sideways.|Touch across the tip to form a T.
Raise your index and thumb.|Keep a space between them.|Fold the other fingers in.
Raise your index and middle fingers.|Spread them into a V.|Keep the other fingers folded.
Open both hands.|Angle the fingers toward each other.|Interlace the fingers.
Point both index fingers diagonally inward.|Cross them near the upper joints.|Keep the remaining fingers closed.
Spread the thumb and index of one hand.|Bring the other index across the gap.|Form the fork of a Y.
Hold one flat hand upright, edge on.|Flatten the other hand horizontally.|Touch its fingertips to the middle of the upright hand.`.split('\n').map(x=>x.split('|'))
const digitTips={
 ISL:['Round the fingers to meet the thumb','Raise the index finger','Spread the index and middle fingers','Extend index, middle and ring fingers','Raise four fingers with the thumb folded in','Spread all five digits','Raise the little finger and curl the rest','Hook the index over the closed fingers','Extend thumb, index and middle fingers','Turn a fist sideways and point the thumb down'],
 ASL:['Make an O with the fingers and thumb','Raise your index finger','Raise index and middle fingers in a V','Extend thumb, index and middle fingers','Extend four fingers with thumb tucked','Spread all five digits','Touch thumb to little finger','Touch thumb to ring finger','Touch thumb to middle finger','Touch thumb to index finger']}
function digitPose(n,t){
 const isl=db.lang==='ISL',L=(isl?'OZVWBBIXKA':'OZVKBBBBBF')[n],p=handPose(L,t),k=Math.min(1,Math.max(0,(t-.3)/.48))
 if(n===0)return p; if(isl&&n===9)p.fingers[4]=handPose('L',t).fingers[4]
 p.roll=isl&&n===9?k*1.57:0
 p.az=!isl&&n<=5?Math.PI*k:0
 if(n===5||n===4||n===3||isl&&n===8||!isl&&n>=6){
  let three=(!isl&&n===3)||(isl&&n===8)
  if(three)p.fingers=handPose('V',t).fingers
  if(n===5||three)p.fingers[4]=handPose('L',t).fingers[4]
  if(n===5||n===4||!isl&&n>=6)for(let i=0;i<4;i++)for(let j=1;j<=3;j++)p.fingers[i][j][0]+=(i-1.5)*j*5*k
  if(!isl&&n>=6){
   let i=n-6,base=p.fingers[i][0],x=base[0]
   p.fingers[i]=[base,...[[x,-133,38],[x,-113,70],[x,-90,79]].map((v,j)=>lerp3(p.fingers[i][j+1],v,k))]
   p.fingers[4]=[[32,-24,10],[36,-43,41],[(x+36)/2,-58,65],[x,-74,78]]
  }
 }
 return p
}
// Placement uses the point of contact as an anchor for two hands.
function indianHands(L,t){
 let f=Math.min(1,Math.max(0,(t-.13)/.8));f=f*f*(3-2*f)
 let hands=[]
 function hand(x,y,pattern,deg=0,mirror=1,size=.72,anchor=3,depth=0,yaw=0){
  let p=handPose(({fist:'S',flat:'B',palm:'B',one:'Z',two:'U',three:'W',ring:'O',hook:'X',little:'I',wide:'L',thumb:'A',circle:'F',fork:'V',pair:'U',edge:'B',curl:'S'})[pattern],t)
  if(pattern==='ring'&&L==='D')p.fingers[4]=[[32,-24,10],[39,-39,42],[36,-39,70],[25,-42,101]]
  if(pattern==='wide'&&L==='U')p.fingers[4]=[[33,-24,10],[52,-72,10],[69,-114,14],[78,-161,12]]
  if(pattern==='circle')for(let i=0;i<3;i++)p.fingers[i]=handPose('S',t).fingers[i]
  if(pattern==='three')for(let j=1;j<=3;j++)for(let i=1;i<=3;i++)p.fingers[i][j][0]=p.fingers[i][0][0]
  if(pattern==='thumb')p.fingers[4]=[[30,-24,10],[55,-53,13],[76,-81,14],[95,-106,17]]
  if(pattern==='curl')p.fingers[0]=[[-33,-95,6],[-38,-137,10],[-13,-146,18],[3,-131,20]]
  if(pattern==='palm'||pattern==='pair')p.fingers[4]=handPose('L',t).fingers[4]
  if(pattern==='circle')p.fingers[4]=[[32,-24,10],[50,-53,30],[52,-81,43],[34,-90,58]]
  let theta=deg*Math.PI/180
  function local([a,b,c]){let v=(a*cos(yaw)+c*sin(yaw))*mirror;return [size*(v*cos(theta)-b*sin(theta)),size*(v*sin(theta)+b*cos(theta)),size*(c*cos(yaw)-a*sin(yaw))]}
  let tip=local(Array.isArray(anchor)?anchor:p.fingers[anchor][3])
  let target=[x-tip[0],y-tip[1],185+depth-tip[2]]
  let origin=lerp3([hands.length?292:89,355,137],target,f)
  let rot=q=>local(q).map((v,i)=>origin[i]+v)
  hands.push({rot,p,wrist:origin,scale:size})
 }
 let m=[0,-54,0]
 switch(L){
 case 'A':hand(154,135,'thumb',0,1,.75,4);hand(166,135,'thumb',0,-1,.75,4);break
 case 'B':hand(156,163,'ring',30,1,.72,2,0,1.3);hand(164,163,'ring',-30,-1,.72,2,0,1.3);break
 case 'D':hand(124,106,'one');hand(135,105,'ring',0,1,.83,2,18,-1.49);break
 case 'E':hand(154,100,'one',32);hand(166,100,'one',-49,-1);break
 case 'F':hand(187,137,'two',58,1,.81,3,0,2.9);hand(134,132,'two',-48,-1,.81,3,24,2.9);break
 case 'G':hand(155,209,'fist',65,1,.78,m);hand(155,132,'fist',-64,-1,.78,m);break
 case 'H':hand(127,187,'palm',20,1,.75,m,0,3.14);hand(124,132,'flat',-53,-1,.75,2,32,3.14);break
 case 'I':hand(349,168,'one',49,1,.95,3,0,1);break
 case 'J':hand(208,147,'pair',73,1,.66,3,0,3.14);hand(174,139,'one',-42,-1,.7,3,22);break
 case 'K':hand(130,122,'one');hand(140,171,'hook',-141,-1,.69,3,30,.8);break
 case 'M':case 'N':case 'R':hand(157,184,'palm',15,1,.83,m,0,3.14);hand(145,L==='R'?199:166,L==='M'?'three':L==='N'?'two':'hook',-55,-1,.78,3,41,2.8);break
 case 'P':hand(114,117,'one');hand(129,115,'circle',-28,-1,.82,3,20,-.25);break
 case 'Q':hand(156,142,'circle',40,1,.77,3,0,.5);hand(161,148,'one',-14,-1,.7,3,32);break
 case 'S':hand(150,164,'curl',23,1,.71,0);hand(164,158,'curl',-156,-1,.71,0,21);break
 case 'T':hand(133,130,'one');hand(96,120,'one',-90,-1,.76,3,13);break
 case 'U':hand(157,173,'wide',8,-1,.95,m);break
 case 'W':hand(209,118,'palm',51,1,.83,2,0,2.9);hand(109,118,'palm',-51,-1,.83,2,12,2.9);break
 case 'X':hand(186,116,'one',46);hand(134,116,'one',-46,-1,.72,3,20);break
 case 'Y':hand(158,214,'wide',-33,1,.79,m,0,0);hand(173,123,'one',-36,-1,.79,3,20);break
 case 'Z':hand(111,166,'edge',0,1,.85,m,0,1.55);hand(123,152,'flat',-90,-1,.75,2,12,1.45);break
 }
 return hands
}

// Standalone ISL phrase studies. Coordinates target the tutor's face and torso.
// Reference guides: https://usesignify.org/learn/basics and /learn/phrases
function reelHands(code,t){
 const hands=[],smooth=(a,b)=>{const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)}
 const up=smooth(0,.34),go=smooth(.4,.91),wave=sin(go*4*Math.PI)
 function add(side,pose,x,y,yaw,roll=0,pitch=0,z=135,anchor=null){
  const p=handPose(pose==='spread'?'B':pose,1),scale=.56
  if(pose==='spread'){
   p.fingers[4]=handPose('L',1).fingers[4]
   for(let i=0;i<4;i++)for(let j=1;j<=3;j++)p.fingers[i][j][0]+=(i-1.5)*j*6
  }
  if(code===':sorry')for(let i=0;i<3;i++)p.fingers[i]=handPose('S',1).fingers[i]
  if(code===':morning'){
   const closed=handPose('S',1)
   p.fingers=p.fingers.map((f,i)=>f.map((v,j)=>lerp3(closed.fingers[i][j],v,smooth(.53,.84))))
  }
  if(code===':help'&&side===1)p.fingers[4]=[[30,-24,10],[52,-69,12],[59,-110,14],[56,-159,15]]
  if(code===':how'){
   const index=handPose('Z',1),thumb=[[30,-24,10],[56,-65,13],[63,-111,15],[62,-156,14]]
   p.fingers[4]=thumb
   if(side===1)p.fingers=p.fingers.map((f,i)=>f.map((v,j)=>lerp3(index.fingers[i][j],v,go)))
  }
  function local([a,b,c]){
   let v=b*cos(pitch)+c*sin(pitch),w=c*cos(pitch)-b*sin(pitch)
   if(code===':aslHow'){
    // Roll both curved hands about the forearm axis.
    const rollAngle=Math.PI*(go-.5)
    const depth=w*cos(rollAngle)-a*sin(rollAngle)
    a=a*cos(rollAngle)+w*sin(rollAngle);w=depth
   }
   let u=a*cos(yaw)+w*sin(yaw)
   return [side*(u*cos(roll)-v*sin(roll))*scale,(u*sin(roll)+v*cos(roll))*scale,(w*cos(yaw)-a*sin(yaw))*scale]
  }
  const tip=anchor==null?[0,0,0]:local(p.fingers[anchor][3])
  const wrist=lerp3([348-side*105,466,90],[x-tip[0],y-tip[1],z-tip[2]],side===-1&&code===':how'?go:up)
  hands.push({p,scale,wrist,rot:q=>local(q).map((v,i)=>v+wrist[i])})
 }
 switch(code){
 // Conversation-only poses. ASL and ISL use different forms of HOW, NAME and FINISH.
 case ':you':add(1,'Z',287+17*go,290,0,.1,1.08+.33*go,140+66*go);break
 case ':my':add(1,'B',250+20*go,333,Math.PI,1.29,0,131-40*go);break
 case ':aslHow':for(let s of [1,-1])add(s,'C',348-s*77,295,1.62,1.5,0,152);break
 case ':aslName':add(1,'U',257,275-27*(1-cos(go*4*Math.PI))/2,1.42,1.88,0,156);add(-1,'U',414,306,1.42,1.04,0,141);break
 case ':aslFinish':for(let s of [1,-1])add(s,'spread',348-s*80,309,Math.PI*(1-go),-.17);break
 case ':aslFine':add(1,'spread',344-12*sin(go*Math.PI),293,1.38,.85,0,112,4);break
 case ':welcome':for(let s of [1,-1])add(s,'B',348-s*(93-40*go),302+16*s-26*go,0,.14,-1.25+.38*go,204-95*go+s*25);break
 case ':night':add(1,'C',218,376-165*go,2.45,.22);break
 case ':help':add(1,'S',320,321-84*go,0,-.4);add(-1,'B',398,334-84*go,-1.57,1.57,0);break
 case ':food':add(1,'O',302+40*go,314-119*go,1.48,.59,0,136,3);break
 case ':wait':add(1,'B',210,299-44*go,1.31);break
 case ':again':add(1,'Z',216,305-60*go,0);break
 case ':understand':add(1,'Z',230+48*go,170-62*go,.44,.6,0,112,3);break
 case ':finish':for(let s of [1,-1])add(s,'B',348-s*(12+152*go),295+s*16,1.57,1.57,0,164+s*26);break
 case ':name':add(1,'B',346+80*go,277+42*go,1.06,1.38,0,154,2);add(-1,'B',321,318,1.51,1.57);break
 case ':hello':add(1,'B',275-118*go,98+32*go,.64,1.12-.75*go,.1,132+58*go,2);break
 case ':palms':for(let s of [1,-1])add(s,'B',348-s*(14+32*(1-go)),357,1.56);break
 case ':thanks':add(1,'B',343-72*go,217+70*go,Math.PI,.8,.16+.76*go,124+96*go,2);break
 case ':sorry':for(let s of [1,-1])add(s,'F',348-s*(93+16*go),190+168*go,1.4,.25,0,105,3);break
 case ':yes':add(1,'S',207,252,.85,0,1.27*(1-cos(4*Math.PI*go))/2);break
 case ':bye':add(1,'spread',193,193,0,wave*.39);break
 case ':morning':add(1,'spread',192,355-177*go,0,-.15+.15*go);break
 case ':excuse':add(1,'O',334,328-103*go,1.52,.55,0,154,3);break
 case ':how':add(1,'S',272,301,0,-.36*go,1.12*(1-go),186);add(-1,'S',424,301,0,-.36);break
 }
 return hands
}
