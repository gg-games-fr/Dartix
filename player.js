function more(id,play,notes){
 const hit=d=>{play(d,.1,4900,370,.55,'noise');play(d,.21,245,61,.38)};
 const ring=(hz,d=0)=>[1,2.01,3.8,5.1].forEach((v,i)=>play(d,1.5,hz*v,hz*v,.19/(1+i)));
 switch(id){
 case 0:play(0,.35,2900,240,.3,'noise',.23);hit(.32);break;
 case 1:[.32,.81,1.3].forEach(hit);break;
 case 2:play(0,.75,2100,230,.12,'sine',.25);break;
 case 3:play(0,.1,520,120,.35,'triangle');play(.02,.08,2100,320,.4,'noise');break;
 case 4:ring(900,.32);play(.35,.55,860,140,.13);hit(.89);break;
 case 5:ring(720,.32);ring(1050,.5);break;
 case 6:for(let i=0;i<8;i++)play(i*.046,.24,10000,160,.38,'noise');play(.31,1,145,35,.28);break;
 case 7:for(let i=0;i<22;i++)play(i*.06,.15,2000,310,.09+i*.009,'noise');hit(1.34);break;
 case 8:for(let i=0;i<110;i++)play(Math.random()*1.8,.14,1800+Math.random()*4900,550,.14,'noise');break;
 case 9:[392,392,523,659,784].forEach((v,i)=>play(i*.17,i===4?1:.27,v,v,.105,'sawtooth'));break;
 case 10:for(let i=0;i<3;i++)play(i*.32,.33,390,125,.13,'square');break;
 case 11:for(let i=0;i<7;i++)play(i*.11,.21,620-i*57,110+i*34,.17,'triangle');break;
 case 12:notes([440,440,440,880],.5);break;
 case 13:play(0,.39,2200,57,.15,'sawtooth');break;
 case 14:notes([988,1319],.075);break;
 case 15:[0,.16,.32,.65,.81,1].forEach(hit);ring(392,1.15);break;
 case 16:notes([830,1108],.12);break;
 case 17:for(let i=0;i<6;i++)play(i*.21,1.7,580,80,.64,'noise');break;
 case 18:ring(164);ring(167);break;
 case 19:notes([262,330,392,523,659,784,1047],.07)
 }
}
const D=document.createElement('canvas'),pen=D.getContext('2d');D.width=128;D.height=64;
let stamp=0,queue=[],person='',frame=-1,clipAudio,f;
function image(src){const id=++stamp;pen.clearRect(0,0,128,64);if(!src)return;const im=new Image;im.onload=()=>{if(stamp===id){let r=Math.min(128/im.width,64/im.height);pen.drawImage(im,(128-im.width*r)/2,(64-im.height*r)/2,im.width*r,im.height*r)}};im.src=src}

function profileSound(){
 silence();clipAudio?.pause();if(!enabled)return;
 if(!f)return fx(...current);
 if(f.tone===6&&f.clip){clipAudio=new Audio(f.clip);clipAudio.volume=level.value/100;clipAudio.play().catch(()=>label.textContent='Audio indisponible');return}
 if(f.tone>=7)return fx(9,f.tone-7);
 if(f.tone<5)fx(...[[6],[2,20,3],[2,20,1],[2,25,2],[5]][f.tone])
}
level.addEventListener('input',()=>{if(clipAudio)clipAudio.volume=level.value/100});
function loadProfile(msg,first){
 queue=msg.scenes||[];person=msg.player||'';frame=-1;f=null;silence();clipAudio?.pause();
 if(queue.length)profileFrame(start,first);
 else if(!first)profileSound()
}
function profileFrame(now,mute=false){
 if(!queue.length)return false;
 let a=(now-start)/1000,i=0;
 while(i<queue.length&&a>=queue[i].duration)a-=queue[i++].duration;
 if(i===queue.length){queue=[];f=null;silence();clipAudio?.pause();return false}
 if(i!==frame){frame=i;f=queue[i];image(f.pic);if(!mute)profileSound()}
 paintScene(ctx,D,f,a,person);
 return true
}
