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
