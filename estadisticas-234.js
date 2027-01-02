'use strict';
globalThis.rv32Stats=true;
const rv234Stats=(()=>{
 const P=rv234Profile,{sum,unique,day,group}=P;
 const tabs={summary:['Resumen','stats'],profile:['Perfil','compass'],scores:['Valoraciones','star'],honor:['Reconocimientos','award'],activity:['Actividad','clock'],cards:['Coleccionables','layers'],...(globalThis.rvHistoria?{history:['Archivo histórico','clock']}:{})};
 const s={tab:'summary',period:'all',month:localDate().slice(0,7),year:localDate().slice(0,4),from:'',to:'',calendar:'',edition:'',rarity:'',unit:'design',series:'unlock',channel:'all'};
 let loading=null,message='',picks=[],lastData=null;
 const num=rv29Num,section=rv29Section,empty=rv29Empty,metric=rv29Metric,wide='rv29-stat-wide';
 const note=t=>`<p class="rv29-stat-note">${esc(t)}</p>`;
 const line=(label,value)=>`<div><span>${esc(label)}</span><b>${esc(value)}</b></div>`;
 const lines=content=>`<div class="rv29-summary-lines">${content}</div>`;
 const list=(label,items,kind='entry')=>rv229CountLink(label,items,'',kind);
 const link=(label,value,attr)=>`<button type="button" ${attr}><span>${esc(label)}</span><b>${esc(value)}</b></button>`;
 const picker=(key,label,items)=>`<label>${label}<select aria-label="${label}" data-34-select="${key}">${items.map(([id,t])=>`<option value="${esc(id)}" ${String(id)===s[key]?'selected':''}>${esc(t)}</option>`).join('')}</select></label>`;
 const option=(key,values)=>`<div class="v34-segments">${values.map(([id,label])=>`<button type="button" data-34-switch="${key}" data-value="${id}" aria-pressed="${s[key]===id}">${label}</button>`).join('')}</div>`;
 const details=(tag,rows)=>`data-rv29-stat="${rv29Register(tag,rows)}"`;
 const pick=fn=>`data-34-pick="${picks.push(fn)-1}"`;
 const duration=n=>n?Math.floor(n/60)+' h '+Math.round(n%60)+' min':'—';
 const monthLabel=m=>new Date(m+'-15T12:00:00').toLocaleDateString('es-CL',{month:'short',year:'2-digit'}).replace('.','');
 function bounds(){
   if(s.period==='range')return [s.from,s.to];
   if(s.period==='month')return [s.month+'-01',s.month+'-31'];
   if(s.period==='year')return [s.year+'-01-01',s.year+'-12-31'];
   return ['','']
 }
 function inRange(d){const [a,b]=bounds();return !!d&&(!a||d>=a)&&(!b||d<=b)}
 function period(){
   const field=(k,label,type='date')=>`<label>${label}<input type="${type}" value="${s[k]}" data-34-select="${k}" aria-label="${label}" ${type==='number'?'min="1000" max="9999"':''}></label>`;
   return picker('period','Período',[['all','Todo el historial'],['month','Mes'],['year','Año'],['range','Intervalo']])+
    (s.period==='range'?field('from','Desde')+field('to','Hasta'):s.period==='month'?field('month','Mes','month'):s.period==='year'?field('year','Año','number'):'')
 }
 function data(){
   const type=rv29Stats.type,all=s.period==='all';
   const source=P.memo('library:'+type,()=>rv29Data());
   const signature=JSON.stringify([P.revision,type,all,bounds()]);
   if(lastData?.signature===signature)return lastData;
   const events=P.activity().rows.filter(x=>(type==='all'||x.e.type===type)&&inRange(x.day));
   const ids=new Set(events.map(x=>x.e.id)),entries=all?source.entries:source.entries.filter(e=>ids.has(e.id));
   const watched=entries.filter(e=>e.watched),scores=watched.filter(hasScore);
   const sessions=events.filter(v=>!v.episode),episodes=events.filter(v=>v.episode);
   const logged=entries.filter(P.logged),active=entries.filter(e=>e.watched||P.logged(e)||P.grade(e)!=null);
   const count=all?sum(entries,rv210ViewingCount):sessions.length;
   return lastData={signature,entries,watched,scores,active,logged,waiting:all?source.waiting:[],all,events,sessions,episodes,count,missing:count-sessions.length,type}
 }
 const marks=rows=>unique(rows,x=>JSON.stringify([x.e.id,x.season,x.episode])).length;
 function hero(head,main,label,sub,side,amount,caption,ratio,grade=null){
  const width=Math.max(0,Math.min(100,ratio||0));
  return `<header class="v34-hero"><div><span class="eyebrow">${esc(head)}</span><div class="v34-value"><b>${esc(main)}</b> ${esc(label)}</div>
    <p>${esc(sub)}</p></div><div class="v34-orbit ${grade!=null?`id32-orbit score-tone-${scoreTone(grade)}`:''}" style="--arc:${width}%"><div><span>${side}</span><strong>${esc(amount)}</strong><small>${esc(caption)}</small></div></div></header>`
 }
 function summary(d){
  const {entries,watched,scores,count,waiting,logged,episodes,active,type,all}=d;
  const membership=new Map();
  for(const c of store.collections)for(const id of new Set(c.slots.map(x=>x.entryId).filter(Boolean)))membership.set(id,(membership.get(id)||0)+1);
  const series=rv231StatsData(entries);
  const estimate=all?sum(entries,e=>e.type==='movie'?(+e.runtime||0)*rv210ViewingCount(e):0):sum(d.sessions,v=>v.e.type==='movie'?+v.e.runtime||0:0);
  const known=watched.filter(e=>e.type==='movie'&&e.runtime>0),minutes=sum(known,e=>+e.runtime);
  const countFor=t=>logged.filter(e=>e.type===t);
  const perfect=scores.filter(e=>e.rating===10),unrated=logged.filter(e=>P.grade(e)==null);
  const repeats=all?entries.filter(e=>rv210ViewingCount(e)>1):unique(d.sessions.filter(x=>x.repeat).map(x=>x.e));
  const mean=avgEntries(scores);
  const shows=all&&type!=='movie'&&globalThis.rv34?entries.filter(e=>e.type==='tv').map(e=>[e,rv34.compute(e)]):[];
  const status=k=>shows.filter(([,p])=>p.state===k).map(([e])=>e);
  const stats=[
   ...(type!=='tv'?[metric('Películas con registro',countFor('movie').length,'film',countFor('movie'))]:[]),
   ...(type!=='movie'?[metric('Series con registro',countFor('tv').length,'tv',countFor('tv'))]:[]),
   metric('Con nota general',scores.length,'star',scores,'Nota manual'),
   metric('Por valorar',unrated.length,'edit',unrated,'Con reproducción'),
   metric('Revisitadas',repeats.length,'eye',repeats,'Repetición general','viewings'),
   ...(all?[metric('Pendientes',num(waiting.length),'clock',waiting)]:[])
  ];
  return hero('Tu actividad en RViw',num(logged.length),logged.length===1?'obra con registro':'obras con registro',
    (count||!episodes.length?num(count)+(count===1?' reproducción general':' reproducciones generales'):'')+(type==='movie'?'':(count||!episodes.length?' · ':'')+num(episodes.length)+(episodes.length===1?' visualización de capítulo':' visualizaciones de capítulos')),'Nota media',rv231Exact(mean),num(scores.length)+(scores.length===1?' nota':' notas'),mean*10,mean)+
    `<div class="v34-metrics" style="--cells:${stats.length}">${stats.join('')}</div>${globalThis.rvIdentity?.spectrum(scores)||''}<div class="rv29-stat-grid">`+
    section('Biblioteca y colecciones',lines(
     list('Fichas guardadas',entries)+list('Marcadas como vistas',watched)+list('Vistas sin nota general',watched.filter(e=>!hasScore(e)))+
     list('Puntuadas sin reproducción',active.filter(e=>P.grade(e)!=null&&!P.logged(e)))+
     list('Obras fuera de colecciones',entries.filter(e=>!membership.has(e.id)))+list('En varias colecciones',entries.filter(e=>membership.get(e.id)>1))+
     line('Colecciones de la biblioteca',num(store.collections.length)))+note('RViw también marca como vistas las obras con nota general. Solo los visionados registrados suman actividad.'))+
    (shows.length?section('Progreso de series',lines(
      list('En curso',status('partial'))+list('Al día',status('current'))+
      list('Completadas',status('complete'))+list('Vistas sin desglose',status('previous'))+
      list('Nuevo visionado',shows.filter(([,p])=>p.run>1).map(([e])=>e)))+
      note('El progreso cuenta capítulos distintos del visionado actual. Las repeticiones se conservan en el historial.')):'')+
    section('Reproducciones',lines(
     link('Generales',num(count),all?'data-34-log':pick(()=>logRows('Reproducciones generales',d.sessions)))+
     (type==='movie'?'':link('Visualizaciones de capítulos',num(episodes.length),pick(()=>logRows('Capítulos',episodes)))+line('Capítulos distintos vistos',num(marks(episodes))))+
     list('Con reproducción general',all?entries.filter(e=>rv210ViewingCount(e)>0):unique(d.sessions.map(x=>x.e)),'viewings')+
     line('Generales sin fecha',num(d.missing))+
     (type!=='tv'?line('Tiempo estimado en películas',duration(estimate)):''))+
     note('El tiempo suma la duración conocida de cada película por reproducción. Se excluyen series y fichas sin duración.'))+
    (type==='all'?section('Películas y series',rv29TypeComparison(watched)+note('Medias de las notas generales que asignaste.')):'')+
    section('De un vistazo',lines(
     list('Notas perfectas',perfect)+
     (type!=='tv'?link('Duración de películas distintas',duration(minutes),details('Películas con duración',known)):'')+
     (type!=='movie'?list('Temporadas puntuadas',series.rated,'season')+line('Capítulos puntuados',num(series.scores.length))+list('Series con promedio automático',active.filter(e=>rv231Auto(e)!=null)):'')
    )+note('La duración de películas distintas cuenta una vez cada película de la biblioteca marcada como vista con duración conocida.'))+'</div>'
 }
 function rankList(rows,caption,action,color='#b494eb'){
  if(!rows.length)return empty();
  const max=Math.max(1,...rows.map(x=>x.n));
  return `<div class="v34-rank">${rows.map(x=>`<button type="button" ${action(x)} ${x.avg!=null?`class="id32-avg score-tone-${scoreTone(x.avg)}"`:''}>
   <span>${esc(x.name)}<small>${esc(caption(x))}${x.media!=null?` · <em class="id32-note score-tone-${scoreTone(x.media)}">Media ${rv231Exact(x.media)}</em>`:''}${x.avg!=null&&rv29Stats.sort==='count'?` · <em>Media ${rv231Exact(x.avg)}</em>`:''}</small></span><b class="${x.avg!=null&&rv29Stats.sort!=='count'?'id32-note':''}">${esc(x.display??num(x.n))}</b>
   <i style="--n:${x.n/max*100}%;--c:${color}"></i></button>`).join('')}</div>`
 }
 function prefs(rows){
   const order=rv29Stats.sort;
   return rankList(rows.map(g=>({...g,n:order==='count'?g.items.length:g.avg??0,display:order==='count'?num(g.items.length):rv231Exact(g.avg)}))
      .sort((a,b)=>b.n-a.n||b.rated.length-a.rated.length||a.name.localeCompare(b.name,'es')),x=>x.items.length+' obras · '+x.rated.length+' con nota'+(order==='count'&&x.avg==null?' · Sin nota':''),x=>details(x.name,x.items))
 }
 function pool(d){return d.active.filter(e=>e.tmdbId).sort((a,b)=>(P.grade(b)??-1)-(P.grade(a)??-1))}
 function profile(d){
   const {active,logged}=d;
   const groups=kind=>rv29PreferenceRows(active,kind).map(x=>({...x,rated:x.items.filter(e=>P.grade(e)!=null),avg:P.mean(x.items)}));
   const genres=groups('genre'),decades=groups('decade'),people=P.creditsMap(active);
   const common=rv29PreferenceRows(logged,'genre').sort((a,b)=>b.items.length-a.items.length)[0];
   const ordered=genres.filter(x=>x.rated.length>=2).sort((a,b)=>b.avg-a.avg);
   const movie=active.filter(e=>e.type==='movie'&&e.runtime>0);
   const all=pool(d),left=all.filter(e=>!P.read(e)).length;
   function insight(label,obj,value){return `<button ${obj?details(obj.name,obj.items):'disabled'}>${obj&&globalThis.rvIdentity?rvIdentity.covers(obj.items):''}<small>${label}</small><b>${esc(obj?.name||'—')}</b><span class="${obj?.avg!=null?`id32-note score-tone-${scoreTone(obj.avg)}`:''}">${esc(obj?value:'Faltan registros')}</span></button>`}
   return `<div class="v34-insights">
    ${insight('Más visto',common,(common?.items.length||0)+' obras con registro')}
    ${insight('Mejor valorado',ordered[0],rv231Exact(ordered[0]?.avg)+' de media')}
    ${insight('Más exigente',ordered.length>1?ordered.at(-1):null,rv231Exact(ordered.at(-1)?.avg)+' de media')}</div>
    <div class="rv29-stat-grid"><div class="rv29-stat-pref-head"><h2>Tus preferencias</h2>
    <label>Ordenar por <select data-rv29-stat-sort><option value="rating">Nota media</option><option value="count" ${rv29Stats.sort==='count'?'selected':''}>Cantidad</option></select></label></div>
    ${section('Géneros',prefs(genres))}${section('Décadas de estreno',prefs(decades))}
    ${section('Cómo se forma tu perfil',lines(line('Obras vistas o valoradas',num(active.length))+line('Duración media por película',movie.length?Math.round(sum(movie,x=>+x.runtime)/movie.length)+' min':'—'))+
     note('Las medias incluyen el promedio de las series sin nota manual. Para destacar los géneros con mayor y menor media se requieren dos obras valoradas por género. El más visto usa registros distintos.'))}
    ${section('Créditos de TMDB',`<div class="v34-sync"><strong>${all.length-left} de ${all.length} obras consultadas</strong>
     ${loading?'<button class="btn small outline" data-34-cancel>Detener</button>':left&&store.settings.tmdbToken?`<button class="btn small primary" data-34-load>Consultar ${Math.min(left,12)} ${left===1?'obra':'obras'}</button>`:!store.settings.tmdbToken?'<button class="link-btn" data-action="navigate" data-page="ajustes">Conectar TMDB</button>':''}</div>
     <small role="status" data-34-progress>${esc(message)}</small>`+note('Dirección acreditada y hasta diez intérpretes por obra, además de tus vínculos. Las consultas se guardan temporalmente en este navegador.'))}
    ${section('Dirección',prefs(people.directors))}${section('Intérpretes',prefs(people.actors))}
   </div>`
 }
 function honor(d){
   const {active,watched,scores,entries}=d,ids=new Map(active.map(e=>[e.id,e]));
   const people=[],quality=new Map(),local=new Map(),featured=new Map();
   for(const e of active)for(const id of e.featuredCharacters||[]){
    if(!featured.has(id))featured.set(id,[]);
    featured.get(id).push(e);
   }
   function add(q,c,target){
    for(const id of new Set(q.qualities||[])){
     const name=QUALITIES.find(x=>x.id===id)?.name||(q.qualityCustom||[]).find(x=>'custom:'+x.id===id)?.name;
     if(!name)continue;
     if(!target.has(name))target.set(name,[]);
     target.get(name).push(c);
    }
   }
   for(const c of store.characters||[]){
     const highlights=featured.get(c.id)||[];
     const shown=new Set([...(c.appearances||[]),...(c.interpretations||[]).map(x=>x.entryId),...(c.screenCredits||[]).map(x=>x.entryId),...highlights.map(e=>e.id)]);
     const works=[...shown].map(id=>ids.get(id)).filter(Boolean);
     if(!(d.all&&d.type==='all'||works.length))continue;
     const vis=rv214CharacterVis(c),row={id:c.id,name:c.name,photo:c,vis,star:c.starred,...(globalThis.rv3?.live()?rv3.values(c):rvCounts(vis))};
     add(rv228GlobalQuality(c),row,quality);
     for(const q of c.workQualities||[])if(ids.has(q.entryId))add(q,row,local);
     if(works.length)people.push({name:c.name,items:works,n:works.length,highlights})
   }
   const byQuality=m=>rankList([...m].map(([name,items])=>({name,items:unique(items),n:items.length})).sort((a,b)=>b.n-a.n),x=>x.items.length+' personajes',x=>`data-rv29-stat="${rv29Register(x.name,x.items,'character')}"`);
   const sagas=store.collections.filter(x=>x.kind==='saga').map(x=>{
     const items=rv210IncludedWorks(x).filter(e=>ids.has(e.id));
     const vis=sum(items,e=>+e.badges||0),merits=sum(items,e=>orderedMerits(e).length);
     return {items,name:x.name,n:vis+merits,vis,merits,media:P.mean(items)};
   }).filter(x=>x.items.length).sort((a,b)=>b.n-a.n);
   const hist=[0,1,2,3,4,5].map(n=>({n,label:n+' Vis',items:watched.filter(e=>(Number(e.badges)||0)===n)}));
   const byPeople=items=>rankList(items,x=>x.highlights.length+' veces destacado',x=>details(x.name,x.items));
   return `<div class="rv29-stat-grid">${section('Reconocimientos de obras',rv29Recognition(watched,rv229Analysis(watched,scores,entries)),wide)}
     ${section('Vis por obra',hist.map(x=>rv29Bar(x.label,x.items,x.items.length,Math.max(...hist.map(t=>t.items.length),1),'#ad8de7','obras')).join(''))}
     ${section('Reconocimientos por saga',rankList(sagas,x=>x.vis+' Vis · '+x.merits+' méritos',x=>details(x.name,x.items)))}
     ${section('Personajes recurrentes',byPeople(people.sort((a,b)=>b.n-a.n)))}
     ${section('Más destacados',byPeople(people.filter(x=>x.highlights.length).map(x=>({...x,items:x.highlights,n:x.highlights.length})).sort((a,b)=>b.n-a.n)))}
     ${section('Cualidades del Top',byQuality(quality)+note('Una vez por personaje según sus cualidades globales o su mejor aparición.'))}
     ${section('Cualidades por obra',byQuality(local)+note('Cada pareja de personaje y obra cuenta una vez por cualidad.'))}
     ${section('Personajes e intérpretes · biblioteca completa',rv29People(),wide)}
    </div>`
 }
 function plot(rows,config){
   if(!rows.length)return empty(config.empty||'Todavía no hay fechas comprobables para esta gráfica.');
   const sorted=[...rows].sort((a,b)=>a.day.localeCompare(b.day)),dates=new Set(sorted.map(x=>x.day.slice(0,7)));
   const step=dates.size>30?4:dates.size===1?10:7;
   const groups=group(sorted,x=>x.day.slice(0,step));
   let count=0;
   const points=[...groups].map(([date,items])=>{
     count+=items.length;
     const value=config.cumulative?count:config.value?config.value(items):items.length;
     const label=step===4?date:step===7?monthLabel(date):rv210DateLabel(date).split(' ').slice(0,2).join(' ');
     return {date,label,items,value}
   });
   const top=config.max||Math.max(1,...points.map(x=>x.value));
   return `<div class="v34-plot" aria-label="${esc(config.title)}" role="group"><div style="--width:${points.length*75}px">
     ${points.map(x=>{
       const value=config.max?rv231Exact(x.value):num(x.value);
       const title=x.label+' · '+value+' '+config.title;
       return `<button type="button" title="${esc(title)}" aria-label="${esc(title)}" ${pick(()=>config.open(x))}>
       <span><i class="${config.max===10?`id32-point score-tone-${scoreTone(x.value)}`:''}" style="--pc:${Math.max(.8,100*x.value/top)}%"><b>${value}</b></i></span><small>${esc(x.label)}</small></button>`
     }).join('')}</div></div>`
 }
 function logRows(title,items){
   const rows=[...items].sort((a,b)=>Date.parse(b.at)-Date.parse(a.at));
   const body=rows.map(v=>`<button class="v34-event" data-action="open-entry" data-id="${esc(v.e.id)}"><span>${esc(v.e.title)}<small>${esc([rv210DateLabel(v.at),rv233Time(v.at),rv233EpisodeLabel(v)||kindText(v.e.type)].filter(Boolean).join(' · '))}</small></span><b class="${v.rating!=null?`id32-note score-tone-${scoreTone(v.rating)}`:''}">${v.rating!=null?decimal(v.rating):v.repeat?'Repetición':'›'}</b></button>`).join('');
   renderModal(title,`<div class="v34-log">${body||empty()}</div>`)
 }
 function scoreHistory(d){
   const index=new Map((store.album?.log||[]).map(x=>[JSON.stringify([x.id,x.at]),x]));
   const rows=[],pairs=[],prior=new Map();
   for(const item of P.activity().rows){
     if(item.episode||d.type!=='all'&&item.e.type!==d.type)continue;
     const value=index.get(JSON.stringify([item.e.id,item.at]));
     if(!hasScore(value))continue;
     const x={...item,rating:value.rating},last=prior.get(x.e.id);
     if(inRange(x.day)){
      rows.push(x);if(last)pairs.push({...x,before:last.rating,delta:rv231Rounded(x.rating-last.rating,2)});
     }
     prior.set(item.e.id,x);
   }
   return section('Nota media al registrar la reproducción',plot(rows,{title:'de media',max:10,value:xs=>rv231Mean(xs.map(x=>x.rating)),open:x=>logRows(x.label,x.items),empty:'Aún no hay reproducciones con una nota guardada en ese momento.'})+
    `<div class="v34-insights v34-mini">${[['Subieron',1],['Se mantuvieron',0],['Bajaron',-1]].map(([label,n])=>{
      const items=pairs.filter(x=>Math.sign(x.delta)===n);
      return `<button ${items.length?pick(()=>renderModal(label,`<div class="v34-log">${items.map(x=>`<button class="v34-event" data-action="open-entry" data-id="${esc(x.e.id)}"><span>${esc(x.e.title)}<small>${rv210DateLabel(x.at)}</small></span><b><em class="id32-note score-tone-${scoreTone(x.before)}">${decimal(x.before)}</em> → <em class="id32-note score-tone-${scoreTone(x.rating)}">${decimal(x.rating)}</em></b></button>`).join('')}</div>`)):'disabled'}><small>${label}</small><b>${items.length}</b></button>`
    }).join('')}</div>`+note('Cada comparación usa dos reproducciones generales de la misma obra con nota guardada. Cuenta cambios entre registros, sin reconstruir notas antiguas a partir de la actual.'),wide)
 }
 function scores(d){
   const a=rv229Analysis(d.watched,d.scores,d.entries);
   return `<div class="rv29-stat-grid">${rv29Section('Estado de las valoraciones',rv229Status(a),'rv229-state')}
    ${section('Cambios desde la primera impresión',rv229Changes(a),'rv229-history')}
    ${section('Distribución de valoraciones',rv29Histogram(d.scores),wide)}
    ${section('Tus valoraciones',rv29ScoreSummary(d.scores),d.type==='movie'?wide:'')}
    ${d.type!=='movie'?section('Temporadas y capítulos',rv29SeasonStats(rv231StatsData(d.entries))):''}
    ${scoreHistory(d)}</div>`
 }
 function calendar(rows){
   if(globalThis.rvChronicle?.layer())return rvChronicle.calendar(s);
   const days=group(rows,x=>x.day),years=[...new Set(rows.map(x=>x.day.slice(0,4)))].sort().reverse();
   if(!years.length)return empty('Cuando registres una película, serie o capítulo, verás aquí los días con actividad.');
   if(!years.includes(s.calendar))s.calendar=years[0];
   const year=Number(s.calendar),one=new Date(year,0,1,12),offset=(one.getDay()+6)%7;
   if(s.period==='month'){
    const date=new Date(s.month+'-01T12:00:00'),month=date.getMonth();
    const cells=Array((date.getDay()+6)%7).fill('<i></i>');
    while(date.getMonth()===month){
      const k=day(date.toISOString()),items=days.get(k),n=items?.length||0;
      const sub=rv210DateLabel(k)+' · '+n+' registros';
      cells.push(n?'<button title="'+esc(sub)+'" aria-label="'+esc(sub)+'" class="lv'+Math.min(4,n)+'" '+pick(()=>logRows(rv210DateLabel(k),items))+'>'+date.getDate()+'</button>':'<span>'+date.getDate()+'</span>');
      date.setDate(date.getDate()+1);
    }
    return '<div class="v34-month">'+['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'].map(t=>'<small>'+t+'</small>').join('')+cells.join('')+'</div>'+note('Pulsa un día coloreado para ver las reproducciones de esa fecha.')
   }
   const months=[],cells=Array.from({length:offset},()=>'<i></i>');
   for(let date=one;date.getFullYear()===year;date.setDate(date.getDate()+1)){
     const k=day(date.toISOString()),data=days.get(k),n=data?.length||0;
     if(date.getDate()===1)months.push(`<span style="grid-column:${1+Math.floor(cells.length/7)}">${date.toLocaleDateString('es',{month:'short'}).replace('.','')}</span>`);
     const title=rv210DateLabel(k)+' · '+n+(n===1?' registro':' registros');
     cells.push(n?`<button type="button" class="lv${Math.min(4,n)}" title="${esc(title)}" aria-label="${esc(title)}" ${pick(()=>logRows(rv210DateLabel(k),data))}></button>`:`<i class="${inRange(k)?'':'out'}"></i>`)
   }
   const weeks=Math.ceil(cells.length/7);
   return `<div class="v34-tools">${picker('calendar','Año del calendario',years.map(x=>[x,x]))}
    <span class="v34-key">Menos <i></i><i class="lv1"></i><i class="lv2"></i><i class="lv3"></i><i class="lv4"></i> Más</span></div>
    <div class="v34-calendar"><div style="--weeks:${weeks}"><div class="v34-months">${months.join('')}</div>
    <aside><span>Lun</span><span>Mié</span><span>Vie</span><span>Dom</span></aside><div class="v34-days">${cells.join('')}</div></div></div>`+note('Pulsa un día coloreado para ver sus registros. La escala agrupa cuatro o más en el tono más intenso.')
 }
 function streak(rows){
  const days=[...new Set(rows.map(x=>x.day))].sort();
  let max=0,run=0,prev=0;
  for(const d of days){const t=Date.parse(d);run=t-prev===86400000?run+1:1;prev=t;max=Math.max(max,run)}
  return max
 }
 function activity(d){
   const items=d.events.filter(x=>s.channel==='all'||(s.channel==='episode')===!!x.episode);
   const days=group(items,x=>x.day),marathons=[...days].filter(([,xs])=>xs.length>=3).sort((a,b)=>b[1].length-a[1].length);
   const months=[...group(items,x=>x.day.slice(0,7))].reverse().map(([k,rows])=>({name:monthLabel(k),n:rows.length,rows}));
   const repeats=items.filter(x=>x.repeat),total=items.filter(x=>x.orderKnown).length;
   return `<div class="v34-tools">${d.type==='movie'?'':option('channel',[['all','Todo'],['general','Generales'],['episode','Capítulos']])}
   <button class="btn small outline" ${d.all&&s.channel==='all'?'data-34-log':pick(()=>logRows('Historial del período',items))}>Abrir historial</button></div>
   <div class="v34-insights">${[['Días activos',days.size,'con fecha'],['Mejor racha',streak(items),streak(items)===1?'día':'días seguidos'],['Maratones',marathons.length,'días con 3 o más registros']].map(([t,n,sub])=>`<div><small>${t}</small><b>${num(n)}</b><span>${sub}</span></div>`).join('')}</div>
   <div class="rv29-stat-grid">${section('Calendario de visualización',(globalThis.rvChronicle?.selector()||'')+calendar(items),wide)}
   ${section('Evolución de la actividad',plot(items,{title:'registros',open:x=>logRows(x.label,x.items)}),wide)}
   ${section('Actividad por mes',rankList(months,x=>unique(x.rows.map(r=>r.e)).length+' obras distintas',x=>pick(()=>logRows(x.name,x.rows))))}
   ${section('Repeticiones y maratones',lines(line('Registros con fecha',num(items.length))+link('Repeticiones',num(repeats.length),pick(()=>logRows('Repeticiones',repeats)))+line('Frecuencia',total?rv29Pct(repeats.length,total)+' %':'—')+(d.missing&&s.channel!=='episode'?line('Generales sin fecha',num(d.missing)):''))+
    note('La frecuencia compara registros cuyo orden se conoce. Volver a ver el mismo capítulo cuenta como repetición de ese capítulo.')+
    rankList(marathons.map(([k,rows])=>({name:rv210DateLabel(k),n:rows.length,rows})),x=>unique(x.rows.map(r=>r.e)).length+' obras distintas',x=>pick(()=>logRows(x.name,x.rows))))}</div>`
 }
 function collection(catalog,album,edition='',rarity=''){
   const designs=catalog.filter(x=>(!edition||String(x.exp)===edition)&&(rarity===''||String(x.r)===rarity));
   const index=new Map(designs.map(x=>[x.id,x]));
   const copies=album.wins.filter(w=>w.got&&index.has(w.id)).map(w=>({...w,c:index.get(w.id)}));
   const owned=group(copies,x=>x.id),first=[...owned.values()].map(xs=>xs[0]);
   const singles=[...owned.values()].filter(a=>a.length===1).length;
   const peak=copies.filter(w=>w.chain).sort((a,b)=>b.chain-a.chain)[0];
   const repeated=[...owned.values()].filter(a=>a.length>1).sort((a,b)=>b.length-a.length)[0];
   const known=copies.filter(x=>x.unlocked).map(w=>({...w,day:day(w.unlocked)})).sort((a,b)=>Date.parse(a.unlocked)-Date.parse(b.unlocked));
   const unknown=copies.length-known.length;
   const busiest=[...group(known,x=>x.day)].sort((a,b)=>b[1].length-a[1].length)[0];
   return {designs,copies,owned,singles,extra:copies.length-owned.size,peak,repeated,first,known,busiest,unknown}
 }
 function cards(){
   const album=rvCards.state(),editions=[...new Set(rvCatalog.map(x=>x.exp))].sort((a,b)=>a-b);
   const all=collection(rvCatalog,album,s.edition,s.rarity);
   const {designs,copies,owned,singles,extra,peak,repeated,first,known,busiest,unknown}=all;
   const ratio=designs.length?100*owned.size/designs.length:0;
   const bar=(title,items,color,key,val)=>{
     const n=items.filter(c=>owned.has(c.id)).length;
     return `<button data-34-switch="${key}" data-value="${val}" class="v34-rarity" style="--c:${color};--n:${items.length?100*n/items.length:0}%">
       <span>${esc(title)}</span><b>${n} / ${items.length}</b><i></i></button>`
   };
   const record=(t,w,n)=>w?link(t,w.c.name+' · '+n,`data-rc="detail" data-card="${w.id}"`):line(t,'—');
   const graph=(s.unit==='design'?first:copies).map(w=>({...w,day:day(s.series==='unlock'?w.unlocked:w.got)})).filter(x=>inRange(x.day));
   const open=x=>renderModal(x.label+' · '+x.items.length+' en este período',`<div class="v34-log">${[...group(x.items,w=>w.id)].map(([,a])=>`<button class="v34-event" data-rc="detail" data-card="${a[0].id}"><span>${esc(a[0].c.name)}</span><b>×${a.length}</b></button>`).join('')}</div>`);
   return `<div class="v34-tools">${picker('edition','Colección',[['','Todas'],...editions.map(id=>[id,'Edición '+id])])}
     ${picker('rarity','Rareza',[['','Todas'],...rvArt.names.map((n,i)=>[i,n])])}<button class="btn small outline" data-rc="album">Abrir álbum ›</button></div>
     ${hero('Progreso de la colección',owned.size,'de '+designs.length+' diseños',num(copies.length)+' ejemplares recogidos · '+num(rvCards.pending().length)+' pendientes en todo el álbum','Progreso',ratio.toLocaleString('es-CL',{maximumFractionDigits:1})+' %',editions.length===1?'1 colección':editions.length+' colecciones',ratio)}
     <div class="rv29-stat-grid">${section('Por colección',editions.filter(id=>!s.edition||+s.edition===id).map(id=>bar('Edición '+id,designs.filter(x=>x.exp===id),'#c69afa','edition',String(id)===s.edition?'':id)).join('')+
       lines(line('Diseños con una sola copia',num(singles))+line('Copias adicionales',num(extra))+line('Ejemplares sin fecha de desbloqueo',num(unknown))))}
     ${section('Por rareza',rvArt.names.map((n,r)=>s.rarity!==''&&r!==+s.rarity?'':bar(n,designs.filter(x=>x.r===r),rvArt.colors[r],'rarity',s.rarity===String(r)?'':r)).join(''))}
     ${section('Tu historia en el álbum',lines(record('Más repetido',repeated?.[0],'×'+repeated?.length)+record('Giros consecutivos',peak,'×'+peak?.chain)+
      record('Primer desbloqueo con fecha',known[0],rv210DateLabel(known[0]?.unlocked))+record('Último desbloqueo con fecha',known.at(-1),rv210DateLabel(known.at(-1)?.unlocked))+
      (busiest?link('Día con más desbloqueos',rv210DateLabel(busiest[0])+' · '+busiest[1].length,pick(()=>open({label:rv210DateLabel(busiest[0]),items:busiest[1]}))):line('Día con más desbloqueos','—')))+
      note('Los récords incluyen solo ejemplares recogidos. La racha de giros se registra desde la 2.34 y las repeticiones de la animación no suman.'),wide)}
     ${section('Evolución de tu colección',`<div class="v34-tools">${option('unit',[['design','Diseños'],['copies','Ejemplares']])}
     ${picker('series','Fecha',[['unlock','Desbloqueo'],['discover','Descubrimiento']])}${period()}</div>`+
     (invalid()?empty('Revisa el intervalo de fechas.'):plot(graph,{title:'acumulados',cumulative:true,open}))+
     note('El período se aplica a esta gráfica. Se acumulan las altas con fecha conocida dentro del intervalo. Pulsa una barra para consultar sus incorporaciones.'),wide)}
     </div>`
 }
 function invalid(){const [a,b]=bounds();return a&&b&&a>b}
 function renderPage(){
   rv29Stats.groups.clear();rv29Stats.serial=0;picks=[];
   const bar=`<nav class="v34-tabs" aria-label="Secciones de estadísticas">${Object.entries(tabs).map(([key,[label,icon]])=>`<button data-34-switch="tab" data-value="${key}" aria-pressed="${s.tab===key}">${svg(icon,17)}${label}</button>`).join('')}</nav>`;
   let body;
   if(s.tab==='history')body=rvChronicle.page();else if(s.tab==='cards')body=cards();
   else{
    const d=data();
    body=`<div class="v34-tools">${option('type',[['all','Todo'],['movie','Películas'],['tv','Series']])}${period()}</div>`+
    (invalid()?empty('La fecha de inicio debe ser anterior o igual al final.'):
    (!d.all&&s.tab!=='activity'?note('Se muestran las obras con actividad en ese período y sus datos actuales. Los gráficos históricos utilizan solo registros fechados.'):'')+
     ({summary,profile,scores,honor,activity}[s.tab])(d))
   }
   return `<div class="rv29-stats v34-stats">${bar}${body}</div>`
 }
 function route(){
  if(UI.page!=='estadisticas'||s.tab!=='profile')loading?.abort();
  if(UI.page!=='estadisticas'&&lastData){picks=[];lastData=null;rv29Stats.groups.clear()}
 }
 async function load(){
   if(loading)return;
   const controller=new AbortController();loading=controller;message='Consultando créditos…';render();
   try{
     const result=await P.fill(pool(data()),controller.signal,12,(n,total)=>{const el=$('[data-34-progress]');if(el)el.textContent='Consultando '+n+' / '+total});
     message=result.errors.length?'Se consultaron '+result.added+' obras. '+(result.errors[0].message.includes('token')?'Revisa el token de TMDB.':'Algunos créditos no están disponibles. Puedes reintentar.'):''
   }finally{
     loading=null;
     if(UI.page==='estadisticas'&&s.tab==='profile')render()
   }
 }
 document.addEventListener('change',ev=>{
   const field=ev.target,key=field.getAttribute?.('data-34-select');
   if(!key||UI.page!=='estadisticas'||!(key in s))return;
   if(!field.validity.valid||['month','year'].includes(key)&&!field.value){field.value=s[key];return}
   s[key]=field.value;
   if(['year','month','period','from','to'].includes(key))s.calendar='';
   render();
 });
 document.addEventListener('click',ev=>{
   if(UI.page!=='estadisticas')return;
   const b=ev.target.closest('.v34-stats button');if(!b)return;
   const key=b.getAttribute('data-34-switch'),v=b.dataset.value;
   if(key){
    if(key==='type'){rv29Stats.type=v;if(v==='movie')s.channel='all'}
    else s[key]=v;
    if(key==='tab'||key==='type'){message='';loading?.abort()}
    render();
    return;
   }
   if(b.hasAttribute('data-34-pick'))picks[+b.getAttribute('data-34-pick')]?.();
   else if(b.hasAttribute('data-34-load'))load();
   else if(b.hasAttribute('data-34-cancel'))loading?.abort();
   else if(b.hasAttribute('data-34-log'))rv210OpenViewings(rv29Stats.type);
 });
 return {render:renderPage,route,collection,data,streak,archive(){s.tab='history';setPage('estadisticas')}};
})();
globalThis.rv234Stats=rv234Stats;
globalThis.rv34Stats=true;
