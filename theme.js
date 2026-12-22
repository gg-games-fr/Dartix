(()=>{
 const root=document.documentElement,key='dartix-theme',btn=document.createElement('button'),picker=document.createElement('dialog');
 btn.id='themeBtn';btn.type='button';btn.setAttribute('aria-haspopup','dialog');
 btn.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 2a10 10 0 1 0 0 20c4 0-2-7 4-7h2c7 0 4-13-6-13Z"/><circle cx="7" cy="10" r="1"/><circle cx="12" cy="6.8" r="1"/><circle cx="17" cy="9" r="1"/></svg><span>Thème</span>';
 picker.id='themePick';picker.setAttribute('aria-label','Choisir le thème');
 picker.innerHTML='<form method="dialog"><div>Thème<button aria-label="Fermer" value="">×</button></div><button value="arcade">Arcade</button><button value="gold">Carbone &amp; Or</button></form>';
 function apply(value){
  const gold=value==='gold';root.classList.toggle('gold',gold);
  btn.title='Thème · '+(gold?'Carbone & Or':'Arcade');btn.setAttribute('aria-label',btn.title);
  for(const b of picker.querySelectorAll('button[value]:not([value=""])'))b.setAttribute('aria-pressed',String(b.value===(gold?'gold':'arcade')))
 }
 const host=document.querySelector('header');
 if(host)host.insertBefore(btn,host.querySelector('button'));else document.querySelector('h1').before(btn);
 document.body.append(picker);
 btn.onclick=()=>{picker.returnValue='';picker.showModal()};
 picker.onclose=()=>{if(picker.returnValue){apply(picker.returnValue);try{localStorage.setItem(key,picker.returnValue)}catch{}}};
 addEventListener('storage',e=>{if(e.key===key)apply(e.newValue)});
 try{apply(localStorage.getItem(key))}catch{apply('arcade')}
})();

;(()=>{
 const panel=document.querySelector('#matrice')||document.querySelector('figure:has(>canvas)');
 if(!panel||(!panel.id&&!document.querySelector('#modeFX')))return;
 const dedicated=!panel.id,body=document.body;
 const style=document.createElement('style');
 style.textContent=`
 @font-face{font-family:GoldDMD;src:url(orbitron-latin-900-normal.woff2)}
 .live #themePick[open]{display:block!important}
 .live header,.live nav{position:fixed;inset:0 0 auto;z-index:110;background:#08091ceb;padding:6px;flex-wrap:wrap;margin:0}
 .live nav{inset:auto 0 0}
 .live figure{width:min(99vw,197dvh);box-sizing:border-box}
 .live header small{font-size:10px;letter-spacing:1px}
 .live header button{min-height:40px;padding:5px 10px}
 .live:has(.ggView:not([hidden])) header{position:fixed}
 body.dmdQuiet.live nav,body.dmdQuiet.live header,body.dmdQuiet #pass,
 body.dmdQuiet :is(#themeBtn,#btnVoice,#voice,#dmdSpeech,#matrice button,.receiver #simulateur){opacity:0!important;pointer-events:none!important}
 .dmdQuiet.live:has(.ggView:not([hidden])) header{opacity:1!important;pointer-events:auto!important}
 .dmdQuiet.live:has(.ggView:not([hidden])) header button{display:none}
 .live header,.live nav,#themeBtn,#btnVoice,#voice,#dmdSpeech,#matrice button,#simulateur{transition:opacity .2s}
 .gold .dmdSurface:after{display:none}
 .dmdSurface{container-type:inline-size}
 .medal{display:none;pointer-events:none}
 html.gold .medal:not([hidden]){
 display:grid;place-items:center;position:absolute;inset:0;margin:auto;box-sizing:border-box;
 width:100%;height:100%;container-type:size;z-index:2;overflow:hidden;
 background:radial-gradient(ellipse at 50% 20%,#fff2b110,transparent 65%),repeating-linear-gradient(130deg,#ffffff06 0 2px,#0002 2px 5px),linear-gradient(#202020,#090909);
 color:#e7c68e;text-align:center;text-transform:uppercase;font-family:GoldDMD,sans-serif}
 .medal:before{content:'';position:absolute;inset:3cqh;border:1px solid #82653d;box-shadow:0 0 0 1px #000,inset 0 0 0 3px #151310,inset 0 0 0 4px #b3955c70;border-radius:3cqh}
 .medal div{position:absolute;width:90%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.28}
 .medal .seat{top:8%;font-size:min(7cqh,4cqw);letter-spacing:.13em}
 .medal .amount{top:50%;transform:translateY(-50%);background:var(--foil);background-clip:text;-webkit-background-clip:text;color:transparent;-webkit-text-fill-color:transparent;filter:drop-shadow(0 .8cqh 0 #533514) drop-shadow(0 1.3cqh 1cqh #000);-webkit-text-stroke:.2cqh #ffe7b0}
 .medal .line{bottom:8%;font:600 min(5.8cqh,3.8cqw)/1.3 system-ui;letter-spacing:.1em;color:#e5cc9d}
 .medal .seat:before,.medal .seat:after{content:'';display:inline-block;width:10%;height:1px;background:linear-gradient(90deg,transparent,#d8b27b);margin:0 3% .35em}
 .medal .seat:after{transform:scaleX(-1)}
 .gold #matrice:has(.medal:not([hidden])) canvas:first-child,.gold .dmdSurface:has(.medal:not([hidden]))>canvas{visibility:hidden}
 `;
 document.head.append(style);
 if(dedicated)panel.classList.add('dmdSurface');
 const plate=document.createElement('div');plate.className='medal';plate.hidden=true;
 plate.innerHTML='<div class="seat"></div><div class="amount"></div><div class="line"></div>';panel.append(plate);
 const [seat,value,line]=plate.children;
 let last='',timer,voice=false,previous='';
 const active=()=>dedicated||!panel.hidden;
 function hide(){body.classList.toggle('dmdQuiet',active()&&!document.querySelector('dialog[open]'))}
 function show(){
  clearTimeout(timer);body.classList.remove('dmdQuiet');
  if(active())timer=setTimeout(hide,3500)
 }
 for(const event of ['pointerdown','pointerup','keydown','input'])document.addEventListener(event,show,true);
 document.addEventListener('close',show,true);
 new MutationObserver(()=>{clearTimeout(timer);hide()}).observe(panel,{attributes:true,attributeFilter:['hidden']});
 hide();
 function speak(text){
  if(!voice)return;
  speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='fr-FR';speechSynthesis.speak(u)
 }
 if(dedicated){
  const btn=document.createElement('button');btn.id='dmdSpeech';btn.textContent='Voix · non';
  document.querySelector('header').append(btn);
  btn.onclick=()=>{
   if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){btn.textContent='Voix indisponible';return}
   voice=!voice;btn.textContent=voice?'Voix · oui':'Voix · non';btn.setAttribute('aria-pressed',String(voice));
   if(voice)speak('Annonces activées');else speechSynthesis.cancel();
  }
 }
 window.dmdScore=(packet,name,blocked=false)=>{
  const [k,n,m,rest,player,total]=packet;
  const key=packet.join('/')+'|'+name;
  if(!k){previous='';plate.hidden=true;return false}
  const dart=!m?'Raté':n===25?(m===2?'Bull':'25'):['','S','D','T'][m]+n;
  const title=['','À toi',dart,'Total','Bust','Victoire','180'][k];
  if(dedicated&&key!==previous){
   previous=key;
   speak(k===1?(name||'Joueur '+player)+', à toi':k===2&&m&&n!==25?['','Simple ','Double ','Triple '][m]+n:k===3?'Total '+total:title);
  }
  if(blocked||!document.documentElement.classList.contains('gold')){plate.hidden=true;return false}
  if(last!==key){
   last=key;
   seat.textContent=(name||'Joueur '+player).slice(0,16);
   const main=String(k===1?rest:k===3?total:title);
   value.textContent=main;
   value.style.fontSize='min(40cqh,'+(75/main.length)+'cqw)';
   line.textContent=k===1?'À toi de jouer':k===5?'Partie gagnée':k===3?'Total  ·  Reste '+rest:k===4?'Tour annulé':(k===6?180:n*m)+' pts  ·  Reste '+rest;
  }
  plate.hidden=false;return true;
 }
})();
