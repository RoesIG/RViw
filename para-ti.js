'use strict';
// El catálogo sigue disponible con sus filtros. La selección se calcula en este navegador.
const rv234ForYou=(()=>{
 const P=rv234Profile;
 const headings={main:'Según tus gustos',directors:'Directores que disfrutas',similar:'Similares a tus favoritas',actors:'Intérpretes que destacas',other:'Fuera de tu zona habitual'};
 let mode=false,kind='all',busy=null,cache=null,notice='',current=[],busyText='',timer=0;
 function arrows(rail){
   if(!rail?.isConnected)return;
   const controls=rail.parentElement.querySelector('header>div');
   const diff=rail.scrollWidth-rail.clientWidth;
   controls.hidden=diff<=2;
   controls.firstElementChild.disabled=rail.scrollLeft<=1;
   controls.lastElementChild.disabled=rail.scrollLeft>=diff-1;
 }
 function connect(){
   if(!mode||UI.page!=='descubrir')return;
   for(const rail of $$('.v34-rail')){
     arrows(rail);
     rail.onscroll=()=>arrows(rail);
   }
 }
 window.addEventListener('resize',()=>{if(mode&&UI.page==='descubrir'){clearTimeout(timer);timer=setTimeout(connect,120)}});
 const active=()=>mode;
 function nav(){
  return `<div class="v34-discover-nav"><div class="v34-segments"><button data-34-discover="browse" aria-pressed="${!mode}">${svg('compass',16)} Catálogo</button><button data-34-discover="you" aria-pressed="${mode}">${svg('star',16)} Para ti</button></div></div>`
 }
 function route(){
  if(UI.page!=='descubrir'||!mode){busy?.abort();busy=null;clearTimeout(timer)}
  if(cache&&(cache.lib!==store||cache.token!==store.settings.tmdbToken)){cache=null;notice='';current=[]}
 }
 function fingerprint(a){
   return JSON.stringify([a.seeds.slice(0,3).map(x=>P.key(x.e)),preferred(a).slice(0,5),
    a.directors.slice(0,2).map(x=>x.id),a.actors.slice(0,2).map(x=>x.id),Math.floor(a.entries.length/12)])
 }
 function preferred(a){return [...a.byGenre].filter(([,g])=>a.weight(g)>0).sort((a1,b)=>a.weight(b[1])-a.weight(a1[1])).map(([id])=>id)}
 function token(){return store.settings.tmdbToken?.trim()}
 function pendingLocal(){return store.entries.filter(e=>e.pending&&!P.seen(e)&&!hasScore(e)&&P.grade(e)==null)}
 function build(a,candidates){
   const blocked=new Set(),inList=new Map(),titles=new Set(),manual=new Set();
   const tag=e=>e.tmdbId?P.key(e):'local:'+e.id;
   const aliases=e=>[e.title,e.originalTitle].filter(Boolean).map(t=>e.type+'/'+P.title(t)+'/'+(e.year||''));
   for(const e of store.entries){
     inList.set(tag(e),e);
     if(P.seen(e)){
       blocked.add(tag(e));for(const k of aliases(e))titles.add(k);
       if(!e.tmdbId)for(const k of aliases(e))manual.add(k);
     }
   }
   const rows=new Map();
   for(const x of [...pendingLocal().map(e=>({e,genres:P.genres(e),source:'pending'})),...candidates]){
     const id=tag(x.e);
     if(blocked.has(id)||aliases(x.e).some(t=>manual.has(t)||(!x.e.tmdbId&&titles.has(t))))continue;
     const known=inList.get(id),e=known||x.e;
     if(known&&P.grade(known)!=null)continue; // Las ya valoradas tampoco son novedades.
     if(!e.title||e.title==='Sin título')continue;
     if(!rows.has(id))rows.set(id,{id,e,genres:x.genres||[],reasons:new Map(),pop:x.pop||0,local:known});
     const item=rows.get(id);
     if(x.why)item.reasons.set(x.source,x.why);
     if(!item.genres.length&&x.genres?.length)item.genres=x.genres;
   }
   const mainGenres=preferred(a).slice(0,3),result=[],dedup=new Set();
   for(const item of rows.values()){
     const {e,genres,reasons,local}=item;
     const title=aliases(e)[0];if(e.year&&dedup.has(title))continue;
     if(title)dedup.add(title);
     const ids=genres.filter(x=>a.byGenre.has(x)).sort((x,y)=>a.weight(a.byGenre.get(y))-a.weight(a.byGenre.get(x)));
     const q=ids[0],val=q?a.weight(a.byGenre.get(q)):0,g=P.genreName(q);
     const outside=genres.length>0&&mainGenres.length&&!genres.some(id=>mainGenres.includes(id))&&genres.some(id=>!a.byGenre.has(id)||a.byGenre.get(id).n<2);
     const alt=P.genreName(genres.find(id=>!a.byGenre.has(id)||a.byGenre.get(id).n<2));
     if(g&&val>0)reasons.set('main','Por tu interés en '+g.toLocaleLowerCase('es')+'.');
     if(outside&&alt)reasons.set('other',alt+' aparece poco en tu biblioteca.');
     if(!reasons.size&&local)reasons.set('main','De tu lista de pendientes.');
     if(!reasons.size)continue;
     const era=a.weight(a.decades.get(Math.floor(+e.year/10)));
     item.score=val+era*.20+(reasons.has('directors')?1.35:0)+(reasons.has('actors')?1:0)+(reasons.has('similar')?1.2:0)+(local?.pending ? .25 : 0)+Math.min(.16,Math.log1p(Math.max(0,item.pop))*.016);
     result.push(item)
   }
   return result.sort((x,y)=>y.score-x.score||x.e.title.localeCompare(y.e.title,'es'));
 }
 function arrange(items){
   const used=new Set(),groups={};
   for(const k of ['directors','actors','similar','other','main']){
    const available=items.filter(x=>!used.has(x.id)&&(k==='main'||x.reasons.has(k)));
    const slots=k==='main'?12:Math.min(8,Math.max(1,Math.floor(items.length/5)));
    groups[k]=available.slice(0,slots);for(const item of groups[k])used.add(item.id)
   }
   if(!groups.main.length){
     for(const k of ['similar','directors','actors','other'])if(groups[k].length){groups.main.push(groups[k].shift());break}
   }
   return groups
 }
 function display(item,k,index){
   const e=item.e,why=item.reasons.get(k)||[...item.reasons.values()][0];
   return `<button type="button" class="media-card v34-recommend" data-34-open="${index}">
     <div class="media-art">${poster(e)}</div>
     <div class="media-body"><strong>${esc(e.title)}</strong><small>${esc([kindText(e.type),e.year,e.pending?'Pendiente':''].filter(Boolean).join(' · '))}</small>
     <span>${esc(why)}</span></div></button>`
 }
 function renderForYou(){
   requestAnimationFrame(connect);
   const a=P.affinity();
   const can=a.entries.length||a.actors.length,available=cache?.lib===store&&cache.token===store.settings.tmdbToken;
   if(available&&!busy&&cache.revision!==P.revision){
     cache.revision=P.revision;
     if(cache.key!==fingerprint(a))queueMicrotask(()=>enter());
   }
   const items=can?build(a,available?cache.items:[]):[];
   const groups=arrange(items.filter(x=>kind==='all'||kind===x.e.type));
   current=[];
   const shelves=Object.entries(headings).map(([key,name])=>{
     const list=groups[key];if(!list.length)return '';
     return `<section class="v34-shelf"><header><h2>${name}</h2><div>
      <button type="button" data-34-move="-1" aria-label="Anterior en ${name}">‹</button>
      <button type="button" data-34-move="1" aria-label="Siguiente en ${name}">›</button></div></header>
      <div class="v34-rail">${list.map(x=>display(x,key,current.push(x)-1)).join('')}</div></section>`
   }).join('');
   return nav()+`<div class="v34-for-you"><header class="v34-personal">
      <div><span class="eyebrow">Para ti</span><h2>Tu próxima historia</h2>
        <p>${can?'Una selección según tus notas, reconocimientos y reproducciones.':'Registra una reproducción o valora una obra para empezar.'}</p>
      </div>${token()&&can?`<button type="button" class="btn small outline" data-34-refresh ${busy?'disabled':''}>${busy?'Buscando…':'Actualizar selección'}</button>`:''}</header>
      ${can?`<div class="v34-tools"><div class="v34-segments">${[['all','Todo'],['movie','Películas'],['tv','Series']].map(([id,n])=>`<button data-34-kind="${id}" aria-pressed="${kind===id}">${n}</button>`).join('')}</div>
       <small role="status" data-34-loading>${esc(busy?busyText:notice)}</small></div>`:''}
      ${!token()&&can?'<div class="v34-sync">Conecta TMDB para buscar fuera de tus pendientes. <button class="link-btn" data-action="navigate" data-page="ajustes">Ir a Ajustes</button></div>':''}
      ${shelves||(!busy&&can?'<div class="v34-blank">Sin propuestas nuevas para este filtro. Prueba con otro tipo de obra o vuelve al catálogo.</div>':'')}
      ${can?'<details class="v34-about"><summary>Cómo se eligen las propuestas</summary><p>Tus preferencias se calculan aquí. Se consultan en TMDB identificadores de obras, géneros y personas. Tus notas, Vis y reseñas se quedan en tu navegador. Se omiten las obras con reproducción o ya puntuadas. Las sugerencias se guardan durante esta sesión y se revisan al volver a entrar.</p></details>':''}
     </div>`
 }
 function searchPlan(a,items,signal){
   const jobs=[];
   function add(path,params,type,source,why,filter){
     jobs.push(async()=>{
       const reply=await P.request(path,params,signal);
       const list=filter?filter(reply):reply.results;
       if(!Array.isArray(list))throw Error('Respuesta de TMDB incompleta.');
       for(const row of list.slice(0,500)){
         const t=type||row?.media_type;
         if(!row||!['tv','movie'].includes(t)||!Number.isSafeInteger(row.id)||!discoverValid(row))continue;
         const e=adaptTmdb({...row,genres:[]},t);
         items.push({e,source,why,pop:+row.popularity||0,genres:(row.genre_ids||[]).filter(Number.isSafeInteger)});
       }
     })
   }
   for(const {e} of a.seeds.slice(0,3)){
    add(P.key(e).replace(':','/')+'/recommendations',{},e.type,'similar','Porque destacaste «'+e.title+'».')
   }
   for(const person of a.actors.slice(0,2)){
    const why=person.personal||person.vis?'Con '+person.name+', de tus intérpretes destacados.':'Con '+person.name+', presente en '+person.rated.length+' obras que valoraste.';
    add('person/'+person.id+'/combined_credits',{},null,'actors',why,r=>r.cast)
   }
   for(const person of a.directors.slice(0,2)){
    add('person/'+person.id+'/combined_credits',{},null,'directors','De '+person.name+', que dirige otras obras que valoras.',r=>(r.crew||[]).filter(x=>x.job==='Director'))
   }
   const ids=preferred(a);
   for(const t of ['movie','tv']){
     const allowed=new Set(DISCOVER_GENRES.map(x=>x[t==='movie'?1:2]).filter(Boolean)),liked=ids.filter(id=>allowed.has(id)).slice(0,3);
     const params={...discoverParams({...discoverDefaults(),sort:'popular'},t,1),'vote_count.gte':20};
     if(liked.length)add('discover/'+t,{...params,with_genres:liked.join('|')},t,'main');
     add('discover/'+t,liked.length?{...params,without_genres:liked.join(',')}:params,t,'other');
   }
   return jobs
 }
 async function enter(force=false){
   if(!mode||UI.page!=='descubrir'||!token()||busy)return;
   const a=P.affinity();if(!a.entries.length&&!a.actors.length)return;
   if(!force&&cache?.lib===store&&cache.token===store.settings.tmdbToken&&Date.now()-cache.at<6*3600000&&cache.key===fingerprint(a))return;
   const ctl=new AbortController(),lib=store,access=store.settings.tmdbToken;busy=ctl;
   const valid=()=>!ctl.signal.aborted&&busy===ctl&&mode&&UI.page==='descubrir'&&store===lib&&store.settings.tmdbToken===access;
   busyText='Preparando afinidades…';notice='';render();
   try{
     const seen=await P.fill(a.seeds.map(x=>x.e),ctl.signal,3);
     if(!valid())return;
     if(seen.fatal){notice='Revisa tu conexión y el token de TMDB. Inténtalo de nuevo más tarde.';return}
     const profile=P.affinity(),items=[];
     const jobs=searchPlan(profile,items,ctl.signal);
     const report=await P.batch(jobs,ctl.signal,(n,total)=>{
       busyText='Buscando propuestas · '+n+' / '+total;const el=$('[data-34-loading]');if(el&&valid())el.textContent=busyText
     });
     if(!valid())return;
     if(report.errors.length&&items.length===0)notice='No se pudo consultar TMDB. Puedes volver a intentarlo.';
     else{
       cache={items,lib,token:access,key:fingerprint(profile),at:Date.now(),revision:P.revision};
       if(report.errors.length||seen.errors.length)notice='Selección parcial. Quedaron consultas sin respuesta.'
     }
   }catch{if(valid())notice='No se pudo actualizar la selección. Vuelve a intentarlo.'}
   finally{if(busy===ctl){busy=null;if(mode&&UI.page==='descubrir')render()}}
 }
 document.addEventListener('click',async ev=>{
   if(UI.page!=='descubrir')return;
   const b=ev.target.closest('button');if(!b)return;
   if(b.hasAttribute('data-34-discover')){
     mode=b.getAttribute('data-34-discover')==='you';
     D.openSerial++;D.randomSerial++;D.randomBusy=false;
     render();discoverEnter();return
   }
   if(!mode)return;
   if(b.hasAttribute('data-34-refresh')){enter(true);return}
   if(b.hasAttribute('data-34-kind')){kind=b.getAttribute('data-34-kind');render();return}
   if(b.hasAttribute('data-34-move')){
     const rail=b.closest('.v34-shelf').querySelector('.v34-rail');
     rail.scrollBy({left:+b.getAttribute('data-34-move')*rail.clientWidth*.88,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});return
   }
   if(b.hasAttribute('data-34-open')){
     const item=current[+b.getAttribute('data-34-open')];if(!item)return;
     b.disabled=true;
     try{
       if(item.local)openEntry(item.e.id);
       else await discoverOpen(item.e,()=>UI.page==='descubrir'&&mode)
     }finally{b.disabled=false}
   }
 });
 return {active,nav,route,render:renderForYou,enter,build,arrange};
})();
globalThis.rv234ForYou=rv234ForYou;
