'use strict';
// Un observador para las filas visibles. Los pósteres no se sustituyen ni se animan.
globalThis.rvIdentity=(()=>{
 const C=rvCinema;
 const cardLimit=()=>!C.active()?5:innerWidth>=2050?8:innerWidth>=1650?6:5;
 const qualityLimit=()=>!C.active()?4:innerWidth>=2150?6:innerWidth>=1620||innerWidth<1380?4:2;
 const works=c=>{
  const seen=new Set();
  return [...rv215Appearances(c).map(r=>r.e),...(c.appearances||[]).map(byId)].filter(x=>x&&!seen.has(x.id)&&seen.add(x.id));
 };
 const workImage=e=>e&&(C.item('work',e.id).back||{url:e.backdrop});
 function charImage(c,auto=false){
  if(!c)return null;
  return (!auto&&C.item('character',c.id).back)||workImage(works(c)[0]);
 }
 function small(src){
  return src?.startsWith('https://image.tmdb.org/t/p/')?src.replace(/\/t\/p\/(w1280|original|w1920)\//,'/t/p/w780/'):src;
 }
 function source(kind,x){
  if(!x)return {};
  if(kind==='collection'){
   const o=C.item('collection',x.id);
   return o.ambience===false||o.topHidden?{}:{selected:o.back||{url:C.collectionSource(x,o)},cut:o.cuts?.top,art:x.cover,tint:o.tint};
  }
  if(kind==='actor'||kind==='character')return rvFocus.resolve(kind,x);
  const own=C.item('work',x.id);
  return own.topHidden?{}:{e:x,selected:workImage(x),art:x.poster,cut:own.cuts?.top};
 }
 const seen=new Map(),tones=new Map(),pending=[];
 let inflight=0;
 const alive=x=>seen.get(x.el)===x&&x.near&&x.el.isConnected&&C.active();
 function reserve(id,color){
  if(!id||!color)return;
  tones.set(id,color);if(tones.size>48)tones.delete(tones.keys().next().value);
 }
 const rgb=hex=>/^#[a-f\d]{6}$/i.test(hex||'')?hex.slice(1).match(/../g).map(v=>parseInt(v,16)).join(' '):null;
 function paint(el,color){if(color)el.style.setProperty('--ink32',color)}
 function getTone(im){
  const color=C.sample(im).color;
  if(!color)return '';
  const channels=color.split(' ').map(Number);
  if(Math.max(...channels)-Math.min(...channels)<25)return '146 124 181';
  return color;
 }
 async function tint(x,src){
  if(!C.image(src))return;
  const id=src.startsWith('data:')?src.length+src.slice(-62):src;
  if(tones.has(id)){paint(x.el,tones.get(id));return}
  const local=Array.from(x.el.querySelectorAll('img')).find(i=>i.getAttribute('src')===src&&i.complete&&i.naturalWidth&&!src.startsWith('https:'));
  try{
   const im=local||await C.load(src);
   if(!alive(x))return;
   const color=getTone(im);reserve(id,color);paint(x.el,color);
  }catch{}
 }
 function memberSource(m,t){
  // En la lista personalizada la variante es el personaje elegido, incluso cuando
  // se acaba de ocultar o reordenar la variante anterior. El Top oficial es independiente.
  if(t.type==='actor'){
   const info=rvMemberInfo(t,m);
   return info.variants.length?source('character',info.photo):source('actor',info.photo);
  }
  return t.type==='character'?source('character',characterById(m.ref)):source('work',byId(m.ref));
 }
 function select(x){
  const el=x.el;
  if(el.classList.contains('top-rank')){
   const group=el.dataset.action==='open-collection';
   return source(group?'collection':'work',group?collectionById(el.dataset.id):byId(el.dataset.id));
  }
  const id=el.dataset.rvRank;
  if(UI.topType==='custom'){
   const t=rvTop(),m=t&&rvMember(t,id);
   return m?memberSource(m,t):{};
  }
  if(UI.topType==='actors')return source('actor',x.actors?.get(id));
  return source('character',characterById(id));
 }
 async function draw(x){
  if(!alive(x))return;
  const el=x.el;
  if(x.book){
   if(x.design.ambience===false||x.design.finish==="classic")return;
   if(x.design.tint)paint(el,rgb(x.design.tint));else await tint(x,x.book.cover);
   return;
  }
  const {selected,e,art,cut,tint:hex}=select(x);
  if(hex)paint(el,rgb(hex));
  let src=selected?.url;
  if(!C.image(src)&&e&&C.validId(e.tmdbId)){
   try{src=C.ranked(await C.images(e),'back',true)[0]?.url}catch{}
  }
  if(!alive(x))return;
  if(!C.image(src)||src===e?.poster){if(!hex)await tint(x,art);return}
  try{
   const im=await C.load(src);
   if(!alive(x)||im.naturalWidth<im.naturalHeight&&!selected?.view)return;
   const slot=document.createElement('span');slot.className='id32-frame';slot.setAttribute('aria-hidden','true');
   if(!hex)paint(el,getTone(im));
   if(cut)rvFocus.apply(im,cut);else C.frame(im,'back',selected?.view);
   slot.append(im);el.append(slot);x.slot=slot;
  }catch{if(!hex&&alive(x))await tint(x,art)}
 }
 function pump(){
  while(inflight<3&&pending.length){
   const x=pending.shift();x.wait=false;if(!alive(x)||x.running||x.slot||x.done)continue;
   inflight++;x.running=true;
   draw(x).catch(()=>{}).finally(()=>{
    if(alive(x))x.done=true;
    x.running=false;inflight--;pump();
   });
  }
 }
 function visible(x,near){
  if(!x||near===x.near)return;
  x.near=near;
  if(!near){
   clearTimeout(x.timer);
   if(x.slot){x.slot.remove();x.slot=null;x.done=false}
   return;
  }
  if(!x.done)x.timer=setTimeout(()=>{
   if(alive(x)&&!x.wait&&!x.running){pending.push(x);x.wait=true;pump()}
  },x.book?0:8);
 }
 const watcher=typeof IntersectionObserver==='function'?new IntersectionObserver(rows=>rows.forEach(r=>visible(seen.get(r.target),r.isIntersecting)),{rootMargin:'100px 0px'}):null;
 function observe(el,extra){
  if(seen.has(el))return;
  const x={el,...extra};seen.set(el,x);
  if(watcher)watcher.observe(el);else if(el.getBoundingClientRect().top<innerHeight)visible(x,true);
 }
 function caption(c){
  const rows=C.members(c),film=rows.filter(e=>e.type==='movie').length,tv=rows.length-film;
  return [film?rvPlural(film,'película','películas'):'',tv?rvPlural(tv,'serie','series'):''].filter(Boolean).join(' · ')||'Sin obras';
 }
 function book(el,c,d){
  const band=el.querySelector('.case-title-band');
  if(!band)return;
  const mode=d.finish||'auto',n=averageCollection(c);
  el.dataset.finish=mode==='auto'?'matte':mode;
  el.classList.add('id32-book');
  el.classList.toggle('id32-quiet',d.ambience===false);
  const label=band.querySelector('.case-kind'),title=band.querySelector('strong');
  let last=band.querySelector('.id32-works');
  if(!last){last=document.createElement('span');last.className='id32-works';band.append(last)}
  if(label)label.textContent=collectionTypeName(c.kind);
  if(title)title.title=c.name;
  last.textContent=caption(c);last.title=last.textContent;
  if(d.ambience!==false&&d.finish!=="classic"&&d.tint)paint(el,rgb(d.tint));
 }
 function sync(){
  const active=C.active();
  for(const [el,x] of seen)if(!el.isConnected||!active){
   visible(x,false);watcher?.unobserve(el);seen.delete(el);
  }
  if(!active)return;
  for(const el of $$('#main .case-art')){
   if(seen.has(el))continue;
   const c=collectionById(el.dataset.rv20Quick||el.dataset.id);
   if(!c)continue;
   const d=C.item('collection',c.id);
   book(el,c,d);observe(el,{book:c,design:d});
  }
  if(UI.page!=='top'||rvFocus.level('top')===0)return;
  const actors=UI.topType==='actors'?new Map(rvActors().map(a=>[a.id,a])):null;
  // El podio usa sus propios retratos apilados. Solo se observan las filas de lista.
  for(const el of $$('#main .top-rank,#main .rv-rank'))if(!el.closest('.rv222-stage'))observe(el,{actors});
 }
 function design(s,sheet,dirty){
  const body=sheet.querySelector('.cv-content'),obj={...s.obj,cover:s.cover.url,coverView:s.cover.view};
  const d=s.data;
  body.innerHTML=`<div class="id32-design">
   <div class="id32-plinth" inert>${collectionSpot(obj)}</div>
   <div><h3>Identidad del álbum</h3><p class="small-text">La misma cubierta en Inicio y Colecciones. Los acabados son estáticos.</p>
   <label>Color de la cubierta<select id="id32-color"><option value="auto">Desde la portada</option><option value="manual" ${d.tint?'selected':''}>Personalizado</option></select></label>
   <div id="id32-tint">${qualityColorControl(d.tint||'#8761c6','tint','album')}</div>
   <label>Acabado<select id="id32-surface">${Object.entries({auto:'Automático',classic:'Clásico',matte:'Mate',metal:'Metálico'}).map(([k,v])=>`<option value="${k}" ${(d.finish||'auto')===k?'selected':''}>${v}</option>`).join('')}</select></label>
   <label class="cv-tick"><input id="id32-ambience" type="checkbox" ${d.ambience===false?'':'checked'}> Ambientación de este álbum</label>
   <p class="small-text">El color se aplica a la cubierta, el lomo y las esquinas de las páginas. El acabado automático es mate.</p></div></div>`;
  const panel=body.firstElementChild,box=panel.querySelector('.case-art'),color=panel.querySelector('#id32-color'),picker=panel.querySelector('#id32-tint input'),finish=panel.querySelector('#id32-surface'),toggle=panel.querySelector('#id32-ambience');
  const wrap=panel.querySelector('#id32-tint'),shell=wrap.firstElementChild,field=shell.querySelector('.quality-color-picker');
  let sampled='';
  // Se comparte el selector HSV, RGB y hexadecimal de RViw. La única escritura
  // se realiza al pulsar Guardar cambios en el editor.
  qualityColorPickerOpen(shell);
  field.querySelector('.quality-color-actions').remove();
  shell.querySelector('.quality-color-trigger').remove();
  function draw(){
   book(box,obj,d);box.style.removeProperty('--ink32');
   if(toggle.checked)paint(box,color.value==='manual'?rgb(picker.value):sampled);
   wrap.hidden=color.value!=='manual'||!toggle.checked;color.disabled=!toggle.checked;
  }
  function update(){
   if(color.value==='manual')d.tint=picker.value;else delete d.tint;
   d.finish=finish.value;d.ambience=toggle.checked;draw();dirty(s);
  }
  field.onAlbumColor=hex=>{if(picker.value!==hex){picker.value=hex;update()}};
  field.addEventListener('input',rvPickerInput);
  field.addEventListener('keydown',rvPickerKeys);
  field.addEventListener('click',ev=>{
   const opt=ev.target.closest('.quality-color-preset');if(!opt)return;
   field._hsv=qualityColorRgbToHsv(qualityColorHexToRgb(opt.dataset.color));qualityColorPickerSync(field);
  });
  if(C.image(obj.cover))C.load(obj.cover).then(im=>{if(panel.isConnected){sampled=getTone(im);draw()}}).catch(()=>{});
  draw();
  for(const control of [color,finish,toggle])control.addEventListener('input',update);
 }
 function spectrum(scores){
  if(!scores.length||!C.active())return '';
  const groups=new Map();
  for(const e of scores){const t=scoreTone(e.rating);if(!groups.has(t))groups.set(t,[]);groups.get(t).push(e)}
  const order=['red','orange','yellow','green','lavender','pink'],ranges=['< 4','4 – 6','6,1 – 7,4','7,5 – 8,6','8,7 – 9,4','9,5 – 10'];
  const rows=order.map((t,i)=>({t,label:ranges[i],items:groups.get(t)||[]}));
  return `<section class="id32-scale"><h3>Tus notas <small>${rvPlural(scores.length,'obra','obras')}</small></h3><div class="id32-stripe" aria-hidden="true">${rows.filter(x=>x.items.length).map(x=>`<i class="score-tone-${x.t}" style="flex:${x.items.length}"></i>`).join('')}</div><div class="id32-ranges">${rows.map(x=>`<button class="score-tone-${x.t}" ${x.items.length?`data-rv29-stat="${rv29Register('Notas · '+x.label,x.items)}"`:'disabled'}><span>${x.label}</span><b>${x.items.length}</b></button>`).join('')}</div></section>`;
 }
 function covers(items=[]){
  if(!C.active())return '';
  const rows=items.filter(e=>validImg(e.poster)).slice(0,3);
  return rows.length?`<span class="id32-films" aria-hidden="true">${rows.map(e=>`<i>${poster(e)}</i>`).join('')}</span>`:'';
 }
 return {version:'3.3.2',getTone,tint,qualityLimit,cardLimit,works,charImage,sync,design,spectrum,covers};
})();
