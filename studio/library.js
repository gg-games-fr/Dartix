(()=>{
const gifs=['Fou rire 😂','Coup de cœur','Lunettes cool','Surprise','Le mur','Cible en fuite','Moustique','Poule','Double vue','Melon','Escargot','Banane'];
const dictionary={'rire':'laugh','poule':'chicken','applaudissements':'applause','victoire':'victory','chat':'cat','chien':'dog','feu':'fire','explosion':'explosion','fou rire':'laughter','fléchettes':'darts','orage':'thunder','cloche':'bell','feux d’artifice':'fireworks'};
let kind='gif',favorites=false,items=[],token=0,task=0,chosen,frames,buffer,source,cache=new Map();
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
const note=t=>$('notice').textContent=t;
const native=[...$('tone').options].map((o,i)=>({name:o.textContent,id:'a'+i,tone:i,kind:'audio'})).filter(o=>![5,6].includes(o.tone));
const local=gifs.map((name,i)=>({name,id:'g'+i,url:gifBank[i],kind:'gif'})).concat(native);
const fixed=()=>local.filter(x=>x.kind===kind);
function hide(){task++;source?.stop();chosen=null;frames=buffer=null;$('editor').hidden=true;note('')}
function enter(k){token++;hide();$('mediaURL').value='';kind=k;$('base').hidden=k!=='anim';$('videos').hidden=k!=='video';$('lib').hidden=k==='anim'||k==='video';
 for(let b of $('tabs').children)b.classList.toggle('on',b.dataset.k===k);
 if(k==='anim'||k==='video')return;
 $('find').value='';$('find').placeholder=k==='gif'?'Rire, poule, banane…':'Impact, gong, laser…';
 $('localFile').accept=k==='gif'?'image/gif':'audio/*';
 $('uploadLabel').textContent=k==='gif'?'Importer un GIF':'Importer un son';
 favorites=false;search()
}
for(let b of $('tabs').children)b.onclick=()=>enter(b.dataset.k);
let offset=0,restricted=true;
function links(){
 const q=encodeURIComponent($('find').value.trim()),box=$('webLinks');box.replaceChildren();
 const sites=kind==='gif'?[['GIPHY','https://giphy.com/search/'+q],['Tenor','https://tenor.com/search/'+(q?q+'-gifs':'')],['Google GIF','https://www.google.com/search?tbm=isch&tbs=itp:animated&q='+q]]:[['Pixabay','https://pixabay.com/sound-effects/search/'+q+'/'],['Freesound','https://freesound.org/search/?q='+q],['Openverse','https://openverse.org/search/audio?q='+q]];
 for(const [name,url] of sites){let a=document.createElement('a');a.textContent=name+' ↗';a.href=url;a.target='_blank';a.rel='noopener noreferrer';box.append(a)}
}
$('find').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('online').click()}};
$('getURL').onclick=()=>{
 try{let u=new URL($('mediaURL').value.trim());if(u.protocol!=='https:'||u.username||u.password)throw Error();
 choose({kind,url:u.href,name:u.pathname.split('/').pop()||u.hostname,page:u.href,lic:'Lien direct',id:'url'+u.href})}
 catch{note('Colle une adresse HTTPS directe vers un fichier.')}
};
function search(){
 links();$('moreWeb').hidden=true;
 token++;items=[];let q=norm($('find').value);
 const pool=favorites?[...cache.values()].filter(x=>x.kind===kind):fixed();
 $('favs').classList.toggle('on',favorites);
 items=pool.filter(x=>norm(x.name).includes(q));renderItems();
 note(items.length?'':favorites?'Aucun favori correspondant.':'Aucun résultat intégré. Essaie la recherche en ligne.')
}
$('find').oninput=search;$('favs').onclick=()=>{favorites=!favorites;search()};
async function star(x){
 try{
 const d=await db(),tr=d.transaction('packs','readwrite'),st=tr.objectStore('packs');
 const next=new Map(cache);
 if(next.has(x.id))next.delete(x.id);else next.set(x.id,x);
 st.put([...next.values()],'favorites3');
 tr.oncomplete=()=>{cache=next;if(favorites)search();else renderItems();d.close()};
 tr.onabort=()=>note('Stockage local plein.')
 }catch{note('Favoris indisponibles.')}
}
db().then(d=>{const r=d.transaction('packs').objectStore('packs').get('favorites3');r.onsuccess=()=>{cache=new Map((r.result||[]).map(x=>[x.id,x]));renderItems();d.close()}}).catch(()=>{});
function renderItems(){
 const grid=$('results');grid.className=kind;grid.replaceChildren();
 for(const x of items){
 const cell=document.createElement('div'),b=document.createElement('button'),fav=document.createElement('button');
 if(x.kind==='gif'){let img=new Image();img.loading='lazy';img.src=x.thumb||x.url;img.alt='';b.append(img)}
 b.append((x.kind==='audio'?'▶ ':'')+x.name);b.onclick=()=>choose(x);
 fav.textContent=cache.has(x.id)?'★':'☆';fav.setAttribute('aria-label','Favori '+x.name);fav.onclick=()=>star(x);
 cell.append(b,fav);grid.append(cell)
 }
}
$('online').onclick=()=>web(false);
$('moreWeb').onclick=()=>web(true);
async function web(more){
 const q=$('find').value.trim().toLowerCase();if(!q)return note('Saisis un mot à rechercher.');
 favorites=false;$('favs').classList.remove('on');const ticket=++token;
 $('moreWeb').hidden=true;
 if(!more){restricted=true;offset=0;items=[];renderItems()}
 note('Recherche sur Wikimedia Commons…');
 const query=(dictionary[q]||q).replace(/[^\p{L}\p{N} -]/gu,' ')+' '+(kind==='gif'?'filemime:image/gif':'filetype:audio');
 const params=new URLSearchParams({action:'query',format:'json',origin:'*',generator:'search',gsrnamespace:'6',gsrsearch:query+(restricted?' haslicense:unrestricted':''),gsroffset:String(offset),gsrlimit:'40',prop:'imageinfo',iiprop:'url|size|mime|extmetadata',iiextmetadatafilter:'LicenseShortName|LicenseUrl',iiurlwidth:'100'});
 try{
 let data;
 for(let retry=0;retry<3;retry++){
 if(retry===1&&!more){restricted=false;params.set('gsrsearch',query);if(!offset)params.delete('gsroffset')}
 if(retry){await new Promise(r=>setTimeout(r,850*retry));if(ticket!==token)return}
 const response=await fetch('https://commons.wikimedia.org/w/api.php?'+params,{signal:AbortSignal.timeout(14000)});
 data=await response.json();if(ticket!==token)return;
 if(!data.error)break;
 if(retry===2||!data.error.code.includes('busy'))throw Error()
 }
 offset=data.continue?.gsroffset;$('moreWeb').hidden=!offset;
 for(const p of Object.values(data.query?.pages||{})){
 const info=p.imageinfo?.[0],lic=info?.extmetadata?.LicenseShortName?.value||'';
 if(!info||!/^https:\/\/upload\.wikimedia\.org\//.test(info.url)||!(/^(cc0( 1.0)?|public domain)$/i.test(lic))||info.size>8000000)continue;
 if(kind==='gif'?info.mime!=='image/gif':!/^audio\//.test(info.mime))continue;
 if(!items.some(x=>x.id==='w'+p.pageid))items.push({name:p.title.replace(/^File:|\.[^.]+$/g,'').replaceAll('_',' '),id:'w'+p.pageid,kind,url:info.url,thumb:info.thumburl,lic,page:'https://commons.wikimedia.org/?curid='+p.pageid})
 }
 renderItems();note(items.length?items.length+' résultats libres · vérifie la source avant usage.':'Aucun fichier CC0 ou du domaine public compatible. Essaie un autre mot en anglais.')
 }catch{if(ticket===token)note('Commons indisponible. Choisis un autre catalogue ci-dessus, puis importe le fichier.')}
};
$('localFile').onchange=e=>{const file=e.target.files[0];if(file)choose({file,id:crypto.randomUUID(),name:file.name,kind});e.target.value=''};
async function soundContext(){if(!window.listenAC)window.listenAC=new AudioContext();await listenAC.resume();return listenAC}
function testAudio(){
 source?.stop();if(!buffer)return;
 const gain=listenAC.createGain();gain.gain.value=+$('gain').value/100;gain.connect(listenAC.destination);
 source=listenAC.createBufferSource();source.buffer=buffer;source.connect(gain);source.start(0,+$('begin').value,+$('length').value)
}
async function synth(i){
 const ac=new OfflineAudioContext(1,66150,22050),master=ac.createGain(),noise=ac.createBuffer(1,66150,22050),enabled=true,silence=()=>{};let bus;
 master.connect(ac.destination);const a=noise.getChannelData(0);for(let j=0;j<a.length;j++)a[j]=Math.random()*2-1;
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

 if(i>=7)fx(9,i-7);else fx(...[[6],[2,20,3],[2,20,1],[2,25,2],[5]][i]);
 return ac.startRendering()
}
function soundData(){
 const rate=22050,n=Math.max(1,Math.floor($('length').value*rate)),raw=new ArrayBuffer(44+2*n),d=new DataView(raw),gain=$('gain').value/100;
 function word(i,t){for(let j=0;j<t.length;j++)d.setUint8(i+j,t.charCodeAt(j))}
 word(0,'RIFF');word(8,'WAVEfmt ');word(36,'data');
 for(const [i,v] of [[4,36+n*2],[16,16],[24,rate],[28,rate*2],[40,n*2]])d.setUint32(i,v,true);
 for(const [i,v] of [[20,1],[22,1],[32,2],[34,16]])d.setUint16(i,v,true);
 const channels=Array.from({length:buffer.numberOfChannels},(_,j)=>buffer.getChannelData(j));
 for(let j=0;j<n;j++){let i=Math.floor((+$('begin').value+j/rate)*buffer.sampleRate),v=0;for(let ch of channels)v+=(ch[i]||0)/channels.length;
 d.setInt16(44+2*j,Math.max(-1,Math.min(1,v*gain))*32767,true)}
 let str='';for(let j=0;j<raw.byteLength;j+=16000)str+=String.fromCharCode(...new Uint8Array(raw,j,Math.min(16000,raw.byteLength-j)));
 return 'data:audio/wav;base64,'+btoa(str)
}
async function decode(blob,id){
 if(!window.ImageDecoder)throw Error('Ouvre Studio dans une version récente de Chrome sur Android pour lire les GIF.');
 const dec=new ImageDecoder({data:await blob.arrayBuffer(),type:'image/gif'});
 try{
 await dec.tracks.ready;let ms=0,arr=[];
 for(let j=0;j<Math.min(90,dec.tracks.selectedTrack.frameCount)&&ms<6000;j++){
 if(id!==task)return;
 const {image}=await dec.decode({frameIndex:j});
 const w=image.displayWidth,h=image.displayHeight;
 if(w*h>5000000){image.close();throw Error('GIF trop grand.')}
 const scale=Math.min(1,256/Math.max(w,h)),cv=document.createElement('canvas');
 cv.width=Math.max(1,Math.round(w*scale));cv.height=Math.max(1,Math.round(h*scale));
 cv.getContext('2d').drawImage(image,0,0,cv.width,cv.height);ms+=Math.max(30,Math.min(1000,(image.duration||100000)/1000));
 arr.push({cv,ms});image.close()
 }
 if(arr.length<2)throw Error('Cette image est fixe. Choisis un GIF animé.');
 return arr
 }finally{dec.close()}
}
function crop(g,cv,y){
 const z=Math.max(128/cv.width,64/cv.height)*$('zoomGif').value/100;
 const w=cv.width*z,h=cv.height*z;
 g.save();g.beginPath();g.rect(0,y,128,64);g.clip();g.fillStyle='#07071c';g.fillRect(0,y,128,64);g.drawImage(cv,(128-w)*$('leftGif').value/100,y+(64-h)*$('topGif').value/100,w,h);g.restore()
}
let firstTime=0;
function motion(){return {speed:+$('speedGif').value,loop:$('loopGif').checked}}
function snapshot(){
 const cv=document.createElement('canvas');cv.width=128;cv.height=64*frames.length;
 frames.forEach(({cv:im},j)=>crop(cv.getContext('2d'),im,j*64));
 return {...motion(),times:frames.map(x=>x.ms),src:cv.toDataURL('image/jpeg',.84)}
}
setInterval(()=>{
 if(!frames||document.hidden)return;
 let v=(performance.now()-firstTime)*motion().speed,total=frames.at(-1).ms;
 if(motion().loop)v%=total;
 crop($('mini').getContext('2d'),(frames.find(x=>x.ms>v)||frames.at(-1)).cv,0)
},50);
function range(){
 if(!buffer)return;
 $('length').max=Math.min(15,buffer.duration-$('begin').value);
 $('secs').textContent='Début '+Number($('begin').value).toFixed(2)+' s · Durée '+Number($('length').value).toFixed(2)+' s · Volume '+$('gain').value+' %'
}
for(let k of ['begin','length','gain'])$(k).oninput=range;
$('tryAudio').onclick=testAudio;$('again').onclick=()=>firstTime=performance.now();
async function choose(x){
 hide();stop();const id=task;
 note('Préparation…');
 try{
 if(x.kind==='audio')await soundContext();
 let data;
 if(x.tone==null){
 if(x.file)data=x.file;else{let r=await fetch(x.url,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(18000)});if(!r.ok)throw Error();data=await r.blob()}
 if(!data.size||data.size>8000000)throw Error('Choisis un fichier de moins de 8 Mo.')
 }
 if(id!==task)return;
 if(x.kind==='gif'){
 const decoded=await decode(data,id);if(id!==task)return;frames=decoded;
 for(let k of ['zoomGif','leftGif','topGif'])$(k).value=$(k).defaultValue;
 $('speedGif').value='1';$('loopGif').checked=true;firstTime=performance.now()
 }else{
 const result=x.tone!=null?await synth(x.tone):await listenAC.decodeAudioData(await data.arrayBuffer());if(id!==task)return;
 buffer=result;$('begin').max=Math.max(0,result.duration-.05);$('begin').value=0;$('gain').value=80;range();$('length').value=Math.min(3,result.duration);range();testAudio()
 }
 chosen=x;$('editor').hidden=false;$('soundEdit').hidden=x.kind!=='audio';$('gifEdit').hidden=x.kind!=='gif';
 $('chosen').textContent=x.name;$('credit').hidden=!x.page;
 if(x.page){$('credit').href=x.page;$('credit').textContent=x.lic+' · Source ↗'}
 note(x.kind==='gif'?'Aperçu · 90 images ou 6 secondes maximum.':'Extrait de 15 secondes maximum.');
 $('editor').scrollIntoView({block:'nearest'})
 }catch(err){if(id===task)note(err.message?.startsWith('GIF')||/^(Choisis|Ouvre|Cette)/.test(err.message)?err.message:'Lecture impossible. Essaie un autre fichier.')}
}
$('applyMedia').onclick=()=>{
 if(!chosen)return;
 const x=chosen;
 if(x.kind==='gif'){f.gif=snapshot();f.gifName=x.name;f.gifPage=x.page||'';f.effect=4;f.txt='';f.duration=Math.max(.2,Math.min(15,Math.ceil(frames.at(-1).ms/f.gif.speed/100)*.1))}
 else{f.tone=6;f.clip=soundData();f.soundName=x.name;f.soundPage=x.page||'';f.duration=Math.max(f.duration,+$('length').value)}
 hide();show(index);preview();note(x.name+' attribué · '+profiles[owner].name+' / '+names[eventNo]);$('screen').scrollIntoView({block:'nearest'})
};
$('dropGif').onclick=()=>{stop();delete f.gif;delete f.gifName;show(index)};
window.mediaInfo=()=>{$('dropGif').hidden=!f.gif;$('assigned').textContent=[f.gif&&f.gifName,f.tone===6&&f.soundName].filter(Boolean).join(' · ')};
mediaInfo()
})();
