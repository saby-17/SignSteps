// Local inference only. One transferable frame per request, no frame queue.
const base='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14'
let hands,face,vision,files,loadingFace=false,lastFace=-Infinity
async function init(){
 const bundle=import(base+'/vision_bundle.mjs')
 const bytes=fetch('https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task').then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()})
 const [m,buffer]=await Promise.all([bundle,bytes])
 vision=m;files=await m.FilesetResolver.forVisionTasks(base+'/wasm')
 hands=await m.HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetBuffer:new Uint8Array(buffer)},runningMode:'VIDEO',numHands:1})
 postMessage({ready:true})
}
async function loadFace(){
 loadingFace=true
 try{face=await vision.FaceDetector.createFromOptions(files,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite'},runningMode:'VIDEO',minDetectionConfidence:.52})}
 catch{postMessage({noFace:true})}
}
onmessage=({data:{frame,time,words,id}})=>{
 try{
  const result=hands.detectForVideo(frame,time)
  let anchor
  if(words&&!loadingFace)loadFace()
  if(words&&face&&time-lastFace>200){
   lastFace=time
   const faces=face.detectForVideo(frame,time).detections
   if(faces.length===1){
    const b=faces[0].boundingBox,m=faces[0].keypoints[3]
    anchor={x:m.x,y:m.y,top:b.originY/frame.height,size:b.width/frame.width,at:time}
   }else if(faces.length>1)anchor=null
  }
  postMessage({id,time,anchor,points:result.landmarks,certainty:result.handednesses?.[0]?.[0]?.score,side:result.handednesses?.[0]?.[0]?.categoryName})
 }catch{postMessage({error:true})}finally{frame.close()}
}
init().catch(()=>postMessage({error:true}))
