'use strict';
// Primera edición. Una reproducción usa un cursor local y nunca escribe en la biblioteca.
const rvCeremony=(()=>{
 const V=rvVitrine,H=rvHistoria,A=rv3;
 const legacy=()=>store.archive.legacy;
 const small=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||rvCards.state().fx!=='full';
 let screen,playlist,index,replay,turned,busy,music,timer,silent;
 const words={tv:'Historias que se quedaron contigo.',movie:'Luces que no se apagaron.',character:'Nombres que sobrevivieron al final.',actor:'Quienes dieron vida a esos recuerdos.'};
 function scenes(){
  const a=[{type:'intro'}];
  for(const g of H.types){
   const items=legacy().items.filter(x=>x.g===g).sort((x,y)=>y.serial-x.serial);
   if(!items.length)continue;
   a.push({type:'title',g});for(const w of items)a.push({type:'card',w,g});
  }
  a.push({type:'final'});return a;
 }
 const volume=()=>rvCards.state().audio||{enabled:true,volume:32};
 function sound(){
  if(!music)return;
  if(document.hidden||silent){music.pause();rv233Sound.close();return}
  music.volume=Math.min(.8,volume().volume/100*1.35);
  music.play().catch(()=>{});
 }
 function cue(n,ms){
  if(silent)return;
  rv233Sound.prepare();rv233Sound.play(n,ms,1);
 }
 const button=(label,action='next')=>`<button type="button" data-scene="${action}" class="h3-continue">${label}</button>`;
 function show(){
  const scene=playlist[index],{type,g,w}=scene;
  turned=false;busy=false;
  const host=$('.h3-stage',screen);
  const leaders=legacy().items.filter(x=>x.serial===1);
  const items=playlist.filter(x=>x.w),num=items.indexOf(scene)+1;
  let html='';
  if(type==='intro')html=`<div class="h3-intro">${V.icon('crown',46)}<p>Antes de que RViw comenzara a recordar,<br>ellos ya habían hecho historia.</p><h1>Legado</h1><small>Primera era · ${V.time(legacy().seal)}</small>${button('Comenzar')}</div>`;
  if(type==='title')html=`<div class="h3-intro">${V.icon(g,60)}<small>Primera era · ${V.number(H.types.indexOf(g)+1)}</small><h1>${H.labels[g]}</h1><p>${words[g]}</p>${button('Abrir el capítulo')}</div>`;
  if(type==='card'){
   html=`<div class="h3-turn-scene metal-${Math.min(4,w.serial)}"><small>${H.labels[g]} · ${num} / ${items.length}</small>
    <button class="h3-turn" data-scene="flip" aria-label="Girar cromo"><span class="h3-spinner">${V.back()}${V.art(w,w.cover,'eager')}</span></button>
    <div class="h3-caption" aria-live="polite"><p>Gira el cromo para descubrirlo</p></div></div>`;
  }
  if(type==='final')html=`<div class="h3-finale">${V.icon('crown',44)}<small>Las coronas de la primera era</small><div class="h3-leaders">${leaders.map(x=>V.art(x,x.cover,'eager')).join('')}</div><p>Una era termina. Su legado permanece.</p>${button(replay?'Volver al álbum':'Conservar en el álbum')}</div>`;
  host.innerHTML=html;
  host.querySelector('button')?.focus({preventScroll:true});
  $('.h3-progress',screen).style.width=(index+1)*100/playlist.length+'%';
  if(type==='final')cue(4,2400);
 }
 function flip(){
  if(turned||busy)return;
  const {w}=playlist[index];
  const duration=small()?200:[0,2350,1860,1550][w.serial]||1170;
  const host=$('.h3-turn-scene',screen);
  const spin=$('.h3-spinner',host);
  turned=true;busy=true;host.style.setProperty('--delay',duration+'ms');
  host.classList.add('h3-expose');cue(w.serial===1?4:w.serial===2?3:w.serial===3?2:1,duration);
  if(!small()){
   const turns=w.serial===1?900:w.serial<4?540:180;
   spin.animate([
    {transform:'rotateY(0) scale(1)'},
    {transform:'rotateZ(-6deg) rotateY(-18deg) translateY(-12px) scale(.9)',offset:.18},
    {transform:`rotateZ(4deg) rotateY(${turns-68}deg) scale(.93)`,offset:.53},
    {transform:`rotateY(${turns+7}deg) scale(1.057)`,offset:.78},
    {transform:`rotateY(${turns}deg) scale(1)`}],{duration,easing:'cubic-bezier(.22,.03,.24,1)',fill:'forwards'});
   if(w.serial===1){
    host.insertAdjacentHTML('beforeend',`<span class="h3-coronation">${V.icon('crown',65)}</span>`);
   }
  }else spin.style.transform='rotateY(180deg)';
  $('.h3-caption',host).textContent='';
  timer=setTimeout(()=>{
   busy=false;
   const cap=$('.h3-caption',host);
   cap.innerHTML=`<p>${esc(V.meta(w)[2])}</p>${button('Continuar')}`;
   cap.querySelector('button').focus({preventScroll:true});
  },duration);
 }
 async function next(){
  if(busy||playlist[index].w&&!turned)return;
  busy=true;
  const end=index===playlist.length-1;
  try{
   if(!replay)await A.update((h,now)=>{
    if(h.legacy.step!==index||h.legacy.done)throw Error('La ceremonia ya cambió de paso.');
    h.legacy={...h.legacy,step:index+1,...(end?{done:now}:{})};
    if(end)A.event(h,now,'ceremonia',[]);
   });
   if(end){exit();if(!replay){rvAlbum.openAlbum();document.querySelector('[data-h3=section][data-key=legacy]')?.click()}return}
   index++;if(screen)show();
  }catch(err){busy=false;$('.h3-scene-error',screen).textContent=err.message}
 }
 function exit(){
  if(!screen)return;
  clearTimeout(timer);music?.pause();music?.removeAttribute('src');music?.load();music=null;rv233Sound.close();
  screen.close();screen.remove();screen=null;
  document.removeEventListener('visibilitychange',sound);render();
 }
 async function open(again=false){
  if(screen||!legacy().items.length||!!legacy().done!==again)return;
  replay=again;playlist=scenes();index=again?0:legacy().step;
  silent=!volume().enabled||!volume().volume;
  music=new Audio('assets/legado.mp3');music.loop=true;sound();
  if(!again&&!legacy().claimed){
   try{await A.update((h,now)=>{
    if(h.legacy.claimed)throw Error('El Legado ya se reclamó.');
    h.legacy={...h.legacy,claimed:now};
    A.event(h,now,'legado',[]);
   })}catch(e){music.pause();music=null;throw e}
  }
  screen=document.createElement('dialog');screen.className='h3-cinema'+(small()?' h3-quiet':'');
  screen.setAttribute('aria-label','Ceremonia de Legado');
  const dust=small()?'':Array.from({length:38},(_,i)=>`<i style="left:${i*37%100}%;animation-duration:${7+i%8}s;animation-delay:-${i%15}s"></i>`).join('');
  screen.innerHTML=`<div class="h3-dust">${dust}</div><div class="h3-stage"></div><div class="h3-scene-tools"><button data-scene="audio" ${!volume().enabled||!volume().volume?'hidden':''}>${silent?'Activar sonido':'Silenciar'}</button><button data-scene="exit">${again?'Salir':'Pausar y salir'}</button></div><div role="alert" class="h3-scene-error"></div><div class="h3-progress"></div>`;
  document.body.append(screen);screen.showModal();document.addEventListener('visibilitychange',sound);
  screen.oncancel=ev=>{ev.preventDefault();if(!busy||turned)exit()};
  screen.onclick=ev=>{
   const b=ev.target.closest('[data-scene]');if(!b)return;
   const a=b.dataset.scene;
   if(a==='flip')flip();
   if(a==='next')next();
   if(a==='exit'&&(!busy||turned))exit();
   if(a==='audio'){silent=!silent;b.textContent=silent?'Activar sonido':'Silenciar';sound()}
  };
  show();
 }
 window.addEventListener('keydown',e=>{if(screen&&e.key==='Escape'){e.stopImmediatePropagation();e.preventDefault();if(!busy||turned)exit()}},true);
 return {open,scenes};
})();
globalThis.rvCeremony=rvCeremony;
