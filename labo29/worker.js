importScripts('tf.min.js');
const weights=[-1.1726598739624023, 1.903883934020996, -0.05844258517026901, 0.7510451674461365, -0.2932695746421814, 0.25980404019355774, 0.6591671109199524, -0.3954821527004242, 1.7226698398590088, 1.6302762031555176, -0.7430756688117981, 1.4821593761444092, 1.3186146020889282, 0.7325928807258606, -1.5737897157669067, -1.7620731592178345, 2.4948604106903076, -0.6715788245201111, -1.3006497621536255, 2.109940528869629, -0.5556888580322266, -1.391334056854248, 0.7893809676170349];
const ORDER=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
const RING={bull:6.35,outer:15.9,tIn:99,tOut:107,dIn:162,dOut:170};
function scoreFromBoard(x,y){
  const r=Math.hypot(x,y);
  if(r>RING.dOut)return {num:0,mult:0,r};
  if(r<=RING.bull)return {num:25,mult:2,r};
  if(r<=RING.outer)return {num:25,mult:1,r};
  let a=Math.atan2(x,-y)*180/Math.PI;if(a<0)a+=360;
  const num=ORDER[Math.floor(((a+9)%360)/18)];
  let mult=1;if(r>=RING.tIn&&r<=RING.tOut)mult=3;else if(r>=RING.dIn)mult=2;
  return {num,mult,r};
}
function applyH(H,x,y){const w=H[2][0]*x+H[2][1]*y+H[2][2];return [(H[0][0]*x+H[0][1]*y+H[0][2])/w,(H[1][0]*x+H[1][1]*y+H[1][2])/w];}
function infer(rows){
 return tf.tidy(()=>Array.from(tf.tensor2d(rows).mul(weights).sum(1).softmax().dataSync()))
}
tf.setBackend('cpu').then(async()=>{
 await tf.ready();infer(Array(41).fill(Array(23).fill(0)));postMessage({ready:true})
})
onmessage=({data:{id,strip,line,H,delta}})=>{
 const [x,y,m,b,v]=line,rows=[],scores=[];
 for(let h=-16;h<=24;h++){
  const u=Math.round(x)+h,t=m*u+b,f=[Math.abs(h)/16,h/16];
  for(const off of [-12,-6,-3,0,3,6,12]){
   let dark=0,change=0,bright=0;
   for(let j=0;j<9;j++){
    const i=6*(h+off+28)+2*j,c=strip[i],d=strip[i+1]+delta-c;
    dark+=Math.min(1,Math.max(0,d/60));change+=Math.min(1,Math.abs(d)/40);bright+=c/255
   }
   f.push(dark/9,change/9,bright/9)
  }
  rows.push(f);const [X,Y]=applyH(H,u+.5,t+.5),s=scoreFromBoard(X,Y);
  scores.push({num:s.num,mult:s.mult,X,Y,u,t})
 }
 const probs=infer(rows),votes=new Map();
 scores.forEach((s,i)=>{const k=s.num*4+s.mult;votes.set(k,(votes.get(k)||0)+probs[i])});
 const [key,mass]=[...votes].sort((a,b)=>b[1]-a[1])[0];
 let best=-1,tip;
 scores.forEach((s,i)=>{if(s.num*4+s.mult===key&&probs[i]>best){best=probs[i];tip=s}});
 postMessage({id,tip,eligible:mass>=.8&&v>=25&&tip.mult>0})
}
