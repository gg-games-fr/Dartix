'use strict';
const $=id=>document.getElementById(id);
const [host,key]=location.hash.slice(1).split('.');
let heartbeat,videoTimeout;
let peer,channel,media,game,waiting=false,voice=false,selection,multi,retry,timeout,lock;
const access=networkHelp(document.querySelector('main'),()=>{
  if(!channel?.open&&host&&key){restart('Nouvelle tentative');clearTimeout(retry);connect()}
});
function status(text){$('status').textContent=text}
function speak(text){
  if(!voice||!window.speechSynthesis)return;
  const u=new SpeechSynthesisUtterance(text);u.lang='fr-FR';
  speechSynthesis.cancel();speechSynthesis.speak(u)
}
$('voice').onclick=()=>{if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){$('voice').textContent='Voix indisponible';return}voice=!voice;if(!voice)speechSynthesis.cancel();$('voice').textContent=voice?'Voix · oui':'Voix · non';speak('Annonces activées')};
$('full').onclick=async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else {await document.documentElement.requestFullscreen();await screen.orientation.lock('landscape')}
  }catch{status('Tourne la tablette en paysage')}
};
document.onfullscreenchange=()=>{$('full').textContent=document.fullscreenElement?'Réduire':'Plein écran'};
async function awake(){try{if(!lock||lock.released)lock=await navigator.wakeLock.request('screen')}catch{}}
function send(action,extra={}){
  if(!channel?.open||!game?.active||waiting||game.blocked)return;
  waiting=true;$('pad').close();
  channel.send({action,revision:game.revision,...extra});
  clearTimeout(timeout);timeout=setTimeout(restart,6000)
}
$('next').onclick=()=>send('next');
$('undo').onclick=()=>send('undo');
$('ignore').onclick=()=>send('ignore');
$('add').onclick=()=>openPad(game.darts.length);
$('cancel').onclick=()=>$('pad').close();
function choose(num,mult){send('score',{num,mult,i:selection})}
$('miss').onclick=()=>choose(0,0);
$('outer').onclick=()=>choose(25,1);
$('bull').onclick=()=>choose(25,2);
for(let n=1;n<=20;n++){
  const b=document.createElement('button');b.textContent=n;b.onclick=()=>choose(n,multi);$('grid').append(b)
}
Array.from($('mult').children).forEach((b,i)=>b.onclick=()=>{
  multi=i+1;for(const item of $('mult').children)item.classList.toggle('on',item===b)
});
function openPad(i){
  if(!game?.active||waiting||game.blocked||game.over)return;
  selection=i;$('mult').firstElementChild.click();
  $('title').textContent=game.check?'Impact à vérifier':'Fléchette '+(i+1);
  $('ignore').hidden=$('crop').hidden=!game.check;
  if(game.check)$('crop').src=game.image;
  $('pad').showModal()
}
function draw(s){
  window.ggWait?.(!!(host&&key&&!s));
  if(!s?.active||!game?.active||JSON.stringify(s.box)!==JSON.stringify(game.box))window.boxPreview(s?.box,!!s?.active,s?.players?.[s.cur]?.name);

  const prev=game;game=s;waiting=false;clearTimeout(timeout);
  if(!s||prev?.revision!==s.revision)$('pad').close();
  for(const id of ['left','right','throws'])$(id).replaceChildren();
  $('add').disabled=$('next').disabled=$('undo').disabled=true;
  if(!s?.active){$('msg').textContent='En attente de la partie';return}
  status($('live').videoWidth?'● Connecté · '+s.start:'Scores actifs · attente vidéo');
  const changed=prev?.active&&JSON.stringify(prev.darts)!==JSON.stringify(s.darts);
  s.players.forEach((p,i)=>{
    const card=document.createElement('article');
    card.innerHTML='<strong></strong><b></b><small></small>';
    card.children[0].textContent=p.name;card.children[1].textContent=p.score;
    card.children[2].textContent='Moy. '+p.avg+'  ·  Dernier '+(p.last??'–');
    if(i===s.cur)card.className='active';
    $(i%2?'right':'left').append(card)
  });
  const blocked=s.blocked||s.over;
  for(let i=0;i<4;i++){
    const b=document.createElement('button');
    b.textContent=i===3?'TOTAL':'FLÉCHETTE '+(i+1);
    const v=document.createElement('b');v.textContent=i===3?s.total:s.darts[i]?.label??'–';b.append(v);
    b.disabled=blocked||i===3||i>s.darts.length||s.check&&i!==s.darts.length||s.end&&i===s.darts.length;
    b.onclick=()=>openPad(i);
    if(changed&&(i===3||s.darts[i]?.label!==prev.darts[i]?.label))b.className='pulse';
    $('throws').append(b)
  }
  $('msg').textContent=s.over?s.players[s.cur].name+' gagne !':s.blocked?'Saisie sur le téléphone':s.check?'Impact à vérifier':s.bust?'Tour annulé':s.message;
  $('next').textContent=s.clearing?'Cible vide ✓':s.end?'Joueur suivant →':'Fin de tour →';
  $('add').textContent=s.check?'Vérifier':'+ Fléchette';
  $('next').disabled=blocked||s.check;
  $('undo').disabled=!s.undo||s.blocked||s.check;
  $('add').disabled=blocked||s.end;
  if(s.check&&!blocked&&!$('pad').open)openPad(s.darts.length);
  if(s.over&&!prev?.over)speak($('msg').textContent);
  else if(prev?.active&&s.cur!==prev.cur)speak(s.players[s.cur].name+', à toi');
  else if(changed&&s.darts.length>prev.darts.length)speak(s.darts.at(-1).voice+(s.end?', total '+s.total:''))
}
let videoRetry,attempt=0,phase;
function closeVideo(){
  clearTimeout(videoTimeout);clearTimeout(videoRetry);
  const old=media;media=null;old?.close();$('live').srcObject=null
}
function retryVideo(){
  closeVideo();
  if(!channel?.open||!game)return;
  status('Scores actifs · reprise vidéo…');
  videoRetry=setTimeout(()=>{
    if(!channel?.open||!game)return;
    channel.send({video:'retry'});
    videoTimeout=setTimeout(retryVideo,12000)
  },3500)
}
function restart(reason){
  clearTimeout(heartbeat);clearTimeout(timeout);clearTimeout(retry);
  access.show();$('status').classList.remove('connected');
  const old=peer;peer=channel=null;waiting=false;closeVideo();old?.destroy();draw(null);
  status((reason||'Liaison interrompue')+' · nouvel essai');
  retry=setTimeout(connect,Math.min(10000,1800*++attempt))
}
function connect(){
  if(!host||!key||!window.Peer){status('Lien incomplet · scanne à nouveau le QR code');draw(null);return}
  access.show();phase='Service PeerJS';
  status('Connexion au service PeerJS…');
  const p=peer=new Peer(crypto.randomUUID(),{config:{iceServers:[{urls:'stun:stun.l.google.com:19302'}]}});
  const failed=e=>{
    if(peer!==p)return;
    if(e?.type==='peer-unavailable')restart('Téléphone introuvable · vérifie le QR code');
    else if(e?.type==='network'||e?.type==='server-error')restart('Service PeerJS inaccessible');
    else restart(phase+' · délai dépassé ou coupure')
  };
  function deadline(ms){clearTimeout(timeout);timeout=setTimeout(failed,ms)}
  deadline(15000);
  p.on('error',e=>{
    if(p!==peer)return;
    if(channel?.open&&game){
      if(p.disconnected&&!p.destroyed){try{p.reconnect()}catch{}}
      return
    }
    failed(e)
  });
  p.on('close',failed);
  p.on('open',()=>{
    if(peer!==p||channel)return;
    phase='Liaison directe Wi-Fi';status('Connexion directe au téléphone…');deadline(20000);
    const c=channel=p.connect(host,{reliable:true});
    c.on('open',()=>{
      if(channel!==c)return;
      phase='Validation du QR code';status('Vérification du partage…');deadline(10000);
      c.send({join:key})
    });
    c.on('data',s=>{
      if(c!==channel)return;
      if(s.refused){restart(s.refused);return}
      clearTimeout(timeout);clearTimeout(heartbeat);heartbeat=setTimeout(failed,16000);
      if(!game){access.hide();$('status').classList.add('connected')}
      phase='Canal des scores';attempt=0;
      if(!game&&!media)videoTimeout=setTimeout(retryVideo,12000);
      if(waiting||s.revision!==game?.revision)draw(s);
      awake()
    });
    c.on('close',failed);c.on('error',failed)
  });
  p.on('call',call=>{
    if(call.peer!==host||p!==peer||!channel?.open){call.close();return}
    closeVideo();media=call;
    const lost=()=>{if(media===call)retryVideo()};
    videoTimeout=setTimeout(lost,12000);
    call.on('stream',stream=>{
      if(media!==call)return;
      const live=$('live');
      live.onplaying=()=>{
        if(media!==call)return;
        clearTimeout(videoTimeout);
        if(channel?.open)channel.send({video:'ok'});
        if(game?.active)status('● Connecté · '+game.start)
      };
      stream.getVideoTracks().forEach(track=>track.onended=lost);
      live.srcObject=stream;
    });
    call.on('error',lost);call.on('close',lost);call.answer()
  })
}
document.onvisibilitychange=()=>{if(!document.hidden){awake();if(!channel?.open)restart('Retour au premier plan')}};
addEventListener('online',()=>{if(!channel?.open)restart('Réseau rétabli')});
draw(null);connect();
