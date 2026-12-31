'use strict';
// Un observador para las filas visibles. Los pósteres no se sustituyen ni se animan.
globalThis.rvIdentity=(()=>{
 const C=rvCinema;
 const cardLimit=()=>!C.active()?5:innerWidth>=1740?8:innerWidth>=1450?6:5;
 const qualityLimit=()=>!C.active()?4:innerWidth>=1600?7:innerWidth>=1380?6:4;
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
   return o.ambience===false?{}:{selected:o.back||{url:C.collectionSource(x,o)},art:x.cover,tint:o.tint};
  }
  if(kind==='actor'){
   const best=x.characters.slice().sort((a,b)=>rv3.values(b).total-rv3.values(a).total)[0];
   return best?source('character',best):{art:x.poster};
  }
  if(kind==='character'){
   const e=works(x)[0];
   return {e,selected:C.item('character',x.id).back||workImage(e),art:x.poster||e?.poster};
  }
  return {e:x,selected:workImage(x),art:x.poster};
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
   const im=local||await C.load(src.replace(/\/t\/p\/(w\d+|original|h632)\//,'/t/p/w185/'));
   if(!alive(x))return;
   const color=getTone(im);reserve(id,color);paint(x.el,color);
  }catch{}
 }
 function memberSource(m,t){
  return t.type==='actor'?source('actor',rvActor(m.ref)):t.type==='character'?source('character',characterById(m.ref)):source('work',byId(m.ref));
 }
 function select(x){
  const el=x.el;
  if(el.classList.contains('top-rank')){
   const group=el.dataset.action==='open-collection';
   return source(group?'collection':'work',group?collectionById(el.dataset.id):byId(el.dataset.id));
  }
  const id=el.dataset.rvRank||el.dataset.stageMember;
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
   if(x.design.ambience===false)return;
   if(x.design.tint)paint(el,rgb(x.design.tint));else await tint(x,x.book.cover);
   return;
  }
  const {selected,e,art,tint:hex}=select(x);
  if(hex)paint(el,rgb(hex));
  let src=selected?.url;
  if(!C.image(src)&&e&&C.connected()&&C.validId(e.tmdbId)){
   try{src=C.ranked(await C.images(e),'back',true)[0]?.url}catch{}
  }
  if(!alive(x))return;
  if(!C.image(src)||src===e?.poster){if(!hex)await tint(x,art);return}
  try{
   const im=await C.load(small(src));
   if(!alive(x)||im.naturalWidth<im.naturalHeight&&!selected?.view)return;
   const slot=document.createElement('span');slot.className='id32-frame';slot.setAttribute('aria-hidden','true');
   if(!hex)paint(el,getTone(im));
   C.frame(im,'back',selected?.view);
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
  },x.book?0:90);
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
  el.dataset.finish=mode==='auto'?(n!=null&&n>=9?'metal':'matte'):mode;
  el.classList.add('id32-book');
  el.classList.toggle('id32-quiet',d.ambience===false);
  const label=band.querySelector('.case-kind'),title=band.querySelector('strong');
  let last=band.querySelector('.id32-works');
  if(!last){last=document.createElement('span');last.className='id32-works';band.append(last)}
  if(label)label.textContent=collectionTypeName(c.kind);
  if(title)title.title=c.name;
  last.textContent=caption(c);last.title=last.textContent;
  if(d.ambience!==false&&d.tint)paint(el,rgb(d.tint));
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
  if(UI.page!=='top')return;
  const actors=UI.topType==='actors'?new Map(rvActors().map(a=>[a.id,a])):null;
  for(const el of $$('#main .top-rank,#main .rv-rank,#main .rv222-stage-card'))observe(el,{actors});
 }
 function design(s,sheet,dirty){
  const body=sheet.querySelector('.cv-content'),obj={...s.obj,cover:s.cover.url,coverView:s.cover.view};
  const d=s.data;
  body.innerHTML=`<div class="id32-design">
   <div class="id32-plinth" inert>${collectionSpot(obj)}</div>
   <div><h3>Identidad del álbum</h3><p class="small-text">La misma cubierta en Inicio y Colecciones. Los acabados son estáticos.</p>
   <label>Color de la cubierta<select id="id32-color"><option value="auto">Desde la portada</option><option value="manual" ${d.tint?'selected':''}>Personalizado</option></select></label>
   <label id="id32-tint">Color personalizado<input type="color" value="${esc(d.tint||'#8761c6')}"></label>
   <label>Acabado<select id="id32-surface">${Object.entries({auto:'Automático',classic:'Clásico',matte:'Mate',metal:'Metálico'}).map(([k,v])=>`<option value="${k}" ${(d.finish||'auto')===k?'selected':''}>${v}</option>`).join('')}</select></label>
   <label class="cv-tick"><input id="id32-ambience" type="checkbox" ${d.ambience===false?'':'checked'}> Ambientación de este álbum</label>
   <p class="small-text">El acabado automático pasa de mate a metálico desde una media de 9. La ambientación controla el color y los fondos de este álbum en modo cinematográfico.</p></div></div>`;
  const panel=body.firstElementChild,box=panel.querySelector('.case-art'),color=panel.querySelector('#id32-color'),picker=panel.querySelector('#id32-tint input'),finish=panel.querySelector('#id32-surface'),toggle=panel.querySelector('#id32-ambience');
  let sampled='';
  function draw(){
   book(box,obj,d);box.style.removeProperty('--ink32');
   if(toggle.checked)paint(box,color.value==='manual'?rgb(picker.value):sampled);
   picker.parentElement.hidden=color.value!=='manual';picker.disabled=color.disabled=!toggle.checked;
  }
  if(C.image(obj.cover))C.load(obj.cover).then(im=>{if(panel.isConnected){sampled=getTone(im);draw()}}).catch(()=>{});
  draw();
  panel.addEventListener('input',()=>{
   if(color.value==='manual')d.tint=picker.value;else delete d.tint;
   d.finish=finish.value;d.ambience=toggle.checked;draw();dirty(s);
  });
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
 return {version:'3.2',qualityLimit,cardLimit,works,charImage,sync,design,spectrum,covers};
})();
