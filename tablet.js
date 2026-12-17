'use strict';
const $=id=>document.getElementById(id);
const [host,key]=location.hash.slice(1).split('.');
let heartbeat,videoTimeout;
let peer,channel,media,game,waiting=false,voice=false,selection,multi,retry,timeout,lock;
function status(text){$('status').textContent=text}
function speak(text){
  if(!voice||!window.speechSynthesis)return;
  const u=new SpeechSynthesisUtterance(text);u.lang='fr-FR';
  speechSynthesis.cancel();speechSynthesis.speak(u)
}
$('voice').onclick=()=>{voice=!voice;$('voice').textContent=voice?'Voix · oui':'Voix · non';speak('Annonces activées')};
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
  const prev=game;game=s;waiting=false;clearTimeout(timeout);
  if(!s||prev?.revision!==s.revision)$('pad').close();
  for(const id of ['left','right','throws'])$(id).replaceChildren();
  $('add').disabled=$('next').disabled=$('undo').disabled=true;
  if(!s?.active){$('msg').textContent='En attente de la partie';return}
  status('● Connecté · '+s.start);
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
  $('next').textContent=s.end?'Joueur suivant →':'Fin de tour →';
  $('add').textContent=s.check?'Vérifier':'+ Fléchette';
  $('next').disabled=blocked||s.check;
  $('undo').disabled=!s.undo||s.blocked||s.check;
  $('add').disabled=blocked||s.end;
  if(s.check&&!blocked&&!$('pad').open)openPad(s.darts.length);
  if(s.over&&!prev?.over)speak($('msg').textContent);
  else if(prev?.active&&s.cur!==prev.cur)speak(s.players[s.cur].name+', à toi');
  else if(changed&&s.darts.length>prev.darts.length)speak(s.darts.at(-1).voice+(s.end?', total '+s.total:''))
}
function restart(){
  clearTimeout(heartbeat);clearTimeout(videoTimeout);clearTimeout(timeout);clearTimeout(retry);
  const old=peer;peer=channel=media=null;old?.destroy();$('live').srcObject=null;draw(null);
  status('Reconnexion… Vérifie le Wi-Fi et le partage');
  retry=setTimeout(connect,3200)
}
function connect(){
  if(!host||!key||!window.Peer){status('Scanne à nouveau le QR code du téléphone');draw(null);return}
  const p=peer=new Peer(crypto.randomUUID(),{config:{iceServers:[]}});
  const failed=()=>{if(peer===p)restart()};
  timeout=setTimeout(failed,18000);
  p.on('error',failed);p.on('close',failed);
  p.on('open',()=>{
    if(peer!==p)return;
    const c=channel=p.connect(host,{reliable:true});
    c.on('open',()=>c.send({join:key}));
    c.on('data',s=>{
      if(c!==channel)return;
      clearTimeout(heartbeat);heartbeat=setTimeout(failed,16000);
      if(!game)videoTimeout=setTimeout(()=>{if(!$('live').videoWidth)failed()},18000);
      if(waiting||s.revision!==game?.revision)draw(s);
      awake()
    });
    c.on('close',failed);c.on('error',failed)
  });
  p.on('call',call=>{
    if(call.peer!==host||p!==peer||media){call.close();return}
    media=call;call.on('stream',stream=>{if(media===call)$('live').srcObject=stream});
    call.on('error',failed);call.on('close',failed);call.answer()
  })
}
document.onvisibilitychange=()=>{if(!document.hidden){awake();if(!channel?.open)restart()}};
draw(null);connect();
