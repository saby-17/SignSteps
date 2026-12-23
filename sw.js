// Bump when the offline lesson bundle changes. Never cache camera data or remote embeds.
const prefix='signsteps-shell-', cacheName=prefix+'2'
const base=new URL('./',self.location.href)
const files=['index.html','studio.css','manifest.webmanifest','icon-192.png','icon-180.png','icon-512.png',
 'app.js','alphabet.js','india.js','data.js','course.js','model.js','studio.js','directory.js',
 'conversation.js','live.js','movement.js','translator.js','tracker-worker.js']
const urls=files.map(file=>new URL(file,base).href)
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})))
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const request=event.request
 if(request.method!=='GET')return
 const url=new URL(request.url)
 if(url.origin!==base.origin)return
 const home=request.mode==='navigate'&&(url.pathname===base.pathname||url.pathname===base.pathname+'index.html')
 const key=home?urls[0]:url.href
 if(!urls.includes(key))return
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName)
  try{
   const response=await fetch(request)
   if(response.ok)return response
   return await cache.match(key)||response
  }catch(error){
   const saved=await cache.match(key)
   if(saved)return saved
   throw error
  }
 })())
})
