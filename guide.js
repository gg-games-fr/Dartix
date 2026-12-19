(()=>{
const d=document.createElement('dialog');
d.id='coach';
d.innerHTML=`<style>
#coach{margin:auto;padding:18px;border:1px solid #53edff;color:white;background:radial-gradient(ellipse at 18% 40%,#28205b,#080920 65%);border-radius:20px;width:min(94vw,560px);max-height:94dvh;overflow:auto;box-shadow:0 0 32px #1ccaff44}
#coach::backdrop{background:#020217e8}
#coach section{display:grid;grid-template-columns:32% 1fr;align-items:center;gap:8px;margin:12px 0}
#coach svg{width:100%;max-height:42dvh;overflow:visible}
#coach p{font:500 clamp(15px,3.8vw,19px)/1.44 system-ui;margin-top:12px}
#coach strong{color:#56faff;font-size:clamp(15px,4vw,20px)}
#coach button{padding:10px;font-size:12px;min-height:42px}
#coach .bar{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}
#coach small{color:#ffc55b}
@media(prefers-reduced-motion:no-preference){
#coach svg{animation:hoverdart 3s ease-in-out infinite alternate}
#coach .wave{transform-origin:98px 172px;animation:wave 2s infinite alternate}
#coach .mouth{transform-origin:65px 146px;animation:chat .32s ease-in-out 12 alternate}
@keyframes hoverdart{to{transform:translateY(-6px) rotate(3deg)}}
@keyframes wave{to{transform:rotate(-17deg)}}
@keyframes chat{to{transform:scaleY(2.4)}}}
</style>
<div class="bar"><small id="step"></small><button class="btn" id="skipGuide">Passer ✕</button></div>
<section><svg viewBox="0 0 140 290" aria-hidden="true">
<defs><linearGradient id="steel"><stop stop-color="#222731"/><stop offset=".24" stop-color="#fafafa"/><stop offset=".56" stop-color="#8f949b"/><stop offset=".81" stop-color="#424754"/><stop offset="1" stop-color="#10121b"/></linearGradient><linearGradient id="wing"><stop stop-color="#48131c"/><stop offset=".45" stop-color="#bd4242"/><stop offset="1" stop-color="#36101c"/></linearGradient></defs>
<g transform="rotate(12 65 144)" stroke="#141521" stroke-width="1.6" stroke-linejoin="round" fill="url(#steel)">
<path d="M65 70L35 44V16Q35 8 65 2Q95 8 95 16V44Z" fill="#262635" stroke="#cf9475"/>
<path d="M65 70L45 10L58 5L65 56L74 5L86 11Z" fill="url(#wing)" stroke="#bc816b"/>
<path d="M65 68L36 24M65 68L94 24" stroke="#c99279"/>
<path d="M65 10L71 99H59Z"/><path d="M59 68H71M56 101H74" stroke="#d58d69" stroke-width="3"/>
<path d="M61 218H69L65 286Z"/>
<path d="M49 154Q13 168 39 191L46 184L31 173L52 165Z"/><circle cx="41" cy="189" r="7"/>
<path d="M80 152L101 168L97 177L76 163Z"/>
<g class="wave"><path d="M94 172L109 148L117 155Q100 187 94 172Z"/><circle cx="98" cy="172" r="5"/>
<path d="M109 152Q103 146 110 133Q115 132 114 142L128 132Q136 130 126 140Q139 134 131 143Q121 157 109 152Z"/></g>
<path d="M58 97H72L79 112L76 211L70 231H60L54 211L51 112Z"/>
<path d="M51 112H79M52 161H78M53 176H77M54 203H76" stroke="#b1745b" stroke-width="3"/>
<path d="M54 165H76M54 169H76M54 173H76M54 208H76M55 181L60 188L56 199M74 181L69 188L73 199" fill="none"/>
<g fill="white"><path d="M54 132Q59 127 63 132Q59 136 54 132M67 132Q71 127 76 132Q71 136 67 132"/></g>
<circle cx="60" cy="132" r="1.6"/><circle cx="72" cy="132" r="1.6"/>
<path d="M53 125L63 128M67 128L76 125" stroke-width="3"/>
<path d="M65 132L63 139L67 140" fill="none"/>
<path class="mouth" d="M58 144Q65 147 73 143Q66 151 58 144" fill="#311e31"/>
</g></svg><div><strong></strong><p></p></div></section>
<div class="bar"><button class="btn" id="listenGuide">♫ Écouter</button><button class="btn" id="backGuide">Retour</button><button class="btn green solid" id="forwardGuide">Suite →</button></div>`;
document.body.append(d);
const steps=[
['Prépare tes écrans','Mets le téléphone et les deux tablettes sur le même Wi-Fi avec Internet. Ouvre Dartix dans Chrome et autorise l’accès au réseau local si Chrome le demande.'],
['Tablette des scores','Sur le téléphone, lance Détecter la cible. Dans Menu, touche « Connecter une tablette ». Scanne le QR code avec la première tablette et ouvre le lien. Tu peux y corriger les scores.'],
['Tablette DMD','Retourne dans Menu sur le téléphone. Touche « Connecter un DMD virtuel ». Scanne ce deuxième code avec l’autre tablette. Touche « Activer le son », puis « Plein écran ».'],
['À chacun son animation','Dans Studio, sélectionne ton pseudo et touche « Envoyer vers Dartix ». Sur le même téléphone et dans le même navigateur, utilise ce pseudo dans ta partie. Je change les effets à chaque tour !']];
let i=0,voice=false;
const get=s=>d.querySelector(s);
function read(){if(!window.speechSynthesis)return;speechSynthesis.cancel();if(voice){const u=new SpeechSynthesisUtterance(steps[i].join('. '));u.lang='fr-FR';speechSynthesis.speak(u)}}
function paint(){
 get('#step').textContent='DARTIX   /   '+(i+1)+' sur 4';get('strong').textContent=steps[i][0];get('p').textContent=steps[i][1];
 get('#backGuide').disabled=!i;get('#forwardGuide').textContent=i===3?'Jouer':'Suite →';d.scrollTop=0;read()
}
get('#listenGuide').hidden=!window.speechSynthesis;
get('#listenGuide').onclick=()=>{voice=!voice;get('#listenGuide').textContent=voice?'Couper':'♫ Écouter';read()};
get('#skipGuide').onclick=()=>d.close();
get('#backGuide').onclick=()=>{if(i)i--;paint()};
get('#forwardGuide').onclick=()=>{if(i===3)d.close();else{i++;paint()}};
d.onclose=()=>{if(voice)window.speechSynthesis?.cancel();try{localStorage.setItem('guide24','lu')}catch{}};
window.openGuide=(auto=false)=>{try{if(auto&&localStorage.getItem('guide24'))return}catch{}i=0;d.showModal();paint()};
document.getElementById('guideLink').onclick=()=>openGuide()
})();
