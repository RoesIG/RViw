
'use strict';
const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => Array.from(root.querySelectorAll(selector));
const esc = value => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uuid = () => globalThis.crypto?.randomUUID?.() || `rv-${Date.now()}-${Math.random().toString(36).slice(2)}`;
const ISO = () => new Date().toISOString();
const decimal = (n,d=1) => Number(n)===10?'10':(Number(n)<10&&Number(n)>=10-0.5*10**(-d)?10-10**(-d):Number(n)).toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d});
const hasScore = e => e?.rating!==null && e?.rating!==undefined && Number.isFinite(Number(e.rating));
const scoreValue = e => hasScore(e)?Number(e.rating):null;
const fmtScore = (e,d=1) => hasScore(e)?decimal(e.rating,d):'—';
const imgPath = (path,size='w500') => path ? `https://image.tmdb.org/t/p/${size}${path}`: '';
const validImg = url => {const u=String(url||'');return u.startsWith('https://image.tmdb.org/t/p/')|| /^data:image\/(png|jpeg|webp);base64,[\s\S]+$/i.test(u) || u.startsWith('assets/demo-');};
const posterView = e => ({mode:e?.posterView?.mode==='cover'?'cover':'contain',x:Math.max(0,Math.min(100,Number(e?.posterView?.x??50)||0)),y:Math.max(0,Math.min(100,Number(e?.posterView?.y??50)||0)),zoom:Math.max(50,Math.min(300,Number(e?.posterView?.zoom??100)||100)),...(e?.posterView?.flip===true?{flip:true}:{})});
const collectionCoverView = c => posterView({posterView:c?.coverView||{mode:'cover',x:50,y:50,zoom:100}});
const posterStyle = e => {const v=posterView(e);return `object-fit:${v.mode};object-position:${v.x}% ${v.y}%;--poster-scale:${v.zoom/100};${v.flip?"scale:-1 1;":""}transform:${v.zoom===100?'none':'scale(var(--poster-scale))'};`};
const homePoster = entry => {
 const v=posterView(entry);
 const altered=entry?.posterCustomized===true||v.mode==='cover'||v.x!==50||v.y!==50||v.zoom!==100||v.flip;
 return poster({...entry,posterView:altered?v:{mode:'cover',x:50,y:50,zoom:100}});
};
function rv33Image(u){return globalThis.rvVault?.attr(u)||`src="${esc(u)}"`}
const poster = (entry, className='') => validImg(entry?.poster) ? `<img class="${className}"${globalThis.rvCinema?.fallback(entry.characters?'actor':'work',entry.id)||''} ${rv33Image(entry.poster)} alt="Portada de ${esc(entry.title)}" loading="lazy" decoding="async" style="${posterStyle(entry)}">` : `<div class="poster-fallback ${className}" aria-label="Sin portada">${entry?.type==='tv'?'▤':'▣'}</div>`;

const visIcon = '<svg class="vis-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 1.5 14.8 9.2 22.5 12l-7.7 2.8L12 22.5l-2.8-7.7L1.5 12l7.7-2.8Z" fill="currentColor"/></svg>';
const badges = (n=0) => {
 const count=Math.max(0,Math.min(5,Math.floor(Number(n)||0)));
 return count?`<span class="vis-list" role="img" aria-label="${count} Vis">${Array.from({length:count},()=>visIcon).join('')}</span>`:'';
};
const kindText = type => type==='tv'?'Serie':type==='short'?'Corto / especial':'Película';
const iconPaths = {
  trophy:'<path d="M8 21h8M12 17v4M7 3h10v8a5 5 0 0 1-10 0V3zM7 5H3v2a4 4 0 0 0 4 4M17 5h4v2a4 4 0 0 1-4 4"/>',
  compass:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/>',
  filter:'<path d="M4 7h16M4 12h16M4 17h16"/><circle cx="8" cy="7" r="2" fill="#251a36"/><circle cx="16" cy="12" r="2" fill="#251a36"/><circle cx="10" cy="17" r="2" fill="#251a36"/>',
  home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
  library:'<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 4v5M16 4v5M7 14h10M7 17h6"/>',
  tv:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="m8 2 4 3 4-3M8 22h8"/>',
  collection:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="m8 4 4 4 4-4M7 14h10M7 18h7"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  stats:'<path d="M3 21V12h4v9M10 21V7h4v14M17 21V3h4v18M2 21h21"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="M10 2h4l.7 2.4 2 1.1 2.4-.7 2 3.5-1.7 1.7v2.3l1.7 1.8-2 3.4-2.5-.7-2 1.2L14 22h-4l-.7-2.4-2-1.2-2.4.7-2-3.4 1.7-1.8v-2.3L2.9 9.9l2-3.5 2.4.7 2-1.1z"/>',
  film:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 3v18M17 3v18M3 8h4M3 16h4M17 8h4M17 16h4"/>',
  star:'<path d="m12 2 3.2 6.7 7.3 1.1-5.2 5 .9 7.2-6.2-3.4-6.2 3.4.9-7.2-5.2-5 7.3-1.1z"/>',
  chart:'<path d="M4 20V12M10 20V7M16 20V11M22 20V3"/>',
  vis:'<path d="M12 1.5 14.8 9.2 22.5 12l-7.7 2.8L12 22.5l-2.8-7.7L1.5 12l7.7-2.8Z"/>',
  shuffle:'<path d="M17 3h4v4M21 3l-6 6M3 6h3c4 0 6 12 12 12h3M17 21h4v-4M21 21l-6-6M3 18h3c2 0 3-.7 4-2"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  alert:'<path d="M12 3 2 21h20L12 3zM12 9v5M12 18h.01"/>',
  layers:'<path d="m12 2 10 6-10 6L2 8zM2 12l10 6 10-6M2 16l10 6 10-6"/>',
  eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  arrow:'<path d="m9 18 6-6-6-6"/>',
  edit:'<path d="m3 17 12-12 4 4L7 21H3zM13 7l4 4"/>',
  music:'<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  drama:'<path d="M3 4h18v10a9 9 0 0 1-18 0zM7 10h2M15 10h2M8 16q4 4 8 0"/>',
  laugh:'<circle cx="12" cy="12" r="9"/><path d="M8 10h.01M16 10h.01M8 15q4 5 8 0"/>',
  brain:'<path d="M12 5a4 4 0 0 0-7 3 4 4 0 0 0-1 6 4 4 0 0 0 4 6 4 4 0 0 0 4-3M12 5a4 4 0 0 1 7 3 4 4 0 0 1 1 6 4 4 0 0 1-4 6 4 4 0 0 1-4-3V5"/>',
  aperture:'<circle cx="12" cy="12" r="9"/><path d="m10 3 4 7-4 11M3 10l9 1 7 6M5 18l6-8 10-1"/>',
  heart:'<path d="M20.8 5.4a5.4 5.4 0 0 0-7.6 0L12 6.6l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6L12 22l8.8-9a5.4 5.4 0 0 0 0-7.6z"/>',
  award:'<circle cx="12" cy="8" r="6"/><path d="m8 13-2 9 6-3 6 3-2-9"/>',
  crown:'<path d="m2 8 5 5 5-8 5 8 5-5-2 12H4z"/>',
  shield:'<path d="M12 2 3 6v6c0 5 3 8 9 10 6-2 9-5 9-10V6z"/>',
  flame:'<path d="M12 22c6 0 9-4 9-9 0-4-3-7-5-10 0 5-2 6-4 7-1-2-2-4-2-7C5 7 3 11 3 15c0 4 3 7 9 7z"/>',
  palette:'<path d="M12 2a10 10 0 0 0 0 20h2a2 2 0 0 0 1-4c-1-1-1-3 2-3h2a3 3 0 0 0 3-4A10 10 0 0 0 12 2z"/><circle cx="7" cy="12" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="16" cy="7" r="1"/>',
  download:'<path d="M12 3v13M7 11l5 5 5-5M4 18v3h16v-3"/>',
  upload:'<path d="M12 21V8M7 13l5-5 5 5M4 6V3h16v3"/>'
};
const svg = (name,size=22) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name]||iconPaths.film}</svg>`;
const initData = () => ({version:3,entries:[],collections:[],characters:[],characterOrder:[],characterManualOrder:false,actorMeta:[],actorOrder:[],customTops:[],settings:{tmdbToken:'',omdbKey:'',demo:true}});
let store=initData();
let UI={coverCollectionId:null,posterEditor:false,posterDraft:null,topType:'movie',topSize:10,page:'inicio',search:'',searchType:'all',results:[],searchError:'',searchLoading:false,libraryType:'all',librarySort:'rated',libraryQuery:'',collectionsType:'all',pendingType:'all',randomPick:null,collectionId:null,detail:null,externalVisible:false,externalData:null,modalId:null,detailEdit:false,characterId:null,characterReturn:null,characterPicker:null,castData:null,meritFilter:'all'};
let searchClock=null,searchSerial=0,toastClock=null;
let lastAnimatedPage=null;
const seen = () => store.entries.filter(e=>e.watched);
const pending = () => store.entries.filter(e=>e.pending&&!e.watched&&!rv233Views(e).length);
const rated = () => seen().filter(hasScore);
const byId = id => store.entries.find(e=>e.id===id);
const collectionById = id => store.collections.find(c=>c.id===id);
const characterById = id => (store.characters||[]).find(c=>c.id===id);
const avgEntries = entries => {const valid=entries.filter(hasScore);return valid.length?valid.reduce((s,e)=>s+Number(e.rating),0)/valid.length:null};
// A collection includes its own eligible works and those of its descendants.
// Exclusions are local to each section; repeated works count once per aggregate.
const rv210IncludedWorks = col => {
 const ids=new Set(),visited=new Set();
 function walk(c){if(!c||visited.has(c.id))return;visited.add(c.id);let included=true;
  for(const slot of c.slots||[]){if(slot.type==='separator'){included=slot.includeInAverage!==false;continue;}if(included&&slot.entryId)ids.add(slot.entryId);}
  for(const child of store.collections)if(child.parentId===c.id)walk(child);
 }walk(col);return [...ids].map(byId).filter(Boolean);
};
const averageCollection = col => avgEntries(rv210IncludedWorks(col));
// Solo formato visual: conserva el promedio real para colores, orden y distinciones.
const fmtAvg = avg => avg===null?'—':(avg<10&&avg>=9.95?9.9:avg).toLocaleString('es-ES',{minimumFractionDigits:0,maximumFractionDigits:1});
// Las fechas explícitas de visionado son independientes de la ficha y su valoración.
const rv210ViewingCount = e => Math.max(0,Math.floor(Number(e?.watchCount)||0));
const rv210ViewingDates = e => {const count=rv210ViewingCount(e);return count?(Array.isArray(e?.viewings)?e.viewings:[]).filter(v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(v)&&Number.isFinite(Date.parse(v))).sort((a,b)=>Date.parse(a)-Date.parse(b)).slice(-count):[];};
// 2.33 · Los visionados de capítulos son independientes de la valoración y del contador general.
function rv233Views(e){return e?.type==='tv'&&Array.isArray(e.episodeViewings)?e.episodeViewings:[]}
function rv233ValidateViews(list){
 if(!Array.isArray(list)||list.some(v=>!Number.isSafeInteger(v?.season)||v.season<1||
   (v.run!=null&&(!Number.isSafeInteger(v.run)||v.run<1||v.run>1000000))||!Number.isSafeInteger(v.episode)||v.episode<1||v.episode>9999||typeof v.at!=='string'||
   !/^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(v.at)||!Number.isFinite(Date.parse(v.at))))
   throw Error('No se pudo leer el historial de capítulos. Revisa la copia.');
 return list.map(({season,episode,at,run})=>({season,episode,at,...(run>1?{run}:{})}));
}
function rv233Activity(e){
 const at=rv210ViewingDates(e).at(-1);
 let last=at?{at}:null;
 for(const event of rv233Views(e))if(!last||Date.parse(event.at)>=Date.parse(last.at))last=event;
 return last;
}
const latestViewing=e=>rv233Activity(e)?.at||'';
const rv210Recent=entries=>entries.map(e=>({e,t:Date.parse(latestViewing(e))})).filter(x=>Number.isFinite(x.t))
  .sort((a,b)=>b.t-a.t||a.e.title.localeCompare(b.e.title,'es')).map(x=>x.e);
function rv233EpisodeLabel(v){return v?.episode?(v.run>1?'V'+v.run+' · ':'')+'T'+v.season+' · Capítulo '+v.episode:''}
function rv233Time(at){
 if(at.length===10)return '';
 return new Date(at).toLocaleTimeString('es-CL',{hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
}
function rv233SeasonDraft(e,number){
 const draft=rv230Chapters(e,number);
 const run=e.seriesRun||1;
 if(run>1)draft.run=run;
 draft.views=rv233Views(e).filter(v=>v.season===number&&(v.run||1)===run).map(v=>({...v}));
 if(draft.total)draft.total=Math.max(draft.total,rv233Last(draft));
 return draft;
}
function rv233Last(draft){
 return (draft.views||[]).reduce((n,v)=>Math.max(n,v.episode),rv230Last(draft.notes));
}
// Los clics editan un borrador. Las fechas solo se escriben al guardar y un segundo clic deshace una marca nueva.
function rv233EditViews(draft,season,n,action){
 const index=draft.views.findLastIndex(v=>v.episode===n);
 if(action==='remove'){if(index>=0)draft.views.splice(index,1);return}
 draft.views.push({season,episode:n,...(draft.run?{run:draft.run}:{}),at:new Date().toISOString()});
}
// Los créditos informativos nunca alimentan el Top de actores ni la identidad de un intérprete.
function rv233CleanCredits(raw,entries){
 if(!Array.isArray(raw))throw Error('Créditos de personaje incompatibles con esta versión.');
 const result=[],known=new Set();
 for(const row of raw){
   const e=entries.get(row?.entryId);
   if(!e||!e.tmdbId||e.tmdbId!==row.tmdbId||e.type!==row.type)continue;
   if(!Number.isSafeInteger(row.actorId)||row.actorId<1||typeof row.actorName!=='string'||!row.actorName.trim()||typeof row.role!=='string')throw Error('Crédito de personaje no válido.');
   const x={entryId:e.id,tmdbId:e.tmdbId,type:e.type,actorId:row.actorId,actorName:row.actorName.trim().slice(0,250),
    role:row.role.trim().slice(0,500),creditId:typeof row.creditId==='string'?row.creditId.slice(0,180):''};
   const key=JSON.stringify([x.entryId,x.actorId,x.creditId||x.role]);
   if(!known.has(key)){known.add(key);result.push(x)}
 }
 return result;
}

const rv210DateLabel = date => date?new Date(date.length===10?date+'T12:00:00':date).toLocaleDateString('es-ES',{day:'numeric',month:'short',year:'numeric'}):'Sin fecha registrada';
function rv210CorrectViewing(e,delta,dateIndex=null){const dates=rv210ViewingDates(e),count=rv210ViewingCount(e);if(delta>0){e.watchCount=count+1;e.viewings=dates;return;}if(!count)return;if(dateIndex!==null){if(!Number.isInteger(dateIndex)||dateIndex<0||dateIndex>=dates.length)return;dates.splice(dateIndex,1);}else if(count<=dates.length)dates.shift();e.watchCount=count-1;e.viewings=e.watchCount?dates:[];}
const entrySort = (arr,sort) => {
 const values=new Map();
 function value(e){
   if(!values.has(e))values.set(e,scoreValue(e)??rv231Auto(e)??-1);
   return values.get(e);
 }
 return [...arr].sort((a,b)=>sort==='az'?a.title.localeCompare(b.title,'es'):sort==='year'?(Number(b.year)||0)-(Number(a.year)||0):sort==='recent'?latestViewing(b).localeCompare(latestViewing(a)):(value(b)-value(a))||(Number(b.badges||0)-Number(a.badges||0))||a.title.localeCompare(b.title,'es'));
};
const collectionTypeName = kind => ({universe:'Universo',saga:'Saga',trilogy:'Trilogía',custom:'Colección'})[kind]||'Colección';


const collectionMediaType = c => {
  if(['movie','tv','mixed'].includes(c?.mediaType))return c.mediaType;
  const types=[...new Set((c?.slots||[]).map(s=>s.entryId?byId(s.entryId)?.type||s.type:s.type).filter(x=>x==='movie'||x==='tv'))];
  return types.length===1?types[0]:'mixed';
};
const collectionMediaName = c => ({movie:'Películas',tv:'Series',mixed:'Películas y series'})[collectionMediaType(c)];
const collectionAccepts = (c,entryType) => collectionMediaType(c)==='mixed'||collectionMediaType(c)===entryType;

const scoreTone = n => n===null||!Number.isFinite(Number(n))?'none':n<4?'red':n<=6?'orange':n<7.5?'yellow':n<8.7?'green':n<9.5?'lavender':'pink';


const rankVisualStyle = n => {
  if(n===null||!Number.isFinite(Number(n)))return '';
  const x=Math.max(0,Math.min(10,Number(n)));
  const bands=[[0,4,.12,.19],[4,6,.15,.22],[6,7.5,.18,.26],[7.5,8.7,.21,.29],[8.7,9.5,.25,.33],[9.5,10,.32,.38]];
  const [start,end,low,high]=bands.find(([,end])=>x<end)||bands.at(-1);
  const strength=low+(high-low)*Math.max(0,Math.min(1,(x-start)/(end-start)));
  const border=.29+strength*.82;
  const glow=.02+strength*.18;
  return ` style="--rank-opacity:${strength.toFixed(3)};--rank-border:${border.toFixed(3)};--rank-glow:${glow.toFixed(3)}"`;
};
const smallScore = e => `<span class="media-score-number score-tone-${scoreTone(e.rating)}"><span>${fmtScore(e)}</span>${rv224Impression(e)}${Number(e.rating)===10?'<span class="small-perfect-star" aria-label="Nota perfecta">★</span>':''}</span>`;
const collectionScoreBlock = (avg,insignias=0) => `<span class="collection-score-set"><span class="collection-score-block score-tone-${scoreTone(avg)}" aria-label="${avg===null?'Sin puntuación':`Puntuación media ${fmtAvg(avg)}`}"><strong class="collection-score-number">${fmtAvg(avg)}</strong>${avg===10?`<span class="score-perfect-star" aria-label="Nota perfecta" title="Nota perfecta">★</span>`:''}</span>${badges(insignias)}</span>`;
const collectionBackdropStyle = c => validImg(c?.cover)?` style="--collection-image:url(&quot;${esc(c.cover)}&quot;);--collection-bg-position:${collectionCoverView(c).x}% ${collectionCoverView(c).y}%;--collection-bg-zoom:${collectionCoverView(c).zoom/100}"`:'';
const collectionPreset = c => collectionMediaType(c)==='tv'?'series':c?.kind==='universe'?'universe':c?.kind==='saga'||c?.kind==='trilogy'?'saga':'collection';
const collectionCoverMarkup = (c,className='') => {
 if(validImg(c?.cover))return `<span class="collection-cover-media ${className}"><img${globalThis.rvCinema?.fallback('collection',c.id)||''} ${rv33Image(c.cover)} alt="" loading="lazy" decoding="async" style="${posterStyle({posterView:collectionCoverView(c)})}"></span>`;
 const preset=collectionPreset(c),label={series:'SERIES',saga:'SAGAS',universe:'UNIVERSOS',collection:'COLECCIONES'}[preset];
 const icon={series:'tv',saga:'film',universe:'aperture',collection:'layers'}[preset];
 return `<span class="collection-cover-media collection-cover-empty collection-preset-${preset} ${className}" role="img" aria-label="Portada predeterminada para ${label.toLowerCase()}"><span class="collection-preset-rings" aria-hidden="true"></span><span class="collection-preset-center" aria-hidden="true">${svg(icon,38)}</span><span class="collection-preset-label" aria-hidden="true">${label}</span></span>`;
};

const assignedCollection = (entryId,excludeId=null) => store.collections.find(c=>c.id!==excludeId&&(c.slots||[]).some(s=>s.entryId===entryId));
const canAssignEntry = (c,e) => !!(c&&e&&collectionAccepts(c,e.type));
const attrs = obj => Object.entries(obj).map(([k,v])=>`data-${k}="${esc(v)}"`).join(' ');

let databasePromise;let rvStorageMode='indexeddb';
function getDb(){
  if(!databasePromise)databasePromise=new Promise((resolve,reject)=>{
    if(!('indexedDB' in window)){reject(new Error('IndexedDB no disponible'));return}
    const request=indexedDB.open('rview-personal',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('settings');
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
  });
  return databasePromise;
}
async function readStore(){
  try{const db=await getDb();const data=await new Promise((resolve,reject)=>{const req=db.transaction('settings').objectStore('settings').get('rview');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});return data||JSON.parse(localStorage.getItem('rview-fallback')||'null')||initData()}
  catch(e){console.warn('RViw: IndexedDB no disponible',e);const text=localStorage.getItem('rview-fallback');if(text){rvStorageMode='fallback';return JSON.parse(text)}throw e}
}
async function saveStore(payload=store){
  if(rvStorageMode==='fallback'){localStorage.setItem('rview-fallback',JSON.stringify(payload));return}
  try{const db=await getDb();await new Promise((resolve,reject)=>{const transaction=db.transaction('settings','readwrite');const os=transaction.objectStore('settings');os.put(payload,'rview');transaction.oncomplete=resolve;transaction.onerror=()=>reject(transaction.error);transaction.onabort=()=>reject(transaction.error||new Error('Guardado cancelado'))})}
  catch(e){if(rvStorageMode==='fallback'){try{localStorage.setItem('rview-fallback',JSON.stringify(payload));return}catch(err){console.error(err)}}toast('No se pudo guardar. Exporta tus datos antes de cerrar la página.');throw e}
}
function toast(message){const el=$('#toast');el.textContent=message;el.classList.add('show');clearTimeout(toastClock);toastClock=setTimeout(()=>el.classList.remove('show'),3100)}
function setPage(page){
 globalThis.rvFocus?.remember(page);
 globalThis.rvAlbum?.leave();
 if(UI.pendingLink&&UI.page==='buscar'&&page!=='buscar')UI.pendingLink=null;
 if(UI.page==='descubrir'&&page!=='descubrir'){discoverCloseFilters();D.randomSerial++;D.openSerial++;D.randomBusy=false;}
 UI.page=page;UI.randomPick=null;UI.collectionId=page==='collection-detail'?UI.collectionId:null;
 document.querySelector('.shell').classList.remove('menu-open');render();window.scrollTo(0,0);globalThis.rvFocus?.restore(page);if(page==='descubrir')discoverEnter();
}
function returnToLinkedCollection(link){
 const c=link?.collectionId&&collectionById(link.collectionId);
 if(!c)return false;
 UI.collectionId=c.id;
 setPage('collection-detail');
 const y=Number(link.scrollY)||0;
 if(y>0)requestAnimationFrame(()=>window.scrollTo(0,y));
 return true;
}
function createEntry(details){
  const type=details.type==='tv'?'tv':'movie';const tmdbId=details.tmdbId?Number(details.tmdbId):null;
  const existing=tmdbId?store.entries.find(e=>e.tmdbId===tmdbId&&e.type===type):null;
  if(existing)return existing;
  const entry={id:uuid(),tmdbId,type,title:String(details.title||'Sin título'),originalTitle:String(details.originalTitle||''),year:String(details.year||''),releaseDate:details.releaseDate||'',poster:validImg(details.poster)?details.poster:'',backdrop:validImg(details.backdrop)?details.backdrop:'',overview:String(details.overview||''),genres:Array.isArray(details.genres)?details.genres:[],runtime:details.runtime||null,...(type==="tv"&&details.seriesInfo?{seriesInfo:structuredClone(details.seriesInfo)}:{}),seasons:Array.isArray(details.seasons)?details.seasons:[],seasonRatings:{},rating:null,firstImpression:false,firstImpressionRating:null,badges:0,posterView:{mode:'contain',x:50,y:50,zoom:100},posterCustomized:false,watched:false,watchedAt:null,pending:false,watchCount:0,viewings:[],reviews:[],meritFixed:[],meritCustom:[],featuredCharacters:[],featuredExtra:0,createdAt:ISO(),updatedAt:ISO()};
  store.entries.push(entry);return entry;
}
function ensureEntry(details){return byId(details.id)||createEntry(details)}
async function saveAndRender(message='',modal=true){await saveStore();render();if(modal&&UI.detail)renderDetailModal();if(message)toast(message)}
function markSeen(entry){if(!entry.watched){entry.watched=true;entry.watchedAt=ISO()}entry.pending=false;entry.updatedAt=ISO();store.settings.demo=false}
function setRating(entry,rating){entry.rating=rating===''?null:Number(rating);if(entry.rating!==null){markSeen(entry)}else {if(rv231Auto(entry)===null)rv231ClearMark(entry);entry.updatedAt=ISO()}}
function addPending(entry){entry.pending=true;entry.watched=false;entry.updatedAt=ISO();store.settings.demo=false}
function adaptTmdb(x,type){const k=type||x.media_type||'movie';return {type:k==='tv'?'tv':'movie',...(k==='tv'&&globalThis.rv34?rv34.metadata(x):{}),tmdbId:x.id,title:x.title||x.name||'Sin título',originalTitle:x.original_title||x.original_name||'',year:(x.release_date||x.first_air_date||'').slice(0,4),releaseDate:x.release_date||x.first_air_date||'',poster:imgPath(x.poster_path),backdrop:imgPath(x.backdrop_path,'w780'),overview:x.overview||'',genres:(x.genres||[]).map(g=>g.name),runtime:x.runtime||(x.episode_run_time||[])[0]||null,seasons:(x.seasons||[]).filter(s=>s.season_number>0).map(s=>({number:s.season_number,name:s.name||`Temporada ${s.season_number}`,episodes:s.episode_count}))};}
async function tmdb(path,params={},signal){
  const token=store.settings.tmdbToken.trim();if(!token)throw new Error('Configura tu token de lectura de TMDB en Ajustes.');
  const url=new URL(`https://api.themoviedb.org/3/${path}`);url.searchParams.set('language','es-ES');Object.entries(params).forEach(([k,v])=>url.searchParams.set(k,v));
  const response=await fetch(url,{signal,headers:{Authorization:`Bearer ${token}`,Accept:'application/json'}});
  if(!response.ok)throw new Error(response.status===401?'Token de TMDB no válido. Revísalo en Ajustes.':`TMDB respondió ${response.status}.`);
  return response.json();
}
async function doSearch(){
  const term=UI.search.trim();const serial=++searchSerial;
  if(!term){UI.results=[];UI.searchError='';UI.searchLoading=false;render();return}
  if(!store.settings.tmdbToken.trim()){UI.results=[];UI.searchError='Para consultar el catálogo en línea, configura tu token de TMDB en Ajustes. También puedes crear una ficha manual.';UI.searchLoading=false;render();return}
  UI.searchLoading=true;UI.searchError='';render();
  try{const urlType=UI.searchType==='all'?'multi':UI.searchType;const data=await tmdb(`search/${urlType}`,{query:term,include_adult:'false'});if(serial!==searchSerial)return;
    UI.results=(data.results||[]).filter(x=>x.media_type!=='person'&&(x.media_type==='movie'||x.media_type==='tv'||UI.searchType!=='all')).map(x=>adaptTmdb(x,UI.searchType==='all'?x.media_type:UI.searchType));
  }catch(err){if(serial!==searchSerial)return;UI.searchError=err.message;UI.results=[]}finally{if(serial===searchSerial){UI.searchLoading=false;render()}}
}
function queueSearch(){clearTimeout(searchClock);searchClock=setTimeout(doSearch,360)}
function normalizeImported(raw){
  if(!raw||Number(raw.version)>(globalThis.rv3?4:3)||!Array.isArray(raw.entries)||!Array.isArray(raw.collections))throw new Error('El archivo no contiene una biblioteca RViw válida.');
  if(raw.entries.length>25000||raw.collections.length>5000)throw new Error('El archivo supera el límite admitido.');
  const entries=raw.entries.filter(e=>e&&typeof e.title==='string'&&['tv','movie'].includes(e.type)).map(e=>({
    id:String(e.id||uuid()),tmdbId:Number.isInteger(Number(e.tmdbId))&&e.tmdbId?Number(e.tmdbId):null,type:e.type,...(e.type==='tv'&&globalThis.rv34?rv34.importFields(e):{}),title:e.title.slice(0,300),originalTitle:String(e.originalTitle||'').slice(0,300),year:String(e.year||'').slice(0,12),releaseDate:String(e.releaseDate||''),poster:validImg(e.poster)?e.poster:'',backdrop:validImg(e.backdrop)?e.backdrop:'',overview:String(e.overview||'').slice(0,20000),genres:Array.isArray(e.genres)?e.genres.map(String).slice(0,25):[],runtime:Number(e.runtime)||null,seasons:Array.isArray(e.seasons)?e.seasons.slice(0,300):[],seasonRatings:e.seasonRatings&&typeof e.seasonRatings==='object'?e.seasonRatings:{},rating:Number.isFinite(Number(e.rating))&&e.rating!==null&&e.rating!==''&&Number(e.rating)>=0&&Number(e.rating)<=10?Number(e.rating):null,firstImpression:e.firstImpression===true,...(e.type==='tv'&&e.firstImpression&&rv225StoredRating(e.firstImpressionAtMark)!==null?{firstImpressionAtMark:rv225StoredRating(e.firstImpressionAtMark)}:{}),firstImpressionRating:rv225StoredRating(e.firstImpressionRating),badges:Math.max(0,Math.min(5,Number(e.badges)||0)),posterView:posterView(e),posterCustomized:e.posterCustomized===true,watched:!!e.watched,...(e.declaredSeen===true?{declaredSeen:true}:{}),pending:!!e.pending,watchedAt:e.watchedAt||null,watchCount:Math.max(0,Math.floor(Number(e.watchCount)||0)),viewings:Array.isArray(e.viewings)?e.viewings.filter(x=>typeof x==='string').slice(0,30000):[],...(e.type==='tv'&&e.episodeViewings!=null?{episodeViewings:rv233ValidateViews(e.episodeViewings)}:{}),reviews:cleanReviews(e.reviews),createdAt:e.createdAt||ISO(),updatedAt:e.updatedAt||ISO(),meritFixed:cleanMeritFixed(e.meritFixed),meritCustom:cleanMeritCustom(e.meritCustom),meritOrder:Array.isArray(e.meritOrder)?e.meritOrder.map(String).slice(0,10):[],featuredCharacters:Array.isArray(e.featuredCharacters)?e.featuredCharacters.map(String):[],featuredExtra:rv226Extra(e.featuredExtra)}));
  const ids=new Set(entries.map(e=>e.id));
  const collections=raw.collections.filter(c=>c&&typeof c.name==='string').map(c=>({id:String(c.id||uuid()),name:c.name.slice(0,300),kind:['saga','trilogy','universe','custom'].includes(c.kind)?c.kind:'custom',mediaType:['movie','tv','mixed'].includes(c.mediaType)?c.mediaType:null,parentId:c.parentId?String(c.parentId):null,badges:Math.max(0,Math.min(5,Number(c.badges)||0)),description:String(c.description||'').slice(0,5000),cover:validImg(c.cover)?c.cover:'',coverView:collectionCoverView(c),featuredCharacters:Array.isArray(c.featuredCharacters)?c.featuredCharacters.map(String):[],slots:Array.isArray(c.slots)?c.slots.slice(0,1000).map(s=>({id:String(s.id||uuid()),entryId:s.type!=='separator'&&ids.has(s.entryId)?s.entryId:null,title:String(s.title||'').slice(0,300),type:s.type==='separator'?'separator':s.type==='tv'?'tv':'movie',note:String(s.note||'').slice(0,300),...(s.type==='separator'?{includeInAverage:s.includeInAverage!==false}:{})})):[]}));
  const colIds=new Set(collections.map(c=>c.id));collections.forEach(c=>{if(!colIds.has(c.parentId)||c.id===c.parentId)c.parentId=null});
  entries.forEach(e=>{if(hasScore(e))e.watched=true;
    if(e.firstImpressionRating!==null||(e.firstImpression&&rv231ImpressionScore(e)===null))rv231ClearMark(e);
    if(e.watched)e.pending=false});
  const rawChars=Array.isArray(raw.characters)?raw.characters:[];
  const rv233Works=new Map(entries.map(e=>[e.id,e]));
  const characters=rawChars.slice(0,25000).filter(c=>c&&typeof c.name==='string').map(c=>({
    id:String(c.id||uuid()),name:String(c.name).slice(0,180),actorName:String(c.actorName||'').slice(0,180),actorId:Number(c.actorId)||null,
    roleKey:String(c.roleKey||'').slice(0,180),poster:validImg(c.poster)?c.poster:'',tmdbProfile:validImg(c.tmdbProfile)?c.tmdbProfile:'',
    ...(c.screenCredits!=null?{screenCredits:rv233CleanCredits(c.screenCredits,rv233Works)}:{}),...rv221NormalizeVisuals(c,ids),posterView:posterView(c),...(c.bubbleView&&typeof c.bubbleView==='object'?{bubbleView:posterView({posterView:c.bubbleView})}:{}),vis:rvLevel(c.vis??1),generalOverride:rv214LegacyOverride(c),interpretations:rvCleanInterpretations(c.interpretations),manualActorKey:typeof c.manualActorKey==='string'?c.manualActorKey:null,starred:c.starred===true,qualityCustom:cleanCharacterCustom(c.qualityCustom),qualities:cleanCharacterSelected(c),qualityOverride:rv228QualityManual(c),workQualities:rv228CleanWorkQualities(c.workQualities),
    appearances:Array.isArray(c.appearances)?[...new Set(c.appearances.filter(id=>ids.has(id)))]:[],updatedAt:c.updatedAt||ISO()
  }));
  characters.forEach(rv224PreferPersonal);
  const charIds=new Set(characters.map(c=>c.id));
  entries.forEach(e=>{e.featuredCharacters=[...new Set((e.featuredCharacters||[]).filter(id=>charIds.has(id)))];e.featuredExtra=Math.max(rv226Extra(e.featuredExtra),e.featuredCharacters.length-5)});
  collections.forEach(c=>{c.featuredCharacters=(c.featuredCharacters||[]).filter(id=>charIds.has(id))});
  const characterOrder=Array.isArray(raw.characterOrder)?raw.characterOrder.filter(id=>charIds.has(id)):[];
  return {version:3,entries,collections,characters,characterOrder,characterManualOrder:raw.characterManualOrder===true,...rvNormalizeTops(raw),settings:{...store.settings,demo:false}};
}
function readImage(file){return new Promise((resolve,reject)=>{
  if(!file||!['image/png','image/jpeg','image/webp'].includes(file.type))return reject(new Error('Selecciona PNG, JPG o WebP.'));
  if(file.size>12*1024*1024)return reject(new Error('La imagen no debe superar 12 MB.'));
  const reader=new FileReader();reader.onerror=()=>reject(new Error('No se pudo leer la imagen.'));
  reader.onload=()=>{const im=new Image();im.onerror=()=>reject(new Error('Imagen dañada.'));im.onload=()=>{
    const size=640,scale=Math.min(1,size/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*scale));c.height=Math.max(1,Math.round(im.height*scale));c.getContext('2d').drawImage(im,0,0,c.width,c.height);resolve(c.toDataURL('image/webp',.84))
  };im.src=reader.result};reader.readAsDataURL(file)
})}

const MERITS=[
 {id:'ost',name:'Banda sonora',icon:'music',color:'#c9aaff',description:'Música o canciones especialmente memorables.'},
 {id:'acting',name:'Interpretación',icon:'drama',color:'#d9b4fa',description:'Actuaciones sobresalientes.'},
 {id:'comedy',name:'Comedia',icon:'laugh',color:'#f5d48f',description:'Humor que destaca especialmente.'},
 {id:'script',name:'Guion',icon:'brain',color:'#9bcaf2',description:'Historia, diálogos y giros excepcionales.'},
 {id:'visual',name:'Visual',icon:'aperture',color:'#e5aad8',description:'Fotografía, animación, efectos y dirección artística.'},
 {id:'emotion',name:'Valor emocional',icon:'heart',color:'#f6a7b3',description:'Conexión personal, nostalgia y recuerdos.'}
];
const MERIT_IDS=new Set(MERITS.map(m=>m.id));
const QUALITIES=[
 ['charisma','Carisma','crown'],['evolution','Evolución','arrow'],['sentiment','Valor sentimental','heart'],
 ['intelligence','Inteligencia','brain'],['complexity','Complejidad','layers'],['antagonism','Antagonismo','flame'],
 ['humor','Humor','laugh'],['loyalty','Lealtad','shield'],['presence','Presencia','star'],
 ['dialogue','Diálogos','edit'],['design','Diseño','palette'],['acting','Interpretación','drama'],
 ['bravery','Valentía','trophy'],['originality','Originalidad','award'],
 ['determination','Determinación','trophy'],['sacrifice','Sacrificio','heart'],['leadership','Liderazgo','crown'],
 ['redemption','Redención','check'],['mystery','Misterio','eye'],['cunning','Astucia','brain']
].map(([id,name,icon])=>({id,name,icon}));
const QUALITY_IDS=new Set(QUALITIES.map(q=>q.id));
const QUALITY_META={
 charisma:{color:'#f1bc78',description:'Personalidad y encanto que hacen destacar al personaje.'},
 evolution:{color:'#9ccff6',description:'Desarrollo y transformación del personaje a lo largo de su historia.'},
 sentiment:{color:'#ff9cb9',description:'Cariño especial, nostalgia o conexión personal con el personaje.'},
 intelligence:{color:'#82c9ff',description:'Ingenio, deducción y capacidad de resolver situaciones complejas.'},
 complexity:{color:'#c4acff',description:'Profundidad, matices y contradicciones del personaje.'},
 antagonism:{color:'#f2a09c',description:'Un rival o antagonista que destaca por su papel en la historia.'},
 humor:{color:'#ffda85',description:'Momentos y personalidad especialmente divertidos.'},
 loyalty:{color:'#9de5bd',description:'Fidelidad a sus ideales, amistades o compromisos.'},
 presence:{color:'#f7cb8d',description:'Capacidad de captar la atención cada vez que aparece.'},
 dialogue:{color:'#99d8e8',description:'Frases, conversaciones o discursos memorables.'},
 design:{color:'#f4acd8',description:'Estilo, apariencia y diseño visual del personaje.'},
 acting:{color:'#d6aeff',description:'La interpretación que da vida al personaje.'},
 bravery:{color:'#f3b689',description:'Coraje y determinación ante situaciones difíciles.'},
 originality:{color:'#b7e0ff',description:'Identidad y rasgos especialmente originales.'},
 determination:{color:'#f2bc89',description:'Perseverancia para lograr sus objetivos.'},
 sacrifice:{color:'#e7a6b9',description:'Lo que está dispuesto a perder por otros o por una causa.'},
 leadership:{color:'#e6c47b',description:'Capacidad de guiar e inspirar a los demás.'},
 redemption:{color:'#9cdbc0',description:'Su esfuerzo por cambiar y reparar sus errores.'},
 mystery:{color:'#b8a0eb',description:'Intriga y preguntas que despierta su historia.'},
 cunning:{color:'#91c4e8',description:'Ingenio para improvisar y superar dificultades.'}
};

// 2.19 — Actor qualities describe the interpreter, not the role.
const RV219_ACTOR_QUALITIES=[
 ['actor-versatility','Versatilidad','shuffle','#b6a6f5','Capacidad de interpretar personajes muy diferentes.'],
 ['actor-expressiveness','Expresividad','eye','#eba4c4','Transmitir emociones mediante gestos y miradas.'],
 ['actor-transformation','Transformación','layers','#b9a3ef','Capacidad de cambiar física o psicológicamente entre papeles.'],
 ['actor-naturalness','Naturalidad','heart','#a5dabb','Interpretaciones que resultan auténticas.'],
 ['actor-presence','Presencia escénica','star','#f4ca8c','Capacidad de dominar una escena.'],
 ['actor-intensity','Intensidad','flame','#f1a29a','Fuerza emocional de sus interpretaciones.'],
 ['actor-emotional-range','Rango emocional','drama','#d5aff7','Capacidad de representar emociones muy diversas.'],
 ['actor-characterization','Caracterización','palette','#e9b1db','Capacidad de dar una identidad propia a cada personaje.'],
 ['actor-chemistry','Química','heart','#e7b2c2','Conexión interpretativa con otros actores.'],
 ['actor-dedication','Dedicación','trophy','#efb989','Compromiso y preparación para sus papeles.'],
 ['actor-consistency','Consistencia','check','#a5d9c4','Mantener un nivel interpretativo elevado en distintas obras.'],
 ['actor-charisma','Carisma','crown','#f1bc78','Capacidad de cautivar al espectador.']
].map(([id,name,icon,color,description])=>({id,name,icon,color,description}));
const RV219_ACTOR_IDS=new Set(RV219_ACTOR_QUALITIES.map(q=>q.id));
function rv219FixedQuality(id,actor=false){return (actor?RV219_ACTOR_QUALITIES.find(q=>q.id===id):null)|| (QUALITY_IDS.has(id)?{...QUALITIES.find(q=>q.id===id),...QUALITY_META[id]}:null);}
function rv219FamilyLabel(f){return f==='merit'?'Vis de Mérito':f==='actor-quality'?'Cualidades de intérpretes':'Cualidades de personajes';}

function badgeDragHandle(){return `<span class="badge-drag-handle" role="button" tabindex="0" aria-label="Arrastrar para cambiar el orden" title="Arrastra para ordenar">⋮⋮</span>`}
function qualityList(c,sortable=true,showDescription=sortable,actor=false){
 const custom=cleanCharacterCustom(c.qualityCustom);
 const list=(c.qualities||[]).map(id=>{
   const standard=rv219FixedQuality(id,actor);
   if(standard)return standard;
   const own=custom.find(q=>'custom:'+q.id===id);
   return own?{...own,id:'custom:'+own.id,icon:own.iconValue||'award'}:null;
 }).filter(Boolean);
 return list.length?`<span class="character-quality-list" ${sortable?`data-badge-list="quality" data-badge-owner="${esc(c.id)}" ${c._qualityWork?`data-badge-work="${esc(c._qualityWork)}"`:''}`:''}>${list.map(q=>`<span class="character-quality-badge badge-order-item" data-badge-key="${esc(q.id)}" tabindex="0" style="--quality-color:${q.color};${rv29Contrast(q.color)}" title="${esc(q.description||q.name)}" aria-label="${esc(q.name)}: ${esc(q.description||q.name)}">${q.iconType==='emoji'?`<span class="quality-custom-emoji" aria-hidden="true">${esc(q.iconValue)}</span>`:svg(q.icon,17)}<span>${esc(q.name)}</span>${sortable?badgeDragHandle():''}${showDescription?`<span class="quality-description">${esc(q.description||q.name)}</span>`:''}</span>`).join('')}</span>`:'';
}
function cleanCharacterCustom(value){
 if(!Array.isArray(value))return [];
 const seenIds=new Set();
 return value.filter(q=>q&&typeof q.name==='string'&&q.name.trim()).map(q=>{
   const id=typeof q.id==='string'&&/^[\w-]{3,100}$/.test(q.id)?q.id:uuid();
   const iconType=q.iconType==='emoji'&&oneEmoji(q.iconValue)?'emoji':'svg';
   return {id,distinctionId:rvDistId(q.distinctionId),name:String(q.name).trim().slice(0,36),description:String(q.description||'').trim().slice(0,250),iconType,iconValue:iconType==='emoji'?oneEmoji(q.iconValue):CUSTOM_SVG_ICONS.includes(q.iconValue)?q.iconValue:'award',color:/^#[a-fA-F0-9]{6}$/.test(q.color||'')?q.color:'#c8a7f6'};
 }).filter(q=>{if(seenIds.has(q.id))return false;seenIds.add(q.id);return true});
}
function cleanCharacterSelected(c,actor=false){
 const valid=new Set([...QUALITY_IDS,...(actor?RV219_ACTOR_IDS:[]),...cleanCharacterCustom(c.qualityCustom).map(q=>'custom:'+q.id)]);
 return Array.isArray(c.qualities)?[...new Set(c.qualities.filter(id=>valid.has(id)))]:[];
}

// 2.28 — Cualidades por obra y perfil global. Nunca se trasladan asignaciones antiguas.
function rv228QualityManual(c){
 return typeof c.qualityOverride==='boolean'?c.qualityOverride:cleanCharacterSelected(c).length>0||cleanCharacterCustom(c.qualityCustom).length>0;
}
function rv228CleanWorkQualities(a){
 const seen=new Set();
 return (Array.isArray(a)?a:[]).filter(x=>x&&typeof x.entryId==='string'&&x.entryId&&!seen.has(x.entryId)&&seen.add(x.entryId)).map(x=>({entryId:x.entryId,qualityCustom:cleanCharacterCustom(x.qualityCustom),qualities:cleanCharacterSelected(x)}));
}
function rv228WorkQuality(c,entryId){return (c.workQualities||[]).find(x=>x.entryId===entryId)||{entryId,qualityCustom:[],qualities:[]};}
function rv228BestQualityWork(c){
 // Same ordering as the positive, visible appearances. An equal score uses the first appearance.
 return rv215Appearances(c)[0]?.e||null;
}
function rv228GlobalQuality(c){
 if(rv228QualityManual(c))return c;
 const e=rv228BestQualityWork(c),q=rv228WorkQuality(c,e?.id);
 return {...c,qualities:q.qualities,qualityCustom:q.qualityCustom};
}
function rv228QualityView(c,workId=null){
 if(!workId)return rv228GlobalQuality(c);
 const q=rv228WorkQuality(c,workId);
 return {...c,qualities:q.qualities,qualityCustom:q.qualityCustom,_qualityWork:workId};
}
function rv228QualityEdit(c,workId=null){
 if(workId){
  if(!byId(workId))return null;
  c.workQualities??=[];
  let q=c.workQualities.find(x=>x.entryId===workId);
  if(!q){q={entryId:workId,qualities:[],qualityCustom:[]};c.workQualities.push(q);}
  c.appearances=[...new Set([...(c.appearances||[]),workId])];
  return q;
 }
 if(!rv228QualityManual(c)){
  const q=rv228GlobalQuality(c);
  c.qualities=[...(q.qualities||[])];c.qualityCustom=structuredClone(q.qualityCustom||[]);
 }
 c.qualityOverride=true;
 return c;
}
function rv228ResetQuality(c){c.qualityOverride=false;c.qualities=[];c.qualityCustom=[];}
function rv228QualityHeading(c,work){
 if(work)return `<div class="rv228-quality-scope"><strong>${esc(work.title)}</strong><span>Solo esta obra${work.type==='tv'?' · Todas sus temporadas':''}</span></div>`;
 const manual=rv228QualityManual(c),best=rv228BestQualityWork(c);
 return `<div class="rv228-quality-scope"><strong>${manual?'Personalización global':best?'De la mejor aparición':'Global · Sin aparición valorada'}</strong><span>${manual?'Independiente de las obras':best?esc(best.title):'Puedes asignar cualidades aquí'}</span>${manual?`<button type="button" class="btn small outline" data-action="rv228-auto-quality">Usar mejor aparición</button>`:''}</div>`;
}

function cleanReviews(value){
 if(!Array.isArray(value))return [];
 const seenIds=new Set();
 return value.filter(r=>r&&typeof r==='object').map((r,i)=>{
   const id=typeof r.id==='string'&&/^[\w-]{3,100}$/.test(r.id)?r.id:uuid();
   const date=typeof r.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(r.date)?r.date:(typeof r.createdAt==='string'?r.createdAt.slice(0,10):ISO().slice(0,10));
   const score=r.rating===null||r.rating===''||r.rating===undefined?null:Number(r.rating);
   return {id,kind:r.kind==='initial'?'initial':'later',date,text:String(r.text||'').slice(0,20000),rating:Number.isFinite(score)&&score>=0&&score<=10&&Number.isInteger(score*10)?score:null,badges:Math.min(5,Math.max(0,Math.floor(Number(r.badges)||0))),createdAt:typeof r.createdAt==='string'?r.createdAt:ISO(),updatedAt:typeof r.updatedAt==='string'?r.updatedAt:ISO()};
 }).filter(r=>{if(seenIds.has(r.id))return false;seenIds.add(r.id);return true});
}
const localDate = () => {const d=new Date(),f=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${f(d.getMonth()+1)}-${f(d.getDate())}`};
const niceReviewDate = date => {const d=new Date((date||localDate())+'T12:00:00');return Number.isNaN(d.getTime())?date:d.toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'})};
const characterStar = c => c.starred===true?`<span class="character-name-star" role="img" aria-label="Distinción especial" title="Estrella especial">★</span>`:'';
function cleanMeritFixed(value){return Array.isArray(value)?[...new Set(value.filter(v=>MERIT_IDS.has(v)))].slice(0,3):[]}
const CUSTOM_SVG_ICONS=['award','star','heart','music','drama','brain','laugh','aperture','flame','crown','shield','palette','trophy','vis','layers','film','eye','clock','check','edit'];
const CUSTOM_EMOJI_CHOICES=['🎬','🎭','🎵','🎼','🎨','💜','❤️','🧠','✨','⭐','🏆','🥇','👑','🔥','💎','🌟','🦖','🪄','🦸','🕵️','⚔️','🚀','🌌','🌹','🦋','🌙','☀️','🎯','💡','🥹','😂','🍿'];
function oneEmoji(value){
 const text=String(value||'').trim();if(!text||text.length>24)return '';
 const parts=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter('es',{granularity:'grapheme'}).segment(text)].map(x=>x.segment):Array.from(text);
 if(parts.length!==1||!(/[\p{Extended_Pictographic}\p{Regional_Indicator}]/u.test(text)||/^[#*0-9]\uFE0F?\u20E3$/u.test(text)))return '';
 return text;
}
function cleanMeritCustom(value){return Array.isArray(value)?value.slice(0,4).filter(v=>v&&typeof v.name==='string'&&v.name.trim()).map(v=>({id:typeof v.id==='string'&&/^[\w-]{3,100}$/.test(v.id)?v.id:uuid(),distinctionId:rvDistId(v.distinctionId),color:rvDistColor(v.color,'#e7b3ff'),name:String(v.name).trim().slice(0,24),description:String(v.description||'').trim().slice(0,200),iconType:v.iconType==='emoji'&&oneEmoji(v.iconValue)?'emoji':v.iconType==='svg'&&CUSTOM_SVG_ICONS.includes(v.iconValue)?'svg':'default',iconValue:v.iconType==='emoji'?oneEmoji(v.iconValue):v.iconType==='svg'&&CUSTOM_SVG_ICONS.includes(v.iconValue)?v.iconValue:''})):[]}
function meritCapacity(fixed){return 3-fixed.length+(fixed.length===3?1:0)}
function meritIconMarkup(m,size=20){return m.iconType==='emoji'&&oneEmoji(m.iconValue)?`<span class="merit-emoji" aria-hidden="true">${esc(m.iconValue)}</span>`:svg(m.iconType==='svg'&&CUSTOM_SVG_ICONS.includes(m.iconValue)?m.iconValue:(m.icon||'award'),size)}
function orderedMerits(e){
 const fixed=cleanMeritFixed(e?.meritFixed),custom=cleanMeritCustom(e?.meritCustom);
 const choices=[...fixed.map(id=>{const m=MERITS.find(x=>x.id===id);return {...m,key:'fixed:'+id}}),...custom.map(m=>({...m,key:'custom:'+m.id,icon:'award',color:m.color||'#e7b3ff'}))];
 const order=Array.isArray(e?.meritOrder)?e.meritOrder:[];
 return choices.sort((a,b)=>{let x=order.indexOf(a.key),y=order.indexOf(b.key);return (x<0?1000+choices.indexOf(a):x)-(y<0?1000+choices.indexOf(b):y)});
}
function meritList(e,mode=false){
 const compact=mode===true,ranked=mode==='rank',card=mode==='card';
 const list=orderedMerits(e),sortable=!compact&&!card;
 return list.length?`<span class="merit-badges ${compact?'compact':''} ${ranked?'ranked':''} ${card?'card':''}" ${sortable?`data-badge-list="merit" data-badge-owner="${esc(e.id)}"`:''}>${list.map(m=>`<span class="merit-chip badge-order-item" data-badge-key="${esc(m.key)}" tabindex="0" style="--merit-color:${m.color};${rv29Contrast(m.color)}" title="${esc(m.description||'Sin descripción')}" aria-label="${esc(m.name)}: ${esc(m.description||'Sin descripción')}">${meritIconMarkup(m,compact?15:card?16:ranked?18:22)}${!compact?`<span class="merit-chip-name">${esc(m.name)}</span>`:''}${sortable?badgeDragHandle():''}<span class="merit-description">${esc(m.description||'Sin descripción')}</span></span>`).join('')}</span>`:'';
}
function meritIconPanel(index,m){
 const currType=m?.iconType||'default',currVal=m?.iconValue||'';
 const option=(type,value,label,markup)=>`<button type="button" class="merit-icon-option ${currType===type&&currVal===value?'selected':''}" data-action="choose-merit-icon" data-index="${index}" data-icon-type="${type}" data-icon-value="${esc(value)}" title="${esc(label)}" aria-label="${esc(label)}">${markup}</button>`;
 return `<div class="merit-icon-config"><span class="small-text">Icono del personalizado (opcional)</span><div class="merit-icon-bar"><button class="btn small outline merit-icon-toggle" type="button" data-action="toggle-merit-icon-panel" data-index="${index}"><span class="merit-icon-current">${meritIconMarkup(m||{icon:'award'},21)}</span> Elegir icono o emoji</button><span class="small-text">Sin elegir: medalla original</span></div><div class="merit-icon-palette" data-icon-panel="${index}" hidden><div class="merit-icon-grid">${option('default','','Medalla predeterminada',svg('award',23))}${CUSTOM_SVG_ICONS.filter(x=>x!=='award').map(x=>option('svg',x,x,svg(x,23))).join('')}</div><p class="small-text">Emojis</p><div class="merit-icon-grid">${CUSTOM_EMOJI_CHOICES.map(x=>option('emoji',x,x,`<span class="merit-emoji">${x}</span>`)).join('')}</div><label class="merit-emoji-label">O escribe cualquier emoji<input data-custom-emoji="${index}" type="text" placeholder="Ej.: 🦖" maxlength="24" autocomplete="off" aria-label="Emoji personalizado"></label><button type="button" class="btn small outline" data-action="apply-merit-emoji" data-index="${index}">Usar emoji escrito</button></div><input type="hidden" name="customIconType${index}" value="${esc(currType)}"><input type="hidden" name="customIconValue${index}" value="${esc(currVal)}"></div>`;
}
// 2.27 — assignment editor. Removing a merit is a draft until Save; its reusable original stays in the catalog.
function meritEditor(e){
 const fixed=cleanMeritFixed(e.meritFixed),custom=cleanMeritCustom(e.meritCustom);
 return `<form id="merits-form" data-entry-id="${esc(e.id)}" class="merits-editor"><div class="rv227-merit-head"><h3>Vis de Mérito fijos</h3><p class="small-text">Elige hasta 3 méritos. Con 3 fijos puedes añadir 1 personalizado.</p></div><div class="merit-choices">${MERITS.map(m=>`<label class="merit-choice" style="--merit-color:${m.color};${rv29Contrast(m.color)}"><input type="checkbox" name="fixed" value="${m.id}" ${fixed.includes(m.id)?'checked':''}>${svg(m.icon,20)}<span>${m.name}</span></label>`).join('')}</div><p id="merit-space-info" class="small-text"></p><div class="merit-order-editor"><h4>Orden de los méritos</h4><div id="merit-order-preview" class="merit-badges" data-badge-list="merit-editor" data-badge-owner="${esc(e.id)}"></div></div><div class="rv227-merit-head"><h3>Personalizados en esta obra</h3><button type="button" class="btn small primary" data-action="rv227-merit-add">+ Añadir personalizado</button></div><div class="merit-custom-fields rv227-merit-fields">${Array.from({length:4},(_,i)=>`<div class="merit-custom-row" data-custom-row="${i}" ${custom[i]?'':'hidden'}><div class="rv227-merit-row-head"><span class="rv227-merit-summary">Nuevo mérito</span><div class="actions"><button type="button" class="btn small outline" data-action="rv227-merit-edit" data-index="${i}" aria-expanded="false">Editar</button><button type="button" class="btn small danger" data-action="rv227-merit-remove" data-index="${i}">Quitar de la obra</button></div></div>${Object.entries({Id:custom[i]?.id||uuid(),Dist:custom[i]?.distinctionId,Name:custom[i]?.name,Description:custom[i]?.description,Color:custom[i]?.color,IconType:custom[i]?.iconType,IconValue:custom[i]?.iconValue}).map(([field,v])=>`<input type="hidden" name="custom${field}${i}" value="${esc(v||'')}">`).join('')}</div>`).join('')}</div><p class="small-text">Quitar de la obra conserva el original. Para borrarlo definitivamente, ve a Ajustes → Gestionar distinciones. Los cambios se aplican al guardar.</p><div class="actions"><button class="btn primary" type="submit">Guardar Vis de Mérito</button><button class="btn outline" type="button" data-action="return-detail">Cancelar</button></div></form>`;
}
function rv227MeritRows(form){return $$('[data-custom-row]',form).filter(row=>!row.hidden);}
function rv227MeritEdit(row,open){const body=$('.rv227-merit-fields-body',row),b=$('[data-action="rv227-merit-edit"]',row);body.hidden=!open;b.textContent=open?'Cerrar edición':'Editar';b.setAttribute('aria-expanded',String(open));}
function updateMeritForm(){const form=$('#merits-form');if(!form)return;
 const chosen=$$('input[name="fixed"]:checked',form),max=meritCapacity(chosen.map(x=>x.value)),rows=rv227MeritRows(form);
 $$('[data-custom-row]',form).forEach(row=>$$('input,textarea,button',row).forEach(el=>el.disabled=row.hidden));
 $('[data-action="rv227-merit-add"]',form).disabled=rows.length>=max;
 $('#merit-space-info').textContent=chosen.length+' fijos · '+rows.length+' de '+max+' personalizados'+(rows.length>max?' · Quita un mérito antes de guardar':'');
 updateMeritOrderPreview();
}
function rv227ClearMerit(row,form){
 const i=Number(row.dataset.customRow);
 rv218CloseCatalog();
 form.elements['customId'+i].value=uuid();
 form.elements['customDist'+i].value='';
 form.elements['customName'+i].value='';
 form.elements['customDescription'+i].value='';
 rvDistApply(form.elements['customDist'+i]);
 rv218SetColor(form,'customColor'+i,'#e7b3ff');
 form.elements['customIconType'+i].value='default';
 form.elements['customIconValue'+i].value='';
 $('[data-custom-emoji]',row).value='';
 $('.merit-icon-current',row).innerHTML=meritIconMarkup({iconType:'default',icon:'award'},21);
 $$('.merit-icon-option',row).forEach(b=>b.classList.toggle('selected',b.dataset.iconType==='default'));
 $('[data-icon-panel]',row).hidden=true;rv227MeritEdit(row,false);row.hidden=true;updateMeritForm();
}
function updateMeritOrderPreview(){
 const form=$('#merits-form'),preview=$('#merit-order-preview');if(!form||!preview)return;
 const fixed=$$('input[name="fixed"]:checked',form).map(x=>x.value),items=[];
 fixed.forEach(id=>{const m=MERITS.find(x=>x.id===id);if(m)items.push({...m,key:'fixed:'+id})});
 $$('[data-custom-row]',form).filter(row=>!row.hidden).forEach(row=>{
  const i=Number(row.dataset.customRow),name=row.querySelector(`[name="customName${i}"]`).value.trim();
  const iconType=row.querySelector(`[name="customIconType${i}"]`).value,iconValue=row.querySelector(`[name="customIconValue${i}"]`).value;
  const item={key:'custom:'+row.querySelector(`[name="customId${i}"]`).value,name,icon:'award',iconType,iconValue,color:rvDistColor(row.querySelector(`[name="customColor${i}"]`).value,'#e7b3ff')};
  const summary=$('.rv227-merit-summary',row);if(summary)summary.innerHTML=`<span class="merit-chip" style="--merit-color:${item.color};${rv29Contrast(item.color)}">${meritIconMarkup(item,19)}<span>${esc(name||'Nuevo mérito')}</span></span>`;
  if(name)items.push(item);
 });
 const preferred=Array.isArray(form._meritOrder)?form._meritOrder:(()=>{const e=byId(form.dataset.entryId);return Array.isArray(e?.meritOrder)?e.meritOrder:[]})();
 const keys=items.map(x=>x.key),order=[...preferred.filter(k=>keys.includes(k)),...keys.filter(k=>!preferred.includes(k))];
 form._meritOrder=order;
 preview.innerHTML=order.map(k=>{const m=items.find(x=>x.key===k);return `<span class="merit-chip badge-order-item" data-badge-key="${esc(k)}" style="--merit-color:${m.color};${rv29Contrast(m.color)}">${meritIconMarkup(m,19)}<span>${esc(m.name)}</span>${badgeDragHandle()}</span>`}).join('')||'<span class="small-text">Selecciona algún mérito para ordenarlo.</span>';
}
function rv226Extra(n){return Number.isSafeInteger(Number(n))?Math.max(0,Number(n)):0;}
function rv226Limit(e){return Math.max(5+rv226Extra(e.featuredExtra),(e.featuredCharacters||[]).length);}
function spotlightMarkup(owner,isCollection=false,personal=false){
 const list=[...new Set(owner.featuredCharacters||[])].map(characterById).filter(Boolean);
 // Si no se eligieron destacados, se puede consultar el reparto valorado sin editar la selección.
 if(!isCollection&&owner.type==='tv'&&!list.length&&owner.id){
   for(const c of store.characters)if(c.interpretations?.some(x=>x.entryId===owner.id&&x.vis>0))list.push(c);
 }
 const cap=isCollection||personal||!owner.featuredCharacters?.length&&list.length?'':`<span class="small-text">${list.length}/${rv226Limit(owner)}</span>`;
 return `<section class="spotlight-section"><div class="spotlight-header"><h3>${list.length&&!owner.featuredCharacters?.length?'Personajes valorados':'Personajes destacados'}</h3>${cap}<button class="btn small outline" data-action="manage-characters" data-kind="${isCollection?'collection':'entry'}" data-id="${esc(owner.id)}">${svg('plus',15)} ${list.length?'Gestionar':'Añadir'}</button></div>${list.length?`<div class="spotlight-list ${list.length>5?'rv226-expanded':''}">${list.map(c=>characterTile(c,isCollection?null:owner)).join('')}</div>`:personal?'<p class="small-text">Sin personajes destacados.</p>':'<p class="small-text">Elige los personajes que quieras destacar; no es obligatorio completar los espacios.</p>'}</section>`;
}
function characterTile(c,work=null,overflow=false){const best=work?.type==='tv'&&globalThis.rv3&&!rv3.countsRow(c,work,null)?rv3.bestSeason(c,work):null;
 const photo=rv221AppearancePhoto(c,work?.id,best?.season??null);const vis=work?rvWorkVis(c,work.id):rv214CharacterVis(c);return `<button type="button" class="character-tile" data-action="open-character" data-id="${esc(c.id)}" ${overflow?'data-rv228-overflow="true"':''} ${work?`data-work="${esc(work.id)}"`:""}><span class="character-photo ${work?`rv211-character-orb ${c.starred?'rv211-orb-starred':''}`:''}">${work?'<span class="rv211-orb-photo">':''}${validImg(photo.poster)?poster({...photo,title:c.name,...(work?{posterView:rvBubbleView(photo)}:{})}):svg('drama',30)}${work?'</span>':''}${work&&c.starred?'<span class="rv211-orb-star" aria-label="Estrella">★</span>':''}</span><strong>${esc(c.name)}</strong><span class="small-text">${esc(c.actorName||'Ficha personal')}</span><span class="character-mini-vis">${globalThis.rv3?.live()&&!work?rv3.compact(c):work&&globalThis.rvCinema?rvCinema.vis(c,work,vis):vis?rvVis(vis):'<span class="small-text">Sin valorar</span>'}</span></button>`}
function reviewSection(e,personal=false){
 const reviews=cleanReviews(e.reviews);
 const sorted=[...reviews].sort((a,b)=>(a.kind==='initial'?0:1)-(b.kind==='initial'?0:1)||a.date.localeCompare(b.date)||a.createdAt.localeCompare(b.createdAt));
 return `<section class="rv1-reviews"><div class="spotlight-header"><h3>${e.type==='tv'?'Serie':'Película'}</h3><button class="btn small outline" data-action="add-review">${svg('plus',15)} ${reviews.length?'Añadir reseña':'Escribir primera reseña'}</button></div>
 ${reviews.length?`${personal?'':'<p class="small-text review-intro">Un historial de tus impresiones. Estas notas no alteran la valoración oficial ni el Top.</p>'}<div class="review-history">${sorted.map((r,i)=>`<article class="review-entry"><div class="review-entry-heading"><div><span class="review-category">${r.kind==='initial'?'Primera reseña':'Nueva reproducción'}</span><time datetime="${esc(r.date)}">${esc(niceReviewDate(r.date))}</time></div><div class="review-entry-actions"><button class="btn small ghost" data-action="edit-review" data-id="${esc(r.id)}">Editar</button><button class="btn small ghost review-delete" data-action="delete-review" data-id="${esc(r.id)}" aria-label="Eliminar reseña">${svg('edit',13)} Eliminar</button></div></div>${r.rating!==null||r.badges?`<div class="review-score-line">${r.rating!==null?`<span class="review-score score-tone-${scoreTone(r.rating)}">${decimal(r.rating)}</span>`:''}${badges(r.badges)}</div>`:''}<p class="review-text">${r.text.trim()?esc(r.text):'<span class="small-text">Sin comentario escrito.</span>'}</p></article>`).join('')}</div>`:personal?`<p class="small-text">${e.type==='tv'?'Aún no has escrito una reseña general de la serie.':'Aún no has escrito una reseña de esta película.'}</p>`:'<p class="small-text">Todavía no has escrito ninguna reseña. Guarda lo que te hizo sentir esta historia, y añade más cuando vuelvas a verla.</p>'}</section>`;
}
function reviewForm(e,r=null){
 const first=!r&&!(e.reviews||[]).length;
 const initial=first||r?.kind==='initial';
 const value=initial?(r?r.rating:(hasScore(e)?Number(e.rating):null)):(r?.rating??null);
 const vis=initial?(r?.badges??(Number(e.badges)||0)):(r?.badges??0);
 const info=initial?`<div class="review-snapshot">${svg('star',17)} <span>Esta primera reseña conservará una copia de la nota y los Vis que tenía la obra en ese momento. Las futuras modificaciones de la nota oficial no cambiarán este recuerdo.</span></div>`:`<p class="small-text">Puedes escribir una reseña y, si quieres, darle una nota y Vis propios. La valoración oficial no cambiará.</p>`;
 const score=initial?`<div class="review-original-rating"><span>Nota registrada</span><strong>${value===null?'Sin nota':decimal(value)}</strong><span>${vis} Vis</span></div>`:`<div class="two-fields"><label class="field">Nota de esta revisión<select name="rating">${ratingOptions(value)}</select></label><label class="field">Vis de esta revisión<select name="badges">${Array.from({length:6},(_,i)=>`<option value="${i}" ${i===vis?'selected':''}>${i} Vis</option>`).join('')}</select></label></div>`;
 return `<form id="review-form" data-entry="${esc(e.id)}" data-review="${esc(r?.id||'')}" class="review-form"><div class="field"><label>Fecha de reproducción<input name="date" type="date" required value="${esc(r?.date||localDate())}"></label></div>${info}${score}<label class="field">Tu reseña<textarea name="text" rows="7" maxlength="20000" placeholder="¿Qué pensaste, qué te gustó o qué te hizo sentir?">${esc(r?.text||'')}</textarea></label><div class="actions"><button class="btn primary" type="submit">${svg('check',16)} Guardar reseña</button><button class="btn ghost" type="button" data-action="review-back">Cancelar</button></div></form>`;
}
// Season ratings are an independent, derived view; never overwrite the official rating.
function rv27SeasonRows(e){
 if(e?.type!=='tv')return [];
 const rows=new Map();
 for(const item of Array.isArray(e.seasons)?e.seasons:[]){const n=Number(item?.number??item?.season_number);if(Number.isInteger(n)&&n>=1&&!rows.has(n))rows.set(n,{number:n,episodes:Number(item.episodes??item.episode_count)||0});}
 const ratings=e.seasonRatings&&typeof e.seasonRatings==='object'?e.seasonRatings:{};
 // Preserve older imported ratings even if season metadata is missing.
 for(const key of Object.keys(ratings)){const n=Number(key);if(Number.isInteger(n)&&n>=1&&!rows.has(n))rows.set(n,{number:n,episodes:0});}
 for(const v of rv233Views(e))if(!rows.has(v.season))rows.set(v.season,{number:v.season,episodes:0});
 return [...rows.values()].sort((a,b)=>a.number-b.number).map(row=>{const raw=ratings[row.number],n=Number(raw);return {...row,rating:raw!==null&&raw!==undefined&&raw!==''&&(typeof raw==='number'||typeof raw==='string'&&raw.trim()!=='')&&Number.isFinite(n)&&n>=0&&n<=10?n:null};});
}
function rv27SeasonAverage(e){return rv231Series(e)?.average??null}
function rv27AverageMarkup(e){const avg=rv27SeasonAverage(e);return avg===null?'':`<span class="rv27-season-average"><span class="rv27-score-label">Promedio de temporadas</span><strong class="score-tone-${scoreTone(avg)}">${rv231Short(avg)}</strong></span>`;}

// RViw 2.30 · Las anotaciones opcionales viven en la temporada, junto a sus metadatos.
// Se conservan en copias v3. Abrir una ficha no crea temporadas ni valoraciones.
const rv230Limit=9999;
function rv230SeasonIndex(e,number){
 return (e.seasons||[]).findIndex(s=>Number(s?.number??s?.season_number)===number);
}
function rv230Chapters(e,number,season=e.seasons?.[rv230SeasonIndex(e,number)]){
 const total=Number(season?.episodes??season?.episode_count);
 const notes={};
 for(const [key,item] of Object.entries(season?.episodeReviews||{})){
   if(!/^[1-9]\d{0,3}$/.test(key)||!item||typeof item!=='object')continue;
   const rating=rv225StoredRating(item.rating), review=typeof item.review==='string'?item.review:'';
   if(rating!==null||review.trim())notes[key]={rating,review};
 }
 const last=rv230Last(notes);
 return {total:Number.isInteger(total)&&total>0&&total<=rv230Limit?Math.max(total,last):0,notes};
}
function rv230Last(notes){return Number(Object.keys(notes).at(-1))||0}
function rv230Summary({notes,total}){
 const scored=Object.values(notes).filter(hasScore), count=scored.length, average=rv231Mean(scored.map(x=>x.rating));
 const display=rv231Short(average);
 return {count,average,display,progress:total?`${count}/${total}`:String(count)};
}

// 2.31 · Proyección de lectura. Las medias nunca se escriben en rating o seasonRatings.
function rv231Mean(values){
 if(!values.length)return null;
 // Suma compensada para no encadenar redondeos entre capítulos y temporadas.
 let sum=0,lost=0;
 for(const value of values){const next=value-lost,x=sum+next;lost=(x-sum)-next;sum=x}
 return sum/values.length;
}
function rv231Rounded(n,digits=1){
 if(n==null)return null;
 const scale=10**digits,x=n*scale;
 return Math.round(x+Number.EPSILON*Math.max(1,x)*3)/scale;
}
function rv231Exact(n){
 return n==null?'—':rv231Rounded(n,2).toFixed(2).replace('.',',');
}
function rv231Short(n){
 return n==null?'—':decimal(rv231Rounded(n));
}
function rv231Series(e){
 if(e?.type!=='tv')return null;
 const raw=new Map();
 for(const s of e.seasons||[]){
   const n=Number(s?.number??s?.season_number);
   if(!raw.has(n))raw.set(n,s);
 }
 const all=[],seen=new Map();
 for(const v of rv233Views(e)){
   if((v.run||1)!==(e.seriesRun||1))continue;
   if(!seen.has(v.season))seen.set(v.season,new Set());
   seen.get(v.season).add(v.episode);
 }
 const seasons=rv27SeasonRows(e).map(row=>{
   const source=raw.get(row.number)||{},chapters=rv230Chapters(e,row.number,source);
   const scores=Object.values(chapters.notes).filter(hasScore).map(x=>x.rating);
   for(const v of scores)all.push(v);
   const average=rv231Mean(scores),manual=row.rating,initial=rv225StoredRating(source.firstImpressionRating);
   const viewed=seen.get(row.number)||new Set();
   const last=[...viewed].reduce((n,x)=>Math.max(n,x),rv230Last(chapters.notes));
   return {...row,...chapters,viewed,average,count:scores.length,last,total:chapters.total?Math.max(chapters.total,last):0,
     effective:manual??average,derived:manual===null&&average!==null,
     firstImpression:(manual??average)!==null&&source.firstImpression===true&&initial===null,initial,
     firstImpressionAtMark:rv225StoredRating(source.firstImpressionAtMark),
     review:typeof source.review==='string'?source.review.slice(0,20000):'',
     badges:Math.min(5,Math.max(0,Math.trunc(Number(source.badges)||0)))};
 });
 const average=rv231Mean(seasons.map(s=>s.effective).filter(n=>n!==null));
 const episodes=rv231Mean(all),manual=scoreValue(e);
 return {seasons,average,episodes,count:all.length,effective:manual??average,derived:manual===null&&average!==null};
}
function rv231HasSeriesScore(e){return e?.type==='tv'&&rv231Series(e).effective!==null}
function rv231Library(e){return !!e.watched||!!rv233Views(e).length||rv231HasSeriesScore(e)}
function rv231Auto(e){return e?.type==='tv'&&!hasScore(e)?rv231Series(e).average:null}
// 2.31.1 · Una marca puede acompañar al promedio sin fijarlo como nota manual.
function rv231ImpressionScore(e){
 return scoreValue(e)??rv231Rounded(e?.derived?e.effective:rv231Auto(e));
}
function rv231FirstValue(e){
 return rv225StoredRating(e.firstImpressionAtMark)??rv231ImpressionScore(e);
}
function rv231ClearMark(e){
 e.firstImpression=false;
 delete e.firstImpressionAtMark;
}
function rv231ImpressionState(e){
 const {firstImpression,firstImpressionAtMark}=e;
 return ()=>{e.firstImpression=firstImpression;
   if(firstImpressionAtMark===undefined)delete e.firstImpressionAtMark;else e.firstImpressionAtMark=firstImpressionAtMark;
 };
}
function rv231DropEmptyMarks(e,season){
 if(!e.firstImpression&&!season.firstImpression)return;
 const series=rv231Series(e);
 if(e.firstImpression&&series.effective===null)rv231ClearMark(e);
 if(season.firstImpression){
   const n=Number(season.number??season.season_number);
   if(series.seasons.find(r=>r.number===n)?.effective==null)rv231ClearMark(season);
 }
}
function rv231Token(label='Promedio'){
 return `<span class="rv231-token">${label}</span>`;
}
function rv231Score(e,series){
 const value=series.derived?rv231Rounded(series.effective):series.effective;
 const tag=(series.derived?rv231Token():'')+(e.firstImpression&&value!==null?rv231Token(rv225ImpressionGlyph()+'Primera impresión'):'');
 return `<div class="rv1-score-line rv27-series-score rv231-series-line">
  <span class="rv27-general-wrap"><span class="rv27-score-label">General</span><span class="rv1-score-wrap">
   ${e.rating===10?'<span class="rv1-score-star" aria-label="Nota perfecta">★</span>':''}
   <span class="rv1-score score-tone-${scoreTone(value)}">${series.derived?rv231Short(value):fmtScore(e)}</span>
  </span></span>${tag}
  <span class="rv1-vis">${badges(e.badges)}<small>${Number(e.badges)||0} Vis</small></span>
 </div>`;
}
function rv231Small(e,auto){
 return auto===null?smallScore(e):`<span class="rv231-auto-score"><span class="media-score-number score-tone-${scoreTone(rv231Rounded(auto))}"><span>${rv231Short(auto)}</span>${rv224Impression(e)}</span>${rv231Token()}</span>`;
}
// La primera opción quita la elección personal. La sugerencia numérica se puede fijar explícitamente.
function rv231Options(value,average=null,allowAuto=true){
 const choices=Array.from({length:21},(_,i)=>i/2);
 for(const x of [value])if(x!=null&&!choices.includes(x))choices.push(x);
 const label=allowAuto&&average!==null?`Promedio · ${rv231Short(average)}`:'Sin puntuar';
 return `<option value="" ${value==null?'selected':''}>${label}</option>`+choices.sort((a,b)=>a-b).map(n=>
  `<option value="${n}" ${value===n?'selected':''}>${decimal(n)}</option>`).join('');
}
function rv231Reference(average,label){
 return average===null?'':`<span class="rv231-reference">${esc(label)} <b class="score-tone-${scoreTone(average)}">${rv231Short(average)}</b></span>`;
}
function rv231RowGrade(row){
 const value=row.derived?rv231Rounded(row.effective):row.effective;
 const tag=(row.derived?rv231Token():'')+(row.firstImpression?rv231Token(rv225ImpressionGlyph()+'<span>Primera impresión</span>'):'');
 const original=row.initial!==null?`<small class="rv231-history" title="Primera impresión conservada">${rv225ImpressionGlyph()}${decimal(row.initial)}</small>`:'';
 return `<span class="rv231-row-grade score-tone-${scoreTone(value)}"><b>${value===null?'—':row.derived?rv231Short(value):decimal(value)}</b>${tag}${original}</span>`;
}
function rv231Cell(row,n){
 const data=row.notes[n],rating=data?.rating??null;
 if(n>(row.total||row.last))return `<td class="rv231-void" aria-label="${row.total?'Sin capítulo':'Total sin definir'}"></td>`;
 const viewed=row.viewed?.has(n),review=!!data?.review.trim(),name=`Temporada ${row.number}, capítulo ${n}, ${rating===null?'sin puntuar':decimal(rating)}${viewed?', visto':', sin marcar como visto'}${review?', con reseña':''}`;
 return `<td><button type="button" data-action="episodes" data-season="${row.number}" data-episode-target="${n}" class="rv231-cell${viewed?' rv34-viewed':''} score-tone-${scoreTone(rating)}${review?' rv231-commented':''}" title="${esc(name)}" aria-label="${esc(name)}">${rating===null?'—':decimal(rating)}</button></td>`;
}
function rv231Table(series,page=0){
 const seasons=series.seasons;
 if(!seasons.length)return '';
 const single=seasons.length===1,combined=seasons.length<=4,used=seasons.some(s=>s.last>0||s.total>0);
 const max=used?seasons.reduce((m,s)=>Math.max(m,s.total||s.last),0):0;
 const length=Math.max(8,Math.min(80,Math.floor(2200/seasons.length)));
 const start=page*length+1,end=Math.min(start+length-1,max);
 let rows='';
 for(let n=start;n<=end;n++){
   rows+=`<tr><th scope="row">${single?'Capítulo':'Cap.'} ${n}</th>${seasons.map(s=>rv231Cell(s,n)).join('')}</tr>`;
 }
 const nav=max>length?`<div class="rv231-pager"><button type="button" data-action="grid-page" data-index="${page-1}" aria-label="Filas anteriores" ${page?'':'disabled'}>‹</button><span>${start}–${end} de ${max}</span><button type="button" data-action="grid-page" data-index="${page+1}" aria-label="Filas siguientes" ${end<max?'':'disabled'}>›</button></div>`:'';
 const top=seasons.map(s=>`<th scope="col"><button type="button" data-action="episodes" data-season="${s.number}" aria-label="Capítulos de la temporada ${s.number}" title="Ver capítulos de la temporada ${s.number}">${single?'Temporada ':'T'}${s.number}${svg('arrow',12)}</button>${combined?rv231RowGrade(s):''}</th>`).join('');
 return `<section class="rv231-grid${combined?' rv34-combined':''}${single?' rv231-single':''}${used?'':' rv231-only-seasons'}" style="--seasons:${seasons.length}" data-page-index="${page}" aria-label="Valoraciones de la serie">
    <div class="rv231-grid-head"><h3>${used?'Valoraciones por capítulo':'Temporadas'}</h3>${nav}</div>
    <div class="rv231-scroll" tabindex="0" role="region" aria-label="Notas por capítulo y temporada">
      <table class="rv231-matrix" aria-label="Valoraciones por temporada">
       <thead><tr><th scope="col">${single?(used?'Capítulo':'Nota'):'Temporada'}</th>${top}</tr>
       ${combined?'':`<tr><th scope="row">Nota</th>${seasons.map(s=>`<td>${rv231RowGrade(s)}</td>`).join('')}</tr>`}</thead>
       ${rows?`<tbody>${rows}</tbody>`:''}
      </table>
    </div>
 </section>`;
}
function rv231MoveGrid(index){
 const previous=$('.rv231-grid');
 if(!previous||!UI.detail||index<0)return;
 const x=$('.rv231-scroll',previous).scrollLeft;
 previous.outerHTML=rv231Table(rv231Series(rv230Source(UI.detail)),index);
 const el=$('.rv231-scroll');el.scrollLeft=x;el.focus({preventScroll:true});
}


function rv231EditSeason(row){
 const n=row.number,active=row.firstImpression,manual=row.rating,current=rv231ImpressionScore(row);
 const history=row.initial!==null?`<span class="rv231-preserved" title="Primera impresión conservada">${rv225ImpressionGlyph()}Primera impresión <b>${decimal(row.initial)}</b></span>`:'';
 const action=active?'season-open':'season-mark';
 const status=history||`<button class="btn rv231-flag ${active?'is-active':''}" type="button" data-action="${action}" data-season="${n}" ${current===null?'disabled title="Puntúa un capítulo o la temporada para marcar tu primera impresión"':''} ${active?'aria-expanded="false" title="Consolidar la primera impresión" aria-label="Consolidar la primera impresión de temporada"':''}>${rv225ImpressionGlyph()}${active?'Consolidar':'Primera impresión'}</button>`;
 return `<div class="rv231-season" data-row-season="${n}">
   <div class="rv231-season-title"><strong>Temporada ${n}</strong>
     <button type="button" data-action="episodes" class="rv230-link" data-season="${n}">Capítulos ${row.total?row.viewed.size+'/'+row.total+' vistos':row.viewed.size?row.viewed.size+' vistos':''}${svg('arrow',13)}</button>
     ${manual===null?'':rv231Reference(row.average,'Prom.')}
   </div>
   <button type="button" class="rv231-extra" data-action="season-details" data-season="${n}" title="Vis y reseña de temporada">${row.badges?`<span>${row.badges} ${visIcon}</span>`:''}${row.review.trim()?'Reseña':'Vis y reseña'} ${svg('edit',13)}</button>
   ${status}
   <select class="selector${row.derived?' is-calculated':''}" data-action="season-rate" data-season="${n}" aria-label="Nota de temporada ${n}">${rv231Options(manual,row.average)}</select>
   ${active?`<div class="rv231-consolidate" hidden>
    <span>${rv225ImpressionGlyph()}Primera impresión <b>${decimal(rv231FirstValue(row))}</b></span>
    <label>Nota consolidada <select class="selector" data-second>${rv231Options(current,row.average,false)}</select></label>
    <button type="button" class="btn primary small" data-action="season-confirm" data-season="${n}">Consolidar nota</button>
    <button type="button" class="btn small ghost" data-action="season-unmark" data-season="${n}">Quitar marca</button>
    <button type="button" class="btn small ghost" data-action="season-open" data-season="${n}">Cancelar</button>
   </div>`:''}
  </div>`;
}
function rv231Editor(data){
 return `<div class="divider"></div><div class="section-head rv231-edit-head"><div><h3>Temporadas</h3>
    ${data.episodes!==null?rv231Reference(data.episodes,'Promedio de capítulos'):''}</div>
    <button type="button" class="btn small outline" data-action="add-season">+ Temporada</button></div>
   ${data.seasons.length?data.seasons.map(rv231EditSeason).join(''):'<p class="small-text">Añade una temporada para puntuarla o valorar sus capítulos.</p>'}`;
}
// El estado de una temporada se guarda en su propio registro de metadatos.
// Las notas manuales conservan el formato seasonRatings usado antes de 2.31.
async function rv231WriteSeason(detail,n,action,value){
 const old=rv230Entry(detail),source=rv230Source(detail);
 const row=rv231Series(source)?.seasons.find(r=>r.number===n);
 if(!row)throw Error('No se encontró la temporada.');
 const ratings={...(source.seasonRatings||{})};
 const season={...(source.seasons?.[rv230SeasonIndex(source,n)]||{number:n,name:`Temporada ${n}`})};
 const score=rv225StoredRating(value);
 if(action==='season-rate'){
   if(value===''){delete ratings[n]}
   else if(score!==null)ratings[n]=score;
   else throw Error('Nota incorrecta.');
 }else if(action==='season-mark'&&row.effective!==null&&row.initial===null&&!row.firstImpression){
   season.firstImpression=true;
   if(row.derived)season.firstImpressionAtMark=rv231ImpressionScore(row);
 }else if(action==='season-unmark'&&row.firstImpression){
   rv231ClearMark(season);
 }else if(action==='season-confirm'&&row.firstImpression&&score!==null){
   season.firstImpressionRating=rv231FirstValue(row);
   rv231ClearMark(season);
   ratings[n]=score;
 }else if(action==='season-details'){
   const text=String(value.review||'').trim().slice(0,20000);
   if(text)season.review=text;else delete season.review;
   if(value.badges)season.badges=Math.min(5,Math.max(0,Math.floor(value.badges)));else delete season.badges;
 }else throw Error('Revisa la nota de esta temporada.');
 const seasons=[...(source.seasons||[])],idx=rv230SeasonIndex(source,n);
 if(idx<0)seasons.push(season);else seasons[idx]=season;
 const e=old||createEntry(detail);
 const restoreMark=rv231ImpressionState(e);
 const prev={seasons:e.seasons,seasonRatings:e.seasonRatings,updatedAt:e.updatedAt},demo=store.settings.demo;
 Object.assign(e,{seasons,seasonRatings:ratings,updatedAt:ISO()});
 rv231DropEmptyMarks(e,season);
 if(!old)e.pending=true;
 store.settings.demo=false;
 try{await saveStore()}catch(err){
   restoreMark();
   if(old)Object.assign(e,prev);else store.entries=store.entries.filter(x=>x!==e);
   store.settings.demo=demo;throw err;
 }
 return e;
}
function rv231SeasonDetail(detail,n){
 const row=rv231Series(rv230Source(detail)).seasons.find(r=>r.number===n);
 if(!row)return;
 const dialog=document.createElement('dialog');
 dialog.className='rv230-dialog rv231-detail-dialog';dialog.setAttribute('aria-labelledby','rv231-season-title');
 dialog.innerHTML=`<header class="rv230-head"><div><div class="eyebrow">${esc(detail.title)}</div><h2 id="rv231-season-title">Temporada ${n}</h2></div><button type="button" class="close" data-cancel aria-label="Cerrar">×</button></header>
   <div class="rv231-detail-fields"><div class="field"><label>Vis de temporada</label><div class="badges-picker">${Array.from({length:5},(_,i)=>`<button type="button" class="vis-button" data-vis="${i+1}" aria-label="${i+1} Vis">${visIcon}</button>`).join('')}<small></small></div></div>
   <label class="field">Reseña de temporada<textarea maxlength="20000" rows="6" placeholder="Tu valoración de la temporada"></textarea></label></div>
   <footer class="rv230-footer"><p role="alert" hidden></p><div class="rv230-actions"><button type="button" class="btn ghost" data-cancel>Cancelar</button><button type="button" class="btn primary" data-save>Guardar</button></div></footer>`;
 const text=$('textarea',dialog);text.value=row.review;
 let level=row.badges,busy=false;
 function refresh(){
   for(const b of $$('[data-vis]',dialog)){
     b.classList.toggle('on',Number(b.dataset.vis)<=level);
     b.setAttribute('aria-pressed',String(Number(b.dataset.vis)===level));
   }
   $('small',dialog).textContent=`${level} / 5`;
 }
 function finish(){dialog.close();dialog.remove()}
 function cancel(){
   if(!busy&&((level===row.badges&&text.value===row.review)||confirm('¿Descartar los cambios sin guardar?')))finish();
 }
 dialog.addEventListener('keydown',ev=>ev.stopPropagation());
 dialog.addEventListener('cancel',ev=>{ev.preventDefault();cancel()});
 dialog.addEventListener('click',async ev=>{
   const button=ev.target.closest('button');if(!button||busy)return;
   if(button.hasAttribute('data-cancel'))return cancel();
   if(button.dataset.vis){const next=Number(button.dataset.vis);level=level===next?0:next;refresh();return}
   if(!button.hasAttribute('data-save'))return;
   busy=true;button.disabled=true;text.readOnly=true;
   let entry;
   try{entry=await rv231WriteSeason(detail,n,'season-details',{review:text.value,badges:level})}
   catch(err){busy=false;button.disabled=false;text.readOnly=false;const p=$('p',dialog);p.hidden=false;p.textContent='No se pudo guardar. Puedes volver a intentarlo.';return}
   finish();if(UI.detail===detail){UI.detail=entry;render();renderDetailModal()}
   toast('Temporada guardada.');
 });
 refresh();document.body.append(dialog);dialog.showModal();
}
async function rv231SeasonAction(action,button){
 const detail=UI.detail,n=Number(button.dataset.season),block=button.closest('[data-row-season]');
 if(!block||detail?.type!=='tv'||block.dataset.saving)return;
 if(action==='season-details')return rv231SeasonDetail(detail,n);
 if(action==='season-open'){
   const panel=$('.rv231-consolidate',block);panel.hidden=!panel.hidden;
   const opener=$('.rv231-flag',block);opener.setAttribute('aria-expanded',String(!panel.hidden));
   (panel.hidden?opener:$('[data-second]',panel)).focus();return;
 }
 const value=action==='season-confirm'?$('[data-second]',block).value:button.value;
 const prior=rv231Series(rv230Source(detail)).seasons.find(s=>s.number===n)?.rating;
 block.dataset.saving='true';block.inert=true;
 let entry;
 try{entry=await rv231WriteSeason(detail,n,action,value)}
 catch(err){
   if(action==='season-rate')button.value=prior??'';
   toast('No se guardó el cambio. Se conserva la valoración anterior.');return;
 }finally{delete block.dataset.saving;block.inert=false}
 if(UI.detail!==detail)return;
 UI.detail=entry;render();renderDetailModal();
 const target=$(`[data-row-season="${n}"] ${action==='season-rate'||action==='season-confirm'?'select':'.rv231-flag'}`);
 target?.focus({preventScroll:true});
 toast(action==='season-confirm'?'Nota consolidada. Primera impresión conservada.':action==='season-mark'?'Primera impresión de temporada guardada.':action==='season-unmark'?'Marca de temporada retirada.':'Nota de temporada actualizada.');
}


function rv231ReviewsButton(e,series){
 const count=cleanReviews(e.reviews).length+(series?.seasons.filter(s=>s.review.trim()).length||0);
 return `<button type="button" class="btn small outline rv231-reviews-link" data-action="show-reviews">
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 11.4a8.5 8.5 0 0 1-8.7 8.4 9.6 9.6 0 0 1-3.8-.9L3 20.6l1.5-4.9a8.4 8.4 0 0 1-1.2-4.3A8.5 8.5 0 0 1 12 3a8.5 8.5 0 0 1 8.5 8.4Z"/></svg>
  Reseñas${count?' ('+count+')':''}</button>`;
}
function rv231Reviews(){
 const e=byId(UI.detail?.id);if(!e)return;
 if(UI.modalId==='Ficha'){
   const grid=$('.rv231-grid'),area=$('.rv231-scroll');
   UI.rv231Origin={scroll:$('.modal')?.scrollTop||0,page:Number(grid?.dataset.pageIndex)||0,x:area?.scrollLeft||0,y:area?.scrollTop||0};
 }
 const items=rv231Series(e)?.seasons.filter(s=>s.review.trim())||[];
 const seasons=items.map(s=>`<article class="review-entry"><div class="review-entry-heading"><span class="review-category">Temporada ${s.number}</span>${badges(s.badges)}</div><p class="review-text">${esc(s.review)}</p></article>`).join('');
 renderModal('Reseñas',`<div class="rv231-reviews"><div class="rv231-back-row">
 <button class="btn small ghost" type="button" data-action="reviews-exit">← Volver a la ficha</button></div>
 ${reviewSection(e,true)}
 ${items.length?`<h3>Temporadas</h3><div class="review-history">${seasons}</div>`:''}</div>`,{subtitle:e.title});
 $('[data-action="reviews-exit"]')?.focus({preventScroll:true});
}
function rv231Back(){
 const origin=UI.rv231Origin;UI.rv231Origin=null;
 renderDetailModal();
 if(origin?.page&&$('.rv231-grid'))rv231MoveGrid(origin.page);
 const area=$('.rv231-scroll');if(area&&origin){area.scrollTop=origin.y;area.scrollLeft=origin.x}
 if(origin&&$('.modal'))$('.modal').scrollTop=origin.scroll;
 $('.rv231-reviews-link')?.focus({preventScroll:true});
}
async function rv231StoreReviews(e,reviews){
 const old=e.reviews,updated=e.updatedAt,demo=store.settings.demo;
 e.reviews=reviews;e.updatedAt=ISO();store.settings.demo=false;
 try{await saveStore()}catch(err){
   e.reviews=old;e.updatedAt=updated;store.settings.demo=demo;
   toast('No se pudo guardar. Se conservan las reseñas anteriores.');return false;
 }
 render();if(UI.detail?.id===e.id)rv231Reviews();
 return true;
}

function rv230Entry(detail){
 return byId(detail.id)||(detail.tmdbId?store.entries.find(e=>e.type==='tv'&&e.tmdbId===Number(detail.tmdbId)):null);
}
// Al reabrir desde Buscar, TMDB puede traer temporadas nuevas y carece de las notas locales.
function rv230Source(detail){
 if(detail===UI.detail&&detail.id&&UI.rv231Remote?.tmdbId===detail.tmdbId&&detail.tmdbId)detail=UI.rv231Remote;
 if(detail.id||!detail.tmdbId)return detail;
 const saved=rv230Entry(detail);
 if(!saved)return detail;
 const seasons=[...(saved.seasons||[])];
 for(const item of detail.seasons||[]){
   const n=Number(item?.number??item?.season_number);
   if(!Number.isInteger(n)||n<1)continue;
   const index=rv230SeasonIndex(saved,n);
   if(index<0)seasons.push(item);
   else if(!Number(seasons[index].episodes??seasons[index].episode_count)){
     seasons[index]={...seasons[index],episodes:item.episodes??item.episode_count};
   }
 }
 return {...saved,seasons,...(!saved.seriesInfo&&detail.seriesInfo?{seriesInfo:detail.seriesInfo}:{})};
}
async function rv230Save(detail,number,draft){
 const existing=rv230Entry(detail);
 const previous=rv230Source(detail);
 if(previous.type!=='tv'||!rv27SeasonRows(previous).some(row=>row.number===number))throw Error('Temporada no disponible.');
 const before=rv233Views(previous),run=previous.seriesRun||1;
 if((draft.run||1)!==run)throw Error('Ha cambiado el visionado actual.');
 const current=v=>v.season===number&&(v.run||1)===run;
 if(draft.total&&before.some(v=>v.season===number&&!current(v)&&v.episode>draft.total))throw Error('El total excluye capítulos de un visionado anterior.');
 const views=draft.views==null?before.filter(current):rv233ValidateViews(draft.views);
 if(views.some(v=>!current(v)))throw Error('El capítulo pertenece a otra temporada.');
 if(!Number.isInteger(draft.total)||draft.total<0||draft.total>rv230Limit||(draft.total&&draft.total<rv233Last({...draft,views})))throw Error('Total de capítulos inválido.');
 const seasons=[...((existing||detail).seasons||[])],index=rv230SeasonIndex(existing||detail,number);
 const season={...(previous.seasons?.[rv230SeasonIndex(previous,number)]||{number,name:`Temporada ${number}`})};
 // Conservar los metadatos de TMDB salvo que se haya corregido el total.
 if(draft.total&&draft.total!==Number(season.episodes??season.episode_count))season.episodes=draft.total;
 if(Object.keys(draft.notes).length)season.episodeReviews=structuredClone(draft.notes);
 else delete season.episodeReviews;
 if(index===-1)seasons.push(season);
 else seasons[index]=season;
 const entry=existing||createEntry(detail),old=entry.seasons,oldDemo=store.settings.demo;
 const restoreMark=rv231ImpressionState(entry),priorViews=entry.episodeViewings,oldInfo=entry.seriesInfo;
 if(!oldInfo&&previous.seriesInfo)entry.seriesInfo=previous.seriesInfo;
 if(draft.views!=null&&JSON.stringify(views)!==JSON.stringify(before.filter(current))){
   const next=[...before.filter(v=>!current(v)),...views].sort((a,b)=>Date.parse(a.at)-Date.parse(b.at));
   if(next.length)entry.episodeViewings=next;else delete entry.episodeViewings;
 }
 entry.seasons=seasons;
 rv231DropEmptyMarks(entry,season);
 if(!existing)entry.pending=true;
 store.settings.demo=false;
 try{await saveStore()}catch(error){
   entry.seasons=old;restoreMark();if(!oldInfo)delete entry.seriesInfo;
   if(priorViews===undefined)delete entry.episodeViewings;else entry.episodeViewings=priorViews;
   if(!existing)store.entries=store.entries.filter(x=>x!==entry);
   store.settings.demo=oldDemo;
   throw error;
 }
 return entry;
}
function rv34EpisodeOptions(value){
 const values=Array.from({length:101},(_,i)=>i/10);
 if(value!=null&&!values.includes(value))values.push(value);
 return `<option value="" ${value==null?'selected':''}>Sin puntuar</option>`+
   values.sort((a,b)=>b-a).map(n=>`<option value="${n}" ${n===value?'selected':''}>${decimal(n)}</option>`).join('');
}
function rv230Open(number,target=0){
 const detail=UI.detail;
 if(!detail||detail.type!=='tv'||$('dialog.rv230-dialog'))return;
 const existing=rv230Entry(detail),e=rv230Source(detail);
 const season=rv27SeasonRows(e).find(row=>row.number===number);
 if(!season)return;
 const draft=rv233SeasonDraft(e,number),original=JSON.stringify(draft);
 const size=20,expanded=new Set();
 let length=draft.total||Math.min(rv230Limit,rv233Last(draft)+1),first=1,busy=false;
 if(Number.isInteger(target)&&target>=1&&target<=length){
   first=target;
   if(draft.notes[first]?.review.trim())expanded.add(first);
 }else {
   const viewed=new Set(draft.views.map(v=>v.episode));
   while(first<length&&viewed.has(first))first++;
 }
 let page=Math.floor((first-1)/size);
 const dialog=document.createElement('dialog');
 dialog.className='rv230-dialog';
 dialog.setAttribute('aria-labelledby','rv230-title');
 dialog.innerHTML=`
  <header class="rv230-head"><div><div class="eyebrow">${esc(e.title)}</div>
    <h2 id="rv230-title">Temporada ${number}</h2></div>
    <button type="button" class="close" data-ep-close aria-label="Cerrar capítulos">×</button></header>
  <div class="rv230-overview">
    <div class="rv230-metrics" aria-live="polite"></div>
    <div class="rv230-tools">
     <span>Nota de temporada <b data-ep-rating></b></span>
     <button type="button" data-ep-complete hidden>Completar temporada</button>
     <button type="button" data-ep-total-toggle aria-expanded="false" aria-controls="rv230-config"></button>
    </div>
    <div id="rv230-config" hidden>
     <label for="rv230-total">Total de capítulos</label>
     <input type="number" inputmode="numeric" id="rv230-total" min="1" max="${rv230Limit}" step="1" class="form-control" placeholder="—">
     <button class="btn small outline" type="button" data-ep-apply>Aplicar</button>
    </div>
  </div>
  <div class="rv230-list"></div>
  <div class="rv230-nav"></div>
  <footer class="rv230-footer">
   <p role="alert" hidden></p>
   <div class="rv230-actions"><small>Marca el círculo si viste el capítulo.</small>
    <button type="button" class="btn ghost" data-ep-close>Cancelar</button>
    <button type="button" class="btn primary" data-ep-save>${svg('check',16)} Guardar</button>
   </div>
  </footer>`;
 const find=s=>$(s,dialog);
 const list=find('.rv230-list'),nav=find('.rv230-nav'),config=find('#rv230-config'),total=find('#rv230-total'),toggle=find('[data-ep-total-toggle]'),save=find('[data-ep-save]');
 const error=message=>{const p=find('[role="alert"]');p.textContent=message;p.hidden=!message};
 function summary(){
   const {progress,display,average,count}=rv230Summary(draft);
   const label=draft.total&&count===draft.total?'Promedio':'Promedio parcial';
   const marked=new Set(draft.views.map(v=>v.episode)),seen=marked.size;
   const complete=find('[data-ep-complete]'),limit=globalThis.rv34?.available(e,number,draft.total)||0;
   complete.hidden=!limit||[...marked].filter(n=>n<=limit).length===limit;
   complete.textContent=limit<draft.total?'Marcar hasta el '+limit:'Completar temporada';
   const total=draft.total,amount=total?seen+'/'+total:String(seen);
   find('.rv230-metrics').innerHTML=`<div><span>Vistos</span><strong>${amount}</strong></div>
     <div><span>Puntuados</span><strong>${progress}</strong></div>
     <div><span>${label}</span><strong class="score-tone-${scoreTone(average)}">${display}</strong></div>
     ${total?`<span class="rv230-track"><i style="width:${100*seen/total}%"></i></span>`:''}`;
   const grade=find('[data-ep-rating]'),effective=season.rating??rv231Rounded(average);
   grade.textContent=season.rating!==null?decimal(season.rating):average===null?'Sin puntuar':'Promedio · '+rv231Short(average);
   grade.className='score-tone-'+scoreTone(effective);
   toggle.innerHTML=`${svg('edit',14)} ${draft.total?'Ajustar total':'Definir total'}`;
 }
 function seenFor(n){return draft.views.filter(v=>v.episode===n)}
 const stored=new Set(draft.views);
 let activeEpisode=null;
 function marker(n){
   const list=seenFor(n),last=list.at(-1);
   const label=last?`Capítulo ${n} visto · ${rv210DateLabel(last.at)} · ${rv233Time(last.at)}`:`Marcar capítulo ${n} como visto`;
   return `<button type="button" data-ep-seen aria-pressed="${!!last}" aria-label="${esc(label)}" title="${esc(label)}"><span>${last?svg('check',14):''}</span></button>`;
 }
 function actions(n){
   const views=seenFor(n),last=views.at(-1);
   if(activeEpisode!==n||!last)return '';
   return `<div class="rv233-ep-menu">
     <small>${views.length>1?views.length+' veces · ':''}${esc(rv210DateLabel(last.at))} · ${rv233Time(last.at)}</small>
     <button type="button" data-ep-again>Lo volví a ver</button>
     <button type="button" data-ep-remove>${views.length>1?'Quitar última':'Desmarcar'}</button>
   </div>`;
 }
 function toggleEpisode(button){
   const row=button.closest('[data-episode]'),n=Number(row.dataset.episode);
   const last=seenFor(n).at(-1);
   const previous=activeEpisode;activeEpisode=null;
   if(last&&stored.has(last)&&button.hasAttribute('data-ep-seen')){
     if(previous!==n)activeEpisode=n;
   }else {
     const remove=button.hasAttribute('data-ep-remove')||last&&button.hasAttribute('data-ep-seen');
     rv233EditViews(draft,number,n,remove?'remove':'add');
     summary();error('');
   }
   list.querySelector('.rv233-ep-menu')?.remove();
   row.querySelector('[data-ep-seen]').outerHTML=marker(n);
   if(activeEpisode===n){
     row.querySelector('textarea').insertAdjacentHTML('beforebegin',actions(n));
     row.querySelector('.rv233-ep-menu').scrollIntoView({block:'nearest'});
   }
   row.querySelector('[data-ep-seen]').focus({preventScroll:true});
 }

 function renderRows(){
   const start=page*size+1,end=Math.min(length,start+size-1);
   let html='';
   for(let n=start;n<=end;n++){
     const data=draft.notes[n],rating=data?.rating??null,open=expanded.has(n);
     html+=`<section class="rv230-episode${target===n?' rv231-selected':''}" data-episode="${n}">
       ${marker(n)}<label for="rv230-note-${n}">Capítulo ${n}</label>
       <button type="button" data-ep-review aria-label="Reseña del capítulo ${n}" aria-controls="rv230-review-${n}" aria-expanded="${open}" class="${data?.review.trim()?'has-review':''}">${svg('edit',14)} <span>Reseña</span></button>
       <select id="rv230-note-${n}" aria-label="Nota del capítulo ${n}" class="selector score-tone-${scoreTone(rating)}">${rv34EpisodeOptions(rating)}</select>
       ${actions(n)}<textarea id="rv230-review-${n}" rows="3" class="form-control" aria-label="Texto de la reseña del capítulo ${n}" placeholder="¿Qué te pareció este capítulo?" ${open?'':'hidden'}></textarea>
      </section>`;
   }
   list.innerHTML=html;
   // Asignar el valor conserva también un salto de línea inicial en la reseña.
   for(const el of $$('textarea',list))el.value=draft.notes[el.parentElement.dataset.episode]?.review||'';
   list.scrollTop=0;
   nav.innerHTML=(length>size?`<button type="button" data-ep-page="-1" aria-label="Capítulos anteriores" ${page===0?'disabled':''}>‹</button><span>${start}–${end} de ${length}</span><button type="button" data-ep-page="1" aria-label="Capítulos siguientes" ${end===length?'disabled':''}>›</button>`:'')+
     (!draft.total&&length<rv230Limit?`<button type="button" data-ep-add>${svg('plus',14)} Añadir capítulo</button>`:'');
   nav.hidden=!nav.childElementCount;
 }
 function configure(open){
   config.hidden=!open;toggle.setAttribute('aria-expanded',String(open));error('');
   total.value=draft.total||'';
   if(open){total.focus();total.select()}
 }
 function applyTotal(){
   const value=total.valueAsNumber,last=rv233Views(e).reduce((n,v)=>v.season===number&&(v.run||1)!==(draft.run||1)?Math.max(n,v.episode):n,rv233Last(draft));
   if(!Number.isInteger(value)||value<1||value>rv230Limit||value<last){
     error(value<last&&last?`El capítulo ${last} tiene una nota, reseña o visualización. El total debe ser al menos ${last}.`:`Escribe un número entero entre 1 y ${rv230Limit}.`);
     total.focus();return false;
   }
   draft.total=length=value;page=Math.min(page,Math.floor((length-1)/size));
   configure(false);summary();renderRows();toggle.focus();return true;
 }
 function changed(){
   return JSON.stringify(draft)!==original||(!config.hidden&&total.value!==String(draft.total||''));
 }
 function finish(){
   dialog.close();dialog.remove();
   window.removeEventListener('beforeunload',protect);
 }
 function cancel(){
   if(!busy&&(!changed()||confirm('¿Descartar los cambios sin guardar de esta temporada?')))finish();
 }
 function protect(event){if(changed()||busy){event.preventDefault();event.returnValue=''}}
 async function commit(){
   if(busy)return;
   if(!config.hidden&&total.value!==String(draft.total||'')&&!applyTotal())return;
   if(!changed()){finish();return}
   busy=true;dialog.setAttribute('aria-busy','true');save.disabled=true;list.inert=true;nav.inert=true;find('.rv230-overview').inert=true;
   let saved;
   try{saved=await rv230Save(detail,number,draft)}
   catch(err){
     busy=false;dialog.removeAttribute('aria-busy');save.disabled=false;list.inert=false;nav.inert=false;find('.rv230-overview').inert=false;
     error('No se pudo guardar. Tus cambios siguen aquí para que puedas reintentar.');return;
   }
   finish();
   if(UI.detail===detail){
     UI.detail=saved;
     const grid=$('.rv231-grid'),scroll=$('.rv231-scroll');
     const gridPage=Number(grid?.dataset.pageIndex)||0,gridLeft=scroll?.scrollLeft||0,gridTop=scroll?.scrollTop||0;
     render();renderDetailModal();
     if(gridPage&&$('.rv231-grid')&&$('.rv231-pager')){
       const next=rv231Series(saved),max=Math.max(...next.seasons.map(s=>s.total||s.last));
       const span=Math.max(8,Math.min(80,Math.floor(2200/next.seasons.length)));
       rv231MoveGrid(Math.min(gridPage,Math.max(0,Math.floor((max-1)/span))));
     }
     const nextScroll=$('.rv231-scroll');
     if(scroll&&nextScroll){nextScroll.scrollTop=gridTop;nextScroll.scrollLeft=gridLeft}
     const selector=`#modal-layer [data-action="episodes"][data-season="${number}"]`;
     ($(selector+`[data-episode-target="${target}"]`)||$(selector))?.focus({preventScroll:true});
   }
   toast('Capítulos guardados.');
 }
 function update(event){
   const field=event.target;
   if(busy||!field.matches('select,textarea'))return;
   const row=field.closest('[data-episode]'),n=row.dataset.episode,select=$('select',row);
   const rating=rv225StoredRating(select.value),review=$('textarea',row).value;
   if(rating===null&&!review.trim())delete draft.notes[n];
   else draft.notes[n]={rating,review};
   $('[data-ep-review]',row).classList.toggle('has-review',!!review.trim());
   if(field===select){select.className='selector score-tone-'+scoreTone(rating);summary()}
 }
 globalThis.rv34?.scoreMenu?.(dialog,list);
 list.addEventListener('input',update);
 list.addEventListener('change',update);
 dialog.addEventListener('keydown',event=>{
   event.stopPropagation();
   if(event.key==='Enter'&&event.target===total){event.preventDefault();applyTotal()}
 });
 dialog.addEventListener('cancel',event=>{event.preventDefault();cancel()});
 dialog.addEventListener('click',event=>{
   if(busy)return;
   if(event.target===dialog){
     const r=dialog.getBoundingClientRect();
     if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)cancel();
     return;
   }
   const b=event.target.closest('button');if(!b||b.disabled)return;
   if(b.matches('[data-ep-complete]')){
     const limit=rv34.available(e,number,draft.total);
     rv34.markMissing(draft.views,number,limit,draft.run||1);
     activeEpisode=null;summary();renderRows();error('');return;
   }
   if(b.matches('[data-ep-seen],[data-ep-again],[data-ep-remove]'))return toggleEpisode(b);
   if(b.matches('[data-ep-close]'))return cancel();
   if(b===save)return commit();
   if(b===toggle)return configure(config.hidden);
   if(b.matches('[data-ep-apply]'))return applyTotal();
   if(b.matches('[data-ep-review]')){
     const row=b.closest('[data-episode]'),n=Number(row.dataset.episode),area=$('textarea',row);
     area.hidden=!area.hidden;b.setAttribute('aria-expanded',String(!area.hidden));
     if(area.hidden)expanded.delete(n);
     else{expanded.add(n);area.focus({preventScroll:true});area.scrollIntoView({block:'nearest'})}
   }else if(b.matches('[data-ep-page]')){
     page+=Number(b.dataset.epPage);renderRows();$('select',list)?.focus({preventScroll:true});
   }else if(b.matches('[data-ep-add]')&&length<rv230Limit){
     page=Math.floor(length++/size);renderRows();find(`#rv230-note-${length}`).focus();
   }
 });
 summary();renderRows();
 document.body.append(dialog);dialog.showModal();window.addEventListener('beforeunload',protect);
 const selected=find(`[data-episode="${first}"]`);
 if(selected){
   selected.scrollIntoView({block:'nearest'});
   if(target)$('select',selected).focus({preventScroll:true});
 }
}


function rv27SeasonList(e,showBars=true){
 const series=rv231Series(e);if(!series?.seasons.length)return '';
 if(showBars)return rv231Table(series);
 const rows=series.seasons;
 return `<section class="rv27-season-list" aria-label="Temporadas"><h3>Temporadas</h3><div class="rv27-season-grid" style="--rv-season-rows:${Math.ceil(rows.length/2)}">${rows.map(row=>`<div class="rv27-season-item score-tone-${scoreTone(row.effective)}"><span>Temporada ${row.number}</span><strong>${row.derived?'≈ '+rv231Short(row.effective):row.rating===null?'—':decimal(row.rating)}${rv224Impression(row)}</strong></div>`).join('')}</div></section>`;
}
function detailReadMarkup(e){
 const series=e.type==='tv'?rv231Series(rv230Source(e)):null;
 const n=Number(e.watchCount)||0,general=rv210ViewingDates(e).at(-1);
 return `<div class="rv1-detail rv211-work-detail rv212-personal-detail${series?' rv34-tv':''} score-tone-${scoreTone(series?.effective??e.rating)}" data-rv211-work="${esc(e.id)}">
 <div class="rv1-hero rv212-personal-hero">${globalThis.rvCinema?.layer("read",e.id)||""}
 <div class="rv211-cover-stage"><div class="rv1-cover">${poster(e)}</div>${globalThis.rvCinema?.button("work",e.id,true)||""}</div>
 <div class="rv1-info"><div class="eyebrow">${kindText(e.type)}${e.year?' · '+esc(e.year):''}</div><h2>${esc(e.title)}</h2>${series?rv231Score(e,series):`<div class="rv1-score-line"><span class="rv27-general-wrap"><span class="rv1-score-wrap">${Number(e.rating)===10?'<span class="rv1-score-star" aria-label="Nota perfecta">★</span>':''}<span class="rv1-score score-tone-${scoreTone(e.rating)}">${fmtScore(e)}${rv224Impression(e)}</span></span></span><span class="rv1-vis">${badges(e.badges)}<small>${Number(e.badges)||0} Vis</small></span></div>`}${rv225ImpressionHistory(e)}</div>
 <section class="rv1-merits"><div class="spotlight-header"><h3>Vis de Mérito</h3><button class="btn small outline" data-action="edit-merits">${svg('edit',15)} Editar méritos</button></div>${meritList(e)||'<p class="small-text">Sin méritos asignados.</p>'}</section>
 ${spotlightMarkup(e,false,true)}
 <div class="actions rv211-work-actions rv212-personal-actions">${series&&globalThis.rv34?rv34.progressMarkup(rv230Source(e)):`<button class="btn rv210-viewing-btn" data-action="add-viewing">${svg('eye',19)} Acabo de verla</button><span class="rv210-viewing-meta">${n} ${n===1?'reproducción':'reproducciones'}${general?`<small>Última: ${esc(rv210DateLabel(general))}</small>`:''}</span>`}${rv231ReviewsButton(e,series)}<button class="btn outline rv212-edit-link" data-action="edit-detail">${svg('edit',16)} Editar nota y ficha</button></div>
 </div>
 ${globalThis.rvVitrine?.strip(e.type+'|'+e.id)||''}${series?rv231Table(series):''}</div>`;
}
function characterSort(){if(globalThis.rv3?.live())return rv3.characters();const list=[...(store.characters||[])];const order=store.characterOrder||[];
 if(store.characterManualOrder){const positions=new Map(order.map((id,i)=>[id,i]));return list.sort((a,b)=>(positions.get(a.id)??999999)-(positions.get(b.id)??999999))}
 return list.sort((a,b)=>rv214CharacterVis(b)-rv214CharacterVis(a)||a.name.localeCompare(b.name,'es'));
}
function renderCharacterTop(){const chars=characterSort();return `<div class="page-intro"><div></div><div class="actions"><span class="small-text">Vis de las apariciones · cada Sublime suma 3</span><button class="btn primary" data-action="new-character">${svg('plus',16)} Crear personaje</button></div></div>${chars.length?`<div class="character-ranking">${chars.map((c,i)=>rvRankRow({id:c.id,index:globalThis.rv3?.live()&&!rv3.values(c).count?-1:i,name:c.name,sub:c.actorName||'Personaje manual',photo:c,star:c.starred,vis:globalThis.rv3?rvActorScore(rv3.values(c)):rvVis(rv214CharacterVis(c),10),quality:rv214RankQualities(rv228GlobalQuality(c)),variants:rv214WorkVariants(c),action:'open-character',drag:globalThis.rv3?'':'characters'})).join('')}</div>`:'<div class="empty"><strong>Aún no has elegido personajes</strong><button class="btn primary" data-action="new-character">Crear personaje</button></div>'}`;}
function rv217AssignedQualities(c){
 const list=rv218AssignedList(c);
 if(!list)return '';
 const validIds=new Set([...QUALITIES.map(q=>q.id),...cleanCharacterCustom(c.qualityCustom).map(q=>'custom:'+q.id)]);
 const count=(c.qualities||[]).filter(id=>validIds.has(id)).length;
 return `<section class="rv217-assigned-qualities ${count<=4?'rv217-few':count<=10?'rv217-medium':'rv217-many'}" aria-label="Cualidades asignadas"><h3>${c._qualityWork?'Cualidades de la obra':'Cualidades globales'}</h3>${list}</section>`;
}
function characterProfile(c){const work=byId(UI.rvCharacterWork),q=rv228QualityView(c,work?.id),assigned=rv217AssignedQualities(q);
 return `<div class="rv1-character-profile"><div class="rv1-hero ${assigned?'rv217-character-hero':''}">${rv221PortraitColumn(c,work)}<div class="rv1-info"><h2 class="character-profile-title">${esc(c.name)}${characterStar(c)}</h2><div class="small-text">${esc(c.actorName||'Personaje personal')}</div>${rvCharacterRating(c,work)}<div class="actions"><button class="btn small ${c.starred?'character-star-on':'outline'}" data-action="toggle-character-star" aria-pressed="${c.starred===true}">${c.starred?'★ Quitar estrella':'☆ Otorgar estrella'}</button>${globalThis.rvCinema?.button("character",c.id)||""}<button class="btn small outline" data-action="edit-character-info">Editar nombre / actor</button><button type="button" class="btn small outline" data-rv233-credits="${esc(c.id)}">Créditos TMDB${c.screenCredits?.length?' · '+c.screenCredits.length:''}</button><button class="btn small ghost" data-action="delete-character">Eliminar personaje</button>${UI.rvActorReturn?'<button class="btn small ghost" data-action="rv-actor-back">Volver al actor</button>':''}${UI.rv228MoreWork?`<button class="btn small ghost" data-action="rv228-more-characters" data-work="${esc(UI.rv228MoreWork)}">Volver a los personajes restantes</button>`:UI.characterReturn?'<button class="btn small ghost" data-action="character-back">Volver a la ficha</button>':''}</div></div>${assigned}</div>
 ${globalThis.rvVitrine?.strip('character|'+c.id)||''}${rvInterpretationSection(c)}
 <section class="rv1-qualities"><div class="spotlight-header"><h3>Editar cualidades ${work?'de la obra':'globales'}</h3></div>${rv228QualityHeading(c,work)}<div class="qualities-grid">${QUALITIES.map(item=>`<button type="button" class="quality-chip ${(q.qualities||[]).includes(item.id)?'selected':''}" data-action="toggle-character-quality" data-quality="${item.id}" style="--quality-color:${QUALITY_META[item.id].color}" title="${esc(QUALITY_META[item.id].description)}">${svg(item.icon,18)} ${esc(item.name)}</button>`).join('')}</div><div class="custom-quality-area"><div class="spotlight-header"><h4>Cualidades personalizadas</h4><button type="button" class="btn small outline" data-action="new-custom-quality">${svg('plus',15)} Crear cualidad</button></div>${rv219CustomTools(q)}</div></section></div>`;
}
const QUALITY_COLOR_PRESETS=['#c8a7f6','#bb91ff','#ed99da','#f2a4b3','#ffcb9d','#f5d58c','#a1dcac','#8ed8d5','#8bbbf1','#b5aef2','#d6c6e9','#e9dfe9'];
function qualityColorControl(value,name='color',kind='cualidad'){
 const color=/^#[0-9a-f]{6}$/i.test(value)?value.toUpperCase():'#C8A7F6';
 return `<div class="quality-color-shell" data-quality-color>
   <input type="hidden" name="${esc(name)}" value="${color}">
   <button type="button" class="quality-color-trigger" data-action="quality-color-toggle" aria-expanded="false" aria-label="Editar color ${color}"><span class="quality-color-trigger-swatch" style="background:${color}"></span><span class="quality-color-trigger-text"><strong>Color ${kind==='album'?'del álbum':kind==='top'?'de los Vis':kind==='mérito'?'del mérito':'de la cualidad'}</strong><small class="quality-color-trigger-hex">${color}</small></span>${svg('palette',19)}</button>
   <div class="quality-color-picker" hidden>
    <div class="quality-color-picker-title"><strong>Seleccionar color</strong><small>Personaliza ${kind==='album'?'tu cubierta':kind==='top'?'tus Vis':kind==='mérito'?'tu mérito':'tu cualidad'}</small></div>
    <div class="quality-color-sv" role="slider" tabindex="0" aria-label="Saturación y brillo" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100" aria-valuetext="Saturación 100%, brillo 100%"><span class="quality-color-cursor" aria-hidden="true"></span></div>
    <label class="quality-color-hue-label">Tono <input class="quality-color-hue" type="range" min="0" max="360" value="270" aria-label="Tono del color"></label>
    <div class="quality-color-preview-row"><div class="quality-color-preview"><span class="quality-color-old" style="background:${color}"></span><span class="quality-color-new" style="background:${color}"></span></div><label class="quality-color-hex-label">HEX<input class="quality-color-hex" inputmode="text" spellcheck="false" maxlength="7" value="${color}" aria-label="Valor hexadecimal"></label></div>
    <div class="quality-color-rgb"><label>R<input type="number" min="0" max="255" data-rgb="r" aria-label="Rojo"></label><label>G<input type="number" min="0" max="255" data-rgb="g" aria-label="Verde"></label><label>B<input type="number" min="0" max="255" data-rgb="b" aria-label="Azul"></label></div>
    <div class="quality-color-presets" aria-label="Colores sugeridos">${QUALITY_COLOR_PRESETS.map(c=>`<button type="button" class="quality-color-preset" data-action="quality-color-preset" data-color="${c}" style="--preset:${c}" aria-label="Elegir ${c}" title="${c}"></button>`).join('')}</div>
    <div class="quality-color-actions"><button type="button" class="btn small ghost" data-action="quality-color-cancel">Cancelar</button><button type="button" class="btn small primary" data-action="quality-color-accept">Aceptar</button></div>
   </div>
  </div>`;
}
function qualityColorHexToRgb(hex){const n=parseInt(hex.slice(1),16);return {r:(n>>16)&255,g:(n>>8)&255,b:n&255};}
function qualityColorRgbToHex(r,g,b){return '#'+[r,g,b].map(n=>Math.round(Math.max(0,Math.min(255,n))).toString(16).padStart(2,'0')).join('').toUpperCase();}
function qualityColorRgbToHsv({r,g,b}){
 const max=Math.max(r,g,b)/255,min=Math.min(r,g,b)/255,d=max-min;
 let h=0;if(d){if(max===r/255)h=60*((g-b)/255/d%6);else if(max===g/255)h=60*((b-r)/255/d+2);else h=60*((r-g)/255/d+4)}
 return {h:(h+360)%360,s:max?d/max:0,v:max};
}
function qualityColorHsvToRgb({h,s,v}){
 const c=v*s,x=c*(1-Math.abs((h/60)%2-1)),m=v-c;
 const [r,g,b]=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];
 return {r:Math.round((r+m)*255),g:Math.round((g+m)*255),b:Math.round((b+m)*255)};
}
function qualityColorPickerSync(picker,keepHex=false,keepRgb=false){
 const hsv=picker._hsv; if(!hsv)return;
 const rgb=qualityColorHsvToRgb(hsv),hex=qualityColorRgbToHex(rgb.r,rgb.g,rgb.b);
 picker._draft=hex;
 picker.onAlbumColor?.(hex);
 const sv=$('.quality-color-sv',picker);sv.style.setProperty('--hue',hsv.h);sv.setAttribute('aria-valuenow',String(Math.round(hsv.s*100)));sv.setAttribute('aria-valuetext',`Saturación ${Math.round(hsv.s*100)}%, brillo ${Math.round(hsv.v*100)}%`);
 const cursor=$('.quality-color-cursor',picker);cursor.style.left=`${hsv.s*100}%`;cursor.style.top=`${(1-hsv.v)*100}%`;
 $('.quality-color-hue',picker).value=Math.round(hsv.h);
 $('.quality-color-new',picker).style.background=hex;
 if(!keepHex)$('.quality-color-hex',picker).value=hex;
 if(!keepRgb)Object.entries(rgb).forEach(([k,n])=>{picker.querySelector(`[data-rgb="${k}"]`).value=n});
 $$('.quality-color-preset',picker).forEach(b=>{const selected=b.dataset.color.toUpperCase()===hex;b.classList.toggle('selected',selected);b.setAttribute('aria-pressed',selected?'true':'false')});
}
function qualityColorPickerClose(shell,save=false){
 if(!shell)return;
 const picker=$('.quality-color-picker',shell);if(picker.hidden)return;
 if(save){const hex=picker._draft;const input=$('input[type="hidden"]',shell);input.value=hex;$('.quality-color-trigger-swatch',shell).style.background=hex;$('.quality-color-trigger-hex',shell).textContent=hex;$('.quality-color-trigger',shell).setAttribute('aria-label',`Editar color ${hex}`)}
 picker.hidden=true;$('.quality-color-trigger',shell).setAttribute('aria-expanded','false');$('.quality-color-trigger',shell).focus();
}
function qualityColorPickerOpen(shell){
 const picker=$('.quality-color-picker',shell),hex=$('input[type="hidden"]',shell).value;
 picker._hsv=qualityColorRgbToHsv(qualityColorHexToRgb(hex));
 $('.quality-color-old',picker).style.background=hex;
 picker.hidden=false;$('.quality-color-trigger',shell).setAttribute('aria-expanded','true');qualityColorPickerSync(picker);
}
function qualityColorFromMap(ev){
 const sv=ev.currentTarget,picker=sv.closest('.quality-color-picker');if(!picker?._hsv)return;
 const rect=sv.getBoundingClientRect();
 picker._hsv.s=Math.max(0,Math.min(1,(ev.clientX-rect.left)/rect.width));
 picker._hsv.v=1-Math.max(0,Math.min(1,(ev.clientY-rect.top)/rect.height));
 qualityColorPickerSync(picker);
}
function setupQualityColorPicker(){
 document.addEventListener('pointerdown',ev=>{
  const sv=ev.target.closest('.quality-color-sv');if(!sv)return;
  ev.preventDefault();sv.focus();sv.setPointerCapture(ev.pointerId);qualityColorFromMap({clientX:ev.clientX,clientY:ev.clientY,currentTarget:sv});
 });
 document.addEventListener('pointermove',ev=>{
  const sv=ev.target.closest('.quality-color-sv');if(!sv||!sv.hasPointerCapture(ev.pointerId))return;
  qualityColorFromMap({clientX:ev.clientX,clientY:ev.clientY,currentTarget:sv});
 });
 document.addEventListener('input',qualityPickerInput);
 function qualityPickerInput(ev){
  const picker=ev.target.closest('.quality-color-picker');if(!picker?._hsv)return;
  if(ev.target.matches('.quality-color-hue')){picker._hsv.h=Number(ev.target.value);qualityColorPickerSync(picker);return}
  if(ev.target.matches('.quality-color-hex')){
   let hex=ev.target.value.trim();if(!hex.startsWith('#'))hex='#'+hex;
   if(/^#[0-9a-f]{6}$/i.test(hex)){picker._hsv=qualityColorRgbToHsv(qualityColorHexToRgb(hex));qualityColorPickerSync(picker,true)}return;
  }
  if(ev.target.matches('[data-rgb]')){
   const vals=['r','g','b'].map(k=>Number(picker.querySelector(`[data-rgb="${k}"]`).value));
   if(vals.some((v,i)=>!Number.isInteger(v)||v<0||v>255||picker.querySelectorAll('[data-rgb]')[i].value===''))return;
   picker._hsv=qualityColorRgbToHsv({r:vals[0],g:vals[1],b:vals[2]});qualityColorPickerSync(picker,false,true);
  }
 }
 window.rvPickerInput=qualityPickerInput;
 document.addEventListener('focusout',ev=>{
  const picker=ev.target.closest('.quality-color-picker');if(!picker?._hsv)return;
  if(ev.target.matches('.quality-color-hex')){$('.quality-color-hex',picker).value=picker._draft||'#C8A7F6'}
  if(ev.target.matches('[data-rgb]'))qualityColorPickerSync(picker);
 });
 document.addEventListener('keydown',qualityPickerKeys);
 function qualityPickerKeys(ev){
  const sv=ev.target.closest('.quality-color-sv');if(!sv||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(ev.key))return;
  ev.preventDefault();const p=sv.closest('.quality-color-picker'),step=ev.shiftKey?0.1:0.02;
  if(ev.key==='ArrowLeft')p._hsv.s=Math.max(0,p._hsv.s-step);
  if(ev.key==='ArrowRight')p._hsv.s=Math.min(1,p._hsv.s+step);
  if(ev.key==='ArrowUp')p._hsv.v=Math.min(1,p._hsv.v+step);
  if(ev.key==='ArrowDown')p._hsv.v=Math.max(0,p._hsv.v-step);
  qualityColorPickerSync(p);
 }
 window.rvPickerKeys=qualityPickerKeys;
}

function customQualityForm(c,q=null,actor=false){
 const icon=q?.iconType==='emoji'?'emoji':(q?.iconValue||'award');
 const options=[...CUSTOM_SVG_ICONS.map(id=>`<option value="${id}" ${icon===id?'selected':''}>${({award:'Medalla',star:'Estrella',heart:'Corazón',music:'Música',drama:'Teatro',brain:'Inteligencia',laugh:'Humor',aperture:'Visual',flame:'Fuego',crown:'Corona',shield:'Escudo',palette:'Arte',trophy:'Trofeo',vis:'Vis',layers:'Capas',film:'Cine',eye:'Ojo',clock:'Reloj',check:'Marca',edit:'Pluma'})[id]||id}</option>`),`<option value="emoji" ${icon==='emoji'?'selected':''}>Emoji personalizado</option>`].join('');
 return `<form id="custom-quality-form" class="custom-quality-form" data-character="${esc(c.id)}" ${actor?'data-actor="true"':''} ${!actor&&c._qualityWork?`data-work="${esc(c._qualityWork)}"`:''} data-quality="${esc(q?.id||'')}">${!actor?`<p class="small-text">${c._qualityWork?'Solo en: '+esc(byId(c._qualityWork)?.title||''):'Perfil global · No modifica las obras'}</p>`:''}${rvDistSelector(actor?'actor-quality':'quality',q,'distinctionId')}<label class="field">Nombre<input required name="name" maxlength="36" placeholder="Ej.: Doble identidad" value="${esc(q?.name||'')}"></label><label class="field">Descripción (opcional)<textarea name="description" maxlength="250" rows="3" placeholder="¿Qué representa esta cualidad?">${esc(q?.description||'')}</textarea></label><div class="quality-color-fields"><label class="field">Símbolo<select name="icon">${options}</select></label><div class="field"><span>Color</span>${qualityColorControl(q?.color||'#c8a7f6')}</div></div><label class="field">Emoji (solo si eliges Emoji personalizado)<input name="emoji" maxlength="24" placeholder="Ej.: 🦇" value="${esc(q?.iconType==='emoji'?q.iconValue:'')}"></label><p class="small-text">El color y el símbolo son propios de esta asignación.</p><div class="actions"><button class="btn primary" type="submit">${svg('check',16)} Guardar cualidad</button><button class="btn ghost" type="button" data-action="custom-quality-back">Cancelar</button></div></form>`;
}
function rvRememberCharacterScroll(){if(UI.modalId==='Personaje'&&UI.characterId&&!$('#modal-layer').hidden){UI.rvCharacterScroll={id:UI.characterId,modal:$('.modal',$('#modal-layer'))?.scrollTop||0,layer:$('#modal-layer').scrollTop||0};}}
function rvResetCharacterContext(work=null){UI.rv34Season=null;UI.rv228MoreWork=null;UI.rv221Preview=null;UI.rv224Manage=null;UI.rvCharacterWork=work;UI.rvCharacterScroll=null;UI.rvShowGeneral=false;UI.rvCrop=null;}
function renderCharacterProfile(id){const c=characterById(id);if(!c)return;rvRememberCharacterScroll();UI.characterId=id;const scroll=UI.rvCharacterScroll?.id===id?UI.rvCharacterScroll:null;renderModal('Personaje',characterProfile(c),{size:'rv1-full'});if(scroll){$('.modal',$('#modal-layer')).scrollTop=scroll.modal;$('#modal-layer').scrollTop=scroll.layer;}}
function rvWorkVis(c,entryId,season=null){const items=rvCleanInterpretations(c.interpretations),direct=items.find(x=>x.entryId===entryId&&x.season===season);if(direct&&(direct.vis>0||season!==null))return direct.vis;if(season===null){const seasons=items.filter(x=>x.entryId===entryId&&x.season!==null);if(seasons.length)return Math.max(...seasons.map(x=>x.vis));}return 0;}
function rvSetWorkVis(c,e,n,season=null){const level=rvLevel(n);c.appearances=[...new Set([...(c.appearances||[]),e.id])];const old=c.interpretations||[],i=old.findIndex(x=>x.entryId===e.id&&x.season===season),next=old.filter(x=>!(x.entryId===e.id&&x.season===season));next.splice(i<0?next.length:i,0,{entryId:e.id,title:e.title,season,vis:level});c.interpretations=next;}
function rvCharacterRating(c,work){if(globalThis.rv3)return rv3.rating(c,work);if(work){return `<div class="small-text rv-general-label">${esc(work.title)} · Valoración de esta aparición</div>${rvVisPicker(rvWorkVis(c,work.id),'character-work-vis',`data-work="${esc(work.id)}"`,20,0)}<button class="btn small ghost" data-action="rv214-character-general">Ver perfil global</button>${work.type==='tv'?`<button class="btn small outline" data-action="rv-interpret" data-id="${esc(work.id)}">Valorar temporadas</button>`:''}<div class="rv214-general-summary"><span>En Personajes</span>${rvVis(rv214CharacterVis(c))}</div>`;}const manual=rv214Override(c)!==null;return `<div class="rv214-rating-head"><strong>${manual?'Valoración personalizada':'Mejor aparición'}</strong>${manual?'<button class="btn small outline" data-action="rv214-auto-character">Usar mejor aparición</button>':''}</div>${rvVisPicker(rv214CharacterVis(c),'character-vis','',20,0)}<p class="small-text">${manual?'No modifica las valoraciones de las obras.':'Puedes personalizarla aquí sin cambiar las valoraciones de las obras.'}</p>`;}
function rvBubbleView(c){return c.bubbleView?posterView({posterView:c.bubbleView}):{...posterView(c),mode:'cover'};}
function rvOpenBubbleCrop(c){rvRememberCharacterScroll();UI.rvCrop={id:c.id,bubble:true};UI.posterEditor=true;UI.posterDraft=rvBubbleView(c);renderModal('Ajustar burbuja · '+c.name,posterEditorMarkup(c,false),{size:'wide'});}
function rvOpenCharacterCrop(c,image=null){rvRememberCharacterScroll();UI.rvCrop={id:c.id,image};UI.posterEditor=true;UI.posterDraft=image?{mode:'cover',x:50,y:50,zoom:100}:posterView(c);renderModal('Ajustar encuadre · '+c.name,posterEditorMarkup({...c,poster:image||c.poster},false),{size:'wide'});}
function rvCloseCharacterCrop(){const id=UI.rvCrop?.id||UI.characterId;UI.rvCrop=null;UI.posterEditor=false;UI.posterDraft=null;if(id){if(UI.rv224Manage===id)rv224Manager(characterById(id));else renderCharacterProfile(id);}}

// 2.27 — explicitly link existing identities, independently of the featured slots.
function rv227PickerOwner(ctx=UI.characterPicker){return ctx?.kind==='collection'?collectionById(ctx.id):byId(ctx?.id);}
function rv227SameActor(c,a){return c.actorId&&a.id?Number(c.actorId)===Number(a.id):!!c.actorName&&!!a.name&&normTitle(c.actorName)===normTitle(a.name);}
function rv227RoleMatches(c,a){const role=normTitle(c.name),other=normTitle(a.character),parts=String(a.character||'').split(/[/|]/).map(normTitle);return !!role&&(role===other||parts.includes(role)||String(c.name).split(/[/|]/).map(normTitle).includes(other));}
function rv227CastCandidates(a){return store.characters.filter(c=>rv227SameActor(c,a)).sort((c,d)=>Number(rv227RoleMatches(d,a))-Number(rv227RoleMatches(c,a))||c.name.localeCompare(d.name,'es'));}
function rv227PickerRow(c,owner,ctx){
 const isEntry=ctx.kind==='entry',featured=(owner.featuredCharacters||[]).includes(c.id),linked=!isEntry||(c.appearances||[]).includes(owner.id)||featured,full=isEntry&&(owner.featuredCharacters||[]).length>=rv226Limit(owner);
 const photo=isEntry?rv221AppearancePhoto(c,owner.id):c;
 return `<div class="cast-row rv227-character-row" data-picker-character="${esc(c.id)}"><span class="cast-photo">${validImg(photo.poster)?poster({...photo,title:c.name}):svg('drama',21)}</span><span class="cast-name"><strong>${esc(c.name)}</strong><small>${esc(c.actorName||'Sin intérprete')}${isEntry&&linked?' · Vinculado':''}</small></span><div class="rv227-picker-actions">${linked?`<button type="button" class="btn small ${featured?'outline':'primary'}" data-action="toggle-highlight" data-id="${esc(c.id)}" ${!featured&&full?'disabled title="Añade un espacio para destacar"':''}>${featured?'Quitar destacado':'Destacar'}</button>`:`<button type="button" class="btn small outline" data-action="rv227-link-character" data-id="${esc(c.id)}">Vincular</button>`}</div></div>`;
}
function rv227PickerResults(){
 const ctx=UI.characterPicker,owner=rv227PickerOwner(ctx);if(!owner)return '';
 const terms=rv217LibraryTerms(ctx.query).split(/\s+/).filter(Boolean),match=(...parts)=>{const t=rv217LibraryTerms(parts.join(' '));return terms.every(q=>t.includes(q));},limit=ctx.limit||40;
 if(ctx.tab==='cast'){
   if(ctx.loading)return '<p class="small-text">Cargando reparto…</p>';
   if(!Array.isArray(UI.castData))return '<p class="small-text">Consulta el reparto de esta obra para encontrar personajes y vincular los que ya tienes.</p>';
   const list=UI.castData.map((a,i)=>({a,i,candidates:rv227CastCandidates(a)})).filter(({a,candidates})=>match(a.character,a.name,...candidates.map(c=>c.name)));
   if(!list.length)return '<p class="small-text">No hay resultados para esta búsqueda.</p>';
   return list.slice(0,limit).map(({a,i,candidates})=>{
     const exact=candidates.filter(c=>rv227RoleMatches(c,a)),linked=exact.find(c=>(c.appearances||[]).includes(owner.id));
     return `<article class="rv227-cast-result"><div class="cast-row"><span class="cast-photo">${validImg(imgPath(a.profile_path))?`<img ${rv33Image(imgPath(a.profile_path,'w185'))} loading="lazy" decoding="async" alt="">`:svg('drama',21)}</span><span class="cast-name"><strong>${esc(a.character||'Personaje sin nombre')}</strong><small>${esc(a.name||'')}</small></span>${linked?'<span class="small-text">Vinculado</span>':exact.length?'':`<button type="button" class="btn small outline" data-action="add-cast-person" data-cast-index="${i}">${candidates.length?'Crear otro personaje':'Crear y vincular'}</button>`}</div>${candidates.length?`<div class="rv227-cast-matches"><small>${exact.length?'Coincidencias en tu biblioteca':'Mismo intérprete · comprueba si es el mismo personaje'}</small>${candidates.slice(0,8).map(c=>rv227PickerRow(c,owner,ctx)).join('')}${candidates.length>8?'<p class="small-text">Puedes ver las demás fichas en Mi biblioteca.</p>':''}</div>`:''}</article>`;
   }).join('')+rv227PickerMore(list.length,limit);
 }
 const chars=store.characters||[],featured=new Set(owner.featuredCharacters||[]),linked=c=>featured.has(c.id)||(ctx.kind==='entry'&&(c.appearances||[]).includes(owner.id));
 if(!ctx.relatedIds){ctx.relatedIds=new Set();if(ctx.kind==='entry'){for(const col of store.collections){const works=rv210IncludedWorks(col);if(works.some(e=>e.id===owner.id))for(const e of works)ctx.relatedIds.add(e.id);}}}const relatedIds=ctx.relatedIds;
 const candidates=ctx.tab==='suggestions'?chars.filter(c=>linked(c)||(ctx.kind==='entry'&&((c.appearances||[]).some(id=>relatedIds.has(id))||(UI.castData||[]).some(a=>rv227SameActor(c,a))))):chars;
 const list=candidates.filter(c=>match(c.name,c.actorName)).sort((a,b)=>Number(featured.has(b.id))-Number(featured.has(a.id))||Number(linked(b))-Number(linked(a))||a.name.localeCompare(b.name,'es'));
 return (list.slice(0,limit).map(c=>rv227PickerRow(c,owner,ctx)).join('')||`<p class="small-text">${terms.length?'No se encontraron personajes.':ctx.tab==='suggestions'?'Aún no hay vinculados ni sugerencias. Busca un personaje que ya exista en Mi biblioteca.':'Todavía no tienes personajes registrados.'}</p>`)+rv227PickerMore(list.length,limit);
}
function rv227PickerMore(total,limit){return total>limit?`<button type="button" class="btn outline" data-action="rv227-picker-more">Cargar más · ${Math.min(total,limit)} de ${total}</button>`:'';}
function characterPickerMarkup(){
 const ctx=UI.characterPicker,owner=rv227PickerOwner(ctx);if(!owner)return '<p>No se encontró la ficha.</p>';
 ctx.tab??='suggestions';ctx.query??='';ctx.limit??=40;
 const n=(owner.featuredCharacters||[]).length,limit=ctx.kind==='entry'?rv226Limit(owner):Infinity;
 const tabs=[['suggestions','Vinculados y sugerencias'],['library','Mi biblioteca'],...(ctx.kind==='entry'&&owner.tmdbId?[['cast','Reparto TMDB']]:[])];
 return `<div class="rv1-picker rv227-picker"><div class="rv226-slots"><div><strong>${n} ${limit===Infinity?'destacados':`de ${limit} destacados`}</strong><p class="small-text">Vincular una ficha no ocupa un espacio. Solo lo ocupa Destacar.</p>${limit!==Infinity&&limit>5?`<small>${limit-5} ${limit===6?'espacio adicional':'espacios adicionales'} en esta obra</small>`:''}</div>${limit!==Infinity?`<div class="actions">${limit>5&&n<limit?'<button type="button" class="btn small ghost" data-action="rv226-slot-remove">− Quitar espacio libre</button>':''}<button type="button" class="btn small outline" data-action="rv226-slot-add" ${n<limit?'disabled title="Utiliza primero los espacios disponibles"':''}>+ Añadir espacio</button></div>`:''}</div><div class="rv227-picker-tabs" role="group" aria-label="Origen de personajes">${tabs.map(([v,label])=>`<button type="button" class="chip ${ctx.tab===v?'active':''}" data-action="rv227-picker-tab" data-tab="${v}" aria-pressed="${ctx.tab===v}">${label}</button>`).join('')}</div><label class="rv218-catalog-search rv227-picker-search">${svg('search',17)}<input id="rv227-picker-query" type="search" autocomplete="off" placeholder="Buscar personaje o intérprete…" value="${esc(ctx.query)}" aria-label="Buscar personaje o intérprete"></label>${ctx.tab==='cast'?`<div class="actions"><button type="button" class="btn small outline" data-action="load-cast" ${ctx.loading||!store.settings.tmdbToken?'disabled':''}>${UI.castData?'Actualizar reparto':'Consultar reparto TMDB'}</button>${!store.settings.tmdbToken?'<small class="small-text">Configura TMDB en Ajustes.</small>':''}</div>`:''}<div id="rv227-picker-results" class="cast-list">${rv227PickerResults()}</div><div class="actions rv227-picker-footer"><button class="btn small outline" data-action="new-character">${svg('plus',15)} Crear manualmente</button><button class="btn small primary" data-action="finish-characters">Terminar</button></div></div>`;
}
function renderCharacterPicker(){const ctx=UI.characterPicker;if(!ctx)return;const same=UI.modalId==='Personajes destacados'&&ctx.lastRenderedTab===ctx.tab,old=$('#rv227-picker-results'),scroll=same?(old?.scrollTop||0):0;renderModal('Personajes destacados',characterPickerMarkup(),{size:'rv1-full'});ctx.lastRenderedTab=ctx.tab;const results=$('#rv227-picker-results');if(results)results.scrollTop=scroll;}
document.addEventListener('input',e=>{if(e.target.id!=='rv227-picker-query'||!UI.characterPicker)return;UI.characterPicker.query=e.target.value;UI.characterPicker.limit=40;const results=$('#rv227-picker-results');if(results){results.innerHTML=rv227PickerResults();results.scrollTop=0;}});
async function rv227LinkCharacter(c,e,ctx,button){
 if(!c||!e)return;
 const previous=c.appearances;button.disabled=true;c.appearances=[...new Set([...(c.appearances||[]),e.id])];
 try{await saveStore();}catch{c.appearances=previous;button.disabled=false;return;}
 if(UI.characterPicker===ctx&&UI.modalId==='Personajes destacados')renderCharacterPicker();
 toast('Personaje vinculado. Puedes destacarlo o valorar su aparición.');
}
function upsertCast(actor,entry){const name=String(actor.character||'').trim(),actorName=String(actor.name||'').trim(),actorId=Number(actor.id)||null;
 if(!name||!actorId)return null;
 let c=(store.characters||[]).find(c=>c.actorId===actorId&&normTitle(c.name)===normTitle(name));
 if(!c){c={id:uuid(),name,actorName,actorId,roleKey:normTitle(name),poster:imgPath(actor.profile_path),tmdbProfile:imgPath(actor.profile_path),posterView:{mode:'cover',x:50,y:50,zoom:100},vis:0,generalOverride:null,starred:false,qualityCustom:[],qualities:[],qualityOverride:false,workQualities:[],appearances:[],updatedAt:ISO()};store.characters.push(c)}
 c.appearances=c.appearances||[];if(!c.appearances.includes(entry.id))c.appearances.push(entry.id);
 return c;
}
function renderNav(){const items=[['inicio','Inicio','home'],['buscar','Buscar','search'],['descubrir','Descubrir','compass'],['biblioteca','Mi biblioteca','library'],['top','Top','trophy'],['colecciones','Colecciones','collection'],['honor','Salón de Honor','award'],['pendientes','Pendientes','clock'],['estadisticas','Estadísticas','stats'],['ajustes','Ajustes','settings']];$('#sidebar-nav').innerHTML=items.map(([id,label,icon])=>`<button class="nav-item ${UI.page===id||(UI.page==='collection-detail'&&id===rv20OriginPage())?'active':''}" type="button" data-action="navigate" data-page="${id}"><span class="nav-icon">${svg(icon)}</span><span class="nav-label">${label}</span>${id==='pendientes'&&pending().length?`<span class="nav-count">${pending().length}</span>`:''}</button>`).join('')}
function render(){globalThis.rv234ForYou?.route();globalThis.rv234Stats?.route();renderNav();const headings={inicio:['Inicio','Tu mundo de películas y series'],buscar:['Buscar','Encuentra cualquier película o serie'],descubrir:['Descubrir','Encuentra tu próxima película o serie'],biblioteca:['Mi biblioteca','Todo lo que has visto, en un solo lugar'],peliculas:['Películas','Tus películas vistas y puntuadas'],series:['Series','Todas tus series, con su nota general y temporadas independientes'],top:['Top','Tus favoritas, según tus notas y Vis'],colecciones:['Colecciones',''],honor:['Salón de Honor',''], 'collection-detail':['Colecciones',''],pendientes:['Pendientes','Tu lista de próximas historias'],estadisticas:['Estadísticas','Tus valoraciones de un vistazo'],ajustes:['Ajustes','Personalización y copias de seguridad']};const [h,sub]=headings[UI.page]||headings.inicio;$('#page-heading').innerHTML=`<h1>${esc(h)}</h1>`;
  const pages={inicio:renderHome,buscar:renderSearch,descubrir:renderDiscover,biblioteca:renderLibrary,peliculas:()=>renderOnlyType('movie'),series:()=>renderOnlyType('tv'),top:renderTop,colecciones:renderCollections,honor:renderHonor,'collection-detail':renderCollectionDetail,pendientes:renderPending,estadisticas:renderStatistics,ajustes:renderSettings};const main=$('#main');main.classList.toggle('page-enter',lastAnimatedPage!==UI.page);main.innerHTML=(pages[UI.page]||renderHome)();lastAnimatedPage=UI.page;if(UI.page==='inicio')initializeHomeCarousels();if(UI.page==='ajustes')rv221RefreshStorage();globalThis.rvAlbum?.wake();globalThis.rvVitrine?.wake();globalThis.rvCinema?.sync();
}
function demoNotice(){return store.settings.demo&&store.entries.length===0&&store.collections.length===0?`<div class="notice"><div><strong>Vista de ejemplo.</strong> Las cifras, películas y portadas son ilustrativas; no están en tu biblioteca.</div><button class="btn small outline" data-action="exit-demo">Empezar mi biblioteca</button></div>`:''}
function sectionHead(title,action='',label='Ver todas'){return `<div class="section-head"><h2>${title}</h2>${action?`<button class="link-btn" type="button" data-action="${action}">${esc(label)} ${svg('arrow',17)}</button>`:''}</div>`}
function homeMeritList(e){
 const all=orderedMerits(e),shown=all.slice(0,2),hidden=all.slice(2);
 if(!shown.length)return '';
 return `<span class="merit-badges card home-merit-badges">${shown.map(m=>`<span class="merit-chip" style="--merit-color:${m.color};${rv29Contrast(m.color)}" title="${esc(m.name)}: ${esc(m.description||'Sin descripción')}" aria-label="${esc(m.name)}">${meritIconMarkup(m,15)}<span class="merit-chip-name">${esc(m.name)}</span></span>`).join('')}${hidden.length?`<span class="home-merit-more" title="${esc(hidden.map(m=>m.name).join(' · '))}" aria-label="${hidden.length} méritos adicionales: ${esc(hidden.map(m=>m.name).join(', '))}">+${hidden.length}</span>`:''}</span>`;
}
function mediaCard(e,demo=false,home=false){const auto=rv231Auto(e);return `<button type="button" class="media-card ${home?'home-summary-card':''}" data-action="${demo?'demo-click':'open-entry'}" data-id="${esc(e.id)}"><div class="media-art">${home?homePoster(e):poster(e)}</div><div class="media-body"><div class="media-title">${esc(e.title)}</div>${hasScore(e)||auto!==null?`<div class="media-valuation-line"><div class="media-score"><span class="score-with-vis">${rv231Small(e,auto)}${badges(e.badges)}</span></div><div class="media-merits-zone">${home?homeMeritList(e):meritList(e,'card')}</div></div>`:`<div class="media-sub">${kindText(e.type)} · Sin puntuar</div>`}</div></button>`}
function collectionSpot(c,demo=false){const avg=demo?c.avg:averageCollection(c);return `<button type="button" class="collection-spot collection-backdrop"${collectionBackdropStyle(c)} data-action="${demo?'demo-click':'open-collection'}" data-id="${esc(c.id)}"><span class="collection-spot-content"><span class="collection-image">${collectionCoverMarkup(c)}</span><span class="collection-info"><strong>${esc(c.name)}</strong>${c.sub?`<p>${esc(c.sub)}</p>`:`<p>${collectionTypeName(c.kind)} · ${collectionMediaName(c)}</p><span class="home-collection-score">${collectionScoreBlock(avg,c.badges)}</span>`}</span></span></button>`}

function homeCarousel(kind,items,renderCard){
 const n=items.length;
 const center=0;
 const cards=items.map((item,i)=>`<div class="home-carousel-item" data-slide-index="${i}" data-cycle="0">${renderCard(item)}</div>`).join('');
 return `<div class="home-carousel home-carousel-${kind}" data-home-carousel="${kind}" data-count="${n}" data-center="${center}"><div class="home-carousel-track" data-home-carousel-track tabindex="0" role="region" aria-label="${kind==='seen'?'Últimas vistas, ordenadas de más reciente a más antigua':'Colecciones destacadas'}">${cards}</div>${n>1?`<button class="home-carousel-arrow home-carousel-prev" hidden type="button" data-action="carousel-step" data-direction="-1" aria-label="Anterior">‹</button><button class="home-carousel-arrow home-carousel-next" hidden type="button" data-action="carousel-step" data-direction="1" aria-label="Siguiente">›</button>`:''}</div>`;
}
const demoEntries=[
  {id:'demo-a',title:'Transformers One',type:'movie',poster:'assets/demo-transformers.webp',rating:8.5,badges:3},
  {id:'demo-b',title:'Dune: Parte dos',type:'movie',poster:'assets/demo-dune.webp',rating:9,badges:4},
  {id:'demo-c',title:'Godzilla y Kong: El nuevo imperio',type:'movie',poster:'assets/demo-godzilla.webp',rating:7.5,badges:2},
  {id:'demo-d',title:'Deadpool y Lobezno',type:'movie',poster:'assets/demo-deadpool.webp',rating:8,badges:2}
];
const demoPending=[
  {id:'dp-a',title:'Interstellar',poster:'assets/demo-interstellar.webp',type:'movie'},
  {id:'dp-b',title:'Dark',poster:'assets/demo-dark.webp',type:'tv'},
  {id:'dp-c',title:'The Batman',poster:'assets/demo-batman.webp',type:'movie'}
];
function statCards(entries,isDemo=false){
 const viewed=isDemo?142:entries.filter(e=>e.watched).length;
 const scored=isDemo?138:entries.filter(e=>e.watched&&hasScore(e)).length;
 const total=isDemo?256:entries.filter(e=>e.watched&&hasScore(e)).reduce((n,e)=>n+(Number(e.badges)||0),0);
 const data=[['film','Vistas',viewed],['star','Puntuadas',scored],['vis','Vis totales',total]];
 return `<div class="stats-grid stats-grid-three">${data.map(([ic,label,num])=>`<div class="stat-card"><span class="stat-icon">${svg(ic,34)}</span><div class="stat-info"><div class="stat-label">${label}</div><div class="stat-value">${num}</div></div></div>`).join('')}</div>`
}
function pendingArt(e){return `<div class="pending-art">${validImg(e?.poster)?`<img class="pending-art-backdrop" ${rv33Image(e.poster)} alt="" loading="lazy" decoding="async">`:''}<div class="pending-art-foreground">${poster(e)}</div></div>`}
function pendingTeaser(items,demo=false){return `<div class="pending-panel"><div class="pending-head"><h2><span>◷</span> Pendientes (${demo?'12':items.length})</h2><button class="btn primary" data-action="surprise">${svg('shuffle',19)} Sorpréndeme</button></div><div class="pending-grid">${items.slice(0,3).map(e=>`<button type="button" class="pending-card" data-action="${demo?'demo-click':'open-entry'}" data-id="${esc(e.id)}">${pendingArt(e)}<strong>${esc(e.title)}</strong></button>`).join('')}<button type="button" class="pending-more" data-action="navigate" data-page="pendientes"><span class="plus">+</span><span>Ver lista completa</span></button></div></div>`}
function rv210Featured(e,demo=false){const auto=rv231Auto(e),last=demo?null:rv233Activity(e);return `<button type="button" class="rv210-featured score-tone-${scoreTone(e.rating??rv231Rounded(auto))}" data-action="${demo?'demo-click':'open-entry'}" data-id="${esc(e.id)}">${!demo?globalThis.rvCinema?.layer("home",e.id)||"":""}<span class="rv213-featured-stage"><span class="rv210-featured-art">${poster(e)}</span></span><span class="rv210-featured-info"><span class="rv210-featured-kicker">${svg('eye',15)} ${demo?'Última reproducción · ejemplo':'Última reproducción'}</span><strong>${esc(e.title)}</strong><small>${kindText(e.type)}${e.year?' · '+esc(e.year):''}</small><span class="rv210-featured-score">${hasScore(e)||auto!==null?`${rv231Small(e,auto)}${badges(e.badges)}`:''}</span>${!demo?`<small class="rv210-featured-date">${last?.episode?rv233EpisodeLabel(last)+' · ':''}${esc(rv210DateLabel(last?.at))}</small>`:''}<span class="rv210-featured-merits">${homeMeritList(e)}</span></span></button>`;}
function rv210RecentCard(e,demo=false){const auto=rv231Auto(e),last=demo?null:rv233Activity(e);return `<button type="button" class="media-card rv210-recent-card" ${last?.episode?`title="${rv233EpisodeLabel(last)} · ${esc(rv210DateLabel(last.at))}"`:''} data-action="${demo?'demo-click':'open-entry'}" data-id="${esc(e.id)}"><span class="media-art">${poster(e)}</span><span class="media-body"><strong class="media-title">${esc(e.title)}</strong><span class="rv210-recent-score">${hasScore(e)||auto!==null?rv231Small(e,auto):'<small>Sin nota</small>'}${badges(e.badges)}</span></span></button>`;}
function renderHome(){const isDemo=store.settings.demo&&store.entries.length===0&&store.collections.length===0;
 const last=isDemo?demoEntries:rv210Recent(store.entries);const cols=isDemo?[{id:'starwars',name:'Star Wars',cover:'assets/demo-starwars.webp',avg:7.8,badges:3,kind:'universe'},{id:'marvel',name:'Universo Marvel',cover:'assets/demo-marvel.webp',sub:'Saga EG: 8,30 · Saga DD: —',badges:0,kind:'universe'}]:store.collections.filter(c=>!c.parentId);
 let html=demoNotice();
 html+=`<section class="section rv210-home-seen">${!isDemo&&last.length?sectionHead('Últimas vistas','rv210-viewings-all'):sectionHead('Últimas vistas')}${last.length?`<div class="rv210-home-layout ${last.length===1?'rv210-single':''}">${rv210Featured(last[0],isDemo)}${last.length>1?`<div class="rv210-previous">${homeCarousel('seen',last.slice(1),e=>rv210RecentCard(e,isDemo))}</div>`:''}</div>`:`<div class="empty rv210-home-empty">${svg('eye')}<strong>Aún no hay reproducciones registradas</strong><p>Registra una película con «Acabo de verla» o marca un capítulo visto en una serie.</p><button class="btn outline" data-action="navigate" data-page="biblioteca">Mi biblioteca</button></div>`}</section>`;
 html+=`<section class="section rv210-home-collections">${sectionHead('Colecciones destacadas','navigate-collections')}${cols.length?`${homeCarousel('collections',cols,c=>collectionSpot(c,isDemo))}`:`<div class="empty">${svg('layers')}<strong>Sin colecciones todavía</strong><p>Crea trilogías, sagas o universos. Cada colección calculará su promedio a partir de tus notas.</p><button class="btn primary" data-action="create-collection">${svg('plus',17)} Nueva colección</button></div>`}</section>`;

 return html}
function renderSearch(){return `${UI.pendingLink?`<div class="notice"><span>Buscando ficha para <strong>${esc(collectionById(UI.pendingLink.collectionId)?.name||'tu colección')}</strong>. Selecciona una película o serie para vincularla.</span><button class="btn small outline" data-action="cancel-link">← Volver a la colección</button></div>`:''}<div class="page-intro"><p>Escribe un título en la barra superior para buscar en TMDB, o crea una ficha manual.</p><button class="btn primary" data-action="create-manual">${svg('plus',17)} Película o serie manual</button></div><div class="search-filters">${[['all','Todo'],['movie','Películas'],['tv','Series']].map(([k,label])=>`<button class="chip ${UI.searchType===k?'active':''}" data-action="search-type" data-type="${k}">${label}</button>`).join('')}</div>${UI.searchLoading?`<div class="panel">Buscando «${esc(UI.search)}»…</div>`:UI.searchError?`<div class="empty">${svg('alert')}<strong>${UI.search?`No se pudo buscar «${esc(UI.search)}»`:'Búsqueda no disponible'}</strong><p>${esc(UI.searchError)}</p><div class="actions"><button class="btn primary" data-action="navigate" data-page="ajustes">Ir a Ajustes</button><button class="btn outline" data-action="create-manual">Crear ficha manual</button></div></div>`:UI.results.length?`<div class="media-grid">${UI.results.map(e=>mediaCard({...e,id:`${e.type}:${e.tmdbId}`})).join('')}</div><p class="small-text" style="margin-top:18px">Si no aparece la película que buscas, puedes crear una ficha manual.</p>`:UI.search?`<div class="empty">${svg('search')}<strong>No encontramos resultados</strong><p>Puedes crear el título manualmente y elegir su portada.</p><button class="btn primary" data-action="create-manual">Crear ficha manual</button></div>`:`<div class="empty">${svg('search')}<strong>¿Qué vas a valorar?</strong><p>Busca películas, series y títulos anunciados. Los resultados no se agregan a tu biblioteca hasta que los marques como vistos, pendientes o los puntúes.</p>${!store.settings.tmdbToken?`<button class="btn primary" data-action="navigate" data-page="ajustes">Configurar búsqueda TMDB</button>`:''}</div>`}`}
function rv217LibraryTerms(value){return String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('es').replace(/[^\p{L}\p{N}]+/gu,' ').trim();}
function rv217LibraryResults(){
 let list=store.entries.filter(rv231Library).filter(e=>UI.libraryType==='all'||e.type===UI.libraryType);if(UI.meritFilter!=='all')list=list.filter(e=>UI.meritFilter==='custom'?(e.meritCustom||[]).length:(e.meritFixed||[]).includes(UI.meritFilter));const query=rv217LibraryTerms(UI.libraryQuery),terms=query.split(/\s+/).filter(Boolean);
 if(terms.length)list=list.filter(e=>[e.title,e.originalTitle].some(title=>{const normalized=rv217LibraryTerms(title);return terms.every(t=>normalized.includes(t));}));
 list=entrySort(list,UI.librarySort);
 return list.length?`<div class="media-grid">${list.map(e=>mediaCard(e)).join('')}</div>`:UI.libraryQuery.trim()?`<div class="empty">${svg('search')}<strong>No hay coincidencias en tu biblioteca</strong><p>Prueba otro título o cambia los filtros.</p></div>`:`<div class="empty">${svg('library')}<strong>No hay obras en esta selección</strong><p>Las películas y series aparecen aquí al puntuarlas o marcarlas como vistas.</p><button class="btn primary" data-action="navigate" data-page="buscar">Buscar película o serie</button></div>`;
}
function renderLibrary(){return `<div class="sort-row rv217-library-filters"><div class="search-filters" style="margin:0">${[['all','Todo'],['movie','Películas'],['tv','Series']].map(([v,t])=>`<button class="chip ${UI.libraryType===v?'active':''}" data-action="library-type" data-type="${v}">${t}</button>`).join('')}</div><select class="selector" id="merit-filter" aria-label="Filtrar por Vis de Mérito"><option value="all" ${UI.meritFilter==='all'?'selected':''}>Todos los méritos</option>${MERITS.map(m=>`<option value="${m.id}" ${UI.meritFilter===m.id?'selected':''}>${m.name}</option>`).join('')}<option value="custom" ${UI.meritFilter==='custom'?'selected':''}>Personalizados</option></select><select class="selector" id="library-sort" aria-label="Ordenar biblioteca"><option value="rated" ${UI.librarySort==='rated'?'selected':''}>Por puntuación</option><option value="recent" ${UI.librarySort==='recent'?'selected':''}>Últimas vistas</option><option value="az" ${UI.librarySort==='az'?'selected':''}>Por nombre</option><option value="year" ${UI.librarySort==='year'?'selected':''}>Por año</option></select><label class="rv217-library-search" for="rv217-library-query">${svg('search',18)}<input id="rv217-library-query" type="search" autocomplete="off" aria-label="Buscar en mi biblioteca" placeholder="Buscar en mi biblioteca..." value="${esc(UI.libraryQuery)}"></label></div><div id="rv217-library-results">${rv217LibraryResults()}</div>`;}

function renderOnlyType(type){
 const isSeries=type==='tv';const list=entrySort(store.entries.filter(rv231Library).filter(e=>e.type===type),UI.librarySort);
 return `<div class="page-intro"><p>${isSeries?'Si todavía no eliges una nota general, verás el promedio de temporadas.':'Cada película conserva su propia valoración y Vis.'}</p><button class="btn primary" data-action="search-media" data-type="${type}">${svg('search',17)} Buscar ${isSeries?'serie':'película'}</button></div>
 <div class="sort-row"><div class="search-filters" style="margin:0"><span class="media-total">${list.length} ${isSeries?(list.length===1?'serie vista':'series vistas'):(list.length===1?'película vista':'películas vistas')}</span></div><select class="selector" id="library-sort" aria-label="Ordenar ${isSeries?'series':'películas'}"><option value="rated" ${UI.librarySort==='rated'?'selected':''}>Por puntuación</option><option value="recent" ${UI.librarySort==='recent'?'selected':''}>Últimas vistas</option><option value="az" ${UI.librarySort==='az'?'selected':''}>Por nombre</option><option value="year" ${UI.librarySort==='year'?'selected':''}>Por año</option></select></div>
 ${list.length?`<div class="media-grid">${list.map(e=>mediaCard(e)).join('')}</div>`:`<div class="empty">${svg(isSeries?'tv':'film')}<strong>${isSeries?'Todavía no tienes series vistas':'Todavía no tienes películas vistas'}</strong><p>${isSeries?'Las series que ya hayas puntuado aparecerán automáticamente aquí; no necesitas crear una colección llamada «Series».':'Las películas que marques como vistas o puntúes aparecerán aquí automáticamente.'}</p><button class="btn primary" data-action="search-media" data-type="${type}">Buscar ${isSeries?'serie':'película'}</button></div>`}`;
}
function renderPending(){const all=pending(),list=all.filter(e=>UI.pendingType==='all'||e.type===UI.pendingType),pick=list.find(e=>e.id===UI.randomPick?.id);if(!pick)UI.randomPick=null;
 return `<section class="rv226-pending"><header class="rv226-pending-head"><div><div class="eyebrow">Tu próxima historia</div><h2>${all.length} ${all.length===1?'obra por descubrir':'obras por descubrir'}</h2><p class="small-text">Tu lista personal, hasta que decidas verlas.</p></div><button class="btn primary rv226-surprise" data-action="surprise" ${!list.length?'disabled':''}>${svg('shuffle',19)} Sorpréndeme</button></header><div class="search-filters rv226-pending-filters">${[['all','Todos'],['movie','Películas'],['tv','Series']].map(([v,t])=>`<button class="chip ${UI.pendingType===v?'active':''}" data-action="pending-type" data-type="${v}" aria-pressed="${UI.pendingType===v}">${t} <small>${v==='all'?all.length:all.filter(e=>e.type===v).length}</small></button>`).join('')}</div>${pick?`<article class="rv226-random"><div class="rv226-random-art">${poster(pick)}</div><div class="rv226-random-info"><div class="eyebrow">Selección aleatoria</div><h3>${esc(pick.title)}</h3><p class="small-text">${kindText(pick.type)}${pick.year?' · '+esc(pick.year):''}</p><div class="actions"><button class="btn primary" data-action="open-entry" data-id="${esc(pick.id)}">Abrir ficha</button><button class="btn outline" data-action="surprise" ${list.length<2?'disabled':''}>${svg('shuffle',15)} Otra opción</button></div></div></article>`:''}<div class="rv226-pending-label"><strong>${UI.pendingType==='movie'?'Películas':UI.pendingType==='tv'?'Series':'Mi lista'}</strong><span class="small-text">${list.length} ${list.length===1?'obra':'obras'}</span></div>${list.length?`<div class="rv226-pending-grid">${list.map(e=>`<button type="button" class="rv226-pending-piece" data-action="open-entry" data-id="${esc(e.id)}"><span class="rv226-pending-poster">${poster(e)}</span><span class="rv226-pending-title">${esc(e.title)}</span><span class="small-text">${kindText(e.type)}${e.year?' · '+esc(e.year):''}</span></button>`).join('')}</div>`:`<div class="empty">${svg('clock')}<strong>Sin obras pendientes</strong><p>${all.length?'Prueba otra categoría.':'Busca una película o serie y pulsa «Añadir a pendientes».'}</p><button class="btn primary" data-action="${all.length?'pending-type':'navigate'}" ${all.length?'data-type="all"':'data-page="buscar"'}>${all.length?'Ver todas':'Buscar'}</button></div>`}</section>`;}

function renderCollections(){
 const roots=store.collections.filter(c=>!c.parentId||!collectionById(c.parentId));
 const filtered=roots.filter(c=>UI.collectionsType==='all'||collectionMediaType(c)===UI.collectionsType);
 const filters=[['all','Todas'],['movie','Películas'],['tv','Series'],['mixed','Mixtas']];
 return `<div class="page-intro"><div></div><div class="actions"><button class="btn outline" data-action="marvel-template">${svg('layers',16)} Plantilla Marvel</button><button class="btn primary" data-action="create-collection">${svg('plus',17)} Nueva colección</button></div></div>
 <div class="collection-filterbar" aria-label="Filtrar colecciones">${filters.map(([v,t])=>`<button class="chip ${UI.collectionsType===v?'active':''}" data-action="collections-type" data-type="${v}">${t}</button>`).join('')}</div>
 ${filtered.length?`<div class="collections-grid" data-sort-list="collection">${filtered.map(collectionTile).join('')}</div>`:`<div class="empty">${svg('layers')}<strong>${roots.length?'No hay colecciones en esta categoría':'Todavía no hay colecciones'}</strong><p>${roots.length?'Prueba otra categoría o crea una colección nueva.':'Puedes crear sagas de películas, grupos de series o colecciones mixtas. Marvel también tiene una plantilla cronológica editable.'}</p><button class="btn primary" data-action="create-collection">Crear colección</button></div>`}`;
}
function collectionTile(c){
 const children=store.collections.filter(x=>x.parentId===c.id);const avg=averageCollection(c);
 return `<div class="collection-sort-item collection-backdrop"${collectionBackdropStyle(c)} data-sort-item="collection" data-sort-id="${esc(c.id)}"><button type="button" class="collection-tile" data-action="open-collection" data-id="${esc(c.id)}"><span class="tile-icon">${collectionCoverMarkup(c)}</span><span class="tile-info"><span class="collection-category">${esc(collectionTypeName(c.kind))} · ${esc(collectionMediaName(c))}</span><strong>${esc(c.name)}</strong>${children.length?`<p>${children.length} subcolecciones</p><p>${children.map(sub=>esc(sub.name)+': '+fmtAvg(averageCollection(sub))).join(' · ')}</p>`:''}</span><span class="tile-rating">${collectionScoreBlock(avg,c.badges)}</span>${svg('arrow',20)}</button><span class="sort-grip collection-sort-grip" role="button" tabindex="0" data-sort-handle="collection" title="Arrastra para cambiar el orden; usa las flechas del teclado para mover" aria-label="Reordenar ${esc(c.name)}">⠿</span></div>`;
}
function renderCollectionDetail(){const c=collectionById(UI.collectionId);if(!c){UI.page='colecciones';return renderCollections()}
 const children=store.collections.filter(x=>x.parentId===c.id);const avg=averageCollection(c);const parent=c.parentId?collectionById(c.parentId):null;
 const badgePicker=Array.from({length:5},(_,i)=>`<button class="vis-button ${i<Number(c.badges||0)?'on':''}" data-action="collection-badge" data-n="${i+1}" data-id="${esc(c.id)}" aria-label="${i+1} Vis" title="${i+1} Vis">${visIcon}</button>`).join('');
 return `<div class="page-intro"><div class="actions"><button class="btn small outline" data-action="rv20-back">← Volver</button>${parent?`<button class="btn small ghost" data-action="open-collection" data-id="${esc(parent.id)}">${esc(parent.name)}</button>`:''}</div><div class="actions"><button class="btn outline" data-action="edit-collection" data-id="${esc(c.id)}">${svg('edit',16)} Editar</button>${validImg(c.cover)?`<button class="btn outline" data-action="edit-collection-cover" data-id="${esc(c.id)}">${svg('edit',16)} Ajustar portada</button>`:''}<button class="btn primary" data-action="add-slot" data-id="${esc(c.id)}">${svg('plus',16)} Añadir obra</button></div></div>
  <div class="panel collection-detail-panel collection-backdrop"${collectionBackdropStyle(c)}><div class="collection-detail-content"><div class="collection-detail-head"><div class="art">${collectionCoverMarkup(c)}</div><div class="collection-detail-title"><div class="eyebrow">${esc(collectionTypeName(c.kind))} · ${esc(collectionMediaName(c))}</div><h2>${esc(c.name)}</h2><div class="small-text">${esc(c.description||'')}</div><div class="collection-count">${rv210IncludedWorks(c).filter(hasScore).length} ${(rv210IncludedWorks(c).filter(hasScore).length===1)?'obra puntuada':'obras puntuadas'}</div></div>${collectionScoreBlock(avg,c.badges)}</div>
  <div class="divider"></div><div class="two-fields" style="align-items:center"><div><div class="form-label">Vis de esta colección</div><div class="badges-picker">${badgePicker}</div></div><div class="small-text">La media usa las notas individuales, sin Vis ni redondeo previo. Las obras sin puntuar y las secciones excluidas del promedio no cuentan.</div></div></div></div>
  ${children.length?`<section class="section">${sectionHead('Dentro de esta colección')}<div class="collections-grid">${children.map(collectionTile).join('')}</div></section>`:''}
  <section class="section"><div class="section-head"><h2>${c.kind==='universe'&&children.length?'Cronología propia / Obras directas':collectionMediaType(c)==='tv'?'Series de esta colección':'Obras y orden cronológico'}</h2><button class="btn small outline" data-rv29-add>+ Separador</button></div>
  ${(c.slots||[]).length?`<div class="timeline-list" data-rv29-list="${esc(c.id)}">${c.slots.map((slot,index)=>timelineRow(slot,index,c)).join('')}</div>`:`<div class="empty">${svg('film')}<strong>Sin títulos en esta sección</strong><p>Añade películas o series desde tu biblioteca, o registra un título cronológico que aún no hayas visto.</p><button class="btn primary" data-action="add-slot" data-id="${esc(c.id)}">Añadir obra</button></div>`}</section>${spotlightMarkup(c,true)}`}
function timelineRow(slot,index,c){if(slot.type==='separator')return `<article class="rv29-divider-row" data-rv29-slot="${esc(slot.id)}">${rv29Grip(slot.title)}<span class="rv29-divider-label"><i></i><strong>${esc(slot.title)}${slot.includeInAverage===false?'<small class="rv210-excluded">No promedia</small>':''}</strong><i></i></span><button class="square-btn" data-rv29-edit="${esc(slot.id)}" title="Editar separador" aria-label="Editar separador">${svg('edit',15)}</button><button class="square-btn" data-rv29-remove="${esc(slot.id)}" title="Quitar separador" aria-label="Quitar separador">×</button></article>`;const e=slot.entryId?byId(slot.entryId):null;const title=e?.title||slot.title||'Obra sin nombre';
 return `<article class="timeline-row ${e?'has-entry':'no-entry'}" data-rv29-slot="${esc(slot.id)}"><div class="timeline-no">${rv29Grip(title)}<span data-rv29-number>${String(c.slots.slice(0,index+1).filter(s=>s.type!=='separator').length).padStart(2,'0')}</span></div><div class="timeline-art">${e?poster(e):`<div class="poster-fallback">${slot.type==='tv'?'▤':'▣'}</div>`}</div><div class="timeline-main"><div class="eyebrow timeline-kind">${kindText(e?.type||slot.type)}${e?.year?' · '+esc(e.year):''}${e?.pending&&!e.watched?' · Pendiente':''}</div>${e?`<button class="timeline-title" data-action="open-entry" data-id="${esc(e.id)}" title="Abrir ficha">${esc(title)}</button>`:`<strong class="timeline-title-text">${esc(title)}</strong>`}${slot.note?`<p class="timeline-note">${esc(slot.note)}</p>`:''}${e&&validImg(e.poster)?`<button class="timeline-edit-cover" data-action="edit-poster" data-id="${esc(e.id)}" title="Ajustar esta misma portada">${svg('edit',14)} Ajustar portada</button>`:''}</div><div class="timeline-merits-zone">${e&&hasScore(e)?meritList(e,'rank'):''}</div><div class="timeline-rate">${e&&hasScore(e)?`<strong class="timeline-rating-number score-tone-${scoreTone(e.rating)}"><span>${fmtScore(e)}</span>${Number(e.rating)===10?`<span class="small-perfect-star" aria-label="Nota perfecta">★</span>`:''}</strong>${badges(e.badges)}`:`<span class="timeline-no-rating">Sin puntuar</span>`}</div><div class="timeline-actions">${e?`<button class="square-btn" title="Abrir ficha" aria-label="Abrir ficha" data-action="open-entry" data-id="${esc(e.id)}">↗</button>`:`<button class="btn small outline" data-action="link-slot" data-collection="${esc(c.id)}" data-slot="${esc(slot.id)}">Buscar ficha</button>`}<button class="square-btn" title="Quitar de la colección" aria-label="Quitar de la colección" data-action="remove-slot" data-collection="${esc(c.id)}" data-slot="${esc(slot.id)}">×</button></div></article>`;
}



const rankedWorks = type => globalThis.rv3?.live()?rv3.works(type):rated().filter(e=>e.type===type).sort((a,b)=>
  (Number(b.rating)-Number(a.rating))||
  (Number(b.badges||0)-Number(a.badges||0))||
  a.title.localeCompare(b.title,'es'));
const rankedCollections = () => store.collections
  .filter(c=>['saga','trilogy'].includes(c.kind))
  .map(c=>{
    const works=rv210IncludedWorks(c).filter(hasScore);
    const films=works.filter(e=>e.type==='movie').length;
    const series=works.filter(e=>e.type==='tv').length;
    const avg=averageCollection(c);
    const cover=validImg(c.cover)?c.cover:(works.find(e=>validImg(e.poster))?.poster||'');
    return {collection:c,avg,films,series,cover};
  })
  .filter(x=>x.avg!==null)
  .sort((a,b)=>
    (b.avg-a.avg)||
    (Number(b.collection.badges||0)-Number(a.collection.badges||0))||
    (b.films-a.films)||
    a.collection.name.localeCompare(b.collection.name,'es'));
function renderTop(){
 const type=UI.topType,limit=UI.topSize;
 const options=[['movie','Películas'],['tv','Series'],['collections','Sagas y trilogías'],['actors','Actores'],['characters','Personajes'],['custom','Personalizados']];
 if(['characters','actors','custom'].includes(type))return `<section class="top-page"><div class="top-header"><div class="top-tabs">${options.map(([id,label])=>`<button class="top-tab ${id===type?'active':''}" data-action="top-type" data-type="${id}">${esc(label)}</button>`).join('')}</div></div>${type==='actors'?rvActorTop():type==='custom'?rvCustomTop():renderCharacterTop()}</section>`;
 const rows=type==='collections'?rankedCollections():rankedWorks(type);
 const visible=limit===0?rows:rows.slice(0,limit);
 const filters=`<div class="top-header"><div class="top-tabs" role="group" aria-label="Clasificación">${options.map(([id,label])=>`<button class="top-tab ${id===type?'active':''}" type="button" data-action="top-type" data-type="${id}" aria-pressed="${id===type}">${esc(label)}</button>`).join('')}</div><div class="top-limit" role="group" aria-label="Cantidad de puestos">${[[10,'Top 10'],[25,'Top 25'],[0,'Todas']].map(([n,label])=>`<button class="chip ${limit===n?'active':''}" type="button" data-action="top-size" data-size="${n}" aria-pressed="${limit===n}">${label}</button>`).join('')}</div></div>`;
 const intro=type==='collections'?'Sagas y trilogías compiten por su promedio exacto, después sus Vis y, si empatan, el número de películas puntuadas. Los universos funcionan como contenedores de sus sagas.':type==='tv'?'Tu nota general tiene prioridad. Si falta, se usa el promedio de las temporadas puntuadas.':'Cada película participa por su nota y Vis, incluso si también pertenece a una saga.';
 const items=visible.map((item,i)=>{
  const isCol=type==='collections',obj=isCol?item.collection:item;
  const name=isCol?obj.name:obj.title;
  const img=isCol?item.cover:obj.poster;
  const cover=validImg(img)?(isCol?(validImg(obj.cover)?collectionCoverMarkup(obj,'top-collection-cover'):poster({poster:img,title:name})):poster(obj)):isCol?collectionCoverMarkup(obj,'top-collection-cover'):`<div class="top-cover-fallback">${svg(type==='tv'?'tv':'film',29)}</div>`;
  const info=isCol?`${collectionTypeName(obj.kind)}${obj.parentId&&collectionById(obj.parentId)?' · '+esc(collectionById(obj.parentId).name):''}`:kindText(obj.type)+(obj.year?' · '+esc(obj.year):'');
  const detail=isCol?`${item.films} ${item.films===1?'película':'películas'}${item.series?' · '+item.series+(item.series===1?' serie':' series'):''} puntuadas`:obj.rvAuto?'Promedio de temporadas':'';
  const score=isCol?fmtAvg(item.avg):fmtScore(obj);
  return `<button class="top-rank ${i<3?'rv226-leading':''} ${i===0?'top-first':''} ${Number(isCol?item.avg:obj.rating)===10?'rv22-perfect-rank':''} score-tone-${scoreTone(isCol?item.avg:obj.rating)}"${rankVisualStyle(isCol?item.avg:obj.rating)} type="button" data-action="${isCol?'open-collection':'open-entry'}" data-id="${esc(obj.id)}" aria-label="Puesto ${i+1}: ${esc(name)}, nota ${esc(score)}"><span class="top-position">${String(i+1).padStart(2,'0')}</span><div class="top-art">${cover}</div><div class="top-work"><strong class="top-name">${esc(name)}</strong><span class="top-info">${info}</span>${detail?`<span class="top-detail">${detail}</span>`:''}</div><div class="top-merits-zone">${!isCol?meritList(obj,'rank'):''}</div><div class="top-valuation">${isCol?collectionScoreBlock(item.avg,obj.badges):`<span class="score-with-vis">${Number(obj.rating)===10?`<span class="top-perfect-star" aria-label="Nota perfecta" title="Nota perfecta">★</span>`:''}<strong class="top-score">${esc(score)}${rv224Impression(obj)}</strong>${badges(obj.badges)}</span>`}</div><span class="top-open" aria-hidden="true">${svg('arrow',20)}</span></button>`;
 }).join('');
 return `<section class="top-page">${filters}<p class="top-help">${intro}</p><div class="top-results-heading"><span>${type==='collections'?'Sagas y trilogías':type==='movie'?'Películas':'Series'} puntuadas</span><span>${rows.length} ${rows.length===1?'resultado':'resultados'}</span></div>${rows.length?`<div class="top-list">${items}</div>`:`<div class="empty">${svg('trophy',37)}<strong>Todavía no hay obras para este Top</strong><p>${type==='collections'?'Crea una saga o trilogía e incorpora obras puntuadas.':'Puntúa tus primeras '+(type==='tv'?'series':'películas')+' y aparecerán aquí automáticamente.'}</p><button class="btn primary" data-action="navigate" data-page="${type==='collections'?'colecciones':'buscar'}">${type==='collections'?'Ver colecciones':'Buscar una obra'}</button></div>`}</section>`;
}
function renderStatistics(){return globalThis.rv234Stats?.render()||rv29Statistics()}
function renderSettings(){return `<div class="settings-grid"><section class="panel"><h3>Conectar búsqueda de películas</h3><p class="muted small-text">Para buscar portadas, información, películas anunciadas y series automáticamente, usa un token de lectura de TMDB. Las fichas manuales funcionan sin token.</p><form id="api-form" class="field" style="margin-top:16px"><label for="tmdb-token">TMDB · API Read Access Token</label><input id="tmdb-token" name="tmdb" type="password" autocomplete="off" placeholder="Pega aquí el token de lectura" value="${esc(store.settings.tmdbToken)}"><label for="omdb-key" style="margin-top:10px">OMDb · API Key (opcional)</label><input id="omdb-key" name="omdb" type="password" autocomplete="off" placeholder="Para IMDb / Rotten Tomatoes / Metacritic" value="${esc(store.settings.omdbKey)}"><button class="btn primary" type="submit">Guardar configuración</button></form><p class="small-text">Obtén el token en <a href="https://www.themoviedb.org/settings/api" target="_blank" rel="noopener noreferrer">themoviedb.org/settings/api</a>. No lo escribas directamente en el código de GitHub. OMDb es opcional: <a href="https://www.omdbapi.com/apikey.aspx" target="_blank" rel="noopener noreferrer">solicitar clave</a>. Las notas externas solo se consultan al pulsar «Mostrar notas externas».</p></section>
  <section class="panel"><h3>Distinciones personalizadas</h3><p class="small-text">Crea y edita Vis de Mérito y cualidades. El nombre y la descripción se comparten. El color y el símbolo son independientes en cada ficha.</p><button class="btn outline" data-rv-dist-manage>Gestionar distinciones</button></section><section class="panel"><h3>Identidad de RViw</h3><div class="actions" style="margin-bottom:14px"><span class="brand-icon" style="width:74px;height:74px;flex:0 0 74px"><img src="assets/RView-icon.png" alt="Logo oficial de RViw"></span><div><strong>Logo oficial</strong><p class="small-text">Tu diseño de la R está integrado en la página y también aparece como icono en la pestaña del navegador. El archivo original se conserva en assets/RView.png.</p></div></div></section>
  <section class="panel"><h3>Copias de seguridad</h3><p class="muted small-text">Exporta un archivo JSON que incluye películas, series, notas, Vis, colecciones, pendientes, portadas, créditos, capítulos, cromos, Legado, variantes históricas, cronología y progreso de la ceremonia. Las claves de API no se exportan.</p><div class="actions" style="margin-top:15px"><button class="btn primary" data-action="export-data">${svg('download',17)} Exportar biblioteca</button>${globalThis.rvCards?'<button type="button" class="btn small ghost" data-rc="backup">Copia anterior a 2.32</button>':''}<button class="btn small outline" data-action="rv-quality-backup-download">Copia anterior a 2.28</button><button class="btn outline" data-action="import-data">${svg('upload',17)} Importar copia</button></div><button class="btn small outline" style="margin-top:10px" data-action="rv-legacy-download">Exportar copia previa a Tops</button> <button class="btn small outline" data-action="rv-import-backup-download">Exportar copia previa a última importación</button><p class="small-text">Importar sustituye tu biblioteca actual, previa confirmación. Es recomendable exportar antes.</p></section>
  ${rv221StoragePanel()}<section class="panel"><h3>Presentación y almacenamiento</h3><p class="muted small-text">Tu biblioteca es privada en este navegador y no se sincroniza automáticamente con otros dispositivos. Para cambiar de PC, exporta e importa tu copia.</p><div class="actions" style="margin-top:15px"><button class="btn outline" data-action="toggle-demo">${store.settings.demo?'Desactivar':'Activar'} vista de ejemplo</button><button class="btn danger" data-action="clear-library">Vaciar biblioteca</button></div><p class="small-text">La vista de ejemplo solo se muestra si no has agregado datos reales.</p></section></div>`}

function renderModal(title,content,{size='',subtitle=''}={}){if(title!=='Personaje')rvRememberCharacterScroll();const layer=$('#modal-layer');const newlyOpened=layer.hidden;layer.hidden=false;UI.modalId=title;layer.innerHTML=`<div class="modal ${size} ${newlyOpened?'modal-opening':''}"><div class="modal-top"><div><h2>${esc(title)}</h2>${subtitle?`<p>${esc(subtitle)}</p>`:''}</div><button type="button" class="close" aria-label="Cerrar" data-action="close-modal">×</button></div><div class="modal-body">${content}</div></div>`;layer.scrollTop=0}
function closeModal(){
 if(UI.modalId==='Reseñas'&&UI.detail){rv231Back();return}
 if(['Nueva reseña','Editar reseña'].includes(UI.modalId)&&UI.detail){rv231Reviews();return}
 UI.rv231Origin=null;UI.rv231Remote=null;
 if(UI.rvCrop){rvCloseCharacterCrop();return}if(UI.modalId==='Gestionar imágenes'&&UI.rv224Manage){const id=UI.rv224Manage;UI.rv224Manage=null;renderCharacterProfile(id);return;}rvResetCharacterContext();UI.rvActorReturn=null;UI.coverCollectionId=null;UI.posterEditor=false;UI.posterDraft=null;UI.detail=null;UI.externalVisible=false;UI.externalData=null;UI.modalId=null;UI.characterId=null;UI.characterReturn=null;UI.characterPicker=null;UI.castData=null;UI.detailEdit=false;$('#modal-layer').hidden=true;$('#modal-layer').innerHTML='';globalThis.rvCards?.flush();globalThis.rvAlbum?.wake()}
function detailMarkup(e){const saved=byId(e.id);const isSeen=!!e.watched;const list=store.collections.filter(c=>(!c.parentId||c.kind!=='universe')&&collectionAccepts(c,e.type));const belongs=c=>(c.slots||[]).some(s=>s.entryId===e.id);
 const seasonSource=e.type==='tv'?rv230Source(e):e,series=rv231Series(seasonSource);
 const seasonPanel=series?rv231Editor(series):'';
 const collections=list.length?`<div class="divider"></div><div class="section-head"><h3 style="margin:0">Colecciones</h3></div><div class="calendar-row">${list.map(c=>`<label class="switch-row"><input type="checkbox" data-action="membership" data-collection="${esc(c.id)}" ${belongs(c)?'checked':''}> ${esc(c.name)}</label>`).join('')}</div>`:'';
 return `<div class="detail-hero"><div class="detail-poster">${poster(e)}</div><div class="detail-main"><div class="eyebrow">${kindText(e.type)}${e.tmdbId?' · TMDB':' · Ficha manual'}</div><h3>${esc(e.title)}</h3><div class="meta">${e.year?`<span class="pill muted">${esc(e.year)}</span>`:''}${e.runtime?`<span class="pill muted">${Number(e.runtime)} min</span>`:''}${e.genres?.slice(0,3).map(g=>`<span class="pill muted">${esc(g)}</span>`).join('')||''}${series&&globalThis.rv34?'':e.pending&&!e.watched?'<span class="pill">Pendiente</span>':isSeen?'<span class="pill green">Vista</span>':'<span class="pill muted">Sin ver</span>'}</div><p>${esc(e.overview||'Sin sinopsis disponible. Puedes añadir una descripción a una ficha manual.')}</p><div class="actions">${saved?globalThis.rvCinema?.button("work",e.id)||"":""}${saved&&rv231Library(e)?'<button class="btn outline" data-action="return-detail">Volver a ficha</button>':''}${!series&&!isSeen?`<button class="btn primary" data-action="mark-seen">${svg('check',16)} Marcar vista</button>`:''}${!isSeen&&!rv233Views(e).length&&!e.pending?`<button class="btn outline" data-action="add-pending">${svg('clock',16)} Añadir a pendientes</button>`:''}${e.pending&&!isSeen&&!rv233Views(e).length?`<button class="btn ghost" data-action="remove-pending">Quitar de pendientes</button>`:''}</div></div></div>
 ${validImg(e.poster)?`<div class="poster-adjust-bar"><button class="btn small outline" type="button" data-action="toggle-poster">${svg('edit',15)} ${UI.posterEditor?'Ocultar ajustes de portada':'Ajustar portada'}</button><span class="small-text">Puedes mostrarla completa o mover su encuadre.</span></div>${UI.posterEditor?posterEditorMarkup(e):''}`:''}<div class="details-fields"><div class="rating-row"><div class="field"><label for="rate-entry">${e.firstImpression?'Nota de primera impresión':'Tu nota general'}</label><select id="rate-entry" class="form-control" data-action="rate-entry">${series?rv231Options(scoreValue(e),series.average):ratingOptions(e.rating)}</select>${series&&!series.derived?rv231Reference(series.average,'Promedio de temporadas'):''}${rv225ImpressionEditor(e)}</div><div><div class="form-label">Vis · Prioridad entre notas iguales</div><div class="badges-picker">${Array.from({length:5},(_,i)=>`<button class="vis-button ${i<(e.badges||0)?'on':''}" data-action="entry-badge" data-n="${i+1}" aria-label="${i+1} Vis" title="${i+1} Vis" ${!isSeen&&!hasScore(e)&&rv27SeasonAverage(e)===null?'disabled':''}>${visIcon}</button>`).join('')}<span class="small-text" style="margin-left:12px">${e.badges||0} / 5</span></div></div></div><p class="small-text">${series?'Tu nota general tiene prioridad. Si la quitas, se muestra el promedio de las temporadas con nota.':'Al elegir una nota, se guarda automáticamente y la obra pasa a tu biblioteca de vistas. Puedes cambiarla después. Los Vis no alteran la nota.'}</p>
 <div class="divider"></div><div class="two-fields">${series&&globalThis.rv34?rv34.progressMarkup(seasonSource):`<div><div class="form-label">Reproducciones desde que usas RViw</div><div class="actions" style="margin-top:8px"><strong style="font-size:23px">${Number(e.watchCount)||0}</strong><button class="btn rv210-viewing-btn" data-action="add-viewing">${svg('eye',19)} Acabo de verla</button>${e.watchCount>0?'<button class="btn small ghost" data-action="remove-viewing" title="Deshacer la última reproducción">− Corregir</button>':''}</div><p class="small-text">No reconstruye veces anteriores ni cambia tu puntuación.</p></div>`}<div><div class="form-label">Notas de otras páginas</div><button class="btn small outline" style="margin-top:8px" data-action="external-ratings">${UI.externalVisible?'Ocultar':'Mostrar'} notas externas</button><p class="small-text">Ocultas para que no influyan en tu opinión.</p></div></div>
 ${UI.externalVisible?renderExternalMarkup():''}${seasonPanel}${collections}
 ${saved?`<div class="divider"></div><div class="actions"><button class="btn outline" data-action="edit-manual" ${saved.tmdbId?'disabled title="Solo fichas manuales"':''}>${svg('edit',16)} Editar ficha manual</button><button class="btn danger" data-action="delete-entry">Eliminar ficha</button></div>`:''}</div>`}
function posterEditorMarkup(e,isCollection=false){
 if(!validImg(e.poster))return '';
 const v=UI.posterDraft||posterView(e);
 return `<div class="poster-editor panel ${isCollection?'collection-cover-editor':''} ${UI.rvCrop?.bubble?'bubble-cover-editor':''}"><div class="poster-editor-preview"><div class="poster-editor-stage" id="poster-preview-stage">${poster({...e,posterView:v})}</div><span class="small-text">Vista previa · también puedes arrastrar la imagen</span></div><div class="poster-editor-controls"><div class="field"><label for="pv-mode">Cómo mostrar la imagen</label><select id="pv-mode" data-poster-control="mode"><option value="contain" ${v.mode==='contain'?'selected':''}>Mostrar portada completa</option><option value="cover" ${v.mode==='cover'?'selected':''}>Rellenar el espacio (recortar)</option></select></div><div class="field"><label for="pv-zoom">Ampliación <output id="pv-zoom-value">${v.zoom}%</output></label><input id="pv-zoom" data-poster-control="zoom" type="range" min="50" max="300" step="1" value="${v.zoom}"></div><div class="field"><label for="pv-x">Posición horizontal <output id="pv-x-value">${v.x}%</output></label><input id="pv-x" data-poster-control="x" type="range" min="0" max="100" step="1" value="${v.x}"></div><div class="field"><label for="pv-y">Posición vertical <output id="pv-y-value">${v.y}%</output></label><input id="pv-y" data-poster-control="y" type="range" min="0" max="100" step="1" value="${v.y}"></div><div class="actions"><button type="button" class="btn small outline flip332" data-action="flip-poster" aria-pressed="${!!v.flip}">Invertir horizontalmente</button><button class="btn small outline" data-action="reset-poster" type="button">Restablecer</button><button class="btn small primary" data-action="save-poster" type="button">Guardar encuadre</button><button class="btn small ghost" data-action="cancel-poster" type="button">Cancelar</button></div><p class="small-text">No modifica la imagen original. El encuadre se guarda y se incluye en tu copia de seguridad.</p></div></div>`;
}
function refreshPosterPreview(){
 const v=UI.posterDraft;if(!v)return;
 document.querySelector('[data-action="flip-poster"]')?.setAttribute('aria-pressed',String(!!v.flip));
 const image=$('#poster-preview-stage img');if(image)image.setAttribute('style',posterStyle({posterView:v}));
 ['zoom','x','y'].forEach(key=>{const el=$(`#pv-${key}-value`);if(el)el.textContent=`${v[key]}%`});
}
function ratingOptions(rating){return `<option value="" ${rating===null||rating===undefined?'selected':''}>Sin puntuar</option>`+Array.from({length:21},(_,i)=>{const n=i/2;return `<option value="${n}" ${Number(rating)===n&&rating!==null&&rating!==undefined?'selected':''}>${decimal(n)}</option>`}).join('')}
function renderDetailModal(){if(!UI.detail)return;const e=byId(UI.detail.id)||UI.detail;UI.detail=e;if(!rv231Library(e)||!byId(e.id))UI.detailEdit=true;const container=$('.modal',$('#modal-layer'));const previousTitle=UI.modalId;const scroll=container?.scrollTop||0;const view=!!byId(e.id)&&rv231Library(e)&&!UI.detailEdit;if(view&&!globalThis.rv3?.isBlocked())globalThis.rvCards?.flush();renderModal(view?'Ficha':'Valorar / Editar',view?detailReadMarkup(e):detailMarkup(e),{size:view?'rv1-full rv212-personal-modal':'wide'});const next=$('.modal',$('#modal-layer'));if(next)next.scrollTop=previousTitle===(view?'Ficha':'Valorar / Editar')?scroll:0;globalThis.rvCinema?.sync()}
async function openEntry(id){let e=byId(id);
 if(!e){const found=UI.results.find(x=>`${x.type}:${x.tmdbId}`===id);if(!found){toast('No se encontró esa ficha.');return}e=found;
   if(store.settings.tmdbToken){try{const full=await tmdb(`${e.type}/${e.tmdbId}`);e=adaptTmdb(full,e.type)}catch(err){toast('Se mostró la información disponible; no se pudo ampliar la ficha.')}}
 }
 if(UI.pendingLink){const link=UI.pendingLink;e=ensureEntry(e);attachTarget(e);autoLinkStubs(e);await saveStore();returnToLinkedCollection(link)}
 UI.rv231Remote=e.type==='tv'&&!e.id&&e.tmdbId&&rv230Entry(e)?e:null;
 if(UI.rv231Remote)e=rv230Entry(e);
 UI.detail=e;UI.detailEdit=false;UI.posterEditor=false;UI.posterDraft=null;UI.externalVisible=false;UI.externalData=null;renderDetailModal();
}
function renderExternalMarkup(){if(!UI.externalData)return `<div class="external-box small-text">Consulta las puntuaciones externas solamente cuando pulses el botón.</div>`;
 const {tmdb:tm,omdb:om,error}=UI.externalData;
 return `<div class="external-box"><div class="external-grid">${tm!==null&&tm!==undefined?`<div class="external-score"><div class="small-text">TMDB · Usuarios</div><strong>${decimal(tm,1)}/10</strong></div>`:''}${om?.imdbRating&&om.imdbRating!=='N/A'?`<div class="external-score"><div class="small-text">IMDb</div><strong>${esc(om.imdbRating)}/10</strong></div>`:''}${(om?.Ratings||[]).filter(x=>x.Source==='Rotten Tomatoes').map(x=>`<div class="external-score"><div class="small-text">Rotten Tomatoes</div><strong>${esc(x.Value)}</strong></div>`).join('')}${om?.Metascore&&om.Metascore!=='N/A'?`<div class="external-score"><div class="small-text">Metacritic</div><strong>${esc(om.Metascore)}/100</strong></div>`:''}</div>${error?`<p class="small-text">${esc(error)}</p>`:''}${!om&&!tm?'<p class="small-text">No hay datos externos disponibles con las claves configuradas.</p>':''}</div>`}
async function loadExternal(){const e=UI.detail;if(!e)return;
 UI.externalVisible=!UI.externalVisible;if(!UI.externalVisible){renderDetailModal();return}UI.externalData=null;renderDetailModal();
 let tm=null,om=null,error='';try{if(e.tmdbId&&store.settings.tmdbToken){const data=await tmdb(`${e.type}/${e.tmdbId}`);tm=data.vote_count?data.vote_average:null;}}
 catch(err){error='TMDB: '+err.message}
 if(store.settings.omdbKey){try{let imdb='';if(e.tmdbId&&store.settings.tmdbToken){const ids=await tmdb(`${e.type}/${e.tmdbId}/external_ids`);imdb=ids.imdb_id||''}
    const url=new URL('https://www.omdbapi.com/');url.searchParams.set('apikey',store.settings.omdbKey);if(imdb)url.searchParams.set('i',imdb);else url.searchParams.set('t',e.originalTitle||e.title);
    const res=await fetch(url);if(!res.ok)throw new Error(`HTTP ${res.status}`);const data=await res.json();if(data.Response==='True')om=data;else error+=` OMDb: ${data.Error||'Sin datos'}`;
 }catch(err){error+=' OMDb: '+err.message}}else{error+=(error?' ':'')+'Para ver IMDb, Rotten Tomatoes y Metacritic, añade una clave OMDb en Ajustes.'}
 if(!UI.detail||UI.detail.id!==e.id||!UI.externalVisible)return;UI.externalData={tmdb:tm,omdb:om,error};renderDetailModal();
}
function manualForm(entry=null){const e=entry||{title:'',year:'',type:'movie',overview:'',rating:null,badges:0,pending:false,watched:false,poster:''};UI.pendingImage=e.poster||'';
 renderModal(entry?'Editar ficha manual':'Crear ficha manual',`<form id="manual-form" class="field" data-entry="${esc(entry?.id||'')}"><div class="two-fields"><div class="field"><label for="m-title">Título *</label><input id="m-title" name="title" required maxlength="300" value="${esc(e.title)}" placeholder="Título de la película o serie"></div><div class="field"><label for="m-type">Tipo</label><select id="m-type" name="type"><option value="movie" ${e.type==='movie'?'selected':''}>Película</option><option value="tv" ${e.type==='tv'?'selected':''}>Serie</option></select></div></div><div class="field"><label for="m-year">Año (opcional)</label><input id="m-year" name="year" type="number" min="1888" max="2200" value="${esc(e.year)}" placeholder="2026"></div><div class="field"><label for="m-overview">Sinopsis o descripción (opcional)</label><textarea id="m-overview" name="overview" rows="3">${esc(e.overview)}</textarea></div><div class="field"><label>Portada personalizada</label><div class="actions"><div id="manual-cover-preview" class="preview-poster" style="background:#353347;display:grid;place-items:center;overflow:hidden">${validImg(UI.pendingImage)?`<img ${rv33Image(UI.pendingImage)} alt="Portada escogida" style="width:100%;height:100%;object-fit:cover">`:svg('film',30)}</div><button class="btn outline" type="button" data-action="pick-image" data-target="manual">${svg('upload',17)} Elegir imagen</button></div></div><div class="two-fields"><div class="field"><label for="m-rating">Puntuación (opcional)</label><select name="rating" id="m-rating">${e.type==='tv'?rv231Options(scoreValue(e),rv27SeasonAverage(e),false):ratingOptions(e.rating)}</select></div><div class="field"><label for="m-status">Si no hay puntuación</label><select name="status" id="m-status"><option value="pending" ${e.pending||!entry?'selected':''}>Añadir a pendientes</option><option value="watched" ${e.watched&&!hasScore(e)?'selected':''}>Marcar vista</option><option value="none" ${!e.pending&&!e.watched&&!!entry?'selected':''}>Solo guardar la ficha</option></select></div></div><p class="small-text">Asignar una nota la marcará automáticamente como vista. La portada se guarda localmente.</p><div class="actions"><button class="btn primary" type="submit">${svg('check',17)} ${entry?'Guardar cambios':'Crear ficha'}</button><button class="btn ghost" type="button" data-action="close-modal">Cancelar</button></div></form>`,{size:'narrow'});
}
function refreshCollectionCoverPreview(form=$('#collection-form')){
 if(!form)return;
 const preview=$('#collection-cover-preview',form),remove=$('[data-action="remove-collection-image"]',form);
 const original=collectionById(form.dataset.collection),cover=validImg(UI.pendingImage)?UI.pendingImage:'';
 const coverView=original&&cover===original.cover?collectionCoverView(original):{mode:'cover',x:50,y:50,zoom:100};
 if(preview)preview.innerHTML=collectionCoverMarkup({cover,coverView,kind:form.elements.kind.value,mediaType:form.elements.mediaType.value});
 if(remove){remove.hidden=!cover;remove.classList.toggle('hidden',!cover);}
}
function collectionForm(c=null){UI.pendingImage=c?.cover||'';const defaultMedia=c?collectionMediaType(c):(['movie','tv','mixed'].includes(UI.collectionsType)?UI.collectionsType:'mixed');const parents=store.collections.filter(x=>!x.parentId&&x.id!==c?.id);renderModal(c?'Editar colección':'Nueva colección',`<form id="collection-form" data-collection="${esc(c?.id||'')}" class="field"><div class="field"><label>Nombre *</label><input name="name" required maxlength="300" value="${esc(c?.name||'')}" placeholder="Star Wars, Saga EG, Trilogía..."/></div><div class="two-fields"><div class="field"><label>Tipo</label><select name="kind">${[['custom','Colección'],['trilogy','Trilogía'],['saga','Saga'],['universe','Universo']].map(([id,text])=>`<option value="${id}" ${c?.kind===id?'selected':''}>${text}</option>`).join('')}</select></div><div class="field"><label>Dentro de (opcional)</label><select name="parent"><option value="">Colección principal</option>${parents.map(p=>`<option value="${esc(p.id)}" ${c?.parentId===p.id?'selected':''}>${esc(p.name)}</option>`).join('')}</select></div></div><div class="field"><label>Contenido de la colección</label><select name="mediaType" aria-label="Contenido de la colección">${[['movie','Solo películas'],['tv','Solo series'],['mixed','Películas y series']].map(([v,t])=>`<option value="${v}" ${defaultMedia===v?'selected':''}>${t}</option>`).join('')}</select><small>Podrás crear sagas de películas, grupos de series o mezclarlas, sin usar una colección general llamada «Series».</small></div><div class="field"><label>Descripción (opcional)</label><textarea name="description" rows="3">${esc(c?.description||'')}</textarea></div><div class="field"><label>Imagen de colección (opcional)</label><div class="actions"><div id="collection-cover-preview" class="preview-poster" style="width:130px;height:110px;background:#353347;display:grid;place-items:center;overflow:hidden"></div><button class="btn outline" type="button" data-action="pick-image" data-target="collection">Elegir imagen</button><button class="btn ghost" type="button" data-action="remove-collection-image" ${validImg(UI.pendingImage)?'':'hidden'}>Quitar imagen</button></div></div><div class="actions"><button type="submit" class="btn primary">Guardar colección</button>${c?`<button type="button" class="btn danger" data-action="delete-collection" data-id="${esc(c.id)}">Eliminar colección</button>`:''}</div></form>`,{size:'narrow'});refreshCollectionCoverPreview();
}
function slotForm(colId){
 const c=collectionById(colId);if(!c)return;
 const available=entrySort(store.entries.filter(e=>canAssignEntry(c,e)&&!c.slots.some(s=>s.entryId===e.id)),'az');
 const list=available.map(e=>`<label class="bulk-entry"><input type="checkbox" name="chosenEntry" value="${esc(e.id)}" aria-label="Seleccionar ${esc(e.title)}"><span class="bulk-entry-cover">${poster(e)}</span><span class="bulk-entry-info"><strong>${esc(e.title)}</strong><small>${kindText(e.type)}${e.year?' · '+esc(e.year):''}${hasScore(e)?' · '+fmtScore(e):''}</small></span><span class="bulk-entry-check">${svg('check',16)}</span></label>`).join('');
 renderModal('Añadir a '+c.name,`<div class="field"><label for="slot-filter">Buscar entre las obras disponibles</label><input id="slot-filter" type="search" autocomplete="off" placeholder="Buscar película o serie…"><p class="small-text">Puedes añadir obras de otras colecciones; no se duplicarán dentro de esta.</p>${available.length?`<form id="slot-bulk-form" data-collection="${esc(c.id)}"><div id="bulk-entries" class="bulk-entries">${list}</div><div class="bulk-actions"><span id="bulk-count" aria-live="polite">0 seleccionadas</span><button class="btn primary" id="bulk-add-btn" type="submit" disabled>Añadir seleccionadas</button></div></form>`:`<p class="muted">No hay fichas libres para añadir. Puedes crear una nueva desde Buscar.</p>`}</div><div class="divider"></div><div class="field"><label>O añadir una entrada a la cronología (aunque no la hayas visto)</label><form id="slot-form" data-collection="${esc(c.id)}" class="field"><div class="two-fields"><input name="title" required maxlength="300" placeholder="Título de la obra"><select name="type"><option value="movie" ${collectionMediaType(c)==='tv'?'disabled':''}>Película</option><option value="tv" ${collectionMediaType(c)==='movie'?'disabled':collectionMediaType(c)==='tv'?'selected':''}>Serie</option></select></div><input name="note" maxlength="300" placeholder="Nota opcional: T1, universo alternativo..."/><button class="btn primary" type="submit">Añadir título sin puntuar</button></form></div><p class="small-text">Los títulos cronológicos sin ficha no afectan al promedio. Puedes buscarlos y vincularlos después.</p>`,{size:'wide'});
}
function updateBulkPicker(){
 const checkboxes=$$('#slot-bulk-form input[name="chosenEntry"]');const count=checkboxes.filter(x=>x.checked).length;
 const label=$('#bulk-count');if(label)label.textContent=`${count} ${count===1?'seleccionada':'seleccionadas'}`;
 const btn=$('#bulk-add-btn');if(btn){btn.disabled=!count;btn.textContent=count?`Añadir ${count} ${count===1?'obra':'obras'}`:'Añadir seleccionadas'}
}
function filterBulkPicker(){const needle=normTitle($('#slot-filter')?.value||'');$$('.bulk-entry').forEach(label=>{const text=label.querySelector('.bulk-entry-info strong')?.textContent||'';label.hidden=!!needle&&!normTitle(text).includes(needle)});}
function normTitle(text){return String(text||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'')}
function autoLinkStubs(entry){for(const c of store.collections){if(!collectionAccepts(c,entry.type)||c.slots.some(s=>s.entryId===entry.id))continue;const target=c.slots.find(s=>s.type===entry.type&&!s.entryId&&[entry.title,entry.originalTitle].filter(Boolean).some(t=>normTitle(s.title)===normTitle(t)));if(target)target.entryId=entry.id;}}
function attachTarget(e){if(!UI.pendingLink)return;const {collectionId,slotId}=UI.pendingLink,col=collectionById(collectionId),slot=col?.slots?.find(x=>x.id===slotId);if(slot&&slot.type!=='separator'){if(!collectionAccepts(col,e.type))toast('El tipo de obra no coincide con esta colección.');else if(col.slots.some(s=>s!==slot&&s.entryId===e.id))toast('Esta obra ya está en la colección.');else{slot.entryId=e.id;slot.type=e.type;slot.title='';}}UI.pendingLink=null}
function ensureAndLink(){const e=ensureEntry(UI.detail);UI.detail=e;attachTarget(e);autoLinkStubs(e);return e}
function addSlot(col,entry){if(!collectionAccepts(col,entry.type)){toast('Esta colección no admite ese tipo de obra.');return false}if(!col.slots)col.slots=[];if(col.slots.some(s=>s.entryId===entry.id))return false;const stub=col.slots.find(s=>!s.entryId&&s.type===entry.type&&normTitle(s.title)===normTitle(entry.title));if(stub){stub.entryId=entry.id;return true;}col.slots.push({id:uuid(),entryId:entry.id,title:'',type:entry.type,note:''});return true}
function makeMarvelTemplate(){
 let root=store.collections.find(c=>normTitle(c.name)==='universomarvel'||normTitle(c.name)==='marvel'&&!c.parentId);
 if(root&&store.collections.some(c=>c.parentId===root.id)){toast('Ya tienes una estructura Marvel. Puedes editarla directamente.');return}
 if(!root){root={id:uuid(),name:'Universo Marvel',kind:'universe',parentId:null,badges:0,description:'Universo organizado en las sagas cronológicas EG y DD. La división es personal y el orden se puede editar.',cover:'',slots:[]};store.collections.push(root)}
 const eg=[
 ['Eyes of Wakanda','tv'],['Captain America: The First Avenger','movie'],['Agent Carter','tv'],['Captain Marvel','movie'],['Iron Man','movie'],['Iron Man 2','movie'],['The Incredible Hulk','movie'],['Thor','movie'],['The Avengers','movie'],['Thor: The Dark World','movie'],['Iron Man 3','movie'],['Captain America: The Winter Soldier','movie'],['Guardians of the Galaxy','movie'],['I Am Groot','tv'],['Guardians of the Galaxy Vol. 2','movie'],['Daredevil','tv'],['Jessica Jones','tv'],['Avengers: Age of Ultron','movie'],['Ant-Man','movie'],['Luke Cage','tv'],['Iron Fist','tv'],['The Defenders','tv'],['Captain America: Civil War','movie'],['Black Widow','movie'],['Black Panther','movie'],['Spider-Man: Homecoming','movie'],['The Punisher','tv'],['Doctor Strange','movie'],['Thor: Ragnarok','movie'],['Ant-Man and the Wasp','movie'],['Avengers: Infinity War','movie'],['Avengers: Endgame','movie']
 ];
 const dd=[
 ['WandaVision','tv'],['Loki','tv'],['What If...?','tv'],['The Falcon and the Winter Soldier','tv'],['Shang-Chi and the Legend of the Ten Rings','movie'],['Spider-Man: Far From Home','movie'],['Eternals','movie'],['Spider-Man: No Way Home','movie'],['Hawkeye','tv'],['Doctor Strange in the Multiverse of Madness','movie'],['Moon Knight','tv'],['Black Panther: Wakanda Forever','movie'],['She-Hulk: Attorney at Law','tv'],['Ms. Marvel','tv'],['Thor: Love and Thunder','movie'],['Werewolf by Night','movie'],['The Guardians of the Galaxy Holiday Special','movie'],['Ant-Man and the Wasp: Quantumania','movie'],['Guardians of the Galaxy Vol. 3','movie'],['Secret Invasion','tv'],['The Marvels','movie'],['Echo','tv'],['Agatha All Along','tv'],['Deadpool & Wolverine','movie'],['Ironheart','tv'],['Daredevil: Born Again','tv'],['Captain America: Brave New World','movie'],['Thunderbolts*','movie'],['The Fantastic Four: First Steps','movie'],['Marvel Zombies','tv'],['Wonder Man','tv'],['VisionQuest','tv'],['Avengers: Doomsday','movie'],['Avengers: Secret Wars','movie']
 ];
 function build(name,items,note){return {id:uuid(),name,kind:'saga',parentId:root.id,badges:0,description:note,cover:'',slots:items.map(([title,type])=>({id:uuid(),entryId:null,title,type,note:''}))}}
 store.collections.push(build('Saga EG',eg,'Tramo de la cronología hasta Avengers: Endgame. Orden de consulta editable. Algunas series abarcan varias fechas.'));
 store.collections.push(build('Saga DD',dd,'Tramo posterior a Endgame y producciones vinculadas hacia Doomsday. Las historias multiversales no tienen un orden único; ajusta las posiciones a tu criterio.'));
 store.settings.demo=false;
}
async function pickImage(target){const input=$('#file-input');input.value='';input.accept='image/png,image/jpeg,image/webp';UI.imageTarget=target;const characterId=target==='character'?UI.characterId:null;const collectionFormAtPick=target==='collection'?$('#collection-form'):null;input.onchange=async()=>{
 if(!input.files?.[0])return;
 try{const image=await readImage(input.files[0]);if(target==='character'){const c=characterById(characterId);if(!c||UI.characterId!==characterId||UI.modalId!=='Personaje')return;rvOpenCharacterCrop(c,image);return}if(target==='collection'){if(!collectionFormAtPick||$('#collection-form')!==collectionFormAtPick)return;UI.pendingImage=image;refreshCollectionCoverPreview(collectionFormAtPick);return}UI.pendingImage=image;const place=$(`#${target==='manual'?'manual-cover-preview':'collection-cover-preview'}`);if(place)place.innerHTML=`<img src="${image}" alt="Imagen elegida" style="width:100%;height:100%;object-fit:cover">`}
 catch(err){toast(err.message)}
 };input.click()}
function exportData(){const cleaned={...store,settings:{demo:false}};const blob=new Blob([JSON.stringify(cleaned,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const anchor=document.createElement('a');anchor.href=url;anchor.download=`RViw_Biblioteca_${new Date().toISOString().slice(0,10)}.json`;document.body.append(anchor);anchor.click();anchor.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);toast('Copia de seguridad exportada.')}
function importData(){const input=$('#file-input');input.value='';input.accept='.json,application/json';input.onchange=async()=>{
 const f=input.files?.[0];if(!f)return;
 try{const raw=JSON.parse(await f.text());const next=normalizeImported(raw);if(!confirm(`¿Reemplazar tu biblioteca actual por ${next.entries.length} fichas y ${next.collections.length} colecciones? Esta acción también reemplaza el álbum de cromos. Se recomienda exportar primero.`))return;await rvBackupCurrent(store,'rview-before-import');const previous=store;store=next;try{await saveStore({retro:true})}catch(err){store=previous;throw err}UI.detail=null;UI.pendingLink=null;setPage('inicio');toast('Biblioteca importada correctamente.')}
 catch(err){toast('No se pudo importar: '+err.message)}
 };input.click()}
function formData(form){return Object.fromEntries(new FormData(form).entries())}
async function handleSubmit(ev){const form=ev.target;if(!form?.id)return;ev.preventDefault();const data=formData(form);
 if(form.id.startsWith('rv-')){try{await rvSubmit(form,data)}catch(err){toast(err.message)}return}
 try{
  if(form.id==='discover-filter-form'){discoverApply();return}
  if(form.id==='review-form'){
    const e=byId(form.dataset.entry);if(!e)return;
    const previous=(e.reviews||[]).find(r=>r.id===form.dataset.review);
    const text=String(data.text||'').trim().slice(0,20000);
    const date=String(data.date||'');
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||Number.isNaN(new Date(date+'T12:00:00').getTime())){toast('Selecciona una fecha válida.');return}
    const initial=previous?previous.kind==='initial':!(e.reviews||[]).length;
    if(initial&&!text){toast('Escribe tu primera reseña para guardar este recuerdo.');return}
    const rating=initial?(previous?previous.rating:(hasScore(e)?Number(e.rating):null)):(data.rating===''?null:Number(data.rating));
    const vis=initial?(previous?.badges??(Number(e.badges)||0)):Number(data.badges)||0;
    if(!initial&&rating!==null&&(!Number.isInteger(rating*2)||rating<0||rating>10)){toast('La nota debe estar entre 0 y 10 en pasos de 0,5.');return}
    if(!initial&&!text&&rating===null&&vis===0){toast('Escribe algo o asigna una nota o Vis a la reseña.');return}
    const now=ISO();
    const reviews=[...(e.reviews||[])];
    const next={date,text,rating,badges:vis,updatedAt:now};
    if(previous)reviews[reviews.indexOf(previous)]={...previous,...next};
    else reviews.push({id:uuid(),kind:initial?'initial':'later',createdAt:now,...next});
    if(await rv231StoreReviews(e,reviews))toast('Reseña guardada.');return;
  }
  if(form.id==='custom-quality-form'){
    const actor=form.dataset.actor==='true',c=actor?rv218ActorOwner(form.dataset.character):characterById(form.dataset.character);if(!c)return;const work=actor?null:form.dataset.work||null;if(!actor&&work!==(UI.rvCharacterWork||null))return;
    const name=String(data.name||'').trim().slice(0,36),description=String(data.description||'').trim().slice(0,250);
    if(!name){toast('Escribe un nombre para la cualidad.');return}
    const iconType=data.icon==='emoji'?'emoji':'svg';
    const iconValue=iconType==='emoji'?oneEmoji(data.emoji):CUSTOM_SVG_ICONS.includes(data.icon)?data.icon:'award';
    if(iconType==='emoji'&&!iconValue){toast('Escribe un solo emoji válido, o selecciona otro símbolo.');return}
    const scope=actor?c:rv228QualityEdit(c,work);if(!scope)return;
    scope.qualityCustom=scope.qualityCustom||[];
    let q=scope.qualityCustom.find(x=>x.id===form.dataset.quality);
    if(q)Object.assign(q,{distinctionId:rvDistId(data.distinctionId),name,description,iconType,iconValue,color:/^#[0-9a-f]{6}$/i.test(data.color||'')?data.color:'#c8a7f6'});
    else{q={id:uuid(),distinctionId:rvDistId(data.distinctionId),name,description,iconType,iconValue,color:/^#[0-9a-f]{6}$/i.test(data.color||'')?data.color:'#c8a7f6'};scope.qualityCustom.push(q);scope.qualities=[...new Set([...(scope.qualities||[]),'custom:'+q.id])]}
    c.updatedAt=ISO();await saveStore();render();if(actor)rvActorProfile(c.id);else renderCharacterProfile(c.id);toast('Cualidad personalizada guardada.');return;
  }
  if(form.id==='merits-form'){
    const e=UI.detail?byId(UI.detail.id):null;if(!e)return;
    const fixed=[...new FormData(form).getAll('fixed')];if(fixed.length>3){toast('Solo puedes elegir hasta 3 méritos fijos.');return}
    const max=meritCapacity(fixed);const customs=[];
    for(const row of rv227MeritRows(form)){const i=Number(row.dataset.customRow);
      const name=String(data[`customName${i}`]||'').trim(),description=String(data[`customDescription${i}`]||'').trim();
      if(!name&&description){toast('Escribe un nombre para el mérito personalizado con descripción.');return}
      if(name)customs.push({id:String(data[`customId${i}`]||uuid()),distinctionId:rvDistId(data[`customDist${i}`]),color:rvDistColor(data[`customColor${i}`],'#e7b3ff'),name:name.slice(0,24),description:description.slice(0,200),iconType:String(data[`customIconType${i}`]||'default'),iconValue:String(data[`customIconValue${i}`]||'')});
    }
    if(customs.length>max){toast('Quita un mérito personalizado antes de guardar.');return;}
    const previous={meritFixed:e.meritFixed,meritCustom:e.meritCustom,meritOrder:e.meritOrder,updatedAt:e.updatedAt},previousDefs=structuredClone(store.distinctions||[]);
    e.meritFixed=cleanMeritFixed(fixed);e.meritCustom=cleanMeritCustom(customs);const meritKeys=[...e.meritFixed.map(id=>'fixed:'+id),...e.meritCustom.map(m=>'custom:'+m.id)];e.meritOrder=[...(form._meritOrder||[]).filter(k=>meritKeys.includes(k)),...meritKeys.filter(k=>!(form._meritOrder||[]).includes(k))];e.updatedAt=ISO();try{await saveStore()}catch{Object.assign(e,previous);store.distinctions=previousDefs;return;}render();UI.detailEdit=false;renderDetailModal();toast('Vis de Mérito guardados.');return;
  }
  if(form.id==='character-form'){
    const name=String(data.name||'').trim().slice(0,180),actorName=String(data.actorName||'').trim().slice(0,180);if(!name){toast('Escribe un nombre.');return}
    let c=form.dataset.character?characterById(form.dataset.character):null;const creating=!c;
    const oldActor=c?rvActorKey(c):null;const pick=UI.rvActorPick&&UI.rvActorPick.name===actorName?UI.rvActorPick:null;UI.rvActorPick=pick;const nextActor=pick?(pick.actorId?'tmdb:'+pick.actorId:pick.manualActorKey):c&&c.actorName===actorName?oldActor:c?'manual:'+c.id:null;
    if(c&&oldActor!==nextActor&&!store.characters.some(x=>x.id!==c.id&&rvActorKey(x)===oldActor)&&store.customTops.some(t=>t.type==='actor'&&t.members.some(m=>m.ref===oldActor)&&t.members.some(m=>m.ref===nextActor))){toast('Este actor ya está en un mismo Top con otra ficha. Resuelve primero ese duplicado para no perder valoraciones.');return}
    if(!c){c={id:uuid(),name,actorName,actorId:null,roleKey:normTitle(name),poster:'',tmdbProfile:'',posterView:{mode:'cover',x:50,y:50,zoom:100},vis:UI.characterPicker?.kind==='entry'?0:1,generalOverride:null,starred:false,qualities:[],qualityCustom:[],qualityOverride:false,workQualities:[],appearances:[],updatedAt:ISO()};store.characters.push(c)}
    else{c.name=name;if(c.actorName!==actorName){c.actorId=null;c.manualActorKey=null}c.actorName=actorName;c.updatedAt=ISO()}
    if(UI.rvActorPick){const a=UI.rvActorPick;c.actorName=a.name;c.actorId=a.actorId||null;c.manualActorKey=a.manualActorKey||null;if(a.poster&&!c.tmdbProfile){c.tmdbProfile=a.poster;if(!c.poster)c.poster=a.poster}}UI.rvActorPick=null;if(oldActor&&oldActor!==rvActorKey(c))rvRekey(oldActor,rvActorKey(c),c);
    if(creating&&UI.characterPicker?.kind==='entry'){
      const e=byId(UI.characterPicker.id);if(e){c.appearances=c.appearances||[];if(!c.appearances.includes(e.id))c.appearances.push(e.id);}
    }else if(creating&&UI.characterPicker?.kind==='collection'){
      const col=collectionById(UI.characterPicker.id);if(col)col.featuredCharacters=[...new Set([...(col.featuredCharacters||[]),c.id])];
    }
    store.settings.demo=false;await saveStore();render();UI.posterEditor=false;UI.posterDraft=null;if(creating){UI.characterReturn=UI.characterPicker?.kind==='entry'?UI.characterPicker.id:null;rvResetCharacterContext(UI.characterReturn)}
    renderCharacterProfile(c.id);toast('Personaje guardado.');return;
  }
  if(form.id==='api-form'){store.settings.tmdbToken=String(data.tmdb||'').trim();store.settings.omdbKey=String(data.omdb||'').trim();await saveAndRender('Configuración de búsqueda guardada.',false);return}
  if(form.id==='manual-form'){
    const title=String(data.title||'').trim();if(!title){toast('Escribe un título.');return}
    const id=form.dataset.entry;const existing=id?byId(id):null;const e=existing||createEntry({title,type:data.type});
    Object.assign(e,{title,type:data.type==='tv'?'tv':'movie',year:String(data.year||''),overview:String(data.overview||''),poster:validImg(UI.pendingImage)?UI.pendingImage:'',updatedAt:ISO()});
    if(data.rating!=='')setRating(e,data.rating);else if(data.status==='watched'){e.declaredSeen=true;markSeen(e)}else if(data.status==='pending'&&!e.watched)addPending(e);else if(!existing){e.pending=false;e.watched=false}
    const link=UI.pendingLink;store.settings.demo=false;attachTarget(e);autoLinkStubs(e);closeModal();if(link)returnToLinkedCollection(link);await saveAndRender('Ficha guardada.',false);return;
  }
  if(form.id==='collection-form'){
    const name=String(data.name||'').trim();if(!name){toast('La colección necesita un nombre.');return}
    const old=form.dataset.collection?collectionById(form.dataset.collection):null;
    const c=old||{id:uuid(),slots:[],badges:0};Object.assign(c,{name,kind:data.kind,mediaType:['movie','tv','mixed'].includes(data.mediaType)?data.mediaType:'mixed',parentId:data.parent||null,description:String(data.description||''),cover:validImg(UI.pendingImage)?UI.pendingImage:'',coverView:old&&validImg(UI.pendingImage)&&UI.pendingImage===old.cover?collectionCoverView(old):{mode:'cover',x:50,y:50,zoom:100}});
    if(!old){store.collections.push(c);rv20RememberOrigin(c.id);}store.settings.demo=false;closeModal();UI.collectionId=c.id;UI.page='collection-detail';await saveAndRender('Colección guardada.',false);return;
  }
  if(form.id==='slot-bulk-form'){
    const c=collectionById(form.dataset.collection);if(!c)return;
    const ids=[...new FormData(form).getAll('chosenEntry')];let added=0;
    for(const id of ids){const e=byId(id);if(e&&addSlot(c,e))added++}
    if(!added){toast('No hay nuevas obras disponibles para añadir.');return;}
    closeModal();await saveAndRender(`${added} ${added===1?'obra añadida':'obras añadidas'} a la colección.`,false);return;
  }
  if(form.id==='slot-form'){
    const c=collectionById(form.dataset.collection);if(!c)return;const title=String(data.title||'').trim();if(!title){toast('Escribe un título.');return}
    if(!collectionAccepts(c,data.type==='tv'?'tv':'movie')){toast('El tipo de obra no coincide con esta colección.');return}
    const slotType=data.type==='tv'?'tv':'movie';
    const existing=store.entries.find(e=>e.type===slotType&&normTitle(e.title)===normTitle(title));
    if((c.slots||[]).some(s=>s.type===slotType&&normTitle(s.entryId?byId(s.entryId)?.title:s.title)===normTitle(title))){toast('Esta obra ya está en la colección.');return}
    c.slots.push({id:uuid(),entryId:existing?.id||null,title:existing?'':title,type:slotType,note:String(data.note||'')});closeModal();await saveAndRender('Obra incorporada a la cronología.',false);return;
  }
  if(form.id==='season-form'){
    const e=ensureAndLink();const n=Number(data.season);if(!Number.isInteger(n)||n<=0||n>300){toast('La temporada debe estar entre 1 y 300.');return}
    if(!Array.isArray(e.seasons))e.seasons=[];if(!e.seasons.some(s=>Number(s?.number??s?.season_number)===n))e.seasons.push({number:n,name:`Temporada ${n}`});e.seasons.sort((a,b)=>Number(a?.number??a?.season_number)-Number(b?.number??b?.season_number));
    UI.detail=e;UI.detailEdit=true;await saveAndRender('Temporada añadida.');return;
  }
 }catch(err){console.error(err);toast('No se pudieron guardar los cambios: '+err.message)}
}
function reorderCollection(sourceId,targetId,after=false){
 const source=collectionById(sourceId),target=collectionById(targetId);
 if(!source||!target||sourceId===targetId||(source.parentId||null)!==(target.parentId||null))return false;
 const siblings=store.collections.filter(c=>(c.parentId||null)===(source.parentId||null));
 const ids=siblings.map(c=>c.id),from=ids.indexOf(sourceId);
 if(from<0||!ids.includes(targetId))return false;
 ids.splice(from,1);ids.splice(ids.indexOf(targetId)+(after?1:0),0,sourceId);
 if(ids.every((id,i)=>id===siblings[i].id))return false;
 const lookup=new Map(siblings.map(c=>[c.id,c]));let i=0;
 store.collections=store.collections.map(c=>(c.parentId||null)===(source.parentId||null)?lookup.get(ids[i++]):c);
 return true;
}
function commitSort(kind,sourceId,targetId,after){
 const changed=kind==='collection'&&reorderCollection(sourceId,targetId,after);
 if(changed){render();saveStore();toast('Orden guardado.');}
 return changed;
}
function wireSorting(){
 let drag=null;
 const clean=()=>{
   if(!drag)return;
   drag.list.querySelectorAll('[data-sort-item]').forEach(el=>el.classList.remove('sort-before','sort-after','sort-picked'));
   drag.handle.classList.remove('sort-grip-active');
   drag.ghost?.remove();drag=null;
   document.body.classList.remove('sort-in-progress');
 };
 const dropTarget=(x,y)=>{
   if(!drag)return null;
   const at=document.elementFromPoint(x,y)?.closest('[data-sort-item]');
   if(!at||!drag.list.contains(at)||at===drag.source||at.dataset.sortItem!==drag.kind)return null;
   const bounds=at.getBoundingClientRect();


   const grid=drag.list.classList.contains('collections-grid');
   const twoCols=grid&&getComputedStyle(drag.list).gridTemplateColumns.split(' ').length>1;
   const after=twoCols?x>bounds.left+bounds.width/2:y>bounds.top+bounds.height/2;
   return {item:at,id:at.dataset.sortId,after};
 };
 document.addEventListener('pointerdown',ev=>{
   const handle=ev.target.closest('[data-sort-handle="collection"]');
   if(!handle||ev.button!==0||drag)return;
   const source=handle.closest('[data-sort-item]'),list=source?.closest('[data-sort-list]');
   if(!source||!list||source.dataset.sortItem!=='collection')return;
   drag={handle,source,list,kind:source.dataset.sortItem,id:source.dataset.sortId,pointer:ev.pointerId,x:ev.clientX,y:ev.clientY,active:false,target:null,ghost:null};
   handle.setPointerCapture(ev.pointerId);ev.preventDefault();
 });
 document.addEventListener('pointermove',ev=>{
   if(!drag||drag.pointer!==ev.pointerId)return;
   if(!drag.active){
     if(Math.hypot(ev.clientX-drag.x,ev.clientY-drag.y)<7)return;
     drag.active=true;drag.source.classList.add('sort-picked');drag.handle.classList.add('sort-grip-active');
     document.body.classList.add('sort-in-progress');
     drag.ghost=document.createElement('div');drag.ghost.className='sort-drag-ghost';
     drag.ghost.textContent=drag.kind==='collection'?(drag.source.querySelector('.tile-info strong')?.textContent||'Colección'):(drag.source.querySelector('.timeline-title, .timeline-title-text')?.textContent||'Obra');
     document.body.append(drag.ghost);
   }
   ev.preventDefault();
   if(drag.ghost){drag.ghost.style.left=(ev.clientX+14)+'px';drag.ghost.style.top=(ev.clientY+14)+'px';}
   drag.list.querySelectorAll('[data-sort-item]').forEach(el=>el.classList.remove('sort-before','sort-after'));
   drag.target=dropTarget(ev.clientX,ev.clientY);
   if(drag.target)drag.target.item.classList.add(drag.target.after?'sort-after':'sort-before');

   if(ev.clientY<65)window.scrollBy(0,-18);
   else if(ev.clientY>innerHeight-65)window.scrollBy(0,18);
 });
 document.addEventListener('pointerup',ev=>{
   if(!drag||drag.pointer!==ev.pointerId)return;
   const d=drag,target=d.active?dropTarget(ev.clientX,ev.clientY)||d.target:null;
   clean();if(target)commitSort(d.kind,d.id,target.id,target.after);
 });
 document.addEventListener('pointercancel',ev=>{if(drag?.pointer===ev.pointerId)clean()});
 document.addEventListener('keydown',ev=>{
   if(ev.key==='Escape'&&drag){ev.preventDefault();clean();return;}
   const handle=ev.target.closest('[data-sort-handle="collection"]');
   if(!handle||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(ev.key))return;
   ev.preventDefault();const source=handle.closest('[data-sort-item]'),list=source?.closest('[data-sort-list]');
   if(!source||!list||source.dataset.sortItem!=='collection')return;
   const items=[...list.querySelectorAll('[data-sort-item]')];
   const index=items.indexOf(source),step=['ArrowUp','ArrowLeft'].includes(ev.key)?-1:1,target=items[index+step];
   if(!target)return;
   const changed=commitSort(source.dataset.sortItem,source.dataset.sortId,target.dataset.sortId,step>0);
   if(changed){const next=[...document.querySelectorAll('[data-sort-item]')].find(el=>el.dataset.sortId===source.dataset.sortId);next?.querySelector('[data-sort-handle]')?.focus();}
 });
}
async function handleClick(ev){if(Date.now()<badgeOrderSuppressUntil&&ev.target.closest('[data-badge-list]')){ev.preventDefault();ev.stopPropagation();return}const infoChip=ev.target.closest('.top-merits-zone .merit-chip, .media-merits-zone .merit-chip, .timeline-merits-zone .merit-chip, .character-rank-qualities .character-quality-badge');if(infoChip){ev.preventDefault();ev.stopPropagation();infoChip.focus();return}if(Date.now()<carouselClickSuppressedUntil&&ev.target.closest('[data-home-carousel]')){ev.preventDefault();return}const button=ev.target.closest('[data-action]');if(!button||button.disabled)return;const a=button.dataset.action,id=button.dataset.id;
 try{
  if(a.startsWith('rv-')){await rvClick(a,button);return}
  if(a.startsWith('discover-')){await discoverClick(a,button);return}
  if(a==='quality-color-toggle'){
    const shell=button.closest('[data-quality-color]'),picker=$('.quality-color-picker',shell);
    if(picker.hidden){for(const other of $$('.quality-color-picker:not([hidden])'))if(other!==picker)qualityColorPickerClose(other.closest('[data-quality-color]'));qualityColorPickerOpen(shell);button.focus();}else qualityColorPickerClose(shell);return;
  }
  if(a==='quality-color-cancel'||a==='quality-color-accept'){
    qualityColorPickerClose(button.closest('[data-quality-color]'),a==='quality-color-accept');rvQualityPreview();if(button.closest('#merits-form'))updateMeritOrderPreview();return;
  }
  if(a==='quality-color-preset'){
    const picker=button.closest('.quality-color-picker');if(!picker)return;
    picker._hsv=qualityColorRgbToHsv(qualityColorHexToRgb(button.dataset.color));qualityColorPickerSync(picker);return;
  }
  if(a.startsWith('impression-')){await rv225ImpressionAction(a,button);return;}
  if(a==='add-review'&&UI.detail){const e=byId(UI.detail.id);if(!e)return;renderModal('Nueva reseña',reviewForm(e),{size:'wide'});return}
  if(a==='edit-review'&&UI.detail){const e=byId(UI.detail.id),r=(e?.reviews||[]).find(r=>r.id===id);if(!r)return;renderModal('Editar reseña',reviewForm(e,r),{size:'wide'});return}
  if(a==='show-reviews'||a==='review-back'){rv231Reviews();return}
  if(a==='reviews-exit'){rv231Back();return}
  if(a==='delete-review'&&UI.detail){
    const e=byId(UI.detail.id),r=(e?.reviews||[]).find(r=>r.id===id);if(!r||!confirm('¿Eliminar esta reseña? La película, su nota oficial y las demás reseñas se conservarán.'))return;
    if(await rv231StoreReviews(e,e.reviews.filter(x=>x.id!==id)))toast('Reseña eliminada.');return;
  }
  if(a==='new-custom-quality'||a==='edit-custom-quality'){
    const actor=button.dataset.actor==='true',c=actor?rv218ActorOwner(UI.rvActorId):characterById(UI.characterId);if(!c)return;
    const view=actor?c:rv228QualityView(c,UI.rvCharacterWork);const q=a==='edit-custom-quality'?(view.qualityCustom||[]).find(q=>q.id===id):null;
    if(a==='edit-custom-quality'&&!q)return;
    renderModal(q?'Editar cualidad':'Crear cualidad',customQualityForm(view,q,actor),{size:'quality-modal'});return;
  }
  if(a==='custom-quality-back'){if(button.closest('form')?.dataset.actor==='true')rvActorProfile(UI.rvActorId);else if(UI.characterId)renderCharacterProfile(UI.characterId);return}
  if(a==='remove-custom-quality'){
    const actor=button.dataset.actor==='true',c=actor?rv218ActorOwner(UI.rvActorId):characterById(UI.characterId);if(!c)return;const work=actor?null:UI.rvCharacterWork,view=actor?c:rv228QualityView(c,work),q=(view.qualityCustom||[]).find(x=>x.id===id);if(!q||!confirm(`¿Quitar «${q.name}» ${actor?'del intérprete':work?'solo de esta obra':'del perfil global'}?`))return;
    const scope=actor?c:rv228QualityEdit(c,work);if(!scope)return;scope.qualityCustom=scope.qualityCustom.filter(x=>x.id!==id);scope.qualities=(scope.qualities||[]).filter(x=>x!=='custom:'+id);c.updatedAt=ISO();await saveStore();render();if(actor)rvActorProfile(c.id);else renderCharacterProfile(c.id);toast('Cualidad eliminada.');return;
  }
  if(a==='edit-merits'&&UI.detail){renderModal('Vis de Mérito',meritEditor(UI.detail),{size:'wide'});updateMeritForm();return}
  if(['rv227-merit-add','rv227-merit-edit','rv227-merit-remove'].includes(a)){
    const form=$('#merits-form');if(!form)return;
    if(a==='rv227-merit-add'){const max=meritCapacity($$('input[name="fixed"]:checked',form));if(rv227MeritRows(form).length>=max)return;const row=$$('[data-custom-row]',form).find(x=>x.hidden);if(!row)return;row.hidden=false;updateMeritForm();rv227MeritEdit(row,true);$('input[name^="customName"]',row).focus();return;}
    const row=button.closest('[data-custom-row]');if(!row||row.hidden)return;
    if(a==='rv227-merit-edit'){rv227MeritEdit(row,$('.rv227-merit-fields-body',row).hidden);return;}
    rv227ClearMerit(row,form);toast('Mérito retirado del borrador. Guarda para aplicar.');return;
  }
  if(a==='toggle-merit-icon-panel'){
    const panel=$(`[data-icon-panel="${Number(button.dataset.index)}"]`);if(panel)panel.hidden=!panel.hidden;return;
  }
  if(a==='choose-merit-icon'||a==='apply-merit-emoji'){
    const form=$('#merits-form'),i=Number(button.dataset.index);if(!form||!Number.isInteger(i)||i<0||i>3)return;
    let type=button.dataset.iconType||'default',value=button.dataset.iconValue||'';
    if(a==='apply-merit-emoji'){type='emoji';value=oneEmoji($(`[data-custom-emoji="${i}"]`,form)?.value);if(!value){toast('Escribe un solo emoji válido.');return}}
    form.querySelector(`[name="customIconType${i}"]`).value=type;
    form.querySelector(`[name="customIconValue${i}"]`).value=value;
    const row=form.querySelector(`[data-custom-row="${i}"]`);
    row.querySelector('.merit-icon-current').innerHTML=meritIconMarkup({icon:'award',iconType:type,iconValue:value},21);
    row.querySelectorAll('.merit-icon-option').forEach(el=>el.classList.toggle('selected',el.dataset.iconType===type&&el.dataset.iconValue===value));
    updateMeritOrderPreview();return;
  }

  if(a==='manage-characters'){
    UI.characterPicker={kind:button.dataset.kind,id};UI.castData=null;renderCharacterPicker();return;
  }
  if(a==='finish-characters'){
    if(UI.characterPicker?.kind==='entry'){UI.detail=byId(UI.characterPicker.id);UI.detailEdit=false;UI.characterPicker=null;renderDetailModal()}
    else{UI.characterPicker=null;closeModal();render()}
    return;
  }
  if(a==='rv227-picker-tab'||a==='show-all-characters'){
    const ctx=UI.characterPicker;if(!ctx)return;ctx.tab=a==='show-all-characters'?'library':button.dataset.tab;ctx.limit=40;renderCharacterPicker();return;
  }
  if(a==='rv227-picker-more'){const ctx=UI.characterPicker,box=$('#rv227-picker-results');if(!ctx||!box)return;const y=box.scrollTop;ctx.limit=(ctx.limit||40)+40;box.innerHTML=rv227PickerResults();box.scrollTop=y;return;}
  if(a==='back-character-picker'){renderCharacterPicker();return}
  if(a==='rv227-link-character'){
    const ctx=UI.characterPicker,e=ctx?.kind==='entry'?byId(ctx.id):null,c=characterById(id);await rv227LinkCharacter(c,e,ctx,button);return;
  }
  if(a==='load-cast'){
    const ctx=UI.characterPicker,e=ctx?.kind==='entry'?byId(ctx.id):null;if(!e?.tmdbId||ctx.loading)return;
    ctx.tab='cast';ctx.loading=true;renderCharacterPicker();
    try{const res=await tmdb(`${e.type}/${e.tmdbId}/${e.type==='tv'?'aggregate_credits':'credits'}`);if(UI.characterPicker!==ctx)return;UI.castData=(res.cast||[]).flatMap(a=>a.roles?.length?a.roles.map(r=>({...a,character:r.character})): [a]).filter(a=>a.character&&a.name);}
    catch(err){if(UI.characterPicker===ctx)toast('No se pudo obtener el reparto: '+err.message);}
    finally{ctx.loading=false;if(UI.characterPicker===ctx&&UI.modalId==='Personajes destacados')renderCharacterPicker();}
    return;
  }
  if(a==='add-cast-person'){
    const ctx=UI.characterPicker,e=ctx?.kind==='entry'?byId(ctx.id):null,cast=(UI.castData||[])[Number(button.dataset.castIndex)];if(!e||!cast)return;
    const candidates=rv227CastCandidates(cast),exact=candidates.find(c=>rv227RoleMatches(c,cast));if(exact){await rv227LinkCharacter(exact,e,ctx,button);return;}
    if(candidates.length&&!confirm('Ya tienes personajes de este intérprete. ¿Crear una ficha distinta en lugar de vincular una existente?'))return;
    const previous=structuredClone(store.characters);button.disabled=true;const c=upsertCast(cast,e);if(!c)return;
    try{await saveStore()}catch{store.characters=previous;button.disabled=false;return;}
    if(UI.characterPicker===ctx&&UI.modalId==='Personajes destacados')renderCharacterPicker();toast('Personaje creado y vinculado. Destácalo si lo deseas.');return;
  }
  if(a==='rv226-slot-add'||a==='rv226-slot-remove'){
    const ctx=UI.characterPicker,e=ctx?.kind==='entry'?byId(ctx.id):null;if(!e)return;
    const limit=rv226Limit(e),used=(e.featuredCharacters||[]).length;
    if(a==='rv226-slot-add'&&used<limit||a==='rv226-slot-remove'&&(limit<=5||used>=limit))return;
    const before=e.featuredExtra;button.disabled=true;e.featuredExtra=limit-5+(a==='rv226-slot-add'?1:-1);
    try{await saveStore();}catch(err){e.featuredExtra=before;button.disabled=false;toast('No se pudo guardar el cambio.');return;}
    if(UI.characterPicker===ctx)renderCharacterPicker();return;
  }
  if(a==='toggle-highlight'){
    const ctx=UI.characterPicker;const owner=ctx?.kind==='collection'?collectionById(ctx.id):byId(ctx?.id),c=characterById(id);if(!owner||!c)return;
    const existing=owner.featuredCharacters||[],oldAppearances=c.appearances;button.disabled=true;
    if(existing.includes(id)){owner.featuredCharacters=existing.filter(x=>x!==id)}else{
      if(ctx.kind==='entry'&&existing.length>=rv226Limit(owner)){toast('Añade un espacio para destacar otro personaje.');button.disabled=false;return}
      owner.featuredCharacters=[...existing,id];if(ctx.kind==='entry'){c.appearances=[...new Set([...(c.appearances||[]),owner.id])]}
    }
    try{await saveStore()}catch{owner.featuredCharacters=existing;c.appearances=oldAppearances;button.disabled=false;return;}if(UI.characterPicker===ctx)renderCharacterPicker();return;
  }
  if(a==='new-character'){
    rvResetCharacterContext();UI.rvActorPick=null;renderModal('Crear personaje',`<form id="character-form" class="field"><label>Nombre del personaje<input name="name" maxlength="180" required placeholder="Nombre"></label><label>Actor o actriz (opcional)<input name="actorName" maxlength="180" placeholder="Intérprete"></label>${rvActorSearchFields()}<button class="btn primary" type="submit">Crear personaje</button></form>`,{size:'narrow'});return;
  }
  if(a==='edit-character-info'){
    UI.rvActorPick=null;const c=characterById(UI.characterId);if(!c)return;
    renderModal('Editar personaje',`<form id="character-form" data-character="${esc(c.id)}" class="field"><label>Nombre<input name="name" maxlength="180" required value="${esc(c.name)}"></label><label>Actor o actriz<input name="actorName" maxlength="180" value="${esc(c.actorName||'')}"></label>${rvActorSearchFields(c)}<button class="btn primary">Guardar</button><button class="btn ghost" type="button" data-action="custom-quality-back">Cancelar</button></form>`,{size:'narrow'});return;
  }
  if(a==='rv228-more-characters'){
    const e=byId(button.dataset.work);if(!e)return;
    const rest=[...new Set(e.featuredCharacters||[])].map(characterById).filter(Boolean).slice(7);
    if(!rest.length)return;
    rvResetCharacterContext();UI.characterId=null;UI.characterReturn=null;
    renderModal('Más personajes destacados',`<div class="rv228-more-panel"><h3>${esc(e.title)}</h3><div class="spotlight-list rv228-more-list">${rest.map(c=>characterTile(c,e,true)).join('')}</div></div>`,{size:'wide'});return;
  }
  if(a==='open-character'){
    UI.rvActorReturn=null;
    const owner=button.dataset.work?byId(button.dataset.work):null;
    rvResetCharacterContext(owner?.id||null);UI.rv228MoreWork=button.dataset.rv228Overflow?owner?.id||null:null;UI.characterReturn=owner?.id||null;UI.posterEditor=false;UI.posterDraft=null;renderCharacterProfile(id);return;
  }
  if(a==='rv215-open-rank'){button.closest('[data-rv-rank]')?.querySelector('.rv-rank-name, .character-rank-name')?.click();return}
  if(a==='rv214-open-appearance'){
    const c=characterById(id),e=byId(button.dataset.work);if(!c||!e)return;
    rvResetCharacterContext(e.id);if(button.dataset.actor)UI.rvActorReturn=button.dataset.actor;
    UI.rv34Season=Number(button.dataset.season)||null;renderCharacterProfile(c.id);return;
  }
  if(a==='rv214-character-general'){const more=UI.rv228MoreWork;rvResetCharacterContext();UI.rv228MoreWork=more;renderCharacterProfile(UI.characterId);return}
  if(a==='character-back'){const e=byId(UI.characterReturn);if(e){UI.detail=e;UI.detailEdit=false;UI.characterId=null;UI.posterEditor=false;rvResetCharacterContext();renderDetailModal()}else closeModal();return}
  if(a==='toggle-character-star'){const c=characterById(UI.characterId);if(!c)return;c.starred=!c.starred;c.updatedAt=ISO();await saveStore();render();renderCharacterProfile(c.id);return}
  if(a==='rv214-auto-character'){const c=characterById(UI.characterId);if(!c||UI.rvCharacterWork)return;c.generalOverride=null;await saveStore();render();renderCharacterProfile(c.id);return}
  if(a==='character-rating-switch'){UI.rvShowGeneral=!UI.rvShowGeneral;renderCharacterProfile(UI.characterId);return}
  if(a==='character-season'||a==='character-work-vis'){
    const c=characterById(UI.characterId),e=byId(button.dataset.work);
    if(!c||!e||UI.rvCharacterWork!==e.id||UI.rv34Saving)return;
    const season=button.dataset.season?Number(button.dataset.season):null;
    if(season!==null&&(e.type!=='tv'||!rv27SeasonRows(e).some(row=>row.number===season)))return;
    if(a==='character-season'){
      UI.rv34Season=season;UI.rv221Preview=null;renderCharacterProfile(c.id);return;
    }
    if(season!==(UI.rv34Season??null))return;
    const next=rvLevel(button.dataset.n),direct=c.interpretations?.find(x=>x.entryId===e.id&&x.season===season)?.vis||0;
    if(next===direct||next>10&&direct<10)return;
    const auto=e.type==='tv'&&!c.countModes?.some(m=>m.id===e.id);
    if(auto&&season===null&&!direct&&next&&globalThis.rv3?.bestSeason(c,e)&&!confirm('En automático, la nota general pasará a contar en los Tops y las de temporada quedarán guardadas por separado. ¿Continuar?'))return;
    const before={appearances:c.appearances,interpretations:c.interpretations,updatedAt:c.updatedAt};
    UI.rv34Saving=true;
    try{rvSetWorkVis(c,e,next,season);c.updatedAt=ISO();await saveStore()}
    catch(err){Object.assign(c,before);toast('No se pudo guardar la valoración.');return}
    finally{UI.rv34Saving=false}
    render();if(UI.characterId===c.id&&UI.rvCharacterWork===e.id)renderCharacterProfile(c.id);return;
  }
  if(globalThis.rv3&&['character-vis','rv214-auto-character','reset-character-order','move-character'].includes(a))return;
  if(a==='character-vis'){const c=characterById(UI.characterId);if(!c)return;const next=rvLevel(button.dataset.n);if(UI.rvCharacterWork||next>10&&rv214CharacterVis(c)<10)return;c.generalOverride=next;await saveStore();render();renderCharacterProfile(c.id);return}
  if(a==='rv228-auto-quality'){const c=characterById(UI.characterId);if(!c||UI.rvCharacterWork||!rv228QualityManual(c))return;if(!confirm('¿Usar las cualidades de la mejor aparición? Se reemplazará tu personalización global. Las obras no cambiarán.'))return;rv228ResetQuality(c);c.updatedAt=ISO();await saveStore();render();renderCharacterProfile(c.id);return;}
  if(a==='toggle-character-quality'){
    const actor=button.dataset.actor==='true',c=actor?rv218ActorOwner(UI.rvActorId):characterById(UI.characterId),qid=button.dataset.quality;if(!c||!(actor?(RV219_ACTOR_IDS.has(qid)||(QUALITY_IDS.has(qid)&&(c.qualities||[]).includes(qid))):QUALITY_IDS.has(qid)))return;
    const scope=actor?c:rv228QualityEdit(c,UI.rvCharacterWork);if(!scope)return;scope.qualities=scope.qualities||[];scope.qualities=scope.qualities.includes(qid)?scope.qualities.filter(x=>x!==qid):[...scope.qualities,qid];c.updatedAt=ISO();await saveStore();render();if(actor)rvActorProfile(c.id);else renderCharacterProfile(c.id);return;
  }
  if(a==='adjust-character-image'){const c=characterById(UI.characterId);if(!c||!validImg(c.poster))return;rvOpenCharacterCrop(c);return}
  if(a==='change-character-image'){const c=characterById(UI.characterId);if(c&&confirm(`¿Cambiar la imagen de «${c.name}»?`))await pickImage('character');return}
  if(a==='reset-character-image'){const c=characterById(UI.characterId);if(c){c.poster=c.tmdbProfile||'';c.posterView={mode:'cover',x:50,y:50,zoom:100};UI.posterEditor=false;await saveStore();render();renderCharacterProfile(c.id)}return}
  if(a==='delete-character'){
    const c=characterById(UI.characterId);if(!c||!confirm(`¿Eliminar al personaje «${c.name}» y sus cualidades? Afectará a Actores y a los Tops personalizados vinculados.`))return;
    rvRemoveCharacter(c);
    store.characters=store.characters.filter(x=>x.id!==c.id);store.entries.forEach(e=>e.featuredCharacters=(e.featuredCharacters||[]).filter(x=>x!==c.id));store.collections.forEach(o=>o.featuredCharacters=(o.featuredCharacters||[]).filter(x=>x!==c.id));
    store.characterOrder=(store.characterOrder||[]).filter(x=>x!==c.id);UI.characterId=null;closeModal();await saveAndRender('Personaje eliminado.',false);return;
  }
  if(a==='move-character'){
    const list=characterSort(),i=list.findIndex(x=>x.id===id),j=i+Number(button.dataset.step);if(i<0||j<0||j>=list.length)return;
    [list[i],list[j]]=[list[j],list[i]];store.characterOrder=list.map(x=>x.id);store.characterManualOrder=true;await saveAndRender('',false);return;
  }
  if(a==='reset-character-order'){store.characterOrder=[];store.characterManualOrder=false;await saveAndRender('Top ordenado por Vis.',false);return}
  if(a==='carousel-step'){homeCarousels.get(button.closest('[data-home-carousel]')?.dataset.homeCarousel)?.shift(Number(button.dataset.direction));return}
  if(a==='navigate'){setPage(button.dataset.page);return}
  if(a==='edit-detail'){UI.detailEdit=true;renderDetailModal();return}
  if(a==='return-detail'){UI.detailEdit=false;renderDetailModal();return}
  if(a==='rv210-viewings-all'){rv210OpenViewings('all',true);return}
  if(a==='go-library'){UI.librarySort='recent';setPage('biblioteca');return}
  if(a==='navigate-collections'){setPage('colecciones');return}
  if(a==='close-modal'){closeModal();return}
  if(a==='demo-click'){toast('Este título pertenece a la vista de ejemplo. Registra tus propias películas para abrir fichas.');return}
  if(a==='exit-demo'||a==='toggle-demo'){store.settings.demo=a==='exit-demo'?false:!store.settings.demo;await saveAndRender('',false);return}
  if(a==='search-type'){UI.searchType=button.dataset.type;queueSearch();render();return}
  if(a==='top-type'){globalThis.rvFocus?.remember('top',true);UI.topType=button.dataset.type;UI.rvTopId=null;UI.rv222Manage=null;UI.rv222Focus=null;render();globalThis.rvFocus?.restore('top');return}
  if(a==='top-size'){UI.topSize=Number(button.dataset.size);render();return}
  if(a==='library-type'){UI.libraryType=button.dataset.type;render();return}
  if(a==='collections-type'){UI.collectionsType=button.dataset.type;render();return}
  if(a==='search-media'){UI.searchType=button.dataset.type;UI.search='';UI.results=[];UI.searchError='';$('#global-search').value='';setPage('buscar');return}
  if(a==='pending-type'){UI.pendingType=button.dataset.type;UI.randomPick=null;render();return}
  if(a==='edit-poster'){
    const e=byId(id);if(!e||!validImg(e.poster))return;
    UI.detail=e;UI.detailEdit=true;UI.posterDraft=posterView(e);UI.posterEditor=true;UI.externalVisible=false;UI.externalData=null;renderDetailModal();return;
  }
  if(a==='toggle-poster'){
    UI.posterEditor=!UI.posterEditor;UI.posterDraft=UI.posterEditor?posterView(UI.detail):null;renderDetailModal();return;
  }
  if(a==='adjust-bubble-image'){const c=characterById(UI.characterId);if(c&&validImg(c.poster))rvOpenBubbleCrop(c);return;}
  if(a==='cancel-poster'){if(UI.rvCrop){rvCloseCharacterCrop();return}if(UI.characterId&&UI.posterEditor){UI.posterEditor=false;UI.posterDraft=null;renderCharacterProfile(UI.characterId);return}if(UI.coverCollectionId){closeModal();return}UI.posterEditor=false;UI.posterDraft=null;renderDetailModal();return;}
  if(a==='flip-poster'&&UI.posterDraft){UI.posterDraft.flip=!UI.posterDraft.flip;refreshPosterPreview();return}
  if(a==='reset-poster'){UI.posterDraft={mode:UI.coverCollectionId||UI.characterId?'cover':'contain',x:50,y:50,zoom:100};['mode','x','y','zoom'].forEach(k=>{const input=$(`[data-poster-control="${k}"]`);if(input)input.value=UI.posterDraft[k]});refreshPosterPreview();return;}
  if(a==='save-poster'){
    if(UI.rvCrop?.visualId){await rv221SaveCrop(button);return;}
    if(UI.rvCrop?.bubble){const c=characterById(UI.rvCrop.id);if(c&&UI.posterDraft){const previous=c.bubbleView;button.disabled=true;c.bubbleView=posterView({posterView:UI.posterDraft});try{await saveStore()}catch(error){if(previous===undefined)delete c.bubbleView;else c.bubbleView=previous;button.disabled=false;toast('No se guardó el encuadre.');return}render();rvCloseCharacterCrop();toast('Encuadre de burbuja guardado.')}return;}
    if(UI.rvCrop){const draft=UI.rvCrop,c=characterById(draft.id);if(c&&UI.posterDraft){const previous={poster:c.poster,posterView:c.posterView};button.disabled=true;if(draft.image)c.poster=draft.image;c.posterView=posterView({posterView:UI.posterDraft});try{await saveStore()}catch(error){c.poster=previous.poster;c.posterView=previous.posterView;button.disabled=false;toast('No se guardó la imagen; se conserva la anterior.');return}render();rvCloseCharacterCrop();toast('Imagen y encuadre guardados.')}return}
    if(UI.characterId){const c=characterById(UI.characterId);if(c&&UI.posterDraft){c.posterView=posterView({posterView:UI.posterDraft});UI.posterEditor=false;UI.posterDraft=null;await saveStore();render();renderCharacterProfile(c.id);toast('Encuadre guardado.')}return}
    if(UI.coverCollectionId){const c=collectionById(UI.coverCollectionId);if(c&&UI.posterDraft){c.coverView=collectionCoverView({coverView:UI.posterDraft});closeModal();await saveAndRender('Encuadre de colección guardado.',false)}return;}
    const e=UI.detail?ensureEntry(UI.detail):null;if(!e||!UI.posterDraft)return;
    e.posterView=posterView({posterView:UI.posterDraft});e.posterCustomized=true;e.updatedAt=ISO();UI.posterEditor=false;UI.posterDraft=null;
    await saveAndRender('Encuadre de portada guardado.');return;
  }
  if(a==='open-entry'){await openEntry(id);return;}
  if(a==='surprise'){
    const list=pending().filter(e=>UI.pendingType==='all'||e.type===UI.pendingType);
    if(!list.length){if(UI.page==='inicio'&&store.settings.demo)toast('Los títulos del boceto son de ejemplo. Añade tus pendientes reales para sortearlos.');else toast('No hay pendientes en esta selección.');return}
    const pool=list.length>1?list.filter(e=>e.id!==UI.randomPick?.id):list;const random=pool[Math.floor(Math.random()*pool.length)];UI.randomPick=random;if(UI.page!=='pendientes'){rv20History.length=0;rv20Manage=false;rv20CancelTurn();UI.page='pendientes';}render();return;
  }
  if(a==='create-manual'){manualForm();return}
  if(a==='edit-manual'&&UI.detail){const e=byId(UI.detail.id);if(e&&!e.tmdbId)manualForm(e);return}
  if(a==='remove-collection-image'){const form=button.closest('#collection-form');if(form){UI.pendingImage='';refreshCollectionCoverPreview(form);$('[data-action="pick-image"]',form)?.focus({preventScroll:true});}return}
  if(a==='pick-image'){await pickImage(button.dataset.target);return}
  if(a==='add-pending'){
    const e=ensureAndLink();addPending(e);await saveAndRender('Añadida a pendientes.');return;
  }
  if(a==='remove-pending'){
    const e=ensureAndLink();e.pending=false;e.updatedAt=ISO();await saveAndRender('Quitada de pendientes.');return;
  }
  if(a==='mark-seen'){
    const e=ensureAndLink();e.declaredSeen=true;markSeen(e);await saveAndRender('Añadida a tu biblioteca de vistas.');return;
  }
  if(a==='entry-badge'){
    const e=ensureAndLink();if(!e.watched&&!hasScore(e)&&rv27SeasonAverage(e)===null){toast('Primero marca vista o puntúa la obra.');return}
    const n=Number(button.dataset.n);e.badges=e.badges===n?0:n;e.updatedAt=ISO();await saveAndRender();return;
  }
  if(a==='add-viewing'){
    if(UI.detail?.type==='tv'&&globalThis.rv34){rv34.open();return}
    if(globalThis.rvCards){await rvCards.watch(ensureAndLink());return}
    if(button.disabled)return;button.disabled=true;
    const e=ensureAndLink(),before={watched:e.watched,pending:e.pending,watchedAt:e.watchedAt,updatedAt:e.updatedAt,watchCount:e.watchCount,viewings:e.viewings},dates=rv210ViewingDates(e);markSeen(e);e.watchCount=rv210ViewingCount(e)+1;e.viewings=[...dates,ISO()];try{await saveAndRender('Reproducción registrada.');}catch(err){Object.assign(e,before);button.disabled=false;throw err}const btn=$('[data-action="add-viewing"]');if(btn){btn.classList.add('rv210-registered');btn.innerHTML=svg('check',19)+' Reproducción registrada';btn.disabled=true;setTimeout(()=>{if(btn.isConnected){btn.classList.remove('rv210-registered');btn.innerHTML=svg('eye',19)+' Acabo de verla';btn.disabled=false;}},1000);}return;
  }
  if(a==='remove-viewing'){
    const e=ensureAndLink();if(e.watchCount>0){const before={watchCount:e.watchCount,viewings:e.viewings};const dates=rv210ViewingDates(e);rv210CorrectViewing(e,-1,dates.length&&rv210ViewingCount(e)===dates.length?dates.length-1:null);try{await saveAndRender('Se corrigió el contador.')}catch(err){Object.assign(e,before);throw err}}return;
  }
  if(a==='external-ratings'){await loadExternal();return}
  if(a==='episodes'){rv230Open(Number(button.dataset.season),Number(button.dataset.episodeTarget)||0);return}
  if(a==='grid-page'){rv231MoveGrid(Number(button.dataset.index));return}
  if(a.startsWith('season-')&&a!=='season-rate'){await rv231SeasonAction(a,button);return}
  if(a==='add-season'){
    renderModal('Añadir temporada',`<form class="field" id="season-form"><label>Número de temporada</label><input name="season" type="number" min="1" max="300" required placeholder="1"><button class="btn primary" type="submit">Añadir</button></form>`,{size:'narrow'});return;
  }
  if(a==='delete-entry'){
    const e=byId(UI.detail?.id);if(!e)return;
    if(!confirm(`¿Eliminar «${e.title}» de RViw? Se perderán su nota y su contador de reproducciones. Las cualidades exclusivas de esta obra se quitarán; las globales y las de otras obras se conservarán.`))return;
    store.collections.forEach(c=>c.slots.forEach(s=>{if(s.entryId===e.id){s.entryId=null;s.title=e.title;s.type=e.type}}));rvRemoveEntry(e.id);globalThis.rvCinema?.forget('work',[e.id]);store.entries=store.entries.filter(x=>x.id!==e.id);(store.characters||[]).forEach(c=>{c.appearances=(c.appearances||[]).filter(x=>x!==e.id);c.workQualities=(c.workQualities||[]).filter(x=>x.entryId!==e.id);});closeModal();await saveAndRender('Ficha eliminada.',false);return;
  }
  if(a==='open-collection'){rv20OpenCollection(id);return}
  if(a==='create-collection'){collectionForm();return}
  if(a==='edit-collection'){collectionForm(collectionById(id));return}
  if(a==='edit-collection-cover'){
    const c=collectionById(id);if(!c||!validImg(c.cover))return;
    UI.coverCollectionId=c.id;UI.posterDraft=collectionCoverView(c);UI.posterEditor=false;
    renderModal('Ajustar portada · '+c.name,posterEditorMarkup({poster:c.cover,title:c.name,posterView:UI.posterDraft},true),{size:'wide'});return;
  }
  if(a==='delete-collection'){
    const c=collectionById(id);if(!c)return;if(!confirm(`¿Eliminar «${c.name}»? Las fichas de películas y series no se borrarán.`))return;
    const remove=new Set([id]);for(let i=0;i<20;i++)store.collections.filter(x=>remove.has(x.parentId)).forEach(x=>remove.add(x.id));globalThis.rvCinema?.forget('collection',remove);store.collections=store.collections.filter(x=>!remove.has(x.id));closeModal();setPage('colecciones');await saveStore();return;
  }
  if(a==='collection-badge'){
    const c=collectionById(id);if(!c)return;const n=Number(button.dataset.n);c.badges=c.badges===n?0:n;await saveAndRender('',false);return;
  }
  if(a==='add-slot'){slotForm(id);return}
  if(a==='attach-entry'){
    const c=collectionById(button.dataset.collection),e=byId(id);if(c&&e&&addSlot(c,e)){closeModal();await saveAndRender('Obra añadida a la colección.',false)}return;
  }
  if(a==='move-slot'){
    const c=collectionById(button.dataset.collection);if(!c)return;const from=c.slots.findIndex(s=>s.id===button.dataset.slot);const to=from+Number(button.dataset.step);if(to<0||to>=c.slots.length)return;[c.slots[from],c.slots[to]]=[c.slots[to],c.slots[from]];await saveAndRender('',false);return;
  }
  if(a==='remove-slot'){
    const c=collectionById(button.dataset.collection);if(!c)return;c.slots=c.slots.filter(s=>s.id!==button.dataset.slot);await saveAndRender('Obra quitada de la colección.',false);return;
  }
  if(a==='link-slot'){
    const c=collectionById(button.dataset.collection),slot=c?.slots.find(s=>s.id===button.dataset.slot);if(!slot)return;
    UI.pendingLink={collectionId:c.id,slotId:slot.id,scrollY:window.scrollY};UI.search=slot.title;$('#global-search').value=slot.title;UI.searchType=slot.type==='tv'?'tv':'movie';setPage('buscar');queueSearch();toast('Elige un resultado para enlazarlo a la cronología.');return;
  }
  if(a==='cancel-link'){const link=UI.pendingLink;UI.pendingLink=null;if(!returnToLinkedCollection(link))render();return}
  if(a==='marvel-template'){
    if(store.collections.some(c=>normTitle(c.name)==='universomarvel'&&!c.parentId&&store.collections.some(x=>x.parentId===c.id))){toast('La estructura Marvel ya existe.');return}
    makeMarvelTemplate();await saveAndRender('Plantilla Marvel creada: Saga EG y Saga DD.',false);return;
  }
  if(a==='export-data'){exportData();return}
    if(a==='import-data'){importData();return}
  if(a==='clear-library'){
    if(!confirm('¿Eliminar toda tu biblioteca, colecciones y cromos? Esta acción no puede deshacerse sin una copia de seguridad.'))return;
    if(!confirm('Confirmación final: ¿vaciar de verdad RViw?'))return;
    if(globalThis.rv3)await rvBackupCurrent(store,'rview-before-clear-3');const settings={...store.settings,demo:false};store=initData();store.settings=settings;globalThis.rv234Profile?.clear();UI.pendingLink=null;await saveAndRender('Biblioteca vaciada.',false);return;
  }
 }catch(err){console.error(err);toast('No se pudo completar la acción: '+err.message)}
}
async function handleChange(ev){const t=ev.target;
 if(t.matches('#collection-form select[name="kind"],#collection-form select[name="mediaType"]'))refreshCollectionCoverPreview(t.form);
 try{
  if(t.id==='library-sort'){UI.librarySort=t.value;render();return}
  if(t.id==='merit-filter'){UI.meritFilter=t.value;render();return}
  if(t.closest('#merits-form')&&t.name==='fixed'){const checked=$$('input[name="fixed"]:checked',t.form);if(checked.length>3){t.checked=false;toast('Solo puedes elegir 3 méritos fijos.')}else if(rv227MeritRows(t.form).length>meritCapacity(checked)&&t.checked){t.checked=false;toast('Quita primero un mérito personalizado para liberar espacio.')}updateMeritForm();return}
  if(t.dataset.action==='rate-entry'){
    UI.detailEdit=true;const e=ensureAndLink();setRating(e,t.value);await saveAndRender(t.value===''?'Puntuación eliminada.':'Puntuación guardada.');return;
  }
  if(t.dataset.action==='season-rate'){await rv231SeasonAction('season-rate',t);return}
  if(t.dataset.action==='membership'){
    const e=ensureAndLink(),c=collectionById(t.dataset.collection);if(!c)return;
    if(t.checked){if(!addSlot(c,e)){t.checked=false;return}}else c.slots=c.slots.filter(s=>s.entryId!==e.id);
    await saveAndRender('Colecciones actualizadas.');return;
  }
 }catch(err){console.error(err);toast('Error al guardar: '+err.message)}
}

let carouselClickSuppressedUntil=0;
const homeCarousels=new Map();
function initializeHomeCarousels(){
 homeCarousels.clear();
 for(const shell of $$('[data-home-carousel]')){
  const track=$('[data-home-carousel-track]',shell),items=$$('.home-carousel-item',track);
  if(!track||!items.length)continue;
  const count=items.length,prev=$('.home-carousel-prev',shell),next=$('.home-carousel-next',shell);
  const step=()=>items.length>1?items[1].offsetLeft-items[0].offsetLeft:0;
  const max=()=>Math.max(0,track.scrollWidth-track.clientWidth);
  const clamp=x=>Math.min(max(),Math.max(0,x));
  const state={track,items,count,drag:null,currentLogicalIndex:0,step};
  const behavior=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth';
  state.syncArrows=()=>{
   const overflow=max()>2;
   if(prev)prev.hidden=!overflow||track.scrollLeft<=2;
   if(next)next.hidden=!overflow||track.scrollLeft>=max()-2;
  };
  const sync=()=>{const one=step();if(one)state.currentLogicalIndex=Math.max(0,Math.round(track.scrollLeft/one));state.syncArrows();};
  state.shift=delta=>{
   const one=step();if(!one||max()<=2)return;
   const x=track.scrollLeft;
   // A partial last slide must still move back to the preceding full snap.
   const target=delta>0?(Math.floor((x+2)/one)+1)*one:(Math.ceil((x-2)/one)-1)*one;
   track.scrollTo({left:clamp(target),behavior:behavior()});
  };
  state.resize=()=>{const one=step();track.scrollLeft=clamp((state.currentLogicalIndex||0)*one);sync();};
  track.scrollLeft=0;sync();
  track.addEventListener('scroll',sync,{passive:true});
  track.addEventListener('scrollend',sync,{passive:true});
  track.addEventListener('pointerdown',ev=>{
   if(ev.button!==0||max()<=2)return;
   state.drag={pointer:ev.pointerId,x:ev.clientX,y:ev.clientY,lastX:ev.clientX,active:false};
  });
  track.addEventListener('pointermove',ev=>{
   const d=state.drag;if(!d||d.pointer!==ev.pointerId)return;
   if(!d.active){
    if(Math.abs(ev.clientX-d.x)<7||Math.abs(ev.clientX-d.x)<Math.abs(ev.clientY-d.y)*1.25)return;
    d.active=true;track.classList.add('is-dragging');track.setPointerCapture(ev.pointerId);
   }
   ev.preventDefault();track.scrollLeft=clamp(track.scrollLeft-(ev.clientX-d.lastX));d.lastX=ev.clientX;
  });
  const endDrag=ev=>{
   const d=state.drag;if(!d||d.pointer!==ev.pointerId)return;
   state.drag=null;track.classList.remove('is-dragging');
   if(track.hasPointerCapture(ev.pointerId))track.releasePointerCapture(ev.pointerId);
   if(d.active){carouselClickSuppressedUntil=Date.now()+400;const one=step();if(one){const x=track.scrollLeft;const regular=clamp(Math.round(x/one)*one);const snapped=Math.abs(max()-x)<Math.abs(regular-x)?max():regular;track.scrollTo({left:snapped,behavior:behavior()});}}
   sync();
  };
  track.addEventListener('pointerup',endDrag);track.addEventListener('pointercancel',endDrag);track.addEventListener('lostpointercapture',endDrag);
  track.addEventListener('pointerleave',ev=>{if(state.drag&&!state.drag.active)endDrag(ev);});
  track.addEventListener('keydown',ev=>{
   if(ev.target!==track)return;
   if(ev.key==='ArrowLeft'||ev.key==='ArrowRight'){ev.preventDefault();state.shift(ev.key==='ArrowRight'?1:-1);}
  });
  homeCarousels.set(shell.dataset.homeCarousel,state);
 }
}

let badgeOrderSuppressUntil=0;
function reorderBadge(list,sourceKey,targetKey,after){
 const kind=list.dataset.badgeList, owner=list.dataset.badgeOwner;
 if(sourceKey===targetKey)return false;
 let keys=[...list.querySelectorAll(':scope > .badge-order-item')].map(el=>el.dataset.badgeKey);
 if(!keys.includes(sourceKey)||!keys.includes(targetKey))return false;
 keys=keys.filter(k=>k!==sourceKey);keys.splice(keys.indexOf(targetKey)+(after?1:0),0,sourceKey);
 if(kind==='merit-editor'){
  const form=$('#merits-form');if(!form)return false;form._meritOrder=keys;updateMeritOrderPreview();return true;
 }
 if(kind==='merit'){
  const e=byId(owner);if(!e)return false;e.meritOrder=keys;e.updatedAt=ISO();
 }else if(kind==='quality'||kind==='actor-quality'){
  const c=kind==='actor-quality'?rv218ActorOwner(owner):characterById(owner);if(!c)return false;const scope=kind==='actor-quality'?c:rv228QualityEdit(c,list.dataset.badgeWork||null);if(!scope)return false;scope.qualities=keys;c.updatedAt=ISO();
 }else return false;
 saveStore();render();
 if(kind==='merit'&&UI.detail?.id===owner&&!$('#modal-layer').hidden&&!UI.detailEdit)renderDetailModal();
 if(kind==='quality'&&UI.characterId===owner&&!$('#modal-layer').hidden)renderCharacterProfile(owner);
 if(kind==='actor-quality'&&UI.rvActorId===owner&&!$('#modal-layer').hidden)rvActorProfile(owner);
 toast('Orden guardado.');return true;
}
function wireBadgeSorting(){
 let d=null;
 function clean(){if(!d)return;d.list.querySelectorAll('.badge-order-item').forEach(el=>el.classList.remove('badge-drag-picked','badge-drop-left','badge-drop-right'));d.ghost?.remove();d=null;document.body.classList.remove('badge-sorting')}
 document.addEventListener('pointerdown',ev=>{
  const handle=ev.target.closest('.badge-drag-handle');if(!handle||ev.button!==0||d)return;
  const item=handle.closest('.badge-order-item'),list=item?.closest('[data-badge-list]');if(!list)return;
  d={handle,item,list,id:ev.pointerId,x:ev.clientX,y:ev.clientY,active:false,target:null,ghost:null};
  handle.setPointerCapture(ev.pointerId);ev.stopPropagation();ev.preventDefault();
 });
 document.addEventListener('pointermove',ev=>{
  if(!d||d.id!==ev.pointerId)return;
  if(!d.active){if(Math.hypot(ev.clientX-d.x,ev.clientY-d.y)<6)return;
   d.active=true;d.item.classList.add('badge-drag-picked');document.body.classList.add('badge-sorting');
   d.ghost=document.createElement('div');d.ghost.className='sort-drag-ghost';d.ghost.textContent=d.item.querySelector('.merit-chip-name')?.textContent||d.item.querySelector('span:not(.badge-drag-handle)')?.textContent||'Mérito';document.body.append(d.ghost);
  }
  ev.preventDefault();d.ghost.style.left=(ev.clientX+12)+'px';d.ghost.style.top=(ev.clientY+12)+'px';
  d.list.querySelectorAll('.badge-order-item').forEach(el=>el.classList.remove('badge-drop-left','badge-drop-right'));
  const el=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.badge-order-item');
  d.target=el&&d.list.contains(el)&&el!==d.item?{el,after:ev.clientX>el.getBoundingClientRect().left+el.offsetWidth/2}:null;
  if(d.target)d.target.el.classList.add(d.target.after?'badge-drop-right':'badge-drop-left');
 });
 document.addEventListener('pointerup',ev=>{
  if(!d||d.id!==ev.pointerId)return;
  const active=d.active,target=d.target,list=d.list,source=d.item.dataset.badgeKey;
  clean();if(active){badgeOrderSuppressUntil=Date.now()+400;if(target)reorderBadge(list,source,target.el.dataset.badgeKey,target.after)}
 });
 document.addEventListener('pointercancel',ev=>{if(d&&d.id===ev.pointerId)clean()});
 document.addEventListener('keydown',ev=>{
  const handle=ev.target.closest('.badge-drag-handle');if(!handle||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(ev.key))return;
  ev.preventDefault();const item=handle.closest('.badge-order-item'),list=item?.closest('[data-badge-list]');if(!list)return;
  const items=[...list.querySelectorAll(':scope > .badge-order-item')],index=items.indexOf(item),step=/Left|Up/.test(ev.key)?-1:1,other=items[index+step];
  if(!other)return;const owner=list.dataset.badgeOwner,kind=list.dataset.badgeList;
  if(reorderBadge(list,item.dataset.badgeKey,other.dataset.badgeKey,step>0)){
   const next=[...document.querySelectorAll(`[data-badge-list="${kind}"][data-badge-owner="${CSS.escape(owner)}"] .badge-order-item`)].find(el=>el.dataset.badgeKey===item.dataset.badgeKey);
   next?.querySelector('.badge-drag-handle')?.focus();
  }
 });
}
function wireEvents(){
 wireSorting();
 wireBadgeSorting();
 setupQualityColorPicker();
 document.addEventListener('click',handleClick);
 document.addEventListener('input',ev=>{const t=ev.target;if(t.dataset.discoverPerson)discoverQueuePerson(t);else if(t.dataset.discoverField&&t.tagName==='INPUT')discoverFieldChange(t)});
 document.addEventListener('change',ev=>{if(ev.target.dataset.discoverField&&ev.target.tagName==='SELECT')discoverFieldChange(ev.target)});
 document.addEventListener('keydown',ev=>{const drawer=$('#discover-drawer');if(!drawer||ev.key!=='Tab')return;const items=$$('button:not(:disabled),input:not(:disabled),select:not(:disabled)',drawer);if(!items.length)return;const first=items[0],last=items.at(-1);if(ev.shiftKey&&document.activeElement===first){ev.preventDefault();last.focus()}else if(!ev.shiftKey&&document.activeElement===last){ev.preventDefault();first.focus()}});
 document.addEventListener('input',ev=>{if(ev.target.id==='rv217-library-query'){UI.libraryQuery=ev.target.value;const results=$('#rv217-library-results');if(results)results.innerHTML=rv217LibraryResults();}});
 document.addEventListener('change',handleChange);
 document.addEventListener('input',ev=>{if(ev.target.closest('#merits-form')&&/^customName[0-3]$/.test(ev.target.name)){updateMeritOrderPreview();return}if(ev.target.id==='slot-filter'){filterBulkPicker();return}const k=ev.target.dataset.posterControl;if(!k||!UI.posterDraft)return;UI.posterDraft[k]=k==='mode'?ev.target.value:Number(ev.target.value);refreshPosterPreview();});
 document.addEventListener('change',ev=>{if(ev.target.matches('#slot-bulk-form input[name="chosenEntry"]'))updateBulkPicker();});
 let posterDrag=null;
 document.addEventListener('pointerdown',ev=>{
   const stage=ev.target.closest('#poster-preview-stage');if(!stage||!UI.posterDraft||ev.button!==0)return;
   posterDrag={id:ev.pointerId,x:ev.clientX,y:ev.clientY,startX:UI.posterDraft.x,startY:UI.posterDraft.y,width:stage.clientWidth||180,height:stage.clientHeight||270};
   stage.setPointerCapture(ev.pointerId);ev.preventDefault();
 });
 document.addEventListener('pointermove',ev=>{
   if(!posterDrag||ev.pointerId!==posterDrag.id||!UI.posterDraft)return;
   const clamp=v=>Math.max(0,Math.min(100,Math.round(v)));
   UI.posterDraft.x=clamp(posterDrag.startX-(UI.posterDraft.flip?-1:1)*(ev.clientX-posterDrag.x)*100/posterDrag.width);
   UI.posterDraft.y=clamp(posterDrag.startY-(ev.clientY-posterDrag.y)*100/posterDrag.height);
   ['x','y'].forEach(k=>{const input=$(`[data-poster-control="${k}"]`);if(input)input.value=UI.posterDraft[k]});refreshPosterPreview();
 });
 document.addEventListener('pointerup',ev=>{if(posterDrag?.id===ev.pointerId)posterDrag=null;});
 document.addEventListener('pointercancel',ev=>{if(posterDrag?.id===ev.pointerId)posterDrag=null;});
 window.addEventListener('resize',()=>{
   for(const state of homeCarousels.values()){
    state.resize?.();
   }
 });
 document.addEventListener('submit',handleSubmit);
 $('#global-search').addEventListener('input',ev=>{UI.search=ev.target.value;if(UI.page!=='buscar'){rv20History.length=0;rv20Manage=false;rv20CancelTurn();if(UI.page==='descubrir'){discoverCloseFilters();D.randomSerial++;D.openSerial++;D.randomBusy=false}UI.page='buscar'}queueSearch();render()});
 $('#global-search').addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();clearTimeout(searchClock);doSearch()}});
 $('#modal-layer').addEventListener('click',ev=>{if(ev.target.id==='modal-layer')closeModal()});
 document.addEventListener('keydown',ev=>{if(ev.key==='Escape'){if($('#discover-drawer')){ev.preventDefault();discoverCloseFilters();return}const picker=$('.quality-color-picker:not([hidden])');if(picker){ev.preventDefault();qualityColorPickerClose(picker.closest('[data-quality-color]'));return}if(!$('#modal-layer').hidden)closeModal();else document.querySelector('.shell').classList.remove('menu-open')}});
 $('#menu-toggle').addEventListener('click',()=>document.querySelector('.shell').classList.toggle('menu-open'));
}
// Descubrir: catálogo remoto independiente de la biblioteca personal.
const DISCOVER_GENRES=[
 ['Acción',28,10759],['Aventura',12,10759],['Animación',16,16],['Ciencia ficción',878,10765],['Comedia',35,35],['Crimen',80,80],['Documental',99,99],['Drama',18,18],['Familia',10751,10751],['Fantasía',14,10765],['Historia',36,null],['Misterio',9648,9648],['Música',10402,null],['Romance',10749,null],['Suspenso',53,null],['Terror',27,null],['Bélica',10752,10768],['Western',37,37],['Película de TV',10770,null],['Infantil',null,10762],['Noticias',null,10763],['Reality',null,10764],['Soap',null,10766],['Talk show',null,10767],['Política',null,10768]
];
const discoverDefaults=()=>({type:'movie',genres:[],excluded:[],mode:'any',from:'',to:'',min:'',max:'',actor:null,director:null,sort:'recent'});
const D={filters:discoverDefaults(),draft:null,results:[],streams:[],loading:false,error:'',ready:false,serial:0,token:null,randomBusy:false,randomSerial:0,openSerial:0,people:{},drawerFocus:null};
const discoverKey=x=>`${x.media_type}:${x.id}`;
const discoverDate=x=>x.release_date||x.first_air_date||'';
const discoverValid=x=>!!x.id&&!x.adult&&/^\d{4}-\d{2}-\d{2}$/.test(discoverDate(x))&&discoverDate(x)<=localDate();
function discoverGenreIds(names,type){return [...new Set(names.map(n=>DISCOVER_GENRES.find(g=>g[0]===n)?.[type==='movie'?1:2]).filter(Boolean))]}
function discoverGenrePossible(f,type){const available=f.genres.filter(n=>discoverGenreIds([n],type).length);return !f.genres.length||(f.mode==='all'?available.length===f.genres.length:available.length>0)}
function discoverGenreMatch(x,f,type){const ids=x.genre_ids||[],inc=discoverGenreIds(f.genres,type),exc=discoverGenreIds(f.excluded,type);return discoverGenrePossible(f,type)&&(!inc.length||(f.mode==='all'?inc.every(id=>ids.includes(id)):inc.some(id=>ids.includes(id))))&&!exc.some(id=>ids.includes(id))}
function discoverCompare(a,b,f){const date=discoverDate(b).localeCompare(discoverDate(a));if(f.sort==='old')return -date||a.id-b.id;if(f.sort==='popular')return (b.popularity||0)-(a.popularity||0)||date||a.id-b.id;if(f.sort==='rated')return (b.vote_average||0)-(a.vote_average||0)||date||a.id-b.id;return date||a.id-b.id}
function discoverParams(f,type,page){const dateKey=type==='movie'?'primary_release_date':'first_air_date';const dateSort=type==='movie'?'primary_release_date':'first_air_date';const p={page,include_adult:'false',sort_by:{recent:`${dateSort}.desc`,old:`${dateSort}.asc`,popular:'popularity.desc',rated:'vote_average.desc'}[f.sort],[`${dateKey}.lte`]:f.to?`${f.to}-12-31`<localDate()?`${f.to}-12-31`:localDate():localDate()};if(type==='movie')p.include_video='false';else p.include_null_first_air_dates='false';if(f.from)p[`${dateKey}.gte`]=`${f.from}-01-01`;const inc=discoverGenreIds(f.genres,type),exc=discoverGenreIds(f.excluded,type);if(inc.length)p.with_genres=inc.join(f.mode==='all'?',':'|');if(exc.length)p.without_genres=exc.join(',');if(f.min)p['with_runtime.gte']=f.min;if(f.max)p['with_runtime.lte']=f.max;if(f.sort==='rated')p['vote_count.gte']=50;return p}
function discoverCard(e){return `<button type="button" class="media-card discover-card" data-action="discover-open" data-id="${esc(e.type+':'+e.tmdbId)}"><div class="media-art">${poster(e)}</div><div class="media-body"><div class="media-title">${esc(e.title)}</div><div class="media-sub">${esc(e.year)} · ${kindText(e.type)}</div></div></button>`}
function discoverFilterCount(f){return Number(f.type!=='movie')+f.genres.length+f.excluded.length+Number(!!(f.from||f.to))+Number(!!(f.min||f.max))+Number(!!f.actor)+Number(!!f.director)+Number(f.sort!=='recent')}
function discoverSummary(f){return [f.type==='all'?'Películas y series':f.type==='tv'?'Series':'Películas',f.genres.join(f.mode==='all'?' + ':' / '),f.excluded.length?'Sin '+f.excluded.join(', '):'',f.from||f.to?`${f.from||'…'} – ${f.to||'…'}`:'',f.actor?.name,f.director?.name,f.min||f.max?`${f.min||'0'}–${f.max||'…'} min`:'',{recent:'Más recientes',old:'Más antiguas',popular:'Popularidad',rated:'Mejor valoradas'}[f.sort]].filter(Boolean).join(' · ')}
function discoverFooter(){if(D.loading)return '<p class="small-text discover-loading" role="status">Cargando catálogo…</p>';if(D.error)return `<div class="empty"><strong>No se pudo cargar el catálogo</strong><p>${esc(D.error)}</p><button class="btn outline" data-action="discover-more">Reintentar</button></div>`;if(!D.results.length&&D.streams.some(s=>s.buffer.length||!s.done))return '<div class="empty"><strong>Aún no hay coincidencias en los resultados consultados</strong><p>Puedes continuar buscando con estos filtros.</p><button class="btn outline" data-action="discover-more">Cargar más ↓</button></div>';if(!D.results.length)return '<div class="empty"><strong>No encontramos resultados</strong><p>Prueba con otros filtros.</p><button class="btn outline" data-action="discover-filters">Cambiar filtros</button></div>';return D.streams.some(s=>s.buffer.length||!s.done)?'<button class="btn outline" data-action="discover-more">Cargar más ↓</button>':'<p class="small-text">No hay más resultados.</p>'}
function renderDiscover(){if(globalThis.rv234ForYou?.active())return rv234ForYou.render();return (globalThis.rv234ForYou?.nav()||'')+`<section class="discover-page"><div class="discover-toolbar"><div><h2>${discoverFilterCount(D.filters)?'Resultados':'Películas recientes'}</h2><p class="small-text">${esc(discoverSummary(D.filters))}</p></div><div class="actions"><button class="btn outline" data-action="discover-random" ${D.randomBusy||!store.settings.tmdbToken.trim()?'disabled':''}>${svg('shuffle',17)} ${D.randomBusy?'Buscando…':'Aleatorio'}</button><button class="btn primary" data-action="discover-filters" ${!store.settings.tmdbToken.trim()?'disabled':''}>${svg('filter',17)} Filtros${discoverFilterCount(D.filters)?` (${discoverFilterCount(D.filters)})`:''}</button></div></div>${!store.settings.tmdbToken.trim()?`<div class="empty">${svg('compass')}<strong>Conecta TMDB para descubrir obras</strong><p>Utiliza el mismo token de búsqueda de RViw.</p><button class="btn primary" data-action="navigate" data-page="ajustes">Ir a Ajustes</button></div>`:`<div id="discover-grid" class="media-grid discover-grid">${D.results.map(discoverCard).join('')}</div><div id="discover-footer" class="discover-footer">${discoverFooter()}</div>`}</section>`}
function discoverRefresh(){if(UI.page!=='descubrir')return;const grid=$('#discover-grid'),foot=$('#discover-footer');if(!grid||!foot)return;const count=grid.children.length;if(count>D.results.length)grid.innerHTML='';grid.insertAdjacentHTML('beforeend',D.results.slice(grid.children.length).map(discoverCard).join(''));foot.innerHTML=discoverFooter()}
function discoverEnter(){if(globalThis.rv234ForYou?.active())return rv234ForYou.enter();const token=store.settings.tmdbToken.trim();if(D.token!==token){D.token=token;D.ready=false;D.results=[];D.serial++;D.randomSerial++;D.openSerial++;D.randomBusy=false;D.loading=false;D.streams=[];D.error='';render()}if(token&&!D.ready&&!D.loading)discoverReset(D.filters)}
async function discoverCredits(f){const roles=[['actor',f.actor],['director',f.director]].filter(([,p])=>p);const lists=await Promise.all(roles.map(async ([role,p])=>{const c=await tmdb(`person/${p.id}/combined_credits`);const list=role==='actor'?c.cast||[]:(c.crew||[]).filter(x=>x.job==='Director');return new Map(list.filter(x=>['movie','tv'].includes(x.media_type)).map(x=>[discoverKey(x),x]))}));return [...lists[0].values()].filter(x=>lists.every(m=>m.has(discoverKey(x))))}
async function discoverRuntimeFilter(rows,f){if(!f.min&&!f.max)return rows;const output=[];for(let i=0;i<rows.length;i+=6){const batch=await Promise.all(rows.slice(i,i+6).map(async x=>{const full=await tmdb(`${x.media_type}/${x.id}`);const runtime=full.runtime||(full.episode_run_time||[])[0];return runtime&&(!f.min||runtime>=Number(f.min))&&(!f.max||runtime<=Number(f.max))?x:null}));output.push(...batch.filter(Boolean))}return output}
async function discoverReset(filters){const serial=++D.serial;D.filters=JSON.parse(JSON.stringify(filters));D.results=[];D.streams=[];D.error='';D.loading=true;D.ready=true;render();const f=D.filters;try{const types=(f.type==='all'?['movie','tv']:[f.type]).filter(type=>discoverGenrePossible(f,type));if(f.actor||f.director){let rows=await discoverCredits(f);if(serial!==D.serial)return;rows=rows.filter(x=>types.includes(x.media_type)&&discoverValid(x)&&discoverGenreMatch(x,f,x.media_type)&&(!f.from||discoverDate(x)>=`${f.from}-01-01`)&&(!f.to||discoverDate(x)<=`${f.to}-12-31`)&&(f.sort!=='rated'||x.vote_count>=50)).sort((a,b)=>discoverCompare(a,b,f));D.streams=[{buffer:rows,done:true,credits:true}]}else D.streams=types.map(type=>({type,page:1,buffer:[],done:false}));await discoverTake(serial)}catch(err){if(serial===D.serial){D.error=err.message;D.ready=false}}finally{if(serial===D.serial){D.loading=false;discoverRefresh()}}}
async function discoverFill(s,f,serial,budget){while(!s.buffer.length&&!s.done&&budget.pages>0){budget.pages--;const data=await tmdb(`discover/${s.type}`,discoverParams(f,s.type,s.page));if(serial!==D.serial)return;s.page++;s.done=s.page>Math.min(500,Number(data.total_pages)||1);s.buffer=(data.results||[]).map(x=>({...x,media_type:s.type})).filter(x=>discoverValid(x)&&discoverGenreMatch(x,f,s.type)).sort((a,b)=>discoverCompare(a,b,f));}}
async function discoverTake(serial){const f=D.filters,streams=D.streams,keys=new Set(D.results.map(x=>`${x.type}:${x.tmdbId}`));let count=0;const budget={pages:8,details:30};while(count<20&&serial===D.serial){await Promise.all(streams.map(s=>discoverFill(s,f,serial,budget)));if(serial!==D.serial)return;const available=streams.filter(s=>s.buffer.length);if(!available.length||streams.some(s=>!s.done&&!s.buffer.length))break;available.sort((a,b)=>discoverCompare(a.buffer[0],b.buffer[0],f));const s=available[0];if(s.credits&&(f.min||f.max)){// Only resolve durations as the user loads results.
 if(budget.details<=0)break;const batch=s.buffer.slice(0,Math.min(6,20-count,budget.details));budget.details-=batch.length;const matched=await discoverRuntimeFilter(batch,f);if(serial!==D.serial)return;s.buffer.splice(0,batch.length);for(const x of matched){if(keys.has(discoverKey(x)))continue;keys.add(discoverKey(x));D.results.push(adaptTmdb(x,x.media_type));count++}continue;}
 const x=s.buffer.shift();if(keys.has(discoverKey(x)))continue;keys.add(discoverKey(x));D.results.push(adaptTmdb(x,x.media_type));count++}}
async function discoverMore(){if(D.loading)return;if(!D.ready){discoverReset(D.filters);return}const serial=D.serial;D.loading=true;D.error='';discoverRefresh();try{await discoverTake(serial)}catch(err){if(serial===D.serial)D.error=err.message}finally{if(serial===D.serial){D.loading=false;discoverRefresh()}}}
async function discoverOpen(e,guard=()=>UI.page==='descubrir'){if(!e)return;const serial=++D.openSerial;const valid=()=>serial===D.openSerial&&guard();let full=store.entries.find(x=>x.tmdbId===e.tmdbId&&x.type===e.type);if(!full){try{full=adaptTmdb(await tmdb(`${e.type}/${e.tmdbId}`),e.type)}catch(err){if(valid())toast('Se mostró la información disponible; no se pudo ampliar la ficha.');full=e}}if(!valid())return;UI.detail=full;UI.detailEdit=false;UI.posterEditor=false;UI.posterDraft=null;UI.externalVisible=false;UI.externalData=null;renderDetailModal()}
async function discoverRandom(){if(D.randomBusy)return;D.randomBusy=true;const serial=++D.randomSerial;const valid=()=>serial===D.randomSerial&&UI.page==='descubrir';const btn=$('[data-action="discover-random"]');if(btn){btn.disabled=true;btn.innerHTML=svg('shuffle',17)+' Buscando…'}try{let chosen=null;const year=new Date().getFullYear();for(let i=0;i<5&&!chosen;i++){const type=Math.random()<.5?'movie':'tv';const f=discoverDefaults();f.type=type;f.sort='popular';if(i<4){f.from=String(1900+Math.floor(Math.random()*(year-1899)));f.to=String(Math.min(year,Number(f.from)+9))}const params=discoverParams(f,type,1);const first=await tmdb(`discover/${type}`,params);if(!valid())return;const n=Math.min(500,Number(first.total_pages)||1),page=1+Math.floor(Math.random()*n);const data=page===1?first:await tmdb(`discover/${type}`,{...params,page});if(!valid())return;const rows=(data.results||[]).map(x=>({...x,media_type:type})).filter(discoverValid);if(rows.length)chosen=adaptTmdb(rows[Math.floor(Math.random()*rows.length)],type)}if(chosen)await discoverOpen(chosen,valid);else if(valid())toast('No se encontró una obra. Prueba otra vez.')}catch(err){if(valid())toast(err.message)}finally{if(serial===D.randomSerial){D.randomBusy=false;const b=$('[data-action="discover-random"]');if(b){b.disabled=false;b.innerHTML=svg('shuffle',17)+' Aleatorio'}}}}
function discoverCloseFilters(){const el=$('#discover-drawer');if(!el)return;el.remove();document.body.classList.remove('discover-drawer-open');Object.values(D.people).forEach(p=>{clearTimeout(p.timer);p.serial++});D.draft=null;D.drawerFocus?.focus();D.drawerFocus=null}
function discoverOpenFilters(){if($('#discover-drawer'))return;D.draft=JSON.parse(JSON.stringify(D.filters));D.people={actor:{serial:0,results:[]},director:{serial:0,results:[]}};D.drawerFocus=document.activeElement;const el=document.createElement('div');el.id='discover-drawer';el.className='discover-drawer';el.innerHTML='<div class="discover-shade" data-action="discover-filter-close"></div><aside class="discover-filter-panel" role="dialog" aria-modal="true" aria-labelledby="discover-filter-title"><div class="discover-filter-head"><h2 id="discover-filter-title">Filtros</h2><button class="close" data-action="discover-filter-close" aria-label="Cerrar filtros">×</button></div><form id="discover-filter-form"><div id="discover-filter-fields" class="discover-filter-fields"></div><div class="discover-filter-actions"><button class="btn outline" type="button" data-action="discover-filter-reset">Restablecer</button><button class="btn primary" type="submit">Aplicar filtros</button></div></form></aside>';document.body.append(el);document.body.classList.add('discover-drawer-open');discoverRenderFields();$('.discover-filter-head .close',el).focus()}
const discoverSelect=(name,options,value)=>`<select name="${name}" data-discover-field="${name}">${options.map(([v,t])=>`<option value="${esc(v)}" ${v===value?'selected':''}>${esc(t)}</option>`).join('')}</select>`;
function discoverRenderFields(){const f=D.draft,root=$('#discover-filter-fields');if(!root||!f)return;const chips=(key)=>DISCOVER_GENRES.filter(g=>f.type==='all'||g[f.type==='movie'?1:2]).map(g=>`<button type="button" class="chip ${f[key].includes(g[0])?'active':''}" aria-pressed="${f[key].includes(g[0])}" data-action="discover-genre" data-kind="${key}" data-id="${esc(g[0])}">${esc(g[0])}</button>`).join('');const year=new Date().getFullYear();const n=(name,min,max,placeholder)=>`<input name="${name}" type="number" min="${min}" max="${max}" step="1" placeholder="${placeholder}" value="${esc(f[name])}" data-discover-field="${name}">`;root.innerHTML=`<div class="field"><label>Tipo de contenido</label>${discoverSelect('type',[['movie','Películas'],['tv','Series'],['all','Películas y series']],f.type)}</div><div class="field"><label>Géneros</label><div class="discover-chips">${chips('genres')}</div>${discoverSelect('mode',[['any','Cualquiera de los géneros'],['all','Todos los géneros']],f.mode)}${f.type!=='movie'?'<small>TMDB agrupa Acción y Aventura, y Ciencia ficción y Fantasía en series. Algunos géneros solo existen en películas.</small>':''}</div><div class="field"><label>Excluir géneros</label><div class="discover-chips">${chips('excluded')}</div></div><div class="field"><label>Año de estreno</label><div class="discover-chips">${Array.from({length:8},(_,i)=>1950+i*10).map(y=>`<button type="button" class="chip ${f.from===String(y)&&f.to===String(Math.min(y+9,year))?'active':''}" data-action="discover-decade" data-id="${y}">${y}s</button>`).join('')}</div><div class="two-fields"><label class="field">Desde${n('from',1870,year,'Sin mínimo')}</label><label class="field">Hasta${n('to',1870,year,'Sin máximo')}</label></div></div>${['actor','director'].map(role=>`<div class="field discover-person-field"><label for="discover-${role}">${role==='actor'?'Actor o actriz':'Director o directora'}</label><div id="discover-${role}-selected">${discoverSelected(role)}</div><input id="discover-${role}" data-discover-person="${role}" type="search" autocomplete="off" placeholder="Buscar por nombre…"><div id="discover-${role}-results" class="discover-person-results"></div></div>`).join('')}<div class="field"><label>${f.type==='movie'?'Duración (minutos)':f.type==='tv'?'Duración de episodios (minutos)':'Duración / duración de episodios (minutos)'}</label><div class="two-fields"><label class="field">Mínima${n('min',1,10000,'Sin mínimo')}</label><label class="field">Máxima${n('max',1,10000,'Sin máximo')}</label></div></div><div class="field"><label>Ordenar por</label>${discoverSelect('sort',[['recent','Más recientes'],['old','Más antiguas'],['popular','Popularidad'],['rated','Mejor valoradas']],f.sort)}</div><p id="discover-filter-error" class="small-text" role="alert"></p>`}
function discoverSelected(role){const p=D.draft?.[role];return p?`<div class="discover-person-selected"><span>${esc(p.name)}</span><button type="button" class="btn small ghost" data-action="discover-person-clear" data-kind="${role}" aria-label="Quitar ${esc(p.name)}">×</button></div>`:''}
function discoverPersonResults(role,message=''){const root=$(`#discover-${role}-results`);if(!root)return;root.innerHTML=message?`<p class="small-text">${esc(message)}</p>`:D.people[role].results.map(p=>`<button type="button" class="discover-person" data-action="discover-person-pick" data-kind="${role}" data-id="${p.id}">${p.profile_path?`<img loading="lazy" decoding="async" ${rv33Image(imgPath(p.profile_path,'w185'))} alt="">`:`<span class="discover-person-placeholder">${svg('drama',20)}</span>`}<span><strong>${esc(p.name)}</strong><small>${esc((p.known_for||[]).map(x=>x.title||x.name).filter(Boolean).slice(0,2).join(' · '))}</small></span></button>`).join('')}
function discoverQueuePerson(input){const role=input.dataset.discoverPerson,p=D.people[role];if(!p)return;clearTimeout(p.timer);const serial=++p.serial,term=input.value.trim();p.results=[];discoverPersonResults(role,term.length>=2?'Buscando…':'');if(term.length<2)return;p.timer=setTimeout(async()=>{try{const data=await tmdb('search/person',{query:term,include_adult:'false'});if(D.people[role]!==p||p.serial!==serial||!D.draft)return;p.results=(data.results||[]).filter(x=>!x.adult&&Number.isInteger(x.id)).slice(0,10);discoverPersonResults(role,p.results.length?'':'No se encontraron coincidencias.')}catch(err){if(D.people[role]===p&&p.serial===serial&&D.draft)discoverPersonResults(role,err.message)}},350)}
function discoverFieldChange(t){const k=t.dataset.discoverField;if(!k||!D.draft)return;D.draft[k]=t.value;if(k==='from'||k==='to')$$('[data-action="discover-decade"]').forEach(b=>b.classList.toggle('active',D.draft.from===b.dataset.id&&D.draft.to===String(Math.min(Number(b.dataset.id)+9,new Date().getFullYear()))));if(k==='type'){Object.values(D.people).forEach(p=>{clearTimeout(p.timer);p.serial++;p.results=[]});D.draft.genres=D.draft.genres.filter(n=>t.value==='all'||discoverGenreIds([n],t.value).length);D.draft.excluded=D.draft.excluded.filter(n=>t.value==='all'||discoverGenreIds([n],t.value).length);discoverRenderFields()}}
function discoverApply(){if(!D.draft)return;const f=D.draft,error=$('#discover-filter-error');if(f.from&&f.to&&Number(f.from)>Number(f.to)){error.textContent='El año inicial debe ser anterior o igual al final.';return}if(f.min&&f.max&&Number(f.min)>Number(f.max)){error.textContent='La duración mínima no puede superar la máxima.';return}discoverCloseFilters();discoverReset(f);window.scrollTo(0,0)}
async function discoverClick(a,button){if(a==='discover-filters')discoverOpenFilters();else if(a==='discover-filter-close')discoverCloseFilters();else if(a==='discover-filter-reset'){D.draft=discoverDefaults();Object.values(D.people).forEach(p=>{clearTimeout(p.timer);p.serial++;p.results=[]});discoverRenderFields()}else if(a==='discover-more')await discoverMore();else if(a==='discover-random')await discoverRandom();else if(a==='discover-open'){const e=D.results.find(x=>`${x.type}:${x.tmdbId}`===button.dataset.id);button.disabled=true;try{await discoverOpen(e)}finally{button.disabled=false}}else if(a==='discover-genre'&&D.draft){const k=button.dataset.kind,n=button.dataset.id,other=k==='genres'?'excluded':'genres';D.draft[k]=D.draft[k].includes(n)?D.draft[k].filter(x=>x!==n):[...D.draft[k],n];D.draft[other]=D.draft[other].filter(x=>x!==n);$$('[data-action="discover-genre"]').forEach(b=>{const active=D.draft[b.dataset.kind].includes(b.dataset.id);b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))})}else if(a==='discover-decade'&&D.draft){const y=Number(button.dataset.id);D.draft.from=String(y);D.draft.to=String(Math.min(y+9,new Date().getFullYear()));$('[name="from"]',$('#discover-drawer')).value=D.draft.from;$('[name="to"]',$('#discover-drawer')).value=D.draft.to;$$('[data-action="discover-decade"]').forEach(b=>b.classList.toggle('active',b.dataset.id===String(y)))}else if(a==='discover-person-pick'&&D.draft){const role=button.dataset.kind,p=D.people[role].results.find(x=>String(x.id)===button.dataset.id);if(!p)return;D.draft[role]={id:p.id,name:p.name};$(`#discover-${role}-selected`).innerHTML=discoverSelected(role);$(`#discover-${role}`).value='';D.people[role].results=[];discoverPersonResults(role)}else if(a==='discover-person-clear'&&D.draft){const role=button.dataset.kind;D.draft[role]=null;$(`#discover-${role}-selected`).innerHTML=''}}

async function start(){try{const raw=await readStore();if(Number(raw.version)>(globalThis.rv3?4:3))throw new Error('Esta biblioteca pertenece a una versión más reciente.');if(!globalThis.rv3&&![2,3].includes(Number(raw.version))&&(raw.entries?.length||raw.collections?.length||raw.characters?.length))await rvBackupLegacy(raw);if(!globalThis.rv3&&Number(raw.version)!==3&&(raw.entries?.length||raw.collections?.length||raw.characters?.length))await rvBackupLegacy(raw,'rview-before-qualities-2.28');store=normalizeImported(raw);store.settings={...store.settings,tmdbToken:String(raw.settings?.tmdbToken||''),omdbKey:String(raw.settings?.omdbKey||''),demo:raw.settings?.demo!==false};if(globalThis.rv3)await rv3.boot(raw);else if(globalThis.rvCards)await rvCards.boot(raw);}catch(err){console.error(err);$('#main').textContent='No se pudo abrir la biblioteca de forma segura. No se han modificado tus datos. Recarga la página o revisa el almacenamiento del navegador.';return}if(!store.settings)store.settings=initData().settings;
 const params=new URLSearchParams(location.search);if(params.has('demo'))store.settings.demo=true;
 wireEvents();rvWire();render();globalThis.rv3?.ready();}
// Tops: store only references and independent ratings, never duplicate images.
const rvLevel=(n,min=0)=>Math.max(min,Math.min(20,Math.floor(Number(n)||0)));
// A sublime is an additional recognition: all ten earned classics remain counted.
const rvCounts=n=>{n=rvLevel(n);return {classic:Math.min(10,n),sublime:Math.max(0,n-10)}};
const rvWeight=n=>{const {classic,sublime}=rvCounts(n);return classic+3*sublime};
const rvActorKey=c=>c.actorId?'tmdb:'+c.actorId:c.manualActorKey||'manual:'+c.id;
function rvCleanInterpretations(a){const seen=new Set();return (Array.isArray(a)?a:[]).filter(x=>x&&typeof x.entryId==='string').map(x=>({entryId:x.entryId,season:Number.isInteger(x.season)&&x.season>=0?x.season:null,vis:rvLevel(x.vis),title:String(x.title||'')})).filter(x=>{const k=x.entryId+':'+x.season;if(seen.has(k))return false;seen.add(k);return true})}
function rvNormalizeTops(raw){return {actorMeta:(Array.isArray(raw.actorMeta)?raw.actorMeta:[]).filter(x=>x&&typeof x.id==='string').map(x=>({id:x.id,name:String(x.name||''),starred:!!x.starred,poster:validImg(x.poster)?x.poster:'',posterView:posterView(x),qualityCustom:cleanCharacterCustom(x.qualityCustom),qualities:cleanCharacterSelected(x,true)})),actorOrder:Array.isArray(raw.actorOrder)?raw.actorOrder.filter(x=>typeof x==='string'):[],customTops:(Array.isArray(raw.customTops)?raw.customTops:[]).filter(x=>x&&typeof x.id==='string'&&typeof x.name==='string').map(x=>({id:x.id,name:x.name,description:String(x.description||''),type:['actor','character','movie','tv','mixed'].includes(x.type)?x.type:'character',sort:x.sort==='vis'?'vis':'manual',visColor:rv214Color(x.visColor),cover:validImg(x.cover)?x.cover:'',members:(Array.isArray(x.members)?x.members:[]).filter(m=>m&&typeof m.ref==='string').map(m=>({id:String(m.id||uuid()),ref:m.ref,vis:Math.min(['movie','tv','mixed'].includes(x.type)?5:20,rvLevel(m.vis)),starred:!!m.starred,variant:String(m.variant||''),hidden:Array.isArray(m.hidden)?m.hidden.filter(x=>typeof x==='string'):[],variantOrder:Array.isArray(m.variantOrder)?m.variantOrder.filter(x=>typeof x==='string'):[],qualityCustom:cleanCharacterCustom(m.qualityCustom),qualities:cleanCharacterSelected(m)}))}))}}
async function rvBackupLegacy(raw,key='rview-before-tops-v2'){try{const db=await getDb();await new Promise((resolve,reject)=>{const tx=db.transaction('settings','readwrite'),os=tx.objectStore('settings'),req=os.get(key);req.onsuccess=()=>{if(!req.result)os.put(raw,key)};tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error('Copia cancelada'))})}catch(err){if(rvStorageMode==='fallback'){if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(raw));return}if(raw.entries?.length||raw.characters?.length||raw.collections?.length)throw err}}
const rvEvolvingIcon=visIcon.replace('</svg>','<path class="rv-evolution-rays" d="M5 5l3 1-2 2zM19 5l-1 3-2-2zM19 19l-3-1 2-2zM5 19l1-3 2 2z" fill="#fff3d0"/><path class="rv-evolution-rays" d="M12 6l1.4 4.6L18 12l-4.6 1.4L12 18l-1.4-4.6L6 12l4.6-1.4z" fill="#fff5dc"/></svg>');
function rvVis(n,slots=0,kind='interpretation',color=''){n=rvLevel(n);const {classic,sublime}=rvCounts(n);return `<span class="vis-list rv-vis-list rv214-vis-${kind}" ${kind==='custom'?`style="--rv214-vis-color:${rv214Color(color)}"`:""} role="img" aria-label="${classic} clásicos, ${sublime} sublimes" title="${classic} clásicos · ${sublime} sublimes">${Array.from({length:Math.max(slots,classic)},(_,i)=>`<span class="${i<sublime?'rv-sublime':i<classic?'rv-classic':'rv-vis-empty'}">${i<sublime?rvEvolvingIcon:rv214VisIcon(kind)}</span>`).join('')}</span>`}
function rvVisPicker(n,action,extra='',max=20,min=0){n=Math.min(max,rvLevel(n));const {classic,sublime}=rvCounts(n),evolve=max>10&&n>=10,kind=action==='rv-member-vis'?'custom':'interpretation';return `<div class="rv-vis-picker rv214-vis-${kind}" ${kind==='custom'?`style="--rv214-vis-color:${rv214Color(rvTop()?.visColor)}"`:''} data-level="${n}" data-max="${max}"><div class="rv-vis-heading"><strong>Valoración</strong><span class="small-text">${classic} clásicos${sublime?' · '+sublime+' sublimes':''}</span></div>${max>10?`<div class="rv-vis-modes" role="group" aria-label="Modo de valoración"><button type="button" class="btn small ${evolve?'ghost':'outline selected'}" data-action="rv-vis-mode" data-mode="classic" aria-pressed="${!evolve}">Clásicos</button><button type="button" class="btn small ${evolve?'outline selected':'ghost'}" data-action="rv-vis-mode" data-mode="sublime" aria-pressed="${evolve}" ${n<10?'disabled title="Completa los 10 clásicos"':''}>Evolucionar a sublime</button></div>`:''}<div class="badges-picker rv-single-picker">${Array.from({length:Math.min(10,max)},(_,i)=>`<button type="button" class="vis-button ${i<classic?'on':''} ${i<sublime?'rv-sublime':''}" data-action="${action}" data-slot="${i+1}" data-n="${evolve?(n===11+i?10+i:11+i):i+1}" ${extra} title="${evolve?'Evolucionar '+(i+1)+' Vis':(i+1)+' clásicos'}" aria-label="${evolve?'Evolucionar '+(i+1)+' Vis':(i+1)+' clásicos'}">${i<sublime?rvEvolvingIcon:rv214VisIcon(kind)}</button>`).join('')}</div><p class="small-text rv-vis-hint">${max>10?(evolve?'Selecciona cuántos Vis evolucionar. Pulsa el último sublime para retroceder.':'Completa los 10 clásicos para desbloquear la evolución.'):'Selecciona tus Vis.'}</p>${min===0?`<button type="button" class="btn small ghost" data-action="${action}" data-n="0" ${extra}>Sin Vis</button>`:''}</div>`}
function rvInterpretationSection(c){const rated=rv215Appearances(c),seen=new Set(rated.map(r=>r.e.id)),rows=[...rated,...(c.workQualities||[]).filter(q=>(q.qualities||[]).length&&!seen.has(q.entryId)&&byId(q.entryId)).map(q=>({e:byId(q.entryId),n:0,season:null,title:byId(q.entryId).title}))];return `<section class="rv1-qualities rv214-appearances"><div class="spotlight-header"><h3>Apariciones valoradas</h3><button class="btn small outline" data-action="rv-link-work">+ Valorar aparición</button></div><div class="rv214-appearance-grid">${rows.map(({e,n,season,title})=>`<button class="rv214-appearance" data-action="rv214-open-appearance" data-work="${esc(e.id)}" data-id="${esc(c.id)}" ${season!==null?`data-season="${season}"`:''}><span class="rv221-appearance-pair"><span class="rv214-appearance-art">${poster(e)}</span><span class="rv214-appearance-art rv221-appearance-portrait">${poster({...rv221AppearancePhoto(c,e.id,season),title:c.name})}</span></span><span class="rv214-appearance-info"><strong>${esc(title)}</strong>${rv215Score(n)}${globalThis.rv3?.live()&&!rv3.countsRow(c,e,season)?'<small>No suma</small>':n>0&&n===rated[0]?.n?'<small class="rv214-best">Mejor aparición</small>':''}</span><span aria-hidden="true">›</span></button>`).join('')||'<p class="small-text">Aún no hay apariciones valoradas.</p>'}</div></section>`}

function rvEffective(c){if(globalThis.rv3?.live())return rv3.effective(c);const all=rvCleanInterpretations(c.interpretations).filter(x=>byId(x.entryId)),valid=all.filter(x=>x.vis>0);if(!valid.length)return all.length?[0]:[rvLevel(c.vis)];const groups=new Map();for(const x of valid){if(!groups.has(x.entryId))groups.set(x.entryId,[]);groups.get(x.entryId).push(x)}return [...groups.values()].flatMap(xs=>{const general=xs.find(x=>x.season===null);return general?[general.vis]:xs.map(x=>x.vis)})}
function rvActors(){const map=new Map();for(const c of store.characters||[]){if(!c.actorName.trim())continue;const id=rvActorKey(c);if(!map.has(id))map.set(id,{id,name:c.actorName,poster:c.tmdbProfile||'',characters:[],classic:0,sublime:0,total:0,count:0});const a=map.get(id);a.characters.push(c);if(!a.poster)a.poster=c.tmdbProfile;for(const n of rvEffective(c)){const v=rvCounts(n);a.classic+=v.classic;a.sublime+=v.sublime;a.total+=rvWeight(n);if(n>0)a.count++}}const order=new Map((store.actorOrder||[]).map((id,i)=>[id,i]));return [...map.values()].map(a=>{const m=(store.actorMeta||[]).find(x=>x.id===a.id);return {...a,starred:m?.starred||false,poster:m?.poster||a.poster,posterView:m?.posterView||{mode:'cover',x:50,y:50,zoom:100},qualities:m?.qualities||[],qualityCustom:m?.qualityCustom||[]}}).sort((a,b)=>globalThis.rv3?.live()?rv3.actorCompare(a,b):b.total-a.total||b.count-a.count||(order.get(a.id)??1e9)-(order.get(b.id)??1e9)||a.name.localeCompare(b.name,'es'))}
function rvActor(id){return rvActors().find(a=>a.id===id)}
function rvMeta(a){store.actorMeta??=[];let m=store.actorMeta.find(x=>x.id===a.id);if(!m){m={id:a.id,name:a.name,starred:false,poster:'',posterView:{mode:'cover',x:50,y:50,zoom:100}};store.actorMeta.push(m)}return m}
function rvRankRow({id,index,name,sub,photo,star,vis,quality='',variants='',action,drag='',extra='',center=''}){return `<div class="character-rank rv-rank ${center?'rv-actor-rank':''} ${index===0?'character-rank-first':''}" data-rv-rank="${esc(id)}" data-rv-group="${esc(drag)}"><span class="top-position">${index<0?"—":String(index+1).padStart(2,'0')}</span><div class="rv-rank-grid"><button type="button" class="character-rank-photo rv-rank-open" data-action="${action}" data-id="${esc(id)}">${validImg(photo?.poster)?poster({...photo,title:name}):svg('drama',29)}</button><button type="button" class="character-rank-name rv-rank-open" data-action="${action}" data-id="${esc(id)}"><span class="character-rank-title"><strong>${esc(name)}</strong>${characterStar({starred:star})}</span><small>${esc(sub||'')}</small></button><div class="rv-rank-center ${center?'rv-actor-center':drag==='custom'?'rv-custom-center'+(variants?' rv-has-variants':''):'rv-character-center'+(variants?' rv-has-variants':'')}">${center||`<div class="rv214-quality-zone character-rank-qualities">${quality}</div>${variants}`}</div><div class="character-rank-vis">${vis}</div></div>${drag?`<button type="button" class="rv-drag square-btn" title="Arrastra para ordenar; también Alt + flechas" aria-label="Mover ${esc(name)}">⋮⋮</button>`:'<span class="rv-drag-placeholder"></span>'}${extra}</div>`}
function rvActorTop(){const rows=rvActors();return `<p class="small-text">Vis ponderados (clásicos ×1 + sublimes adicionales ×3), menos apariciones y más Sublimes. En empate conserva el puesto quien ya lo ocupaba. La estrella no suma.</p><div class="character-ranking">${rows.map((a,i)=>rvRankRow({id:a.id,index:globalThis.rv3?.live()&&!a.count?-1:i,name:a.name,sub:rvPlural(a.characters.length,'personaje','personajes')+' · '+rvPlural(a.count,'interpretación','interpretaciones'),photo:a,star:a.starred,vis:rvActorScore(a),center:rvActorPreview(a),action:'rv-actor-open',drag:!globalThis.rv3&&rows.some(b=>b.id!==a.id&&b.total===a.total&&b.count===a.count)?'actors':''})).join('')||'<div class="empty">Todavía no hay personajes con actor asociado.</div>'}</div>`}
function rvPlural(n,one,many){return n+' '+(n===1?one:many)}
function rvActorScore(a){return `<div class="rv-actor-score"><div class="rv-actor-score-counts"><span class="rv-score-classic" title="Vis clásicos">${rv214VisIcon('interpretation')}<b>${a.classic}</b></span><span class="rv-score-sublime" title="Vis sublimes">${rvEvolvingIcon}<b>${a.sublime}</b></span></div><div class="rv-score-total"><strong>${a.total}</strong><small>Vis ponderados</small></div></div>`}
function rvActorPreview(a){return `<div class="rv-carousel rv-actor-preview" data-rv-carousel><button class="rv-scroll" data-action="rv-scroll" data-step="-1" aria-label="Anterior">‹</button><div class="rv-track">${a.characters.map(c=>`<button type="button" class="rv-actor-mini" data-action="rv-actor-character" data-id="${esc(c.id)}" data-actor="${esc(a.id)}" title="${esc(c.name)} · ${rvEffective(c).reduce((s,n)=>s+rvWeight(n),0)} Vis ponderados"><span class="rv-actor-mini-photo">${poster({...c,title:c.name})}</span><span class="rv-actor-mini-info"><strong>${esc(c.name)}</strong><small>${rvEffective(c).reduce((s,n)=>s+rvWeight(n),0)} ${rv214VisIcon('interpretation')}</small></span></button>`).join('')}</div><button class="rv-scroll" data-action="rv-scroll" data-step="1" aria-label="Siguiente">›</button></div>`}
function rv218ActorOwner(id){const a=rvActor(id);return a?rvMeta(a):null;}
function rv218AssignedList(c,actor=false){
 const base=qualityList(c,true,true,actor);if(!base)return '';
 return actor?base.replace('data-badge-list="quality"','data-badge-list="actor-quality"'):base;
}
function rv219CustomTools(c,actor=false){
 const flag=actor?'data-actor="true"':'',custom=cleanCharacterCustom(c.qualityCustom);
 return `<div class="custom-quality-list rv219-custom-tools">${custom.map(q=>`<div class="custom-quality-item" style="--quality-color:${q.color};${rv29Contrast(q.color)}"><span class="custom-quality-symbol">${q.iconType==='emoji'?esc(q.iconValue):svg(q.iconValue||'award',19)}</span><span class="custom-quality-name"><strong>${esc(q.name)}</strong>${q.description?`<small>${esc(q.description)}</small>`:''}</span><button type="button" class="btn small outline" data-action="edit-custom-quality" data-id="${esc(q.id)}" ${flag}>Editar</button><button type="button" class="btn small ghost" data-action="remove-custom-quality" data-id="${esc(q.id)}" ${flag} aria-label="Quitar ${esc(q.name)}">Quitar</button></div>`).join('')}</div>`;
}
function rv219ActorPresets(a){
 const selected=new Set(a.qualities||[]),legacy=QUALITIES.filter(q=>selected.has(q.id));
 const chip=q=>`<button type="button" class="quality-chip ${selected.has(q.id)?'selected':''}" data-action="toggle-character-quality" data-actor="true" data-quality="${q.id}" style="--quality-color:${q.color}" title="${esc(q.description)}">${svg(q.icon,18)} ${esc(q.name)}</button>`;
 return `<div class="qualities-grid">${RV219_ACTOR_QUALITIES.map(chip).join('')}</div>${legacy.length?`<div class="rv219-legacy"><h4>Cualidades anteriores</h4><p class="small-text">Se conservan tus asignaciones de versiones anteriores. Pulsa una para retirarla; no se ofrece para nuevas asignaciones.</p><div class="qualities-grid">${legacy.map(q=>chip({...q,...QUALITY_META[q.id]})).join('')}</div></div>`:''}`;
}
function rv218ActorQualities(a){const list=rv218AssignedList(a,true);return list?`<section class="rv217-assigned-qualities rv218-actor-qualities ${(a.qualities||[]).length<=4?'rv217-few':(a.qualities||[]).length<=10?'rv217-medium':'rv217-many'}"><h3>Cualidades propias</h3>${list}</section>`:'';}
function rv218ActorCounts(values){const v=values.reduce((acc,n)=>{const c=rvCounts(n);acc.classic+=c.classic;acc.sublime+=c.sublime;return acc},{classic:0,sublime:0});return `<span class="rv218-tally"><span class="rv-score-classic" title="Vis clásicos">${rv214VisIcon('interpretation')} <b>${v.classic}</b></span><span class="rv-score-sublime" title="Vis sublimes">${rvEvolvingIcon} <b>${v.sublime}</b></span></span>`;}
function rv218ActorAppearance(c,row,a){const {e,n,season,title}=row;const counted=globalThis.rv3?rv3.countsRow(c,e,season):season===null||!rv215Appearances(c).some(x=>x.e.id===e.id&&x.season===null);return `<button type="button" class="rv215-appearance-card ${n>10?'rv215-has-sublime':''}" data-action="rv214-open-appearance" data-actor="${esc(a.id)}" data-id="${esc(c.id)}" data-work="${esc(e.id)}" ${season!==null?`data-season="${season}"`:''} title="${esc(title)}${counted?'':' · No suma al total'}" aria-label="${esc(title)} · ${rvCounts(n).classic} clásicos, ${rvCounts(n).sublime} sublimes${counted?'':' · No suma al total'}"><span class="rv215-lift"><span class="rv215-flip"><span class="rv215-face rv215-front">${poster(e)}${rv221AppearanceBadge(c,e.id,season)}${season!==null?`<small class="rv215-season">T${season}</small>`:''}</span><span class="rv215-face rv215-back">${rv215Score(n)}${counted?'':'<small class="rv218-not-counted">No suma</small>'}</span></span></span></button>`;}
function rvActorCharacterCard(c,a){const effective=rvEffective(c),rows=rv215Appearances(c),visible=rows.slice(0,4),open=`data-action="rv-actor-character" data-id="${esc(c.id)}" data-actor="${esc(a.id)}"`;return `<article class="rv218-role ${rows.length?'has-appearances':''}"><div class="rv218-role-stage"><div class="rv218-role-wings left">${visible.slice(0,Math.ceil(visible.length/2)).map(r=>rv218ActorAppearance(c,r,a)).join('')}</div><button class="rv218-role-portrait" type="button" ${open} aria-label="Abrir ${esc(c.name)}">${poster({...c,title:c.name})}${c.starred?'<span class="rv218-role-star">★</span>':''}</button><div class="rv218-role-wings right">${visible.slice(Math.ceil(visible.length/2)).map(r=>rv218ActorAppearance(c,r,a)).join('')}${rows.length>4?`<button class="rv215-more-appearances" ${open}>+${rows.length-4}</button>`:''}</div></div><button class="rv218-role-name" ${open}>${esc(c.name)}</button>${rv218ActorCounts(effective)}</article>`;}
function rvActorProfile(id){const a=rvActor(id);if(!a)return;rvResetCharacterContext();UI.characterId=null;UI.rvActorId=id;UI.rvActorReturn=null;const roles=a.characters.filter(c=>rvEffective(c).some(n=>n>0)||rv215Appearances(c).length||(!globalThis.rv3&&rv214CharacterVis(c)>0)||c.starred||(rv228GlobalQuality(c).qualities||[]).length).sort((x,y)=>rvEffective(y).reduce((s,n)=>s+rvWeight(n),0)-rvEffective(x).reduce((s,n)=>s+rvWeight(n),0));const other=a.characters.filter(c=>!roles.includes(c));renderModal('Actor',`<div class="rv218-actor-profile"><div class="rv218-actor-hero"><div class="rv218-actor-portrait">${poster({...a,title:a.name})}</div><div class="rv218-actor-info"><h2>${esc(a.name)}${characterStar(a)}</h2><div class="rv218-actor-totals"><div class="rv218-actor-count classic">${rv214VisIcon('interpretation')}<strong>${a.classic}</strong><small>Clásicos</small></div><div class="rv218-actor-count sublime">${rvEvolvingIcon}<strong>${a.sublime}</strong><small>Sublimes</small></div><div class="rv218-actor-count weighted"><strong>${a.total}</strong><small>Vis ponderados</small></div></div><p class="small-text">${rvPlural(a.count,'interpretación contabilizada','interpretaciones contabilizadas')}</p>${globalThis.rvCinema?.button("actor",id)||""} <button class="btn small ${a.starred?'character-star-on':'outline'}" data-action="rv-actor-star" data-id="${esc(id)}">${a.starred?'★ Quitar estrella':'☆ Otorgar estrella'}</button></div>${rv218ActorQualities(a)}</div>${globalThis.rvVitrine?.strip('actor|'+id)||''}<section class="rv218-actor-gallery"><div class="spotlight-header"><h3>Personajes reconocidos</h3></div><div class="rv218-role-grid">${roles.map(c=>rvActorCharacterCard(c,a)).join('')||'<p class="small-text">Sin personajes valorados.</p>'}</div></section><section class="rv1-qualities rv218-actor-tools"><div class="spotlight-header"><h3>Editar cualidades propias</h3><button type="button" class="btn small outline" data-action="new-custom-quality" data-actor="true">${svg('plus',15)} Crear cualidad</button></div>${rv219ActorPresets(a)}<div class="custom-quality-area"><h4>Cualidades personalizadas</h4>${rv219CustomTools(a,true)}</div></section><section class="rv1-qualities"><div class="spotlight-header"><h3>Gestionar actor</h3></div><div class="actions"><button class="btn outline" data-action="rv-actor-image" data-id="${esc(id)}">Cambiar retrato</button><button class="btn ghost" data-action="rv-actor-reset" data-id="${esc(id)}">Restaurar TMDB</button></div>${other.length?`<div class="rv218-unrated-roles"><h4>Personajes sin valoración</h4>${other.map(c=>`<button class="btn small ghost" data-action="rv-actor-character" data-id="${esc(c.id)}" data-actor="${esc(id)}">${esc(c.name)}</button>`).join('')}</div>`:''}</section></div>`,{size:'rv1-full'})}
function rvActorSearchFields(c){return `<div class="field"><label>Intérprete del Top de actores<input id="rv-actor-query" placeholder="Buscar por nombre" value="${esc(c?.actorName||'')}"></label><button type="button" class="btn small outline" data-action="rv-actor-search">Buscar actor</button><div id="rv-actor-results"></div><p class="small-text">Este intérprete recibe los Vis del personaje. Para identificar un papel sin sumar Vis al actor, usa «Créditos TMDB» en el perfil.</p></div>`}
function rvTop(){return (store.customTops||[]).find(t=>t.id===UI.rvTopId)}
function rvMember(t,id){return t?.members.find(m=>m.id===id)}
function rvVariants(m){const all=(store.characters||[]).filter(c=>rvActorKey(c)===m.ref);const pos=new Map((m.variantOrder||[]).map((id,i)=>[id,i]));return all.sort((a,b)=>(pos.get(a.id)??1e9)-(pos.get(b.id)??1e9))}
function rvMemberInfo(t,m){if(t.type==='actor'){const a=rvActor(m.ref),variants=rvVariants(m).filter(c=>!m.hidden.includes(c.id)),c=variants.find(c=>c.id===m.variant)||variants[0];return {name:c?.name||a?.name||'Actor no disponible',sub:a?.name||c?.actorName||'',photo:c||a,variants}}if(t.type==='character'){const c=characterById(m.ref);return {name:c?.name||'Personaje no disponible',sub:c?.actorName,photo:c,variants:[]}}const e=byId(m.ref);return {name:e?.title||'Obra no disponible',sub:e?kindText(e.type)+' · '+e.year:'',photo:e,variants:[]}}
function rvMemberRows(t){const rows=[...t.members];if(t.sort==='vis')rows.sort((a,b)=>b.vis-a.vis);return rows}
// 2.22 — the custom ranking has a presentation and a management view, using the same members.
function rv222TopCover(t){const rows=rvMemberRows(t).slice(0,3);return t.cover?`<span class="rv222-cover-single">${poster({poster:t.cover,title:t.name,posterView:{mode:'cover'}})}</span>`:rows.length?`<span class="rv222-cover-fan count-${rows.length}">${rows.map((m,i)=>{const v=rvMemberInfo(t,m);return `<span class="rv222-cover-photo" style="--i:${i}">${poster({...v.photo,title:v.name})}</span>`}).join('')}</span>`:`<span class="rv222-cover-empty">${svg('trophy',44)}</span>`;}
function rv222TopIndex(){return `<div class="page-intro rv222-index-heading"><h3>Mis Tops</h3><button class="btn primary" data-action="rv-top-new">+ Crear Top</button></div><div class="rv222-top-index">${(store.customTops||[]).map(t=>`<button type="button" class="rv222-index-piece" style="--top-accent:${rv214Color(t.visColor)}" data-action="rv-top-open" data-id="${esc(t.id)}"><span class="rv222-index-art">${rv222TopCover(t)}</span><span class="rv222-index-name"><strong>${esc(t.name)}</strong>${svg('arrow',18)}</span></button>`).join('')||'<p class="small-text">Crea tu primer Top personalizado.</p>'}</div>`;}
function rv223PeekArt(v){return `<span class="rv223-peek-art">${poster({...v,title:v.name})}</span>`;}
function rv222StageCard(t,m,i){const info=rvMemberInfo(t,m),variants=info.variants||[],has=variants.length>1,others=variants.filter(v=>v.id!==info.photo?.id),marks=qualityList(m,false,false),rank=String(i+1).padStart(2,'0');return `<article class="rv222-stage-card ${i<3?'rv222-podium-card':'rv222-lower-card'} rank-${i+1}${has?' has-skins':''}" data-stage-member="${esc(m.id)}" style="--stage-delay:${Math.min(i,8)*45}ms;--stage-phase:${i%4*-1.1}s"><div class="rv222-stage-object"><span class="rv222-rank-number">${rank}</span><div class="rv222-card-scene">${has?`<span class="rv222-peek" aria-hidden="true">${others.slice(0,2).map((v,j)=>`<span class="rv222-peek-card ${j===1?'right':'left'}">${rv223PeekArt(v)}</span>`).join('')}</span>`:''}${has?`<button type="button" class="rv222-stage-portrait" data-action="rv-stage-focus" data-id="${esc(m.id)}" aria-haspopup="dialog" aria-expanded="false" aria-label="Elegir variante de ${esc(info.name)}">`:`<div class="rv222-stage-portrait rv225-static-portrait">`}<span class="rv222-portrait-art">${poster({...info.photo,title:info.name})}</span>${m.starred?'<span class="rv222-stage-star" aria-label="Estrella">★</span>':''}${has?'</button>':'</div>'}</div><div class="rv222-stage-name"><strong>${esc(info.name)}</strong><small>${esc(info.sub||'')}</small></div><div class="rv222-stage-vis">${rvVis(m.vis,0,'custom',t.visColor)}</div>${marks?`<div class="rv222-stage-marks">${marks}</div>`:''}</div></article>`;}
function rv222Stage(t){const rows=rvMemberRows(t);return `<section class="rv222-stage" style="--top-accent:${rv214Color(t.visColor)}"><div class="rv222-stage-toolbar"><button class="btn small ghost" data-action="rv-top-back">← Mis Tops</button><button class="btn small outline" data-action="rv-stage-manage">${svg('settings',16)} Gestionar</button></div><header class="rv222-stage-heading"><h2>${esc(t.name)}</h2>${t.description?`<p>${esc(t.description)}</p>`:''}</header>${rows.length?`<div class="rv222-podium count-${Math.min(3,rows.length)}">${rows.slice(0,3).map((m,i)=>rv222StageCard(t,m,i)).join('')}</div>${rows.length>3?`<div class="rv222-stage-rest">${rows.slice(3).map((m,i)=>rv222StageCard(t,m,i+3)).join('')}</div>`:''}`:`<div class="rv222-stage-empty"><button class="btn primary" data-action="rv-member-add">+ Añadir</button></div>`}</section>`;}
// 2.23 — the variant picker is a transient, spatial overlay. Only a central click commits.
let rv223Picker=null;
const rv223Reduced=()=>document.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches;
function rv223Rect(el){const r=el.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height};}
function rv223Transform(from,to){return `translate3d(${from.x+from.w/2-to.x-to.w/2}px,${from.y+from.h/2-to.y-to.h/2}px,0) scale(${from.w/Math.max(1,to.w)},${from.h/Math.max(1,to.h)})`;}
function rv223Animate(el,frames,duration=420){if(rv223Reduced())return null;return el.animate(frames,{duration,easing:'cubic-bezier(.2,.76,.23,1)',fill:'both'});}
function rv223Layout(p){
 const center=p.buttons.get(p.active);const others=p.order.filter(id=>id!==p.active);const left=others.length>1?others.shift():null;const right=others.shift();
 p.row.replaceChildren();const slot=(id,cls)=>{if(id){const b=p.buttons.get(id);b.className='rv223-variant '+cls;b.setAttribute('aria-pressed',String(id===p.active));p.row.append(b);}else{const x=document.createElement('span');x.className='rv223-empty '+cls;p.row.append(x);}};
 slot(left,'side-left');slot(p.active,'central');slot(right,'side-right');p.extra.replaceChildren();for(const id of others){const b=p.buttons.get(id);b.className='rv223-variant extra';b.setAttribute('aria-pressed','false');p.extra.append(b);}p.extra.hidden=!others.length;
 center.setAttribute('aria-label',center.dataset.name+' · confirmar variante');for(const [id,b] of p.buttons){if(id!==p.active)b.setAttribute('aria-label',b.dataset.name+' · seleccionar variante');}
}
function rv223Move(p,id){if(p.busy||!p.buttons.has(id))return;if(id===p.active){rv223Close(true);return;}
 const rects=new Map([...p.buttons].map(([id,b])=>[id,rv223Rect(b)]));const old=p.active;const idx=p.order.indexOf(id),other=p.order.indexOf(old);[p.order[idx],p.order[other]]=[p.order[other],p.order[idx]];p.active=id;
 for(const b of p.buttons.values())b.getAnimations().forEach(a=>a.cancel());rv223Layout(p);const scroll=$('.rv223-scroll',p.overlay),centerRect=rv223Rect(p.buttons.get(id));if(centerRect.y<12||centerRect.y+centerRect.h>innerHeight-12)scroll.scrollTop=0;const animations=[];
 for(const [id,b] of p.buttons){const from=rects.get(id),to=rv223Rect(b);const a=rv223Animate(b,[{transform:rv223Transform(from,to)},{transform:'translate3d(0,0,0) scale(1)'}],460);if(a){animations.push(a);a.finished.then(()=>a.cancel(),()=>{});}}
 p.buttons.get(id).focus({preventScroll:true});
}
function rv222SetFocus(id){
 if(rv223Picker)return;const t=rvTop(),m=rvMember(t,id);if(!m)return;const card=$$('[data-stage-member]').find(c=>c.dataset.stageMember===id),source=card?.querySelector('.rv222-stage-portrait');const info=rvMemberInfo(t,m),variants=info.variants||[];if(!source||variants.length<2)return;
 const overlay=document.createElement('div');overlay.className='rv223-overlay';overlay.style.setProperty('--top-accent',rv214Color(t.visColor));overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','Variantes de '+(info.sub||info.name));overlay.innerHTML='<div class="rv223-backdrop" aria-hidden="true"></div><div class="rv223-scroll"><div class="rv223-composition"><div class="rv223-variant-row"></div><div class="rv223-extra"></div></div></div>';
 const p={t,m,card,source,overlay,row:$('.rv223-variant-row',overlay),extra:$('.rv223-extra',overlay),active:info.photo?.id||variants[0].id,order:variants.map(v=>v.id),buttons:new Map(),busy:false,origin:rv223Rect(source),shell:$('.shell'),oldInert:$('.shell')?.inert||false,oldOverflow:document.body.style.overflow,oldGutter:document.documentElement.style.scrollbarGutter};rv223Picker=p;
 for(const v of variants){const b=document.createElement('button');b.type='button';b.className='rv223-variant';b.dataset.variant=v.id;b.dataset.name=v.name;b.innerHTML=`<span class="rv223-variant-art">${poster({...v,title:v.name})}</span>${m.starred?'<span class="rv222-stage-star" aria-hidden="true">★</span>':''}`;b.querySelector('img')?.setAttribute('loading','eager');b.addEventListener('click',()=>rv223Move(p,v.id));p.buttons.set(v.id,b);}
 source.setAttribute('aria-expanded','true');card.classList.add('skins-open');if(innerWidth>document.documentElement.clientWidth)document.documentElement.style.scrollbarGutter='stable';document.body.append(overlay);document.body.style.overflow='hidden';if(p.shell)p.shell.inert=true;rv223Layout(p);p.buttons.get(p.active).focus({preventScroll:true});
 overlay.addEventListener('click',e=>{if(!e.target.closest('.rv223-variant')&&!p.busy)rv223Close(false);});overlay.addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();const list=[...overlay.querySelectorAll('.rv223-variant')];const i=list.indexOf(document.activeElement);list[(i+(e.shiftKey?-1:1)+list.length)%list.length]?.focus({preventScroll:true});}});
 // Source and all variants share the same point of origin; there is no layout expansion.
 const back=$('.rv223-backdrop',overlay);rv223Animate(back,[{opacity:0},{opacity:1}],300);
 for(const [id,b] of p.buttons){const a=rv223Animate(b,[{transform:rv223Transform(p.origin,rv223Rect(b)),opacity:id===p.active?1:0},{transform:'translate3d(0,0,0) scale(1)',opacity:1}],480);a?.finished.then(()=>a.cancel(),()=>{});}
 source.classList.add('rv223-source-hidden');
}
function rv223UpdateSource(p){const info=rvMemberInfo(p.t,p.m);$('.rv222-portrait-art',p.card).innerHTML=poster({...info.photo,title:info.name});$('.rv222-stage-name strong',p.card).textContent=info.name;$('.rv222-stage-name small',p.card).textContent=info.sub||'';p.source.setAttribute('aria-label','Elegir variante de '+info.name);const peek=$('.rv222-peek',p.card);if(peek)peek.innerHTML=info.variants.filter(x=>x.id!==info.photo?.id).slice(0,2).map((x,j)=>`<span class="rv222-peek-card ${j===1?'right':'left'}">${rv223PeekArt(x)}</span>`).join('');}
async function rv223Close(commit){const p=rv223Picker;if(!p||p.busy)return;p.busy=true;const previous=p.m.variant;const actual=rvMemberInfo(p.t,p.m).photo?.id;
 if(commit&&p.active!==actual){p.m.variant=p.active;try{await saveStore()}catch(e){p.m.variant=previous;p.busy=false;toast('No se pudo guardar la variante. Se conserva la anterior.');return;}}
 if(p.source.isConnected&&rvTop()===p.t){if(commit&&p.active!==actual)rv223UpdateSource(p);}
 const origin=p.source.isConnected?rv223Rect(p.source):p.origin;const chosen=commit?p.active:actual;const animations=[];for(const [id,b] of p.buttons){const from=rv223Rect(b);b.getAnimations().forEach(a=>a.cancel());const a=rv223Animate(b,[{transform:rv223Transform(from,rv223Rect(b)),opacity:1},{transform:rv223Transform(origin,rv223Rect(b)),opacity:id===chosen?1:0}],390);if(a)animations.push(a);if(id===chosen)b.style.zIndex='5';}
 const back=rv223Animate($('.rv223-backdrop',p.overlay),[{opacity:1},{opacity:0}],390);if(back)animations.push(back);await Promise.allSettled(animations.map(a=>a.finished));
 p.overlay.remove();p.source.classList.remove('rv223-source-hidden');p.source.setAttribute('aria-expanded','false');p.card.classList.remove('skins-open');if(p.shell)p.shell.inert=p.oldInert;document.body.style.overflow=p.oldOverflow;document.documentElement.style.scrollbarGutter=p.oldGutter;rv223Picker=null;if(p.source.isConnected)p.source.focus({preventScroll:true});
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&rv223Picker){e.preventDefault();e.stopImmediatePropagation();rv223Close(false);}},true);
function rvCustomTop(){const t=rvTop();if(!t)return rv222TopIndex();if(UI.rv222Manage!==t.id)return rv222Stage(t);const rows=rvMemberRows(t);return `<div class="page-intro"><div><button class="btn small ghost" data-action="rv-stage-view">← ${esc(t.name)}</button><h3>Gestionar</h3></div><div class="actions"><button class="btn small outline" data-action="rv-top-edit">Editar Top</button><button class="btn small outline" data-action="rv-top-sort">${t.sort==='vis'?'Orden manual':'Ordenar por Vis'}</button><button class="btn primary" data-action="rv-member-add">+ Añadir</button></div></div><div class="character-ranking rv222-management">${rows.map((m,i)=>{const info=rvMemberInfo(t,m);return rvRankRow({id:m.id,index:i,name:info.name,sub:info.sub,photo:info.photo,star:m.starred,vis:rvVis(m.vis,['actor','character'].includes(t.type)?10:5,'custom',t.visColor),quality:rv214RankQualities(m),variants:rv214CustomVariants(t,m,info),action:'rv-member-open',drag:'custom'})}).join('')||'<div class="empty">Añade personajes u obras ya registrados.</div>'}</div>`}
function rvTopForm(t){renderModal(t?'Editar Top':'Crear Top',`<form id="rv-top-form" class="field"><label>Nombre<input name="name" required maxlength="180" value="${esc(t?.name||'')}"></label><label>Descripción<textarea name="description" maxlength="2000">${esc(t?.description||'')}</textarea></label><label>Tipo<select name="type" ${t?'disabled':''}>${[['character','Personajes independientes'],['actor','Actores con variantes'],['movie','Películas'],['tv','Series'],['mixed','Películas y series']].map(([v,n])=>`<option value="${v}" ${t?.type===v?'selected':''}>${n}</option>`).join('')}</select></label><div class="field rv214-top-color"><span>Color de los Vis clásicos</span>${qualityColorControl(rv214Color(t?.visColor),'visColor','top')}<small class="small-text">El dorado está reservado para los sublimes.</small></div><label>Portada opcional<input type="file" name="cover" accept="image/png,image/jpeg,image/webp"></label><button class="btn primary" type="submit">Guardar</button>${t?'<button type="button" class="btn ghost" data-action="rv-top-cover-reset">Restaurar portada automática</button><button type="button" class="btn danger" data-action="rv-top-delete">Eliminar Top</button>':''}</form>`,{size:'narrow'})}
function rvAddForm(t){const candidates=t.type==='actor'||t.type==='character'?store.characters:store.entries.filter(e=>t.type==='mixed'||e.type===t.type);renderModal('Añadir al Top',`<div class="rv-add-search">${svg('search',20)}<input id="rv-member-search" aria-label="Buscar entre tus registros" placeholder="Buscar entre tus registros…"></div><p class="small-text">Los Vis de esta colección son independientes. No se copian méritos ni cualidades predefinidas.</p><form id="rv-add-form"><div class="cast-list rv-add-list">${candidates.filter(c=>!t.members.some(m=>m.ref===(t.type==='actor'?rvActorKey(c):c.id))&&(t.type!=='actor'||c.actorName)).map(c=>`<label class="cast-row rv-add-option"><input type="checkbox" name="chosen" value="${esc(c.id)}"><span class="cast-photo">${poster({...c,title:c.name||c.title})}</span><span class="cast-name"><strong>${esc(c.name||c.title)}</strong><small>${esc(c.actorName||'')}</small></span></label>`).join('')}</div><div class="rv-add-footer"><label class="rv-check-label"><input type="checkbox" name="copy"><span>Copiar Vis propios como valoración inicial<small>La valoración seguirá siendo independiente.</small></span></label><button class="btn primary" type="submit">Añadir seleccionados</button></div></form>`,{size:'wide'})}
function rvMemberProfile(t,m){if(!m)return;UI.characterId=null;UI.rvMemberId=m.id;const info=rvMemberInfo(t,m),max=['actor','character'].includes(t.type)?20:5,variants=t.type==='actor'?rvVariants(m):[];renderModal('Integrante · '+t.name,`<div class="rv1-hero"><div class="rv1-cover">${poster({...info.photo,title:info.name})}</div><div class="rv1-info"><h2>${esc(info.name)} ${characterStar(m)}</h2><p>${esc(info.sub||'')}</p>${rvVisPicker(m.vis,'rv-member-vis','',max)}<button class="btn small outline" data-action="rv-member-star">${m.starred?'★ Quitar estrella':'☆ Otorgar estrella'}</button>${t.type==='actor'&&info.variants.length&&globalThis.rvCinema?.on()?` <button type="button" class="btn small outline" data-cv-open="character" data-cv-id="${esc(info.photo.id)}" data-cv-member="${esc(m.id)}">${rvCinema.landscape} Fondo de ${esc(info.name)}</button>`:''}</div></div><section class="rv1-qualities rv-member-qualities"><div class="spotlight-header"><h3>Cualidades personalizadas</h3><div class="actions"><button class="btn small outline" data-action="rv-quality-reuse" ${rvReusable(t,m).length?'':'disabled'}>Elegir existente</button><button class="btn small primary" data-action="rv-quality-new">${svg('plus',16)} Crear cualidad</button></div></div><div class="rv-quality-items">${(m.qualityCustom||[]).map(q=>`<div class="rv-quality-item"><div class="rv-quality-display">${rvQualityChip(q)}${q.description?`<small>${esc(q.description)}</small>`:''}</div><button class="btn small ghost" data-action="rv-quality-edit" data-id="${esc(q.id)}">Editar</button><button class="btn small ghost" data-action="rv-quality-delete" data-id="${esc(q.id)}">Quitar</button></div>`).join('')||'<p class="small-text">Aún no hay cualidades. Puedes crear una propia o copiar una de Personajes u otros Tops.</p>'}</div></section>${variants.length>1?`<section class="rv1-qualities"><h3>Variantes</h3><div class="rv-profile-variants">${variants.map((c,i)=>`<div class="rv-profile-variant ${c.id===info.photo?.id?'selected':''}"><span class="rv-profile-variant-photo">${poster({...c,title:c.name})}</span><div><strong>${esc(c.name)}</strong><small>${esc((c.appearances||[]).map(byId).filter(Boolean).map(e=>e.title).join(' · '))}</small></div><button class="btn small outline" data-action="rv-variant-toggle" data-id="${esc(c.id)}">${m.hidden.includes(c.id)?'Mostrar':'Ocultar'}</button><button class="btn small ghost" data-action="rv-variant" data-id="${esc(m.id)}" data-variant="${esc(c.id)}" data-profile="1" ${c.id===info.photo?.id?'disabled':''}>${c.id===info.photo?.id?'Principal':'Elegir'}</button><div class="rv-variant-arrows"><button class="btn small ghost" data-action="rv-variant-move" data-id="${esc(c.id)}" data-step="-1" ${i===0?'disabled':''} aria-label="Subir variante">↑</button><button class="btn small ghost" data-action="rv-variant-move" data-id="${esc(c.id)}" data-step="1" ${i===variants.length-1?'disabled':''} aria-label="Bajar variante">↓</button></div></div>`).join('')}</div></section>`:''}<div class="actions rv-member-footer"><button class="btn outline" data-action="rv-member-copy">Copiar / mover</button><button class="btn danger" data-action="rv-member-delete">Quitar del Top</button></div>`,{size:'rv1-full'})}
function rvQualityChip(q){return `<span class="character-quality-badge" style="--quality-color:${q.color};${rv29Contrast(q.color)}">${q.iconType==='emoji'?`<span class="quality-custom-emoji">${esc(q.iconValue)}</span>`:svg(q.iconValue||'award',17)}<span>${esc(q.name)}</span></span>`}
function rvQualityKey(q){return JSON.stringify([q.name,q.description,q.color,q.iconType,q.iconValue])}
function rvReusable(t,m){const seen=new Set((m.qualityCustom||[]).map(q=>q.distinctionId));return rvDistCatalog('quality').filter(q=>!seen.has(q.id)).map(q=>({key:q.id,group:'original',label:'Distinción compartida',q:{...q,distinctionId:q.id}}));}
function rvQualityForm(t,m,q=null){const icon=q?.iconValue||'award',type=q?.iconType||'svg';renderModal(q?'Editar cualidad':'Crear cualidad',`<form id="rv-quality-form" class="custom-quality-form rv-quality-editor" data-quality="${esc(q?.id||'')}">${rvDistSelector('quality',q,'distinctionId')}<label class="field">Nombre<input required name="name" maxlength="36" value="${esc(q?.name||'')}" placeholder="Nombre de la cualidad"></label><label class="field">Descripción (opcional)<textarea name="description" rows="2" maxlength="250" placeholder="¿Qué representa?">${esc(q?.description||'')}</textarea></label><div class="field"><span>Color</span>${qualityColorControl(q?.color||'#c8a7f6')}</div><div class="field"><span>Icono</span><div class="rv-quality-icons" role="group" aria-label="Elegir icono">${CUSTOM_SVG_ICONS.map(x=>`<button type="button" class="rv-quality-icon ${type==='svg'&&icon===x?'selected':''}" data-action="rv-quality-icon" data-icon="${x}" data-type="svg" aria-pressed="${type==='svg'&&icon===x}" title="${x}" aria-label="${x}">${svg(x,22)}</button>`).join('')}</div></div><label class="field rv-quality-emoji">Emoji personalizado (opcional)<input name="emoji" maxlength="24" value="${esc(type==='emoji'?icon:'')}" placeholder="Ej.: 💖" autocomplete="off"><small class="small-text">Escribe o pega un emoji (Windows + .). Sustituye al icono del catálogo.</small></label><input type="hidden" name="icon" value="${esc(icon)}"><input type="hidden" name="iconType" value="${type}"><div class="rv-quality-preview"><span class="small-text">Vista previa</span><div id="rv-quality-preview-chip">${rvQualityChip(q||{name:'Nueva cualidad',color:'#c8a7f6',iconType:'svg',iconValue:'award'})}</div></div><div class="actions"><button class="btn primary" type="submit">${svg('check',16)} Guardar cualidad</button><button class="btn ghost" type="button" data-action="rv-quality-back">Cancelar</button></div></form>`,{size:'narrow'})}
function rvQualityPreview(){const f=$('#rv-quality-form');if(!f)return;const d=f.elements;$('#rv-quality-preview-chip',f).innerHTML=rvQualityChip({name:d.name.value.trim()||'Nueva cualidad',color:/^#[0-9a-f]{6}$/i.test(d.color.value)?d.color.value:'#c8a7f6',iconType:d.iconType.value,iconValue:d.iconType.value==='emoji'?(oneEmoji(d.emoji.value)||'✧'):d.icon.value})}
function rvQualityReuseForm(t,m){
 const options=rvReusable(t,m),groups=[['original','Distinciones personalizadas'],['current','Este Top'],['others','Otros Tops']];
 renderModal('Elegir cualidades',`<form id="rv-quality-reuse-form"><p class="small-text">Selecciona distinciones existentes. Su color e icono pueden personalizarse en cada asignación.</p><div class="rv-quality-reuse-list">${groups.map(([group,title])=>{const items=options.filter(x=>x.group===group);return items.length?`<section class="rv-reuse-group"><h4>${esc(title)}</h4>${items.map(({key,label,q})=>`<label class="rv-check-label rv-reuse-option"><input type="checkbox" name="chosen" value="${esc(key)}"><span class="rv-reuse-content"><span class="rv-reuse-tag">${rvQualityChip(q)}</span>${q.description?`<small class="rv-reuse-description">${esc(q.description)}</small>`:''}<small class="rv-reuse-source">${esc(label)}</small></span></label>`).join('')}</section>`:''}).join('')||'<p class="small-text">No hay cualidades nuevas disponibles para copiar.</p>'}</div><div class="actions"><button class="btn primary" type="submit" ${options.length?'':'disabled'}>Añadir seleccionadas</button><button class="btn ghost" type="button" data-action="rv-quality-back">Cancelar</button></div></form>`,{size:'rv-reuse-modal'})
}
function rvRemoveCharacter(c){globalThis.rvCinema?.forget("character",[c.id]);for(const t of store.customTops||[]){if(t.type==='character')t.members=t.members.filter(m=>m.ref!==c.id);if(t.type==='actor'){if(!store.characters.some(x=>x.id!==c.id&&rvActorKey(x)===rvActorKey(c)))t.members=t.members.filter(m=>m.ref!==rvActorKey(c));for(const m of t.members){m.hidden=m.hidden.filter(id=>id!==c.id);m.variantOrder=m.variantOrder.filter(id=>id!==c.id);if(m.variant===c.id)m.variant=''}}}}
function rvRemoveEntry(id){for(const c of store.characters||[])if(c.screenCredits?.some(x=>x.entryId===id))c.screenCredits=c.screenCredits.filter(x=>x.entryId!==id);for(const t of store.customTops||[])if(!['character','actor'].includes(t.type))t.members=t.members.filter(m=>m.ref!==id);/* Keep historical interpretation data, but do not count unlinked entries. */}
async function rvSave(){const previous=new Map($$('[data-rv-rank]').map(r=>[r.dataset.rvRank,r.getBoundingClientRect().top]));store.settings.demo=false;await saveStore();render();if(!matchMedia('(prefers-reduced-motion: reduce)').matches)for(const r of $$('[data-rv-rank]')){const y=previous.get(r.dataset.rvRank);if(y!==undefined){const dy=y-r.getBoundingClientRect().top;if(Math.abs(dy)>1)r.animate([{transform:`translateY(${dy}px)`},{transform:'translateY(0)'}],{duration:200,easing:'ease-out'})}}}
function rvImagePick(callback){const input=$('#file-input');input.value='';input.accept='image/png,image/jpeg,image/webp';input.onchange=async()=>{if(!input.files?.[0])return;try{await callback(await readImage(input.files[0]))}catch(e){toast(e.message)}};input.click()}
async function rvClick(a,b){const id=b.dataset.id,t=rvTop(),m=rvMember(t,UI.rvMemberId);
 if(a==='rv-vis-mode'){const p=b.closest('.rv-vis-picker'),n=Number(p.dataset.level),evolve=b.dataset.mode==='sublime';if(evolve&&n<10)return;for(const x of $$('.rv-vis-modes button',p)){const on=x===b;x.classList.toggle('selected',on);x.classList.toggle('outline',on);x.classList.toggle('ghost',!on);x.setAttribute('aria-pressed',String(on))}for(const x of $$('[data-slot]',p)){const i=Number(x.dataset.slot);x.dataset.n=evolve?(n===10+i?9+i:10+i):i;x.title=x.getAttribute('aria-label')||'';x.title=evolve?'Evolucionar '+i+' Vis':i+' clásicos';x.setAttribute('aria-label',x.title)}$('.rv-vis-hint',p).textContent=evolve?'Selecciona cuántos Vis evolucionar. Pulsa el último sublime para retroceder.':'Selecciona la cantidad de clásicos. Esto elimina las evoluciones al guardar.';return}
 if(a==='rv-actor-character'){rvResetCharacterContext();UI.rvActorReturn=b.dataset.actor;UI.characterReturn=null;UI.detail=null;renderCharacterProfile(id);return}if(a==='rv-actor-back'){rvActorProfile(UI.rvActorReturn);return}
 if(a==='rv-quality-new'&&m){rvQualityForm(t,m);return}if(a==='rv-quality-back'&&m){rvMemberProfile(t,m);return}if(a==='rv-quality-reuse'&&m){rvQualityReuseForm(t,m);return}if(a==='rv-quality-icon'){const f=b.closest('form');f.elements.icon.value=b.dataset.icon;f.elements.iconType.value=b.dataset.type;f.elements.emoji.value='';for(const x of $$('.rv-quality-icon',f)){x.classList.toggle('selected',x===b);x.setAttribute('aria-pressed',String(x===b))}rvQualityPreview();return}
 if(['rv-legacy-download','rv-import-backup-download','rv-quality-backup-download'].includes(a)){await rvDownloadLegacy(a==='rv-import-backup-download'?'rview-before-import':a==='rv-quality-backup-download'?'rview-before-qualities-2.28':'rview-before-tops-v2');return}if(a==='rv-scroll'){const el=b.closest('[data-rv-carousel]').querySelector('.rv-track');el.scrollBy({left:Number(b.dataset.step)*Math.max(70,el.clientWidth*.75),behavior:'smooth'});return}
 if(a==='rv-link-work'){const c=characterById(UI.characterId);if(!c)return;const linked=new Set(c.appearances||[]),list=[...store.entries].sort((a,b)=>Number(linked.has(b.id))-Number(linked.has(a.id))||a.title.localeCompare(b.title,'es'));renderModal('Valorar aparición',`<form id="rv-link-form" class="field"><label>Obra registrada<select name="entry" required>${list.map(e=>`<option value="${esc(e.id)}">${esc(e.title)} · ${esc(e.year)}</option>`).join('')}</select></label><button class="btn primary" ${list.length?'':'disabled'}>Continuar</button></form>`,{size:'narrow'});return}if(a==='rv-interpret'){const c=characterById(UI.characterId),e=byId(id);if(!c||!e)return;const choices=[{n:null,label:e.type==='tv'?'Serie general':'Película'},...(e.type==='tv'?rv27SeasonRows(e).map(s=>({n:s.number,label:'Temporada '+s.number})):[])];renderModal('Interpretación · '+e.title,`<form id="rv-interpret-form" class="field" data-id="${esc(id)}">${choices.map(x=>{const v=(c.interpretations||[]).find(y=>y.entryId===id&&y.season===x.n)?.vis||0;return `<label>${esc(x.label)}<select name="season-${x.n===null?'general':x.n}">${Array.from({length:21},(_,i)=>`<option value="${i}" ${v===i?'selected':''}>${i===0?'Sin valoración':i<=10?i+' clásicos':'10 Vis · '+(i-10)+' sublimes'}</option>`).join('')}</select></label>${rv221SeasonChoice(c,e,x.n)}`}).join('')}<p class="small-text">${globalThis.rv3?rv3.modePicker(c,e):'La valoración general de una serie prevalece sobre sus temporadas en el total de Actores.'}</p><button class="btn primary" type="submit">Guardar</button></form>`,{size:'narrow'});return}
 if(a==='rv-actor-search'){const term=$('#rv-actor-query').value.trim(),box=$('#rv-actor-results');if(!term)return;const local=rvActors().filter(x=>x.name.toLowerCase().includes(term.toLowerCase()));let results=local.map(x=>({name:x.name,actorId:x.id.startsWith('tmdb:')?Number(x.id.slice(5)):null,manualActorKey:x.id.startsWith('tmdb:')?null:x.id,poster:x.characters.find(c=>validImg(c.tmdbProfile))?.tmdbProfile||''}));box.textContent='Buscando…';if(store.settings.tmdbToken.trim())try{const data=await tmdb('search/person',{query:term,include_adult:false});for(const x of data.results||[])if(!results.some(y=>y.actorId===x.id))results.push({name:x.name,actorId:x.id,poster:imgPath(x.profile_path)})}catch(e){toast(e.message)}if(!box.isConnected)return;UI.rvActorResults=results;box.innerHTML=results.map((x,i)=>`<div class="cast-row"><span class="cast-photo">${poster({poster:x.poster,title:x.name})}</span><strong>${esc(x.name)}</strong><button type="button" class="btn small outline" data-action="rv-actor-pick" data-id="${i}">Vincular</button></div>`).join('')||'Sin resultados. Puedes escribir el nombre manualmente.';return}
 if(a==='rv-actor-pick'){const x=UI.rvActorResults?.[Number(id)];if(!x)return;UI.rvActorPick=x;const form=$('#character-form');form.elements.actorName.value=x.name;$('#rv-actor-results').textContent='Vinculado: '+x.name;return}
 if(a==='rv-actor-open'){UI.characterId=null;UI.characterReturn=null;rvActorProfile(id);return}if(a==='rv-actor-star'||a==='rv-actor-reset'||a==='rv-actor-image'){const actor=rvActor(id);if(!actor)return;const meta=rvMeta(actor);if(a==='rv-actor-image'){rvImagePick(async image=>{meta.poster=image;await rvSave();rvActorProfile(id)});return}if(a==='rv-actor-star')meta.starred=!meta.starred;else if(confirm('¿Restaurar el retrato de TMDB?'))meta.poster='';await rvSave();rvActorProfile(id);return}
 if(a==='rv-top-new'){UI.rvTopId=null;UI.rv222Manage=null;UI.rv222Focus=null;rvTopForm();return}if(a==='rv-top-open'){UI.rvTopId=id;UI.rv222Manage=null;UI.rv222Focus=null;render();window.scrollTo(0,0);return}if(a==='rv-top-back'){UI.rvTopId=null;UI.rv222Manage=null;UI.rv222Focus=null;render();window.scrollTo(0,0);return}if(!t)return;
 if(a==='rv-stage-manage'||a==='rv-stage-view'){UI.rv222Manage=a==='rv-stage-manage'?t.id:null;UI.rv222Focus=null;render();window.scrollTo(0,0);return}if(a==='rv-stage-focus'){rv222SetFocus(id);return}
 if(a==='rv-top-edit'){rvTopForm(t);return}if(a==='rv-top-delete'){if(confirm('¿Eliminar este Top? No se eliminarán los personajes ni las obras.')){store.customTops=store.customTops.filter(x=>x.id!==t.id);UI.rvTopId=null;closeModal();await rvSave()}return}if(a==='rv-top-cover-reset'){if(confirm('¿Quitar portada personalizada?')){t.cover='';await rvSave();rvTopForm(t)}return}if(a==='rv-top-sort'){if(t.sort==='vis')t.members=rvMemberRows(t);t.sort=t.sort==='vis'?'manual':'vis';await rvSave();return}if(a==='rv-member-add'){rvAddForm(t);return}if(a==='rv-member-open'){rvMemberProfile(t,rvMember(t,id));return}if(a==='rv-variant'){const item=rvMember(t,id);if(!item)return;item.variant=b.dataset.variant;item.hidden=item.hidden.filter(x=>x!==item.variant);const track=b.closest('.rv-track'),left=track?.scrollLeft||0;await rvSave();if(b.dataset.profile)rvMemberProfile(t,item);else{const row=$$('[data-rv-rank]').find(x=>x.dataset.rvRank===id);const next=row?.querySelector('.rv-variants .rv-track');if(next)next.scrollLeft=left}return}if(!m)return;
 if(a==='rv-member-vis'){if(Number(b.dataset.n)>10&&m.vis<10)return;m.vis=Math.min(['actor','character'].includes(t.type)?20:5,rvLevel(b.dataset.n));await rvSave();rvMemberProfile(t,m)}else if(a==='rv-member-star'){m.starred=!m.starred;await rvSave();rvMemberProfile(t,m)}else if(a==='rv-member-delete'){if(confirm('¿Quitar solo de este Top?')){t.members=t.members.filter(x=>x.id!==m.id);closeModal();await rvSave()}}else if(a==='rv-variant-toggle'){if(m.hidden.includes(id))m.hidden=m.hidden.filter(x=>x!==id);else if(rvVariants(m).filter(x=>!m.hidden.includes(x.id)).length>1)m.hidden.push(id);else{toast('Debe quedar al menos una variante visible.');return}await rvSave();rvMemberProfile(t,m)}else if(a==='rv-variant-move'){const ids=rvVariants(m).map(x=>x.id),i=ids.indexOf(id),j=i+Number(b.dataset.step);if(j<0||j>=ids.length)return;[ids[i],ids[j]]=[ids[j],ids[i]];m.variantOrder=ids;await rvSave();rvMemberProfile(t,m)}else if(a==='rv-quality-delete'){if(!confirm('¿Quitar esta cualidad?'))return;m.qualityCustom=m.qualityCustom.filter(q=>q.id!==id);m.qualities=m.qualities.filter(q=>q!=='custom:'+id);await rvSave();rvMemberProfile(t,m)}else if(a==='rv-quality-edit'){const q=m.qualityCustom.find(q=>q.id===id);if(q)rvQualityForm(t,m,q)}else if(a==='rv-member-copy'){const targets=store.customTops.filter(x=>x.id!==t.id&&x.type===t.type&&!x.members.some(y=>y.ref===m.ref));renderModal('Copiar o mover',`<form id="rv-copy-form" class="field"><label>Destino<select name="target" required>${targets.map(x=>`<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('')}</select></label><label><input type="checkbox" name="move"> Mover en lugar de copiar</label><button class="btn primary" ${targets.length?'':'disabled'}>Confirmar</button></form>`,{size:'narrow'})}}
async function rvSubmit(f,d){const t=rvTop(),m=rvMember(t,UI.rvMemberId);if(f.id==='rv-top-form'){const name=String(d.name||'').trim();if(!name)return;if(rv214ReservedColor(d.visColor)){toast('El dorado está reservado para los Vis sublimes. Elige otro color.');return}const cover=d.cover?.size?await readImage(d.cover):null;const x=t||{id:uuid(),type:d.type,sort:'manual',cover:'',members:[]};x.name=name;x.description=String(d.description||'');x.visColor=rv214Color(d.visColor);if(cover)x.cover=cover;if(!t){store.customTops??=[];store.customTops.push(x)}UI.rvTopId=x.id;if(!t)UI.rv222Manage=x.id;closeModal();await rvSave();return}if(f.id==='rv-link-form'){const c=characterById(UI.characterId),e=byId(d.entry);if(!c||!e)return;rvResetCharacterContext(e.id);renderCharacterProfile(c.id);return}if(f.id==='rv-interpret-form'){const c=characterById(UI.characterId),e=byId(f.dataset.id);if(!c||!e)return;if(globalThis.rv3)rv3.setMode(c,e,d.weightMode);for(const [k,v] of Object.entries(d)){if(k.startsWith('visual-'))rv221SetLink(c,e.id,k==='visual-general'?null:Number(k.slice(7)),String(v));}const values=Object.entries(d).filter(([k,v])=>k.startsWith('season-')&&Number(v)>0).map(([k,v])=>({entryId:e.id,title:e.title,season:k==='season-general'?null:Number(k.slice(7)),vis:rvLevel(v)}));const edited=new Set(Object.keys(d).filter(k=>k.startsWith('season-')).map(k=>k==='season-general'?null:Number(k.slice(7))));if(!values.length&&edited.has(null))values.push({entryId:e.id,title:e.title,season:null,vis:0});c.interpretations=[...(c.interpretations||[]).filter(x=>x.entryId!==e.id||!edited.has(x.season)),...values];if(values.some(x=>x.vis>0))c.appearances=[...new Set([...(c.appearances||[]),e.id])];await rvSave();renderCharacterProfile(c.id);return}if(!t)return;if(f.id==='rv-add-form'){for(const id of new FormData(f).getAll('chosen')){const c=characterById(id),e=byId(id),ref=t.type==='actor'&&c?rvActorKey(c):id;if(t.members.some(x=>x.ref===ref))continue;if(['actor','character'].includes(t.type)?!c:!e)continue;t.members.push({id:uuid(),ref,vis:d.copy?Math.min(['actor','character'].includes(t.type)?20:5,rvLevel(c?rv214CharacterVis(c):e?.badges)):0,starred:false,variant:c?.id||'',hidden:[],variantOrder:[],qualityCustom:[],qualities:[]})}closeModal();await rvSave();return}if(!m)return;if(f.id==='rv-quality-reuse-form'){const chosen=new Set(new FormData(f).getAll('chosen'));for(const {key,q} of rvReusable(t,m)){if(!chosen.has(key))continue;const copy={...q,id:uuid()};m.qualityCustom.push(copy);m.qualities.push('custom:'+copy.id)}await rvSave();rvMemberProfile(t,m);return}if(f.id==='rv-quality-form'){const q={id:f.dataset.quality||uuid(),distinctionId:rvDistId(d.distinctionId),name:String(d.name||'').trim(),description:d.description,iconType:d.iconType==='emoji'?'emoji':'svg',iconValue:d.iconType==='emoji'?oneEmoji(d.emoji):d.icon,color:d.color};if(!q.name)return;if(q.iconType==='emoji'&&!q.iconValue){toast('Escribe un solo emoji válido, o selecciona un icono del catálogo.');f.elements.emoji.focus();return}const clean=cleanCharacterCustom([q])[0];m.qualityCustom=(m.qualityCustom||[]).some(x=>x.id===q.id)?m.qualityCustom.map(x=>x.id===q.id?clean:x):[...(m.qualityCustom||[]),clean];m.qualities=[...new Set([...(m.qualities||[]),'custom:'+q.id])];await rvSave();rvMemberProfile(t,m);return}if(f.id==='rv-copy-form'){const dest=store.customTops.find(x=>x.id===d.target&&x.type===t.type);if(!dest||dest.members.some(x=>x.ref===m.ref))return;dest.members.push({...structuredClone(m),id:uuid()});if(d.move)t.members=t.members.filter(x=>x.id!==m.id);closeModal();await rvSave()}}
function rvMove(group,id,target){if(globalThis.rv3&&['characters','actors'].includes(group))return false;if(id===target)return false;if(group==='characters'){const ids=characterSort().map(x=>x.id),i=ids.indexOf(id),j=ids.indexOf(target);if(i<0||j<0)return false;ids.splice(i,1);ids.splice(j,0,id);store.characterOrder=ids;store.characterManualOrder=true;return true}if(group==='actors'){const list=rvActors(),a=list.find(x=>x.id===id),b=list.find(x=>x.id===target);if(!a||!b||a.total!==b.total||a.count!==b.count){toast('Solo puedes mover actores empatados en Vis e interpretaciones.');return false}const ids=list.map(x=>x.id),i=ids.indexOf(id),j=ids.indexOf(target);ids.splice(i,1);ids.splice(j,0,id);store.actorOrder=ids;return true}if(group==='custom'){const t=rvTop();if(!t)return false;const rows=rvMemberRows(t),i=rows.findIndex(x=>x.id===id),j=rows.findIndex(x=>x.id===target);if(i<0||j<0)return false;const [item]=rows.splice(i,1);rows.splice(j,0,item);t.members=rows;t.sort='manual';return true}return false}
function rvWire(){let drag=null,raf=0;const clear=()=>{cancelAnimationFrame(raf);if(drag){drag.row.classList.remove('rv-dragging');drag.target?.classList.remove('rv-drop');drag=null}};document.addEventListener('pointerdown',e=>{const handle=e.target.closest('.rv-drag');if(!handle||e.button!==0)return;const row=handle.closest('[data-rv-rank]');if(!row?.dataset.rvGroup)return;e.preventDefault();handle.setPointerCapture(e.pointerId);drag={id:e.pointerId,row,handle,y:e.clientY,target:null};row.classList.add('rv-dragging');const tick=()=>{if(!drag)return;if(document.hidden||!drag.row.isConnected){clear();return;}const y=drag.y,edge=70;if(y<edge)window.scrollBy(0,-12);else if(y>innerHeight-edge)window.scrollBy(0,12);const hit=$$('[data-rv-rank]').find(r=>{const b=r.getBoundingClientRect();return r!==drag.row&&r.dataset.rvGroup===drag.row.dataset.rvGroup&&y>=b.top&&y<=b.bottom});if(hit!==drag.target){drag.target?.classList.remove('rv-drop');drag.target=hit;hit?.classList.add('rv-drop')}raf=requestAnimationFrame(tick)};tick()});document.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId)drag.y=e.clientY});document.addEventListener('pointerup',async e=>{if(drag?.id!==e.pointerId)return;const {row,target}=drag;clear();if(target&&rvMove(row.dataset.rvGroup,row.dataset.rvRank,target.dataset.rvRank))await rvSave()});document.addEventListener('pointercancel',clear);document.addEventListener('keydown',async e=>{const h=e.target.closest('.rv-drag');if(!h||!e.altKey||!['ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();const row=h.closest('[data-rv-rank]'),target=e.key==='ArrowUp'?row.previousElementSibling:row.nextElementSibling;if(target&&rvMove(row.dataset.rvGroup,row.dataset.rvRank,target.dataset.rvRank)){await rvSave();$$('[data-rv-rank]').find(r=>r.dataset.rvRank===row.dataset.rvRank)?.querySelector('.rv-drag')?.focus()}});document.addEventListener('input',e=>{if(e.target.closest('#rv-quality-form')){if(e.target.name==='emoji'){const f=e.target.form;f.elements.iconType.value='emoji';for(const x of $$('.rv-quality-icon',f)){x.classList.remove('selected');x.setAttribute('aria-pressed','false')}}rvQualityPreview();}if(e.target.id==='rv-member-search'){const n=e.target.value.toLowerCase();$$('.rv-add-option').forEach(r=>r.hidden=!r.textContent.toLowerCase().includes(n))}});const update=track=>{const c=track.closest('[data-rv-carousel]');if(c)c.classList.toggle('rv-overflow',track.scrollWidth>track.clientWidth+2)};const ro=new ResizeObserver(es=>es.forEach(e=>update(e.target)));let tracks=[];const observer=new MutationObserver(()=>{const next=$$('[data-rv-carousel] .rv-track');for(const t of tracks)if(!next.includes(t))ro.unobserve(t);for(const t of next){if(!tracks.includes(t))ro.observe(t);update(t)}tracks=next});observer.observe($('#main'),{childList:true,subtree:true})}

function rvRekey(oldKey,newKey,c){if(store.characters.some(x=>x.id!==c.id&&rvActorKey(x)===oldKey))return;for(const t of store.customTops||[])if(t.type==='actor')for(const m of t.members)if(m.ref===oldKey)m.ref=newKey;const old=store.actorMeta.find(x=>x.id===oldKey),next=store.actorMeta.find(x=>x.id===newKey);if(old&&!next)old.id=newKey;else if(old&&next){next.starred=next.starred||old.starred;if(!next.poster){next.poster=old.poster;next.posterView=old.posterView}const existing=new Set((next.qualityCustom||[]).map(q=>q.id));const additions=(old.qualityCustom||[]).filter(q=>!existing.has(q.id));next.qualityCustom=[...(next.qualityCustom||[]),...additions];next.qualities=[...new Set([...(next.qualities||[]),...(old.qualities||[])])];old.qualities=[];old.qualityCustom=[];}store.actorOrder=[...new Set(store.actorOrder.map(x=>x===oldKey?newKey:x))]}
async function rvBackupCurrent(raw,key){if(rvStorageMode==='fallback'){localStorage.setItem(key,JSON.stringify(raw));return}const db=await getDb();await new Promise((resolve,reject)=>{const tx=db.transaction('settings','readwrite');tx.objectStore('settings').put(raw,key);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error('Copia cancelada'))})}
async function rvDownloadLegacy(key='rview-before-tops-v2'){let raw;if(rvStorageMode==='fallback')raw=JSON.parse(localStorage.getItem(key)||'null');else{const db=await getDb();raw=await new Promise((resolve,reject)=>{const q=db.transaction('settings').objectStore('settings').get(key);q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)})}if(raw&&globalThis.rv3)return rv3.download(raw,key);if(!raw){toast('No hay una copia previa disponible en este navegador.');return}const url=URL.createObjectURL(new Blob([JSON.stringify({...raw,settings:{demo:false}},null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download=key==='rview-before-3'?'RViw_antes_de_Legado.json':key==='rview-before-clear-3'?'RViw_antes_de_vaciar.json':key==='rview-before-fix-3'?'RViw_antes_de_rectificar.json':key==='rview-before-cards-232'?'RViw_antes_de_2.32.json':key==='rview-before-import'?'RViw_antes_de_importar.json':key==='rview-before-qualities-2.28'?'RViw_antes_de_2.28.json':'RViw_antes_de_Tops.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500)}

// RViw 2.5: stable distinction identities, within the existing library and editors.
function rvDistId(id){return typeof id==='string'&&/^[\w-]{3,100}$/.test(id)?id:'';}
function rvDistColor(c,fallback='#c8a7f6'){return /^#[\da-f]{6}$/i.test(c||'')?c:fallback;}
function rvDistNorm(s){return String(s||'').normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase('es');}
function rvDistKey(family,q){return JSON.stringify([family,rvDistNorm(q.name),rvDistNorm(q.description)]);}
function rvDistAssignments(s){return [...s.entries.flatMap(e=>(e.meritCustom||[]).map(q=>({family:'merit',q}))),...(s.characters||[]).flatMap(c=>[...(c.qualityCustom||[]),...(c.workQualities||[]).flatMap(w=>w.qualityCustom||[])].map(q=>({family:'quality',q}))),...(s.customTops||[]).flatMap(t=>t.members.flatMap(m=>(m.qualityCustom||[]).map(q=>({family:'quality',q})))),...(s.actorMeta||[]).flatMap(m=>(m.qualityCustom||[]).map(q=>({family:'actor-quality',q})))];}
function rvDistDefinition(q,family,id){const merit=family==='merit';return {id,family,name:String(q.name||'').trim().slice(0,merit?24:36),description:String(q.description||'').trim().slice(0,merit?200:250),color:rvDistColor(q.color,merit?'#e7b3ff':'#c8a7f6'),iconType:q.iconType==='emoji'&&oneEmoji(q.iconValue)?'emoji':q.iconType==='svg'&&CUSTOM_SVG_ICONS.includes(q.iconValue)?'svg':merit?'default':'svg',iconValue:q.iconType==='emoji'&&oneEmoji(q.iconValue)?oneEmoji(q.iconValue):CUSTOM_SVG_ICONS.includes(q.iconValue)?q.iconValue:merit?'':'award'};}
function rvDistSync(s,raw=s.distinctions){const defs=[],ids=new Map(),keys=new Map();for(const q of Array.isArray(raw)?raw:[]){if(!q||!['merit','quality','actor-quality'].includes(q.family)||!rvDistId(q.id)||ids.has(q.id)||!String(q.name||'').trim())continue;const d=rvDistDefinition(q,q.family,q.id);defs.push(d);ids.set(d.id,d);if(!keys.has(rvDistKey(d.family,d)))keys.set(rvDistKey(d.family,d),d);}
 const splits=new Map();
 for(const {family,q} of rvDistAssignments(s)){if(!q.name?.trim())continue;let d=ids.get(q.distinctionId);
  if(d&&d.family!==family){const source=d,k=family+':'+source.id;d=splits.get(k);if(!d){d=rvDistDefinition(source,family,uuid());defs.push(d);ids.set(d.id,d);if(!keys.has(rvDistKey(family,d)))keys.set(rvDistKey(family,d),d);splits.set(k,d);}}
  if(!d)d=keys.get(rvDistKey(family,q));if(!d){d=rvDistDefinition(q,family,uuid());defs.push(d);ids.set(d.id,d);keys.set(rvDistKey(family,d),d);}q.distinctionId=d.id;q.name=d.name;q.description=d.description;}

 s.distinctions=defs;return s;}
const rv25Normalize=normalizeImported;normalizeImported=function(raw){return rvDistSync(rv25Normalize(raw),raw.distinctions);};
const rv25Save=saveStore;saveStore=async function(options){
 rvDistSync(store);
 const value=await (globalThis.rvCards?rvCards.persist(rv25Save,options):rv25Save());
 globalThis.rv234Profile?.invalidate();
 return value;
};
function rvDistCatalog(family){return (store.distinctions||[]).filter(d=>!family||d.family===family).sort((a,b)=>a.name.localeCompare(b.name,'es'));}
function rvDistOptions(family,selected='',exclude=''){return rvDistCatalog(family).filter(d=>d.id!==exclude).map(d=>`<option value="${esc(d.id)}" ${d.id===selected?'selected':''}>${esc(d.name)}${d.description?' · '+esc(d.description):''}</option>`).join('');}
function rvDistSelector(family,q,name){return `<div class="rv-dist-picker rv218-dist-control"><input type="hidden" name="${esc(name)}" data-rv-dist-select="${family}" value="${esc(q?.distinctionId||'')}"><div class="rv218-dist-line"><span class="rv218-dist-status small-text">${q?.distinctionId?'Distinción vinculada':'Nueva distinción'}</span><button class="btn small outline" type="button" data-rv218-catalog aria-expanded="false">${svg('layers',15)} Reutilizar distinción</button></div><button class="btn small ghost rv218-dist-clear" type="button" data-rv218-dist-clear ${q?.distinctionId?'':'hidden'}>Crear nueva</button></div>`;}
function rvDistApply(el,initial=false){const f=el.form;if(!f)return;const merit=el.dataset.rvDistSelect==='merit',i=merit?el.name.replace('customDist',''):null,d=rvDistCatalog(el.dataset.rvDistSelect).find(q=>q.id===el.value),name=f.elements[merit?'customName'+i:'name'],desc=f.elements[merit?'customDescription'+i:'description'];if(!name||!desc)return;name.readOnly=desc.readOnly=!!d;if(d){name.value=d.name;desc.value=d.description;}const box=el.closest('.rv218-dist-control');if(box){$('.rv218-dist-status',box).textContent=d?'Vinculada: '+d.name:'Nueva distinción';$('.rv218-dist-clear',box).hidden=!d;}if(merit)updateMeritOrderPreview();else rvQualityPreview();}
const rv25Modal=renderModal;renderModal=function(...args){rv218CloseCatalog();const ret=rv25Modal(...args);$$('[data-rv-dist-select]',$('#modal-layer')).forEach(el=>rvDistApply(el,true));return ret;};
function rvDistManage(){const counts=new Map();for(const {q} of rvDistAssignments(store))counts.set(q.distinctionId,(counts.get(q.distinctionId)||0)+1);renderModal('Distinciones personalizadas',`<div class="rv-dist-manager"><p class="small-text">Aquí se gestionan los originales reutilizables. Quitar un mérito desde una ficha no elimina su original.</p><label class="rv218-catalog-search">${svg('search',17)}<input type="search" id="rv227-dist-query" placeholder="Buscar por nombre…" aria-label="Buscar distinción por nombre"></label>${['merit','quality','actor-quality'].map(f=>`<section><h3>${rv219FamilyLabel(f)}</h3>${rvDistCatalog(f).map(d=>`<div class="rv227-dist-row" data-dist-name="${esc(rv217LibraryTerms(d.name))}">${rvQualityChip(d)}<small>${counts.get(d.id)||0} asignaciones</small><div class="actions"><button class="btn small outline" data-rv-dist-edit="${esc(d.id)}">Editar</button><button class="btn small danger" ${f==='merit'?'data-rv227-dist-remove':'data-rv-dist-delete'}="${esc(d.id)}" ${f!=='merit'&&counts.get(d.id)?'disabled title="Retira sus asignaciones primero"':''}>Eliminar</button></div></div>`).join('')||'<p class="small-text">Todavía no hay distinciones.</p>'}</section>`).join('')}</div>`,{size:'wide'});}
document.addEventListener('input',e=>{if(e.target.id!=='rv227-dist-query')return;const terms=rv217LibraryTerms(e.target.value).split(/\s+/).filter(Boolean);$$('.rv227-dist-row').forEach(row=>row.hidden=!terms.every(q=>row.dataset.distName.includes(q)));});
function rvDistEdit(id){const d=rvDistCatalog().find(q=>q.id===id);if(!d)return;const count=rvDistAssignments(store).filter(({q})=>q.distinctionId===id).length;renderModal('Editar distinción',`<form id="distinction-edit-form" data-id="${esc(id)}" class="field"><label>Nombre<input name="name" required maxlength="${d.family==='merit'?24:36}" value="${esc(d.name)}"></label><label>Descripción<textarea name="description" maxlength="${d.family==='merit'?200:250}">${esc(d.description)}</textarea></label><div class="actions"><button class="btn primary" type="submit">Guardar</button><button class="btn ghost" type="button" data-rv-dist-manage>Volver</button></div></form><form id="distinction-merge-form" data-id="${esc(id)}" class="field rv-dist-merge"><label>Vincular con otra distinción<select name="target" required><option value="">Seleccionar…</option>${rvDistOptions(d.family,'',id)}</select></label><p class="small-text">Conserva los colores e iconos individuales; adopta el nombre y descripción de la distinción elegida.</p><button class="btn outline" type="submit">Vincular</button></form><div class="rv-dist-merge"><p class="small-text">${count} asignaciones.</p>${d.family==='merit'?`<button type="button" class="btn danger" data-rv227-dist-remove="${esc(id)}">Eliminar Vis de Mérito…</button>`:count?'<p class="small-text">Retira las asignaciones o vincúlalas con otra distinción antes de eliminar.</p>':`<button type="button" class="btn danger" data-rv-dist-delete="${esc(id)}">Eliminar distinción</button>`}</div>`,{size:'narrow'});}
function rv227MeritDeleteDialog(id){
 const d=rvDistCatalog('merit').find(q=>q.id===id);if(!d)return;
 const entries=store.entries.filter(e=>(e.meritCustom||[]).some(q=>q.distinctionId===id));
 renderModal('Eliminar Vis de Mérito',`<div class="field rv227-delete-dist"><div>${rvQualityChip(d)}</div><p>${entries.length?`Está asignado a <strong>${entries.length} ${entries.length===1?'obra':'obras'}</strong>. Eliminar el original también lo quitará de estas fichas y del Salón de Honor.`:'No está asignado a ninguna obra. Se eliminará únicamente del catálogo reutilizable.'}</p>${entries.length?`<ul class="rv227-delete-works">${entries.map(e=>`<li>${esc(e.title)}${e.year?' · '+esc(e.year):''}</li>`).join('')}</ul>`:''}<p class="small-text">No se modificarán notas, Vis clásicos, imágenes, personajes ni otros méritos.</p><div class="actions"><button type="button" class="btn outline" data-rv-dist-manage>Cancelar</button><button type="button" class="btn danger" data-rv227-dist-confirm="${esc(id)}">${entries.length?'Eliminar de todas las obras y del catálogo':'Eliminar definitivamente'}</button></div></div>`,{size:'narrow'});
}
document.addEventListener('click',async ev=>{const b=ev.target.closest('[data-rv227-dist-remove],[data-rv227-dist-confirm]');if(!b||b.disabled)return;ev.preventDefault();const id=b.dataset.rv227DistRemove||b.dataset.rv227DistConfirm;if(b.hasAttribute('data-rv227-dist-remove')){rv227MeritDeleteDialog(id);return;}const d=rvDistCatalog('merit').find(q=>q.id===id);if(!d)return;b.disabled=true;const previous=structuredClone(store);try{for(const e of store.entries){const removed=new Set((e.meritCustom||[]).filter(q=>q.distinctionId===id).map(q=>'custom:'+q.id));if(!removed.size)continue;e.meritCustom=e.meritCustom.filter(q=>q.distinctionId!==id);e.meritOrder=(e.meritOrder||[]).filter(k=>!removed.has(k));e.updatedAt=ISO();}store.distinctions=store.distinctions.filter(q=>q.id!==id);await saveStore();render();rvDistManage();toast('Vis de Mérito eliminado.');}catch{store=previous;b.disabled=false;toast('No se pudo eliminar. Se conservaron los datos.');}});
document.addEventListener('change',e=>{if(e.target.matches('[data-rv-dist-select]'))rvDistApply(e.target);if(e.target.matches('#merits-form input[type="color"]'))updateMeritOrderPreview();});
document.addEventListener('click',e=>{const b=e.target.closest('[data-rv-dist-manage],[data-rv-dist-edit]');if(!b)return;e.preventDefault();if(b.hasAttribute('data-rv-dist-manage'))rvDistManage();else rvDistEdit(b.dataset.rvDistEdit);});
document.addEventListener('submit',async e=>{const f=e.target;if(!['distinction-edit-form','distinction-merge-form'].includes(f.id))return;e.preventDefault();e.stopImmediatePropagation();const d=rvDistCatalog().find(q=>q.id===f.dataset.id);if(!d)return;const old=structuredClone(store);try{if(f.id==='distinction-edit-form'){const name=f.elements.name.value.trim();if(!name)return;d.name=name;d.description=f.elements.description.value.trim();}else{const dest=rvDistCatalog(d.family).find(q=>q.id===f.elements.target.value&&q.id!==d.id);if(!dest||!confirm(`¿Vincular «${d.name}» con «${dest.name}»?`))return;for(const {q} of rvDistAssignments(store))if(q.distinctionId===d.id)q.distinctionId=dest.id;store.distinctions=store.distinctions.filter(q=>q.id!==d.id);}await saveStore();render();rvDistManage();toast('Distinciones actualizadas.');}catch(err){store=old;toast('No se pudo guardar la distinción.');}},true);

// 2.8: remove unused definitions only; verify at the moment of deletion.
document.addEventListener('click',async e=>{const b=e.target.closest('[data-rv-dist-delete]');if(!b||b.disabled)return;const id=b.dataset.rvDistDelete,d=rvDistCatalog().find(q=>q.id===id);if(!d)return;if(rvDistAssignments(store).some(({q})=>q.distinctionId===id)){toast('La distinción todavía tiene asignaciones.');return;}if(!confirm(`¿Eliminar «${d.name}»? No tiene asignaciones.`))return;const previous=store.distinctions;b.disabled=true;store.distinctions=previous.filter(q=>q.id!==id);try{await saveStore();render();rvDistManage();toast('Distinción eliminada.');}catch(err){store.distinctions=previous;b.disabled=false;toast('No se pudo eliminar la distinción.');}});

function rv29Contrast(hex){if(!/^#[0-9a-f]{6}$/i.test(hex||''))return '';const rgb=qualityColorHexToRgb(hex);const hi=Math.max(rgb.r,rgb.g,rgb.b),lo=Math.min(rgb.r,rgb.g,rgb.b);return hi<=24&&hi-lo<=3?'--rv29-dark:1;':'';}

// RViw 2.14 — character valuation and independent custom Top presentation.
function rv214LegacyOverride(c){return Object.prototype.hasOwnProperty.call(c,'generalOverride')?(c.generalOverride===null?null:rvLevel(c.generalOverride)):rvLevel(c.vis)>1?rvLevel(c.vis):null;}
function rv214Override(c){return rv214LegacyOverride(c);}
function rv214LegacyWork(c){const ids=[...new Set((c.appearances||[]).filter(id=>byId(id)))];return ids.length===1&&!rvCleanInterpretations(c.interpretations).some(x=>byId(x.entryId))&&rvLevel(c.vis)>1?ids[0]:null;}
function rv214Best(c){const all=rvCleanInterpretations(c.interpretations).filter(x=>byId(x.entryId));return all.length?Math.max(0,...rv214WorkRows(c,true).map(x=>x.n)):rvLevel(c.vis);}
function rv214CharacterVis(c){return rv214Override(c)??rv214Best(c);}
function rv214WorkRows(c,includeEmpty=false){const ids=[...new Set([...(c.appearances||[]),...rvCleanInterpretations(c.interpretations).map(x=>x.entryId)])];return ids.map(byId).filter(Boolean).map(e=>({e,n:rvWorkVis(c,e.id)})).filter(x=>includeEmpty||x.n>0);}
function rv214ReservedColor(hex){if(!/^#[0-9a-f]{6}$/i.test(hex||''))return false;const {h,s,v}=qualityColorRgbToHsv(qualityColorHexToRgb(hex));return h>=32&&h<=61&&s>=.16&&v>=.35;}
function rv214Color(hex){return /^#[0-9a-f]{6}$/i.test(hex||'')&&!rv214ReservedColor(hex)?hex:'#B6A5F5';}
function rv214VisIcon(kind){return kind==='custom'?'<svg class="vis-icon rv214-custom-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.4 22.6 12 12 22.6 1.4 12Z" fill="currentColor" fill-opacity=".10" stroke="currentColor" stroke-width="1.35"/><path d="M12 5 14 10 19 12 14 14 12 19 10 14 5 12 10 10Z" fill="currentColor"/></svg>':'<svg class="vis-icon rv214-interpret-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1 15.5 8.5 22 12 15.5 15.5 12 23 8.5 15.5 2 12 8.5 8.5Z" fill="currentColor"/><path d="M12 1 12 12 2 12 8.5 8.5Z M12 12 22 12 15.5 15.5 12 23Z" fill="#fff" opacity=".4"/></svg>';}
function rv214RankQualities(c){
 const custom=cleanCharacterCustom(c.qualityCustom),ids=(c.qualities||[]).filter(id=>QUALITIES.some(q=>q.id===id)||custom.some(q=>'custom:'+q.id===id));
 const max=globalThis.rvIdentity?.qualityLimit()||4,limit=ids.length>max?max-1:max,first=ids.slice(0,limit),rest=ids.length-first.length;
 return `${qualityList({...c,qualities:first},false)}${rest?`<button type="button" class="rv215-quality-count" data-action="rv215-open-rank" aria-label="Ver ${rest} cualidades más en la ficha" title="Ver todas las cualidades">+${rest}</button>`:''}`;
}
// Explicit season ratings are separate display pieces; the underlying general/actor rules stay intact.
function rv215Appearances(c){
 return rvCleanInterpretations(c.interpretations).filter(x=>x.vis>0&&byId(x.entryId)).map(x=>{const e=byId(x.entryId);return {e,n:x.vis,season:x.season,title:e.title+(x.season===null?'':' · Temporada '+x.season)};}).sort((a,b)=>b.n-a.n);
}
function rv215Score(n){
 const {classic,sublime}=rvCounts(n);
 return `<span class="rv215-score" aria-label="${classic} clásicos, ${sublime} sublimes">${classic&&sublime<10?`<span class="rv215-classic">${rv214VisIcon('interpretation')}<b>${classic}</b></span>`:''}${sublime?`<span class="rv215-sublime">${rvEvolvingIcon}<b>${sublime}</b></span>`:''}${!n?'<small>Sin Vis</small>':''}</span>`;
}
function rv214WorkVariants(c){
 const rows=rv215Appearances(c),visible=rows.slice(0,globalThis.rvIdentity?.cardLimit()||5),more=rows.length-visible.length;
 if(!rows.length)return '';
 return `<div class="rv215-appearance-lane" style="--faces:${visible.length};--tail:${more?36:0}px" role="group" aria-label="Apariciones destacadas">${visible.map(({e,n,season,title})=>`<button type="button" class="rv215-appearance-card ${n>10?'rv215-has-sublime':''}" data-action="rv214-open-appearance" data-id="${esc(c.id)}" data-work="${esc(e.id)}" ${season!==null?`data-season="${season}"`:''} aria-label="${esc(title)} · ${rvCounts(n).classic} clásicos, ${rvCounts(n).sublime} sublimes" title="${esc(title)}"><span class="rv215-lift"><span class="rv215-flip"><span class="rv215-face rv215-front">${poster(e)}${season!==null?`<small class="rv215-season">T${season}</small>`:''}</span><span class="rv215-face rv215-back">${rv215Score(n)}</span></span></span></button>`).join('')}${more?`<button type="button" class="rv215-more-appearances" data-action="open-character" data-id="${esc(c.id)}" title="${more} apariciones más · Abrir personaje" aria-label="Ver ${more} apariciones más">+${more}</button>`:''}</div>`;
}
function rv214CustomVariants(t,m,info){
 return info.variants.length>1?`<div class="rv-carousel rv-variants" data-rv-carousel><button class="rv-scroll" data-action="rv-scroll" data-step="-1" aria-label="Variantes anteriores">‹</button><div class="rv-track">${info.variants.map(c=>`<button class="rv-variant ${c.id===info.photo?.id?'selected':''}" data-action="rv-variant" data-id="${esc(m.id)}" data-variant="${esc(c.id)}" title="${esc(c.name)}">${poster({...c,title:c.name})}</button>`).join('')}</div><button class="rv-scroll" data-action="rv-scroll" data-step="1" aria-label="Variantes siguientes">›</button></div>`:'';
}


// 2.18 — Shared visual catalogue; only opened on demand. No change to existing assignment IDs.
let rv218CatalogField=null;
function rv218CloseCatalog(){const p=$('.rv218-catalog-panel');if(p)p.remove();const modal=$('#modal-layer .modal');modal?.classList.remove('rv218-catalog-open');if(rv218CatalogField?.isConnected)rv218CatalogField.closest('.rv218-dist-control')?.querySelector('[data-rv218-catalog]')?.setAttribute('aria-expanded','false');rv218CatalogField=null;}
function rv218StylesFor(d){return [d];}
function rv218CatalogChip(d,q){return `<span class="character-quality-badge" style="--quality-color:${rvDistColor(q.color,'#c8a7f6')};${rv29Contrast(q.color)}">${q.iconType==='emoji'?`<span class="quality-custom-emoji">${esc(q.iconValue)}</span>`:svg(q.iconValue||'award',17)}<span>${esc(d.name)}</span></span>`;}
function rv218OpenCatalog(el){rv218CloseCatalog();rv218CatalogField=el;const family=el.dataset.rvDistSelect,modal=el.closest('.modal'),body=$('.modal-body',modal),panel=document.createElement('aside');panel.className='rv218-catalog-panel';panel.setAttribute('aria-label','Distinciones existentes');const defs=rvDistCatalog(family);panel.innerHTML=`<div class="rv218-catalog-head"><h3>${rv219FamilyLabel(family)}</h3><button class="btn small ghost" type="button" data-rv218-catalog-close aria-label="Cerrar catálogo">×</button></div><label class="rv218-catalog-search">${svg('search',16)}<input type="search" placeholder="Buscar distinción…" aria-label="Buscar distinción"></label><div class="rv218-catalog-list">${defs.map(d=>{const styles=rv218StylesFor(d);return `<div class="rv218-catalog-entry" data-rv218-name="${esc(rv217LibraryTerms(d.name))}"><button type="button" class="rv218-catalog-choice" data-rv218-pick="${esc(d.id)}" data-rv218-style="0" title="${esc(d.description||d.name)}">${rv218CatalogChip(d,styles[0])}${d.id===el.value?'<span aria-label="Distinción actual">✓</span>':''}</button>${styles.length>1?`<div class="rv218-catalog-variants">${styles.slice(1).map((q,i)=>`<button type="button" data-rv218-pick="${esc(d.id)}" data-rv218-style="${i+1}" title="${esc(d.name)} · ${esc(q.color)}" aria-label="${esc(d.name)} · ${esc(q.color)}" style="--quality-color:${rvDistColor(q.color,'#c8a7f6')};${rv29Contrast(q.color)}">${q.iconType==='emoji'?esc(q.iconValue):svg(q.iconValue||'award',15)}</button>`).join('')}</div>`:''}</div>`}).join('')||'<p class="small-text">Todavía no hay distinciones guardadas.</p>'}</div>`;body.append(panel);modal.classList.add('rv218-catalog-open');el.closest('.rv218-dist-control').querySelector('[data-rv218-catalog]').setAttribute('aria-expanded','true');panel.querySelector('input').focus();}
function rv218SetColor(f,name,color){const input=f.elements[name];if(!input)return;const shell=input.closest('[data-quality-color]'),hex=rvDistColor(color,'#c8a7f6').toUpperCase();if(!shell)return;const picker=$('.quality-color-picker',shell);picker.hidden=true;input.value=hex;$('.quality-color-trigger-swatch',shell).style.background=hex;$('.quality-color-trigger-hex',shell).textContent=hex;$('.quality-color-trigger',shell).setAttribute('aria-label','Editar color '+hex);$('.quality-color-trigger',shell).setAttribute('aria-expanded','false');}
function rv218UseDistinction(el,d,q){const f=el.form;if(!f||!d||!q)return;const merit=el.dataset.rvDistSelect==='merit',i=merit?el.name.replace('customDist',''):null;el.value=d.id;rvDistApply(el);rv218SetColor(f,merit?'customColor'+i:'color',q.color);
 if(merit){const type=q.iconType||'default',value=q.iconValue||'',row=el.closest('[data-custom-row]');f.elements['customIconType'+i].value=type;f.elements['customIconValue'+i].value=value;$('.merit-icon-current',row).innerHTML=meritIconMarkup({icon:'award',iconType:type,iconValue:value},21);$$('.merit-icon-option',row).forEach(b=>b.classList.toggle('selected',b.dataset.iconType===type&&b.dataset.iconValue===value));if(type==='emoji')$('[data-custom-emoji]',row).value=value;updateMeritOrderPreview();}
 else if(f.id==='rv-quality-form'){f.elements.iconType.value=q.iconType==='emoji'?'emoji':'svg';f.elements.icon.value=q.iconType==='emoji'?'award':q.iconValue||'award';f.elements.emoji.value=q.iconType==='emoji'?q.iconValue:'';$$('.rv-quality-icon',f).forEach(b=>{const selected=q.iconType!=='emoji'&&b.dataset.icon===f.elements.icon.value;b.classList.toggle('selected',selected);b.setAttribute('aria-pressed',String(selected));});rvQualityPreview();}
 else {f.elements.icon.value=q.iconType==='emoji'?'emoji':q.iconValue||'award';f.elements.emoji.value=q.iconType==='emoji'?q.iconValue:'';}
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-rv218-catalog],[data-rv218-catalog-close],[data-rv218-dist-clear],[data-rv218-pick],[data-rv218-reveal]');if(!b)return;e.preventDefault();if(b.hasAttribute('data-rv218-reveal')){const role=b.closest('.rv218-role'),open=role.classList.toggle('rv218-role-open');b.setAttribute('aria-expanded',String(open));return;}if(b.hasAttribute('data-rv218-catalog-close')){rv218CloseCatalog();return;}if(b.hasAttribute('data-rv218-dist-clear')){const el=b.closest('.rv218-dist-control').querySelector('[data-rv-dist-select]');el.value='';rvDistApply(el);rv218CloseCatalog();return;}if(b.hasAttribute('data-rv218-pick')){const el=rv218CatalogField,d=rvDistCatalog(el?.dataset.rvDistSelect).find(d=>d.id===b.dataset.rv218Pick);if(el&&d){rv218UseDistinction(el,d,rv218StylesFor(d)[Number(b.dataset.rv218Style)]||d);rv218CloseCatalog();el.closest('.rv218-dist-control').querySelector('[data-rv218-catalog]').focus();}return;}const el=b.closest('.rv218-dist-control').querySelector('[data-rv-dist-select]');if(rv218CatalogField===el&&$('.rv218-catalog-panel'))rv218CloseCatalog();else rv218OpenCatalog(el);});
document.addEventListener('input',e=>{if(!e.target.matches('.rv218-catalog-search input'))return;const terms=rv217LibraryTerms(e.target.value).split(/\s+/).filter(Boolean);$$('.rv218-catalog-entry',e.target.closest('.rv218-catalog-panel')).forEach(row=>row.hidden=!terms.every(t=>row.dataset.rv218Name.includes(t)));});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('.rv218-catalog-panel')){e.preventDefault();e.stopImmediatePropagation();rv218CloseCatalog();}},true);

// 2.21 — Personal visual variants. The legacy portrait stays the primary image;
// stable identifiers preserve explicit appearance links when the primary changes.
function rv221NormalizeVisuals(c,entryIds){
 const primary=rvDistId(c.visualPrimaryId)||'primary',seen=new Set([primary]),variants=[];
 for(const v of Array.isArray(c.visualVariants)?c.visualVariants:[]){if(!v||!rvDistId(v.id)||seen.has(v.id)||!validImg(v.poster))continue;seen.add(v.id);variants.push({id:v.id,name:String(v.name||'').slice(0,100),poster:v.poster,posterView:posterView(v),...(v.bubbleView?{bubbleView:posterView({posterView:v.bubbleView})}:{})});}
 const links=[],keys=new Set();for(const v of Array.isArray(c.visualLinks)?c.visualLinks:[]){if(!v||!entryIds.has(v.entryId)||!seen.has(v.visualId))continue;const season=Number.isInteger(v.season)&&v.season>=0?v.season:null,k=JSON.stringify([v.entryId,season]);if(keys.has(k))continue;keys.add(k);links.push({entryId:v.entryId,season,visualId:v.visualId});}
 return {visualPrimaryId:primary,visualPrimaryName:String(c.visualPrimaryName||'Principal').slice(0,100),visualVariants:variants,visualLinks:links};
}
function rv221Primary(c){return {id:c.visualPrimaryId||'primary',name:c.visualPrimaryName||'Principal',poster:c.poster,posterView:posterView(c),...(c.bubbleView?{bubbleView:c.bubbleView}:{})};}
function rv221Photos(c){return [rv221Primary(c),...(c.visualVariants||[])];}
function rv221Find(c,id){return rv221Photos(c).find(v=>v.id===id);}
function rv221Link(c,entryId,season=null){return (c.visualLinks||[]).find(v=>v.entryId===entryId&&v.season===season)?.visualId||'';}
function rv221AppearancePhoto(c,entryId,season=null){const id=entryId&&(rv221Link(c,entryId,season)||(season!==null?rv221Link(c,entryId):''));return rv221Find(c,id)||rv221Primary(c);}
function rv221SetLink(c,entryId,season,id){c.visualLinks=(c.visualLinks||[]).filter(x=>x.entryId!==entryId||x.season!==season);if(id&&rv221Find(c,id))c.visualLinks.push({entryId,season,visualId:id});}
function rv221Options(c,id){return `<option value="" ${!id?'selected':''}>Usar imagen principal</option>${rv221Photos(c).filter(v=>validImg(v.poster)).map((v,i)=>`<option value="${esc(v.id)}" ${id===v.id?'selected':''}>${esc(v.id===rv221Primary(c).id?'Principal (fija)':v.name||'Variante '+(i+1))}</option>`).join('')}`;}
function rv221SeasonChoice(c,e,season){return season===null?'':`<label class="rv221-season-choice">Imagen de la temporada<select name="visual-${season}">${rv221Options(c,rv221Link(c,e.id,season)).replace('Usar imagen principal','Usar imagen de la serie')}</select></label>`;}
function rv221PortraitColumn(c,work){const photos=rv221Photos(c),selected=rv221Find(c,UI.rv221Preview?.char===c.id?UI.rv221Preview.id:'')||(work?rv221AppearancePhoto(c,work.id,UI.rv34Season||null):photos[0]),others=photos.filter(v=>v.id!==selected.id&&validImg(v.poster));
 return `<div class="rv221-portrait-column"><div class="rv224-photo-scene" style="--top-accent:#c09bff">${others.length?`<span class="rv224-peeks" aria-hidden="true">${others.slice(0,2).map((v,i)=>`<span class="rv222-peek-card ${i?'right':'left'}">${rv223PeekArt({...v,name:c.name})}</span>`).join('')}</span>`:''}<button class="character-profile-image rv221-portrait rv224-portrait" type="button" data-rv224="view" data-visual="${esc(selected.id)}" aria-label="Ver imágenes de ${esc(c.name)}">${validImg(selected.poster)?poster({...selected,title:c.name}):svg('drama',54)}</button></div>${work?`<label class="rv221-work-choice">${UI.rv34Season?'Imagen de la temporada '+UI.rv34Season:'Imagen de esta aparición'}<select data-rv221-link data-entry="${esc(work.id)}" data-season="${UI.rv34Season||''}">${rv221Options(c,rv221Link(c,work.id,UI.rv34Season||null)).replace('Usar imagen principal',UI.rv34Season?'Usar imagen de la serie':'Usar imagen principal')}</select></label>`:''}<button class="btn small outline rv224-manage-btn" data-rv224="manage" type="button">${svg('image',15)} Gestionar imágenes</button></div>`;
}
async function rv221Commit(c,mutate,success){const previous={poster:c.poster,posterView:c.posterView,bubbleView:c.bubbleView,visualPrimaryId:c.visualPrimaryId,visualPrimaryName:c.visualPrimaryName,visualVariants:c.visualVariants,visualLinks:c.visualLinks};try{mutate();await saveStore();}catch(e){Object.assign(c,previous);toast('No se guardó el cambio; se conservan tus imágenes.');return false;}render();if(UI.characterId===c.id)renderCharacterProfile(c.id);if(success)toast(success);return true;}
function rv221OpenCrop(c,id,bubble=false){const v=rv221Find(c,id);if(!v||!validImg(v.poster))return;rvRememberCharacterScroll();UI.rvCrop={id:c.id,visualId:id,bubble};UI.posterEditor=true;UI.posterDraft=bubble?rvBubbleView(v):posterView(v);renderModal((bubble?'Ajustar burbuja · ':'Ajustar encuadre · ')+c.name,posterEditorMarkup({...v,title:c.name},false),{size:'wide'});}
async function rv221SaveCrop(button){const d=UI.rvCrop,c=characterById(d.id),v=c&&rv221Find(c,d.visualId);if(!v||!UI.posterDraft)return;const key=d.bubble?'bubbleView':'posterView',view=posterView({posterView:UI.posterDraft});button.disabled=true;const ok=await rv221Commit(c,()=>{if(v.id===rv221Primary(c).id)c[key]=view;else c.visualVariants=c.visualVariants.map(x=>x.id===v.id?{...x,[key]:view}:x);},'Encuadre guardado.');if(ok){UI.rvCrop=null;UI.posterEditor=false;UI.posterDraft=null;if(UI.rv224Manage===c.id)rv224Manager(c);}else button.disabled=false;}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-rv221]');if(!b)return;const action=b.dataset.rv221;if(action==='storage-refresh'){rv221RefreshStorage();return;}if(action==='storage-persist'){try{if(!navigator.storage?.persist){toast('Este navegador no permite solicitar almacenamiento persistente.');return;}const result=await navigator.storage.persist();toast(result?'Almacenamiento persistente activado.':'El navegador no concedió almacenamiento persistente.');}catch{toast('No se pudo solicitar el permiso.');}rv221RefreshStorage();return;}const c=characterById(UI.characterId);if(!c||UI.modalId!=='Personaje')return;const v=rv221Find(c,b.dataset.visual),work=byId(UI.rvCharacterWork);if(action==='preview'&&v){UI.rv221Preview={char:c.id,id:v.id};renderCharacterProfile(c.id);return;}if(action==='crop'||action==='bubble'){if(v)rv221OpenCrop(c,v.id,action==='bubble');return;}if(action==='add'){const id=c.id,workId=work?.id;rvImagePick(async image=>{if(UI.characterId!==id||UI.modalId!=='Personaje'||characterById(id)!==c)return;const existing=rv221Photos(c).find(x=>x.poster===image),newId=existing?.id||uuid();const name=work?.title||'Variante '+((c.visualVariants||[]).length+1);const ok=await rv221Commit(c,()=>{if(!existing){if(!validImg(c.poster)){c.visualPrimaryId=newId;c.poster=image;c.posterView={mode:'cover',x:50,y:50,zoom:100};}else c.visualVariants=[...(c.visualVariants||[]),{id:newId,name,poster:image,posterView:{mode:'cover',x:50,y:50,zoom:100}}];}if(workId)rv221SetLink(c,workId,null,newId);},existing?'Imagen reutilizada.':'Variante añadida.');if(ok){UI.rv221Preview={char:id,id:newId};renderCharacterProfile(id);}});return;}if(!v||v.id===rv221Primary(c).id)return;
 if(action==='promote'){const prev=rv221Primary(c);await rv221Commit(c,()=>{c.visualVariants=(c.visualVariants||[]).filter(x=>x.id!==v.id);if(validImg(prev.poster))c.visualVariants=[prev,...c.visualVariants];c.visualPrimaryId=v.id;c.visualPrimaryName=v.name;c.poster=v.poster;c.posterView=v.posterView;c.bubbleView=v.bubbleView;},'Imagen principal actualizada.');}
 if(action==='rename'){const name=prompt('Nombre de la variante',v.name||'');if(name?.trim())await rv221Commit(c,()=>{c.visualVariants=c.visualVariants.map(x=>x.id===v.id?{...x,name:name.trim().slice(0,100)}:x);},'Nombre actualizado.');}
 if(action==='remove'){if(!confirm('¿Quitar esta imagen? Las apariciones que la utilizan volverán a usar la imagen principal. Sus Vis no cambiarán.'))return;await rv221Commit(c,()=>{c.visualVariants=c.visualVariants.filter(x=>x.id!==v.id);c.visualLinks=(c.visualLinks||[]).filter(x=>x.visualId!==v.id);},'Variante eliminada.');}
});
document.addEventListener('change',async e=>{const el=e.target.closest('[data-rv221-link]');if(!el)return;const c=characterById(UI.characterId);if(c&&byId(el.dataset.entry))await rv221Commit(c,()=>{UI.rv221Preview=null;rv221SetLink(c,el.dataset.entry,Number(el.dataset.season)||null,el.value)},'Imagen de aparición actualizada.');});

// Storage monitor: serialized library estimate + browser's origin-wide usage/quota.
// No deletion, cache reconstruction or guessed disk totals.
function rv221Bytes(n){if(!Number.isFinite(n))return 'No disponible';if(n<1024)return n+' B';if(n<1048576)return (n/1024).toLocaleString('es',{maximumFractionDigits:1})+' KB';if(n<1073741824)return (n/1048576).toLocaleString('es',{maximumFractionDigits:2})+' MB';return (n/1073741824).toLocaleString('es',{maximumFractionDigits:2})+' GB';}
function rv221StorageSummary(s){const buckets={works:{name:'Obras',bytes:0,count:0},characters:{name:'Retratos de personajes',bytes:0,count:0},variants:{name:'Variantes visuales',bytes:0,count:0},actors:{name:'Intérpretes',bytes:0,count:0},collections:{name:'Portadas de colecciones',bytes:0,count:0},tops:{name:'Tops personalizados',bytes:0,count:0},...(s.archive?.prefs?.cine?{media:{name:'Fondos, logotipos y originales',bytes:0,count:0}}:{}),...(s.archive?{legacy:{name:'Imágenes de Legado',bytes:0,count:0}}:{})};const heavy=[];let external=0;function add(bucket,src,name){if(typeof src!=='string'||!validImg(src))return;if(!src.startsWith('data:')){external++;return;}const size=src.length;const b=buckets[bucket];b.bytes+=size;b.count++;heavy.push({name,bytes:size});}for(const [key,obj] of Object.entries(s.archive?.prefs?.cine?.items||{})){const label=(key.startsWith('c:')?s.collections:key.startsWith('a:')?s.actorMeta||[]:key.startsWith('p:')?s.characters:s.entries).find(x=>x.id===key.slice(2));for(const field of ['back','logo','original'])add('media',obj[field]?.url,(label?.name||label?.title||'Imagen')+(field==='back'?' · fondo':field==='logo'?' · logotipo':' · original'));}for(const img of s.archive?.legacy.images||[])add('legacy',img,'Legado');for(const e of s.entries||[]){add('works',e.poster,e.title);add('works',e.backdrop,e.title+' · fondo');}for(const c of s.characters||[]){add('characters',c.poster,c.name);add('characters',c.tmdbProfile,c.name+' · original');for(const v of c.visualVariants||[])add('variants',v.poster,c.name+' · '+(v.name||'Variante'));}for(const a of s.actorMeta||[])add('actors',a.poster,a.name||'Intérprete');for(const c of s.collections||[])add('collections',c.cover,c.name);for(const t of s.customTops||[])add('tops',t.cover,t.name);const mostVariants=[...(s.characters||[])].filter(c=>c.visualVariants?.length).sort((a,b)=>b.visualVariants.length-a.visualVariants.length)[0],workImages=e=>[e.poster,e.backdrop].filter(x=>typeof x==='string'&&x.startsWith('data:')).length,mostWork=[...(s.entries||[])].filter(e=>workImages(e)>0).sort((a,b)=>workImages(b)-workImages(a))[0];const imageBytes=Object.values(buckets).reduce((sum,b)=>sum+b.bytes,0),count=Object.values(buckets).reduce((sum,b)=>sum+b.count,0),total=new Blob([JSON.stringify(s)]).size;return {buckets,heavy:heavy.sort((a,b)=>b.bytes-a.bytes),total,count,external,imageBytes,mostVariants:mostVariants?{name:mostVariants.name,count:mostVariants.visualVariants.length}:null,mostWork:mostWork?{name:mostWork.title,count:workImages(mostWork)}:null};}
function rv221StoragePanel(){const v=rv221StorageSummary(store),max=v.heavy.slice(0,8);return `<section class="panel rv221-storage"><div class="spotlight-header"><h3>Almacenamiento de RViw</h3><button class="btn small outline" data-rv221="storage-refresh">Actualizar</button></div><div class="rv221-storage-total"><strong>${rv221Bytes(v.total)}</strong><span>Biblioteca · tamaño estimado de los datos</span></div><p class="small-text">${v.count} imágenes locales · ${v.external} referencias a imágenes externas</p><div class="rv221-storage-meter" role="meter" aria-label="Cuota de almacenamiento del sitio" aria-valuemin="0" aria-valuemax="100"><i></i></div><p class="small-text" data-rv221-quota>Consultando cuota del navegador…</p><div class="rv221-storage-breakdown">${Object.values(v.buckets).map(b=>`<div><span>${b.name} <small>(${b.count})</small></span><b>${rv221Bytes(b.bytes)}</b></div>`).join('')}<div><span>Otros datos</span><b>${rv221Bytes(Math.max(0,v.total-v.imageBytes))}</b></div></div>${v.mostVariants?`<div class="rv221-heavy"><span>Personaje con más variantes · ${esc(v.mostVariants.name)}</span><b>${v.mostVariants.count}</b></div>`:''}${v.mostWork?`<div class="rv221-heavy"><span>Obra con más imágenes locales · ${esc(v.mostWork.name)}</span><b>${v.mostWork.count}</b></div>`:''}${max.length?`<details><summary>Imágenes que más espacio ocupan</summary>${max.map(x=>`<div class="rv221-heavy"><span>${esc(x.name)}</span><b>${rv221Bytes(x.bytes)}</b></div>`).join('')}</details>`:''}<p class="small-text" data-rv221-backups>Consultando copias internas…</p><p class="small-text" data-rv221-persist>Consultando persistencia…</p><button class="btn small outline" data-rv221="storage-persist">Solicitar almacenamiento persistente</button><p class="small-text">La cuota y el uso real son estimaciones del navegador para este sitio, no memoria RAM. Los archivos JSON descargados fuera del navegador no se pueden medir aquí. Exporta tu biblioteca regularmente.</p></section>`;}
async function rv221RefreshStorage(){const panel=$('.rv221-storage');if(!panel)return;const quota=panel.querySelector('[data-rv221-quota]'),meter=panel.querySelector('.rv221-storage-meter'),status=panel.querySelector('[data-rv221-persist]'),backup=panel.querySelector('[data-rv221-backups]');try{const e=await navigator.storage?.estimate?.();if(!panel.isConnected)return;if(Number.isFinite(e?.usage)&&Number.isFinite(e?.quota)&&e.quota>0){const pct=Math.min(100,e.usage/e.quota*100);meter.querySelector('i').style.width=pct+'%';meter.setAttribute('aria-valuenow',String(pct));quota.textContent=`Sitio: ${rv221Bytes(e.usage)} de ${rv221Bytes(e.quota)} · ${pct.toLocaleString('es',{maximumFractionDigits:2})}% · ${pct>=80?'Alto':pct>=50?'Normal':'Bajo'}`;}else quota.textContent='Cuota del navegador no disponible.';}catch{quota.textContent='Cuota del navegador no disponible.';}try{const result=await navigator.storage?.persisted?.();status.textContent=result===undefined?'Persistencia no disponible.':result?'Almacenamiento persistente concedido.':'Almacenamiento persistente no concedido.';}catch{status.textContent='No se pudo comprobar la persistencia.';}try{let bytes=0,count=0;for(const key of ['rview-before-tops-v2','rview-before-import','rview-before-qualities-2.28','rview-before-3','rview-before-cards-232','rview-before-fix-3','rview-before-clear-3','rview-before-metadata-31']){let data;if(rvStorageMode==='fallback')data=localStorage.getItem(key);else{const db=await getDb();data=await new Promise((resolve,reject)=>{const r=db.transaction('settings').objectStore('settings').get(key);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}if(data){count++;bytes+=new Blob([typeof data==='string'?data:JSON.stringify(data)]).size;}}backup.textContent=`Copias internas: ${count} · ${rv221Bytes(bytes)} estimados.`;}catch{backup.textContent='No se pudo medir las copias internas.';}}

function rv221AppearanceBadge(c,entryId,season){const link=rv221Link(c,entryId,season)||(season!==null?rv221Link(c,entryId):''),v=link&&rv221Find(c,link);return v&&validImg(v.poster)?`<span class="rv221-card-portrait">${poster({...v,title:c.name})}</span>`:'';}

// 2.24 — First impression is metadata, not a new score or playback.
function rv224Impression(e){return e?.firstImpression===true&&rv231ImpressionScore(e)!==null?'<span class="rv224-first" role="img" aria-label="Primera impresión" title="Primera impresión"><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M5 2.5h8v13l-4-3-4 3z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M9 5v4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg></span>':'';}
function rv224IsProvisional(c,v=rv221Primary(c)){return !validImg(v.poster)||v.poster===c.tmdbProfile;}
function rv224Promote(c,v,keep=true){const prev=rv221Primary(c);if(v.id===prev.id)return;c.visualVariants=(c.visualVariants||[]).filter(x=>x.id!==v.id);if(keep&&validImg(prev.poster))c.visualVariants=[{...prev,name:prev.name==='Principal'?(rv224IsProvisional(c,prev)?'Imagen TMDB':'Imagen anterior'):prev.name},...c.visualVariants];c.visualPrimaryId=v.id;c.visualPrimaryName=v.name||'Principal';c.poster=v.poster;c.posterView=posterView(v);c.bubbleView=v.bubbleView;}
function rv224PreferPersonal(c){if(!rv224IsProvisional(c))return;const v=(c.visualVariants||[]).find(x=>validImg(x.poster)&&!rv224IsProvisional(c,x));if(v)rv224Promote(c,v);}
function rv224Remove(c,v){const primary=rv221Primary(c);if(v.id===primary.id){const others=(c.visualVariants||[]).filter(x=>validImg(x.poster));const next=others.find(x=>!rv224IsProvisional(c,x))||others[0];if(next)rv224Promote(c,next,false);else{c.visualPrimaryId=uuid();c.visualPrimaryName='Principal';c.poster=c.tmdbProfile&&c.tmdbProfile!==v.poster?c.tmdbProfile:'';c.posterView={mode:'cover',x:50,y:50,zoom:100};c.bubbleView=undefined;}}else c.visualVariants=(c.visualVariants||[]).filter(x=>x.id!==v.id);c.visualLinks=(c.visualLinks||[]).filter(x=>x.visualId!==v.id);if(UI.rv221Preview?.char===c.id&&UI.rv221Preview.id===v.id)UI.rv221Preview=null;}
function rv224Add(c,image){const existing=rv221Photos(c).find(x=>x.poster===image);const v=existing||{id:uuid(),name:byId(UI.rvCharacterWork)?.title||'Imagen '+(rv221Photos(c).length+1),poster:image,posterView:{mode:'cover',x:50,y:50,zoom:100}};if(!existing){c.visualVariants=[...(c.visualVariants||[]),v];}if(rv224IsProvisional(c)&&!rv224IsProvisional(c,v)){const prev=rv221Primary(c);rv224Promote(c,v,(c.visualLinks||[]).some(x=>x.visualId===prev.id));}return v.id;}
function rv224Manager(c){if(!c)return;UI.rv224Manage=c.id;const main=rv221Primary(c),photos=rv221Photos(c).filter(v=>validImg(v.poster));renderModal('Gestionar imágenes',`<div class="rv224-manager"><div class="spotlight-header"><h3>${esc(c.name)}</h3><button class="btn primary small" data-rv224="add">${svg('plus',15)} Añadir imagen</button></div><div class="rv224-image-grid">${photos.map(v=>`<article class="rv224-image-item ${v.id===main.id?'primary':''}"><div class="rv224-image-art">${poster({...v,title:c.name})}${v.id===main.id?'<span class="rv224-primary-label">Principal</span>':''}</div><div class="rv224-image-controls"><strong class="rv224-image-name">${esc(v.name||'Imagen')}</strong>${v.id!==main.id&&!rv224IsProvisional(c,v)?`<button class="btn small outline" data-rv224="promote" data-visual="${esc(v.id)}">Usar como principal</button>`:''}<button class="btn small ghost" data-rv224="crop" data-visual="${esc(v.id)}">Ajustar encuadre</button><button class="btn small ghost" data-rv224="bubble" data-visual="${esc(v.id)}">Ajustar burbuja</button><button class="btn small ghost" data-rv224="rename" data-visual="${esc(v.id)}">Cambiar nombre</button><button class="btn small ghost rv224-delete" data-rv224="remove" data-visual="${esc(v.id)}">Eliminar imagen</button></div></article>`).join('')||'<p class="small-text">Sin imágenes.</p>'}</div><button class="btn outline" data-rv224="back">← Volver al personaje</button></div>`,{size:'rv1-full'});}
async function rv224ManagerCommit(c,mutate,msg){const ok=await rv221Commit(c,mutate,msg);if(ok)rv224Manager(c);return ok;}
let rv224Picker=null;
function rv224OpenPicker(c,source){if(rv224Picker)return;const photos=rv221Photos(c).filter(v=>validImg(v.poster));if(!photos.length){rv224Manager(c);return;}if(photos.length===1){rv224Manager(c);return;}const selected=photos.find(v=>v.id===source.dataset.visual)||photos[0],overlay=document.createElement('div');overlay.className='rv223-overlay rv224-picker';overlay.style.setProperty('--top-accent','#c09bff');overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','Imágenes de '+c.name);overlay.innerHTML='<div class="rv223-backdrop"></div><div class="rv223-scroll"><div class="rv223-composition"><div class="rv223-variant-row"></div><div class="rv223-extra"></div></div></div>';const layer=$('#modal-layer');const p={c,source,overlay,row:$('.rv223-variant-row',overlay),extra:$('.rv223-extra',overlay),active:selected.id,order:photos.map(v=>v.id),buttons:new Map(),busy:false,origin:rv223Rect(source),layer,oldInert:layer.inert};rv224Picker=p;
 for(const v of photos){const b=document.createElement('button');b.type='button';b.dataset.variant=v.id;b.dataset.name=v.name||c.name;b.innerHTML=`<span class="rv223-variant-art">${poster({...v,title:c.name})}</span>`;b.querySelector('img')?.setAttribute('loading','eager');b.addEventListener('click',()=>rv224Move(p,v.id));p.buttons.set(v.id,b);}
 document.body.append(overlay);layer.inert=true;rv223Layout(p);source.classList.add('rv223-source-hidden');p.buttons.get(p.active).focus({preventScroll:true});rv223Animate($('.rv223-backdrop',overlay),[{opacity:0},{opacity:1}],280);for(const [id,b] of p.buttons){const a=rv223Animate(b,[{transform:rv223Transform(p.origin,rv223Rect(b)),opacity:id===p.active?1:0},{transform:'translate3d(0,0,0) scale(1)',opacity:1}],420);a?.finished.then(()=>a.cancel(),()=>{});}overlay.addEventListener('click',e=>{if(!e.target.closest('.rv223-variant'))rv224ClosePicker(false);});overlay.addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();const list=[...overlay.querySelectorAll('.rv223-variant')];const i=list.indexOf(document.activeElement);list[(i+(e.shiftKey?-1:1)+list.length)%list.length]?.focus({preventScroll:true});}});}
function rv224Move(p,id){if(p.busy)return;if(id===p.active){rv224ClosePicker(true);return;}const rects=new Map([...p.buttons].map(([id,b])=>[id,rv223Rect(b)]));const i=p.order.indexOf(id),j=p.order.indexOf(p.active);[p.order[i],p.order[j]]=[p.order[j],p.order[i]];p.active=id;for(const b of p.buttons.values())b.getAnimations().forEach(a=>a.cancel());rv223Layout(p);for(const [id,b] of p.buttons){const a=rv223Animate(b,[{transform:rv223Transform(rects.get(id),rv223Rect(b))},{transform:'translate3d(0,0,0) scale(1)'}],420);a?.finished.then(()=>a.cancel(),()=>{});}p.buttons.get(id).focus({preventScroll:true});}
async function rv224ClosePicker(commit){const p=rv224Picker;if(!p||p.busy)return;p.busy=true;const chosen=commit?p.active:p.source.dataset.visual,animations=[];for(const [id,b] of p.buttons){const from=rv223Rect(b);b.getAnimations().forEach(a=>a.cancel());const dest=rv223Rect(b);const a=rv223Animate(b,[{transform:rv223Transform(from,dest),opacity:1},{transform:rv223Transform(p.origin,dest),opacity:id===chosen?1:0}],360);if(a)animations.push(a);if(id===chosen)b.style.zIndex='5';}const back=rv223Animate($('.rv223-backdrop',p.overlay),[{opacity:1},{opacity:0}],360);if(back)animations.push(back);await Promise.allSettled(animations.map(a=>a.finished));p.overlay.remove();p.layer.inert=p.oldInert;p.source.classList.remove('rv223-source-hidden');rv224Picker=null;if(commit&&UI.characterId===p.c.id){UI.rv221Preview={char:p.c.id,id:p.active};renderCharacterProfile(p.c.id);}else if(p.source.isConnected)p.source.focus({preventScroll:true});}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&rv224Picker){e.preventDefault();e.stopImmediatePropagation();rv224ClosePicker(false);}},true);
document.addEventListener('click',async e=>{const b=e.target.closest('[data-rv224]');if(!b)return;const c=characterById(UI.characterId);if(!c)return;const action=b.dataset.rv224;if(action==='view'){rv224OpenPicker(c,b);return;}if(action==='manage'){rv224Manager(c);return;}if(action==='back'){UI.rv224Manage=null;UI.rv221Preview=null;renderCharacterProfile(c.id);return;}if(UI.modalId!=='Gestionar imágenes')return;const v=rv221Find(c,b.dataset.visual);if(action==='add'){const id=c.id;rvImagePick(async image=>{if(UI.rv224Manage!==id||UI.modalId!=='Gestionar imágenes'||characterById(id)!==c)return;await rv224ManagerCommit(c,()=>{const visual=rv224Add(c,image);if(UI.rvCharacterWork)rv221SetLink(c,UI.rvCharacterWork,null,visual);UI.rv221Preview=null;},'Imagen añadida.');});return;}if(!v)return;if(action==='crop'||action==='bubble'){rv221OpenCrop(c,v.id,action==='bubble');return;}if(action==='promote'){await rv224ManagerCommit(c,()=>{rv224Promote(c,v);UI.rv221Preview=null;},'Imagen principal actualizada.');return;}if(action==='rename'){const name=prompt('Nombre de la imagen',v.name||'');if(name?.trim())await rv224ManagerCommit(c,()=>{if(v.id===rv221Primary(c).id)c.visualPrimaryName=name.trim().slice(0,100);else c.visualVariants=c.visualVariants.map(x=>x.id===v.id?{...x,name:name.trim().slice(0,100)}:x);},'Nombre actualizado.');return;}if(action==='remove'&&confirm('¿Eliminar esta imagen? Las apariciones que la utilizan volverán a usar la imagen principal. Sus Vis no cambiarán.'))await rv224ManagerCommit(c,()=>rv224Remove(c,v),'Imagen eliminada.');});

// 2.25 — First impressions and consolidation are independent of playback history.
function rv225StoredRating(value){
 if(value===null||value===undefined||value===''||!['number','string'].includes(typeof value)||String(value).trim()==='')return null;
 const n=Number(value);return Number.isFinite(n)&&n>=0&&n<=10?n:null;
}
function rv225ImpressionGlyph(){return '<svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><path d="M5 2.5h8v13l-4-3-4 3z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M9 5v4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';}
function rv225ImpressionHistory(e){
 const n=rv225StoredRating(e?.firstImpressionRating);if(n===null)return '';
 return `<div class="rv225-history" aria-label="Primera impresión: ${decimal(n)}"><span>${rv225ImpressionGlyph()} Primera impresión</span><strong class="score-tone-${scoreTone(n)}" style="color:var(--score-color)">${decimal(n)}</strong></div>`;
}
function rv225ImpressionEditor(e){
 const current=rv231ImpressionScore(e),first=rv231FirstValue(e);
 const prior=rv225StoredRating(e.firstImpressionRating);
 if(prior!==null)return `<div class="rv225-editor-history">${rv225ImpressionHistory(e)}<span class="rv225-consolidated">${svg('check',14)} Valoración consolidada</span></div>`;
 if(e.firstImpression&&current!==null)return `<div class="rv225-impression-controls"><button type="button" class="btn rv225-impression-button active" data-action="impression-open" aria-expanded="false">${rv225ImpressionGlyph()}<span>Consolidar valoración</span>${svg('arrow',16)}</button><div class="rv225-active-line"><span>Primera impresión activa</span><button type="button" class="btn small ghost" data-action="impression-unmark">Quitar marca</button></div><div class="rv225-consolidation" hidden><div class="rv225-consolidation-original"><span>Primera impresión</span><strong class="score-tone-${scoreTone(first)}" style="color:var(--score-color)">${decimal(first)}</strong></div><label for="rv225-second-score">Nota consolidada</label><select class="form-control" id="rv225-second-score">${e.type==='tv'?rv231Options(current,rv27SeasonAverage(e),false):ratingOptions(e.rating)}</select><div class="actions"><button type="button" class="btn primary" data-action="impression-confirm">${svg('check',16)} Consolidar</button><button type="button" class="btn ghost" data-action="impression-cancel">Cancelar</button></div></div></div>`;
 return `<button type="button" class="btn rv225-impression-button" data-action="impression-mark" ${current!==null?'':'disabled'}>${rv225ImpressionGlyph()}<span>Primera impresión</span></button>`;
}
async function rv225ImpressionAction(action,button){
 const e=byId(UI.detail?.id);if(!e||rv225StoredRating(e.firstImpressionRating)!==null)return;
 const current=rv231ImpressionScore(e);if(current===null)return;
 const controls=button.closest('.rv225-impression-controls');
 if(action==='impression-open'||action==='impression-cancel'){
  const panel=controls?.querySelector('.rv225-consolidation');if(!panel||!e.firstImpression)return;
  panel.hidden=action==='impression-cancel'?true:!panel.hidden;
  controls.querySelector('[data-action="impression-open"]').setAttribute('aria-expanded',String(!panel.hidden));
  if(!panel.hidden)panel.querySelector('select')?.focus({preventScroll:true});return;
 }
 if(action==='impression-mark'&&e.firstImpression)return;
 if((action==='impression-unmark'||action==='impression-confirm')&&!e.firstImpression)return;
 const n=action==='impression-confirm'?rv225StoredRating(controls?.querySelector('#rv225-second-score')?.value):null;
 if(action==='impression-confirm'&&n===null){toast('Elige una nota consolidada.');return;}
 if(!['impression-mark','impression-unmark','impression-confirm'].includes(action))return;
 const restoreMark=rv231ImpressionState(e);
 const previous={rating:e.rating,firstImpressionRating:e.firstImpressionRating,updatedAt:e.updatedAt,watched:e.watched,watchedAt:e.watchedAt,pending:e.pending};
 const prevDemo=store.settings.demo;
 button.disabled=true;
 if(action==='impression-mark'){
   e.firstImpression=true;
   if(!hasScore(e))e.firstImpressionAtMark=current;
 }else if(action==='impression-unmark')rv231ClearMark(e);
 else {
   e.firstImpressionRating=rv231FirstValue(e);rv231ClearMark(e);
   if(hasScore(e))e.rating=n;else setRating(e,n);
 }
 e.updatedAt=ISO();
 try{await saveStore()}catch(err){Object.assign(e,previous);restoreMark();store.settings.demo=prevDemo;button.disabled=false;toast('No se guardó el cambio.');return;}
 render();if(UI.detail?.id===e.id)renderDetailModal();
 toast(action==='impression-confirm'?'Valoración consolidada. Primera impresión conservada.':action==='impression-mark'?'Primera impresión registrada.':'Marca de primera impresión retirada.');
}

// Permite detectar una actualización parcial antes de abrir la biblioteca.
globalThis.rvCoreVersion='3.4';
