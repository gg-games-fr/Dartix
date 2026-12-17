// One temporary invitation, one controller. The pairing secret travels
// inside the encrypted data channel, never in the signalling metadata.
function tabletHost(game, execute) {
  const $=s=>document.querySelector(s), dialog=$('#pair');
  let peer,remote,feed,call,key,url,revision=0,last='',timer,expiry,ready=false;
  function status(msg){$('#pairStatus').textContent=msg}
  function snapshot(){
    const state=game(),text=JSON.stringify(state);
    if(text!==last){last=text;revision++}
    return {...state,revision}
  }
  let lastSent=0;
  function send(force=false){
    if(!remote?.open)return;
    const before=revision,state=snapshot();
    if(force||before!==revision||Date.now()-lastSent>3500){remote.send(state);lastSent=Date.now()}
  }
  function detach(){
    const c=remote;remote=null;c?.close();call?.close();call=null;
    feed?.getTracks().forEach(t=>t.stop());feed=null;
    $('#pairBtn').textContent='Connecter une tablette';
    $('#pairCode').hidden=false
  }
  function stop(){
    clearInterval(timer);clearTimeout(expiry);ready=false;key=url=null;
    const old=peer;peer=null;detach();old?.destroy();
    $('#pairCode').replaceChildren();dialog.close()
  }
  function invite(){
    dialog.showModal();
    if(peer)return;
    status('Connexion au service d’appairage…');
    if(!window.Peer||!window.qrcode||!$('#stage').captureStream){status('Recharge Dartix dans Chrome avec Internet.');return}
    key=crypto.randomUUID();
    const p=peer=new Peer(crypto.randomUUID(),{config:{iceServers:[]}});
    p.on('open',id=>{
      if(peer!==p)return;
      ready=true;
      if(url)return;
      url=new URL('tablette.html',location.href).href+'#'+id+'.'+key;
      const qr=qrcode(0,'M');qr.addData(url);qr.make();
      $('#pairCode').innerHTML=qr.createSvgTag({cellSize:5,margin:20,scalable:true});
      status('Scanne ce code avec la tablette sur le même Wi-Fi. Garde ce code privé.');
      expiry=setTimeout(()=>{if(!remote)stop()},300000)
    });
    p.on('disconnected',()=>{ready=false});
    p.on('error',e=>{
      if(peer!==p)return;
      if(p.destroyed){stop();dialog.showModal();status('Service indisponible. Ferme puis réessaie.')}
      else if(!remote)status('Connexion interrompue. Vérifie Internet et le Wi-Fi.')
    });
    p.on('connection',c=>{
      const limit=setTimeout(()=>{if(c!==remote)c.close()},12000);
      c.on('data',msg=>{
        if(!msg||peer!==p)return;
        if(c!==remote){
          if(msg.join!==key||remote?.open){c.close();return}
          clearTimeout(limit);detach();remote=c;
          status('Tablette connectée · vidéo et commandes actives');
          $('#pairBtn').textContent='Tablette connectée · Gérer';
          $('#pairCode').hidden=true;dialog.close();$('#menu').hidden=true;
          send(true);
          try{
            feed=$('#stage').captureStream(10);
            call=p.call(c.peer,feed);
            call.on('error',()=>c.close());
            call.on('close',()=>{if(c===remote)c.close()})
          }catch{c.close()}
          return
        }
        const state=snapshot();
        if(msg.revision===revision&&state.active&&!state.blocked){
          revision++;execute(msg,state)
        }
        send(true)
      });
      c.on('close',()=>{
        clearTimeout(limit);
        if(c!==remote)return;
        detach();status('Tablette déconnectée. Reconnexion en attente…');
        clearTimeout(expiry);expiry=setTimeout(()=>{if(!remote)stop()},300000)
      });
      c.on('error',()=>c.close())
    });
    timer=setInterval(()=>{
      if(!ready&&p.disconnected&&!p.destroyed&&Date.now()-(p.retryAt||0)>4000)try{p.retryAt=Date.now();p.reconnect()}catch{}
      if(remote?.open)send()
    },250)
  }
  $('#pairBtn').onclick=invite;
  $('#pairStop').onclick=stop;
  $('#pairHide').onclick=()=>dialog.close();
  $('#pairCopy').onclick=async()=>{if(url)try{await navigator.clipboard.writeText(url);status('Lien privé copié')}catch{status('Utilise le QR code.')}};
  addEventListener('pagehide',stop);
  return stop
}
