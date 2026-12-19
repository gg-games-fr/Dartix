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
function art(g,id,a,color){
 g.save();g.fillStyle='#060926';g.fillRect(0,0,128,64);
 const pi=Math.PI;
 function line(x,y,u,v,col,w=1){g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
 function dot(x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill()}
 function dart(x,y,angle){g.save();g.translate(x,y);g.rotate(angle);line(0,0,34,0,'white');line(6,0,19,0,'#ffb235',4);for(let m of [-1,1]){g.fillStyle=m===1?color:'#fd418e';g.beginPath();g.moveTo(27,0);g.lineTo(34,7*m);g.lineTo(43,6*m);g.lineTo(39,0);g.fill()}g.restore()}
 for(let i=0;i<24;i++)dot((1400+i*47-a*16)%128,(i*39)%64,.8,i%2?color:'#766baa');
 if(id===6){
 g.fillStyle='#ffcb48';g.fillRect(20,31,5,14);g.fillRect(11,44,23,4);
 for(let i of [12,33]){dot(i,20,9,'#ffcb48');dot(i,20,6,'#161428')}
 g.fillStyle='#ffce55';g.fillRect(10,11,25,11);dot(22,23,12,'#ffbb19');line(13,14,30,14,'white',2);
 for(let i=0;i<18;i++)line(i*7,(i*23+a*31)%64,i*7+1,(i*23+a*31)%64+3,i%2?color:'#fa5199',2)
 }else if(id===7){
 for(let i=0;i<3;i++)dart(5+(a*52+i*33)%100,9+i*22,pi)
 }else{
 dot(25,31,24,color);dot(25,31,23,'#121329');
 for(let i=0;i<20;i++)for(let r of [21,19,14,12]){
 g.fillStyle=r===21||r===14?(i%2?'#15cca5':'#ff3159'):(i%2?'#ffe6b4':'#181730');
 g.beginPath();g.moveTo(25,31);g.arc(25,31,r,(i-5.5)*pi/10,(i-4.5)*pi/10);g.fill()}
 dot(25,31,4,'#16cc92');dot(25,31,2,'#ff1644');
 if(id===4)for(let i=0;i<12;i++)line(24+i*9,13+Math.sin(i+a*19)*9,33+i*9,13+Math.sin(i+1+a*19)*9,color,2);
 for(let i=0;i<(id===1?3:1);i++){
 let v=a-.49*i,d=Math.max(0,1-v/.32),bounce=id===5?Math.max(0,v-.32):0;
 if(v<0)continue;
 let x=25+d*100+43*bounce,y=31-[0,13,13,20,0,0][id]-d*22+80*bounce*bounce;
 dart(x,y,[-.5,-.35,-.65][i]+bounce*6);
 if(v>.32&&v<.64)for(let j=0;j<12;j++)dot(x+Math.cos(j*2.62)*(v-.32)*70,y+Math.sin(j*2.62)*(v-.32)*70,1.4,'#ffda57')
 }}
 g.restore()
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
 ctx.fillStyle='#05041a';ctx.fillRect(0,0,128,64);
 if(f.effect===0)for(let j=0;j<7;j++){
 let q=(a*.82+j*.37+.46)%1;ctx.fillStyle=['#ff329c','#49faff','#ffbd32'][j%3];
 for(let k=0;k<22;k++){let ang=k*6.28/22,r=q*(14+k%3*6);ctx.fillRect(Math.round((j*37+9)%128+Math.cos(ang)*r),Math.round((j*41+12)%64+Math.sin(ang)*r+q*q*7),2,2)}}
 if(f.effect===1)for(let x=0;x<128;x++){let h=19+9*Math.sin(x*.27+8*a)+7*Math.cos(x*.7-12*a)+4*Math.sin(x*5+a*17);['#d42d59','#ff600e','#ffde45'].forEach((col,i)=>{ctx.fillStyle=col;ctx.fillRect(x,64-Math.floor(h*(1-i*.36)),1,45)})}
 if(f.effect===2)for(let j=0;j<5;j++){ctx.strokeStyle=f.light;ctx.beginPath();ctx.arc(64,32,(j*15+a*32+4)%75,0,7);ctx.stroke()}
 if(f.effect>=5)art(ctx,f.effect-5,a,f.light);
 ctx.drawImage(D,0,0);ctx.font=Math.min(40,Math.max(9,Math.floor(150/(f.txt.length||1))))+'px orb, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
 let x=f.effect===3?190-252*a/f.duration:64;let max=117;if(f.effect>=5){x=88;max=72;ctx.font=Math.min(28,Math.max(9,Math.floor(100/(f.txt.length||1))))+'px orb,sans-serif';ctx.fillStyle=f.light;ctx.fillRect(54,52,68,1);ctx.save();ctx.font='9px orb';ctx.fillText(person.toUpperCase(),88,12,70);ctx.restore()}ctx.lineWidth=4;ctx.strokeStyle='#080720';ctx.strokeText(f.txt,x,33,max);ctx.fillStyle=f.ink;ctx.fillText(f.txt,x,33,max);

 return true
}
