'use strict';
// La identidad de un crédito es independiente de la atribución de Vis al intérprete del Top.
const rv233Credits=(()=>{
 const rows=(c)=>c.screenCredits||[];
 const label=e=>e.title+(e.year?' ('+e.year+')':'')+' · '+kindText(e.type);
 const identity=x=>JSON.stringify([x.entryId,x.actorId,x.creditId||x.role]);
 const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
 function cast(e,result){
   if(result?.id!=null&&Number(result.id)!==e.tmdbId)throw Error('El reparto no coincide con la obra elegida.');
   if(!Array.isArray(result?.cast))throw Error('No se pudo leer el reparto de la obra.');
   const raw=[];
   for(const a of result.cast){
     const actorName=String(a?.name||a?.original_name||'').trim(),actorId=Number(a?.id);
     if(!actorName||!Number.isSafeInteger(actorId)||actorId<1)continue;
     for(const r of (Array.isArray(a.roles)&&a.roles.length?a.roles:[a])){
       const role=String(r?.character||'').trim();
       raw.push({entryId:e.id,tmdbId:e.tmdbId,type:e.type,actorId,actorName,role,
          creditId:String(r?.credit_id||(r===a?a.credit_id:'')||'')});
     }
   }
   return rv233CleanCredits(raw,new Map([[e.id,e]]));
 }
 function orderedWorks(c){
   const featured=new Set([...(c.appearances||[]),...(c.interpretations||[]).map(v=>v.entryId)]);
   const priority=e=>e.id===UI.rvCharacterWork||e.id===UI.characterReturn?0:featured.has(e.id)||e.featuredCharacters?.includes(c.id)?1:2;
   return store.entries.filter(e=>Number.isSafeInteger(e.tmdbId)&&e.tmdbId>0)
    .sort((a,b)=>priority(a)-priority(b)||a.title.localeCompare(b.title,'es',{sensitivity:'base'}));
 }
 async function commit(c,links){
   if(characterById(c.id)!==c)throw Error('La ficha ha cambiado. Vuelve a abrirla.');
   const clean=rv233CleanCredits(links,new Map(store.entries.map(e=>[e.id,e])));
   if(clean.length!==links.length)throw Error('Hay una obra o un crédito que ya no está disponible.');
   const old=c.screenCredits;
   if(clean.length)c.screenCredits=clean;else delete c.screenCredits;
   try{
     // No reevaluar los logros ni cambiar marcas de tiempo por editar metadatos.
     await saveStore({edit:()=>{}});
   }catch(e){
     if(old===undefined)delete c.screenCredits;else c.screenCredits=old;
     throw Error('No se pudieron guardar los vínculos. Puedes reintentarlo.');
   }
 }
 function open(c){
   if(!c||$('dialog.rv233-credits'))return;
   const el=document.createElement('dialog'),works=orderedWorks(c),initial=rows(c),cache=new Map();
   let draft=initial.slice(),options=[],work=works[0],busy=false,serial=0,limit=40,pending=null;
   const q=s=>$(s,el);
   el.className='rv233-credits';el.setAttribute('aria-labelledby','rv233-credit-title');
   el.innerHTML=`<header class="rv230-head"><div><div class="eyebrow">${esc(c.name)}</div>
     <h2 id="rv233-credit-title">Créditos TMDB</h2></div><button type="button" class="close" data-cancel aria-label="Cerrar">×</button></header>
     <div class="rv233-credit-body">
     <p>Vincula cada papel a una obra de tu biblioteca. Los Vis, Sublimes y cualidades se quedan en el personaje.</p>
     <section class="rv233-linked"><h3>Vínculos <span></span></h3><div data-linked></div></section>
     ${works.length?`<section class="rv233-search">
      <label for="rv233-work">Película o serie</label>
      ${works.length>10?'<input type="search" class="form-control" placeholder="Filtrar obras por título…" data-work-filter aria-label="Filtrar obras">':''}
      <div><select class="selector" id="rv233-work"></select>
      <button class="btn small outline" type="button" data-cast>Ver reparto</button></div>
      <input class="form-control" type="search" data-filter placeholder="Personaje o intérprete…" aria-label="Filtrar reparto" hidden>
      <p role="status" data-message></p>
      <div data-choices></div>
     </section>`:'<p>Guarda en tu biblioteca una película o serie de TMDB para consultar sus créditos.</p>'}</div>
     <footer class="rv230-footer"><p role="alert" hidden></p><div class="rv230-actions">
       <button type="button" class="btn ghost" data-cancel>Cancelar</button>
       <button type="button" class="btn primary" data-commit disabled>${svg('check',16)} Guardar</button>
     </div></footer>`;
   const changed=()=>JSON.stringify(initial)!==JSON.stringify(draft);
   const role=x=>x.role||'Papel sin especificar';
   function linked(){
     q('.rv233-linked h3 span').textContent=draft.length||'';
     q('[data-linked]').innerHTML=draft.map((x,i)=>`<article>
       <div><strong>${esc(role(x))}</strong><small>${esc(x.actorName)} · ${esc(byId(x.entryId)?.title||'Obra no disponible')}</small></div>
       <button type="button" class="link-btn" data-remove-credit="${i}" aria-label="Desvincular ${esc(role(x))} de ${esc(byId(x.entryId)?.title)}">Desvincular</button>
       </article>`).join('')||'<small>Aún no hay papeles vinculados.</small>';
     q('[data-commit]').disabled=busy||!changed();
   }
   function display(){
     if(!q('[data-choices]')||!options.length)return;
     const term=normalize(q('[data-filter]').value),assigned=new Set(draft.map(identity));
     const visible=options.map((x,i)=>({x,i})).filter(({x})=>!term||normalize(x.actorName+' '+x.role).includes(term));
     q('[data-message]').textContent=visible.length?'':'No hay resultados para esa búsqueda.';
     q('[data-choices]').innerHTML=visible.slice(0,limit).map(({x,i})=>{
       const on=assigned.has(identity(x));
       return `<article><div><strong>${esc(role(x))}</strong><small>${esc(x.actorName)}</small></div>
       <button type="button" data-add-credit="${i}" class="btn small outline" ${on?'disabled':''}>${on?'Vinculado':'Vincular'}</button></article>`;
     }).join('')+(visible.length>limit?'<button type="button" data-more-cast class="link-btn">Mostrar más</button>':'');
   }
   function clearSearch(){
     pending?.abort();pending=null;
     serial++;options=[];limit=40;
     q('[data-filter]').value='';q('[data-filter]').hidden=true;
     q('[data-choices]').textContent='';
     const allow=!!store.settings.tmdbToken?.trim();
     q('[data-cast]').disabled=!work||!allow;
     q('[data-message]').textContent=!allow?'Configura el token de TMDB en Ajustes para consultar el reparto.':work?'':'No hay obras con ese título.';
   }
   function chooseWorks(){
     const term=normalize(q('[data-work-filter]')?.value);
     const visible=works.filter(e=>!term||normalize(label(e)).includes(term));
     work=visible[0];
     q('#rv233-work').innerHTML=visible.map(e=>`<option value="${esc(e.id)}">${esc(label(e))}</option>`).join('');
     q('#rv233-work').disabled=!visible.length;
     clearSearch();
   }
   async function load(){
     if(!work||pending)return;
     const e=work,request=++serial;
     const controller=new AbortController();
     pending=controller;
     const timeout=setTimeout(()=>controller.abort(),15000);
     q('[data-cast]').disabled=true;q('[data-message]').textContent='Buscando el reparto…';
     try{
       if(!cache.has(e.id)){
         const result=await tmdb(`${e.type}/${e.tmdbId}/${e.type==='tv'?'aggregate_credits':'credits'}`,{},controller.signal);
         if(request!==serial||!el.open)return;
         cache.set(e.id,cast(e,result));
       }
       options=cache.get(e.id);limit=40;
       q('[data-message]').textContent=options.length?'':'TMDB no incluye el reparto de esta obra.';
       q('[data-filter]').hidden=!options.length;
       if(options.length){display();q('[data-filter]').focus()}
     }catch(err){
       if(request===serial&&el.open)q('[data-message]').textContent=controller.signal.aborted?'TMDB tardó en responder. Vuelve a intentarlo.':err instanceof TypeError?'No se pudo conectar con TMDB. Vuelve a intentarlo.':err.message;
     }finally{
       clearTimeout(timeout);
       if(pending===controller)pending=null;
       if(request===serial&&el.open)q('[data-cast]').disabled=false;
     }
   }
   function leave(force=false){
     if(!force&&(busy||changed()&&!confirm('¿Descartar los cambios en los vínculos de este personaje?')))return;
     serial++;pending?.abort();window.removeEventListener('keydown',protect,true);el.close();el.remove();
   }
   function protect(ev){if(ev.key==='Escape'&&el.open){ev.preventDefault();ev.stopImmediatePropagation();leave()}}
   el.addEventListener('keydown',ev=>{ev.stopPropagation();if(ev.key==='Enter'&&ev.target.matches('[data-work-filter],#rv233-work')&&!q('[data-cast]').disabled)load()});
   el.addEventListener('cancel',ev=>{ev.preventDefault();leave()});
   el.addEventListener('input',ev=>{
     if(ev.target.matches('[data-work-filter]'))chooseWorks();
     if(ev.target.matches('[data-filter]')){limit=40;display()}
   });
   el.addEventListener('change',ev=>{if(ev.target.id==='rv233-work'){work=byId(ev.target.value);clearSearch()}});
   el.addEventListener('click',async ev=>{
     if(busy)return;
     if(ev.target===el){
       const r=el.getBoundingClientRect();
       if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)leave();
       return;
     }
     const b=ev.target.closest('button');if(!b||b.disabled)return;
     if(b.hasAttribute('data-cancel'))return leave();
     if(b.hasAttribute('data-cast'))return load();
     if(b.hasAttribute('data-more-cast')){limit+=40;display();return}
     if(b.hasAttribute('data-add-credit')){
       const x=options[Number(b.dataset.addCredit)];
       if(x&&!draft.some(v=>identity(v)===identity(x)))draft.push(x);
       linked();display();return;
     }
     if(b.hasAttribute('data-remove-credit')){
       draft.splice(Number(b.dataset.removeCredit),1);linked();display();return;
     }
     if(b.hasAttribute('data-commit')&&changed()){
       busy=true;b.disabled=true;q('.rv233-credit-body').inert=true;
       try{await commit(c,draft)}
       catch(err){busy=false;b.disabled=false;q('.rv233-credit-body').inert=false;q('[role="alert"]').hidden=false;q('[role="alert"]').textContent=err.message;return}
       leave(true);
       for(const button of $$('[data-rv233-credits]'))if(button.dataset.rv233Credits===c.id)button.textContent='Créditos TMDB'+(draft.length?' · '+draft.length:'');
       toast('Créditos guardados.');
     }
   });
   linked();if(works.length)chooseWorks();
   document.body.append(el);window.addEventListener('keydown',protect,true);el.showModal();
 }
 document.addEventListener('click',ev=>{
   const b=ev.target.closest('[data-rv233-credits]');if(b)open(characterById(b.dataset.rv233Credits));
 });
 return {cast,commit,open};
})();

