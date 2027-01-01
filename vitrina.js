'use strict';
const rvVitrine=(()=>{
 const H=rvHistoria,A=rv3,h=()=>store.archive,l=()=>h().legacy;
 const e=esc,group=H.group;
 const titles={mine:'Mi colección',legacy:'Legado',movie:'Películas',tv:'Series',actor:'Actores',character:'Personajes'};
 const paths={
  crown:'M3 8l5 4 4-8 4 8 5-4-2 10H5L3 8zm3 13h12',
  tv:'M2 6h20v13H2zM8 22h8M8 2l4 4 4-4M10 10l5 2.5-5 2.5z',
  movie:'M3 3h18v18H3zM7 3v18M17 3v18M3 9h4M3 15h4M17 9h4M17 15h4M7 12h10',
  character:'M2 5q10 5 20 0 0 13-10 16Q2 18 2 5M6 11l3 1m6 0 3-1m-9 4q3 3 6 0',
  actor:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
  dawn:'M3 18h18M5 15h14M7 14a5 5 0 0 1 10 0M12 3v3M4 7l2 2m12 0 2-2',
  reign:'M3 7l4 5 5-8 5 8 4-5-2 10H5zM6 21h12M12 12v2',
  giants:'M2 20h20M3 17V8h4v9M10 17V4h4v13M17 17v-6h4v6',
  anchor:'M12 7v14M3 13q0 6 9 8 9-2 9-8M2 16l1-4 4 2M17 14l4-2 1 4M9 4a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  empire:'M12 2l9 6-9 14L3 8zM3 8h18M12 2l-4 6 4 14 4-14z',
  back:'M5 5v6h6M5 11A8 8 0 1 1 7 19',
  fall:'M4 4l5 1 9 10-3 3L5 9zM13 20l7-7m-3 4 4 4',
  flash:'M13 2L4 14h7l-1 8 10-13h-8z',
  voyage:'M5 3h14M5 21h14M7 3c0 8 10 10 10 18M17 3c0 8-10 10-10 18',
  promise:'M5 13l5 5 10-13M4 8l4 4',
  small:'M5 15l7-10 7 10M4 19h16',
  star:'M12 2l2.7 7.3L22 12l-7.3 2.7L12 22l-2.7-7.3L2 12l7.3-2.7z'
 };
 const icon=(kind,size=24)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${paths[kind]||paths.star}"/></svg>`;
 const time=(n,fine=false)=>new Date(n).toLocaleString('es-CL',{day:'numeric',month:'short',year:'numeric',...(fine?{hour:'2-digit',minute:'2-digit'}:{})});
 const tag=(action,body,k='',cl='btn small outline',more='')=>`<button type="button" class="${cl}" data-h3="${action}" data-key="${e(k)}" ${more}>${body}</button>`;
 const input=(key,label,choices,value)=>`<label>${label}<select data-h3select="${key}" aria-label="${label}">${Object.entries(choices).map(([k,t])=>`<option value="${e(k)}" ${k===value?'selected':''}>${e(t)}</option>`).join('')}</select></label>`;
 const number=n=>String(n).padStart(2,'0');
 const phrase=['','Aquí comenzó la leyenda.','A un paso de la eternidad.','El último peldaño del podio.','Tan cerca de la cima.','En el corazón de la primera era.','Un lugar entre los elegidos.','La suerte de ser inolvidable.','Una huella en el tiempo.','El penúltimo destello.','Quien cerró las puertas de esta era.'];
 function awards(){
  const map=new Map();
  for(const w of h().awards){
   const key=w.k+'|'+w.id,old=map.get(key);
   if(!old||w.level>=old.level)map.set(key,{...w,initial:old?.initial||w.at,copies:(old?.copies||0)+1});
  }
  return [...map.values()];
 }
 const legacyOf=k=>l().items.find(x=>x.k===k);
 const idOf=w=>w.serial?'legacy:'+w.k:w.key;
 function picture(w,index=w.cover){
  if(w.serial){
   const slot=w.photos[index];
   return {poster:l().images[slot.idx],posterView:slot.view};
  }
  return A.owner(w.k)||{};
 }
 const nameOf=w=>{const x=w.serial?null:A.owner(w.k);return x?.name||x?.title||w.n};
 function meta(w){
  if(w.serial)return ['Legado',titles[w.g],phrase[w.serial]];
  const [title,rarity]=H.designs[w.id];
  return [title,rarity==='Evolutivo'?H.levels[w.level-1]:rarity,H.designs[w.id][4]];
 }
 const mult=w=>w.id&&H.designs[w.id][1]!=='Evolutivo'&&w.level>1?' ×'+w.level:'';
 const score=w=>w.s!=null?decimal(w.s)+'  ·  '+w.b+' Vis':w.classic+' clásicos  ·  '+w.sublime+' sublimes';
 const ornament=`<svg class="h3-rim" viewBox="0 0 240 360" preserveAspectRatio="none" fill="none" stroke="currentColor" aria-hidden="true"><path d="M31 8h178l23 23v298l-23 23H31L8 329V31z" stroke-width="1.3"/><path d="M37 12h166l25 25v286l-25 25H37L12 323V37z" stroke-width=".45"/><path d="M9 22V9h13zm209-13h13v13zM9 338v13h13zm222 0v13h-13zM5 137l5 43-5 43m230-86-5 43 5 43" fill="currentColor"/><path d="M96 8l24 5 24-5m-48 344 24-5 24 5" stroke-width="1.5"/></svg>`;
 function art(w,index=w.cover,load='lazy'){
  const g=group(w.k),pic=picture(w,index),[title,rarity]=meta(w),name=nameOf(w);
  const num=w.serial;
  return `<span class="h3-scale"><span class="h3-art ${num?'h3-legacy metal-'+Math.min(4,num):'h3-'+g+' insignia-'+w.id+' level-'+w.level}">${validImg(pic.poster)?`<img alt="" loading="${load}" style="${posterStyle(pic)}" ${rv33Image(pic.poster)}>`:`<span class="h3-placeholder">${icon(g,74)}</span>`}
   <span class="h3-veil"></span>${ornament}
   <span class="h3-sigil">${num?'Nº '+number(num):icon(g,19)}</span>
   <span class="h3-emblem">${icon(num===1?'crown':num?g:w.id,20)}</span>
   <span class="h3-letter">${w.p?'<small>Primera impresión</small>':''}<b>${e(name)}</b><span>${e(title+mult(w))}</span><em>${e(num?score(w):rarity)}</em></span>
   <span class="h3-glint"></span></span></span>`;
 }
 const back=()=>`<span class="h3-scale"><span class="h3-art h3-back">${ornament}<span class="h3-rose">${icon('crown',56)}</span></span></span>`;
 const tile=w=>tag('detail',art(w),idOf(w),'h3-tile'+(fav(w)?' h3-liked':''),`aria-label="${e(nameOf(w)+' · '+meta(w)[0])}"`);
 function cardsFor(k){
  const legacy=l().done&&legacyOf(k);return [...(legacy?[legacy]:[]),...awards().filter(x=>x.k===k)];
 }
 function strip(k){
  if(!h())return '';
  const cards=cardsFor(k);if(!cards.length)return '';
  return `<div class="h3-strip"><strong>Cromos</strong>${cards.slice(0,4).map(tile).join('')}${tag('owner',cards.length>4?'+'+(cards.length-4):'Ver todos',k,'link-btn')}</div>`;
 }
 let section='mine',limit=36,dialog,context=null,legacyFav=false;
 const allCards=()=>[...l().items,...awards()];
 function leave(){section='mine';limit=36}
 function plaque(){
  return `<div class="h3-plaque">${icon('crown',38)}<div><small>PRIMERA ERA · ${e(time(l().seal))}</small><h2>Legado</h2><p>${l().done?'Una era termina. Su legado permanece.':l().items.length?'Los diez primeros puestos de cada Top al cerrar la primera era.':'Esta biblioteca comenzó en la nueva era.'}</p></div><strong>${l().items.length}<small>cromos</small></strong></div>`;
 }
 function legacy(){
  const v=l();
  if(!v.items.length)return plaque();
  if(!v.done)return plaque()+`<div class="h3-notice">${v.claimed?'La ceremonia está en pausa.':'La selección está sellada. Puedes revisar los retratos antes de empezar.'} ${tag(v.claimed?'resume':'review',v.claimed?'Continuar':'Revisar Legado','','btn primary')}</div>`;
  return plaque()+tag('legFav',legacyFav?'Ver todos':'☆ Favoritos')+(H.types.map(g=>gallery(titles[g],v.items.filter(x=>x.g===g&&(!legacyFav||fav(x))))).join('')||'<p class="h3-empty">Aún no tienes favoritos de Legado.</p>')+
    `<footer class="h3-footer"><span>${time(v.done)} · Primera ceremonia</span>${tag('replay',icon('crown',19),'','h3-again','title="Revivir la primera era" aria-label="Revivir la primera era"')}</footer>`;
 }
 function gallery(title,list){
  return !list.length?'':`<section class="h3-gallery"><h3>${e(title)} <small>${list.length}</small></h3><div class="h3-grid">${list.map(tile).join('')}</div></section>`;
 }
 const fav=w=>h().favorites.includes(w.serial?idOf(w):w.k+'|'+w.id);
 function trajectory(){
  const prefs=h().prefs,by=prefs.by||'owner',show=prefs.filter||'all',size=prefs.size||'normal';
  const list=awards().filter(w=>group(w.k)===section),data=list.filter(w=>show==='all'||(show==='fav'?fav(w):w.id===show));
  const seen=new Set(list.map(w=>w.id)),groups=new Map();
  for(const w of data.slice(0,limit)){
   const k=by==='owner'?w.k:w.id;
   if(!groups.has(k))groups.set(k,[]);groups.get(k).push(w);
  }
  return `<section class="h3-trajectory h3-${section} h3-${size}">
   <div class="h3-headline"><div>${icon(section,32)}<h2>${titles[section]}</h2></div><span>${list.length} cromos · ${new Set(list.map(x=>x.k)).size} protagonistas</span></div>
   <div class="h3-tools">${input('by','Agrupar',{owner:'Por protagonista',design:'Por diseño'},by)}
    ${input('filter','Mostrar',{all:'Todos',fav:'Favoritos',...Object.fromEntries([...seen].map(id=>[id,H.designs[id][0]]))},show)}
    ${input('size','Tamaño',{compact:'Compacto',normal:'Normal',large:'Grande'},size)}</div>
   ${[...groups.values()].map(xs=>gallery(by==='owner'?nameOf(xs[0]):meta(xs[0])[0],xs)).join('')||'<p class="h3-empty">Aquí aparecerán los cromos que se consigan en este Top.</p>'}
   ${data.length>limit?tag('more','Mostrar más'):''}
   <details class="h3-locked"><summary>Diseños por descubrir</summary><div>${Object.entries(H.designs).filter(([id])=>!seen.has(id)&&!(['actor','character'].includes(section)?['promise','flash']:['small']).includes(id)).map(([id,[title,,limit,,desc]])=>`<article>${icon('star',19)}<b>${limit?e(title):'¿?'}</b><small>${limit?e(desc):id==='back'?'Ya conocía la cima.':'Secreto'}</small></article>`).join('')||'Completado'}</div></details></section>`;
 }
 function hub(personal){
  const nav=`<nav class="h3-nav">${Object.entries(titles).map(([k,v])=>tag('section',v,k,'h3-tab',`aria-pressed="${k===section}"`)).join('')}</nav>`;
  if(section==='mine')return personal().replace('<div class="rc-summary">',nav+'<div class="rc-summary">');
  return `<section class="rc-album h3-hub"><div><button class="link-btn" data-rc="lobby">‹ Salón de Honor</button></div>${nav}${section==='legacy'?legacy():trajectory()}</section>`;
 }
 function close(){
  if(dialog){const x=dialog;dialog=null;x.close();x.remove()}
  context=null;globalThis.rvAlbum?.wake();
 }
 function modal(title,body,wide=false,backTo=''){
  if(!dialog){
   dialog=document.createElement('dialog');dialog.className='h3-dialog';document.body.append(dialog);
   dialog.addEventListener('cancel',ev=>{ev.preventDefault();close()});
   dialog.addEventListener('click',ev=>{if(ev.target===dialog)close()});
  }
  dialog.classList.toggle('h3-wide',wide);
  dialog.innerHTML=`<div><header>${backTo?tag('goBack','‹',backTo,'h3-close','aria-label="Volver"'):''}<h2>${e(title)}</h2>${tag('close','×','','h3-close','aria-label="Cerrar"')}</header><div class="h3-body">${body}</div></div>`;
  if(!dialog.open)dialog.showModal();
  $('.h3-body',dialog).scrollTop=0;
  $('button',dialog)?.focus({preventScroll:true});
 }
 function review(){
  const v=l();context='review';
  modal('La primera era',plaque()+`<div class="h3-notice"><span>Comprueba los retratos. El orden y las notas quedaron fijados el ${time(v.seal,true)}.</span>${tag('claim','Reclamar Legado','','btn primary')}</div>`+
   H.types.map(g=>gallery(titles[g],v.items.filter(x=>x.g===g))).join(''),true);
 }
 function recover(){
  modal('Edición recuperada',`<p>Se guardaron los cambios de tu última sesión. Los cromos y los puestos siguen pendientes de confirmación.</p>${tag('commit','Confirmar edición','','btn primary')}`);
 }
 function detail(w,i=w.cover,backTo=''){
  if(!w)return;
  context={w,i,backTo};
  const old=!!w.serial,[title,rarity,desc]=meta(w),k=w.k;
  const variants=old&&w.photos.length>1;
  const times=old?`<b>${titles[w.g]} · Nº ${number(w.serial)}</b><span>${e(score(w))}${w.total!=null?' · '+e(w.total)+' ponderados':''}${w.year?' · '+e(w.year):''}</span>${w.p?'<span>Primera impresión al cierre</span>':''}
    <span>Sellado el ${time(l().seal,true)}</span>${l().claimed?`<span>Reclamado el ${time(l().claimed,true)}</span>`:''}`:
   `<b>${rarity} · ${titles[group(k)]}</b><span>Conseguido el ${time(w.initial||w.at,true)}</span>${w.initial&&w.initial!==w.at?`<span>Último avance el ${time(w.at,true)}</span>`:''}${w.granted-w.at>60000?`<span>Registrado el ${time(w.granted,true)}</span>`:''}`;
  modal(title+mult(w),`<div class="h3-detail">
    <div>${art(w,i,'eager')}${variants?`<div class="h3-variants">${tag('prev','‹')}<span>${e(w.photos[i].name)} · ${i+1}/${w.photos.length}</span>${tag('next','›')}</div>`:''}</div>
    <div class="h3-copy"><h2>${e(nameOf(w))}</h2><p>${e(desc)}</p>${times}
    <div class="actions">${old&&i!==w.cover?tag('cover','Usar como portada'):''}${!old||l().claimed?tag('favorite',fav(w)?'★ Favorito':'☆ Favorito'):''}
    ${!old?tag('metrics','Estadísticas',k):''}</div>
    ${old?`<div class="h3-repair" hidden><p>Falta esta imagen histórica. Puedes recuperar solo este espacio.</p><div class="actions">${tag('repair','Subir imagen')}${tag('fromBackup','Desde copia') }${A.owner(k)?.poster?tag('fromLive','Imagen actual'):''}</div></div>`:''}
    <small class="h3-error" role="status"></small></div></div>`,false,backTo);
  if(old){
   const im=$('img',dialog),repair=$('.h3-repair',dialog);
   if(!im||im.complete&&!im.naturalWidth)repair.hidden=false;
   else im.addEventListener('error',()=>{repair.hidden=false},{once:true});
  }
 }
 function owner(k){context='owner';modal(nameOf({k,n:A.info().people.get(k)?.n}),gallery('Cromos',cardsFor(k)),true)}
 async function imageFix(src,view){
  const {w,i,backTo}=context;
  if(!validImg(src))throw Error('La copia no contiene esta imagen.');
  const test=new Image();test.src=src;await test.decode();
  await A.update(a=>{
   const v=structuredClone(a.legacy),item=v.items.find(x=>x.k===w.k);
   let idx=v.images.indexOf(src);if(idx<0)idx=v.images.push(src)-1;
   const slot=item.photos[i];slot.idx=idx;if(view)slot.view=posterView({posterView:view});
   a.legacy=v;
  });render();detail(legacyOf(w.k),i,backTo);
 }
 function chooseFile(backup){
  const inp=document.createElement('input');inp.type='file';inp.accept=backup?'.json':'image/jpeg,image/webp,image/png';
  const ctx=context;inp.onchange=async()=>{
   const f=inp.files[0];if(!f||ctx!==context)return;
   try{
    if(!backup)await imageFix(await readImage(f));
    else{
     const b=A.verify(JSON.parse(await f.text())),v=b.archive?.legacy;
     if(v&&v.seal!==l().seal)throw Error('La copia pertenece a otra primera era.');
     const slot=v?.items.find(x=>x.k===ctx.w.k)?.photos[ctx.i];
     const c=b.characters.find(x=>x.id===H.ref(ctx.w.k)),img=ctx.w.g==='character'&&c?rv221Photos(c)[ctx.i]:ctx.w.g==='actor'?b.actorMeta.find(x=>x.id===H.ref(ctx.w.k)):b.entries.find(x=>x.id===H.ref(ctx.w.k));
     await imageFix(slot?v.images[slot.idx]:img?.poster,slot?.view||img?.posterView);
    }
   }catch(err){error(err)}
  };inp.click();
 }
 const settings=renderSettings;
 renderSettings=function(){
  const v=l();
  return `<section class="panel h3-settings"><div>${icon('crown',27)}<h3>Archivo histórico</h3></div><p class="small-text">Desde el ${time(h().start,true)} · ${v.items.length} cromos de Legado · ${(new Blob([JSON.stringify(h())]).size/1048576).toFixed(2).replace('.',',')} MB</p>
  <div class="actions">${v.items.length&&!v.done?tag(v.claimed?'resume':'review',v.claimed?'Continuar ceremonia':'Revisar Legado','','btn primary'):''}
  ${A.isBlocked()?tag('clock','Revisar fecha del equipo'):''}
  ${h().draft?tag('commit','Confirmar edición pendiente'):''}
  ${tag('stats','Ver archivo')}</div><details><summary>Copias y recuperación</summary><p class="small-text">La exportación habitual incluye el archivo, las imágenes de Legado y el progreso. Puedes recuperar una copia previa si existe en este navegador.</p><div class="actions">${tag('backup','Antes de Legado','rview-before-3')}${tag('backup','Antes de rectificar','rview-before-fix-3')}${tag('backup','Antes de vaciar','rview-before-clear-3')}</div></details></section>`+settings();
 };
 function wake(){
  document.querySelector('.h3-toast')?.remove();
  if(!h()||UI.page!=='inicio'||h().draft&&!A.isBlocked())return;
  const queue=h().awards.filter(x=>!x.read);
  const blocked=A.isBlocked();
  if(!blocked&&!queue.length)return;
  const body=blocked?tag('clock','El reloj del archivo está en pausa · Revisar','','h3-pop'):tag('news',icon('star',22)+`<span>${queue.length===1?'Nuevo cromo de trayectoria':queue.length+' novedades de trayectoria'}<small>Ver en el Salón de Honor</small></span>`,'','h3-pop');
  document.body.insertAdjacentHTML('beforeend',`<div class="h3-toast">${body}${tag('later','×','','h3-close','aria-label="Ocultar"')}</div>`);
 }
 function error(err){
  const box=dialog&&$('.h3-error',dialog);if(box)box.textContent=err.message;else toast(err.message);
 }
 async function action(a,k,b){
  const ctx=context,w=ctx?.w,i=ctx?.i;
  if(a==='section'){section=k;limit=36;if(h().prefs.filter&&!['fav','all'].includes(h().prefs.filter))await A.update(x=>x.prefs={...x.prefs,filter:'all'});render()}
  if(a==='legFav'){legacyFav=!legacyFav;render()}
  if(a==='more'){limit+=36;render()}
  if(a==='close')close();
  if(a==='clock'){await saveStore({tick:true,reviewClock:true});if(!A.isBlocked()&&h().draft)recover();render();A.schedule()}
  if(a==='review'||a==='goBack'&&k==='review')review();
  if(a==='owner'||a==='goBack'&&k.startsWith('owner:'))owner(a==='owner'?k:k.slice(6));
  if(a==='detail'){
   const x=allCards().find(x=>idOf(x)===k);
   detail(x,x?.cover,ctx==='review'?'review':ctx==='owner'?'owner:'+x.k:'');
  }
  if(a==='next'||a==='prev')detail(w,(i+w.photos.length+(a==='next'?1:-1))%w.photos.length,ctx.backTo);
  if(a==='cover'){
   await A.update(x=>{x.legacy={...x.legacy,items:x.legacy.items.map(item=>item.k===w.k?{...item,cover:i}:item)}});
   render();detail(legacyOf(w.k),i,ctx.backTo);
  }
  if(a==='favorite'){
   const key=w.serial?idOf(w):w.k+'|'+w.id;
   await A.update(x=>{x.favorites=fav(w)?x.favorites.filter(q=>q!==key):[...x.favorites,key]});render();detail(w,i,ctx.backTo);
  }
  if(a==='repair'||a==='fromBackup')chooseFile(a==='fromBackup');
  if(a==='fromLive'){const img=A.owner(w.k);await imageFix(img.poster,img.posterView)}
  if(a==='claim'||a==='resume'||a==='replay'){
   if(a==='replay'&&!confirm('Hay momentos que merecen volver a vivirse. ¿Revivir la primera era?'))return;
   close();await rvCeremony.open(a==='replay');
  }
  if(a==='commit'){await saveStore({flush:true});close();render()}
  if(a==='metrics')rvChronicle.person(k,w?.id);
  if(a==='stats')rv234Stats.archive();
  if(a==='later')document.querySelector('.h3-toast')?.remove();
  if(a==='news'){
   const unread=h().awards.filter(w=>!w.read),list=unread.slice().reverse();
   rvAlbum.openAlbum();section=group(unread[0].k);render();
   modal('Novedades de trayectoria',`<div class="h3-grid">${list.map(w=>`<div>${tile(awards().find(v=>v.k===w.k&&v.id===w.id)||w)}<small>${w.level>1?(H.designs[w.id][1]==='Evolutivo'?'Evolución':'Hazaña ×'+w.level):'Nuevo cromo'} · ${time(w.at)}</small></div>`).join('')}</div>`,true);
   await A.update(x=>x.awards=x.awards.map(w=>({...w,read:true})));
  }
  if(a==='backup')await rvDownloadLegacy(k);
 }
 document.addEventListener('error',ev=>{
  const img=ev.target;
  if(!img.matches?.('.h3-art img'))return;
  img.hidden=true;
  img.insertAdjacentHTML('afterend',`<span class="h3-placeholder">${icon('star',57)}</span>`);
 },true);
 document.addEventListener('click',async ev=>{
  const b=ev.target.closest('[data-h3]');if(!b||b.disabled)return;
  b.disabled=true;try{await action(b.dataset.h3,b.dataset.key,b)}catch(ex){error(ex)}finally{b.disabled=false}
 });
 document.addEventListener('change',async ev=>{
  const t=ev.target,key=t.dataset.h3select;if(!key)return;
  await A.update(x=>x.prefs={...x.prefs,[key]:t.value});limit=36;render();
 });
 window.addEventListener('keydown',ev=>{
  if(dialog&&ev.key==='Escape'){ev.preventDefault();ev.stopImmediatePropagation();close()}
 },true);
 return {hub,wake,leave,strip,recover,modal,close,time,tag,input,art,icon,back,score,meta,number,legacyOf,detail,awards,owner};
})();
globalThis.rvVitrine=rvVitrine;
