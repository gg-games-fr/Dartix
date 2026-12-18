// Chrome exposes either the split LAN permission or its earlier combined name.
// Only the actual peer connection should initiate access to the local network.
function networkHelp(container, retry) {
  const panel=document.createElement('section');
  panel.className='lan';
  panel.innerHTML=`
    <div role="status"></div>
    <details>
      <summary>Aide réseau local</summary>
      <p>Sur les deux appareils, ouvre Dartix dans Chrome et utilise le même Wi-Fi.</p>
      <p>Dans Chrome, touche l’icône à gauche de l’adresse, puis <b>Autorisations → Réseau local → Autoriser</b>.</p>
      <p>Si cette option manque, regarde dans les paramètres de Chrome, sous <b>Paramètres des sites</b>, puis dans Android sous <b>Applications → Chrome → Autorisations</b>. Les noms varient selon la version.</p>
      <button type="button" class="btn">Vérifier et réessayer</button>
    </details>`;
  container.append(panel);
  const info=panel.querySelector('div'),help=panel.querySelector('details');
  let active=false,permission=null,serial=0,state='';
  function update(value){
    const wasBlocked=state==='denied';
    state=value;panel.dataset.access=value;
    info.textContent={
      denied:'Accès au réseau local bloqué sur cet appareil.',
      granted:'✓ Réseau local autorisé dans le navigateur',
      prompt:'Si Chrome demande l’accès au réseau local, choisis « Autoriser ».',
      unknown:'Si la connexion bloque, vérifie le réseau local sur les deux appareils.'
    }[value];
    if(value==='denied'&&!wasBlocked)help.open=true;
    if(wasBlocked&&value==='granted'){help.open=false;retry()}
  }
  async function check(){
    if(!active)return;
    const token=++serial;
    for(const name of ['local-network','local-network-access']){
      try{
        const result=await navigator.permissions.query({name});
        if(token!==serial)return;
        if(!['prompt','granted','denied'].includes(result.state))continue;
        if(permission)permission.onchange=null;
        permission=result;
        result.onchange=()=>{if(active&&permission===result)update(result.state)};
        update(result.state);return
      }catch{} // Older browsers can still connect via WebRTC.
    }
    if(token===serial)update('unknown')
  }
  panel.querySelector('button').onclick=async()=>{
    const old=state;
    await check();
    if(!active)return;
    if(state==='denied'){info.textContent='Toujours bloqué. Modifie l’autorisation dans les réglages ci-dessous.';return}
    help.open=false;
    if(!(old==='denied'&&state==='granted'))retry()
  };
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
  window.addEventListener('focus',check);
  return {
    show(){active=true;panel.hidden=false;check()},
    hide(){
      active=false;serial++;panel.hidden=true;help.open=false;state='';
      if(permission)permission.onchange=null;
      permission=null
    }
  }
}
