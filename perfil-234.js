'use strict';
// Derivaciones locales. Ninguna puntuación sustituye a un registro de reproducción.
const rv234Profile=(()=>{
 const sum=(list,fn)=>list.reduce((s,x)=>s+fn(x),0);
 const unique=(list,key=x=>x.id)=>[...new Map(list.map(x=>[key(x),x])).values()];
 const key=e=>e.type+':'+e.tmdbId;
 const day=d=>{if(!d)return '';if(d.length===10)return d;const t=new Date(d);
  return [t.getFullYear(),String(t.getMonth()+1).padStart(2,'0'),String(t.getDate()).padStart(2,'0')].join('-')};
 const title=t=>String(t||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
 const grade=e=>hasScore(e)?Number(e.rating):e.type==='tv'?rv231Rounded(rv231Auto(e)):null;
 const mean=items=>rv231Mean(items.map(grade).filter(x=>x!=null));
 const logged=e=>!!(rv210ViewingCount(e)||rv233Views(e).length);
 const seen=e=>logged(e)||e.declaredSeen||!!(e.watched&&!hasScore(e));
 const genres=(e)=>{
  const match=new Set(),type=e.type;
  for(const raw of e.genres||[]){
   const n=title(raw),row=DISCOVER_GENRES.find(x=>title(x[0])===n);
   let id=row?.[type==='movie'?1:2];
   if(!id)id=({actionadventure:10759,scififantasy:10765,warpolitics:10768,kids:10762,thriller:53,belica:10752,romantica:10749,sciencefiction:878,horror:27,action:28,comedy:35,adventure:12,fantasy:14,animation:16,crime:80,mystery:9648,romance:10749})[n];
   if(id)match.add(id)
  }
  return [...match];
 };
 const genreName=id=>({10759:'Acción y aventura',10765:'Ciencia ficción y fantasía',10768:'Guerra y política'})[id]||DISCOVER_GENRES.find(v=>v[1]===id||v[2]===id)?.[0]||'';
 let current=null,cached=new Map(),revision=0;
 function invalidate(){current=store;cached.clear();revision++}
 function memo(id,calc){if(current!==store)invalidate();if(!cached.has(id))cached.set(id,calc());return cached.get(id)}
 function activity(){
  return memo('activity',()=>{
   const rows=[],missing=new Map();
   for(const e of store.entries){
    const dates=rv210ViewingDates(e),n=rv210ViewingCount(e);
    if(n>dates.length)missing.set(e.id,n-dates.length);
    dates.forEach((at,i)=>rows.push({e,at,day:day(at),repeat:i>0,orderKnown:i>0||n===dates.length}));
    const plays=new Set();
    for(const v of [...rv233Views(e)].sort((a,b)=>Date.parse(a.at)-Date.parse(b.at))){
      const k=v.season+'/'+v.episode;
      rows.push({e,...v,day:day(v.at),repeat:plays.has(k),orderKnown:true});plays.add(k)
    }
   }
   rows.sort((a,b)=>a.day.localeCompare(b.day)||Date.parse(a.at)-Date.parse(b.at));
   return {rows,missing};
  });
 }
 function group(list,identify){
  const m=new Map();
  for(const x of list){const k=identify(x);if(!m.has(k))m.set(k,[]);m.get(k).push(x)}
  return m;
 }
 function creditsMap(entries){
  const allowed=new Set(entries.map(e=>e.id)),roles=new Map(),directors=new Map();
  const add=(m,id,name,e,extra=0)=>{
   if(!id||!name||!allowed.has(e?.id))return;
   if(!m.has(id))m.set(id,{id,name,works:new Map(),vis:0});
   const r=m.get(id);r.works.set(e.id,e);r.vis+=extra
  };
  const ids=new Map(entries.map(e=>[e.id,e]));
  for(const e of entries){
   const record=read(e);
   for(const x of record?.cast||[])add(roles,x.id,x.name,e);
   for(const x of record?.directors||[])add(directors,x.id,x.name,e)
  }
  // Los vínculos informativos no añaden Vis al actor.
  for(const c of store.characters||[]){
   for(const link of c.screenCredits||[])add(roles,link.actorId,link.actorName,ids.get(link.entryId));
   if(c.actorName)for(const id of new Set([...(c.appearances||[]),...(c.interpretations||[]).map(v=>v.entryId)])){
    const e=ids.get(id);if(e)add(roles,c.actorId||rvActorKey(c),c.actorName,e,rvWorkVis(c,id))
   }
  }
  const rows=m=>[...m.values()].map(({works,...x})=>{
    const items=[...works.values()],rated=items.filter(e=>grade(e)!=null),avg=mean(rated);
    return {...x,items,avg,rated,vis:x.vis||0};
  });
  return {directors:rows(directors),actors:rows(roles)};
 }
 // La caché contiene exclusivamente metadatos públicos. Se descarta si falta espacio.
 const CACHE='rview-credits-234',ttl=30*86400000;
 let db;
 function load(){
  if(db)return db;
  db=new Map();
  try{
   const saved=JSON.parse(localStorage.getItem(CACHE)||'[]');
   if(Array.isArray(saved))for(const [k,v] of saved.slice(-600)){
    if(typeof k==='string'&&v?.at>Date.now()-ttl&&[v.cast,v.directors].every(a=>Array.isArray(a)&&a.every(x=>Number.isSafeInteger(x?.id)&&typeof x.name==='string')))db.set(k,v)
   }
  }catch{}
  return db
 }
 function read(e){if(!e.tmdbId)return null;const r=load().get(key(e));return r&&r.at>Date.now()-ttl?r:null}
 function persist(){
  if(typeof rvStorageMode!=='undefined'&&rvStorageMode==='fallback')return;
  try{localStorage.setItem(CACHE,JSON.stringify([...load()].slice(-600)))}catch{}
 }
 function clear(){db=new Map();try{localStorage.removeItem(CACHE)}catch{}invalidate()}
 function parse(e,data){
  if(!data||!Array.isArray(data.cast)||!Array.isArray(data.crew)||data.id!=null&&Number(data.id)!==e.tmdbId)throw Error('No se pudo leer el reparto.');
  const people=xs=>unique(xs.filter(x=>Number.isSafeInteger(x?.id)&&x.id>0&&typeof x.name==='string'&&x.name.trim()).map(x=>({id:x.id,name:x.name.slice(0,150)})));
  const cast=people(data.cast).slice(0,10);
  const directors=people(data.crew.filter(x=>x?.job==='Director'||x?.jobs?.some(j=>j?.job==='Director')));
  return {cast,directors,at:Date.now()};
 }
 async function request(path,params,signal){
   const controller=new AbortController(),cancel=()=>controller.abort();
   if(signal?.aborted)cancel();else signal?.addEventListener('abort',cancel,{once:true});
   const t=setTimeout(cancel,12500);
   try{return await tmdb(path,params,controller.signal)}
   catch(err){if(controller.signal.aborted&&!signal?.aborted)throw Error('TMDB tardó en responder. Inténtalo de nuevo.');throw err}
   finally{clearTimeout(t);signal?.removeEventListener('abort',cancel)}
 }
 async function batch(jobs,signal,tick=()=>{}){
   let next=0,done=0,fatal=false;const errors=[];
   async function run(){
    while(next<jobs.length&&!signal.aborted&&!fatal){
     const job=jobs[next++];
     try{await job()}catch(err){
      if(signal.aborted)return;
      errors.push(err);if(/token|429|403/i.test(err.message))fatal=true;
     }
     if(!signal.aborted)tick(++done,jobs.length);
    }
   }
   await Promise.all([run(),run()]);return {done,errors,fatal}
 }
 async function fill(entries,signal,limit,tick){
   const lib=store,token=store.settings.tmdbToken;
   const missing=unique(entries.filter(e=>e.tmdbId&&!read(e)),key).slice(0,limit);
   let added=0;
   const result=await batch(missing.map(e=>async()=>{
     const data=await request(e.type+'/'+e.tmdbId+(e.type==='movie'?'/credits':'/aggregate_credits'),{},signal);
     if(signal.aborted||store!==lib||store.settings.tmdbToken!==token)return;
     const value=parse(e,data);load().set(key(e),value);added++;
   }),signal,tick);
   if(added){persist();invalidate()}
   return {...result,added}
 }
 function affinity(){
  return memo('affinity',()=>{
   const entries=store.entries.filter(e=>seen(e)||grade(e)!=null||e.badges>0),base=mean(entries)??6;
   const byGenre=new Map(),decades=new Map(),seeds=[],picked=new Map();
   const lift=(map,k,n)=>{const g=map.get(k)||{sum:0,n:0};g.sum+=n;g.n++;map.set(k,g)};
   for(const c of store.characters||[])for(const x of c.interpretations||[]){
     if(x.vis>0)picked.set(x.entryId,Math.max(picked.get(x.entryId)||0,rvWeight(x.vis)))
   }
   for(const e of entries){
    const n=grade(e),repeats=Math.max(0,rv210ViewingCount(e)-1);
    const bonus=Math.min(2,(+e.badges||0)*.16+orderedMerits(e).length*.16+Math.min(3,repeats)*.16+
      Math.min(3,e.featuredCharacters?.length||0)*.065+Math.min(1,(picked.get(e.id)||0)/20)*.42);
    const merit=(n==null ? .06 : (n-base)*.56+(n-6.5)*.44)*(e.firstImpression ? .65 : 1)+bonus;
    for(const id of genres(e))lift(byGenre,id,merit);
    if(/^\d{4}$/.test(e.year))lift(decades,Math.floor(+e.year/10),merit);
    const strength=(n??Math.min(6,base))+(e.firstImpression?-.45:0)+bonus;
    if(e.tmdbId&&strength>=6.5&&(n!=null||bonus>.5))seeds.push({e,strength});
   }
   const weight=g=>g?g.sum/(g.n+2)+Math.min(.24,Math.log1p(g.n)*.06):0;
   seeds.sort((a,b)=>b.strength-a.strength);
   const {actors,directors}=creditsMap(entries);
   const top=rvActors().filter(a=>a.id.startsWith('tmdb:')&&(a.total||a.starred));
   for(const a of top){
     const id=Number(a.id.slice(5));let item=actors.find(x=>x.id===id);
     if(!item){item={id,name:a.name,items:[],rated:[],avg:null,vis:0};actors.push(item)}
     item.personal=(a.total||0)+(a.starred?16:0);
   }
   const rank=x=>((x.avg??base)-base)*x.rated.length/(x.rated.length+2)+.17*Math.log1p(x.items.length)+Math.min(2,(x.personal||x.vis||0)*.07);
   const people=arr=>arr.filter(x=>Number.isSafeInteger(x.id)&&((x.avg??0)>=Math.max(6.5,base-.5)||(x.vis>0||x.personal>0))).sort((a,b)=>rank(b)-rank(a));
   return {entries,seeds,byGenre,decades,weight,base,directors:people(directors),actors:people(actors).filter(x=>x.personal||x.vis||x.rated.length>1)};
  })
 }
 return {activity,sum,unique,day,grade,seen,logged,mean,key,group,memo,invalidate,read,fill,clear,creditsMap,parse,genres,genreName,affinity,batch,request,title,get revision(){return revision}};
})();
globalThis.rv234Profile=rv234Profile;
