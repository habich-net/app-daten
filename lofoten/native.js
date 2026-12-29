/* Ersetzt auf dem iPhone den Java-Teil der Android-App: Update, Rückfall, Live-Daten. */
(()=>{let s={},stand='';const w='../';K.stand().then(async x=>{s=x;stand=await K.txt(x,'stand.txt')});
 const uhr=setTimeout(async()=>{if(s.ok===false){await K.zurueck();location.replace(w)}},20000);
 let letzte=0;const pruefen=async()=>{letzte=Date.now();const[a,t]=await K.pruefen();s=await K.stand();if(a!=='neu')stand=await K.txt(s,'stand.txt');self.onUpdate?.(a,t)};
 self.Native={info:()=>JSON.stringify({stand,app:'iPhone 1.0',geprueft:s.geprueft||0}),
  ok(){clearTimeout(uhr);K.bestaetigen();if(Date.now()-letzte>6e4)setTimeout(pruefen,800)},check:pruefen,reload(){location.replace(w)},
  get(u,i){fetch(u,{referrerPolicy:'no-referrer'}).then(r=>r.ok?r.text():Promise.reject(Error('HTTP '+r.status))).then(t=>self.onNet(i,true,t)).catch(e=>self.onNet(i,false,String(e.message)))}};
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-letzte>6e4)pruefen()});
 document.addEventListener('click',e=>{const a=e.target.closest?.('a[href^="http"]');if(a&&!a.target)a.target='_blank'},true)})();
