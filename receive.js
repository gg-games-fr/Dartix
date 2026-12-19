const [host,key]=location.hash.slice(1).split('.'),label=document.querySelector('small');
if(host&&key){
 auto=false;document.body.classList.add('live');
 function join(){
 window.ggWait?.(true);
 label.textContent='Connexion…';
 const peer=new Peer(crypto.randomUUID(),{config:{iceServers:[{urls:'stun:stun.l.google.com:19302'}]}});
 let done=false,timeout=setTimeout(retry,15000),first=true;
 function retry(){
 if(done)return;done=true;clearTimeout(timeout);peer.destroy();
 label.textContent='Reconnexion · vérifie le réseau local';setTimeout(join,3000)
 }
 peer.on('error',retry);
 peer.on('open',()=>{
 const c=peer.connect(host,{reliable:true});
 c.on('open',()=>c.send({join:key}));
 c.on('error',retry);c.on('close',retry);
 c.on('data',msg=>{
 if(msg.refused){done=true;clearTimeout(timeout);label.textContent=msg.refused;peer.destroy();return}
 if(!Array.isArray(msg.box)||msg.box.length!==6)return;
 clearTimeout(timeout);timeout=setTimeout(retry,14000);
 window.ggWait?.(false);label.textContent='● DMD connecté';
 if(first||msg.seq!==window.seq||msg.library!==window.library){
 window.library=msg.library;
 current=msg.box;start=performance.now();window.seq=msg.seq;
 loadProfile(msg,first);first=false;
 }
 });
 });
 }
 join();
}
