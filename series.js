'use strict';
// Progreso derivado del historial. Cada marca es un evento, no una reproducción general.
globalThis.rv34=(()=>{
 const valid=n=>Number.isSafeInteger(n)&&n>0&&n<=9999;
 const infoKeys=new Set(['ended','ongoing','planned']);
 function metadata(x){
   const status=['Ended','Canceled'].includes(x.status)?'ended':
     ['Planned','In Production','Pilot'].includes(x.status)&&!x.last_episode_to_air?'planned':
     x.in_production||x.status==='Returning Series'?'ongoing':'';
   if(!status)return {};
   const a=x.last_episode_to_air,info={status};
   if(status==='ongoing'&&valid(a?.season_number)&&valid(a?.episode_number)){
     info.season=a.season_number;info.episode=a.episode_number;
   }
   return {seriesInfo:info};
 }
 function importFields(e){
   const fields={},s=e.seriesInfo;
   if(s&&infoKeys.has(s.status)){
     fields.seriesInfo={status:s.status};
     if(s.status==='ongoing'&&valid(s.season)&&valid(s.episode))Object.assign(fields.seriesInfo,{season:s.season,episode:s.episode});
   }
   const run=e.seriesRun??1;
   if(!Number.isSafeInteger(run)||run<1||run>1000000||
     (Array.isArray(e.episodeViewings)&&e.episodeViewings.some(v=>v?.run>run)))throw Error('Número de visionado incoherente en la copia.');
   if(e.seriesRun!=null)fields.seriesRun=run;
   return fields;
 }
 function available(e,number,total){
   if(!valid(total))return 0;
   const info=e.seriesInfo;
   if(info?.status==='planned')return 0;
   if(info?.status==='ongoing'&&info.season){
     if(number>info.season)return 0;
     if(number===info.season)return Math.min(total,info.episode);
   }
   return total;
 }
 function markMissing(views,season,total,run=1,at=new Date().toISOString()){
   const present=new Set(views.filter(v=>v.season===season&&(v.run||1)===run).map(v=>v.episode));
   if(!valid(total))return 0;
   let count=0;
   for(let episode=1;episode<=total;episode++)if(!present.has(episode)){
     views.push({season,episode,at,...(run>1?{run}:{})});count++;
   }
   return count;
 }
 function compute(e){
   const run=e.seriesRun||1,bySeason=new Map(),legacy=rv210ViewingCount(e);
   for(const v of rv233Views(e)){
     if((v.run||1)!==run)continue;
     if(!bySeason.has(v.season))bySeason.set(v.season,new Set());
     bySeason.get(v.season).add(v.episode);
   }
   let seen=0,total=0,missing=0,unknown=false,next=null;
   const rows=rv27SeasonRows(e).map(s=>{
     const set=bySeason.get(s.number)||new Set();
     const size=valid(s.episodes)?Math.max(s.episodes,[...set].reduce((n,m)=>Math.max(n,m),0)):0;
     const limit=available(e,s.number,size);
     seen+=set.size;total+=size;
     if(!size)unknown=true;
     const done=[...set].filter(n=>n<=limit).length;
     missing+=limit-done;
     if(!next&&(!size||done<limit)){
       let n=1;while(set.has(n))n++;
       next={season:s.number,episode:n};
     }
     return {season:s.number,seen:set.size,total:size,limit};
   });
   const known=!!rows.length&&!unknown;
   const state=!seen?(run===1&&(legacy||e.declaredSeen)?'previous':'new'):
     !known||missing?'partial':e.seriesInfo?.status==='ended'&&total===seen?'complete':'current';
   const label=({previous:'Vista sin desglose',new:run>1?'Nuevo visionado':'Sin comenzar',partial:'En curso',complete:'Completada',current:'Al día'})[state];
   const count=known?seen+'/'+total:seen+' '+(seen===1?'capítulo':'capítulos');
   const summary=label+(seen||known&&state!=='previous'?' · '+count:'');
   return {state,label,summary,seen,known,total,run,legacy,rows,missing,next};
 }
 function progressMarkup(e){
   const p=compute(e),v=rv233Activity(e);
   const caption=p.run>1?'Visionado '+p.run:v?.episode?('T'+v.season+' · Cap. '+v.episode+' · '+rv210DateLabel(v.at)):v?rv210DateLabel(v.at):'Progreso';
   return `<button type="button" class="rv34-progress" data-progress34 title="Ver progreso y gestionar capítulos" aria-label="Progreso de la serie · ${p.summary}">
     <span>${svg('eye',17)} ${p.summary} ${svg('arrow',13)}</span>
     ${p.known&&p.state!=='previous'?`<i aria-hidden="true"><b style="width:${Math.min(100,p.seen*100/p.total)}%"></b></i>`:''}
     <small>${esc(caption)}</small></button>`;
 }
 function merge(source,remote){
   const seasons=structuredClone(source.seasons||[]);
   for(const r of remote.seasons||[]){
     if(!valid(r.number)||r.number>300||!valid(r.episodes))continue;
     const old=seasons.find(s=>Number(s?.number??s?.season_number)===r.number);
     if(!old)seasons.push(r);
     else if(r.episodes>Number(old.episodes??old.episode_count??0))old.episodes=r.episodes;
   }
   return {seasons,...(remote.seriesInfo?{seriesInfo:remote.seriesInfo}:{})};
 }
 async function persist(detail,changes){
   const existing=rv230Entry(detail),demo=store.settings.demo;
   const e=existing||createEntry(detail),before={...e};
   Object.assign(e,changes);store.settings.demo=false;
   if(!existing&&!rv233Views(e).length&&!e.watched)e.pending=true;
   try{await saveStore()}catch(err){
     if(!existing)store.entries=store.entries.filter(x=>x!==e);
     else{for(const k of Object.keys(changes))delete e[k];Object.assign(e,before)}
     store.settings.demo=demo;throw err;
   }
   return e;
 }
 function open(){
   const detail=UI.detail;
   if(detail?.type!=='tv'||document.querySelector('.rv34-dialog'))return;
   const e=rv230Source(detail),p=compute(e),d=document.createElement('dialog');
   const known=p.known&&p.missing>0;
   const text=e.seriesInfo?.status==='ended'?'Serie finalizada':e.seriesInfo?.status==='ongoing'?'Serie en emisión':e.seriesInfo?.status==='planned'?'Pendiente de estreno':'Estado de emisión sin confirmar';
   d.className='rv34-dialog';d.setAttribute('aria-labelledby','progress34-title');
   d.innerHTML=`<header class="rv230-head"><div><div class="eyebrow">${esc(e.title)} · Visionado ${p.run}</div><h2 id="progress34-title">${p.summary}</h2></div><button type="button" class="close" data-go="close" aria-label="Cerrar">×</button></header>
   <div class="rv34-body">
   <p>${text}${e.seriesInfo?.episode?' · Emitida hasta T'+e.seriesInfo.season+' E'+e.seriesInfo.episode:''}</p>
   ${p.rows.length?p.rows.map(r=>`<button type="button" class="rv34-season" data-season="${r.season}" data-go="episodes">
     <b>Temporada ${r.season}</b><i><b style="width:${r.total?100*r.seen/r.total:0}%"></b></i><span>${r.seen} / ${r.total||'—'}</span>${svg('arrow',16)}</button>`).join(''):'<p>Añade una temporada en «Editar nota y ficha» para empezar.</p>'}
   <p>${p.rows.length&&!p.known?'Define el total en cada temporada para poder completarla. ':''}Marca los capítulos que viste. Puntuar por sí solo no añade fechas.</p>
   ${known?`<button type="button" class="btn primary" data-go="complete">${e.seriesInfo?.status==='ended'?'Completar serie':'Marcar disponibles'} · ${p.missing} ${p.missing===1?'capítulo':'capítulos'}</button>`:''}
   ${p.legacy?`<p>Historial anterior · ${p.legacy} ${p.legacy===1?'registro general conservado':'registros generales conservados'}. Sin asignar capítulos.</p>`:''}
   <details><summary>Opciones de la serie</summary><div class="actions">
    ${p.seen?'<button type="button" class="btn small outline" data-go="again">Empezar otro visionado</button>':p.run>1?'<button type="button" class="btn small outline" data-go="back">Volver al visionado anterior</button>':''}
    ${e.tmdbId?'<button type="button" class="btn small outline" data-go="refresh">Actualizar desde TMDB</button>':''}
    <button type="button" class="btn small outline" data-go="status">${e.seriesInfo?.status==='ended'?'Indicar que sigue en emisión':'Indicar que ha finalizado'}</button>
    ${!p.seen&&!p.legacy&&!e.declaredSeen?'<button type="button" class="btn small outline" data-go="memory">Ya la vi · sin fecha</button>':''}
   </div></details>
   <p role="alert" hidden></p></div>`;
   document.body.append(d);d.showModal();
   let busy=false;
   const close=()=>{d.close();d.remove()};
   d.addEventListener('cancel',ev=>{ev.preventDefault();if(!busy)close()});
   d.onkeydown=ev=>ev.stopPropagation();
   d.onclick=async ev=>{
     const b=ev.target.closest('[data-go]');if(!b||busy)return;
     const action=b.dataset.go;
     if(action==='close')return close();
     if(action==='episodes'){close();return rv230Open(Number(b.dataset.season))}
     let changes={},message='Progreso actualizado.';
     const error=d.querySelector('[role=alert]');error.hidden=true;
     try{
       if(action==='complete'){
         if(!known||!confirm('Se registrarán hoy '+p.missing+' capítulos pendientes. Se conservarán tus notas y las fechas que ya tienes. ¿Continuar?'))return;
         const views=rv233Views(e).slice(),at=new Date().toISOString();
         for(const row of p.rows)markMissing(views,row.season,row.limit,p.run,at);
         changes={episodeViewings:views,seasons:e.seasons,...(e.seriesInfo?{seriesInfo:e.seriesInfo}:{})};
       }else if(action==='again'){
         if(!p.seen||!confirm('¿Empezar otro visionado? Se guardan el historial, las notas y los Vis. El progreso nuevo empieza vacío.'))return;
         changes.seriesRun=p.run+1;
       }else if(action==='back'&&!p.seen&&p.run>1)changes.seriesRun=p.run-1;
       else if(action==='memory')changes={declaredSeen:true,watched:true,pending:false};
       else if(action==='status')changes.seriesInfo={status:e.seriesInfo?.status==='ended'?'ongoing':'ended'};
       else if(action!=='refresh')return;
       busy=true;d.setAttribute('aria-busy','true');
       if(action==='refresh'){
         const raw=await tmdb('tv/'+e.tmdbId,{},AbortSignal.timeout(12000));
         if(Number(raw.id)!==Number(e.tmdbId)||!Array.isArray(raw.seasons))throw Error('No se encontraron temporadas para actualizar.');
         changes=merge(e,adaptTmdb(raw,'tv'));message='Temporadas y emisión actualizadas.';
       }
       if(detail!==UI.detail)return close();
       const saved=await persist(detail,changes);close();
       UI.detail=saved;render();renderDetailModal();toast(message);
       if(['status','refresh'].includes(action))open();
     }catch(err){
       busy=false;d.removeAttribute('aria-busy');error.hidden=false;
       error.textContent=err?.name==='TimeoutError'?'Se agotó el tiempo de espera.':err.message||'No se han guardado los cambios.';
     }
   };
 }
 if(typeof document!=='undefined')document.addEventListener?.('click',ev=>{
   if(ev.target.closest?.('[data-progress34]'))open();
 });
 // El select conserva el teclado y las tecnologías de asistencia. El ratón y el
 // tacto tienen un panel corto para que nunca haya que recorrer cien opciones.
 function scoreMenu(dialog,list){
   if(!HTMLElement.prototype.showPopover)return;
   const menu=document.createElement('div');
   menu.className='rv34-numbers';menu.popover='auto';
   menu.setAttribute('role','group');menu.setAttribute('aria-label','Elegir nota del capítulo');
   dialog.append(menu);
   let select=null,unit=null;
   const key=(n,kind,s,active)=>`<button type="button" data-${kind}="${n}" aria-pressed="${active}">${s}</button>`;
   function draw(){
     const previous=select.value===''?null:Number(select.value);
     menu.innerHTML=`<header><b>Capítulo ${select.closest('[data-episode]').dataset.episode}</b>
       <button type="button" data-clear>Sin puntuar</button></header>
       <small>Nota</small><div class="rv34-units">${Array.from({length:11},(_,i)=>key(i,'unit',i,i===unit)).join('')}</div>
       <small>Décimas</small><div class="rv34-tenths">${Array.from({length:10},(_,i)=>key(i,'tenths',','+i,previous!==null&&previous===unit+i/10)).join('')}</div>`;
     for(const b of menu.querySelectorAll('[data-tenths]'))b.disabled=unit===null||unit===10&&b.dataset.tenths!=='0';
   }
   function choose(n){
     select.value=n===null?'':String(n);
     select.dispatchEvent(new Event('change',{bubbles:true}));
     menu.hidePopover();select.focus({preventScroll:true});
   }
   menu.addEventListener('click',ev=>{
     ev.stopPropagation();const b=ev.target.closest('button');if(!b||b.disabled)return;
     if(b.hasAttribute('data-clear'))return choose(null);
     if(b.hasAttribute('data-unit')){
       unit=Number(b.dataset.unit);if(unit===10)return choose(10);
       draw();menu.querySelector('[data-tenths]').focus({preventScroll:true});return;
     }
     if(unit!=null&&b.hasAttribute('data-tenths'))choose((10*unit+Number(b.dataset.tenths))/10);
   });
   list.addEventListener('click',ev=>{
     if(!ev.target.matches('select.selector')||ev.button!==0)return;
     ev.preventDefault();
     if(menu.matches(':popover-open'))menu.hidePopover();
     select=ev.target;select.focus({preventScroll:true});
     unit=select.value===''?null:Math.floor(Number(select.value));
     draw();menu.showPopover();
     const r=select.getBoundingClientRect(),h=menu.offsetHeight,w=menu.offsetWidth;
     menu.style.left=Math.max(6,Math.min(innerWidth-w-6,r.right-w))+'px';
     menu.style.top=Math.max(6,Math.min(innerHeight-h-6,r.bottom+h+6<innerHeight?r.bottom+5:r.top-h-5))+'px';
   });
   list.addEventListener('mousedown',ev=>{if(ev.target.matches('select.selector'))ev.preventDefault()});
   list.addEventListener('scroll',()=>{if(menu.matches(':popover-open'))menu.hidePopover()},{passive:true});
   dialog.addEventListener('keydown',ev=>{
     if(!menu.matches(':popover-open'))return;
     if(ev.key==='Escape'){ev.preventDefault();menu.hidePopover();select.focus({preventScroll:true})}
     else if(ev.target===select)menu.hidePopover();
   });
 }

 return {version:'3.4',scoreMenu,metadata,importFields,available,markMissing,compute,progressMarkup,merge,open};
})();

