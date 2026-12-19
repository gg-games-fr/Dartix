let ac,master,bus,noise,enabled=false;
const sound=document.querySelector('#audio'),level=document.querySelector('#level');
level.oninput=()=>master?.gain.setTargetAtTime(level.value/100,ac.currentTime,.02);
sound.onclick=async()=>{
 try{
 if(!ac){
 ac=new AudioContext();master=ac.createGain();master.connect(ac.destination);level.oninput();
 noise=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);
 const a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=2*Math.random()-1;
 }
 await ac.resume();enabled=!enabled;
 sound.textContent=enabled?'Couper le son':'Activer le son';
 if(enabled)profileSound();else{silence();clipAudio?.pause()}
 }catch{sound.textContent='Réessayer le son'}
};
function silence(){if(bus)bus.gain.setTargetAtTime(0,ac.currentTime,.009)}
function fx(k,n,m){
 if(!enabled)return;
 silence();bus=ac.createGain();bus.connect(master);
 const now=ac.currentTime+.01;
 function play(delay,duration,hz,end,vol,type='sine',attack=.005){
 const t=now+delay,g=ac.createGain(),src=type==='noise'?ac.createBufferSource():ac.createOscillator();
 let f=src;
 if(type==='noise'){src.buffer=noise;f=ac.createBiquadFilter();f.type='lowpass';src.connect(f)}
 else src.type=type;
 f.frequency.setValueAtTime(hz,t);f.frequency.exponentialRampToValueAtTime(end,t+duration);
 f.connect(g);g.connect(bus);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+attack);
 g.gain.exponentialRampToValueAtTime(.0001,t+duration);
 src.start(t,...(type==='noise'?[Math.random()*.7]:[]));src.stop(t+duration);
 }
 const notes=(ns,step=.105)=>ns.forEach((v,i)=>play(step*i,.48,v,v,.17,'triangle'));
 if(k===9)return more(n,play,notes);
 if(k===5||k===6){
 for(const d of [0,.4,.85,1.3,1.7]){
 if(d)play(d-.29,.31,680,2350,.1,'sine',.21);
 play(d,.65,162,42,.33);play(d,1,3100,160,.52,'noise');
 for(let i=0;i<16;i++)play(d+.05+Math.random()*.38,.09,8500,2200,.135,'noise');
 }
 if(k===5)notes([523,659,784,1047,1319],.19);
 }else if(k===2&&m===3){
 play(0,1.95,1500,140,.68,'noise',.19);
 for(let i=0;i<36;i++)play(Math.random()*1.25,.04+Math.random()*.11,4200,610,.09+Math.random()*.16,'noise');
 }else if(k===2&&n===25)notes(m===2?[440,880,1320,1760]:[440,660,880]);
 else if(k===4)play(0,.8,300,65,.21,'sawtooth');
 else if(k===2&&!m)play(0,.42,610,105,.17);
 else if(k===2){play(0,.22,215,70,.34);play(0,.09,4800,400,.35,'noise');if(m===2)notes([659,988])}
 else notes(k===3?[392,494,587]:[523,784]);
}
