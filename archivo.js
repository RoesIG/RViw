'use strict';
const rv3=(()=>{
 const H=rvHistoria,C=rvCards,oldNormalize=normalizeImported;
 const live=()=>!!store.archive,arr=Array.isArray;
 const stamp=()=>Date.now();
 const liveKey=(g,id)=>g+'|'+id;
 const group=H.group,ref=H.ref;
 let cached,lastResult,blocked=false,savedRev=0;
 const info=(h=store.archive)=>{
   if(cached!==h){if(cached?.events!==h.events||cached?.base!==h.base)lastResult=H.compute(h,h.last,lastResult);cached=h}
   return lastResult;
 };
 function mode(c,id){
  const pref=c.countModes?.find(x=>x.id===id);
  if(pref)return pref.mode;
  const rows=(c.interpretations||[]).filter(x=>x.entryId===id&&x.vis>0);
  return rows.some(x=>x.season===null)||!rows.length?'general':'seasons';
 }
 function setMode(c,e,m){
  if(e.type!=='tv')return;
  c.countModes=(c.countModes||[]).filter(x=>x.id!==e.id);
  if(['general','seasons'].includes(m))c.countModes.push({id:e.id,mode:m});
 }
 function countsRow(c,e,season){
  return e.type==='tv'?(mode(c,e.id)==='general')===(season==null):season==null;
 }
 function modePicker(c,e){
  if(e.type!=='tv')return '';
  const value=c.countModes?.find(x=>x.id===e.id)?.mode;
  return `<label>Para Personajes y Actores<select name="weightMode"><option value="auto">Automático · prioridad a la general</option><option value="general" ${value==='general'?'selected':''}>Solo serie general</option><option value="seasons" ${value==='seasons'?'selected':''}>Sumar temporadas</option></select></label>Se guardan las dos valoraciones. Cada temporada elegida cuenta como una aparición.`;
 }
 function counted(c){
  return rvCleanInterpretations(c.interpretations).filter(x=>{
   const e=byId(x.entryId);return e&&x.vis>0&&countsRow(c,e,x.season);
  });
 }
 const effective=c=>counted(c).map(x=>x.vis);
 function values(c){
  const result={classic:0,sublime:0,total:0,count:0};
  for(const v of effective(c)){
   const n=rvCounts(v);result.classic+=n.classic;result.sublime+=n.sublime;result.total+=rvWeight(v);result.count++;
  }
  return result;
 }
 function compact(c){
  const x=values(c);
  return x.count?`<span class="rv215-score"><span class="rv215-classic">${rv214VisIcon('interpretation')} ${x.classic}</span>${x.sublime?`<span class="rv215-sublime">${rvEvolvingIcon} ${x.sublime}</span>`:''}</span>`:'Sin valorar';
 }
 function bestSeason(c,work){
   if(work?.type!=='tv')return null;
   return rvCleanInterpretations(c.interpretations).filter(x=>x.entryId===work.id&&x.season>0&&x.vis>0)
     .sort((a,b)=>b.vis-a.vis||a.season-b.season)[0]||null;
 }
 function seasonRating(c,work,general){
   const rows=rv27SeasonRows(work),best=bestSeason(c,work);
   const map=new Map(rvCleanInterpretations(c.interpretations).filter(x=>x.entryId===work.id).map(x=>[x.season,x.vis]));
   const season=rows.some(s=>s.number===UI.rv34Season)?UI.rv34Season:null;
   const active=map.get(season)||0;
   const pref=c.countModes?.find(x=>x.id===work.id);
   const generalMode=mode(c,work.id)==='general';
   const tab=n=>{
     const v=map.get(n)||0;
     return `<button type="button" data-action="character-season" data-work="${esc(work.id)}" data-season="${n??''}" aria-pressed="${n===season}">${n===null?'General':'T'+n} ${v?rv215Score(v):'<small>—</small>'}</button>`;
   };
   const fallback=!map.get(null)&&best?`<span class="rv34-best">Mejor aparición · T${best.season} ${rv215Score(best.vis)}</span>`:'';
   const info=pref?(generalMode?'Solo cuenta la general':'Solo cuentan las temporadas'):
     map.get(null)?'La general tiene prioridad sobre las temporadas':best?'Cuentan las temporadas hasta que valores la general':'Cuenta la general si la valoras. En su ausencia cuentan las temporadas';
   return `<div class="small-text rv-general-label">${esc(work.title)} ${fallback}</div>
   <div class="rv34-scope" role="group" aria-label="Valoración del personaje por temporada">${tab(null)}${rows.map(s=>tab(s.number)).join('')}</div>
   ${rvVisPicker(active,'character-work-vis',`data-work="${esc(work.id)}" data-season="${season??''}"`,20,0).replace('<strong>Valoración</strong>',`<strong>${season?'Temporada '+season:'Serie general'}</strong>`)}
   <div class="rv34-counts"><small>${info} en los Tops.</small>
   <button class="btn small outline" data-action="rv-interpret" data-id="${esc(work.id)}">Cómputo y variantes</button>
   <button class="btn small ghost" data-action="rv214-character-general">Ver perfil global</button></div>${general}`;
 }
 function rating(c,work){
  const v=values(c),general=`<div class="h3-totals">${rvActorScore(v)}<small>${rvPlural(v.count,'aparición valorada','apariciones valoradas')}</small></div>`;
  if(!work)return general;
  if(work.type==='tv'&&rv27SeasonRows(work).length)return seasonRating(c,work,general);
  const n=c.interpretations?.find(x=>x.entryId===work.id&&x.season===null)?.vis||0;
  return `<div class="small-text rv-general-label">${esc(work.title)} · ${work.type==='tv'?'Serie general':'Aparición'}</div>${rvVisPicker(n,'character-work-vis',`data-work="${esc(work.id)}"`,20,0)}
    <button class="btn small ghost" data-action="rv214-character-general">Ver perfil global</button>
    ${work.type==='tv'?`<button class="btn small outline" data-action="rv-interpret" data-id="${esc(work.id)}">Temporadas · cuenta${mode(c,work.id)==='general'?' la general':'n las temporadas'}</button>`:''}${general}`;
 }
 function prior(g){return store.archive?.base?info().rank[g]:[]}
 function sort(g,items,score){
  const pairs=items.map(item=>[liveKey(g,item.id),{n:item.name||item.title,item,...score(item)}]);
  return H.sorted(g,pairs,prior(g)).map(x=>x[1].item);
 }
 function works(g){
  const items=store.entries.filter(e=>e.type===g).map(e=>hasScore(e)?e:{...e,rating:rv231ImpressionScore(e),rvAuto:true}).filter(hasScore);
  return sort(g,items,e=>({s:e.rating,b:e.badges||0,p:!!e.firstImpression}));
 }
 const characters=()=>sort('character',store.characters,values);
 function actorCompare(a,b){
  const n=H.cmp('actor',a,b);if(n)return n;
  const list=prior('actor'),i=list.indexOf('actor|'+a.id),j=list.indexOf('actor|'+b.id);
  return (i<0?Infinity:i)-(j<0?Infinity:j)||a.name.localeCompare(b.name,'es')||a.id.localeCompare(b.id);
 }
 function owner(k){
  const g=group(k),id=ref(k);
  return g==='actor'?rvActor(id):g==='character'?characterById(id):byId(id);
 }
 const totals=({classic,sublime,total,count})=>({classic,sublime,total,count});
 const dig=s=>{let n=2166136261;for(let i=0;i<s.length;i++)n=Math.imul(n^s.charCodeAt(i),16777619);return (n>>>0).toString(36)};
 const signature=s=>dig(JSON.stringify(s));
 function snapshot(){
  const out={};
  for(const e of store.entries){
   const tv=e.type==='tv',q=tv?rv231Series(e):null;
   out[liveKey(e.type,e.id)]={
    n:e.title,year:e.year||'',s:rv231ImpressionScore(e),manual:scoreValue(e),b:Number(e.badges||0),p:!!e.firstImpression,
    initial:e.firstImpressionRating??null,mark:e.firstImpressionAtMark??null,
    seen:!!e.watched,wait:!!e.pending,views:rv210ViewingDates(e),countViews:e.watchCount||0,
    merits:[...(e.meritFixed||[]),...(e.meritCustom||[]).map(q=>q.name)],
    cast:e.featuredCharacters||[],reviews:(e.reviews||[]).map(r=>signature(r)),
    ...(tv?{...(e.seriesRun?{seriesRun:e.seriesRun}:{}),episodes:rv233Views(e).map(x=>[x.season,x.episode,x.at,...(x.run>1?[x.run]:[])]),
    seasons:q.seasons.map(x=>[x.number,x.rating,x.effective,x.firstImpression,x.initial,x.badges,signature(x.review),
     Object.entries(x.notes).map(([id,n])=>[id,n.rating,signature(n.review||'')])])}:{})
   };
  }
  for(const c of store.characters)out['character|'+c.id]={
   n:c.name,...values(c),star:!!c.starred,actor:c.actorName?rvActorKey(c):null,qualities:c.qualities||[],
   local:(c.workQualities||[]).map(x=>[x.entryId,x.qualities]),credits:signature(c.screenCredits||[]),
   roles:rvCleanInterpretations(c.interpretations).map(x=>[x.entryId,x.season,x.vis]),
   modes:(c.countModes||[]).map(x=>[x.id,x.mode])
  };
  for(const a of rvActors())out['actor|'+a.id]={n:a.name,...totals(a),star:a.starred,qualities:a.qualities};
  for(const t of store.customTops)out['list|'+t.id]={n:t.name,items:rvMemberRows(t).map(m=>['member|'+JSON.stringify([t.id,m.id]),rvMemberInfo(t,m).name,m.vis,!!m.starred])};
  for(const c of store.collections)out['collection|'+c.id]={n:c.name,contents:(c.slots||[]).map(x=>x.entryId||x.title),b:c.badges||0};
  // La proyección no comparte referencias mutables con las fichas.
  return JSON.parse(JSON.stringify(out));
 }
 function capture(lib,isOld,now){
  const legacy={seal:now,items:[],images:[],claimed:null,step:0,done:null},seed={};
  if(!isOld)return {legacy,seed};
  const groups={tv:rankedWorks('tv'),movie:rankedWorks('movie'),character:characterSort(),actor:rvActors()};
  const images=new Map();
  for(const g of H.types){
   seed[g]=groups[g].map(x=>liveKey(g,x.id));
   groups[g].slice(0,10).forEach((x,i)=>{
    const k=liveKey(g,x.id),work=g==='movie'||g==='tv',v=g==='character'?rv214CharacterVis(x):0;
    const photos=(g==='character'?rv221Photos(x):[x]).map(img=>{
     const u=validImg(img.poster)?img.poster:'';
     if(!images.has(u)){images.set(u,legacy.images.length);legacy.images.push(u)}
     return {idx:images.get(u),name:g==='character'?img.name:'Principal',view:posterView(img)};
    });
    legacy.items.push({k,g,serial:i+1,n:x.name||x.title,year:x.year||'',p:work&&!!x.firstImpression,
      ...(work?{s:scoreValue(x),b:x.badges||0}:g==='character'?{...rvCounts(v),total:rvWeight(v),v}:totals(x)),photos,cover:0});
   });
  }
  const list=groups.character;
  if(list.length){
   const id=uuid(),t={id,name:'Personajes · Primera era',description:'Tu orden y tus Vis generales antes de Legado.',type:'character',sort:'manual',visColor:'#B6A5F5',cover:'',
    members:list.map(c=>({id:uuid(),ref:c.id,vis:rv214CharacterVis(c),starred:!!c.starred,variant:'',hidden:[],variantOrder:[],qualityCustom:[],qualities:[]}))};
   lib.customTops.push(t);legacy.personal=id;
  }
  lib.characterManualOrder=false;
  return {legacy,seed};
 }
 function found(lib,isOld=true,now=stamp()){
  if(lib.archive)return;
  const {legacy,seed}=capture(lib,isOld,now);
  lib.version=4;
  const h=lib.archive={format:1,start:now,last:now,seed,legacy,events:[],awards:[],favorites:[],sessions:[],prefs:{},rev:0,uid:uuid()};
  const base=snapshot();h.base=base;cached=null;
  lastResult=H.sync(h,now);cached=h;
 }
 function check(b,msg='El archivo histórico está incompleto.'){if(!b)throw Error(msg)}
 const dateOK=t=>Number.isSafeInteger(t)&&t>0&&t<8640000000000000;
 function validate(h){
  check(h?.format===1&&dateOK(h.start)&&dateOK(h.last)&&h.last>=h.start&&typeof h.uid==='string');
  check(h.base&&h.seed&&arr(h.sessions)&&arr(h.awards)&&arr(h.events)&&arr(h.favorites)&&h.prefs&&Number.isSafeInteger(h.rev)&&h.rev>=0);
  let last=h.start;
  // Los eventos guardan solo los campos modificados. El visionado puede venir de un evento anterior.
  const runs=new Map();
  function rows(d){
   check(arr(d));
   for(const [k,r] of d){
    check(typeof k==='string'&&[...H.types,'list','collection'].includes(group(k))&&ref(k));
    if(r===null){runs.delete(k);continue}
    check(typeof r==='object'&&!arr(r));
    if(r.n!==undefined)check(typeof r.n==='string');
    for(const f of ['views','roles','modes','episodes','seasons','reviews','merits','qualities','creditsList'])if(f in r)check(arr(r[f]));
    if(r.seriesRun!=null)check(Number.isSafeInteger(r.seriesRun)&&r.seriesRun>=1&&r.seriesRun<=1000000);
    if(r.seriesRun!=null)runs.set(k,r.seriesRun);
    if(r.episodes)check(r.episodes.every(x=>arr(x)&&Number.isFinite(Date.parse(x[2]))&&(x[3]==null||Number.isSafeInteger(x[3])&&x[3]>0&&x[3]<=(runs.get(k)||1))));
    if(r.views)check(r.views.every(x=>Number.isFinite(Date.parse(x))));
    if(r.seasons)check(r.seasons.every(x=>arr(x)&&arr(x[7])));
    if(r.roles)check(r.roles.every(x=>arr(x)&&typeof x[0]==='string'));
    if(r.items!==undefined)check(arr(r.items)&&r.items.every(x=>arr(x)&&typeof x[0]==='string'&&x[0].startsWith('member|')));
   }
  }
  rows(Object.entries(h.base));
  for(const e of h.events){check(dateOK(e.t)&&e.t>=last&&e.t<=h.last);rows(e.d);last=e.t}
  for(const w of h.awards)check(typeof w.k==='string'&&H.types.includes(group(w.k))&&Object.hasOwn(H.designs,w.id)&&dateOK(w.at)&&dateOK(w.granted)&&Number.isInteger(w.level)&&w.level>0);
  check(new Set(h.awards.map(x=>x.key)).size===h.awards.length);
  const l=h.legacy;
  check(l&&l.seal===h.start&&arr(l.items)&&l.items.length<=40&&arr(l.images)&&Number.isInteger(l.step)&&l.step>=0);
  const seen=new Set(),slots=new Set();
  for(const item of l.items){
   check(H.types.includes(item.g)&&item.g===group(item.k)&&!seen.has(item.k)&&Number.isInteger(item.serial)&&item.serial>0&&item.serial<=10&&!slots.has(item.g+item.serial));
   seen.add(item.k);slots.add(item.g+item.serial);
   check(arr(item.photos)&&item.photos.length&&item.cover>=0&&item.cover<item.photos.length&&Number.isInteger(item.cover));
   for(const slot of item.photos)check(Number.isInteger(slot.idx)&&slot.idx>=0&&slot.idx<l.images.length);
  }
  for(const g of H.types){
   const list=h.seed[g]||[];check(arr(list)&&Math.min(list.length,10)===l.items.filter(x=>x.g===g).length&&list.slice(0,10).every((k,i)=>l.items.some(x=>x.k===k&&x.serial===i+1)));
  }
  check(l.images.every(x=>typeof x==='string'&&(!x||validImg(x))));
  const steps=l.items.length+new Set(l.items.map(w=>w.g)).size+2;
  check(l.done?l.step===steps:l.step<steps);
  check(h.sessions.every(dateOK)&&h.favorites.every(x=>typeof x==='string'));
  check(h.prefs&&typeof h.prefs==='object'&&!arr(h.prefs));
  check(!h.prefs.size||['normal','compact','large'].includes(h.prefs.size));
  check(!h.prefs.by||['owner','design'].includes(h.prefs.by));
  check(!h.prefs.filter||['all','fav'].includes(h.prefs.filter)||Object.hasOwn(H.designs,h.prefs.filter));
  check(!l.done||l.claimed<=l.done&&l.done<=h.last);
  check(!l.claimed||l.claimed>=h.start);
  for(const [k,r] of Object.entries(h.base))check(typeof r.n==='string'&&(!k.startsWith('list|')||arr(r.items)));
  check((!l.done||dateOK(l.done)&&l.claimed)&&(!l.claimed||dateOK(l.claimed))&&l.step<=l.items.length+6);
  if(h.draft)check(typeof h.draft==='object'&&dateOK(h.draft.at));
  check(h.awards.every(w=>w.key===JSON.stringify([w.k,w.id,w.level])&&w.at>=h.start&&w.at<=w.granted&&w.granted<=h.last));
 }
 normalizeImported=function(raw){
  const lib=oldNormalize(raw);
  const old=Number(raw.version)<4||!raw.version;
  if(!old||raw.archive){
   check(!old&&raw.archive&&arr(raw.characters)&&arr(raw.customTops)&&raw.album);
   validate(raw.archive);globalThis.rvCinema?.validate(raw.archive.prefs?.cine);lib.archive=structuredClone(raw.archive);lib.version=4;
   check(lib.album.wins.length===raw.album.wins.length&&lib.album.log.length===raw.album.log.length);
   const src=new Map(raw.characters.map(x=>[x.id,x]));
   check(lib.customTops.every((x,i)=>x.members.length===raw.customTops[i].members?.length));
   check(lib.characters.every(c=>(src.get(c.id)?.visualVariants||[]).length===c.visualVariants.length),'La copia tiene variantes incompletas. Prueba con otra copia.');
   for(const c of lib.characters)c.countModes=(src.get(c.id)?.countModes||[]).filter(m=>typeof m.id==='string'&&['general','seasons'].includes(m.mode)).map(({id,mode})=>({id,mode}));
  }
  for(const f of ['entries','characters','collections','customTops']){
   check(!raw[f]||raw[f].length===lib[f].length,'Hay registros incompletos o incompatibles en '+f+'.');
   check(new Set(lib[f].map(x=>x.id)).size===lib[f].length,'Hay identificadores duplicados en '+f+'.');
  }
  return lib;
 };

 // Una transacción protege la copia previa y rechaza escrituras de una pestaña desactualizada.
 async function commit(lib,backup=null,first=false){
  const previous=savedRev,rev=previous+1;
  const payload={...lib,archive:{...lib.archive,rev}};
  const stale=raw=>(raw?.archive?.rev||0)!==previous;
  const conflict=Error('Otra pestaña ya guardó cambios. Recarga esta página antes de continuar.');
  if(rvStorageMode==='fallback'){
   const raw=JSON.parse(localStorage.getItem('rview-fallback')||'null');
   if(stale(raw))throw conflict;
   if(backup&&(!first||!localStorage.getItem(backup[0])))localStorage.setItem(backup[0],JSON.stringify(backup[1]));
   localStorage.setItem('rview-fallback',JSON.stringify(payload));
  }else{
   const db=await getDb();
   await new Promise((ok,fail)=>{
    const tx=db.transaction('settings','readwrite'),os=tx.objectStore('settings');
    let error;const read=os.get('rview');
    tx.onabort=tx.onerror=()=>fail(error||tx.error||Error('No se pudo guardar el archivo.'));
    tx.oncomplete=ok;
    read.onsuccess=()=>{
     if(stale(read.result)){error=conflict;tx.abort();return}
     try{
      if(backup){
       if(first){const existing=os.getKey(backup[0]);existing.onsuccess=()=>{if(existing.result===undefined)os.put(backup[1],backup[0])}}
       else os.put(backup[1],backup[0]);
      }
      os.put(payload,'rview');
     }catch(e){error=e;tx.abort()}
    };
   });
  }
  savedRev=rev;lib.archive=payload.archive;return lib.archive;
 }
 function clock(h,ask=false){
  const now=stamp();
  if(now<h.last-120000){
   if(!blocked)toast('El reloj se atrasó. Revisa la fecha del equipo para continuar el archivo.');
   blocked=true;return h.last;
  }
  if(now>h.last+180*H.DAY){
   if(!ask||!confirm('La fecha del equipo avanzó más de seis meses, hasta el '+new Date(now).toLocaleDateString('es-CL')+'. ¿Es correcta? Si cancelas, el archivo quedará en pausa.')){
    blocked=true;return h.last;
   }
  }
  blocked=false;return Math.max(now,h.last);
 }
 const token=w=>JSON.stringify([w.id,w.k]);
 function event(h,now,kind,d,extra={}){
  h.events=[...h.events,{t:now,kind,d,...extra}];
 }
 function editing(options={}){
  if(options.visual||options.flush||options.edit||options.archive||options.tick||options.retro)return null;
  if(UI.detailEdit&&UI.detail)return {work:UI.detail.id};
  if(UI.characterId&&!$('#modal-layer')?.hidden)return {character:UI.characterId};
  if(UI.modalId?.startsWith('Interpretación')||UI.modalId==='Actor')return {actor:UI.rvActorId};
  return null;
 }
 function classify(d){
  if(d.some(([,v])=>v&&(v.views||v.episodes||v.seriesRun)))return 'vision';
  if(d.some(([,v])=>v&&(v.s!==undefined||v.p!==undefined||v.b!==undefined||v.seasons)))return 'nota';
  if(d.some(([k])=>['character','actor'].includes(group(k))))return 'papel';
  if(d.some(([k])=>group(k)==='list'))return 'top';
  return 'ficha';
 }
 async function persist(lib,write,options,editing,earn,progress){
  if(!lib.archive){lib.album??=C.empty();found(lib,false)}
  // Mismo turno de escritura y control de revisión. Las imágenes no son una valoración.
  if(options.visual){
   const {patch,apply}=options.visual(lib);
   const data={...lib,...patch};
   await commit(data,options.metadata?['rview-before-metadata-31',lib]:null);
   lib.archive=data.archive;
   apply?.();
   globalThis.rv234Profile?.invalidate();
   return [];
  }
  const prev=lib.archive,h={...prev},now=clock(h,!!options.reviewClock);
  let next=lib.album||C.empty(),report,result;
  if(options.archive){
   await options.archive(h,now);
  }else if(options.edit){
   next={...next};options.edit(next);
   const got=next.wins.find((w,i)=>w.got&&!lib.album.wins[i]?.got);
   if(got)event(h,now,'canje',[],{cards:[got.id]});
  }else if(options.tick){
   if(!blocked)result=H.sync(h,now,false,info(prev));
  }else{
   if(options.event)next={...next,log:[...next.log,options.event]};
   if(editing&&!options.flush||blocked){
    h.draft={...h.draft,...editing,at:h.draft?.at||now};
   }else{
    // El valor de la instantánea corresponde al cierre y no a cada cambio de selector.
    if(h.draft){
     const start=h.draft.at;
     next={...next,log:next.log.map(x=>Date.parse(x.at)>=start-80&&byId(x.id)?C.snapshot(byId(x.id),x.at):x)};
    }
    const before=info(prev).rows,after=snapshot(),d=H.diff(before,after);
    report=earn(lib,next,null,options.undo,!!options.retro);
    next=report.next;
    if(d.length||report.fresh.length){
     const kind=options.origin||classify(d);
     event(h,now,kind,d,{...(report.fresh.length?{personal:report.fresh.map(token)}:{})});
    }
    delete h.draft;
    result=H.sync(h,now,false,info(prev));
   }
  }
  h.last=now;
  const data={...lib,album:next,archive:h};
  try{await commit(data)}
  catch(error){toast(error.message+' Exporta tus datos antes de cerrar.');throw error}
  lib.archive=data.archive;lib.album=next;
  if(result){cached=lib.archive;lastResult=result;schedule()}
  if(report)progress(report.progress);
  if(!lib.archive.draft)globalThis.rvVitrine?.wake();
  globalThis.rvAlbum?.wake();
  return report?.fresh||[];
 }
 const update=fn=>saveStore({archive:fn});
 function initAlbum(raw,migrating){
  const h=store.archive;
  const res=C.earn(store,store.album,null,null,migrating);
  if(!h.draft&&!blocked)store.album=res.next;
  C.progressInit(res.progress);
 }
 async function boot(raw){
  savedRev=raw.archive?.rev||0;
  const populated=!!(raw.entries?.length||raw.characters?.length||raw.collections?.length||raw.customTops?.length||raw.album?.wins?.length);
  const migrating=!store.archive;
  found(store,populated);
  const h=store.archive,now=clock(h,true);
  if(!blocked){
   if(!h.draft){lastResult=H.sync(h,now,false,lastResult);cached=h}
   h.last=now;
   if(!h.sessions.length||now-h.sessions.at(-1)>60000)h.sessions.push(now);
  }
  initAlbum(raw,migrating);
  await commit(store,migrating&&populated?['rview-before-3',raw]:null,true);
  if(!h.draft&&!blocked)cached=store.archive;
 }
 let timeout;
 function schedule(){
  clearTimeout(timeout);
  if(document.hidden||blocked||!live()||store.archive.draft)return;
  let nextTime=Infinity;
  for(const p of info().people.values()){
   if(!H.types.includes(p.g)||!p.rank||p.rank>10||p.first)continue;
   for(const [id,[,,limit,steps]] of Object.entries(H.designs)){
    if(limit<p.rank)continue;
    for(const n of steps){
     const time=p.since[limit]+n*H.DAY-(id==='empire'?p.closed[1]:0);
     if(time>store.archive.last)nextTime=Math.min(nextTime,time);
    }
   }
  }
  if(Number.isFinite(nextTime))timeout=setTimeout(tick,Math.min(2e9,Math.max(1500,nextTime-stamp()+100)));
 }
 async function tick(){
  if(document.hidden||!live())return;
  if(!store.archive.draft)await saveStore({tick:true,reviewClock:true});
  schedule();
 }
 function ready(){
  document.querySelectorAll('[data-h3=clock]').forEach(b=>{b.hidden=!blocked});
  if(store.archive.draft&&!blocked){
   const d=store.archive.draft;
   if(d.work&&byId(d.work)){UI.detail=byId(d.work);UI.detailEdit=true;renderDetailModal()}
   else if(d.character&&characterById(d.character))renderCharacterProfile(d.character);
   else if(d.actor&&rvActor(d.actor))rvActorProfile(d.actor);
   else globalThis.rvVitrine?.recover();
   toast('Edición recuperada. Cierra la ficha para confirmar los cambios.');
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTimeout(timeout);else tick().catch(()=>{})});
  window.addEventListener('pageshow',e=>{if(e.persisted)tick().catch(()=>{})});
  schedule();
  cachePhotos();
 }
 async function cachePhotos(){
  const l=store.archive.legacy,uid=store.archive.uid;
  const tasks=l.images.map((url,i)=>({i,url})).filter(x=>x.url.startsWith('https://image.tmdb.org/t/p/'));
  if(!tasks.length||rvStorageMode==='fallback')return;
  const found=[];
  async function worker(){
   while(tasks.length&&store.archive?.uid===uid){
    const {i,url}=tasks.shift();
    try{
     const res=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(6500)});
     if(!res.ok)continue;
     const img=await readImage(await res.blob());found.push([i,img,url]);
    }catch{}
   }
  }
  await Promise.all([worker(),worker(),worker()]);
  if(found.length&&store.archive?.uid===uid){
   await update(h=>{
    const images=h.legacy.images.slice();
    for(const [i,image,url] of found)if(images[i]===url)images[i]=image;
    h.legacy={...h.legacy,images};
   }).catch(()=>{});
  }
 }
 function download(raw,name='RViw_Biblioteca_3.4'){
  const data={...raw,settings:{demo:false}};
  const content=JSON.stringify(data);
  // El sello detecta copias truncadas o modificadas, no autentica al autor.
  if(raw.archive)data.integrity=dig(content);
  const blob=new Blob([JSON.stringify(data)],{type:'application/json'});
  const url=URL.createObjectURL(blob),anchor=document.createElement('a');
  anchor.href=url;anchor.download=name+'_'+localDate()+'.json';document.body.append(anchor);anchor.click();anchor.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1500);toast('Copia de seguridad exportada.');
 }
 exportData=async function(){await C.idle();download(store)};
 function verify(raw){
  if(raw.integrity!=null){
   const {integrity,...data}=raw;check(dig(JSON.stringify(data))===integrity,'El contenido no coincide con el sello de la copia.');
  }
  return normalizeImported(raw);
 }
 async function restore(raw){
  await C.idle();
  const next=verify(raw),h=next.archive,old=store;
  const msg=h?`${h.legacy.items.length} de Legado · ${h.awards.length} hitos de trayectoria · ${h.events.length} movimientos y acciones`:
    'Versión anterior. Se conservará tu archivo histórico actual si ya está fundado con datos.';
  if(!confirm(`¿Restaurar esta copia? Se sustituirá la biblioteca actual. Se guardará una copia interna antes de continuar.\n\n${next.entries.length} fichas · ${next.characters.length} personajes · ${next.album.wins.length} cromos personales\n${msg}${h?.draft?'\nIncluye una edición pendiente.':''}`))return;
  store=next;cached=null;lastResult=null;
  try{
   const keep=!h&&old.archive&&(Object.keys(old.archive.base).length||old.archive.events.length||old.archive.legacy.items.length);
   if(keep){
    next.version=4;next.archive=structuredClone(old.archive);const a=next.archive;
    const personal=old.customTops.find(t=>t.id===a.legacy.personal);
    if(personal&&!next.customTops.some(t=>t.id===personal.id))next.customTops.push(structuredClone(personal));
    const wins=new Map(old.album.wins.map(w=>[token(w),w]));
    for(const w of next.album.wins)if(!wins.has(token(w))||!wins.get(token(w)).got&&w.got)wins.set(token(w),w);
    next.album={...old.album,wins:[...wins.values()],log:[...old.album.log,...next.album.log.filter(x=>!old.album.log.some(y=>y.id===x.id&&y.at===x.at))]};
    delete a.draft;event(a,clock(a,true),'restaurar',H.diff(H.at(a).rows,snapshot()));
   }else found(next,true);
   const a=next.archive,now=clock(a,true);
   if(!blocked&&!a.draft){lastResult=H.sync(a,now);cached=a}
   a.last=now;initAlbum(raw,!h);
   await commit(next,['rview-before-import',old]);
  }catch(e){store=old;cached=null;throw e}
  UI.detail=null;UI.pendingLink=null;UI.rvTopId=null;
  globalThis.rv234Profile?.clear();setPage('inicio');schedule();cachePhotos();
  if(store.archive.draft)globalThis.rvVitrine?.recover();
  toast('Biblioteca y archivo restaurados.');
 }
 importData=function(){
  const input=$('#file-input');input.value='';input.accept='.json,application/json';
  input.onchange=async()=>{try{const f=input.files[0];if(f)await restore(JSON.parse(await f.text()))}catch(e){toast('No se pudo importar. '+e.message)}};
  input.click();
 };
 return {visual:true,found,boot,ready,live,values,effective,characters,works,countsRow,actorCompare,owner,modePicker,setMode,compact,rating,bestSeason,snapshot,editing,persist,clock,schedule,
   update,info,download,restore,verify,validate,commit,token,event,signature,isBlocked:()=>blocked,cachePhotos,tick};
})();
globalThis.rv3=rv3;
globalThis.rv32Backup=true;

globalThis.rv34Backup=true;
