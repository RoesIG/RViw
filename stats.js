/* RViw 2.9 — Estadísticas de la biblioteca. */
/* Statistics: read-only projections, no fabricated data or extra records. */
globalThis.rv32Charts=true;
const rv29Stats={type:'all',sort:'rating',groups:new Map(),serial:0};
const rv29Num=n=>Number(n).toLocaleString('es-ES');
const rv29Pct=(n,d)=>d?Math.round(n/d*100):0;
function rv29Data(){const entries=[...new Map(store.entries.filter(e=>rv29Stats.type==='all'||e.type===rv29Stats.type).map(e=>[e.id,e])).values()],watched=entries.filter(e=>e.watched),scores=watched.filter(hasScore),waiting=entries.filter(e=>e.pending&&!e.watched&&!rv233Views(e).length);return {entries,watched,scores,waiting};}
function rv29Register(label,rows,kind='entry'){const key=String(++rv29Stats.serial);rv29Stats.groups.set(key,{label,rows,kind});return key;}
function rv29Metric(label,value,icon,rows,sub='',kind='entry'){return `<button type="button" class="rv29-metric" ${rows?`data-rv29-stat="${rv29Register(label,rows,kind)}"`:'disabled'}><span class="rv29-metric-icon">${svg(icon,22)}</span><strong>${value}</strong><span>${esc(label)}</span>${sub?`<small>${esc(sub)}</small>`:''}</button>`;}
function rv29Section(title,body,extra=''){return `<section class="rv29-stat-section ${extra}"><h2>${esc(title)}</h2>${body}</section>`;}
const rv29Empty=(t='Aún no hay datos suficientes.')=>`<p class="rv29-empty">${esc(t)}</p>`;
function rv29Bar(label,rows,amount,max,color,caption,kind='entry'){return `<button type="button" class="rv29-stat-bar" data-rv29-stat="${rv29Register(label,rows,kind)}"><span class="rv29-bar-label"><strong>${esc(label)}</strong><small>${esc(caption||'')}</small></span><span class="rv29-bar-track"><i style="--w:${max?Math.min(100,amount/max*100):0}%;--bar:${color};${rv29Contrast(color)}"></i></span><b>${rv29Num(amount)}</b></button>`;}
function rv29PreferenceRows(rows,kind){const map=new Map();for(const e of rows){const vals=kind==='genre'?[...new Set((e.genres||[]).map(g=>String(g).trim()).filter(Boolean))]:/^\d{4}$/.test(e.year)?[Math.floor(+e.year/10)*10+'s']:[];for(const v of vals){if(!map.has(v))map.set(v,[]);map.get(v).push(e);}}return [...map].map(([name,items])=>({name,items,rated:items.filter(hasScore),avg:avgEntries(items)}));}
function rv29Preferences(watched,kind){const groups=rv29PreferenceRows(watched,kind);if(!groups.length)return rv29Empty(kind==='genre'?'No hay géneros registrados.':'No hay años registrados.');const sorted=groups.sort((a,b)=>rv29Stats.sort==='count'?b.items.length-a.items.length:(b.avg??-1)-(a.avg??-1)||b.rated.length-a.rated.length);return `<div class="rv29-pref-list">${sorted.map(g=>`<button class="rv29-pref" data-rv29-stat="${rv29Register(g.name,g.items)}"><div><strong>${esc(g.name)}</strong><small>${g.items.length} vistas · ${g.rated.length} valoradas</small></div><span class="rv29-pref-track"><i class="score-tone-${scoreTone(g.avg)}" style="--w:${(g.avg??0)*10}%"></i></span><b class="score-tone-${scoreTone(g.avg)}">${fmtAvg(g.avg)}</b></button>`).join('')}</div>`;}
function rv29Histogram(scores){if(!scores.length)return rv29Empty('Puntúa obras para descubrir tu distribución.');
 // Las aproximaciones fijadas como nota personal tienen su propia columna.
 const map=new Map(Array.from({length:21},(_,i)=>[i/2,[]]));
 for(const e of scores){
   const v=scoreValue(e);if(v===null)continue;
   if(!map.has(v))map.set(v,[]);
   map.get(v).push(e);
 }
 const bins=Array.from(map,([v,rows])=>({v,rows})).sort((a,b)=>a.v-b.v);
 const max=Math.max(...bins.map(b=>b.rows.length),1);return `<div class="rv29-histogram" style="grid-template-columns:repeat(${bins.length},minmax(12px,1fr));overflow-x:auto">${bins.map(b=>`<button class="rv29-hist-bin score-tone-${scoreTone(b.v)}" ${b.rows.length?`data-rv29-stat="${rv29Register('Nota '+decimal(b.v),b.rows)}"`:'disabled'} aria-label="Nota ${decimal(b.v)}: ${b.rows.length} ${b.rows.length===1?'obra':'obras'}"><span class="rv29-hist-count">${b.rows.length||''}</span><span class="rv29-hist-track"><i style="--h:${b.rows.length/max*100}%"></i></span><span class="rv29-hist-label">${b.v.toLocaleString('es-ES')}</span></button>`).join('')}</div><div class="rv29-hist-legend">${(bins.length>21?[['red','0–3,9'],['orange','4–6'],['yellow','6,1–7,4'],['green','7,5–8,6'],['lavender','8,7–9,4'],['pink','9,5–10']]:[['red','0–3,5'],['orange','4–6'],['yellow','6,5–7'],['green','7,5–8,5'],['lavender','9'],['pink','9,5–10']]).map(([c,l])=>`<span class="score-tone-${c}"><i></i>${l}</span>`).join('')}</div>`;}
function rv29ScoreSummary(scores){if(!scores.length)return rv29Empty();const ns=scores.map(e=>+e.rating).sort((a,b)=>a-b),mean=avgEntries(scores),med=(ns[Math.floor((ns.length-1)/2)]+ns[Math.ceil((ns.length-1)/2)])/2;const tenths=ns.some(v=>!Number.isInteger(v*2));const groups=[['Excelencia',scores.filter(e=>+e.rating===10),'#f2b5dc'],[tenths?'9–9,9':'9–9,5',scores.filter(e=>e.rating>=9&&e.rating<10),'#c5a8f0'],[tenths?'7,5–8,9':'7,5–8,5',scores.filter(e=>e.rating>=7.5&&e.rating<9),'#9bcea0'],[tenths?'6,5–7,4':'6,5–7',scores.filter(e=>e.rating>=6.5&&e.rating<7.5),'#dfc083'],[tenths?'4–6,4':'4–6',scores.filter(e=>e.rating>=4&&e.rating<6.5),'#e79b83'],['Menos de 4',scores.filter(e=>e.rating<4),'#e88592']];return `<div class="rv29-score-kpis"><div><span>Media</span><strong class="score-tone-${scoreTone(mean)}">${fmtAvg(mean)}</strong></div><div><span>Mediana</span><strong class="score-tone-${scoreTone(med)}">${fmtAvg(med)}</strong></div><div><span>Nota más baja</span><strong class="score-tone-${scoreTone(ns[0])}">${fmtAvg(ns[0])}</strong></div></div><div class="rv29-stack">${groups.filter(g=>g[1].length).map(([n,r,c])=>`<button class="score-tone-${scoreTone(avgEntries(r))}" style="--share:${r.length};--bar:var(--score-color,${c})" data-rv29-stat="${rv29Register(n,r)}" title="${esc(n)}: ${r.length}"></button>`).join('')}</div><div class="rv29-score-groups">${groups.map(([n,r,c])=>`<button class="score-tone-${scoreTone(avgEntries(r))}" data-rv29-stat="${rv29Register(n,r)}"><i style="background:var(--score-color,${c})"></i><span>${n}</span><b>${r.length}</b><small>${rv29Pct(r.length,scores.length)}%</small></button>`).join('')}</div>`;}
// RViw 2.29 · Consultas de solo lectura sobre la vista en curso.
function rv229Analysis(watched,scores,entries=watched){
  // Cada ficha aparece una vez en rv29Data, aunque esté en varias colecciones.
  const active=[],finals=[],recorded=[],without=[],compared=[],featured=[],merits=[],both=[];
  let vis=0;
  const characters=new Set((store.characters||[]).map(c=>c.id));
  for(const e of scores){
    const prior=rv225StoredRating(e.firstImpressionRating);
    const provisional=e.firstImpression===true&&prior===null;
    (provisional?active:finals).push(e);
    (provisional||prior!==null?recorded:without).push(e);
    if(prior!==null)compared.push(e);
    const hasCast=(e.featuredCharacters||[]).some(id=>characters.has(id));
    const hasMerits=orderedMerits(e).length>0;
    if(hasCast)featured.push(e);
    if(hasMerits)merits.push(e);
    if(hasCast&&hasMerits)both.push(e);
    vis+=Number(e.badges)||0;
  }
  // Las marcas automáticas solo cuentan en el estado de las primeras impresiones.
  for(const e of entries){
    if(e.firstImpression===true&&rv225StoredRating(e.firstImpressionRating)===null&&rv231Auto(e)!==null){
      active.push(e);recorded.push(e);
    }
  }
  compared.sort((a,b)=>Math.abs(rv229Delta(b))-Math.abs(rv229Delta(a))||a.title.localeCompare(b.title,'es'));
  const up=[],same=[],down=[];
  for(const e of compared){
    const delta=rv229Delta(e);
    (delta>0?up:delta<0?down:same).push(e);
  }
  const revisited=watched.filter(e=>rv210ViewingCount(e)>1)
    .sort((a,b)=>rv210ViewingCount(b)-rv210ViewingCount(a)||a.title.localeCompare(b.title,'es'));
  const logged=watched.filter(e=>rv210ViewingCount(e)>0);
  return {active,finals,recorded,without,compared,up,down,scores,featured,merits,both,revisited,logged,
    visMean:scores.length?vis/scores.length:null,
    changed:compared.filter(e=>rv229Delta(e)!==0),same};
}
function rv229Delta(e){
  const initial=rv225StoredRating(e.firstImpressionRating);
  return initial===null||!hasScore(e)?null:Math.round((Number(e.rating)-initial)*1e6)/1e6;
}
function rv229Signed(n){
  return (n>0?'+':n<0?'−':'')+Math.abs(n).toLocaleString('es-ES',{maximumFractionDigits:2});
}
function rv229Split(rows){
  const movies=rows.filter(e=>e.type==='movie').length,series=rows.length-movies;
  return `${rv29Num(movies)} ${movies===1?'película':'películas'} · ${rv29Num(series)} ${series===1?'serie':'series'}`;
}
function rv229CountLink(label,rows,extra='',kind='entry'){
  return `<button type="button" class="rv229-line" ${rows.length?`data-rv29-stat="${rv29Register(label,rows,kind)}"`:'disabled'}><span>${esc(label)}</span><b>${rv29Num(rows.length)}</b>${extra?`<small>${esc(extra)}</small>`:''}</button>`;
}
function rv229StatusCard(label,rows,total,mark,cls){
  const pct=total?rv29Pct(rows.length,total)+'%':'—';
  return `<button type="button" class="rv229-status ${cls}" ${rows.length?`data-rv29-stat="${rv29Register(label,rows,'status')}"`:'disabled'}>
    <span class="rv229-status-label">${mark}${esc(label)}</span>
    <span class="rv229-figure"><strong>${rv29Num(rows.length)}</strong><small>${pct}</small></span>
    ${rv29Stats.type==='all'?`<small>${rv229Split(rows)}</small>`:''}
  </button>`;
}
function rv229Status(a){
  const n=a.active.length+a.finals.length;
  const caption=rows=>n?`${rv29Pct(rows.length,n)}%`:'—';
  return `<div class="rv229-status-grid">
    ${rv229StatusCard('Primeras impresiones activas',a.active,n,rv225ImpressionGlyph(),'rv229-provisional')}
    ${rv229StatusCard('Notas definitivas',a.finals,n,svg('check',18),'rv229-final')}
  </div>
  <div class="rv229-lines">
    ${rv229CountLink('Con primera impresión registrada',a.recorded,caption(a.recorded),'status')}
    ${rv229CountLink('Sin primera impresión registrada',a.without,caption(a.without),'status')}
  </div>
  <p class="rv29-stat-note">${n?'El registro incluye las primeras impresiones activas y las que ya consolidaste.':'Las notas aparecerán aquí cuando valores una obra.'}</p>`;
}
function rv229ScoreShift(e){
  const n=rv229Delta(e);
  if(n===null)return '';
  const old=rv225StoredRating(e.firstImpressionRating);
  return `<span class="rv229-shift" aria-label="Primera impresión ${decimal(old)}, nota actual ${fmtScore(e)}, diferencia ${rv229Signed(n)}">
    <span class="score-tone-${scoreTone(old)}">${decimal(old)}</span><span aria-hidden="true">→</span><b class="score-tone-${scoreTone(e.rating)}">${fmtScore(e)}</b>
    <em class="${n>0?'rv229-up':n<0?'rv229-down':'rv229-even'}">${rv229Signed(n)}</em></span>`;
}
function rv229Changes(a){
  const n=a.compared.length;
  if(!n)return `<div class="rv229-empty">${rv225ImpressionGlyph()}<p>Al consolidar tu primera impresión podrás comparar la nota inicial con la actual.</p></div>`;
  const segments=[['Subieron',a.up,'rv229-up','↗'],['Se mantuvieron',a.same,'rv229-even','＝'],['Bajaron',a.down,'rv229-down','↘']];
  const button=(title,items,cls,icon)=>`<button type="button" class="${cls}" ${items.length?`data-rv29-stat="${rv29Register(title,items,'compare')}"`:'disabled'}>
    <span><i aria-hidden="true">${icon}</i>${rv29Num(items.length)}</span><small>${title}</small></button>`;
  const first=a.changed[0];
  return `<div class="rv229-changes">
    <div class="rv229-outcomes">${segments.map(s=>button(...s)).join('')}</div>
    ${first?`<div class="rv229-biggest">
      <span>Mayor cambio</span>
      <button type="button" data-action="open-entry" data-id="${esc(first.id)}">
        <span class="rv29-result-art">${poster(first)}</span><strong>${esc(first.title)}</strong>${rv229ScoreShift(first)}
      </button></div>`:'<p class="rv29-stat-note">Todas las notas comparadas coinciden con su primera impresión.</p>'}
    <button type="button" class="rv229-all" data-rv29-stat="${rv29Register('Primera impresión y nota actual',a.compared,'compare')}">Ver ${n===1?'la comparación':`las ${rv29Num(n)} comparaciones`}${svg('arrow',15)}</button>
  </div>`;
}
function rv229Coverage(a){
  const n=a.scores.length;
  const rows=[['Con personajes destacados',a.featured],['Con méritos',a.merits],['Con ambos',a.both]];
  const caption=n===1?'1 obra valorada':`${rv29Num(n)} obras valoradas`;
  return `<div class="rv229-coverage"><h3>Reconocimientos en ${caption}</h3>
    <div class="rv229-lines">${rows.map(([label,items])=>rv229CountLink(label,items,n?`${rv29Pct(items.length,n)}%`:'—')).join('')}</div></div>`;
}
function rv229People(chars){
  const withVis=chars.filter(p=>p.vis>0),sublime=chars.filter(p=>p.sublime>0),stars=chars.filter(p=>p.star);
  return `<div class="rv229-people"><h3>Top de personajes</h3><div class="rv229-lines">
    ${rv229CountLink('Con Vis',withVis,'','character')}
    ${rv229CountLink('Con Vis sublimes',sublime,'','character')}
    ${rv229CountLink('Con estrella',stars,'','character')}
  </div></div>`;
}
function rv29Recognition(watched,a){
  const works=watched.filter(e=>Number(e.badges)>0),merits=new Map(),awarded=[];
  for(const e of watched){
    const list=orderedMerits(e);
    if(list.length)awarded.push(e);
    const seen=new Set();
    for(const m of list){
      const key=m.distinctionId||m.key;
      if(seen.has(key))continue;
      seen.add(key);
      if(!merits.has(key))merits.set(key,{name:m.name,color:m.color,rows:[]});
      merits.get(key).rows.push(e);
    }
  }
  const sorted=[...merits.values()].sort((a,b)=>b.rows.length-a.rows.length||a.name.localeCompare(b.name,'es'));
  const unit=rv29Stats.type==='movie'?'película':rv29Stats.type==='tv'?'serie':'obra';
  const mean=a.visMean===null?'—':a.visMean.toLocaleString('es-ES',{minimumFractionDigits:1,maximumFractionDigits:2});
  return `<div class="rv29-mini-metrics rv229-vis-summary">
    ${rv29Metric('Vis de obras',rv29Num(works.reduce((s,e)=>s+Number(e.badges),0)),'vis',works,'','vis')}
    ${rv29Metric('Obras con méritos',rv29Num(awarded.length),'star',awarded)}
    ${rv29Metric('Promedio de Vis',mean,'chart',a.scores.length?a.scores:null,`Por ${unit} valorada`,'vis')}
  </div>
  ${rv229Coverage(a)}
  ${sorted.length?`<div class="rv29-pref-list">${sorted.map(g=>rv29Bar(g.name,g.rows,g.rows.length,sorted[0].rows.length,g.color||'#c5a8f0','obras')).join('')}</div>`:rv29Empty('Todavía no hay méritos en estas obras.')}`;
}

function rv29People(){const ids=rvHonorIdentities(),chars=ids.charPieces,actors=ids.actorPieces;let classic=0,sublime=0;for(const p of chars){for(const v of p.effective||[]){const c=rvCounts(v);classic+=c.classic;sublime+=c.sublime;}}const stars=[...chars,...actors].filter(p=>p.star);const sub=chars.filter(p=>(p.effective||[]).some(v=>rvCounts(v).sublime>0));return `<div class="rv29-mini-metrics rv29-people-metrics">${rv29Metric('Personajes',rv29Num(chars.length),'drama',chars,'','person')}${rv29Metric('Intérpretes',rv29Num(actors.length),'drama',actors,'','person')}${rv29Metric('Vis clásicos',rv29Num(classic),'vis',chars.filter(p=>(p.effective||[]).some(v=>rvCounts(v).classic>0)),'','person')}${rv29Metric('Vis sublimes',rv29Num(sublime),'vis',sub,'','person')}${rv29Metric('Identidades con estrella',rv29Num(stars.length),'star',stars,'','person')}${rv29Metric('Distinciones personalizadas',rv29Num(rvDistCatalog().length),'award',null)}</div><p class="rv29-stat-note">Los totales de Vis corresponden a las interpretaciones. Cada personaje cuenta una vez por categoría en el Top.</p>${rv229People(chars)}`;}
function rv29Activity(watched){const map=new Map();for(const e of watched){const dates=rv210ViewingDates(e);for(const date of dates){if(!/^\d{4}-\d{2}/.test(date))continue;const m=date.slice(0,7);if(!map.has(m))map.set(m,{count:0,rows:[]});const a=map.get(m);a.count++;if(!a.rows.some(x=>x.id===e.id))a.rows.push(e);}}const months=[...map].sort((a,b)=>b[0].localeCompare(a[0])).slice(0,12).reverse();const max=Math.max(1,...months.map(x=>x[1].count));return months.length?`<div class="rv29-activity">${months.map(([m,a])=>rv29Bar(new Date(m+'-15T12:00:00').toLocaleDateString('es-ES',{month:'short',year:'numeric'}),a.rows,a.count,max,'#bca0ed','reproducciones registradas')).join('')}</div><p class="rv29-stat-note">Fechas registradas en RViw, no fechas históricas inferidas.</p>`:rv29Empty('No hay fechas de reproducción registradas.');}

function rv231StatsData(entries){
 const items=[],parts=[],scores=[];
 for(const e of entries){
   if(e.type!=='tv')continue;
   const series=rv231Series(e);
   if(series.average!==null)items.push({e,series});
   for(const s of series.seasons){
     parts.push({id:e.id,title:e.title,poster:e.poster,posterView:e.posterView,type:'tv',season:s});
     for(const note of Object.values(s.notes))if(hasScore(note))scores.push(note.rating);
   }
 }
 const rated=parts.filter(x=>x.season.effective!==null),manual=rated.filter(x=>!x.season.derived);
 return {items,parts,rated,manual,scores};
}
function rv29SeasonStats(data){
 const {items,parts,rated,manual,scores}=data;
 const avg=rv231Mean(rated.map(x=>x.season.effective)),mean=rv231Mean(scores);
 const active=parts.filter(x=>x.season.firstImpression),historic=parts.filter(x=>x.season.initial!==null);
 const list=[...items].sort((a,b)=>b.series.average-a.series.average||a.e.title.localeCompare(b.e.title,'es'));
 return `<div class="rv29-score-kpis">
   <div><span>Media de temporadas</span><strong class="score-tone-${scoreTone(avg)}">${rv231Short(avg)}</strong></div>
   <div><span>Capítulos puntuados</span><strong>${rv29Num(scores.length)}</strong></div>
   <div><span>Media de capítulos</span><strong class="score-tone-${scoreTone(mean)}">${rv231Short(mean)}</strong></div>
  </div>
  <div class="rv229-lines">
   ${rv229CountLink('Series con nota de temporada',items.map(x=>x.e))}
   ${rv229CountLink('Temporadas con nota manual',manual,'','season')}
   ${rv229CountLink('Temporadas con promedio automático',rated.filter(x=>x.season.derived),'','season')}
   ${rv229CountLink('Primera impresión de temporada activa',active,'','season')}
   ${rv229CountLink('Primera impresión de temporada consolidada',historic,'','season')}
  </div>
  ${list.length?`<div class="rv29-season-table"><div><span>Serie</span><span>General</span><span>Temporadas</span></div>
   ${list.map(({e,series})=>`<button type="button" data-action="open-entry" data-id="${esc(e.id)}"><strong>${esc(e.title)}${series.count?`<small class="rv231-stat-count">${series.count} ${series.count===1?'capítulo':'capítulos'} · <span class="id32-note score-tone-${scoreTone(series.episodes)}">${rv231Short(series.episodes)}</span></small>`:''}</strong><b class="score-tone-${scoreTone(e.rating)}">${hasScore(e)?fmtScore(e):'—'}</b><b class="score-tone-${scoreTone(series.average)}">${rv231Short(series.average)}</b></button>`).join('')}</div>`:rv29Empty('Todavía no hay notas de temporada.')}
  <p class="rv29-stat-note">Cada temporada aporta su nota manual o la media de sus capítulos. Solo las notas generales cuentan como valoraciones de obras.</p>`;
}

function rv29TypeComparison(watched){const rows=[['Películas','movie'],['Series','tv']].map(([n,t])=>{const items=watched.filter(e=>e.type===t),rated=items.filter(hasScore);return {n,items,rated,avg:avgEntries(rated),vis:items.reduce((a,e)=>a+(Number(e.badges)||0),0)};});return `<div class="rv29-comparison">${rows.map(x=>`<button data-rv29-stat="${rv29Register(x.n,x.items)}"><strong>${x.n}</strong><span class="score-tone-${scoreTone(x.avg)}">${fmtAvg(x.avg)}</span><span class="rv29-pref-track"><i class="score-tone-${scoreTone(x.avg)}" style="--w:${(x.avg??0)*10}%"></i></span><small>${x.rated.length} valoradas · ${x.vis} Vis</small></button>`).join('')}</div>`;}
function rv29Statistics(){rv29Stats.groups.clear();rv29Stats.serial=0;const {entries,watched,scores,waiting}=rv29Data(),a=rv229Analysis(watched,scores,entries),movies=watched.filter(e=>e.type==='movie'),tv=watched.filter(e=>e.type==='tv'),perfect=scores.filter(e=>Number(e.rating)===10),series=rv231StatsData(entries),known=movies.filter(e=>Number(e.runtime)>0),minutes=known.reduce((a,e)=>a+Number(e.runtime),0);const avg=avgEntries(scores),count=entries.length,membership=new Map();for(const c of store.collections)for(const id of new Set(c.slots.map(s=>s.entryId).filter(Boolean)))membership.set(id,(membership.get(id)||0)+1);return `<div class="rv29-stats"><header class="rv29-stat-hero"><div><span class="eyebrow">RViw · Biblioteca personal</span><h2>Tu mirada al cine y las series</h2><div class="rv29-hero-count"><strong>${rv29Num(watched.length)}</strong><span>obras vistas</span></div><div class="rv29-hero-track"><i style="--w:${rv29Pct(scores.length,watched.length)}%"></i></div><small>${scores.length} valoradas de ${watched.length} vistas</small></div><div class="rv29-hero-orbit score-tone-${scoreTone(avg)}"><svg viewBox="0 0 180 180" aria-hidden="true"><circle cx="90" cy="90" r="76" stroke="#ffffff12" fill="none" stroke-width="5"/><circle class="rv29-hero-ring" cx="90" cy="90" r="76" stroke="currentColor" fill="none" stroke-width="5" stroke-linecap="round" pathLength="100" stroke-dasharray="${(avg??0)*10} 100" transform="rotate(-90 90 90)"/></svg><div><span>Nota media</span><strong>${fmtAvg(avg)}</strong><small>${scores.length} valoraciones</small></div></div></header><div class="rv29-stat-toolbar"><div class="rv29-stat-tabs" role="group" aria-label="Tipo de obra">${[['all','Todo'],['movie','Películas'],['tv','Series']].map(([id,n])=>`<button data-rv29-type="${id}" aria-pressed="${rv29Stats.type===id}">${n}</button>`).join('')}</div><span>${rv29Num(count)} fichas en esta vista</span></div><div class="rv29-metrics">${rv29Metric('Películas vistas',rv29Num(movies.length),'film',movies)}${rv29Metric('Series vistas',rv29Num(tv.length),'tv',tv)}${rv29Metric('Pendientes',rv29Num(waiting.length),'clock',waiting)}${rv29Metric('Notas perfectas',rv29Num(perfect.length),'star',perfect,`${rv29Pct(perfect.length,scores.length)}% de valoradas`)}${rv29Metric('Temporadas puntuadas',rv29Num(series.rated.length),'layers',series.rated,`${series.parts.length} temporadas registradas`,'season')}${rv29Metric('Duración de películas',minutes?`${rv29Num(Math.round(minutes/60))} h`:'—','clock',known,`${known.length} con duración · una vez cada una`)}</div><div class="rv29-stat-grid">
  ${rv29Section('Estado de las valoraciones',rv229Status(a),'rv229-state')}
  ${rv29Section('Cambios desde la primera impresión',rv229Changes(a),'rv229-history')}
  ${rv29Section('Distribución de valoraciones',rv29Histogram(scores),'rv29-stat-wide')}${rv29Section('Tus valoraciones',rv29ScoreSummary(scores))}${rv29Section('Biblioteca y colecciones',`<div class="rv29-summary-lines">${[['Fichas guardadas',entries],['Vistas sin nota',watched.filter(e=>!hasScore(e))],['Obras fuera de colecciones',entries.filter(e=>!membership.has(e.id))],['Obras en varias colecciones',entries.filter(e=>(membership.get(e.id)||0)>1)]].map(([n,r])=>`<button data-rv29-stat="${rv29Register(n,r)}"><span>${n}</span><b>${r.length}</b></button>`).join('')}<div><span>Colecciones en la biblioteca</span><b>${store.collections.length}</b></div>${rv229CountLink('Con reproducción registrada',a.logged,'','viewings')}${rv229CountLink(rv29Stats.type==='movie'?'Películas revisitadas':rv29Stats.type==='tv'?'Series revisitadas':'Obras revisitadas',a.revisited,'','viewings')}<button data-rv210-viewings><span>Reproducciones registradas</span><b>${rv29Num(entries.reduce((s,e)=>s+rv210ViewingCount(e),0))}</b></button>${entries.some(e=>rv233Views(e).length)?`<button data-rv210-viewings><span>Visualizaciones de capítulos</span><b>${rv29Num(entries.reduce((s,e)=>s+rv233Views(e).length,0))}</b></button>`:''}</div>`)}<div class="rv29-stat-pref-head"><h2>Tus preferencias</h2><label>Ordenar por <select data-rv29-stat-sort><option value="rating" ${rv29Stats.sort==='rating'?'selected':''}>Nota media</option><option value="count" ${rv29Stats.sort==='count'?'selected':''}>Cantidad vista</option></select></label></div>${rv29Section('Géneros',rv29Preferences(watched,'genre'))}${rv29Section('Décadas de estreno',rv29Preferences(watched,'decade'))}${rv29Stats.type==='all'?rv29Section('Películas y series',rv29TypeComparison(watched)):''}${rv29Stats.type!=='movie'?rv29Section('Temporadas y capítulos',rv29SeasonStats(series)):''}${rv29Section('Reconocimientos de obras',rv29Recognition(watched,a))}${rv29Section('Actividad registrada',rv29Activity(watched))}${rv29Section('Personajes e intérpretes · biblioteca completa',rv29People(),'rv29-stat-wide')}</div></div>`;}
function rv229Result(x,kind){
  let detail='',meta='',action='open-entry',name=x.title,photo=x;
  if(kind==='season'){
    const r=x.season;
    name=`${x.title} · T${r.number}`;
    meta=[r.derived?(r.firstImpression?'Promedio · Primera impresión':'Promedio'):r.firstImpression?'Primera impresión':r.initial!==null?'Consolidada':'Nota manual',r.count?`${r.count} ${r.count===1?'capítulo':'capítulos'}`:''].filter(Boolean).join(' · ');
    detail=r.initial!==null&&r.rating!==null?rv229ScoreShift({rating:r.rating,firstImpressionRating:r.initial}):`<b class="score-tone-${scoreTone(r.effective)}">${r.derived?rv231Short(r.effective):r.rating===null?'—':decimal(r.rating)}</b>`;
  }else if(kind==='person'||kind==='character'){
    name=x.name;photo=x.photo;action=x.kind==='actor'?'rv-actor-open':'open-character';
    const role=kind==='character',levels=role?null:x.effective;
    const total=field=>levels?levels.reduce((n,v)=>n+rvCounts(v)[field],0):x[field]||0;
    meta=x.sub||'';
    detail=`${role&&x.star?'★ · ':''}${total('classic')} clásicos · ${total('sublime')} sublimes`;
  }else{
    const isCompared=rv225StoredRating(x.firstImpressionRating)!==null;
    if(['compare','status','viewings','vis'].includes(kind))meta=[kindText(x.type),x.year].filter(Boolean).join(' · ');
    if(kind==='status')meta+=' · '+(isCompared?'Consolidada':x.firstImpression?'Primera impresión activa':'Definitiva');
    if(kind==='compare'||(isCompared&&kind==='status'))detail=rv229ScoreShift(x);
    else if(kind==='viewings'){
      const count=rv210ViewingCount(x);
      detail=`${rv29Num(count)} ${count===1?'reproducción':'reproducciones'}`;
    }else if(kind==='vis')detail=`${rv29Num(Number(x.badges)||0)} Vis`;
    else if(rv231Auto(x)!==null)detail=`<b class="score-tone-${scoreTone(rv231Rounded(rv231Auto(x)))}">${rv231Short(rv231Auto(x))}</b> · Promedio`;
    else detail=`<b class="score-tone-${scoreTone(x.rating)}">${hasScore(x)?fmtScore(x):'Sin nota'}</b>`;
  }
  return `<button type="button" class="rv29-result" data-rv29-result="${esc(name.toLocaleLowerCase('es'))}" data-action="${action}" data-id="${esc(x.id)}">
    <span class="rv29-result-art">${poster(photo)}</span>
    <span class="rv229-result-title"><strong>${esc(name)}</strong>${meta?`<small>${esc(meta)}</small>`:''}</span>
    <span class="rv229-result-detail">${detail}</span>
  </button>`;
}
function rv29StatsOpen(key){
  const group=rv29Stats.groups.get(key);if(!group)return;
  const {label,rows,kind}=group;
  let list=rows;
  if(kind==='entry'||kind==='status')list=entrySort(rows,'rated');
  if(kind==='vis')list=[...rows].sort((a,b)=>(b.badges||0)-(a.badges||0)||a.title.localeCompare(b.title,'es'));
  if(kind==='character')list=[...rows].sort((a,b)=>b.vis-a.vis||a.name.localeCompare(b.name,'es'));
  const note=kind==='compare'?'Nota inicial → actual · Ordenadas por la magnitud del cambio':kind==='status'&&rows.some(e=>rv225StoredRating(e.firstImpressionRating)!==null)?'Las notas con flecha muestran la primera impresión y la nota actual.':'';
  renderModal(label,`<div class="rv29-stat-results">
    <input type="search" class="rv29-result-search" data-rv29-result-search placeholder="Buscar en ${list.length} resultados" aria-label="Filtrar resultados">
    ${note?`<p class="rv29-stat-note">${note}</p>`:''}
    <div class="rv29-result-list">${list.map(x=>rv229Result(x,kind)).join('')||rv29Empty('No hay obras o personas en este grupo.')}</div>
    <p class="rv29-empty" data-rv229-no-match hidden>Sin coincidencias.</p>
  </div>`,{size:'wide'});
}
function rv229Search(e){
  if(!e.target.matches('[data-rv29-result-search]'))return;
  const q=e.target.value.trim().toLocaleLowerCase('es');
  let shown=0;
  for(const row of $$('[data-rv29-result]')){
    row.hidden=!row.dataset.rv29Result.includes(q);
    if(!row.hidden)shown++;
  }
  const empty=$('[data-rv229-no-match]');
  if(empty)empty.hidden=!!shown||!q;
}

document.addEventListener('click',e=>{const b=e.target.closest('[data-rv29-type],[data-rv29-stat]');if(!b||UI.page!=='estadisticas')return;if(b.dataset.rv29Type){rv29Stats.type=b.dataset.rv29Type;render();}else if(b.dataset.rv29Stat)rv29StatsOpen(b.dataset.rv29Stat);});
document.addEventListener('change',e=>{if(e.target.matches('[data-rv29-stat-sort]')){rv29Stats.sort=e.target.value;render();}});
document.addEventListener('input',rv229Search);

/* 2.10 — corrección de reproducciones, sin inventar fechas ni tocar valoraciones. */
// 2.33 · Historial por fecha y correcciones del contador general por obra.
const rv210Viewings={type:'all',mode:'time',query:'',busy:false,limit:60};
function rv210ViewingRows(){
 const {type,query}=rv210Viewings,term=normTitle(query);
 return store.entries.filter(e=>(type==='all'||e.type===type)&&(rv210ViewingCount(e)>0||rv233Views(e).length)&&(!term||normTitle(e.title).includes(term)));
}
function rv233Timeline(entries){
 const out=[];
 for(const e of entries){
   rv210ViewingDates(e).forEach((at,index)=>out.push({e,at,index}));
   rv233Views(e).forEach((v,index)=>out.push({e,...v,index}));
 }
 return out.sort((a,b)=>Date.parse(b.at)-Date.parse(a.at)||b.index-a.index);
}
function rv233HistoryTitle(e,sub){
 return `<button type="button" class="rv210-log-work" data-action="open-entry" data-id="${esc(e.id)}">
   <span class="rv29-result-art">${poster(e)}</span><span><strong>${esc(e.title)}</strong><small>${sub}</small></span></button>`;
}
function rv233DateButton(e,at,index,episode=false){
 return `<button type="button" class="square-btn" ${episode?'data-rv233-delete':'data-rv210-date'}="${index}" data-id="${esc(e.id)}" data-time="${esc(at)}" aria-label="Eliminar registro de ${esc(e.title)} del ${esc(rv210DateLabel(at))}" title="Quitar este registro">×</button>`;
}
function rv233HistoryEntry(e){
 const dates=rv210ViewingDates(e),n=rv210ViewingCount(e),undated=n-dates.length,views=rv233Views(e).length;
 const details=dates.map((d,i)=>`<div><span>${esc(rv210DateLabel(d))} ${esc(rv233Time(d))}${globalThis.rvAlbum?.record(e,d)||''}</span>${rv233DateButton(e,d,i)}</div>`).reverse().join('');
 const subtitle=kindText(e.type)+(e.year?' · '+esc(e.year):'')+(views?' · '+rv29Num(views)+' '+(views===1?'visualización de capítulo':'visualizaciones de capítulos'):'');
 return `<article class="rv210-log-row" data-rv210-log-row="${esc(e.id)}">
   ${rv233HistoryTitle(e,subtitle)}
   ${e.type==='tv'&&globalThis.rv34?`<span class="rv34-log">${rv34.compute(e).summary}</span>`:`<div class="rv210-log-counter">
    <button type="button" class="square-btn" data-rv210-adjust="-1" data-id="${esc(e.id)}" ${n?'':'disabled'} aria-label="Restar reproducción general a ${esc(e.title)}" title="Restar un registro sin fecha o el más antiguo">−</button>
    <b aria-label="Reproducciones generales">${n}</b>
    <button type="button" class="square-btn" data-rv210-adjust="1" data-id="${esc(e.id)}" aria-label="Sumar reproducción general a ${esc(e.title)}" title="Corregir el contador sin añadir una fecha">+</button>
   </div>`}${n?`<details class="rv210-log-dates"><summary>Registros generales${undated?` · ${undated} sin fecha`:''}</summary>${details}${undated?`<small>${undated} sin fecha.</small>`:''}</details>`:''}</article>`;
}
function rv233HistoryItem(item,previous){
 const {e,at,index,episode}=item;
 const day=rv210DateLabel(at);
 const time=rv233Time(at);
 const sub=episode?rv233EpisodeLabel(item):e.type==='tv'?'Serie · Reproducción general':'Película';
 return `${!previous||rv210DateLabel(previous.at)!==day?`<h4 class="rv233-day">${esc(day)}</h4>`:''}
 <article class="rv210-log-row rv233-event" data-rv210-log-row="${esc(e.id)}">
  ${rv233HistoryTitle(e,esc(sub)+(episode?'':globalThis.rvAlbum?.record(e,at)||''))}
  <time datetime="${esc(at)}">${time||'—'}</time>${rv233DateButton(e,at,index,!!episode)}</article>`;
}
function rv210ViewingsList(entries=rv210ViewingRows()){
 const {mode,query,limit}=rv210Viewings,term=normTitle(query);
 let rows=entries;
 if(mode==='time')rows=rv233Timeline(rows);
 else rows=rows.map(e=>({e,t:Date.parse(latestViewing(e))||0})).sort((a,b)=>b.t-a.t||a.e.title.localeCompare(b.e.title,'es')).map(x=>x.e);
 if(!rows.length)return rv29Empty(term?'Sin coincidencias.':mode==='time'?'Todavía no hay visualizaciones con fecha.':'Todavía no hay reproducciones.');
 const list=rows.slice(0,limit);
 return list.map((x,i)=>mode==='time'?rv233HistoryItem(x,list[i-1]):rv233HistoryEntry(x)).join('')+
    (rows.length>limit?`<button type="button" class="btn small outline" data-rv233-more>Mostrar más · ${rv29Num(rows.length-limit)} restantes</button>`:'');
}
function rv233LogHeader(entries){
 const n=entries.reduce((s,e)=>s+rv210ViewingCount(e),0),episodes=entries.reduce((s,e)=>s+rv233Views(e).length,0);
 return `<strong data-rv210-log-total>${!n&&episodes?'Historial':rv29Num(n)} ${!n&&episodes?'':n===1?'reproducción general':'reproducciones generales'}</strong>${episodes?`<span>${rv29Num(episodes)} ${episodes===1?'visualización de capítulo':'visualizaciones de capítulos'}</span>`:''}
  <small>${rv210Viewings.mode==='time'?'Las entradas sin fecha se conservan en «Por obra».':'Usa + y − para corregir películas. En series, abre la ficha o consulta los capítulos en «Por fecha».'}</small>`;
}
function rv233SyncLog(){
 const root=$('.rv210-log');if(!root)return;
 const entries=rv210ViewingRows();
 $('.rv210-log-top',root).innerHTML=rv233LogHeader(entries);
 $('.rv210-log-list',root).innerHTML=rv210ViewingsList(entries);
 $$('[data-rv233-mode]',root).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.rv233Mode===rv210Viewings.mode)));
}
function rv210OpenViewings(type='all',datedOnly=false){
 if(rv210Viewings.busy)return;
 Object.assign(rv210Viewings,{type,query:'',limit:60,mode:'time'});
 if(!datedOnly&&!rv210ViewingRows().some(e=>latestViewing(e)))rv210Viewings.mode='work';
 renderModal('Historial',`<div class="rv210-log"><div class="rv233-log-actions">
   <div role="group" aria-label="Organizar historial"><button type="button" data-rv233-mode="time">Por fecha</button><button type="button" data-rv233-mode="work">Por obra</button></div>
   <input type="search" class="rv29-result-search" data-rv210-log-search placeholder="Buscar película o serie…" aria-label="Buscar reproducciones"></div>
   <div class="rv210-log-top"></div><div class="rv210-log-list"></div></div>`,{size:'wide'});
 rv233SyncLog();
}
document.addEventListener('input',ev=>{
 if(ev.target.matches('[data-rv210-log-search]')){
  rv210Viewings.query=ev.target.value;rv210Viewings.limit=60;
  rv233SyncLog();
 }
});
document.addEventListener('click',async ev=>{
 if(rv210Viewings.busy)return;
 if(ev.target.closest('[data-rv210-viewings]')&&UI.page==='estadisticas'){rv210OpenViewings(rv29Stats.type);return}
 const b=ev.target.closest('.rv210-log button');if(!b||b.disabled)return;
 if(b.dataset.rv233Mode){rv210Viewings.mode=b.dataset.rv233Mode;rv210Viewings.limit=60;rv233SyncLog();return}
 if(b.hasAttribute('data-rv233-more')){rv210Viewings.limit+=60;rv233SyncLog();return}
 if(!b.matches('[data-rv210-adjust],[data-rv210-date],[data-rv233-delete]'))return;
 const e=byId(b.dataset.id);if(!e)return;
 const episode=b.hasAttribute('data-rv233-delete');
 const idx=episode?Number(b.dataset.rv233Delete):b.hasAttribute('data-rv210-date')?Number(b.dataset.rv210Date):null;
 const old=episode?{episodeViewings:e.episodeViewings}:{watchCount:e.watchCount,viewings:e.viewings};
 if(idx!==null){
   const at=episode?rv233Views(e)[idx]?.at:rv210ViewingDates(e)[idx];
   if(!at||b.dataset.time!==at){rv233SyncLog();return}
   const label=episode?rv233EpisodeLabel(rv233Views(e)[idx]):'reproducción general';
   if(!confirm(`¿Quitar este registro de «${e.title}» (${label}, ${rv210DateLabel(at)} ${rv233Time(at)})? Se conservan las notas y reseñas.`))return;
 }
 const active=$$('.rv210-log-dates[open]').map(x=>x.closest('[data-rv210-log-row]').dataset.rv210LogRow);
 rv210Viewings.busy=true;b.disabled=true;
 try{
   if(episode){
     e.episodeViewings=rv233Views(e).filter((_,i)=>i!==idx);
     if(!e.episodeViewings.length)delete e.episodeViewings;
   }else rv210CorrectViewing(e,idx!==null?-1:Number(b.dataset.rv210Adjust),idx);
   await saveStore();
 }catch(err){Object.assign(e,old);toast('No se pudo guardar la corrección.');return}
 finally{rv210Viewings.busy=false;b.disabled=false}
 render();rv233SyncLog();
 for(const row of $$('[data-rv210-log-row]'))if(active.includes(row.dataset.rv210LogRow))row.querySelector('details')?.setAttribute('open','');
 toast('Registro corregido.');
});
globalThis.rv34Charts=true;
