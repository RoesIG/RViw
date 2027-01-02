'use strict';
// Las rectificaciones se simulan en una copia. Solo se escribe el resultado tras la confirmación.
const rvRepair=(()=>{
 const A=rv3,H=rvHistoria,V=rvVitrine;
 const blocks={
  score:['s','manual','p','initial','mark','b','seasons'],
  role:['roles','modes','classic','sublime','count','total'],
  view:['views','episodes','countViews','seriesRun']
 };
 const names={score:'Notas, Vis y primera impresión',role:'Valoración de las apariciones',view:'Reproducciones y capítulos vistos'};
 let pending;
 function options(i,k){
  const a=store.archive,ev=a.events[i];
  if(!ev||ev.kind==='restaurar'||ev.kind==='fix'||!A.owner(k))return [];
  const d=ev.d.find(x=>x[0]===k)?.[1];if(!d)return [];
  const choices=H.group(k)==='character'?['role']:['tv','movie'].includes(H.group(k))?['score','view']:[];
  return choices.filter(key=>!ev.corrected?.includes(k+'/'+key)&&blocks[key].some(f=>Object.hasOwn(d,f)));
 }
 const supports=(i,k)=>options(i,k).length>0;
 function restoreSeason(e,r){
  const items=new Map((r.seasons||[]).map(x=>[x[0],x]));
  for(const row of e.seasons||[]){
   const n=Number(row.number??row.season_number),prior=items.get(n);
   if(!Number.isInteger(n)||n<1)continue;
   row.badges=prior?.[5]??0;row.firstImpression=prior?.[3]??false;
   row.firstImpressionRating=prior?.[4]??null;
   if(!row.firstImpression)delete row.firstImpressionAtMark;
   const notes=row.episodeReviews||{};
   for(const x of Object.values(notes))if(x&&typeof x==='object')x.rating=null;
   for(const [i,rating] of prior?.[7]||[])notes[i]={...notes[i],rating};
   for(const [i,x] of Object.entries(notes))if(x?.rating==null&&!x?.review)delete notes[i];
   row.episodeReviews=notes;
  }
  e.seasonRatings=Object.fromEntries([...items].filter(([,x])=>x[1]!=null).map(([n,x])=>[n,x[1]]));
 }
 function applyLive(k,r,block){
  const obj=A.owner(k);
  if(block==='score'){
   obj.rating=r.manual;obj.firstImpression=!!r.p;obj.firstImpressionRating=r.initial;
   obj.badges=r.b;obj.firstImpressionAtMark=r.mark;
   if(obj.type==='tv')restoreSeason(obj,r);
  }else if(block==='role'){
   obj.interpretations=r.roles.map(([id,season,vis])=>({entryId:id,season,vis,title:byId(id)?.title||''}));
   obj.countModes=r.modes.map(([id,mode])=>({id,mode}));
  }else{
   obj.viewings=r.views.slice();obj.watchCount=r.countViews;
   if(obj.type==='tv'){
    obj.episodeViewings=r.episodes.map(([season,episode,at,run])=>({season,episode,at,...(run>1?{run}:{})}));
    if(r.seriesRun||obj.seriesRun)obj.seriesRun=r.seriesRun||1;
   }
  }
 }
 const empty={s:null,manual:null,p:false,initial:null,mark:null,b:0,seasons:[],roles:[],modes:[],classic:0,sublime:0,count:0,total:0,views:[],countViews:0,episodes:[]};
 function plan(i,k,block){
  const original=store,lib=structuredClone(store),h=lib.archive;
  if(!options(i,k).includes(block)||h.draft||A.isBlocked())throw Error('Termina la edición pendiente y comprueba la fecha antes de rectificar.');
  const before=H.compute(h),now=A.clock(h),fields=blocks[block];
  const prior={...h.base},fixed={...h.base},ev=h.events[i];
  let carry=true,changes=0;const rollbacks=[];
  for(let j=0;j<h.events.length;j++){
   const entry=h.events[j],diff=entry.d.find(x=>x[0]===k)?.[1],prev=prior[k];
   H.patch(prior,entry.d);
   if(j<i){H.patch(fixed,entry.d);continue}
   if(!prior[k])carry=false;
   if(j>i&&diff&&fields.some(f=>Object.hasOwn(diff,f)))carry=false;
   const current={...prior};
   if(carry){
    const old=j===i?prev:fixed[k];
    const x=current[k]={...prior[k]};
    for(const f of fields)if(f in x)x[f]=old?.[f]??empty[f];
    if(block==='role'){
     const a='actor|'+x.actor;
     if(current[a]&&x.actor){
      const actor=current[a]={...current[a]};
      for(const f of ['classic','sublime','total','count'])actor[f]=actor[f]-prior[k][f]+x[f];
     }
    }
   }
   if(j===i)rollbacks.push({original:entry.d,owner:k,block});
   const revised=H.diff(fixed,current);
   H.patch(fixed,revised);entry.d=revised;
  }
  ev.corrected=[...(ev.corrected||[]),k+'/'+block];
  try{
   store=lib;
   if(carry)applyLive(k,fixed[k],block);
   const current=A.snapshot(),extra=H.diff(fixed,current);
   if(extra.some(([key,d])=>d&&['total','classic','count','sublime','s','b','p'].some(x=>x in d)))throw Error('Hay otras valoraciones relacionadas. Revisa la ficha antes de rectificar.');
   H.sync(h,now,true);
   const after=H.compute(h,now);
   for(const c of after.changes)if(!before.changes.some(old=>old.index===c.index&&old.g===c.g&&H.eq(old.moved,c.moved)))changes++;
   for(const c of before.changes)if(!after.changes.some(move=>move.index===c.index&&move.g===c.g))changes++;
   const removed=original.archive.awards.filter(x=>!h.awards.some(w=>w.key===x.key));
   const added=h.awards.filter(x=>!original.archive.awards.some(w=>w.key===x.key));
   const oldAwards=new Set(ev.personal||[]),ok=new Set(rvCards.assess(lib,lib.album).hits.map(A.token));
   const personal=lib.album.wins.filter(w=>oldAwards.has(A.token(w))&&!ok.has(A.token(w)));
   lib.album.wins=lib.album.wins.filter(w=>!personal.includes(w));
   const ids=new Set(lib.album.wins.filter(w=>w.got).map(w=>w.id));
   for(const f of ['favorites','display'])lib.album[f]=lib.album[f].filter(id=>ids.has(id));
   const earned=rvCards.earn(lib,lib.album);lib.album=earned.next;
   const target=A.owner(k),title=target.name||target.title;
   const reason=title+' · '+names[block]+' del '+V.time(ev.t,true)+' · '+changes+' cambios de clasificación revisados.';
   A.event(h,now,'fix',extra,{reason,rollbacks,indexFixed:i,voided:removed.map(w=>w.key),voidedPersonal:personal.map(A.token)});
   A.validate(h);
   return {i,k,block,rev:original.archive.rev,lib,changes,removed,added,personal,reason,progress:earned.progress,before,after};
  }finally{store=original}
 }
 function preview(i,k,selected){
  const choices=options(i,k),block=selected||choices[0];pending=null;
  try{
   const p=plan(i,k,block);pending=p;
   const losses=p.removed.map(w=>w.n+' · '+V.meta(w)[0]).concat(p.personal.map(w=>rvCards.catalog.get(w.id)?.name));
   const gains=p.added.map(w=>w.n+' · '+V.meta(w)[0]);
   const groups=H.types.flatMap(g=>{
    const a=p.before.rank[g],b=p.after.rank[g];
    return [...new Set([...a,...b])].filter(k=>a.indexOf(k)!==b.indexOf(k)).map(k=>{
     const pos=xs=>xs.includes(k)?'#'+(xs.indexOf(k)+1):'Fuera';
     return H.labels[g]+' · '+(p.after.rows[k]?.n||p.before.rows[k].n)+' · '+pos(a)+' → '+pos(b);
    });
   });
   const list=(title,xs)=>xs.length?`<h4>${title}</h4><ul>${xs.map(n=>`<li>${esc(n)}</li>`).join('')}</ul>`:'';
   V.modal('Rectificar un registro',`<p>Modificar la ficha conserva su historia. Rectificar anula los valores elegidos de este registro y vuelve a calcular los puestos desde ese momento.</p>
    <div class="h3-filters">${choices.map(x=>`<button class="h3-tab" data-plan="${x}" aria-pressed="${x===block}">${names[x]}</button>`).join('')}</div>
    <p>${esc(p.reason)}</p>${list('Cambios en los puestos de hoy',groups)}${list('Cromos que perderán su fundamento',losses)}${list('Cromos que corresponden al corregir',gains)}
    <p class="small-text">Se guardará una copia previa en Ajustes. Legado permanecerá intacto.</p><div class="actions">${V.tag('close','Cancelar')}<button class="btn primary" data-apply-fix>Confirmar rectificación</button></div><p class="h3-error"></p>`);
  }catch(err){V.modal('No se pudo rectificar',`<p>${esc(err.message)}</p>`)}
 }
 async function apply(p){
  await rvCards.idle();
  if(p.rev!==store.archive.rev)throw Error('La biblioteca cambió. Vuelve a comprobar la vista previa.');
  await A.commit(p.lib,['rview-before-fix-3',store]);
  store=p.lib;rvCards.progressInit(p.progress);rv234Profile.invalidate();A.schedule();pending=null;
 }
 document.addEventListener('click',async ev=>{
  if(!pending)return;
  const t=ev.target;
  if(t.dataset.plan)return preview(pending.i,pending.k,t.dataset.plan);
  if(!t.hasAttribute('data-apply-fix'))return;
  t.disabled=true;
  try{await apply(pending);V.close();render();toast('Registro rectificado.')}
  catch(err){$('.h3-dialog .h3-error').textContent=err.message;t.disabled=false}
 });
 return {plan,preview,apply,supports};
})();
globalThis.rvRepair=rvRepair;
globalThis.rv34Repair=true;
