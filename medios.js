'use strict';
// RViw 3.3. Solo recursos públicos de imagen. El almacén de la biblioteca no se abre desde aquí.
globalThis.rvVault=(()=>{
 const C=rvCinema, MB=1048576, limits=[32,64,128,256,512], scope=location.pathname.replace(/index\.html$/,'');
 const dbName='RViw-Medios-33:'+scope;
 let cap=readLimit(),opening,broken=false,generation=0,active=0,queue=[],writes=Promise.resolve(),job=null,notice='';
 const mem=new Map(),pending=new Map(),keys=new Map(),recent=new Map(),seen=new Set(),waiting=new WeakMap();
 const failures=new Map(),tiles=new Map(),tileJobs=new Map(),decoded=new Map();
 const compact=()=>innerWidth<=740||navigator.connection?.saveData===true;
 const displayURL=u=>compact()?u.replace('/t/p/w1280/','/t/p/w780/'):u;
 const counter='@rv332.bytes';
 // Solo la galería usa este búfer temporal. No desplaza fondos ni portadas guardadas.
 const capacity=()=>compact()?2:4;

 window.addEventListener('online',()=>failures.clear());
 const metrics={web:0,meta:0,hits:0,disk:0,joined:0,errors:0,thumbs:0,reused:0,skipped:0,slow:0};
 const network=/^https:\/\/image\.tmdb\.org\/t\/p\/(original|[wh]\d+)\/([a-zA-Z0-9_.-]+\.(?:webp|png|jpe?g|avif))$/i;
 const key=u=>network.exec(u)?.[2];
 const codec=u=>{const s=network.exec(u)?.[1];return s==='original'?9999:+s?.slice(1)||0};
 function readLimit(){try{let n=+localStorage.getItem(dbName);if(limits.includes(n))return n}catch{}return 128}
 function db(){
  if(!opening)opening=new Promise((resolve,reject)=>{
   const req=indexedDB.open(dbName,1);
   req.onupgradeneeded=()=>{for(const n of ['archivos','indice','listas'])req.result.createObjectStore(n)};
   req.onsuccess=()=>{const x=req.result;x.onversionchange=()=>{x.close();opening=null};resolve(x)};
   req.onerror=req.onblocked=()=>reject(Error('No se pudo abrir la caché local.'));
  }).catch(()=>{broken=true;return null});
  return opening;
 }
 async function tx(names,mode,action){
  const d=await db();if(!d)return;
  return new Promise((yes,no)=>{
   const t=d.transaction(names,mode);let r;
   t.oncomplete=()=>yes(r?.result);t.onabort=()=>no(t.error||Error('Almacenamiento no disponible'));
   r=action(...names.map(n=>t.objectStore(n)));
  });
 }
 const get=(n,k)=>tx([n],'readonly',s=>s.get(k)).catch(()=>undefined);
 function serial(f){writes=writes.then(f,f).catch(()=>{notice='Espacio local insuficiente o no disponible. Puedes reducir el límite o limpiar la caché.'});return writes}
 function storeData(id,data,meta,gen){
  return serial(async()=>{
   if(gen!==generation)return;
   await tx(['indice','archivos','listas'],'readwrite',(idx,files,lists)=>{
    // El total y los archivos se modifican en la misma transacción entre pestañas.
    // Las instalaciones previas inicializan el total una sola vez, sin migrar la biblioteca.
    const count=lists.get(counter),old=id?idx.get(id):null;
    const start=()=>{
     if(gen!==generation)return;
     const existing=old?.result,bytes=count.result;
     if(meta&&existing?.width>meta.width)return;
     const projected=bytes-(existing?.size||0)+(meta?.size||0);
     const limit=cap*MB,now=Date.now();
     const commit=total=>{
      if(gen!==generation)return;
      if(meta){idx.put({id,at:now,...meta},id);(meta.list?lists:files).put(data,id)}
      lists.put(total,counter);
     };
     if(Number.isFinite(bytes)&&projected>=0&&projected<=limit&&id){
      commit(projected);
      // Actualiza usos en lotes pequeños. El índice completo solo se consulta al recortar.
      if(keys.size>=32){
       for(const [other,at] of keys){
        if(other===id)continue;
        const q=idx.get(other);q.onsuccess=()=>{if(q.result&&q.result.at<at)idx.put({...q.result,at},other)};
       }
       keys.clear();
      }
      return;
     }
     const all=idx.getAll();
     all.onsuccess=()=>{
      if(gen!==generation)return;
      const rows=all.result.filter(i=>i.id!==id);let total=meta?.size||0;
      for(const row of rows){
       total+=row.size;
       if(keys.get(row.id)>row.at){row.at=keys.get(row.id);idx.put(row,row.id)}
      }
      keys.clear();
      if(total>limit){
       rows.sort((a,b)=>a.at-b.at);
       // Se reserva un margen para evitar un barrido por cada descarga al llegar al límite.
       for(const row of rows){
        if(total<=limit*.96)break;
        total-=row.size;idx.delete(row.id);(row.list?lists:files).delete(row.id);
       }
      }
      commit(total);
     };
    };
    (old||count).onsuccess=start;
   })
  })
 }
 function touch(id){keys.set(id,Date.now());if(keys.size>1100)keys.delete(keys.keys().next().value)}
 function keep(map,k,v,max){map.delete(k);map.set(k,v);while(map.size>max)map.delete(map.keys().next().value)}
 function release(rec){
  if(!rec)return;
  const url=rec.url;decoded.delete(url);setTimeout(()=>URL.revokeObjectURL(url),1500);
 }
 function retain(id,blob,width){
  if(tiles.has(id)){release(tiles.get(id));tiles.delete(id)}
  const old=mem.get(id);
  if(old&&old.width>=width)return old;
  release(old);
  const rec={url:URL.createObjectURL(blob),width,size:blob.size};mem.delete(id);mem.set(id,rec);
  let total=0;for(const it of mem.values())total+=it.size;
  while(mem.size>(compact()?25:48)||total>(compact()?8:18)*MB&&mem.size>1){const [k,x]=mem.entries().next().value;mem.delete(k);release(x);total-=x.size}
  return rec;
 }
 function pump(){
  while(active<capacity()&&queue.length){
   const task=queue.shift();
   if(task.signal?.aborted||task.gen!==generation||task.needed&&!task.needed()){metrics.skipped++;task.fail(new DOMException('Cancelado','AbortError'));continue}
   active++;task.start().then(task.ok,task.fail).finally(()=>{active--;pump()})
  }
 }
 function limited(start,signal,gen,priority=signal?2:0,needed=null){
  return new Promise((ok,fail)=>{
   const task={start,signal,gen,priority,needed,ok,fail};
   const i=queue.findIndex(x=>x.priority>priority);
   if(i<0)queue.push(task);else queue.splice(i,0,task);
   pump();
  })
 }
 async function download(u,signal,gen,priority,needed){
  return limited(async()=>{
   const ctrl=new AbortController(),stop=()=>ctrl.abort(),tid=setTimeout(stop,11000);
   signal?.addEventListener('abort',stop,{once:true});
   const start=performance.now();
   try{
    metrics.web++;if(needed)metrics.thumbs++;
    const response=await fetch(u,{credentials:'omit',referrerPolicy:'no-referrer',signal:ctrl.signal});
    if(!response.ok)throw Error('Imagen no disponible');
    const b=await response.blob();
    if(!/^image\/(jpeg|jpg|png|webp|avif)/.test(b.type)||!b.size||b.size>18*MB)throw Error('Formato no disponible');
    return b;
   }finally{
    clearTimeout(tid);signal?.removeEventListener('abort',stop);
    if(performance.now()-start>=1200)metrics.slow++;
   }
  },signal,gen,priority,needed)
 }
 // Una miniatura sin elegir permanece un rato en memoria. Si ya hay una copia local
 // se lee esa misma imagen. Al cerrar la galería se omiten las peticiones en espera.
 async function thumbnail(u,im,gen){
  const id=key(u),width=codec(u);
  const live=()=>im.isConnected&&im.dataset.rv33Src===u&&gen===generation;
  const ready=mem.get(id)||tiles.get(id);
  if(ready&&ready.width>=width){metrics.hits++;return ready}
  if(pending.has(id)){
   try{const full=await pending.get(id);if(full.width>=width)return full}catch{}
  }
  if(tileJobs.has(id)){
   const other=tileJobs.get(id);other.requests.add(live);metrics.joined++;
   try{return await other.task}catch(e){if(e.name==='AbortError'&&live())return thumbnail(u,im,gen);throw e}
  }
  const requests=new Set([live]),needed=()=>Array.from(requests).some(check=>check());
  const task=(async()=>{
   const prior=await get('archivos',id);
   if(!needed())throw new DOMException('Cancelado','AbortError');
   if(mem.has(id))return mem.get(id);
   let blob;
   if(prior){metrics.disk++;blob=prior.blob}
   else{
    if(navigator.onLine===false||failures.get('thumb:'+id)>Date.now())throw Error('Miniatura no disponible');
    try{blob=await download(u,null,gen,1,needed)}
    catch(e){if(e.name!=='AbortError'&&gen===generation){metrics.errors++;keep(failures,'thumb:'+id,Date.now()+20000,250)}throw e}
   }
   if(!needed())throw new DOMException('Cancelado','AbortError');
   if(mem.has(id))return mem.get(id);
   const rec={url:URL.createObjectURL(blob),blob,width:prior?.width||width,size:blob.size};
   release(tiles.get(id));tiles.delete(id);tiles.set(id,rec);
   let total=0;for(const it of tiles.values())total+=it.size;
   while(tiles.size>(compact()?15:32)||total>(compact()?2:5)*MB&&tiles.size>1){
    const [k,r]=tiles.entries().next().value;tiles.delete(k);total-=r.size;release(r)
   }
   return rec;
  })();
  tileJobs.set(id,{task,requests});
  try{return await task}finally{if(tileJobs.get(id)?.task===task)tileJobs.delete(id)}
 }
 async function fetchPhoto(u,id,width,signal,gen){
  const prior=await get('archivos',id);
  if(gen!==generation||signal?.aborted)throw new DOMException('Cancelado','AbortError');
  if(prior&&prior.width>=width){
   metrics.disk++;touch(id);return {...retain(id,prior.blob,prior.width),warm:true}
  }
  // Evita insistir al cambiar de vista si el servidor acaba de rechazar la misma imagen.
  const tile=tiles.get(id);
  if((!tile||tile.width<width)&&(navigator.onLine===false||failures.get(id)>Date.now())){
   if(prior)return {...retain(id,prior.blob,prior.width),warm:true};
   throw Error('Imagen temporalmente no disponible');
  }
  try{
   const blob=tile?.width>=width?tile.blob:await download(u,signal,gen);
   if(gen!==generation||signal?.aborted)throw new DOMException('Cancelado','AbortError');
   const storedWidth=tile?.blob===blob?tile.width:width;
   const rec=retain(id,blob,storedWidth);
   storeData(id,{blob,width:storedWidth},{size:blob.size,width:storedWidth},gen);
   return rec;
  }catch(e){
   if(e.name==='AbortError'&&(gen!==generation||signal?.aborted))throw e;
   if(gen===generation)keep(failures,id,Date.now()+20000,250);
   if(prior)return {...retain(id,prior.blob,prior.width),warm:true};
   metrics.errors++;throw e;
  }
 }
 async function obtain(u,signal){
  const id=key(u);if(!id)return {url:u,warm:seen.has(u)};
  // Miniaturas de la galería y originales comparten clave. Una versión mejor sustituye a la anterior.
  const width=codec(u),prev=mem.get(id);
  if(prev&&prev.width>=width){metrics.hits++;touch(id);mem.delete(id);mem.set(id,prev);return {...prev,warm:true}}
  if(pending.has(id)){
   metrics.joined++;
   let r;try{r=await pending.get(id)}catch(e){if(e.name==='AbortError'&&!signal?.aborted)return obtain(u,signal);throw e}
   if(r.width>=width)return {...r,warm:true};
   return obtain(u,signal);
  }
  const task=fetchPhoto(u,id,width,signal,generation);pending.set(id,task);
  try{return await task}finally{if(pending.get(id)===task)pending.delete(id)}
 }
 function stamp(u){return key(u)|| (u.startsWith('data:')?'local'+u.length+u.slice(-70):u)}
 function marked(u){const k=stamp(u);const yes=seen.has(k);seen.add(k);if(seen.size>580)seen.delete(seen.values().next().value);return yes}
 function warm(u){return !!u&&(mem.has(key(u))||seen.has(stamp(u)))}
 async function load(u,plain){
  const id=key(u),cached=warm(u);
  let item,im;
  try{
   item=await obtain(u);
   const rec=decoded.get(item.url);
   if(rec&&rec.image.complete&&rec.image.naturalWidth>0){
    im=rec.image.cloneNode(false);
    // Algunos motores cargan la referencia del clon de forma asíncrona.
    if(!im.complete||!im.naturalWidth)await im.decode();
    decoded.delete(item.url);decoded.set(item.url,rec);metrics.reused++;
   }else{
    im=await plain(item.url,false);
    const budget=(compact()?7:22)*MB,bytes=4*im.naturalWidth*im.naturalHeight;
    if(id&&bytes>0&&bytes<=budget&&mem.get(id)?.url===item.url){
     const image=im.cloneNode(false);
     decoded.set(item.url,{image,bytes});
     let total=0;for(const it of decoded.values())total+=it.bytes;
     while(total>budget||decoded.size>(compact()?4:10)){
      const [k,r]=decoded.entries().next().value;decoded.delete(k);total-=r.bytes;
     }
    }
   }
  }
  catch(e){
   if(!id||e.name!=='TypeError'||navigator.onLine===false)throw e;
   im=await plain(u,false);
  }
  im.rvWarm=!!(cached||item?.warm);im.rvOriginal=u;marked(u);
  return im;
 }
 // Solo se escriben las rutas, tamaños, idiomas y votos del endpoint de imágenes.
 function pack(data){
  const compact={};
  for(const type of ['posters','profiles','backdrops','logos','stills']){
   if(!Array.isArray(data?.[type]))continue;
   compact[type]=data[type].slice(0,480).map(({file_path,width,height,aspect_ratio,iso_639_1,vote_count,vote_average})=>({file_path,width,height,aspect_ratio,iso_639_1,vote_count,vote_average}));
  }
  return compact;
 }
 const inflight=new Map();
 async function catalogue(path,query,request,signal){
  const id='@'+path+'?'+(query.include_image_language||''),gen=generation;
  const memory=recent.get(id);
  if(memory&&memory.until>Date.now()){metrics.hits++;return memory.data}
  if(inflight.has(id)){metrics.joined++;return inflight.get(id)}
  const task=(async()=>{
   const local=await get('listas',id);
   if(local&&(local.until>Date.now()||!C.connected()||navigator.onLine===false)){
    touch(id);metrics.disk++;keep(recent,id,local,30);return local.data;
   }
   if(signal?.aborted)throw new DOMException('Cancelado','AbortError');
   if(!C.connected())return null;
   try{
    metrics.meta++;
    const data=pack(await request());
    if(gen===generation&&!signal?.aborted){
     const record={data,until:Date.now()+7*86400000};
     keep(recent,id,record,30);
     storeData(id,record,{size:new Blob([JSON.stringify(data)]).size,list:true},gen);
    }
    return data;
   }catch(e){if(local)return local.data;throw e}
  })();
  inflight.set(id,task);
  try{return await task}finally{if(inflight.get(id)===task)inflight.delete(id)}
 }
 function attr(u){return key(u)?'data-rv33-src="'+esc(u)+'"':'src="'+esc(u)+'"'}
 async function attach(im){
  const u=im.dataset.rv33Src,gen=generation;
  if(!im.isConnected||!key(u)||waiting.get(im)===u)return;
  waiting.set(im,u);
  try{
   const gallery=!!im.closest('.cv-tiles,.cv-result,.cv-sagapic');
   const small=compact()&&!im.closest('.cv-stage')&&im.clientWidth>0&&im.clientWidth<=160;
   const target=small?displayURL(u).replace('/t/p/w500/','/t/p/w342/'):u;
   const file=gallery?await thumbnail(u,im,gen):await obtain(target);
   if(im.isConnected&&im.dataset.rv33Src===u){im.loading='eager';im.src=file.url}
  }catch(e){
   if(im.isConnected&&im.dataset.rv33Src===u&&gen===generation){
    if(e.name==='TypeError'&&navigator.onLine!==false)im.src=u;
    else im.dispatchEvent(new Event('error'));
   }
  }
  finally{if(!im.isConnected)waiting.delete(im)}
 }
 const lazy=new IntersectionObserver(rows=>{for(const r of rows)if(r.isIntersecting){lazy.unobserve(r.target);attach(r.target)}},{rootMargin:'220px 0px'});
 function scan(el,added){
  if(el.nodeType!==1)return;
  const process=im=>{if(added){if(!im.hasAttribute('src'))lazy.observe(im)}else{lazy.unobserve(im);waiting.delete(im)}};
  if(el.matches('img[data-rv33-src]'))process(el);
  for(const im of el.querySelectorAll('img[data-rv33-src]'))process(im);
 }
 new MutationObserver(records=>{for(const r of records){for(const e of r.removedNodes)scan(e,false);for(const e of r.addedNodes)scan(e,true)}}).observe(document.body,{subtree:true,childList:true});
 async function clear(){
  generation++;job?.abort();tiles.forEach(release);tiles.clear();decoded.clear();tileJobs.clear();pending.clear();inflight.clear();mem.forEach(release);mem.clear();failures.clear();recent.clear();seen.clear();keys.clear();C.reset();
  await serial(()=>tx(['archivos','listas','indice'],'readwrite',(...stores)=>{stores.forEach(s=>s.clear())}));
 }
 const stats=async()=>{await writes;const rows=await tx(['indice'],'readonly',i=>i.getAll()).catch(()=>null)||[];
  return {count:rows.filter(x=>!x.list).length,bytes:rows.reduce((n,r)=>n+r.size,0),rows,active,cap,temporary:tiles.size,frames:decoded.size,...metrics}};
 const mb=n=>(n/MB).toLocaleString('es-CL',{maximumFractionDigits:1})+' MB';


 function plan(){
  const files=new Map(),refs=[];
  const add=u=>{const id=key(u);if(id&&(!files.has(id)||codec(u)>codec(files.get(id))))files.set(id,u)};
  const cinema=C.active(),logos=C.prefs().logos!==false;
  for(const e of store.entries){
   add(e.poster);if(!cinema)continue;
   const item=C.item('work',e.id);
   add(item.back?.url||e.backdrop);if(logos&&!item.text)add(item.logo?.url);
   if(C.validId(e.tmdbId)&&(!item.back||logos&&!item.text&&!item.logo))refs.push({e,item});
  }
  for(const c of store.characters){add(c.poster);add(c.tmdbProfile)}
  for(const a of store.actorMeta||[])add(a.poster);
  for(const c of store.collections)add(c.cover);
  if(cinema)for(const item of Object.values(C.prefs().items||{})){if(item.source!=='none')add(item.back?.url)}
  return {files,refs,add,logos};
 }
 const btn=(k,s)=>`<button type="button" class="btn small outline" data-m33="${k}">${s}</button>`;
 function panel(){
  return `<section class="panel mm33"><div class="m33-head"><h3>Almacenamiento multimedia</h3>${btn('refresh','Actualizar')}</div>
   <div class="m33-line"><b id="mm33-used">Consultando espacio…</b><label>Límite <select id="mm33-cap">${limits.map(x=>`<option value="${x}" ${cap===x?'selected':''}>${x} MB</option>`).join('')}</select></label></div>
   <progress id="mm33-size" value="0" max="100"></progress>
   <p class="small-text">RViw guarda copias locales de las imágenes de TMDB que usas. Las miniaturas que exploras en la galería se mantienen temporalmente en memoria. Cuando se alcanza el límite se retiran las menos usadas. Tus archivos propios, encuadres y Legado quedan aparte.</p>
   <div class="actions">${btn('prepare','Preparar imágenes de la biblioteca')}${btn('clear','Limpiar caché')}</div>
   <div role="status" id="mm33-progress"></div>
   <details><summary>Diagnóstico multimedia</summary><div id="mm33-details"></div><p class="small-text">Desde que abriste RViw. Se cuentan las solicitudes del motor multimedia y las imágenes reutilizadas. Actualiza para tomar otra muestra.</p></details></section>`
 }
 let progress='',readyPlan=null;
 const dom=q=>document.querySelector(q);
 const announce=html=>{progress=html;const box=dom('#mm33-progress');if(box)box.innerHTML=html};
 async function refresh(){
  if(!dom('.mm33'))return;
  const x=await stats();if(!dom('.mm33'))return;
  dom('#mm33-used').textContent=broken?'Solo memoria temporal':mb(x.bytes)+' · '+rvPlural(x.count,'imagen','imágenes');
  dom('#mm33-size').value=100*x.bytes/(cap*MB);
  dom('#mm33-details').innerHTML=[['Imágenes solicitadas',x.web],['Consultas de imágenes',x.meta],['Reutilizaciones en memoria',x.hits+x.joined],['Lecturas locales',x.disk],['Imágenes reutilizadas ya abiertas',x.reused],['Miniaturas temporales',x.temporary],['Descargas de galería',x.thumbs],['En espera descartadas',x.skipped],['Descargas de más de 1,2 s',x.slow],['Descargas activas',active],['Fallos de descarga',x.errors]].map(([s,n])=>`<span>${s}<b>${n}</b></span>`).join('');
  dom('#mm33-progress').innerHTML=progress||esc(notice);
  for(const el of document.querySelectorAll('.mm33 [data-m33=prepare],.mm33 [data-m33=clear],#mm33-cap'))el.disabled=!!job||broken;
 }
 async function estimate(){
  const p=plan(),x=await stats();
  const have=new Map(x.rows.map(r=>[r.id,r.width])),missing=[...p.files].filter(([id,u])=>!(have.get(id)>=codec(u)));
  const bytes=missing.reduce((n,[,u])=>n+(codec(u)>=780?340:106)*1024,0);
  readyPlan={p,store};
  announce(`<p>${p.files.size} imágenes identificadas · ${missing.length} pendientes (aprox. ${mb(bytes)}). ${p.refs.length?`Se comprobarán los fondos y logotipos automáticos de hasta ${p.refs.length} obras. El tamaño final puede variar.`:''} ${x.bytes+bytes>cap*MB?'La selección podría superar el límite y desplazar copias antiguas.':''}</p>${btn('start','Comenzar')} ${btn('stop','Cancelar')}`)
 }
 async function prepare(){
  if(job||!readyPlan||readyPlan.store!==store)return;
  failures.clear();
  const {p}=readyPlan;readyPlan=null;
  const control=job=new AbortController(),signal=control.signal;
  let done=0,err=0,ok=0;
  const show=(title,n,total)=>{
   progress=`<div class="m33-line"><span>${title} · ${n} / ${total}</span>${btn('stop','Cancelar')}</div><progress max="${Math.max(1,total)}" value="${n}"></progress>`;
   const bar=dom('#mm33-progress progress');
   if(!bar){announce(progress);return}
   dom('#mm33-progress span').textContent=title+' · '+n+' / '+total;
   bar.max=Math.max(1,total);bar.value=n;
  };
  refresh();
  try{
   for(const {e,item} of p.refs){
    if(signal.aborted)break;
    show('Revisando selección',done++,p.refs.length);
    try{
     const data=await C.images(e,signal);
     if(!item.back)p.add(C.ranked(data,'back',true)[0]?.url);
     if(!item.text&&p.logos&&!item.logo)p.add(C.ranked(data,'logo',true).find(i=>!i.iso_639_1||i.iso_639_1==='es'||e.title.toLowerCase()===e.originalTitle?.toLowerCase())?.url);
     if(e.type==='tv'&&!item.back){
      const a=rv233Activity(e);
      if(a?.episode)p.add(C.ranked(await C.request('tv/'+e.tmdbId+'/season/'+a.season+'/episode/'+a.episode+'/images',{include_image_language:'null,es,en'},signal),'still',true)[0]?.url);
     }
    }catch{if(!signal.aborted)err++}
   }
   done=0;
   const x=await stats(),have=new Map(x.rows.map(r=>[r.id,r.width]));
   for(const [id,url] of p.files){
    if(signal.aborted)break;
    show('Preparando imágenes',done++,p.files.size);
    if(have.get(id)>=codec(url)){ok++;continue}
    try{await obtain(url,signal);ok++}catch{if(!signal.aborted)err++}
   }
  }finally{
   const x=await stats(),have=new Set(x.rows.map(r=>r.id)),stored=[...p.files.keys()].filter(k=>have.has(k)).length;
   job=null;announce(`<p>${signal.aborted?'Preparación cancelada':'Preparación terminada'} · ${stored} de ${p.files.size} imágenes guardadas. ${err?err+' solicitudes fallidas. ':''}${!signal.aborted&&stored<ok?'Revisa el límite de espacio. ':''}${esc(notice)}</p>`);refresh()
  }
 }
 document.addEventListener('click',async e=>{
  const k=e.target.closest('[data-m33]')?.dataset.m33;if(!k)return;
  if(k==='prepare')return estimate();
  if(k==='start')return prepare();
  if(k==='stop'){if(job)job.abort();else{readyPlan=null;announce('')}return}
  if(k==='clear'&&confirm('¿Eliminar las copias temporales de TMDB? Tus valoraciones, archivos propios y Legado se conservarán.')){
   readyPlan=null;await clear();announce('Caché multimedia vaciada.');
  }
  refresh()
 });
 document.addEventListener('change',async e=>{
  if(e.target.id!=='mm33-cap')return;
  const n=+e.target.value;if(!limits.includes(n))return;
  cap=n;try{localStorage.setItem(dbName,String(n))}catch{}
  readyPlan=null;announce('');await storeData(null,null,null,generation);refresh();
 });
 return {version:'3.3.2',attr,load,obtain,warm,displayURL,catalogue,refresh,clear,stats,panel,key,plan};
})();

