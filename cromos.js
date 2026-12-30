'use strict';
// RViw 2.32. La biblioteca es la única fuente persistente. Los diseños y reglas no se duplican en cada copia.
const rvCards=(()=>{
 const latestEdition=Math.max(1,...rvCatalog.map(c=>c.exp));
 const catalog=new Map(rvCatalog.map(c=>[c.id,c]));
 const uniq=arr=>[...new Set(arr)],sum=(arr,f)=>arr.reduce((a,b)=>a+f(b),0);
 const when=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d(?:$|T)/.test(s)&&Number.isFinite(Date.parse(s))?s:null;
 const key=e=>e.type+':'+(e.tmdbId?'tm'+e.tmdbId:'id'+e.id);
 const word=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
 const tags=e=>uniq((e.genres||[]).map(word).filter(Boolean));
 const day=t=>{if(t.length===10)return t;const d=new Date(t);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
 const year=e=>/^\d{4}$/.test(String(e.year))?Number(e.year):0;
 const today=()=>new Date().toISOString();
 const validIds=(ids,valid)=>uniq((Array.isArray(ids)?ids:[]).filter(n=>valid.has(n)));
 function empty(){return {version:1,edition:latestEdition,wins:[],log:[],favorites:[],display:[],size:'normal',order:'number',fx:'full',later:false}}
 function restore(a){
   if(a==null)return empty();
   if(a.version!==1||a.edition>latestEdition||!Array.isArray(a.wins)||!Array.isArray(a.log))throw Error('Esta versión no puede leer el álbum. Se conserva la biblioteca anterior.');
   const out=empty(),used=new Set(),owned=new Set();
   for(const w of a.wins){
     const c=catalog.get(w?.id);
     if(!c||typeof w.k!=='string'||!w.k||!when(w.at)||(w.got!=null&&!when(w.got)))throw Error('Hay datos de coleccionables incompatibles. Comprueba la copia antes de importarla.');
     const k=c.kind==='A'?w.k:'*',id=c.id+'|'+k;
     if(used.has(id))continue;
     used.add(id);if(w.got)owned.add(c.id);
     const win={id:c.id,k,at:w.at,got:w.got||null};
     if(Object.hasOwn(w,'unlocked')){
       if(w.unlocked!==null&&!when(w.unlocked))throw Error('Fecha de desbloqueo no válida. Revisa tu copia.');
       win.unlocked=w.unlocked;
     }
     if(w.got&&Number.isSafeInteger(w.chain)&&w.chain>0)win.chain=w.chain;
     out.wins.push(win);
   }
   out.favorites=validIds(a.favorites,owned);
   out.display=validIds(a.display,owned).slice(0,5);
   out.later=!!a.later;
   if(a.audio&&typeof a.audio==='object'){
     const volume=a.audio.volume;
     out.audio={enabled:a.audio.enabled!==false,volume:Number.isFinite(volume)?Math.max(0,Math.min(100,Math.round(volume))):32};
   }
   if(['compact','normal','large'].includes(a.size))out.size=a.size;
   if(['number','recent','rarity','count','name','unlock','discover'].includes(a.order))out.order=a.order;
   if(['full','reduced','instant'].includes(a.fx))out.fx=a.fx;
   const seen=new Set();
   for(const l of a.log){
     if(!l||typeof l.id!=='string'||!when(l.at))continue;
     const id=JSON.stringify([l.id,l.at]);if(seen.has(id))continue;seen.add(id);
     const rating=rv225StoredRating(l.rating);
     out.log.push({id:l.id,at:l.at,rating,tone:scoreTone(rating),first:!!l.first,avg:!!l.avg,vis:Math.min(5,Math.max(0,Number(l.vis)||0)),hour:Number.isInteger(l.hour)&&l.hour>=0&&l.hour<=23?l.hour:null});
   }
   return out;
 }
 const streaks={
   mid:a=>a.every(v=>v.rating>=6.5&&v.rating<=7),
   bad:a=>a.every(v=>v.tone==='orange'),
   elite:a=>a.every(v=>v.tone==='lavender'),
   good:a=>a.every(v=>v.tone==='green'),
   dark:a=>a.every(v=>v.tone==='red'),
   pink:a=>a.every(v=>v.tone==='pink'),
   up:a=>a.every((v,i)=>v.rating!=null&&(!i||v.rating>a[i-1].rating)),
   down:a=>a.every((v,i)=>v.rating!=null&&(!i||v.rating<a[i-1].rating)),
   equal:a=>a[0].rating!=null&&a.every(v=>v.rating===a[0].rating),
   wave:a=>a.every((v,i)=>v.rating!=null&&((i%2===0)===(a[0].rating>=8)?v.rating>=8:v.rating<=6)),
   dry:a=>a.every(v=>v.rating!=null&&v.vis===0),
   five:a=>a.every(v=>v.vis===5),
   same:a=>a[0].genres.some(g=>a.every(v=>v.genres.includes(g))),
   varied:a=>a.every((v,i)=>v.genres.length&&!a.slice(0,i).some(x=>x.genres.some(g=>v.genres.includes(g)))),
   long:a=>a.every(v=>v.minutes>=150),
   short:a=>a.every(v=>v.minutes>0&&v.minutes<90),
   year:a=>a.every(v=>v.year&&v.year===a[0].year),
   dec:a=>a.every(v=>v.year&&Math.floor(v.year/10)===Math.floor(a[0].year/10)),
   past:a=>a.every((v,i)=>v.year&&(!i||v.year<a[i-1].year)),
   new:a=>a.every((v,i)=>v.year&&(!i||v.year>a[i-1].year)),
   odd:a=>a.every(v=>v.rating%1===.5),
   rescue:a=>a.at(-1).rating>=8.7&&a.slice(0,-1).every(v=>v.tone==='orange'),
   night:a=>a.every(v=>v.hour!=null&&v.hour<5),
   pairs:a=>new Set(a.map(v=>v.k)).size===3&&a.every((v,i)=>!(i%2)||v.k===a[i-1].k)
 };
 const movieGenres={horror:['terror','horror'],action:['accion','action'],drama:['drama'],comedy:['comedia','comedy'],scifi:['ciencia ficcion','science fiction','sci-fi'],fantasy:['fantasia','fantasy'],adventure:['aventura','aventuras','adventure'],animation:['animacion','animation'],romance:['romance','romantica','romantico'],mystery:['misterio','mystery']};
 function assess(lib,album,editing=null){
   const entries=lib.entries,works=new Map(entries.map(e=>[e.id,e])),watched=entries.filter(e=>e.watched),
    movies=watched.filter(e=>e.type==='movie'),rated=watched.filter(hasScore),films=movies.filter(hasScore),
    chars=lib.characters||[],starred=new Set(chars.filter(c=>c.starred).map(c=>c.id)),
    lists=lib.collections,series=entries.filter(e=>e.type==='tv').map(e=>({e,s:rv231Series(e)})),
    group=new Map(),stat=Object.create(null),times={},index=new Map(),events=[],live=new Set(),groups=new Map(),days=new Map();
   const put=(code,k,at=null)=>{if(!group.has(code))group.set(code,[]);group.get(code).push({k,at})};
   const partial={};
   const advance=(code,n,total)=>{
     const best=partial[code];
     if(!best||n*best[1]>best[0]*total||n*best[1]===best[0]*total&&n>best[0])partial[code]=[n,total];
   };
   const high=(code,value)=>{stat[code]=Math.max(value,stat[code]||0)};
   const logs=new Map(album.log.map(l=>[JSON.stringify([l.id,l.at]),l]));
   let dated=true;
   for(const e of entries){
     const n=rv210ViewingCount(e),dates=rv210ViewingDates(e),k=key(e),genres=tags(e);
     if(e.type==='movie'&&dates.length!==n)dated=false;
     const vals={k,genres,year:year(e),minutes:+e.runtime||0,type:e.type};
     index.set(e.id,vals);
     for(const at of dates){
       const fingerprint=JSON.stringify([e.id,at]);live.add(fingerprint);
       const log=logs.get(fingerprint);
       events.push({...vals,at,rating:log?.rating??null,first:log?.first||false,vis:log?.vis??null,tone:log?.tone??'none',hour:log?.hour??null,snapshot:!!log});
     }
     if(e.type!=='movie')continue;
     for(const [code,q] of [['twice',2],['ten',10],['twentyfive',25],['fifty',50]]){
       high(code,n);if(n>=q)put(code,k,dates.length===n?dates[q-1]:null);
     }
     if(globalThis.rv3?.live()&&e.firstImpression)continue;
     if(hasScore(e)&&scoreTone(e.rating)==='orange'&&n>=5)put('guilty',k);
     if(hasScore(e)&&e.rating<4&&n>=3)put('tenbad',k);
     if(e.runtime>=180&&n>=3)put('endurance',k);
   }
   events.sort((a,b)=>Date.parse(a.at)-Date.parse(b.at));
   const movieEvents=events.filter(v=>v.type==='movie');
   for(const v of movieEvents){
     const d=day(v.at);if(!days.has(d))days.set(d,new Set());days.get(d).add(v.k);
     for(const [code,count] of [['double',2],['triple',3]])if(days.get(d).size>=count&&!times[code])times[code]=v.at;
   }
   const runs=movieEvents.map((v,i)=>{
     // Una fecha sin hora ni orden fiable no puede unir dos rachas.
     if(globalThis.rv3?.live()&&v.first)return null;
     if(v.at.length===10||[movieEvents[i-1],movieEvents[i+1]].some(x=>x&&Date.parse(x.at)===Date.parse(v.at)))return null;
     if(!dated&&!v.snapshot)return null;
     return v;
   });
   const eligible=globalThis.rv3?.live()?films.filter(e=>!e.firstImpression):films;
   const genres=movies.map(e=>index.get(e.id).genres);
   for(const [id,names] of Object.entries(movieGenres))stat[id]=genres.filter(a=>a.some(x=>names.includes(x))).length;
   const yr=movies.map(year).filter(Boolean);
   Object.assign(stat,{movies:movies.length,rated:rated.length,elite:eligible.filter(e=>scoreTone(e.rating)==='lavender').length,
    bad:eligible.filter(e=>e.rating<4).length,range:uniq(rated.map(e=>scoreTone(e.rating))).length,halves:rated.filter(e=>e.rating%1===.5).length,
    steps:uniq(rated.filter(e=>Number.isInteger(e.rating)).map(e=>e.rating)).length,plays:sum(entries,rv210ViewingCount),
    repeats:entries.filter(e=>e.watchCount>=2).length,double:+!!times.double,triple:+!!times.triple,
    genres:uniq(genres.flat()).length,hybrids:genres.filter(x=>x.length>=4).length,
    first:entries.filter(e=>(e.firstImpression&&rv231ImpressionScore(e)!==null)||rv225StoredRating(e.firstImpressionRating)!==null).length,
    closed:0,even:0,roller:0,vis:0,merits:0,cast:chars.length,goldstar:starred.size,tops:sum(lib.customTops||[],t=>(t.members||[]).length),
    shows:watched.length-movies.length,seasons:0,episodes:0,seasonsVis:0,vintage:+yr.some(y=>y<1960),
    decades:uniq(yr.map(y=>Math.floor(y/10))).length,reviews:sum(entries,e=>(e.reviews||[]).filter(x=>x.text?.trim()).length)});
   const totals=new Map(),meritIds=new Set(),custom=new Set(),perfectYears=new Set();
   let up=false,down=false,zero=false,ten=false;
   for(const e of watched){
     const k=key(e),v=e.badges||0,r=scoreValue(e),m=orderedMerits(e),prior=rv225StoredRating(e.firstImpressionRating);
     stat.vis+=v;stat.merits+=m.length;high('full',v);
     for(const x of m){
       const id=x.distinctionId||x.key;
       meritIds.add(id);if(x.key.startsWith('custom:'))custom.add(id);
     }
     if(v===5)put('full',k);
     if(m.length>=3)put('tripleMerit',k);
     if(uniq(e.featuredCharacters||[]).length>=8)put('eight',k);
     if(r===null)continue;
     if(!e.firstImpression&&editing!==e.id){
       if(r===10){
         put('perfect',k);
         if(e.type==='movie'){ten=true;if(year(e))perfectYears.add(Math.floor(year(e)/10))}
         if(v===5&&m.length>=3&&e.featuredCharacters?.some(x=>starred.has(x)))put('constellation',k);
       }
       if(r===0){put('zero',k);if(e.type==='movie')zero=true}
       if(r===5)put('half',k);
       if(r===5.5&&v===5)put('mirror',k);
       if(r===9.5)put('almost',k);
     }
     if(globalThis.rv3?.live()&&e.firstImpression)continue;
     if(v===5&&r<=6)put('low',k);
     if(e.type==='movie'){
       if(e.runtime>0&&e.runtime<60)put('small',k);
       if(e.runtime>0&&e.runtime<80&&r>=9)put('tiny',k);
       totals.set(r,(totals.get(r)||0)+1);high('twins',totals.get(r));
     }
     if(prior===null)continue;
     stat.closed++;
     const a=scoreTone(prior),b=scoreTone(r),d=Math.round((r-prior)*1e6)/1e6;
     if(a!==b)stat.roller++;
     if(a==='lavender'&&b==='orange')put('fall',k);
     if(a==='orange'&&b==='lavender')put('rise',k);
     if(!d){put('steady',k);stat.even++}
     if(Math.abs(d)===.5)put('change',k);
     if(d>=2)put('lift',k);
     if(d<=-2)put('drop',k);
     if(r===10&&prior===10)put('loyal',k);
     if(d>0)up=true;if(d<0)down=true;
   }
   Object.assign(stat,{legacy:perfectYears.size,split:+(ten&&zero),both:+(up&&down),meritKinds:meritIds.size,custom:custom.size});
   const actors=new Map();
   for(const c of chars){
     const k='c:'+c.id,appearances=uniq([...(c.appearances||[]),...(c.interpretations||[]).map(x=>x.entryId)]).filter(id=>works.has(id)).length;
     const vis=globalThis.rv3?.live()?Math.max(0,...rv3.effective(c)):rv214CharacterVis(c);
     if(vis>10)put('sublime',k);
     if(vis===20)put('summit',k);
     if(appearances>=3)put('shared',k);
     if(appearances>=7)put('frequent',k);
     if(c.actorId){actors.set(c.actorId,1+(actors.get(c.actorId)||0));high('roles',actors.get(c.actorId))}
   }
   for(const {e,s} of series){
     stat.episodes+=s.count;
     if(s.average!==null&&hasScore(e)&&Math.abs(s.average-e.rating)>=2)stat.diff=1;
     for(const row of s.seasons){
       const k=key(e)+'/'+row.number;
       if(row.effective!==null)stat.seasons++;
       stat.seasonsVis+=row.badges;
       if(row.firstImpression&&row.derived)stat.tvfirst=1;
       if(row.total>0)advance('complete',row.count,row.total);
       if(row.total>0&&row.count===row.total){
         put('complete',k);
         if(!(globalThis.rv3?.live()&&row.firstImpression)&&row.count>=5&&row.average===10)put('allten',k);
       }
       const a=row.notes[1]?.rating,b=row.notes[row.total]?.rating;
       if(a!=null&&b!=null&&row.total>1&&b-a>=3)put('strongfinish',k);
     }
   }
   const children=new Map(),links=new Map();
   for(const col of lists){
     if(col.parentId){if(!children.has(col.parentId))children.set(col.parentId,[]);children.get(col.parentId).push(col)}
     const ids=uniq((col.slots||[]).filter(s=>s.type!=='separator'&&works.has(s.entryId)).map(s=>s.entryId));
     if(ids.length)stat.lists=(stat.lists||0)+1;
     ids.forEach(id=>{links.set(id,1+(links.get(id)||0));high('cross',links.get(id))});
   }
   stat.linked=links.size;
   for(const col of lists){
     const family=[col,...(children.get(col.id)||[])],k='l:'+col.id,slots=family.flatMap(c=>c.slots||[]).filter(s=>s.type!=='separator');
     if(col.kind==='saga'){
       const viewed=uniq(slots.filter(s=>works.get(s.entryId)?.watched).map(s=>s.entryId)).length;
       const missing=slots.filter(s=>!works.get(s.entryId)?.watched).length;
       advance('saga',viewed,Math.max(4,viewed+missing));
     }
     if(!slots.length||!slots.every(s=>works.get(s.entryId)?.watched))continue;
     const ids=uniq(slots.map(s=>s.entryId));
     if(col.kind==='trilogy'&&ids.length===3)put('trilogy',k);
     if(col.kind==='saga'&&ids.length>=4)put('saga',k);
     if(col.kind==='saga'&&ids.length>=8)put('epic',k);
     if(ids.length>=3&&uniq(ids.map(id=>works.get(id).type)).length>1)stat.blend=1;
     if(col.kind==='universe'&&ids.length>=20&&family.filter(c=>c.kind==='saga'&&c.slots?.some(s=>s.entryId)).length>=3)stat.cosmos=1;
   }
   const progress={},hits=[];
   for(const c of rvCatalog){
     const [rule,arg,len]=c.rule.split(':');
     if(rule==='seq'){
       const q=+len,match=streaks[arg];
       for(let i=0;i+q<=runs.length;){
         const segment=runs.slice(i,i+q);
         if(segment.every(Boolean)&&match(segment)){
           const last=segment.at(-1);
           put(c.rule,JSON.stringify([last.k,last.at]),last.at);
           i+=q;
           if(c.kind!=='A')break;
         }else i++;
       }
     }
     const threshold=rule!=='seq'&&arg?+arg:0;
     const target=threshold||({full:5,ten:10,twice:2,saga:4})[rule]||1;
     const found=group.get(c.rule)||[],value=stat[rule]??found.length;
     progress[c.id]=partial[rule]||[Math.min(value,target),target];
     if(threshold&&value>=threshold){
       const at=rule==='plays'&&stat.plays===events.length?events[threshold-1]?.at:times[rule];
       hits.push({id:c.id,k:'*',at:at||null});
     }else if(!threshold){
       for(const item of found){
         hits.push({id:c.id,k:c.kind==='A'?item.k:'*',at:item.at});
         if(c.kind!=='A')break;
       }
     }
   }
   return {hits,progress,log:album.log.filter(l=>live.has(JSON.stringify([l.id,l.at])))};
 }


 const token=w=>w.id+'|'+w.k;
 function earn(lib,prev,editing=null,undo=null,retro=false){
   const {hits,log,progress}=assess(lib,prev,editing);
   const now=today(),ok=undo?new Set(hits.map(token)):null;
   let wins=undo?prev.wins.filter(w=>w.got||!undo.has(token(w))||ok.has(token(w))):prev.wins;
   // 2.32 y 2.33 usaban 'at' para ordenar tanto registros reales como detecciones retroactivas.
   // Solo se recupera una fecha antigua si la misma condición y ejemplar la corroboran.
   if(retro){
     const proof=new Map(hits.filter(h=>when(h.at)).map(h=>[token(h),h.at]));
     wins=wins.map(w=>!Object.hasOwn(w,'unlocked')&&proof.get(token(w))===w.at?{...w,unlocked:w.at}:w);
   }
   const seen=new Set(wins.map(token)),fresh=[];
   for(const h of hits){
     const id=token(h);if(seen.has(id))continue;
     seen.add(id);
     fresh.push({...h,at:when(h.at)||now,got:null,unlocked:when(h.at)||(retro?null:now)});
   }
   // No convertir fechas de última edición en fechas de visionado. Los empates conservan el orden del catálogo.
   fresh.sort((a,b)=>Date.parse(a.at)-Date.parse(b.at));
   return {next:{...prev,wins:[...wins,...fresh],log,later:prev.later&&wins.some(w=>!w.got)},progress,fresh};
 }
 let queue=Promise.resolve(),progress={},dirty=false,undo=null,undoTimer,viewBusy=false;
 const state=()=>store.album||empty();
 function pending(){return state().wins.filter(w=>!w.got)}
 function counts(){
   const owned=new Map();let copies=0,last=null;
   for(const w of state().wins){
     if(!w.got)continue;
     let obj=owned.get(w.id);
     if(!obj)owned.set(w.id,obj={n:0,first:w.got,latest:w.got});
     obj.n++;copies++;
     if(w.got<obj.first)obj.first=w.got;
     if(w.got>=obj.latest)obj.latest=w.got;
     if(!last||w.got>=last.got)last=w;
   }
   return {owned,copies,last:last?.id};
 }
 // Copia inicial y nuevo campo de álbum en una misma transacción, sin reescribir las fichas normalizadas.
 async function boot(raw){
   const old=state(),res=earn(store,old,null,null,true);
   progress=res.progress;
   if(!raw.album&&!store.entries.length&&!store.collections.length&&!store.characters.length){store.album=res.next;return}
   if(raw.album&&!res.fresh.length){store.album=res.next;return}
   const payload={...raw,album:res.next};
   if(rvStorageMode==='fallback'){
     // El espacio de localStorage puede no admitir una segunda copia de las portadas.
     if(!raw.album&&!localStorage.getItem('rview-before-cards-232')){
       try{localStorage.setItem('rview-before-cards-232',JSON.stringify(raw))}catch{}
     }
     localStorage.setItem('rview-fallback',JSON.stringify(payload));
   }
   else {
     const db=await getDb();
     await new Promise((resolve,reject)=>{
       const tx=db.transaction('settings','readwrite'),os=tx.objectStore('settings');
       tx.oncomplete=resolve;tx.onerror=tx.onabort=()=>reject(tx.error||Error('Actualización cancelada'));
       if(!raw.album){
         const backup=os.getKey('rview-before-cards-232');
         backup.onsuccess=()=>{if(backup.result===undefined)os.put(raw,'rview-before-cards-232')};
       }
       os.put(payload,'rview');
     });
   }
   store.album=res.next;
 }
 function persist(write,options={}){
   const lib=store,editing=globalThis.rv3?rv3.editing(options):UI.detailEdit&&UI.detail?.id||null;
   if(editing&&!options.edit&&!options.flush)dirty=true;
   const task=async()=>{
     if(lib!==store)throw Error('Se cambió de biblioteca.');
     if(globalThis.rv3)return rv3.persist(lib,write,options,editing,earn,r=>{progress=r});
     const old=lib.album||empty();
     let next=old,report;
     if(options.edit){
       next={...old};
       options.edit(next);
     }else{
       const base=options.event?{...old,log:[...old.log,options.event]}:old;
       report=earn(lib,base,options.flush?null:editing,options.undo,!!options.retro);
       next=report.next;
       if(options.flush&&!report.fresh.length){progress=report.progress;return}
     }
     await write({...lib,album:next});
     lib.album=next;
     if(report)progress=report.progress;
     if(lib===store)globalThis.rvAlbum?.wake();
     return report?.fresh||[];
   };
   const done=queue.then(task);
   queue=done.catch(()=>{});
   return done;
 }
 function flush(){
   if(!dirty&&!store.archive?.draft)return;
   dirty=false;
   saveStore({flush:true}).catch(()=>{dirty=true;toast('No se pudieron actualizar los cromos. Vuelve a intentarlo.')});
 }
 function update(edit){return saveStore({edit})}
 function claim(w,chain=1){
   return update(a=>{
     const pos=a.wins.findIndex(v=>!v.got);
     if(pos<0||token(a.wins[pos])!==token(w))throw Error('Esta carta ya se recogió.');
     a.wins=a.wins.slice();a.wins[pos]={...a.wins[pos],got:today(),chain};
     a.later=false;
   });
 }
 function snapshot(e,at){
   const rating=rv231ImpressionScore(e);
   return {id:e.id,at,rating,tone:scoreTone(rating),first:!!e.firstImpression,avg:!hasScore(e)&&rating!=null,vis:e.badges||0,hour:new Date(at).getHours()};
 }
 function clearUndo(){
   undo=null;clearTimeout(undoTimer);document.getElementById('rc-undo')?.remove();
   globalThis.rvAlbum?.wake();
 }
 function message(e){
   document.getElementById('rc-undo')?.remove();
   const box=document.createElement('div');box.id='rc-undo';box.setAttribute('role','status');
   box.innerHTML=`${svg('check',19)}<span><b>Reproducción registrada</b><small>${esc(e.title)} · ${e.watchCount}</small></span><button type="button">Deshacer</button>`;
   document.body.append(box);
   box.querySelector('button').onclick=rollback;clearTimeout(undoTimer);undoTimer=setTimeout(clearUndo,6800);
 }
 async function rollback(){
   if(!undo||viewBusy)return;
   const {lib,e,at,prior,added,updated}=undo;
   if(lib!==store||byId(e.id)!==e||rv210ViewingDates(e).at(-1)!==at||e.watchCount!==rv210ViewingCount(prior)+1){
     clearUndo();toast('El registro cambió. Corrígelo desde la ficha.');return;
   }
   viewBusy=true;clearTimeout(undoTimer);
   const backup={...e};
   if(e.updatedAt===updated)Object.assign(e,prior);
   else {e.watchCount=prior.watchCount;e.viewings=prior.viewings}
   try{
     await saveStore({undo:added});clearUndo();refresh(e);toast('Reproducción deshecha.');
   }catch(error){
     Object.assign(e,backup);undoTimer=setTimeout(clearUndo,6800);toast('No se pudo deshacer. El registro sigue guardado.');
   }finally{viewBusy=false}
 }
 function refresh(e){
   const x=$('[data-home-carousel="seen"] [data-home-carousel-track]')?.scrollLeft;
   render();
   if(x){const track=$('[data-home-carousel="seen"] [data-home-carousel-track]');if(track)track.scrollLeft=x}
   if(UI.detail?.id===e.id&&['Ficha','Valorar / Editar'].includes(UI.modalId))renderDetailModal();
 }
 async function watch(e){
   if(!e||viewBusy||undo?.e===e&&Date.now()-Date.parse(undo.at)<1000)return;
   viewBusy=true;
   const prior={watched:e.watched,pending:e.pending,watchedAt:e.watchedAt,updatedAt:e.updatedAt,watchCount:e.watchCount,viewings:e.viewings};
   const demo=store.settings.demo,dates=rv210ViewingDates(e),at=today();
   markSeen(e);e.watchCount=rv210ViewingCount(e)+1;e.viewings=[...dates,at];
   let fresh;
   try{fresh=await saveStore({event:snapshot(e,at)})}
   catch(error){Object.assign(e,prior);store.settings.demo=demo;toast('No se guardó la reproducción.');return}
   finally{viewBusy=false}
   if(e!==byId(e.id))return;
   undo={lib:store,e,at,prior,added:new Set(fresh.map(token)),updated:e.updatedAt};
   refresh(e);message(e);
 }
 return {catalog,state,pending,counts,restore,boot,persist,idle:()=>queue,progressInit:r=>{progress=r},flush,claim,update,watch,assess,earn,snapshot,empty,
   progress:id=>progress[id],busy:()=>viewBusy||!!(undo&&undo.lib===store)};
})();
globalThis.rvCards=rvCards;
const rv232Normalize=normalizeImported;
normalizeImported=function(raw){const s=rv232Normalize(raw);s.album=rvCards.restore(raw.album);return s};

