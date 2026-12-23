const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=p=>fs.readFileSync(p,'utf8')
const manifest=JSON.parse(read('manifest.webmanifest'))
assert.equal(manifest.display,'standalone')
for(const icon of manifest.icons){
 const bytes=fs.readFileSync(icon.src)
 assert.equal(bytes.readUInt32BE(16)+'x'+bytes.readUInt32BE(20),icon.sizes)
}
async function test(){
 const origin='https://example.org/steps/',events={},store=new Map(),deleted=[]
 const self={location:{href:origin+'sw.js'},clients:{claim(){}},addEventListener:(name,fn)=>events[name]=fn}
 const cache={addAll:async requests=>{for(const r of requests)store.set(r.url,fs.readFileSync(r.url.slice(origin.length)))},match:url=>store.get(url)}
 const caches={async open(){return cache},async keys(){return ['other-app','signsteps-shell-old','signsteps-shell-5']},async delete(k){deleted.push(k)}}
 let offline=true
 const fetch=async()=>{if(offline)throw Error('offline');return {ok:true}}
 vm.runInNewContext(read('sw.js'),{self,caches,fetch,URL,Request})
 for(const event of ['install','activate'])await new Promise(resolve=>events[event]({waitUntil:resolve}))
 assert.deepEqual(deleted,['signsteps-shell-old'])
 function visit(url,mode='navigate',method='GET'){
  let result
  events.fetch({request:{url,mode,method},respondWith:p=>result=p})
  return result
 }
 for(const path of ['', '?install=1','index.html'])assert.equal((await visit(origin+path)).toString(),read('index.html'))
 for(const [,src] of read('index.html').matchAll(/<script src=([^>]+)>/g))assert.equal((await visit(origin+src,'same-origin')).toString(),read(src))
 assert.equal(visit('https://third.party/test'),undefined)
 assert.equal(visit(origin+'private'),undefined)
 assert.equal(visit(origin,'navigate','POST'),undefined)
 offline=false;assert((await visit(origin)).ok)
 const els={},$=k=>els[k]??={showModal(){this.open=true},close(){this.open=false}}
 const window={matchMedia:()=>({matches:false}),addEventListener:(name,f)=>events[name]=f}
 const document={documentElement:{dataset:{}}}
 vm.runInNewContext(read('app.js').slice(read('app.js').indexOf('function installHelp()')),{$,navigator:{userAgent:'Android'},window,document,location:{search:'?install=1'},URLSearchParams})
 assert($('#getApp').open)
 assert.match($('#installTip').textContent,/Chrome/)
 let prompts=0
 events.beforeinstallprompt({preventDefault(){},prompt(){prompts++},userChoice:Promise.resolve({outcome:'accepted'})})
 await $('#installNow').onclick();await $('#installNow').onclick()
 assert.equal(prompts,1);assert(!$('#getApp').open)
 events.appinstalled();assert.equal(document.documentElement.dataset.installed,'yes')
 console.log('Install, icon dimensions, offline launch and cache boundaries passed')
}
test().catch(error=>{console.error(error);process.exitCode=1})
