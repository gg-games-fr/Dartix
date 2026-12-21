const gags=[
 ['Le mur','AÏE !',10],
 ['Cible en fuite','RATÉ !',18],
 ['Le moustique','BZZZ !',9],
 ['La poule','COT COT !',23],
 ['Double vue','JE VOIS DOUBLE',12],
 ['Le melon','QUEL EGO !',26],
 ['L’escargot','ÇA VIENT…',21],
 ['La banane','OUUPS !',18]
];
function cartoon(g,id,t,color){
 const dark='#110d2a',gold='#ffd342',pink='#ff4478',white='#fffaea',blue='#51edff',green='#74f793';
 const a=t%2.6,b=Math.sin(11*a),jump=Math.abs(b),hit=a>.57;
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
 function oval(x,y,w,h,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill()}
 function stroke(x,y,u,v,c,r=2){g.strokeStyle=c;g.lineWidth=r;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
 function eye(x,y,dx=0){oval(x,y,4,5,white);oval(x+dx,y,2,3,dark)}
 function target(x,y,r){[pink,white,pink,white,pink].forEach((c,i)=>oval(x,y,r*(5-i)/5,r*(5-i)/5,c))}
 function dart(x,y,ang=0){g.save();g.translate(x,y);g.rotate(ang);stroke(0,0,25,0,white);stroke(4,0,15,0,gold,4);stroke(20,0,27,-4,pink,4);stroke(20,0,27,4,blue,4);g.restore()}
 g.save();g.beginPath();g.rect(0,0,53,64);g.clip();rect(0,0,53,64,'#111033');
 oval(25,55,20,2,'#432467');
 const x=22+Math.max(0,1-a/.57)*57;
 if(id===0){
 g.translate(hit?b*Math.exp(-5*(a-.57))*4:0,0);
 for(let j=0;j<6;j++)for(let i=-1;i<3;i++)rect(17*i+j%2*8,6+8*j,16,7,j%2?'#b34352':'#d26354');
 eye(18,21,1);eye(30,21,1);oval(24,41,6,hit?5+jump:1,dark);dart(x,32,hit?.3*b*Math.exp(-3*(a-.57)):0);
 if(hit)oval(12,27+(a*21)%16,2,3,blue);
 }else if(id===1){
 const y=33-23*Math.max(0,Math.sin((a-.29)*5))*(a<1?1:0);
 for(let i of [-1,1]){stroke(24+i*6,y+9,24+i*11,y+20,gold,3);stroke(24+i*11,y+20,19+i*11,y+20,white,3)}
 target(24,y,14);eye(19,y-5,1);eye(29,y-5,1);dart(76-100*a,34)
 }else if(id===2){
 target(15,31,14);let u=hit?25:31+9*b,v=hit?31:30+13*Math.cos(a*12);
 if(hit)dart(19,31,.18*b);
 for(let i of [-1,1])oval(u+i*5,v-6,5,2+3*jump,blue);
 oval(u,v,8,7,dark);rect(u-3,v-6,3,12,gold);eye(u+4,v-2,-1);
 stroke(u+9,v,u+15,v+4,white,1)
 }else if(id===3){
 for(let i of [-1,1])stroke(22+6*i,39,22+8*i,52+3*b*i,gold,3);
 if(a>1)oval(9,49,5,6,'#ffe0a6');
 g.translate(0,-jump*5);oval(22,37,16,13,white);oval(29,23,11,12,white);
 for(let i=0;i<3;i++)oval(22+i*5,12,3,5,pink);
 eye(32,22,1);rect(37,26,10,3,gold);rect(37,29+jump*3,8,2,gold);oval(16,35+b*6,10,5,'#c7c1ed')
 }else if(id===4){
 for(let i of [-1,1]){let u=26+i*(9+3*b);target(u,20,11);eye(u,20,i)}
 oval(26,42,18,11,gold);for(let i of [-1,1]){eye(26+7*i,39,i*b*2);stroke(26+6*i,31,26+7*i,34,dark)}
 oval(26,47,3,3,dark)
 }else if(id===5){
 const r=11+10*Math.min(1,a*1.4);rect(21,43,11,11,pink);oval(26,30,r,r,green);
 for(let i of [-1,1]){eye(26+i*7,28,1);stroke(26,33,26+i*7,39,dark);stroke(26,41,26+i*7,38,dark)}
 rect(17,26-r,18,5,gold);for(let i=0;i<3;i++)rect(17+7*i,21-r,4,6,gold)
 }else if(id===6){
 g.translate(5*a,2*b);oval(19,46,16,5,green);oval(30,39,5,10,green);
 for(let i of [-1,1]){stroke(30,35,30+6*i,24+b*i,green);eye(30+6*i,24+b*i,1)}
 oval(14,36,12,12,pink);for(let j=0;j<55;j++){let v=j*.21;rect(14+v*.78*Math.cos(v),36+v*.78*Math.sin(v),2,2,gold)}
 dart(32,9,Math.PI)
 }else{
 g.translate(25,33-8*jump);g.rotate(b*.8);oval(0,0,20,17,gold);oval(-6,-8,19,17,'#111033');
 for(let i of [-1,1]){eye(7+5*i,7,i);stroke(4+6*i,12,3+12*i,22,white)}
 rect(13,-15,6,5,'#ab582a');oval(7,14,3,2,dark)
 }
 g.restore();rect(52,5,1,54,color)
}

function art(g,id,a,color){
 if(id>=8)return cartoon(g,id-8,a,color);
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


const sheetCache=new WeakMap();
function validGif(v){
 return !v||(typeof v.src==='string'&&v.src.startsWith('data:image/jpeg;base64,')&&v.src.length<3000000&&
 Array.isArray(v.times)&&v.times.length>0&&v.times.length<=90&&v.times.every((n,i)=>Number.isFinite(n)&&n>(v.times[i-1]||0)&&n<=7100)&&[.5,1,1.5,2].includes(v.speed))
}
function paintScene(ctx,D,f,a,person){
 ctx.fillStyle='#05041a';ctx.fillRect(0,0,128,64);
 if(f.effect===0)for(let j=0;j<7;j++){
 let q=(a*.82+j*.37+.46)%1;ctx.fillStyle=['#ff329c','#49faff','#ffbd32'][j%3];
 for(let k=0;k<22;k++){let ang=k*6.28/22,r=q*(14+k%3*6);ctx.fillRect(Math.round((j*37+9)%128+Math.cos(ang)*r),Math.round((j*41+12)%64+Math.sin(ang)*r+q*q*7),2,2)}}
 if(f.effect===1)for(let x=0;x<128;x++){let h=19+9*Math.sin(x*.27+8*a)+7*Math.cos(x*.7-12*a)+4*Math.sin(x*5+a*17);['#d42d59','#ff600e','#ffde45'].forEach((col,i)=>{ctx.fillStyle=col;ctx.fillRect(x,64-Math.floor(h*(1-i*.36)),1,45)})}
 if(f.effect===2)for(let j=0;j<5;j++){ctx.strokeStyle=f.light;ctx.beginPath();ctx.arc(64,32,(j*15+a*32+4)%75,0,7);ctx.stroke()}
 if(f.effect>=5)art(ctx,f.effect-5,a,f.light);
 if(f.gif&&validGif(f.gif)){
  const v=f.gif;
  let im=sheetCache.get(v);if(!im){im=new Image();im.src=v.src;sheetCache.set(v,im)}
  const len=v.times.at(-1),elapsed=a*1000*v.speed;
  let i=v.times.findIndex(end=>end>(v.loop?elapsed%len:elapsed));
  if(i<0)i=v.times.length-1;
  if(im.complete&&im.naturalWidth===128)ctx.drawImage(im,0,i*64,128,64,0,0,128,64)
 }
 ctx.drawImage(D,0,0);ctx.font=Math.min(40,Math.max(9,Math.floor(150/(f.txt.length||1))))+'px orb, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
 let x=f.effect===3?190-252*a/f.duration:64;let max=117;if(f.effect>=5){x=88;max=72;ctx.font=Math.min(28,Math.max(9,Math.floor(100/(f.txt.length||1))))+'px orb,sans-serif';ctx.fillStyle=f.light;ctx.fillRect(54,52,68,1);ctx.save();ctx.font='9px orb';ctx.fillText(person.toUpperCase(),88,12,70);ctx.restore()}ctx.lineWidth=4;ctx.strokeStyle='#080720';ctx.strokeText(f.txt,x,33,max);ctx.fillStyle=f.ink;ctx.fillText(f.txt,x,33,max);


}
