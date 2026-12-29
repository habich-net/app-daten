/* Gemeinsamer Kern der Web-App (Startseite und Service Worker). Hier steht absichtlich kein Schlüssel. */
const PAKET='https://raw.githubusercontent.com/habich-net/app-daten/lofoten/paket.bin';
const K={};
K.db=()=>K._db||=new Promise((a,b)=>{const r=indexedDB.open('lofoten',1);r.onupgradeneeded=()=>{r.result.createObjectStore('f');r.result.createObjectStore('s')};r.onsuccess=()=>a(r.result);r.onerror=()=>{K._db=null;b(r.error)}});
K.tx=async(st,m,f)=>{const d=await K.db();return new Promise((a,b)=>{const t=d.transaction(st,m),q=f(t.objectStore(st));t.oncomplete=()=>a(q&&q.result);t.onerror=t.onabort=()=>b(t.error)})};
K.get=(st,k)=>K.tx(st,'readonly',o=>o.get(k));K.set=(st,k,v)=>K.tx(st,'readwrite',o=>{o.put(v,k)});
K.stand=async()=>await K.get('s','stand')||{basis:false,aktiv:0,schlecht:[],ok:true,versuch:0,geprueft:0,etag:''};
K.setStand=async p=>{const s={...await K.stand(),...p};await K.set('s','stand',s);return s};
K.schluessel=async t=>{const h=String(t).replace(/.*#k=/,'').replace(/[^0-9a-f]/gi,'');if(h.length!==64)throw Error('Der Zugangscode ist unvollständig.');return crypto.subtle.importKey('raw',Uint8Array.from(h.match(/../g),x=>parseInt(x,16)),'AES-GCM',false,['decrypt'])};
K.auspacken=async(buf,key)=>{const b=new Uint8Array(buf);let z;try{z=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.subarray(0,12)},key,b.subarray(12)))}catch{throw Error('Der Zugangscode passt nicht.')}
 const v=new DataView(z.buffer,z.byteOffset,z.length),o={};let e=z.length-22;while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw Error('Paket beschädigt');
 let p=v.getUint32(e+16,true);for(let n=v.getUint16(e+10,true);n--;){const m=v.getUint16(p+10,true),cs=v.getUint32(p+20,true),us=v.getUint32(p+24,true),nl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),lo=v.getUint32(p+42,true),name=new TextDecoder().decode(z.subarray(p+46,p+46+nl));p+=46+nl+xl+cl;
  const s=lo+30+v.getUint16(lo+26,true)+v.getUint16(lo+28,true);let d=z.slice(s,s+cs);if(m===8)d=new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());else if(m)throw Error('Paket beschädigt');if(d.length!==us)throw Error('Paket beschädigt');if(!name.endsWith('/'))o[name]=d}
 return o};
K.ablegen=async(ver,dat)=>K.tx('f','readwrite',o=>{for(const n in dat)o.put(dat[n],ver+'/'+n)});
K.loeschen=async ver=>K.tx('f','readwrite',o=>{o.delete(IDBKeyRange.bound(ver+'/',ver+'/\uffff'))});
K.lies=async(s,n)=>(s.aktiv&&await K.get('f',s.aktiv+'/'+n))||K.get('f','b/'+n);
K.txt=async(s,n)=>{const d=await K.lies(s,n);return d?new TextDecoder().decode(d).trim():''};
/* Prüft auf einen neuen Stand. Ergebnis wie in der Android-App: neu, aktuell oder fehler. */
K.pruefen=async()=>{try{const s=await K.stand(),key=await K.get('s','key');const r=await fetch(PAKET,{cache:'no-cache'});if(!r.ok)throw Error(r.status);const et=r.headers.get('etag')||'';
  if(et&&et===s.etag){await K.setStand({geprueft:Date.now()});return['aktuell','']}
  const d=await K.auspacken(await r.arrayBuffer(),key),ver=d['version.txt']&&+new TextDecoder().decode(d['version.txt']),alt=+await K.txt(s,'version.txt');
  if(!ver||ver<=alt||s.schlecht.includes(ver)){await K.setStand({etag:et,geprueft:Date.now()});return['aktuell','']}
  await K.ablegen(ver,d);await K.setStand({etag:et,geprueft:Date.now(),vorher:s.aktiv,aktiv:ver,ok:false,versuch:0});
  return['neu',new TextDecoder().decode(d['stand.txt']||new Uint8Array).trim()]}catch(e){return['fehler',String(e.message||e)]}};
K.zurueck=async()=>{const s=await K.stand();if(s.ok||!s.aktiv)return;await K.setStand({aktiv:s.vorher||0,ok:true,versuch:0,schlecht:[...s.schlecht,s.aktiv].slice(-20)});await K.loeschen(s.aktiv)};
K.bestaetigen=async()=>{const s=await K.stand();if(s.ok)return;await K.setStand({ok:true,versuch:0,vorher:0});if(s.vorher)await K.loeschen(s.vorher)};
