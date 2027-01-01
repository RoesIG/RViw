'use strict';
/* RViw 2.0: visual layer only. The V4 data model, persistence and editors are unchanged. */
globalThis.rv31Books=true;
const rv20History=[];
const rv20Pages=new Map();
let rv20Manage=false,rv20Turn=null,rv20Drag=null,rv20Returning=false,rv227NextTurn=0;
const rv20Reduced=()=>document.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches;
const rv20OriginalSetPage=setPage;
function rv20OriginPage(){return rv20History[0]?.page||'colecciones'}
function rv20RememberOrigin(id){if(UI.page==='collection-detail'&&UI.collectionId===id)return;rv20History.push({page:UI.page,collectionId:UI.collectionId,topType:UI.topType,topSize:UI.topSize,rvTopId:UI.rvTopId,collectionsType:UI.collectionsType,scroll:window.scrollY,manage:rv20Manage});rv20Manage=false;}
function rv20OpenCollection(id){if(!collectionById(id))return;rv20RememberOrigin(id);rv20Manage=false;UI.collectionId=id;setPage('collection-detail');}
function rv20Back(){const prev=rv20History.pop();rv20Manage=!!prev?.manage;rv20Returning=true;try{if(prev){UI.topType=prev.topType;UI.topSize=prev.topSize;UI.rvTopId=prev.rvTopId;UI.collectionsType=prev.collectionsType;UI.collectionId=prev.collectionId;setPage(prev.page);requestAnimationFrame(()=>window.scrollTo(0,prev.scroll));}else{setPage('colecciones');}}finally{rv20Returning=false;}}
setPage=function(page){if(page!=='collection-detail'&&!rv20Returning&&!(UI.page==='collection-detail'&&page==='buscar'&&UI.pendingLink)){rv20History.length=0;rv20Manage=false;}rv20CancelTurn();rv20OriginalSetPage(page);};
const rv20SpreadIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="9" height="15" rx="1.5" transform="rotate(-16 7 12)"/><rect x="12" y="5" width="9" height="15" rx="1.5" transform="rotate(16 16 12)"/><rect x="7.5" y="3" width="9" height="16" rx="1.5" class="icon-center"/></svg>';
const rv20Vis=n=>badges(n);
const rv22QuickStar=()=>'<span class="rv21-star rv22-quick-star" role="img" aria-label="Nota perfecta"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 1.5 15.2 8.5 23 9.4 17.2 14.7 18.8 22.3 12 18.4 5.2 22.3 6.8 14.7 1 9.4 8.8 8.5Z" fill="currentColor"/></svg></span>';
const rv21Star=()=>'<span class="rv21-star" role="img" aria-label="Nota perfecta">★</span>';
const rv20Rating=(n,vis)=>`<span class="case-rating score-tone-${scoreTone(n)} ${n===10?'rv21-perfect':''}"><strong class="${n===10?'score-perfect':''}">${fmtAvg(n)}${n===10?rv21Star():''}</strong>${rv20Vis(vis)}</span>`;
// Same physical case, but Home is a quick-view shortcut, not an album entry.
collectionSpot=function(c,demo=false){const n=demo?(c.avg??null):averageCollection(c);return `<div class="rv20-scope rv21-home-case"><div class="case-stage"><button type="button" class="case-art" ${demo?'data-action="demo-click"':`data-rv20-quick="${esc(c.id)}"`} aria-label="Ver obras de ${esc(c.name)}"><span class="case-object"><span class="case-front"><span class="case-image">${collectionCoverMarkup(c)}${rv20Rating(n,c.badges)}</span><span class="case-title-band tile-info"><span class="case-kind">${esc(collectionTypeName(c.kind))} · ${esc(collectionMediaName(c))}</span><strong title="${esc(c.name)}">${esc(c.name)}</strong></span></span></span></button>${demo?'':`<button class="case-icon case-spread rv222-home-album" type="button" data-action="open-collection" data-id="${esc(c.id)}" title="Abrir álbum" aria-label="Abrir álbum de ${esc(c.name)}"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none"><path d="M12 6c-3-2-7-2-10-1v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1Zm0 0v14"/></svg></button>`}</div></div>`;};
collectionTile=function(c){const children=store.collections.filter(x=>x.parentId===c.id),n=averageCollection(c);return `<div class="collection-sort-item case" data-sort-item="collection" data-sort-id="${esc(c.id)}"><div class="case-stage"><button class="case-art" type="button" data-action="open-collection" data-id="${esc(c.id)}" aria-label="Abrir álbum de ${esc(c.name)}"><span class="case-object"><span class="case-front"><span class="case-image">${collectionCoverMarkup(c)}${rv20Rating(n,c.badges)}</span><span class="case-title-band tile-info"><span class="case-kind">${esc(collectionTypeName(c.kind))} · ${esc(collectionMediaName(c))}</span><strong title="${esc(c.name)}">${esc(c.name)}</strong></span></span></span></button>${rv21QuickSlots(c,true).some(s=>s.type!=='separator')?`<button class="case-icon case-spread" data-rv20-quick="${esc(c.id)}" type="button" aria-label="Ver obras de ${esc(c.name)}" title="Ver obras">${rv20SpreadIcon}</button>`:''}${children.length?`<button class="case-icon case-children" data-rv20-children="${esc(c.id)}" type="button" aria-label="Ver subcolecciones de ${esc(c.name)}" title="Subcolecciones">${svg('layers',18)}</button>`:''}<button class="case-icon case-grip" type="button" data-sort-handle="collection" title="Reordenar colección" aria-label="Reordenar ${esc(c.name)}">⠿</button></div></div>`;};
const rv20OriginalCollections=renderCollections;
renderCollections=function(){return `<div class="rv20-scope">${rv20OriginalCollections().replace('class="collections-grid"','class="collections-grid archive-grid"')}</div>`;};
const rv20OriginalDetail=renderCollectionDetail;
function rv20Current(c=collectionById(UI.collectionId)){if(!c)return 0;const i=(c.slots||[]).findIndex(s=>s.id===rv20Pages.get(c.id));return Math.max(0,i);}
function rv20SetIndex(c,i){if(c?.slots?.[i])rv20Pages.set(c.id,c.slots[i].id);}
function rv20Entry(c,i){const slot=c?.slots?.[i];if(!slot)return null;const e=byId(slot.entryId);return {slot,e,title:e?.title||slot.title||'Obra sin nombre'};}
function rv20Page(c,i,side){const obj=rv20Entry(c,i);if(!obj)return '';const {slot,e,title}=obj;if(slot.type==='separator')return rv29Chapter(c,slot,i,side);const n=String(c.slots.slice(0,i+1).filter(s=>s.type!=='separator').length).padStart(2,'0'),auto=rv231Auto(e),score=auto!==null?rv231Short(auto):e&&hasScore(e)?fmtScore(e):'—';const art=e?poster(e):`<div class="poster-fallback">${esc(title)}</div>`;const marks=e?rv20Vis(e.badges):'';
const ambient=e&&globalThis.rvCinema&&rvCinema.item('collection',c.id).ambience!==false&&rvCinema.active();
const inside=side==='left'&&ambient?rvCinema.layer('inside',e.id,c.id):'';
const mark=side==='right'&&ambient&&rvCinema.prefs().logos!==false&&!rvCinema.item('work',e.id).text?` data-cv-layer="bookLogo" data-cv-key="${esc(e.id)}"`:'';
if(side==='left')return `<div class="page left">${inside}<span class="chapter-label">${esc(c.name)} · ${n}</span><span class="album-cover-static">${art}</span><span class="folio">${String(i*2+1).padStart(2,'0')}</span></div>`;
return `<div class="page right ${e?.type==='tv'?'rv27-series-page':''}"><span class="eyebrow">${esc(kindText(e?.type||slot.type))}${e?.year?' · '+esc(e.year):''}</span><h2 class="title"${mark}>${esc(title)}</h2><div class="score-line"><span class="rv27-album-general">${e?.type==='tv'?'<span class="rv27-score-label">'+(auto!==null?'Promedio':'General')+'</span>':''}<span class="rv27-album-score-row"><span class="score score-tone-${scoreTone(e?.rating??rv231Rounded(auto))} ${e?.rating===10?'perfect':''}">${score}${rv224Impression(e)}${e?.rating===10?rv21Star():''}</span>${marks}</span></span>${auto===null?rv27AverageMarkup(e):''}</div><div class="line"></div>${rv27SeasonList(e,false)}${e?`<div class="merits">${meritList(e,'card')}</div>`:''}${slot.note?`<p class="view-status">${esc(slot.note)}</p>`:''}${e?`<p class="view-status">${e.watched?'Vista · '+(Number(e.watchCount)||0)+((Number(e.watchCount)||0)===1?' reproducción':' reproducciones'):e.pending?'Pendiente':'Sin valorar'}</p><button class="detail-btn" data-action="open-entry" data-id="${esc(e.id)}">Abrir ficha ↗</button>`:`<button class="detail-btn" data-action="link-slot" data-collection="${esc(c.id)}" data-slot="${esc(slot.id)}">Buscar ficha ↗</button>`}<span class="folio">${String(i*2+2).padStart(2,'0')}</span></div>`;}
function rv20Corner(c,i,d){return `<button type="button" class="corner ${d===1?'next':'prev'}" data-rv20-corner="${d}" aria-label="${d===1?'Siguiente página':'Página anterior'}" ${i+d<0||i+d>=c.slots.length?'disabled':''}><span>${d===1?'↶':'↷'}</span></button>`;}
function rv20Book(c,i){return rv20Page(c,i,'left')+rv20Page(c,i,'right')+'<div class="crease"></div>'+rv20Corner(c,i,-1)+rv20Corner(c,i,1);}
function rv228AlbumSlots(chars){
 const count=chars.length;
 return [...chars.slice(0,count>8?7:8).map(ch=>({ch})),...(count>8?[{more:count-7}]:[])];
}
function rv20Bubble(c,i,side){
 const e=rv20Entry(c,i)?.e,chars=[...new Set(e?.featuredCharacters||[])].map(characterById).filter(Boolean);
 return rv228AlbumSlots(chars).map((slot,j)=>({...slot,j})).filter(({j})=>j%2===(side==='left'?0:1)).map(({ch,j,more})=>more?
 `<button type="button" class="bubble rv228-bubble-more" data-action="rv228-more-characters" data-work="${esc(e.id)}" style="--i:${j};--from:-75px" aria-label="Ver ${more} personajes destacados más"><span class="bubble-orb"><b>+${more}</b></span><strong>Ver más</strong></button>`:
 `<button type="button" class="bubble" data-action="open-character" data-id="${esc(ch.id)}" data-work="${esc(e.id)}" style="--i:${j};--from:${side==='left'?'75px':'-75px'}" aria-label="Ver ${esc(ch.name)}"><span class="bubble-float ${ch.starred?'rv21-starred':''}"><span class="bubble-orb">${validImg(rv221AppearancePhoto(ch,e.id).poster)?poster({...rv221AppearancePhoto(ch,e.id),title:ch.name,posterView:rvBubbleView(rv221AppearancePhoto(ch,e.id))}):`<span class="initial">${esc(ch.name.split(' ').map(x=>x[0]).slice(0,2).join(''))}</span>`}</span>${ch.starred?'<span class="star rv21-star" role="img" aria-label="Estrella del personaje">★</span>':''}</span><strong>${esc(ch.name)}</strong></button>`).join('');
}
function rv20Management(){const html=rv20OriginalDetail();return `<div class="rv20-scope"><div class="actions" style="margin-bottom:12px"><button class="btn outline" data-rv20-manage="0">${svg('collection',16)} Volver al álbum</button>${globalThis.rvCinema?.button("collection",UI.collectionId)||""}</div>${html.replaceAll('class="collections-grid"','class="collections-grid archive-grid" data-sort-list="collection"')}</div>`;}
renderCollectionDetail=function(){const c=collectionById(UI.collectionId);if(!c)return rv20OriginalDetail();if(rv20Manage)return rv20Management();const i=rv20Current(c),children=store.collections.filter(x=>x.parentId===c.id);return `<div class="rv20-scope rv20-album"><div class="page-intro"><div class="actions"><button class="btn small outline" data-action="rv20-back">← Volver</button></div><div class="actions"><button class="btn outline" data-rv20-manage="1">${svg('settings',16)} Gestionar</button><button class="btn primary" data-action="add-slot" data-id="${esc(c.id)}">${svg('plus',16)} Añadir obra</button></div></div><header class="album-header"><div><div class="eyebrow">${esc(collectionTypeName(c.kind))} · ${esc(collectionMediaName(c))}</div><h2>${esc(c.name)}</h2></div><div class="summary score-tone-${scoreTone(averageCollection(c))}"><strong>${fmtAvg(averageCollection(c))}${averageCollection(c)===10?rv21Star():''}</strong>${rv20Vis(c.badges)}</div></header>${c.slots.length?`<div class="scene"><div class="bubbles left" id="rv20-left">${rv20Bubble(c,i,'left')}</div><div class="book-wrap"><div class="book" id="rv20-book">${rv20Book(c,i)}</div></div><div class="bubbles right" id="rv20-right">${rv20Bubble(c,i,'right')}</div></div>`:!children.length?`<div class="empty">${svg('film')}<strong>Sin obras</strong><button class="btn primary" data-action="add-slot" data-id="${esc(c.id)}">Añadir obra</button></div>`:''}${children.length?`<section class="collection-children" id="rv20-children"><h3>Subcolecciones</h3><div class="collections-grid archive-grid" data-sort-list="collection">${children.map(collectionTile).join('')}</div></section>`:''}</div>`;};
// Solo se anticipa la siguiente pareja de páginas y se retiene la anterior para volver atrás.
const rv331Spreads=new WeakMap();
function rv331Cache(b){
 if(!rv331Spreads.has(b))rv331Spreads.set(b,new Map());
 return rv331Spreads.get(b);
}
function rv331Spread(b,c,i){
 const cache=rv331Cache(b);
 const known=cache.get(i);
 if(known)return known;
 const temp=document.createElement('div');
 temp.innerHTML=rv20Page(c,i,'left')+rv20Page(c,i,'right');
 const spread={pages:[...temp.children],ready:false,frozen:false};
 cache.set(i,spread);
 const valid=()=>!spread.frozen&&b.isConnected&&cache.get(i)===spread;
 const width=b.querySelector('.right .title')?.clientWidth||b.clientWidth*.4;
 spread.loading=Promise.resolve(globalThis.rvCinema?.prepareSheets(spread.pages,valid,width))
  .catch(()=>{}).then(()=>{spread.ready=true});
 return spread;
}
function rv331Ahead(){
 const b=document.getElementById('rv20-book');
 if(!b||rv20Turn||document.hidden||UI.page!=='collection-detail')return;
 const c=collectionById(UI.collectionId);if(!c)return;
 const current=rv20Current(c),cache=rv331Cache(b);
 for(const i of cache.keys())if(Math.abs(i-current)>1||i===current)cache.delete(i);
 if(current+1>=c.slots.length||cache.has(current+1)||!globalThis.rvCinema?.active()||navigator.connection?.saveData)return;
 if(cache.timer)clearTimeout(cache.timer);
 cache.timer=setTimeout(()=>{
  cache.timer=null;
  if(!document.hidden&&b.isConnected&&!rv20Turn&&rv20Current(c)===current)rv331Spread(b,c,current+1);
 },100);
}
function rv20CancelTurn(){
 if(rv20Turn){clearTimeout(rv20Turn.timer);rv20Turn.b.removeAttribute('aria-busy')}
 rv20Turn=null;rv20Drag=null;rv227NextTurn=0;
}
function rv331Mount(t){
 if(t.leaf||rv20Turn!==t||!t.b.isConnected)return;
 const {b,d,spread}=t;
 // Si un servicio tarda demasiado, toda la transición usará el mismo título de reserva.
 clearTimeout(t.timer);spread.frozen=true;b.removeAttribute('aria-busy');
 if(!spread.ready)spread.pages[0].dataset.mediaPending='true';
 const leaf=document.createElement('div');
 leaf.className='leaf '+(d===1?'forward':'backward');leaf.inert=true;
 const n=d===1?1:0,front=t.old[n],back=spread.pages[1-n],base=spread.pages[n];
 front.replaceWith(base);back.classList.add('reverse');leaf.append(front,back);
 base.inert=true;
 b.append(leaf);b.classList.add('turning');t.leaf=leaf;
 b.querySelectorAll('.corner').forEach(x=>x.tabIndex=-1);
 rv20Progress(t.p);
 if(t.finishing)rv331Animate(t);
}
function rv20StartTurn(d){
 const c=collectionById(UI.collectionId),b=$('#rv20-book');
 if(rv20Turn&&!rv20Turn.b.isConnected)rv20CancelTurn();
 if(!c||!b||rv20Turn)return false;
 const i=rv20Current(c),target=i+d;if(target<0||target>=c.slots.length)return false;
 const spread=rv331Spread(b,c,target),old=[b.querySelector(':scope > .page.left'),b.querySelector(':scope > .page.right')];
 const t=rv20Turn={c,b,d,i,target,spread,old,p:0};
 if(spread.ready)rv331Mount(t);
 else{
  const start=()=>{if(rv20Turn!==t)return;if(!b.isConnected)return rv20CancelTurn();rv331Mount(t)};
  b.setAttribute('aria-busy','true');
  t.timer=setTimeout(start,900);spread.loading.then(start);
 }
 return true;
}
function rv20Progress(p){
 const t=rv20Turn;if(!t)return;
 t.p=Math.max(0,Math.min(1,p));if(!t.leaf)return;
 t.leaf.style.transform=`rotateY(${-t.d*180*t.p}deg)`;
 t.leaf.style.setProperty('--shade',Math.sin(Math.PI*t.p)*.9);
}
function rv29Settle(t,commit,showBubbles=true){
 if(rv20Turn!==t)return;
 clearTimeout(t.timer);
 if(!t.b.isConnected)return rv20CancelTurn();
 const {b,c,spread,old}=t,index=commit?t.target:t.i,cache=rv331Cache(b);
 b.removeAttribute('aria-busy');
 if(commit)rv20SetIndex(c,index);
 if(t.leaf||commit){
  // Se mueven los nodos reales. No se descartan los logotipos, el encuadre ni las imágenes decodificadas.
  const pages=commit?spread.pages:old;
  for(const page of [...spread.pages,...old]){page.classList.remove('reverse');page.inert=false}
  const spine=b.querySelector('.crease');
  for(const page of b.querySelectorAll(':scope > .page'))if(!pages.includes(page))page.remove();
  for(const page of pages)b.insertBefore(page,spine);
  t.leaf?.remove();b.classList.remove('turning');
  if(commit){
   cache.delete(index);
   if(!old[0].dataset.mediaPending)cache.set(t.i,{pages:old,ready:true,frozen:true});
  }else if(!spread.ready)cache.delete(t.target);
 }
 for(const x of b.querySelectorAll('.corner')){
  const j=index+Number(x.dataset.rv20Corner);x.disabled=j<0||j>=c.slots.length;x.tabIndex=x.disabled?-1:0;
 }
 rv20Turn=null;
 if(showBubbles)for(const side of ['left','right']){
  const el=$('#rv20-'+side);if(!el)continue;
  el.classList.remove('leaving');if(commit)el.innerHTML=rv20Bubble(c,index,side);
 }
 globalThis.rvCinema?.sync();
}
function rv20Finish(commit){
 const t=rv20Turn;if(!t||t.finishing)return;
 t.finishing=true;t.commit=commit;
 if(!t.leaf&&!commit)return rv29Settle(t,false);
 if(t.leaf)rv331Animate(t);
}
function rv331Animate(t){
 const {commit}=t,goal=commit?1:0,start=t.p,ms=rv20Reduced()?0:Math.max(140,Math.abs(goal-start)*390);
 if(commit){
  $$('.rv20-album .bubbles').forEach(x=>x.classList.add('leaving'));
  t.b.querySelectorAll('.corner').forEach(x=>{const d=+x.dataset.rv20Corner;x.disabled=t.target+d<0||t.target+d>=t.c.slots.length;x.tabIndex=x.disabled?-1:0;});
 }
 let t0;
 function tick(now){
  if(rv20Turn!==t||!t.b.isConnected){if(rv20Turn===t)rv20CancelTurn();return}
  t0??=now;const u=ms?Math.min(1,(now-t0)/ms):1;
  rv20Progress(start+(goal-start)*(1-(1-u)**3));
  if(u<1){requestAnimationFrame(tick);return}
  rv29Settle(t,commit);const next=rv227NextTurn;rv227NextTurn=0;if(next&&!document.hidden)rv20Go(next);
 }
 requestAnimationFrame(tick);
}

// 2.27: one page leaf at a time. Queue at most one more turn while the first finishes.
function rv29Advance(d){if(rv20Drag)return false;if(rv20Turn){const t=rv20Turn;if(!t.finishing)return false;const index=t.commit?t.target:t.i;if(index+d>=0&&index+d<t.c.slots.length)rv227NextTurn=d;return false;}return rv20StartTurn(d);}
function rv20Go(d){if(rv29Advance(d))rv20Finish(true);}
document.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-rv20-corner]');if(!b||b.disabled||e.button!==0)return;e.preventDefault();const book=b.closest('.book'),d=+b.dataset.rv20Corner;if(rv29Advance(d)){book.setPointerCapture(e.pointerId);rv20Drag={book,id:e.pointerId,x:e.clientX,d,w:book.getBoundingClientRect().width};}});
document.addEventListener('pointermove',e=>{const d=rv20Drag;if(d&&d.id===e.pointerId)rv20Progress((d.x-e.clientX)*d.d/(d.w*.65));});
function rv20Release(e,cancel=false){const d=rv20Drag;if(!d||d.id!==e.pointerId)return;rv20Drag=null;const commit=!cancel&&rv20Turn&&(Math.abs(e.clientX-d.x)<7||rv20Turn.p>.20);if(d.book.hasPointerCapture(e.pointerId))d.book.releasePointerCapture(e.pointerId);rv20Finish(commit);}
document.addEventListener('pointerup',e=>rv20Release(e));document.addEventListener('pointercancel',e=>rv20Release(e,true));document.addEventListener('lostpointercapture',e=>rv20Release(e,true));
// Quick view is a real dialog outside the animated archive. No data writes.
const rv20QuickRoot=document.createElement('div');rv20QuickRoot.className='rv20-scope';rv20QuickRoot.innerHTML='<dialog class="quick" id="rv20-quick" aria-labelledby="rv20-quick-title"><header class="quick-header"><h2 id="rv20-quick-title"></h2><button type="button" class="quick-close" aria-label="Cerrar">×</button></header><div class="quick-cards"></div></dialog>';document.body.append(rv20QuickRoot);const rv20Quick=$('#rv20-quick');let rv20QuickState=null;
function rv21QuickSlots(c,includeChildren=false){const slots=[],seenCols=new Set(),seenEntries=new Set();function walk(col){if(seenCols.has(col.id))return;seenCols.add(col.id);for(const slot of col.slots||[]){if(includeChildren&&slot.entryId){if(seenEntries.has(slot.entryId))continue;seenEntries.add(slot.entryId);}slots.push(slot);}if(includeChildren)store.collections.filter(x=>x.parentId===col.id).forEach(walk);}walk(c);return slots;}
function rv20OpenQuick(id,trigger,keyboard){if(rv20QuickState)return;const c=collectionById(id);if(!c)return;const source=trigger.closest('.case-stage')?.querySelector('.case-art');if(!source)return;const rect=source.getBoundingClientRect();rv20QuickState={trigger,source,keyboard};$('#rv20-quick-title').textContent=c.name;const box=$('.quick-cards',rv20Quick);box.innerHTML=rv29QuickGroups(rv21QuickSlots(c,true),s=>{const e=byId(s.entryId),auto=rv231Auto(e),title=e?.title||s.title||'Obra sin nombre';return `<div class="quick-card score-tone-${scoreTone(e?.rating??rv231Rounded(auto))} ${e?.rating===10?'rv21-perfect':''}" aria-label="${esc(title)}"><div class="quick-poster" title="${esc(title)}">${e&&validImg(e.poster)?poster(e):`<span class="placeholder">${esc(title)}</span>`}</div>${e?.rating===10?rv22QuickStar():''}<div class="quick-score"><strong>${auto!==null?'≈ '+rv231Short(auto):e&&hasScore(e)?fmtScore(e):'—'}${rv224Impression(e)}</strong>${e?rv20Vis(e.badges):''}</div></div>`;})||'<p class="small-text">Sin obras</p>';trigger.blur();rv20Quick.showModal();globalThis.rvCinema?.quick(c,rv20Quick);rv20Quick.scrollTop=0;$('.quick-close',rv20Quick).focus({preventScroll:true});if(!rv20Reduced())Array.from(box.querySelectorAll('.quick-card,.rv29-quick-divider')).filter(el=>{const r=el.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight}).slice(0,16).forEach((el,i)=>{const r=el.getBoundingClientRect();el.animate([{transform:`translate(${rect.x+rect.width/2-r.x-r.width/2}px,${rect.y+rect.height/2-r.y-r.height/2}px) scale(.72)`,opacity:0},{transform:'none',opacity:1}],{duration:320,delay:Math.min(i,5)*20,easing:'cubic-bezier(.17,.75,.25,1)',fill:'backwards'});});}
async function rv20CloseQuick(){const state=rv20QuickState;if(!state||state.closing)return;state.closing=true;const box=$('.quick-cards',rv20Quick),source=state.source.isConnected?state.source.getBoundingClientRect():null;if(source&&!rv20Reduced()){const visible=Array.from(box.querySelectorAll('.quick-card,.rv29-quick-divider')).filter(el=>{const r=el.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight}).slice(0,16);await Promise.allSettled(visible.map(el=>{const style=getComputedStyle(el),from=style.transform,opacity=style.opacity;el.getAnimations().forEach(a=>a.cancel());const r=el.getBoundingClientRect();return el.animate([{transform:from,opacity},{transform:`translate(${source.x+source.width/2-r.x-r.width/2}px,${source.y+source.height/2-r.y-r.height/2}px) scale(.72)`,opacity:0}],{duration:230,easing:'ease-in',fill:'forwards'}).finished;}));}globalThis.rvCinema?.clearQuick(rv20Quick);rv20Quick.close();box.replaceChildren();rv20QuickState=null;if(state.keyboard&&state.trigger.isConnected)state.trigger.focus({preventScroll:true});else if(document.activeElement===state.trigger)state.trigger.blur();}
rv20Quick.addEventListener('cancel',e=>{e.preventDefault();rv20CloseQuick();});rv20Quick.addEventListener('click',e=>{if(e.target===rv20Quick||e.target.closest('.quick-close'))rv20CloseQuick();});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(rv20Turn&&b.closest('.scene')&&!b.dataset.rv20Corner){e.preventDefault();e.stopImmediatePropagation();return;}if(b.dataset.action==='rv20-back'){rv20Back();return;}if(b.dataset.rv20Manage!==undefined){rv20Manage=b.dataset.rv20Manage==='1';rv20CancelTurn();render();window.scrollTo(0,0);return;}if(b.dataset.rv20Quick){if(b.closest('[data-home-carousel]')&&Date.now()<carouselClickSuppressedUntil)return;rv20OpenQuick(b.dataset.rv20Quick,b,e.detail===0);return;}if(b.dataset.rv20Children){rv20OpenCollection(b.dataset.rv20Children);requestAnimationFrame(()=>$('#rv20-children')?.scrollIntoView({behavior:rv20Reduced()?'auto':'smooth',block:'start'}));return;}if(b.dataset.rv20Corner&&e.detail===0)rv20Go(+b.dataset.rv20Corner);});
document.addEventListener('keydown',e=>{if(UI.page!=='collection-detail'||rv20Manage||rv20Quick.open||!$('#modal-layer').hidden||!$('#rv20-book')||e.target.closest('input,select,textarea,button,[contenteditable]'))return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();rv20Go(e.key==='ArrowRight'?1:-1);}});

function rv29Grip(title){return `<button type="button" class="rv29-grip" data-rv29-grip title="Arrastra para ordenar · Flechas del teclado" aria-label="Mover ${esc(title)}">⠿</button>`;}
function rv29Chapter(c,slot,i,side){return `<div class="page ${side} rv29-chapter"><span class="chapter-label">${esc(c.name)}</span>${side==='left'?'<div class="rv29-chapter-mark"><i></i><span>✦</span><i></i></div>':`<div class="rv29-chapter-title"><i></i><h2>${esc(slot.title)}</h2><i></i></div>`}<span class="folio">${String(i*2+(side==='left'?1:2)).padStart(2,'0')}</span></div>`;}
function rv29QuickGroups(slots,card){let html='',group=[];function flush(){if(group.length){html+=`<div class="rv29-quick-group">${group.map(card).join('')}</div>`;group=[];}}for(const s of slots){if(s.type==='separator'){flush();html+=`<div class="rv29-quick-divider"><i></i><strong>${esc(s.title)}</strong><i></i></div>`;}else group.push(s);}flush();return html;}
function rv29SeparatorForm(id){const c=collectionById(UI.collectionId),s=c?.slots.find(x=>x.id===id&&x.type==='separator');if(!c)return;renderModal(s?'Editar separador':'Nuevo separador',`<form id="rv29-separator-form" class="field" data-collection="${esc(c.id)}" data-slot="${esc(s?.id||'')}"><label>Título<input name="title" required maxlength="120" value="${esc(s?.title||'')}" placeholder="Nombre de la sección"></label><label class="switch-row rv210-avg-switch"><input name="includeInAverage" type="checkbox" ${s?.includeInAverage!==false?'checked':''}><span>Incluir sección en el promedio de la colección</span></label><small>Se aplica a las obras hasta el siguiente separador. No modifica sus notas ni sus reconocimientos.</small><button class="btn primary" type="submit">Guardar</button></form>`,{size:'narrow'});}
let rv29Saving=false;
async function rv29SaveSlots(c,next){if(rv29Saving)return false;rv29Saving=true;const before=c.slots;c.slots=next;try{await saveStore();if(UI.page==='collection-detail'&&UI.collectionId===c.id){const score=$('.collection-detail-head .collection-score-set');if(score)score.outerHTML=collectionScoreBlock(averageCollection(c),c.badges);}return true;}catch(e){c.slots=before;toast('No se pudo guardar el orden.');return false;}finally{rv29Saving=false;}}
function rv29RefreshNumbers(list){let n=0;for(const el of list.children){const x=el.querySelector('[data-rv29-number]');if(x)x.textContent=String(++n).padStart(2,'0');}}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-rv29-add],[data-rv29-edit],[data-rv29-remove]');if(!b||UI.page!=='collection-detail'||rv29Saving)return;e.preventDefault();const c=collectionById(UI.collectionId);if(!c)return;if(b.hasAttribute('data-rv29-add'))rv29SeparatorForm();else if(b.dataset.rv29Edit)rv29SeparatorForm(b.dataset.rv29Edit);else if(b.dataset.rv29Remove&&confirm('¿Quitar este separador? Las obras se conservarán.')){if(await rv29SaveSlots(c,c.slots.filter(s=>s.id!==b.dataset.rv29Remove)))render();}});
document.addEventListener('submit',async e=>{const f=e.target;if(f.id!=='rv29-separator-form')return;e.preventDefault();e.stopImmediatePropagation();const c=collectionById(f.dataset.collection),title=f.elements.title.value.trim();if(!c||!title||rv29Saving)return;const old=c.slots.find(s=>s.id===f.dataset.slot&&s.type==='separator');const includeInAverage=f.elements.includeInAverage.checked;const next=old?c.slots.map(s=>s===old?{...s,title,includeInAverage}:s):[...c.slots,{id:uuid(),type:'separator',entryId:null,title,note:'',includeInAverage}];if(await rv29SaveSlots(c,next)){closeModal();render();}},true);
// Live reordering, FLIP for neighbouring rows, pointer capture and edge scrolling.
let rv29Drag=null;
const rv227RowMotions=new WeakMap();
function rv29Flip(list,mutate,skip){const nodes=[...list.children],before=new Map(nodes.map(n=>[n,n.getBoundingClientRect().top]));for(const n of nodes){rv227RowMotions.get(n)?.cancel();rv227RowMotions.delete(n);}mutate();if(rv20Reduced())return;for(const n of nodes){if(n===skip||!n.isConnected)continue;const dy=before.get(n)-n.getBoundingClientRect().top;if(Math.abs(dy)>1){const a=n.animate([{transform:`translateY(${dy}px)`},{transform:'none'}],{duration:145,easing:'ease-out'});rv227RowMotions.set(n,a);a.finished.catch(()=>{}).finally(()=>{if(rv227RowMotions.get(n)===a)rv227RowMotions.delete(n);});}}}
function rv29MoveAt(y){const d=rv29Drag;if(!d||!d.active)return;const rows=[...d.list.children].filter(n=>n!==d.row);const target=rows.find(n=>{const r=n.getBoundingClientRect();return y<r.top+r.height/2;});if((target&&d.row.nextElementSibling===target)||(!target&&d.row===d.list.lastElementChild))return;rv29Flip(d.list,()=>d.list.insertBefore(d.row,target||null),d.row);rv29RefreshNumbers(d.list);}
function rv29DragTick(){const d=rv29Drag;if(!d?.active||!d.list.isConnected)return;const v=d.y<100?-Math.ceil((100-d.y)/5):d.y>innerHeight-100?Math.ceil((d.y-innerHeight+100)/5):0;if(v){window.scrollBy({top:v,behavior:'instant'});rv29MoveAt(d.y);}d.raf=requestAnimationFrame(rv29DragTick);}
document.addEventListener('pointerdown',e=>{const handle=e.target.closest('[data-rv29-grip]');if(!handle||e.button!==0||rv29Saving||rv29Drag)return;const row=handle.closest('[data-rv29-slot]'),list=row?.parentElement;if(!list?.dataset.rv29List)return;e.preventDefault();list.setPointerCapture(e.pointerId);rv29Drag={handle,row,list,id:e.pointerId,y:e.clientY,start:e.clientY,active:false};});
document.addEventListener('pointermove',e=>{const d=rv29Drag;if(!d||d.id!==e.pointerId)return;d.y=e.clientY;if(!d.active&&Math.abs(d.y-d.start)>5){d.active=true;d.row.classList.add('rv29-dragging');document.body.classList.add('rv29-reordering');d.raf=requestAnimationFrame(rv29DragTick);}rv29MoveAt(d.y);});
async function rv29EndDrag(e,cancel=false){const d=rv29Drag;if(!d||d.id!==e.pointerId)return;rv29Drag=null;cancelAnimationFrame(d.raf);d.row.classList.remove('rv29-dragging');document.body.classList.remove('rv29-reordering');if(d.list.hasPointerCapture(e.pointerId))d.list.releasePointerCapture(e.pointerId);if(!d.active)return;const c=collectionById(d.list.dataset.rv29List);if(!c)return;const order=[...d.list.children].map(n=>n.dataset.rv29Slot),map=new Map(c.slots.map(s=>[s.id,s]));if(cancel||order.length!==c.slots.length||order.some(id=>!map.has(id))){render();return;}if(order.every((id,i)=>id===c.slots[i].id))return;if(!await rv29SaveSlots(c,order.map(id=>map.get(id))))render();}
document.addEventListener('pointerup',e=>rv29EndDrag(e));document.addEventListener('pointercancel',e=>rv29EndDrag(e,true));document.addEventListener('lostpointercapture',e=>rv29EndDrag(e,true));
document.addEventListener('keydown',async e=>{const h=e.target.closest('[data-rv29-grip]');if(!h||!['ArrowUp','ArrowDown'].includes(e.key)||rv29Saving)return;e.preventDefault();const row=h.closest('[data-rv29-slot]'),list=row.parentElement,c=collectionById(list.dataset.rv29List),i=c?.slots.findIndex(s=>s.id===row.dataset.rv29Slot),j=i+(e.key==='ArrowUp'?-1:1);if(!c||j<0||j>=c.slots.length)return;const next=[...c.slots];next.splice(j,0,next.splice(i,1)[0]);rv29Flip(list,()=>list.insertBefore(row,e.key==='ArrowUp'?row.previousElementSibling:row.nextElementSibling?.nextElementSibling||null),row);rv29RefreshNumbers(list);h.focus({preventScroll:true});row.scrollIntoView({block:'nearest'});if(!await rv29SaveSlots(c,next))render();});


// A hidden tab never keeps a book-turn or drag loop alive.
document.addEventListener('visibilitychange',()=>{if(!document.hidden)return;rv227NextTurn=0;const t=rv20Turn;if(t){rv20Drag=null;rv29Settle(t,!!t.commit);}if(rv29Drag)rv29EndDrag({pointerId:rv29Drag.id},true);});

globalThis.rv331Books=true;
