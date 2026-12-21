const alphabet=Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZ")
const cues=`Raise your hand, palm facing out.|Curl four fingers into a fist.|Rest the thumb at the side of the index finger.
Raise your hand, palm facing out.|Hold four fingers straight and together.|Fold your thumb across your palm.
Turn your hand to show its curved edge.|Curve all four fingers together.|Curve the thumb below them. Keep a C-shaped gap.
Lift your index finger straight up.|Round the other three fingers inward.|Touch the middle fingertip to the thumb.
Raise your palm and bend your fingers.|Curl the tips toward your palm.|Fold the thumb under the bent fingertips.
Face your palm outward.|Extend the middle, ring and little fingers.|Touch the index tip to your thumb to make a small ring.
Turn your hand sideways, palm toward you.|Point your index across your body. Fold the other fingers.|Extend the thumb parallel to your index, leaving a small gap.
Turn your wrist sideways.|Point your index and middle fingers across your body together.|Tuck your thumb against the folded fingers.
Face your palm outward.|Curl your index, middle and ring fingers. Raise the little finger.|Rest your thumb across the folded fingers.
Start with the little finger raised, as in I.|Sweep the tip down, turning your wrist.|Hook inward and up to finish the J.
Lift your index and middle fingers.|Keep the index up and angle the middle finger forward.|Place your thumb between them against the middle finger.
Face your palm outward.|Point your index finger up. Fold the other three.|Stretch your thumb to the side at a right angle.
Start with an open palm.|Lay your thumb beneath the first three fingers.|Fold them over it. Thumb tip peeks out between ring and little fingers.
Start with an open palm.|Lay your thumb beneath the first two fingers.|Fold them over it. Thumb tip peeks out between middle and ring fingers.
Turn your hand to show its curved edge.|Round all four fingers together.|Meet your fingertips with your thumb to close the O.
Begin with the two raised fingers of K.|Place your thumb against the middle finger.|Rotate down so your middle finger points down and index points forward.
Start with the index and thumb of G.|Fold your other three fingers.|Turn your wrist until your index and thumb point down.
Raise your index and middle fingers.|Cross the middle finger behind the index.|Hold your ring and little fingers down with your thumb.
Face your palm outward.|Make a fist with all four fingers.|Wrap the thumb across the front, unlike A.
Start with your palm outward.|Tuck your thumb under your index finger.|Close the fist. Thumb tip shows between index and middle.
Face your palm outward.|Raise your index and middle fingers together.|Fold the remaining fingers under your thumb.
Face your palm outward.|Spread your raised index and middle fingers apart.|Hold the remaining fingers down with your thumb.
Face your palm outward.|Spread your index, middle and ring fingers.|Hold the little finger down with your thumb.
Start with your index raised.|Curl the other fingers and tuck your thumb in.|Bend the index into a hook.
Face your palm outward.|Fold the middle three fingers and raise your little finger.|Extend your thumb out to the side.
Lift the index finger. Curl the others.|Trace the top line, then a diagonal down and back.|Trace the bottom line to finish the Z.`.split('\n').map(s=>s.split('|'))
function handPose(L,t){
 // Local joint coordinates. The right palm faces the viewer at zero rotation.
 const sm=(a,b)=>{let x=Math.min(1,Math.max(0,(t-a)/(b-a)));return x*x*(3-2*x)}
 const dynamic='JZ'.includes(L),under='MNT'.includes(L),k=sm(.29,dynamic?.48:under?.79:.63),u=sm(under?.26:.49,under?.48:dynamic?.56:.86),motion=sm(.5,.96)
 const mix=(a,b,f)=>a+(b-a)*f
 let fingers=[],tip=[-8,-58,62],joint=[19,-55,57],base=[43,-40,37],az=0,roll=0,tilt=0
 if('CO'.includes(L)){az=1.33*k;tip=L==='O'?[10,-86,88]:[26,-55,90];joint=L==='O'?[28,-53,72]:[28,-40,65];base=[39,-34,39]}
 if('GH'.includes(L)){roll=1.57*k;az=(L==='G'?2.44:2.45)*k}
 if(L==='G'||L==='Q'){tip=[68,-174,12];joint=[62,-125,16];base=[49,-74,21]}
 if(L==='Q'){roll=3.14*sm(.52,.94);az=1.08*k}
 if('KP'.includes(L)){tip=[18,-124,35];joint=[27,-91,36];base=[38,-56,28]}
 if(L==='P'){tilt=1.76*sm(.55,.94);az=.82*k}
 if('LY'.includes(L)){tip=[124,-38,10];joint=[96,-35,12];base=[66,-32,11]}
 if(L==='A'){tip=[55,-111,20];joint=[55,-83,18];base=[54,-54,17]}
 if(L==='B'){tip=[-18,-72,32];joint=[14,-61,29]}
 if(L==='E'){tip=[-26,-54,41];joint=[6,-52,42]}
 if(L==='F'){tip=[33,-84,81];joint=[45,-61,62]}
 if(L==='D'){tip=[10,-84,81];joint=[31,-60,69]}
 if(under){let x={M:-22,N:0,T:22}[L];tip=[x,-124,45];joint=[x+4,-74,24];base=[27,-39,20]}
 if(L==='W'){tip=[-31,-71,58];joint=[-2,-56,49]}
 if('UVR'.includes(L)){tip=[-22,-73,57];joint=[7,-55,55]}
 if(L==='S'){tip=[-7,-83,68];joint=[17,-69,65]}
 if(L==='J'){az=motion*1.55;roll=motion*.41}
 const straight={A:'',B:'0123',D:'3',F:'012',G:'3',H:'23',I:'0',J:'0',K:'23',L:'3',P:'23',Q:'3',R:'23',U:'23',V:'23',W:'123',X:'3',Y:'0',Z:'3'}
 for(let i=0;i<4;i++){
  let open=(straight[L]||'').includes(i+''),angles=open?[0,0,0]:[1.47,2.97,4.14],spread=0
  if('FD'.includes(L)&&!open||L==='O')angles=[.70,1.97,2.76]
  if(L==='C')angles=[.34,1.02,1.66]
  if(L==='E')angles=[.94,2.80,3.35]
  if(L==='X'&&i===3)angles=[.13,1.75,2.59]
  if('KP'.includes(L)&&i===2)angles=[1.12,1.12,1.12]
  if('VWFKP'.includes(L)&&open)spread=(i-(L==='F'?1:L==='W'?2:2.5))*.36
  if(L==='R'&&open){spread=i===3?-.25:.25;angles=Array(3).fill(i===3?.20:-.15)}
  if(L==='Y'&&i===0)spread=-.25
  if(under&&i>={M:1,N:2,T:3}[L])angles=[1.19,2.64,3.25]
  let p=[(i-1.5)*22+(under?(i>={M:1,N:2,T:3}[L]?1:-1)*k*7:0),-95-[0,7,11,7][i],6],arr=[p]
  for(let j=0;j<3;j++){
   const len=[45,32,24][j]*[.76,.93,1,.94][i],pitch=angles[j]*k,div=mix((i-1.5)*.105,spread,k)
   p=[p[0]+len*Math.sin(div),p[1]-len*Math.cos(pitch)*Math.cos(div),p[2]+len*Math.sin(pitch)*Math.cos(div)]
   arr.push(p)
  }
  fingers.push(arr)
 }
 if(L==='F')az=.44*k;if(L==='D')az=.45*k;
 if(L==='F'||L==='D'||L==='O'){let f=fingers[L==='F'?3:2][3];tip=[f[0],f[1]+17,f[2]-7]}
 fingers.push([[32,-24,10],...([base,joint,tip].map((p,i)=>p.map((x,j)=>mix([[65,-41,12],[84,-64,15],[103,-83,18]][i][j],x,u))))])
 return {fingers,az,roll,tilt,motion}
}
