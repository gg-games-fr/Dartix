const DartProfiles=(()=>{
 const key=n=>n.trim().normalize('NFC').toLocaleLowerCase('fr');
 let map=new Map(),revision=0;
 function open(){return new Promise((ok,no)=>{
 const r=indexedDB.open('DartixLive',1);
 r.onupgradeneeded=()=>r.result.createObjectStore('players');
 r.onsuccess=()=>ok(r.result);r.onerror=no
 })}
 async function save(p){
 const d=await open();await new Promise((ok,no)=>{
 const tr=d.transaction('players','readwrite');tr.oncomplete=ok;tr.onabort=no;
 tr.objectStore('players').put(p,key(p.name))
 });d.close();localStorage.setItem('dmd-refresh',crypto.randomUUID())
 }
 async function refresh(){
 const label=document.getElementById('linked');if(!label)return;
 try{
 const d=await open(),r=d.transaction('players').objectStore('players').getAll();
 r.onsuccess=()=>{map=new Map(r.result.map(p=>[key(p.name),p]));revision++;
 label.textContent=map.size?'DMD · '+r.result.map(p=>p.name).join(' · '):'DMD · Animations standard';d.close()}
 }catch{label.textContent='Profils locaux indisponibles'}
 }
 addEventListener('storage',e=>{if(e.key==='dmd-refresh')refresh()});
 addEventListener('pageshow',refresh);
 function get(n){return map.get(key(n))||map.get('invité')}
 function event([k,n,m]){
 return k===6?0:k===5?9:k===4?8:k===3?11:k===1?10:!m?7:n===25?(m===2?6:5):m===3?(n===20?1:2):m===2?3:4
 }
 return {get,save,event,get rev(){return revision}}
})();
