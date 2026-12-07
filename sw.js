/* 화면·단어 파일: 저장본으로 즉시 열고 뒤에서 새 버전 받기 / 음원: 한 번 받으면 저장본 사용 */
const SHELL='o3-shell-v1', AUDIO='o3-audio-v1';
self.addEventListener('install',e=>{e.waitUntil(caches.open(SHELL).then(c=>c.addAll(['./','index.html','data.js'])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==SHELL&&k!==AUDIO).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET')return;
  if(u.origin===location.origin&&u.pathname.includes('/audio/')){
    e.respondWith(caches.open(AUDIO).then(c=>c.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(res=>{if(res.ok)c.put(e.request,res.clone());return res}))));
    return;
  }
  if(u.origin===location.origin){
    e.respondWith(caches.open(SHELL).then(c=>c.match(e.request,{ignoreSearch:true}).then(r=>{
      const net=fetch(e.request).then(res=>{if(res.ok)c.put(e.request,res.clone());return res}).catch(()=>r);
      return r||net;
    })));
  }
});
