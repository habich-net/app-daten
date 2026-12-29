importScripts('kern.js');
const FEST='fest-1',KARTE='karte-1',W=new URL('./',self.location).pathname;
const HUELLE=['./','index.html','kern.js','native.js','manifest.json','icon.png'];
const TYP={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',json:'application/json',txt:'text/plain; charset=utf-8',jpg:'image/jpeg',png:'image/png',webp:'image/webp',svg:'image/svg+xml',woff2:'font/woff2',pbf:'application/x-protobuf'};
self.addEventListener('install',e=>e.waitUntil(caches.open(FEST).then(c=>c.addAll(HUELLE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const n of await caches.keys())if(n!==FEST&&n!==KARTE)await caches.delete(n);await self.clients.claim()})()));
let pm;
const bereich=async u=>{pm||=caches.open(KARTE).then(c=>c.match(W+'lofoten.pmtiles')).then(r=>r?r.blob():Promise.reject(Error('Karte fehlt')));let b;try{b=await pm}catch(e){pm=null;return new Response('',{status:404})}
 const o=+u.searchParams.get('o'),l=+u.searchParams.get('l');return new Response(b.slice(o,o+l))};
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.origin!==location.origin||e.request.method!=='GET')return;
 if(u.pathname==='/bin/lofoten.pmtiles')return e.respondWith(bereich(u));
 let n=decodeURIComponent(u.pathname);const app=n.startsWith(W+'app/');n=app?n.slice(W.length+4):n.startsWith('/glyphs/')||n.startsWith('/img/')?n.slice(1):null;
 if(n===null){const h=n=>caches.open(FEST).then(c=>c.match(n,{ignoreSearch:true}));if(u.pathname.startsWith(W)&&!u.pathname.endsWith('.pmtiles')&&!u.pathname.endsWith('.bin')&&!u.pathname.endsWith('sw.js'))e.respondWith(fetch(e.request).catch(async()=>await h(e.request)||Response.error()));return}
 e.respondWith((async()=>{const s=await K.stand(),d=await K.lies(s,n||'index.html');
  if(!d)return n===''||n==='index.html'?Response.redirect(W):new Response('',{status:404});
  let b=d;if(!n||n==='index.html')b=new TextDecoder().decode(d).replace('<head>','<head><meta name="apple-mobile-web-app-capable" content="yes"><meta name="referrer" content="no-referrer"><script src="../kern.js"></script><script src="../native.js"></script>');
  return new Response(b,{headers:{'content-type':TYP[(n||'index.html').split('.').pop()]||'application/octet-stream','cache-control':'no-store'}})})())});
