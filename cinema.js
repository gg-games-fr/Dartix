const cinema=(()=>{
 const film=document.getElementById('film'),mode=document.getElementById('modeFX');
 const engine=window.Flechettes?.(film.querySelector('canvas'));
 let generation=0,pending=null,preferStudio=localStorage.getItem('preferStudio')==='1';
 function update(){mode.textContent=preferStudio?'Priorité Studio':'Priorité cinéma';mode.setAttribute('aria-pressed',String(!preferStudio))}
 update();
 mode.onclick=()=>{preferStudio=!preferStudio;update();localStorage.setItem('preferStudio',+preferStudio)};
 function category([k,n,m]){
  if(k!==2)return;
  if(n===25)return m===2?'centre50':m===1?'centre25':null;
  if(!(n>=1&&n<=20))return;
  return m===3?(n===20?'triple20':'triple'):m===1?'simple':null
 }
 function stop(){generation++;pending=null;engine?.stop();film.hidden=true}
 function finish(id){
  if(id!==generation)return;
  film.hidden=true;
  const next=pending;pending=null;next?.()
 }
 document.getElementById('pass').onclick=()=>engine?.stop();
 function show(box){
  stop();
  const key=category(box);
  if(!key||!engine)return false;
  const id=generation;
  silence();clipAudio?.pause();queue=[];f=null;
  film.hidden=false;
  try{engine.play(key,{muted:!enabled}).finally(()=>finish(id));return true}
  catch{finish(id);return false}
 }
 function receive(msg,initial,fresh){
  const apply=()=>{
   window.dmdName=msg.player||'';current=msg.box;start=performance.now();
   if(fresh&&!(preferStudio&&msg.scenes?.length)&&show(current))return;
   stop();loadProfile(msg,initial)
  };
  if(!film.hidden&&msg.box[0]===3){pending=apply;return}
  apply()
 }
 level.addEventListener('input',()=>engine?.mix(!enabled,level.value/100));
 return {show,stop,receive,get busy(){return !film.hidden}}
})();
