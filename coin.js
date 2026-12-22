(()=>{
const style=document.createElement('style');style.textContent=`
.ggView{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:4vmin;perspective:1200px;background:radial-gradient(ellipse at 50% 46%,#351056,#0c0824 52%,#030414);z-index:4;pointer-events:none;color:#b1edff;font:700 clamp(10px,2vmin,16px) system-ui;letter-spacing:.24em;text-align:center}
.ggView[hidden]{display:none!important}
.ggView:before{content:'';position:absolute;inset:0;opacity:.38;background:radial-gradient(#9cf 1px,transparent 1.4px) 0 0/71px 63px,radial-gradient(#ff69ed 1px,transparent 1.5px) 19px 31px/103px 95px;mask-image:radial-gradient(ellipse,black,transparent 85%)}
.ggView:after{content:'';position:absolute;left:25%;right:25%;height:4%;bottom:9%;background:radial-gradient(ellipse,#ad43f590,transparent 67%);filter:blur(4px)}
.ggCoin{width:min(54vmin,330px);aspect-ratio:1;position:relative;transform-style:preserve-3d;animation:ggStart 2.9s cubic-bezier(.27,.44,.49,1) both,ggLoop 2.9s linear 2.9s infinite}
.ggCoin i{position:absolute;box-sizing:border-box;display:block}
.ggCoin .side{inset:0;background:#210634 url(gg.svg?r=2) center/100%;border-radius:50%;backface-visibility:hidden;overflow:hidden;box-shadow:0 0 22px #8e36ff77,inset 0 0 0 1px #fff3a7,inset 0 -7px 10px #240428a8,inset 0 5px 8px #fff7bf99}
.ggCoin .side:after{content:'';position:absolute;inset:0;background:linear-gradient(115deg,transparent 34%,#fff5 49%,transparent 62%);animation:glint 1.425s linear infinite}
.ggCoin .rim{left:47.45%;top:43.5%;width:5.1%;height:13%;background:linear-gradient(90deg,#8c491d,#ffe288 18%,#ab6226 29%,#ffe8ac 51%,#bf732d 63%,#ffecaa 85%,#8d4426);border-block:1px solid #ffdf97}
@keyframes glint{from{transform:translateX(-105%)}to{transform:translateX(105%)}}
@keyframes ggLoop{from{transform:rotateZ(-4deg) rotateX(10deg) rotateY(700deg)}to{transform:rotateZ(-4deg) rotateX(10deg) rotateY(1420deg)}}
@keyframes ggStart{0%{transform:scale(.38) rotateZ(-20deg) rotateY(-46deg);opacity:0}13%{opacity:1}78%,100%{transform:scale(1) rotateZ(-4deg) rotateX(10deg) rotateY(700deg)}}
#intro .ggCoin{width:min(69vmin,440px);animation:ggStart 2.9s cubic-bezier(.27,.44,.49,1) both}
#intro .ggView{cursor:pointer;pointer-events:auto}
#intro button{background:#100c26;color:#dfdcff;border:1px solid #706696;border-radius:30px;position:absolute;right:5%;top:6%;padding:10px 18px;font:14px system-ui}
main:has(.ggView),figure:has(.ggView){position:relative}
figure .ggCoin{width:min(43vmin,36vw,300px)}
main .ggCoin{width:min(42vmin,45vw,320px)}
@media(prefers-reduced-motion:reduce){.ggCoin,#intro .ggCoin,.ggCoin .side:after{animation:none}}
`;document.head.append(style);
function build(root,text){
 const view=document.createElement('div');view.className='ggView';
 view.innerHTML='<div class="ggCoin" aria-hidden="true"></div><span></span>';
 view.lastChild.textContent=text;
 const coin=view.firstChild;
 function piece(cls,transform){const s=document.createElement('i');s.className=cls;s.style.transform=transform;coin.append(s);return s}
 for(let i=0;i<64;i++)piece('rim','rotateZ('+i*5.625+'deg) translateY(-384%) rotateX(90deg)').style.filter='brightness('+(0.78+0.29*Math.cos(i*Math.PI/32+.75)+.2*Math.cos(i*Math.PI/8))+')';
 piece('side','rotateY(0deg) translateZ(var(--thick))');piece('side','rotateY(180deg) translateZ(var(--thick))');
 root.append(view);
 const size=()=>coin.style.setProperty('--thick',coin.offsetWidth*.065+'px');size();new ResizeObserver(size).observe(coin);
 return view
}
window.ggIntro=root=>new Promise(resolve=>{
 const view=build(root,'GG GAMES  •  PRÉSENTE');
 const btn=document.createElement('button');btn.textContent='Passer ›';view.append(btn);
 const end=()=>{clearTimeout(timer);view.remove();resolve()};
 const timer=setTimeout(end,matchMedia('(prefers-reduced-motion: reduce)').matches?950:2900);
 view.onclick=end;btn.focus({preventScroll:true})
});
let waiting;
window.ggWait=on=>{
 if(!on&&!waiting)return;
 if(!waiting?.isConnected)waiting=build(document.querySelector('figure')||document.querySelector('main'),'GG GAMES  •  PRÉSENTE');
 waiting.hidden=!on
};
})();
