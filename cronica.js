'use strict';
globalThis.rv32History=true;
const rvChronicle=(()=>{
 const A=rv3,V=rvVitrine,H=rvHistoria,e=esc;
 const h=()=>store.archive;
 const s={tab:'story',date:'',type:'',g:'movie',from:'',to:'',limit:35,cal:false,month:''};
 const tabs={story:'Cronología',top:'Tops históricos',reign:'Reinados',compare:'Comparativas'};
 const types={start:'Fundación del archivo histórico',session:'Sesión',vision:'Reproducción',nota:'Valoración',papel:'Interpretación',top:'Top personal',ficha:'Ficha',canje:'Cromo recogido',award:'Trayectoria',legado:'Legado reclamado',ceremonia:'Primera ceremonia',restaurar:'Restauración',fix:'Rectificación',history:'Registro previo'};
 const fields={seriesRun:'Visionado',s:'Nota',manual:'General',initial:'Primera nota',mark:'Al marcar',b:'Vis',p:'Primera impresión',year:'Año',total:'Ponderados',star:'Estrella',classic:'Clásicos',sublime:'Sublimes',count:'Apariciones',actor:'Intérprete',n:'Nombre',merits:'Méritos',cast:'Destacados',reviews:'Reseñas',modes:'Cómputo de series',roles:'Apariciones',qualities:'Cualidades',local:'Cualidades por obra',views:'Reproducciones',countViews:'Total de vistas',episodes:'Capítulos vistos',seasons:'Temporadas',items:'Integrantes',contents:'Colección',seen:'Vista',wait:'Pendiente',credits:'Créditos'};
 const day=t=>rv234Profile.day(new Date(t).toISOString());
 const stop=d=>d?new Date(d+'T23:59:59.999').getTime():Date.now();
 const pos=n=>n?'#'+n:'Fuera';
 const value=x=>x==null?'—':typeof x==='boolean'?x?'Sí':'No':Array.isArray(x)?x.length:typeof x==='number'?String(x).replace('.',','):String(x);
 const duration=ms=>{
  const hours=Math.floor(ms/3600000),days=Math.floor(hours/24);
  return days?days+' d '+hours%24+' h':hours?hours+' h '+Math.floor(ms/60000)%60+' min':ms>=60000?Math.floor(ms/60000)+' min':'< 1 min';
 };
 const click=(a,txt,k='',cls='link-btn',more='')=>`<button class="${cls}" type="button" data-chron="${a}" data-id="${e(k)}" ${more}>${txt}</button>`;
 const date=(k,t)=>`<label>${t}<input type="date" max="${localDate()}" value="${e(s[k])}" data-chron-field="${k}"></label>`;
 const select=(k,t,map)=>`<label>${t}<select data-chron-field="${k}">${Object.entries(map).map(([v,name])=>`<option value="${e(v)}" ${s[k]===v?'selected':''}>${e(name)}</option>`).join('')}</select></label>`;
 const empty=t=>`<p class="h3-empty">${e(t)}</p>`;
 const measure=(label,num)=>`<div class="h3-measure"><small>${e(label)}</small><b>${e(num)}</b></div>`;
 const stat=(k,name)=>click('who',e(name),k,'h3-person');
 const more=(n)=>n>s.limit?click('more','Mostrar más','','btn small outline'):'';
 const personName=(k,q=A.info())=>q.people.get(k)?.n||q.rows[k]?.n||'Registro histórico';
 function deltaText(k,b,a){
  const out=[];
  if(!a)return ['Se retiró de la biblioteca.'];
  if(!b)out.push('Nueva ficha');
  for(const f of Object.keys(a)){
   if(!fields[f]||H.eq(a[f],b?.[f])||!b&&(a[f]==null||!a[f]||!a[f].length&&Array.isArray(a[f])))continue;
   if(f==='manual'||f==='mark'||f==='n'&&!b)continue;
   if(f==='seriesRun'){out.push('Visionado '+a[f]);continue}
   if(f==='episodes'||f==='views'){
    const added=a[f].filter(x=>!b?.[f]?.some(y=>H.eq(x,y)));
    for(const row of added)out.push(f==='episodes'?(row[3]>1?'V'+row[3]+' · ':'')+'T'+row[0]+' · E'+row[1]+' · '+V.time(row[2],true):'Vista el '+V.time(row,true));
    if(added.length)continue;
   }
   if(f==='seasons'){
    for(const row of a[f]){
     const prior=b?.seasons?.find(x=>x[0]===row[0]);
     if(H.eq(row,prior))continue;
     out.push('T'+row[0]+' · '+value(prior?.[2])+' → '+value(row[2])+(row[3]?' · Primera impresión':''));
     for(const [num,score] of row[7]){
      const prev=prior?.[7].find(x=>x[0]===num);
      if(score!==prev?.[1])out.push('T'+row[0]+' · E'+num+'  '+value(prev?.[1])+' → '+value(score));
     }
    }
    continue;
   }
   if(f==='roles'){
    for(const [entry,season,n] of a.roles){
     const v=b?.roles?.find(x=>x[0]===entry&&x[1]===season)?.[2];
     if(v===n)continue;
     out.push((byId(entry)?.title||'Aparición')+(season==null?'':' · T'+season)+' · '+value(v)+' → '+value(n)+' Vis');
    }
    continue;
   }
   if(f==='merits'){out.push('Méritos · '+(a[f].join(', ')||'Ninguno'));continue}
   if(f==='credits'||f==='actor'||Array.isArray(a[f])&&a[f].length===b?.[f]?.length){out.push(fields[f]+' · edición');continue}
   out.push(fields[f]+' '+(b?value(b[f])+' → ':'')+value(a[f]));
  }
  return out;
 }
 function records(){
  const a=h(),q=A.info(),data=[{t:a.start,kind:'start',label:'Comienza el registro de los puestos.'}];
  const rows={...a.base};
  for(const w of store.album.wins){
   const t=w.unlocked&&Date.parse(w.unlocked);
   if(t&&t<a.start)data.push({t,kind:'history',label:'Cromo · '+rvCards.catalog.get(w.id)?.name});
  }
  for(const [k,r] of Object.entries(rows)){
   for(const at of r.views||[])if(Date.parse(at)<a.start)data.push({kind:'history',t:Date.parse(at),label:r.n+' · Reproducción'});
   for(const [season,n,at] of r.episodes||[])if(Date.parse(at)<a.start)data.push({kind:'history',t:Date.parse(at),label:r.n+' · T'+season+' · E'+n});
  }
  for(const t of a.sessions)data.push({t,kind:'session',label:'Apertura de la biblioteca'});
  const map=new Map();
  q.changes.forEach(c=>{if(!map.has(c.index))map.set(c.index,[]);map.get(c.index).push(c)});
  const byTime=new Map();
  a.events.forEach((ev,i)=>{
   const row={...ev,index:i,moves:map.get(i)||[],changes:[],prizes:[]};
   for(const [k,d] of ev.d){
    const before=rows[k],after=d?{...before,...d}:null;
    row.changes.push({k,n:after?.n||before?.n,lines:deltaText(k,before,after)});
   }
   H.patch(rows,ev.d);
   data.push(row);byTime.set(ev.t,row);
  });
  for(const award of a.awards){
   const row=byTime.get(award.at);
   if(row)row.prizes.push(award);
   else data.push({kind:'award',t:award.at,prizes:[award],label:award.n});
  }
  return data.sort((a,b)=>b.t-a.t).filter(x=>Number.isFinite(x.t));
 }
 function entry(r){
  const {t,kind,label,moves=[],changes=[],prizes=[]}=r;
  const first=changes[0],num=moves.reduce((a,x)=>a+x.moved.length,0);
  const firstLine=first?.n||label||r.reason||(r.corrected?'Registro rectificado':types[kind]);
  const cards=(r.personal||[]).length+(r.cards||[]).length;
  const explain=moves.map(m=>{
   const [out,into,age]=m.leader||[];
   return `<section><b>${e(H.labels[m.g]||A.info().catalog.get(m.g))}</b>
    ${into&&out?`<p>${e(personName(into))} desplazó a ${e(personName(out))} tras ${e(duration(age))}.</p>`:''}
    <div class="h3-moves">${m.moved.map(([k,n,x,y])=>`<div>${stat(k,n)}<b>${pos(x)} → ${pos(y)}</b></div>`).join('')}</div></section>`;
  }).join('');
  const fixes=changes.filter(x=>rvRepair.supports(r.index,x.k));
  const body=changes.map(x=>`<section><b>${e(x.n)}</b><p>${x.lines.map(e).join(' · ')||'Datos actualizados'}</p></section>`).join('')+
   explain+prizes.map(w=>`<section>${stat(w.k,w.n)} · ${e(V.meta(w).slice(0,2).join(' · '))}${w.granted-w.at>60000?' · Registrado el '+V.time(w.granted,true):''}</section>`).join('')+
   (r.reason?`<p>${e(r.reason)}</p>`:'')+(cards?`<p>${cards} ${cards===1?'cromo personal':'cromos personales'}</p>`:'')+
   (fixes.length?`<div class="h3-fixes">${fixes.map(x=>click('repair','Rectificar · '+e(x.n),JSON.stringify([r.index,x.k]))).join('')}</div>`:'');
  const sub=[types[kind],num?num+(num===1?' cambio de puesto':' cambios de puesto'):'',prizes.length?prizes.length===1?V.meta(prizes[0])[0]:prizes.length+' de trayectoria':'',cards?cards+' del álbum':''].filter(Boolean).join(' · ');
  const line=`<time>${e(new Date(t).toLocaleTimeString('es-CL',{hour:'2-digit',minute:'2-digit'}))}</time><div><b>${e(firstLine)}</b><small>${e(sub)}</small></div>`;
  return body?`<details class="h3-event"><summary>${line}</summary><div>${body}</div></details>`:`<div class="h3-event"><div class="h3-single">${line}</div></div>`;
 }
 function story(){
  const rows=records().filter(r=>(!s.date||day(r.t)===s.date)&&(!s.type||s.type===r.kind||s.type==='award'&&r.prizes?.length));
  let last='';
  return `<div class="h3-filters">${date('date','Día')}${select('type','Actividad',{'':'Todas',...types})}${click('reset','Quitar filtros')}</div>`+
   rows.slice(0,s.limit).map(r=>{const k=day(r.t),d=last===k?'':`<h4 class="h3-day">${V.time(r.t)}</h4>`;last=k;return d+entry(r)}).join('')+
   (rows.length?more(rows.length):empty('No hay actividad en esta fecha.'));
 }
 function row(q,k,g){
  if(g.startsWith('list|')){
   const item=q.rows[g]?.items.find(x=>x[0]===k);
   return {n:item?.[1],score:(item?.[2]||0)+' Vis'};
  }
  const r=q.rows[k];
  return {n:r?.n,tone:r?.s!=null?"id32-note score-tone-"+scoreTone(r.s):"",score:!r?'—':r.s!=null?decimal(r.s)+' · '+r.b+' Vis'+(r.p?' · Primera impresión':'')+(r.manual==null?' · Promedio':''):r.total+' ponderados · '+r.count+' apar.'};
 }
 function top(compare){
  const g=s.g,t1=stop(s.from||day(h().start)),t2=stop(s.to);
  const a=H.at(h(),t1),b=H.at(h(),t2),old=a.rank[g]||[],last=b.rank[g]||[],keys=[...new Set([...last,...(compare?old:[])])];
  if(t2<h().start||compare&&t1<h().start)return empty('Los puestos se registran desde el '+V.time(h().start)+'.');
  if(compare&&t1>t2)return empty('Elige la fecha más antigua primero.');
  return `<div class="h3-list">${keys.slice(0,s.limit).map(k=>{
    const i=last.indexOf(k)+1,j=old.indexOf(k)+1,prev=row(a,k,g),next=row(b,k,g);
    return `<div><strong>${pos(i)}</strong><span>${stat(k,next.n||prev.n)}<small class="${next.tone||''}">${e(next.score)}</small></span>${compare?`<span class="h3-shift">${pos(j)} → ${pos(i)}<small class="${prev.tone||''}">${e(prev.score)}</small></span>`:''}</div>`;
   }).join('')||empty('Este Top aún no tenía puestos en esa fecha.')}</div>`+more(keys.length);
 }
 function current(){const last=h().last,now=Date.now();return H.compute(h(),A.isBlocked()||now>last+180*H.DAY?last:Math.max(last,now),A.info())}
 function reign(){
  const q=current(),people=[...q.people.values()].filter(p=>p.g===s.g).sort((a,b)=>b.total[1]-a.total[1]||a.best-b.best);
  const leaders=q.changes.filter(x=>x.g===s.g&&x.leader).reverse();
  return `<div class="h3-measures">${measure('Líder actual',personName(q.rank[s.g]?.[0],q).replace(/^Registro histórico$/,'—'))}${measure('Cambios de líder',leaders.filter(x=>x.leader[0]&&x.leader[1]).length)}${measure('Mayor reinado',people.some(p=>p.max[1])?duration(Math.max(...people.map(x=>x.max[1]))):'—')}</div>
   <div class="h3-list">${people.slice(0,s.limit).map(p=>`<div><strong>${pos(p.rank)}</strong><span>${stat(p.k,p.n)}<small>Mejor puesto · ${pos(p.best)}</small></span><span>${p.crowns?e(duration(p.total[1])):'—'}<small>Como nº 1</small></span></div>`).join('')||empty('Este Top aún no tiene historia.')}</div>${more(people.length)}
   ${leaders.length?`<h3>Cambios de líder</h3>${leaders.slice(0,35).map(c=>`<p class="small-text">${V.time(c.t,true)} · ${e(c.leader[1]?personName(c.leader[1],q):'Sin líder')}${c.leader[0]?' releva a '+e(personName(c.leader[0],q))+' tras '+e(duration(c.leader[2])):''}</p>`).join('')}`:''}`;
 }
 function person(k,id){
  const q=current(),p=q.people.get(k);
  if(!p)return;
  const active=p.rank?pos(p.rank)+' · '+duration(q.end-p.periods.at(-1).start):'Fuera del Top';
  const d=H.designs[id],txt=d?d[4]:'';
  let progress='';
  if(d?.[2]){
   const days=(id==='empire'?p.total[1]:p.spans[d[2]])/H.DAY;
   const level=Math.max(0,...h().awards.filter(w=>w.k===k&&w.id===id).map(w=>w.level)),next=d[3][level];
   if(next)progress=`<p>${e(H.levels[level])} · ${Math.floor(days)} / ${next} días</p><progress max="${next}" value="${days}"></progress>`;
  }
  const changes=q.changes.filter(x=>x.g===p.g&&x.leader?.includes(k));
  const appearances=p.periods.slice().reverse().map(row=>`<div><strong>${pos(row.pos)}</strong><span>${V.time(row.start,true)}<small>${row.end?'Hasta el '+V.time(row.end,true):'Puesto actual'}</small></span><span>${e(duration((row.end??q.end)-row.start))}</span></div>`).join('');
  V.modal(p.n,`<p class="small-text">${e(H.labels[p.g]||q.catalog.get(p.g))} · ${e(active)}</p>
   ${txt?`<h3>${e(d[0])}</h3><p>${e(txt)}</p>${progress}`:''}
   <div class="h3-measures">${measure('Mejor puesto',pos(p.best))}${measure('Primeros puestos',p.crowns)}${measure('Salidas del Top 10',p.periods.filter((x,i)=>x.pos<=10&&x.end&&!(p.periods[i+1]?.pos<=10)).length)}</div>
   <div class="h3-list">${[1,3,10].map(n=>`<div><strong>${n===1?'Nº 1':'Top '+n}</strong><span>${p.spans[n]?e(duration(p.spans[n])):'—'}<small>Actual</small></span><span>${p.max[n]?e(duration(p.max[n])):'—'}<small>Mejor racha</small></span><span>${p.total[n]?e(duration(p.total[n])):'—'}<small>Acumulado</small></span></div>`).join('')}</div>
   <h3>Tiempo por puesto</h3><div class="h3-filters">${Object.entries(p.times).map(([n,t])=>measure('#'+n,duration(t))).join('')}</div>
   ${changes.length?`<h3>Sucesión</h3>${changes.map(c=>`<p class="small-text">${V.time(c.t,true)} · ${e(c.leader[0]?personName(c.leader[0],q):'Vacante')} → ${e(c.leader[1]?personName(c.leader[1],q):'Vacante')} · ${e(types[h().events[c.index].kind])}</p>`).join('')}`:''}
   <details class="h3-locked"><summary>Ver todos los cambios de puesto</summary><section class="h3-list">${appearances}</section></details><br>${H.types.includes(p.g)&&A.owner(k)?click('open','Ver ficha',k,'btn small outline'):''}`);
 }
 function page(){
  const options={...H.labels,...Object.fromEntries([...A.info().catalog].map(([k,n])=>[k,'Personal · '+n]))};
  if(!options[s.g])s.g='movie';
  return `<section class="h3-history"><div class="h3-headline"><div>${V.icon('crown',27)}<h2>Archivo histórico</h2></div><span>Fundado el ${V.time(h().start,true)}</span></div>
   <nav class="h3-stat-nav">${Object.entries(tabs).map(([k,n])=>click('tab',n,k,'h3-tab',`aria-pressed="${s.tab===k}"`)).join('')}</nav>
   ${s.tab==='story'?story():`<div class="h3-filters">${select('g','Top',options)}${s.tab==='compare'?date('from','Desde'):''}${s.tab==='reign'?'':date('to',s.tab==='compare'?'Hasta':'Al cierre del día')}</div>`+
    (s.tab==='reign'?reign():top(s.tab==='compare'))}</section>`;
 }
 function selector(){
  return `<div class="h3-stat-nav">${click('layer','Reproducciones','views','h3-tab',`aria-pressed="${!s.cal}"`)}${click('layer','Archivo','all','h3-tab',`aria-pressed="${s.cal}"`)}</div>`;
 }
 function calendar(state){
  const month=state.period==='month'?state.month:s.month||localDate().slice(0,7);
  const days=new Map();
  for(const r of records()){const k=day(r.t);days.set(k,(days.get(k)||0)+1)}
  const d=new Date(month+'-01T12:00:00'),cells=Array((d.getDay()+6)%7).fill('<i></i>');
  for(;day(d).slice(0,7)===month;d.setDate(d.getDate()+1)){
   const k=day(d),n=days.get(k)||0;
   cells.push(n?click('day',d.getDate(),k,'lv'+Math.min(4,n),`title="${n} registros"`):`<span>${d.getDate()}</span>`);
  }
  return `${state.period==='month'?'':`<div class="h3-filters"><label>Mes del archivo<input type="month" data-chron-field="month" value="${e(month)}"></label></div>`}<div class="v34-month">${['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'].map(t=>'<small>'+t+'</small>').join('')}${cells.join('')}</div>`;
 }
 document.addEventListener('change',ev=>{
  const t=ev.target,f=t.dataset.chronField;if(!f||!t.validity.valid)return;
  s[f]=t.value;s.limit=35;render();
 });
 document.addEventListener('click',ev=>{
  const b=ev.target.closest('[data-chron]');if(!b)return;
  const {chron:a,id:k}=b.dataset;
  if(a==='who')return person(k);
  if(a==='repair')return rvRepair.preview(...JSON.parse(k));
  if(a==='open'){
   V.close();
   if(UI.detail||UI.characterId||UI.rvActorId)closeModal();
   if(H.group(k)==='actor')rvActorProfile(H.ref(k));
   else if(H.group(k)==='character'){rvResetCharacterContext();renderCharacterProfile(H.ref(k))}
   else {UI.detail=A.owner(k);UI.detailEdit=false;renderDetailModal()}
   return;
  }
  if(a==='day'){Object.assign(s,{tab:'story',date:k,type:''});rv234Stats.archive();return}
  if(a==='layer')s.cal=k==='all';
  if(a==='tab'){s.tab=k;s.limit=35;if(k==='compare')s.from||=day(h().start);s.to||=localDate()}
  if(a==='more')s.limit+=35;
  if(a==='reset')Object.assign(s,{type:'',date:'',limit:35});
  render();
 });
 return {page,person,selector,layer:()=>s.cal,calendar,records};
})();
globalThis.rvChronicle=rvChronicle;
globalThis.rv34History=true;
