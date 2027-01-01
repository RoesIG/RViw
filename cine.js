'use strict';
// RViw 3.1 · La composición visual se deriva de la ficha. Nunca modifica su puntuación.
globalThis.rvCinema=(()=>{
 const version='3.3.2';
 const prefs=(lib=store)=>lib.archive?.prefs?.cine||{};
 const on=()=>prefs().mode!=='classic';
 const intensity=()=>prefs().intensity??70;
 const active=()=>on()&&(intensity()>0||Object.values(prefs().levels||{}).some(n=>n>0));
 const key=(kind,id)=>(kind==='collection'?'c:':kind==='actor'?'a:':kind==='character'?'p:':'w:')+id;
 const item=(kind,id)=>prefs().items?.[key(kind,id)]||{};
 function fallback(kind,id){
  if(id==null)return '';
  const k=key(kind,id);
  return prefs().items?.[k]?.original?.url?' data-cv-original="'+esc(k)+'"':'';
 }
 if(typeof document!=='undefined')document.addEventListener('error',event=>{
  const im=event.target,k=im?.dataset?.cvOriginal;
  if(!k||im.tagName!=='IMG')return;
  const old=prefs().items?.[k]?.original;
  if(old&&image(old.url)&&old.url!==im.getAttribute('src')){
   im.style.cssText=posterStyle({posterView:old.view});im.src=old.url;
  }else{
   im.removeAttribute('data-cv-original');im.style.visibility='hidden';
  }
 },true);
 function forget(kind,ids){
  const p=prefs();if(!p.items)return;
  const items={...p.items};
  for(const id of ids)delete items[key(kind,id)];
  store.archive.prefs={...store.archive.prefs,cine:{...p,items}};
 }
 const connected=()=>!!store.settings.tmdbToken?.trim();
 const validId=n=>Number.isSafeInteger(+n)&&+n>0;
 const file=p=>typeof p==='string'&&/^\/[\w.-]+\.(?:jpe?g|webp|png)$/i.test(p);
 const image=url=>typeof url==='string'&&(/^(?:https:\/\/image\.tmdb\.org\/t\/p\/(?:original|[wh]\d+)\/[\w.-]+\.(?:jpe?g|png|webp)|assets\/demo-[\w-]+\.\w+)$/i.test(url)||/^data:image\/(?:png|webp|jpeg);base64,[a-zA-Z0-9+/=]+$/.test(url));
 const url=(path,size='w1280')=>file(path)?imgPath(path,size):'';
 const view=(field,v)=>posterView({posterView:v||{mode:field==='back'||field==='profile'||field==='cover'?'cover':'contain',x:50,y:50,zoom:100}});
 const isObject=x=>x&&typeof x==='object'&&!Array.isArray(x);
 function validate(p){
  if(p===undefined)return;
  const check=b=>{if(!b)throw Error('Los ajustes de apariencia de la copia están incompletos. Se mantiene la biblioteca actual.')};
  check(isObject(p)&&['classic','cinema'].includes(p.mode)&&Number.isInteger(p.intensity)&&p.intensity>=0&&p.intensity<=100&&isObject(p.items));
  if(p.levels!=null)check(isObject(p.levels)&&Object.entries(p.levels).every(([k,v])=>['home','read','top','album','inside'].includes(k)&&Number.isInteger(v)&&v>=0&&v<=100));
  for(const [k,x] of Object.entries(p.items)){
   if(x?.cuts!=null)check(isObject(x.cuts)&&Object.entries(x.cuts).every(([role,r])=>['home','read','top','album','inside','quick'].includes(role)&&isObject(r)&&['x','y','w','h'].every(k=>Number.isFinite(r[k])&&r[k]>=0&&r[k]<=1)&&r.w>0&&r.h>0&&r.x+r.w<=1.0001&&r.y+r.h<=1.0001
    &&(r.flip===undefined||typeof r.flip==='boolean')
    &&(r.zoom===undefined||Number.isFinite(r.zoom)&&r.zoom>=50&&r.zoom<=300)
    &&(r.area===undefined||Number.isFinite(r.area)&&r.area>=20&&r.area<=100)
    &&[r.spanX,r.spanY].every(n=>n===undefined||Number.isFinite(n)&&n>=1&&n<=2)
    &&['X','Y'].every(axis=>r['offset'+axis]===undefined||Number.isFinite(r['offset'+axis])&&Math.abs(r['offset'+axis])<=((r['span'+axis]||1)-1)/2+.00001)));
   if(x?.source!=null)check(['auto','character','work','manual','none'].includes(x.source));
   for(const a of ['roleId','workId'])if(x?.[a]!=null)check(typeof x[a]==='string'&&x[a].length<450);
   if(x?.topHidden!=null)check(typeof x.topHidden==='boolean');
   check(/^[cwap]:./.test(k)&&isObject(x));
   if(x.tint!=null)check(/^#[0-9a-f]{6}$/i.test(x.tint));
   if(x.finish!=null)check(['classic','matte','metal','auto'].includes(x.finish));
   if(x.ambience!=null)check(typeof x.ambience==='boolean');
   for(const f of ['back','logo','original'])if(x[f])check((image(x[f].url)||f==='original'&&x[f].url==='')&&(!x[f].view||(isObject(x[f].view)&&(x[f].view.flip===undefined||typeof x[f].view.flip==='boolean'))));
   if(x.links)check(Array.isArray(x.links)&&x.links.every(l=>l&&validId(l.id)&&typeof l.name==='string'&&(!l.back||image(l.back))&&(!l.cover||image(l.cover))));
  }
 }
 // El escritor de 3.0 serializa estas transacciones con el resto de cambios de la biblioteca.
 function write(build,metadata=false){
  const lib=store;
  return rvCards.persist(null,{metadata,visual:s=>{
   if(s!==lib)throw Error('La biblioteca ha cambiado. Vuelve a abrir el panel.');
   const {settings,rows={},extra={}}=build(s);
   const patch={...extra},changes=[];
   if(settings){
    const p={mode:'cinema',intensity:70,items:{},...prefs(s),...settings};
    patch.archive={...s.archive,prefs:{...s.archive.prefs,cine:p}};
   }
   for(const [table,map] of Object.entries(rows)){
    patch[table]=(s[table]||[]).map(r=>{
     const fields=map.get(r.id);
     if(!fields)return r;
     changes.push([r,fields]);
     return {...r,...fields};
    });
   }
   return {patch,apply(){
    for(const [obj,fields] of changes)Object.assign(obj,fields);
    Object.assign(s,extra);
   }};
  }});
 }
 function vis(c,w,n){
  // Las temporadas guardan sus notas independientes. La ficha resume una sola aparición.
  let season=null;
  if(w.type==='tv'&&globalThis.rv3?.live()){
   const rows=rvCleanInterpretations(c.interpretations).filter(r=>r.entryId===w.id&&rv3.countsRow(c,w,r.season));
   const best=rows.sort((a,b)=>b.vis-a.vis||a.season-b.season)[0];
   n=best?.vis||0;season=best?.season;
  }
  if(!n)return '<span class="small-text">Sin valorar</span>';
  const {classic,sublime}=rvCounts(n);
  const label=(season!=null?'Mejor aparición · T'+season+' · ':'')+classic+' Vis'+(sublime?', '+sublime+' de ellos Sublimes':'');
  return `<span class="rv215-score cv-vis" role="img" title="${esc(label)}" aria-label="${esc(label)}"><span class="rv215-classic">${rv214VisIcon('interpretation')}<b>${classic}</b></span>${sublime?`<span class="rv215-sublime">${rvEvolvingIcon}<b>${sublime}</b></span>`:''}</span>`;
 }
 const landscape='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="4" width="19" height="16" rx="3"/><circle cx="8" cy="9.2" r="1.65"/><path d="m3 17 4-3 3.5 2.5 5.5-6 5.5 6"/></svg>';
 function button(kind,id,mini=false){
  const label=kind==='character'?'Fondo del Top':kind==='actor'?'Retrato y fondo':kind==='collection'?'Imágenes y sagas':'Imágenes';
  return `<button type="button" class="btn small outline cv-open ${mini?'cv-mini':''}" data-cv-open="${kind}" data-cv-id="${esc(id)}" title="${label}" aria-label="${label}">${landscape}${mini?'':label}</button>`;
 }
 // Caché corta, acotada y volátil. Nunca se exportan resultados de búsquedas ni credenciales.
 const cache=new Map(),waiting=[];
 let busy=0,epoch=0;
 function run(){
  while(busy<3&&waiting.length){
   const job=waiting.shift();
   if(job.epoch!==epoch||job.signal?.aborted){job.reject(new DOMException('Cancelado','AbortError'));continue}
   const ctl=new AbortController(),stop=()=>ctl.abort();
   const timeout=setTimeout(stop,10000);
   job.signal?.addEventListener('abort',stop,{once:true});
   busy++;
   tmdb(job.path,job.query,ctl.signal).then(job.resolve,job.reject).finally(()=>{
    job.signal?.removeEventListener('abort',stop);busy--;clearTimeout(timeout);run();
   });
  }
 }
 function request(path,query={},signal){
  if(globalThis.rvVault&&/^(?:movie|tv|person)\/\d+\/(?:season\/\d+\/episode\/\d+\/)?images$/.test(path))
   return rvVault.catalogue(path,query,()=>remoteRequest(path,query,signal),signal);
  return remoteRequest(path,query,signal);
 }
 function remoteRequest(path,query={},signal){
  if(!connected())return Promise.reject(Error('Configura TMDB en Ajustes para consultar imágenes en línea.'));
  const k=path+'?'+JSON.stringify(query);
  const prev=cache.get(k);
  if(!signal&&prev&&prev.until>Date.now()){cache.delete(k);cache.set(k,prev);return prev.value}
  const value=new Promise((resolve,reject)=>{waiting.push({path,query,resolve,reject,signal,epoch});run()});
  if(!signal){
   const rec={value,until:Date.now()+900000};cache.set(k,rec);
   value.catch(()=>{rec.until=Date.now()+20000});
   while(cache.size>36)cache.delete(cache.keys().next().value);
  }
  return value;
 }
 function reset(){epoch++;cache.clear()}
 const groups={back:'backdrops',logo:'logos',poster:'posters',cover:'posters',profile:'profiles',still:'stills'};
 const sizes={back:'w1280',logo:'w500',poster:'w500',cover:'w500',profile:'h632',still:'original'};
 function ranked(data,field,auto=false){
  const wide=field==='still'||field==='back',logo=field==='logo';
  const score=i=>{
   const lang=i.iso_639_1||'',w=Number(i.width)||0,r=Number(i.aspect_ratio)||w/Number(i.height)||0;
   if(auto&&((wide&&(r&&r<1.28||w&&w<580))||(logo&&(r<1.35||r>6.8||w<240))))return -Infinity;
   const locale=wide?(!lang?15:lang==='es'?3:0):lang==='es'?14:!lang?9:lang==='en'?5:0;
   return locale+Math.min(4,w/(wide?540:260))+Math.min(3,Math.log1p(i.vote_count||0))+(+i.vote_average||0)*.42-(wide?Math.min(4,Math.abs(r-1.88)*3):0);
  };
  return (data?.[groups[field]]||[]).filter(i=>file(i?.file_path)).map(i=>({...i,score:score(i),url:url(i.file_path,sizes[field])}))
    .filter(i=>Number.isFinite(i.score)).sort((a,b)=>b.score-a.score);
 }
 const images=(e,signal)=>request(e.type+'/'+Number(e.tmdbId)+'/images',{include_image_language:'es,en,null'},signal);
 function members(c){
  const index=new Map(store.entries.map(e=>[e.id,e]));
  return rv21QuickSlots(c,true).map(s=>index.get(s.entryId)).filter(Boolean);
 }
 function collectionSource(c,v=item('collection',c.id)){
  const link=v.links?.find(l=>l.back);
  if(link)return link.back;
  for(const e of members(c)){
   const bg=item('work',e.id).back?.url||e.backdrop;
   if(image(bg))return bg;
  }
  return '';
 }
 function context(el){
  const {cvLayer:role,cvKey:id}=el.dataset;
  const quick=role==='quick',c=quick?collectionById(id):el.dataset.cvBook?collectionById(el.dataset.cvBook):null;
  const a=c?item('collection',c.id):{};
  const e=quick||c&&a.fixed?null:byId(id);
  const v=e?item('work',e.id):{};
  const ep=role==='home'&&e?.type==='tv'?rv233Activity(e):null;
  return {e,c,a,v,role,ep,stamp:[role,id,e?.id,ep?.season,ep?.episode,epoch].join('|')};
 }
 function layer(role,id,bookId){
  if(role==='album')return '';
  const book=bookId?' data-cv-book="'+esc(bookId)+'"':'';
  if(role==='quick'&&item('collection',id).ambience===false)return '';
  return active()&&(globalThis.rvFocus?.level(role)??1)>0?`<span aria-hidden="true" class="cv-layer cv-${role}" data-cv-layer="${role}" data-cv-key="${esc(id)}"${book}></span>`:'';
 }
 function sample(im){
  try{
   const can=document.createElement('canvas');can.width=32;can.height=16;
   const g=can.getContext('2d');g.drawImage(im,0,0,32,16);
   const a=g.getImageData(0,0,32,16).data;
   let R=0,G=0,B=0,W=0,lit=0,total=0;
   for(let p=0;p<a.length;p+=4){
    if(a[p+3]<55)continue;
    const r=a[p],g=a[p+1],b=a[p+2],hi=Math.max(r,g,b),lo=Math.min(r,g,b);
    total++;if(.27*r+.6*g+.13*b>91)lit++;
    const weight=(hi-lo+6)**2*(hi>40&&hi<249?1:.08);
    R+=r*weight;G+=g*weight;B+=b*weight;W+=weight;
   }
   const norm=Math.max(R,G,B,1);
   return {color:W?[R,G,B].map(x=>Math.round(35+200*x/norm)).join(' '):'',legible:total>11&&lit/total>.26};
  }catch{return {color:'',legible:false}}
 }
 function load(src,anonymous=true){return globalThis.rvVault?rvVault.load(src,plain):plain(src,anonymous)}
 function plain(src,anonymous=true){
  return new Promise((resolve,reject)=>{
   const im=new Image();
   const cors=anonymous&&src.startsWith('https:');
   if(cors)im.crossOrigin='anonymous';
   im.decoding='async';im.alt='';im.draggable=false;
   const done=()=>{im.onload=im.onerror=null;clearTimeout(timer)};
   const timer=setTimeout(()=>{done();im.removeAttribute('src');reject(Error('Tiempo de espera agotado.'))},9000);
   im.onload=()=>{done();resolve(im)};
   im.onerror=()=>{done();if(cors)plain(src,false).then(resolve,reject);else reject(Error('No se pudo abrir la imagen.'))};
   im.src=src;
  });
 }
 function frame(im,f,v){
  const a=view(f,v);
  im.style.objectFit=a.mode;im.style.objectPosition=a.x+'% '+a.y+'%';
  im.style.scale=a.flip?'-1 1':'none';
  im.style.transformOrigin=a.flip?'50% 50%':a.x+'% '+a.y+'%';im.style.transform='scale('+a.zoom/100+')';
 }
 function fade(el,im){
  const old=Array.from(el.children);
  el.append(im);
  if(im.rvWarm||matchMedia('(prefers-reduced-motion: reduce)').matches){old.forEach(o=>o.remove());return}
  const an=im.animate([{opacity:0},{opacity:1}],{duration:440,easing:'ease-out'});
  an.finished.catch(()=>{}).finally(()=>old.forEach(o=>o.remove()));
 }
 const state=new WeakMap();
 async function paint(el,ctx){
  const {role,e,c,a,v,ep,stamp}=ctx;
  if(state.get(el)?.stamp===stamp)return;
  const record={stamp};state.set(el,record);
  const onlyLogo=role==='bookLogo',paper=role==='inside'||onlyLogo;
  const parent=el.parentElement,alive=()=>(ctx.available?ctx.available():el.isConnected)&&state.get(el)===record&&active();
  // En una hoja preparamos la imagen antes de incorporarla. El resto de las vistas conserva su transición.
  const ready=async im=>{if(paper&&im.decode)await im.decode().catch(()=>{});return alive()};
  const remote=!!(e&&validId(e.tmdbId)&&(connected()||globalThis.rvVault));
  const needLogo=prefs().logos!==false&&(role==='read'||role==='home'||onlyLogo)&&!v.text;
  const data=remote&&(!onlyLogo&&!v.back||needLogo&&!v.logo)?images(e).catch(()=>null):Promise.resolve(null);
  async function display(options){
   for(const opt of options){
    if(!alive())return false;
    if(!opt||!image(opt.url)||opt.url===e?.poster)continue;
    const cuts=c&&(!e||a.fixed||opt===a.back)?a.cuts:v.cuts;
    const cut=role==='inside'?(cuts===a.cuts&&c?cuts?.album:cuts?.inside||cuts?.album):cuts?.[role];
    const layout=JSON.stringify([opt.view||{},cut]);
    if(el.lastElementChild?.rvOriginal===opt.url&&el.dataset.saved===layout)return true;
    try{
     const src=globalThis.rvVault&&!cut?rvVault.displayURL(opt.url):opt.url;
     const im=await load(src);im.rvOriginal=opt.url;
     if(!await ready(im))return false;
     if(!opt.view&&im.naturalWidth/im.naturalHeight<1.18)continue;
     if(cut&&globalThis.rvFocus)rvFocus.apply(im,cut);else frame(im,'back',opt.view);
     const {color}=sample(im);
     parent.style.setProperty('--cv-rgb',color||'145 97 202');
     el.dataset.saved=layout;
     if(paper)el.replaceChildren(im);else fade(el,im);parent.classList.add('cv-lit');return true;
    }catch{}
   }
   return false;
  }
  async function backdrop(){
   if(v.back&&await display([v.back]))return;
   if(!alive())return;
   if(remote&&ep?.episode){
    try{
     const info=await request('tv/'+e.tmdbId+'/season/'+ep.season+'/episode/'+ep.episode+'/images',{include_image_language:'null,es,en'});
     if(await display(ranked(info,'still',true).slice(0,2)))return;
    }catch{}
   }
   if(e){
    const auto=ranked(await data,'back',true).slice(0,2);
    if(await display([...auto,{url:e.backdrop}]))return;
   }
   if(c&&a.back&&await display([a.back]))return;
   if(c&&await display([{url:collectionSource(c,a)}]))return;
   if(c&&connected()&&alive()){
    const first=members(c).find(x=>validId(x.tmdbId)&&x!==e);
    if(first&&await display(ranked(await images(first).catch(()=>null),'back',true).slice(0,1)))return;
   }
   if(alive()){
    el.replaceChildren();parent.classList.remove('cv-lit');parent.style.removeProperty('--cv-rgb');
   }
  }
  async function logo(){
   const title=$(role==='home'?'.rv210-featured-info>strong':onlyLogo?'h2.title':'.rv1-info>h2',parent);
   if(!title||!e)return;
   const auto=v.logo?[]:ranked(await data,'logo',true).filter(i=>!i.iso_639_1||i.iso_639_1==='es'||i.iso_639_1==='en'&&e.title.trim().toLowerCase()===e.originalTitle?.trim().toLowerCase());
   for(const opt of v.logo?[v.logo]:auto.slice(0,2)){
    if(!alive())return;
    try{
     const im=await load(opt.url);
     if(!await ready(im))return;
     const r=im.naturalWidth/im.naturalHeight;
     if(!v.logo&&(!sample(im).legible||r<1.25||Math.min(title.clientWidth||ctx.titleWidth||0,r*(role==='read'?76:59))<Math.min(118,Math.max(67,e.title.length*4))))continue;
     frame(im,'logo',opt.view);im.className='cv-logo';if(v.logo)im.dataset.custom='yes';
     title.querySelectorAll(".cv-logo").forEach(x=>x.remove());title.title=e.title;title.classList.add('cv-titled');title.append(im);return;
    }catch{}
   }
  }
  await Promise.allSettled([onlyLogo?null:backdrop(),needLogo?logo():null]);
 }
 const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(list=>{
  for(const {target,isIntersecting} of list)if(isIntersecting&&target.isConnected){observer.unobserve(target);paint(target,context(target))}
 },{rootMargin:'150px'}):null;
 let tracked=new Set();
 function sync(){
  document.documentElement.classList.toggle('cv-mode',active());
  document.documentElement.style.setProperty('--cv-intensity',intensity()/100);
  const next=new Set($$('[data-cv-layer]'));
  for(const el of tracked)if(!next.has(el))observer?.unobserve(el);
  for(const el of next)if(!tracked.has(el)){
   if(observer&&el.dataset.cvLayer==='read')observer.observe(el);else paint(el,context(el));
  }
  tracked=next;
  globalThis.rvFocus?.sync();globalThis.rvIdentity?.sync();
  if(typeof rv331Ahead==='function')rv331Ahead();
 }
 // Las hojas separadas del DOM ya llevan el fondo y el título definitivos al empezar el giro.
 async function prepareSheets(pages,available,titleWidth){
  const jobs=[];
  for(const page of pages){
   for(const el of page.querySelectorAll('[data-cv-layer]')){
    jobs.push(paint(el,{...context(el),available,titleWidth}));
   }
   for(const img of page.querySelectorAll('.album-cover-static img')){
    const src=img.dataset.rv33Src||img.getAttribute('src');
    if(!src)continue;
    jobs.push((async()=>{
     img.loading='eager';
     if(img.dataset.rv33Src){
      const file=await load(src);
      if(!available())return;
      img.src=file.src;
     }
     if(img.decode)await img.decode();
    })());
   }
  }
  await Promise.allSettled(jobs);
 }
 function clearQuick(q){
  $('.cv-quick',q)?.remove();q.classList.remove('cv-lit');q.style.removeProperty('--cv-rgb');sync();
 }
 function quick(c,q){
  clearQuick(q);
  if(active()){q.style.removeProperty('--binding');globalThis.rvFocus?.binding(q,c);q.insertAdjacentHTML('afterbegin',layer('quick',c.id));sync()}
 }
 return {version,sample,fallback,forget,prefs,on,active,intensity,key,item,validId,connected,image,url,view,validate,write,vis,button,landscape,request,images,reset,ranked,members,collectionSource,load,frame,layer,sync,prepareSheets,quick,clearQuick};
})();
