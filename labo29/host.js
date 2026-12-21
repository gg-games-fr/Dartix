// One temporary invitation, one controller. The pairing secret travels
// inside the encrypted data channel, never in the signalling metadata.
function tabletHost(game, execute,dmd=false) {
  const $=s=>document.querySelector(dmd?s.replace("#pair","#speaker"):s), dialog=$('#pair');
  let peer,remote,feed,call,key,url,revision=0,last='',timer,expiry,ready=false;
  const access=networkHelp($('#pairStatus').parentElement,()=>{
    if(!peer||peer.destroyed){invite();return}
    if(peer.disconnected){try{peer.reconnect()}catch{}}
    if(!remote)status('Scanne à nouveau le QR code avec la tablette.')
  });
  const panel=dialog.querySelector('.lan');
  $('#pairCode').before(panel);
  function status(msg){$('#pairStatus').textContent=msg}
  function snapshot(){
    const state=game(),text=JSON.stringify(state);
    if(text!==last){last=text;revision++}
    return {...state,revision}
  }
  let lastSent=0,sentRevision=-1;
  function send(force=false){
    if(!remote?.open)return;
    const before=revision,state=snapshot();
    if(force||before!==revision||Date.now()-lastSent>3500){if(dmd&&(force||sentRevision!==revision)){
      const custom=DartProfiles.get(state.player);
      if(custom&&state.box[0])state.scenes=custom.pack[DartProfiles.event(state.box)];
      sentRevision=revision;
    }
    remote.send(state);lastSent=Date.now()}
  }
  function stopVideo(){
    const old=call;call=null;old?.close();
    feed?.getTracks().forEach(t=>t.stop());feed=null;
  }
  function videoCall(c){
    stopVideo();
    const unavailable=()=>status(dmd?'DMD connecté':'Scores connectés · vidéo indisponible');
    if(!ready||!$('#stage').captureStream){unavailable();return}
    try{
      feed=$('#stage').captureStream(10);
      const active=call=peer.call(c.peer,feed);
      const failed=()=>{if(call===active&&remote===c){stopVideo();unavailable()}};
      active.on('error',failed);active.on('close',failed);
    }catch{stopVideo();unavailable()}
  }
  function detach(){
    const c=remote;remote=null;c?.close();stopVideo();
    $('#pairBtn').classList.remove('connected');
    $('#pairBtn').textContent=dmd?'Connecter un DMD virtuel':'Connecter une tablette';
    $('#pairCode').hidden=false
  }
  function stop(){
    access.hide();clearInterval(timer);clearTimeout(expiry);ready=false;key=url=null;
    const old=peer;peer=null;detach();old?.destroy();
    $('#pairCode').replaceChildren();dialog.close()
  }
  function invite(){
    dialog.showModal();if(!remote)access.show();
    if(peer)return;
    status('Connexion au service d’appairage…');
    if(!window.Peer||!window.qrcode){status('Recharge Dartix dans Chrome avec Internet.');return}
    key=crypto.randomUUID();
    const p=peer=new Peer(crypto.randomUUID(),{config:{iceServers:[{urls:'stun:stun.l.google.com:19302'}]}});
    p.on('open',id=>{
      if(peer!==p)return;
      ready=true;
      if(url){status(remote?'Tablette connectée':'Service rétabli · scanne le QR code');return;}
      url=new URL(dmd?'son.html?v=27':'tablette.html?v=27',document.baseURI).href+'#'+id+'.'+key;
      const qr=qrcode(0,'M');qr.addData(url);qr.make();
      $('#pairCode').innerHTML=qr.createSvgTag({cellSize:5,margin:20,scalable:true});
      status('Scanne ce code avec la tablette sur le même Wi-Fi. Garde ce code privé.');
      expiry=setTimeout(()=>{if(!remote)stop()},300000)
    });
    p.on('disconnected',()=>{if(peer===p){ready=false;status('Service PeerJS déconnecté · nouvel essai automatique')}});
    p.on('error',e=>{
      if(peer!==p)return;
      if(p.destroyed){stop();dialog.showModal();status('Service indisponible. Ferme puis réessaie.')}
      else if(!remote)status('Connexion interrompue. Vérifie Internet et le Wi-Fi.')
    });
    p.on('connection',c=>{
      if(!remote)status('Tablette détectée · vérification du code…');
      const limit=setTimeout(()=>{if(c!==remote)c.close()},12000);
      c.on('data',msg=>{
        if(!msg||peer!==p)return;
        if(c!==remote){
          if(msg.join!==key||remote?.open){
            c.send({refused:remote?.open?'Un écran est déjà connecté':'Code invalide · rescanner'});
            setTimeout(()=>c.close(),500);return
          }
          clearTimeout(limit);detach();remote=c;
          status(dmd?'DMD connecté':'Scores connectés · démarrage vidéo');
          access.hide();$('#pairBtn').classList.add('connected');
          $('#pairBtn').textContent=dmd?'DMD connecté · Gérer':'Tablette connectée · Gérer';
          $('#pairCode').hidden=true;dialog.close();$('#menu').hidden=true;
          send(true);
          if(!dmd)videoCall(c);return
        }
        if(dmd)return;
        if(msg.video==='retry'){if(!dmd)videoCall(c);return}
        if(msg.video==='ok'){status('Tablette connectée · scores et vidéo');return}
        const state=snapshot();
        if(msg.revision===revision&&state.active&&!state.blocked){
          revision++;execute(msg,state)
        }
        send(true)
      });
      c.on('close',()=>{
        clearTimeout(limit);
        if(c!==remote)return;
        detach();if(dialog.open)access.show();status('Tablette déconnectée. Reconnexion en attente…');
        clearTimeout(expiry);expiry=setTimeout(()=>{if(!remote)stop()},300000)
      });
      c.on('error',()=>c.close())
    });
    timer=setInterval(()=>{
      if(!ready&&p.disconnected&&!p.destroyed&&Date.now()-(p.retryAt||0)>4000)try{p.retryAt=Date.now();p.reconnect()}catch{}
      if(remote?.open)send()
    },dmd?80:250)
  }
  $('#pairBtn').onclick=invite;
  $('#pairStop').onclick=stop;
  $('#pairHide').onclick=()=>dialog.close();
  $('#pairCopy').onclick=async()=>{if(url)try{await navigator.clipboard.writeText(url);status('Lien privé copié')}catch{status('Utilise le QR code.')}};
  addEventListener('pagehide',stop);
  return stop
}
