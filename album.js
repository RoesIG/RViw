'use strict';
// Álbum y recogida. El historial de premios vive únicamente en la biblioteca, nunca en el DOM.
const rvAlbum=(()=>{
 const C=rvCards,A=rvArt,total=rvCatalog.length;
 const kinds={U:'Único',A:'Acumulable',P:'Progresivo'};
 const filters=()=>({status:'',rarity:'',kind:'',exp:'',term:''});
 let active=false,filter=filters(),limit=30,dialog=null,stage=null,delay,closing=false,logRef,logIndex;
 const percent=(n,d)=>n===d?'100':String(Math.min(99.9,Math.round(n*1000/d)/10)).replace('.',',');
 const textDate=v=>new Date(v).toLocaleDateString('es-CL',{year:'numeric',month:'short',day:'numeric'});
 const opt=(list,value)=>Object.entries(list).sort(([a],[b])=>Number(b==='')-Number(a==='')).map(([k,v])=>`<option value="${k}" ${k===String(value)?'selected':''}>${esc(v)}</option>`).join('');
 const btn=(op,label,cls='btn small ghost',attr='')=>`<button type="button" class="${cls}" data-rc="${op}" ${attr}>${label}</button>`;
 const icon=`<svg viewBox="0 0 26 26" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.55" aria-hidden="true"><rect x="8" y="3" width="14" height="20" rx="2.5"/><path d="M5 6L3 7Q1 8 2 11L5 23M15 8L16.4 12L20 13L16.4 14L15 18L13.6 14L10 13L13.6 12Z"/></svg>`;
 function gauge(n,d){return `<span class="rc-gauge"><i style="width:${100*n/d}%"></i></span>`}
 function summary(){
   const {owned,copies}=C.counts();
   const n=owned.size;
   return `<div class="rc-numbers"><span><b>${n}<small> / ${total}</small></b> Descubiertos</span><span><b>${copies}</b> Ejemplares</span><span><b>${percent(n,total)} %</b> Progreso</span></div>
   <div class="rc-ranks">${A.names.map((name,r)=>{
     const rows=rvCatalog.filter(c=>c.r===r),have=rows.filter(c=>owned.has(c.id)).length;
     return `<div style="--rc:${A.colors[r]}"><span>${name}<b>${have} / ${rows.length}</b></span>${gauge(have,rows.length)}</div>`;
   }).join('')}</div>`;
 }
 function stats(){
   return `<section class="panel rc-stats"><div class="rc-row"><h2>Coleccionables</h2>${btn('album','Abrir álbum ›')}</div>${summary()}</section>`;
 }
 function record(e,d){
   const log=C.state().log;
   if(log!==logRef){logRef=log;logIndex=new Map(log.map(x=>[JSON.stringify([x.id,x.at]),x]))}
   const v=logIndex.get(JSON.stringify([e.id,d]));
   if(!v)return '';
   return `<small class="rc-record score-tone-${scoreTone(v.rating)}">${v.rating==null?'Sin nota':String(v.rating).replace('.',',')}${v.avg?' · Promedio':''}${v.first?' · Primera impresión':''} · ${v.vis} Vis</small>`;
 }
 function link(){
   const n=C.counts().owned.size;
   return btn('album',`<span class="rc-sample">${A.back()}${A.back()}${A.back()}</span><span><strong>Álbum de coleccionables</strong><small>${n} de ${total} descubiertos</small>${gauge(n,total)}</span><i>›</i>`,'rc-link');
 }
 const oldHonor=renderHonor,oldSettings=renderSettings;
 renderHonor=function(){
   if(active)return globalThis.rvVitrine?rvVitrine.hub(album):album();
   const html=oldHonor();
   return rvHonor.gallery?html:html.replace('</div></section>',()=>'</div>'+link()+'</section>');
 };
 renderSettings=function(){return oldSettings()+`<section class="panel rc-settings"><div><h3>Coleccionables</h3><p class="muted small-text">Elige cómo se revela cada cromo al girarlo. El modo de movimiento reducido del dispositivo también se respeta.</p></div><label>Animación de recogida <select data-rc-pref="fx">${opt({full:'Completa',reduced:'Reducida',instant:'Instantánea'},C.state().fx)}</select></label>${rv233Sound.settings()}</section>`};
 function lock(c){
   const visible=c.h==='v',m=c.h==='m';
   const [n,d]=C.progress(c.id)||[0,1];
   const title=visible?c.name:m?'Enigmático':'Secreto';
   const clue=visible?c.goal:m?c.hint:'';
   return `<span class="rc-lock" style="--rc:${visible?A.colors[c.r]:'#b2a3cf'}">
   <small>${A.id(c.id)}</small><i>${visible?'✧':m?'◇':'?'}</i><strong>${esc(title)}</strong>
   ${visible?`<em>${A.names[c.r]}</em>`:''}${clue?`<span>${esc(clue)}</span>`:''}
   ${visible?`<span class="rc-percent">${gauge(n,d)}${n} / ${d} · ${percent(n,d)} %</span>`:''}</span>`;
 }
 function tile(c,data,pin=false){
   const fav=C.state().favorites.includes(c.id);
   const label=data||c.h==='v'?c.name:c.h==='m'?'Enigmático':'Secreto';
   return btn('detail',`<span class="rc-face">${data?A.front(c):lock(c)}</span>${!pin&&data?`<span class="rc-flags">${fav?'<i>♥</i>':''}${data.n>1?`<b>×${data.n}</b>`:''}</span>`:''}`,'rc-tile'+(data?' rc-owned':''),`data-card="${c.id}" aria-label="${A.id(c.id)} · ${esc(label)}${data?'':' · Bloqueado'}"`);
 }
 function results(){
   const {owned}=C.counts(),s=C.state(),f=filter;
   const dates=new Map();
   if(s.order==='unlock')for(const w of s.wins)if(w.got&&!dates.has(w.id))dates.set(w.id,w.unlocked||'');
   const known=c=>owned.has(c.id)||c.h==='v';
   const norm=v=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
   const term=norm(f.term);
   let list=rvCatalog.filter(c=>{
     const has=owned.has(c.id),show=known(c);
     if(f.status==='yes'&&!has||f.status==='no'&&has||f.status==='fav'&&!s.favorites.includes(c.id))return false;
     if(['v','m','s'].includes(f.status)&&(has||f.status!==c.h))return false;
     if(f.rarity!==''&&(!show||c.r!==Number(f.rarity))||f.kind&&(!show||c.kind!==f.kind))return false;
     if(f.exp&&+f.exp!==c.exp)return false;
     return !term||norm(A.id(c.id)+(show?' '+c.name:'')).includes(term);
   });
   list.sort((a,b)=>{
     const x=owned.get(a.id),y=owned.get(b.id);
     if(s.order==='unlock')return (dates.get(b.id)||'').localeCompare(dates.get(a.id)||'')||Number(!!y)-Number(!!x);
     if(s.order==='discover')return (y?.first||'').localeCompare(x?.first||'');
     if(s.order==='recent')return (y?.latest||'').localeCompare(x?.latest||'');
     if(s.order==='count')return (y?.n||0)-(x?.n||0);
     if(s.order==='rarity')return (known(b)?b.r:-1)-(known(a)?a.r:-1);
     if(s.order==='name')return known(a)&&known(b)?a.name.localeCompare(b.name,'es'):Number(known(b))-Number(known(a));
     return a.id-b.id;
   });
   return `<div class="rc-row rc-result-label"><span>${list.length} ${list.length===1?'cromo':'cromos'}</span>${Object.values(f).some(Boolean)?btn('reset','Limpiar filtros','link-btn'):''}</div>
   <div class="rc-grid rc-${s.size}">${list.slice(0,limit).map(c=>tile(c,owned.get(c.id))).join('')}</div>
   ${!list.length?'<p class="muted">Sin coincidencias. La búsqueda solo incluye los nombres que conoces.</p>':list.length>limit?btn('more','Mostrar más · '+(list.length-limit)+' restantes','btn ghost rc-more'):''}`;
 }
 function refresh(){const target=$('#rc-results');if(target)target.innerHTML=results()}
 function album(){
   const s=C.state(),{owned}=C.counts();
   const select=(k,title,data,pref=false)=>`<select data-rc-${pref?'pref':'filter'}="${k}" aria-label="${title}">${opt(data,(pref?s:filter)[k])}</select>`;
   return `<section class="rc-album">
   <div>${btn('lobby','‹ Salón de Honor','link-btn')}</div>
   <div class="rc-summary"><div class="rc-row"><h2>Álbum de coleccionables</h2>${C.pending().length?btn('collect','Recoger · '+C.pending().length,'btn small'):''}</div>${summary()}</div>
   <div class="rc-case"><div class="rc-row"><h3>Mi vitrina</h3><small>${s.display.length} / 5</small></div>${s.display.length?`<div class="rc-pins">${s.display.map(id=>tile(C.catalog.get(id),owned.get(id),true)).join('')}</div>`:'<p class="muted">Abre un cromo descubierto para destacarlo aquí.</p>'}</div>
   <div class="rc-controls"><input type="search" aria-label="Buscar cromo" placeholder="Nombre o número…" value="${esc(filter.term)}" data-rc-filter="term">
   ${select('status','Estado',{'':'Todos los estados',yes:'Descubiertos',no:'Bloqueados',fav:'Favoritos',v:'Visibles',m:'Enigmáticos',s:'Secretos'})}
   ${select('rarity','Rareza',{'':'Rareza',...A.names})}
   ${select('kind','Tipo',{'':'Tipo',...kinds})}
   ${select('exp','Edición',{'':'Todas las ediciones',...Object.fromEntries(rvCatalog.map(c=>[c.exp,'Edición '+c.exp]))})}
   ${select('order','Orden',{number:'Número',recent:'Último giro',unlock:'Primer desbloqueo',discover:'Descubrimiento',rarity:'Mayor rareza',count:'Más ejemplares',name:'Nombre'},true)}
   ${select('size','Tamaño',{normal:'Normal',compact:'Compacto',large:'Grande'},true)}</div>
   <div id="rc-results">${results()}</div></section>`;
 }
 function leave(){active=false;globalThis.rvVitrine?.leave()}
 function openAlbum(){
   if(UI.page!=='honor')setPage('honor');
   Object.assign(rvHonor,{gallery:'',piece:null});
   filter=filters();limit=30;active=true;render();window.scrollTo(0,0);
 }
 function create(mode,label){
   if(dialog)return null;
   const el=document.createElement('dialog');
   el.className='rc-modal rc-'+mode;el.setAttribute('aria-label',label);
   el.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
   el.addEventListener('click',e=>{if(e.target===el||e.target.closest('[data-outside]')&&!e.target.closest('button,.rc-info'))dismiss()});
   el.addEventListener('keydown',e=>e.stopPropagation());
   dialog=el;document.body.append(el);return el;
 }
 function acquisition(c,data){
   const copies=C.state().wins.filter(w=>w.id===c.id&&w.got);
   const fmt=d=>d?esc(rv210DateLabel(d)):'Fecha desconocida';
   const stamp=d=>fmt(d)+(d&&d.length>10?' · '+rv233Time(d):'');
   const row=(n,d)=>`<div><dt>${n}</dt><dd>${fmt(d)}</dd></div>`;
   const history=copies.map((w,i)=>`<li><b>${i+1}</b><span>${stamp(w.unlocked)}
     ${!w.unlocked?`<small>Detectado por RViw el ${stamp(w.at)}</small>`:''}
     <small>Giro · ${stamp(w.got)}</small></span></li>`).reverse().join('');
   return `<dl class="v34-dates">
     ${row('Primer desbloqueo',copies[0].unlocked)}
     ${copies.length>1?row('Último desbloqueo',copies.at(-1).unlocked):''}
     ${row('Descubierto',data.first)}
     </dl>
     <details class="v34-copies"><summary><span>${copies.length>1?'Fechas de los ejemplares':'Ver fechas y horas'}</span><b>×${data.n}</b></summary>
     <ol>${history}</ol></details>`;
 }
 function detail(id){
   const c=C.catalog.get(id),s=C.state(),data=C.counts().owned.get(id),known=data||c.h==='v';
   const el=dialog||create('detail','Detalle de cromo');
   const favorite=s.favorites.includes(id),display=s.display.includes(id);
   el.innerHTML=`<section class="rc-info" style="--rc:${known?A.colors[c.r]:'#cbbcdd'}"><div class="rc-art">${data?A.front(c):lock(c)}</div>
   <div><small>${A.id(id)}${known?' · '+A.names[c.r]+' · '+kinds[c.kind]:''}</small>
   <h2>${known?esc(c.name):c.h==='m'?'Enigmático':'Secreto'}</h2>
   <p>${known?esc(c.goal):c.h==='m'?esc(c.hint):'Lo descubrirás cuando llegue el momento.'}</p>
   ${data?`${acquisition(c,data)}
   <div class="rc-buttons">${btn('fav',favorite?'♥ Favorito':'♡ Favorito','btn ghost small',`aria-pressed="${favorite}" data-card="${id}"`)}
   ${btn('pin',display?'Quitar de la vitrina':'Añadir a vitrina','btn ghost small',`data-card="${id}" ${!display&&s.display.length===5?'disabled title="Vitrina completa"':''}`)}
   ${btn('replay','Repetir revelación','btn small',`data-card="${id}"`)}</div>`:''}
   <div role="alert" class="rc-alert"></div></div>${btn('close','×','rc-x','aria-label="Cerrar"')}</section>`;
   if(!el.open)el.showModal();
 }
 async function dismiss(dest){
   if(!dialog||closing)return;
   closing=true;
   const el=dialog,run=stage;
   if(run)rv233Sound.close();
   try{
     if(run?.saving)await run.saving.catch(()=>{});
     if(run&&!run.replay&&C.pending().length)await C.update(s=>{s.later=true});
   }catch(e){toast('Quedan cromos pendientes. No se pudo guardar la pausa.')}
   finally{
     if(run)clearTimeout(run.timer);
     stage=null;dialog=null;el.close();el.remove();
     closing=false;
     if(dest==='album')openAlbum();
     else if(run?.replay)detail(run.replay);
     else if(run&&(UI.page==='honor'||UI.page==='estadisticas'))render();
     wake();
   }
 }


 function wake(){
   clearTimeout(delay);
   const bar=$('.top-actions'),n=C.pending().length;
   if(!bar)return;
   let item=bar.querySelector('.rc-basket');
   if(n){
     if(!item){
       bar.insertAdjacentHTML('afterbegin',btn('collect',icon+'<b></b>','rc-basket'));
       item=bar.querySelector('.rc-basket');
     }
     item.setAttribute('aria-label',`Recoger cromos · ${n} pendientes`);item.title=`Recoger cromos · ${n} pendientes`;
     item.querySelector('b').textContent=n;
   }else item?.remove();
   if(!n||C.state().later||closing||dialog||UI.page!=='inicio'||C.busy()||store.archive?.draft)return;
   delay=setTimeout(()=>{
     if(!dialog&&!closing&&!document.hidden&&UI.page==='inicio'&&!UI.detail&&!C.state().later&&!C.busy()&&C.pending().length&&
       $('#modal-layer').hidden&&!$('.menu-open,dialog[open]')&&!document.activeElement?.matches('input,textarea,select,[contenteditable="true"]'))show();
   },680);
 }
 function show(replay=null){
   if(dialog||!replay&&!C.pending().length||store.archive?.draft)return;
   const el=create('show',replay?'Repetir revelación':'Recoger cromos');
   stage={el,replay,phase:'ready',chain:0,last:null};
   el.innerHTML=`<div class="rc-show-bg" data-outside>
     <div class="rc-glory"></div><div class="rc-effects"></div>
     <div class="rc-event"><div class="rc-msg" aria-live="polite"></div>
       <div class="rc-holder"><button type="button" class="rc-turn" aria-label="Girar cromo"><span class="rc-spin"></span></button><div class="rc-combo"></div></div>
       <div class="rc-next"></div><div role="alert" class="rc-alert"></div>
     </div>${btn('close','×','rc-x','aria-label="Cerrar y guardar los pendientes"')}
    </div>`;
   const run=stage;
   for(const k of ['msg','spin','turn','next','effects','combo','alert'])run[k]=el.querySelector('.rc-'+k);
   ready(run);
   el.showModal();run.turn.focus({preventScroll:true});
   // Se mide el desplazamiento relativo para que el giro funcione igual con ratón y pantalla táctil.
   let press=null,preventClick=false;
   const release=(e,cancel=false)=>{
     if(!press||press.id!==e.pointerId)return;
     const {dx,width,when}=press;
     press=null;
     const far=Math.abs(dx)>width*.19||Math.abs(dx)>16&&Math.abs(dx)/(performance.now()-when)>.45;
     preventClick=cancel||Math.abs(dx)>6;
     if(!cancel&&far)reveal(run,dx<0?-1:1);
     else run.spin.style.transform='';
   };
   run.turn.onpointerdown=e=>{
     if(e.button!==0||!e.isPrimary||!['ready','again'].includes(run.phase))return;
     preventClick=false;
     press={x:e.clientX,dx:0,width:run.turn.clientWidth,id:e.pointerId,when:performance.now()};
     run.turn.setPointerCapture(e.pointerId);
   };
   run.turn.onpointermove=e=>{
     if(!press||e.pointerId!==press.id)return;
     press.dx=e.clientX-press.x;
     run.spin.style.transform=`rotateY(${Math.max(-72,Math.min(72,press.dx/press.width*145))}deg)`;
   };
   run.turn.onpointerup=e=>release(e);
   run.turn.onpointercancel=e=>release(e,true);
   run.turn.onlostpointercapture=e=>release(e,true);
   run.turn.onclick=e=>{
     if(e.detail&&preventClick){preventClick=false;return}
     if(['ready','again'].includes(run.phase))reveal(run,1);
   };
 }
 function mode(){return C.state().fx==='instant'?'instant':matchMedia('(prefers-reduced-motion: reduce)').matches?'reduced':C.state().fx}
 function ready(run){
   run.phase='ready';run.chain=0;run.combo.style.removeProperty('--power');
   run.el.style.removeProperty('--rc');run.el.classList.remove('rc-lit','rc-piled');
   run.turn.removeAttribute('aria-disabled');
   run.turn.setAttribute('aria-label','Girar cromo');
   run.spin.innerHTML=`<span class="rc-front">${A.back()}</span>`;
   if(!run.replay&&C.pending().length>1)run.el.classList.add('rc-piled');
   run.msg.innerHTML=`<small>${run.replay?'Repetición':C.counts().copies?'Coleccionables':'Tu biblioteca ya tenía historias que contar'}</small><h2>Gira el cromo</h2>`;
   run.next.innerHTML=`<small>Toca o arrastra hacia un lado</small>${btn('close',run.replay?'Volver':'Recoger después','link-btn')}`;
   run.combo.textContent='';run.alert.textContent='';
   if(mode()==='full')run.turn.animate([{transform:'translateY(27px) rotate(-8deg) scale(.84)',opacity:.1},{transform:'none',opacity:1}],{duration:590,easing:'cubic-bezier(.15,.81,.25,1)'});
   if(run.el.open)run.turn.focus({preventScroll:true});
 }
 function burst(run,c,duration){
   const box=run.effects;
   const time=duration*.65,delay=duration*.26;
   const count=[10,15,21,30,44][c.r]+Math.min(8,run.chain-1);
   box.innerHTML=`<i class="rc-rays"></i><i class="rc-ring"></i>${c.r>2?'<i class="rc-ring"></i>':''}`+'<b></b>'.repeat(count);
   const timed={delay,duration:time,fill:'both',easing:'ease-out'};
   box.firstChild.animate([{opacity:0,transform:'scale(.42) rotate(-12deg)'},{opacity:.5,offset:.35},{opacity:0,transform:'scale(1.2) rotate(23deg)'}],timed);
   box.querySelectorAll('.rc-ring').forEach((node,k)=>node.animate([{opacity:0,transform:'scale(.3)'},{opacity:.88,offset:.12},{opacity:0,transform:'scale(1.65)'}],{...timed,delay:delay+k*time*.23,duration:time*.76}));
   if(c.r===4){
     // La corona aparece solo en este giro. Todos los elementos se retiran al finalizarlo.
     const sigil=document.createElement('span');
     sigil.className='rc-constellation';
     sigil.innerHTML=`<svg viewBox="0 0 200 200" aria-hidden="true" fill="none" stroke="currentColor" stroke-width=".45">
      <circle cx="100" cy="100" r="93"/><circle cx="100" cy="100" r="90" stroke-dasharray=".8 2.8"/>
      ${Array.from({length:12},(_,j)=>`<g transform="rotate(${j*30} 100 100)"><path d="M100 -7L111 18L100 24L89 18Z"/><path fill="currentColor" d="M100 -3L103 11L100 17L97 11Z"/></g>`).join('')}</svg>`;
     box.append(sigil);
     sigil.animate([{opacity:0,transform:'scale(.6) rotate(-50deg)'},{opacity:.89,offset:.3},{opacity:.6,offset:.72},{opacity:0,transform:'scale(1.2) rotate(45deg)'}],{delay:duration*.08,duration:duration*.91,fill:'both'});
   }
   box.querySelectorAll('b').forEach((node,j)=>{
     const theta=2*Math.PI*(j+Math.random()*.55)/count,dist=30+Math.random()*39;
     const pos=(r,s)=>`translate(${Math.cos(theta)*r}vmin,${Math.sin(theta)*r}vmin) rotate(${s*70}deg) scale(${s})`;
     node.animate([{opacity:0,transform:pos(10,.3)},{opacity:1,transform:pos(dist*.67,1+Math.random()),offset:.43},{opacity:0,transform:pos(dist,.3)}],{...timed,delay:delay+Math.random()*time*.22,duration:time*(.55+Math.random()*.22)});
   });
 }
 async function reveal(run,dir){
   if(closing||stage!==run||!['ready','again'].includes(run.phase))return;
   const w=run.replay?{id:run.replay}:C.pending()[0];
   if(!w)return;
   const c=C.catalog.get(w.id),prior=run.phase;
   run.phase='saving';run.alert.textContent='';rv233Sound.prepare();
   if(!run.replay){
     try{run.saving=C.claim(w,run.last===c.id?run.chain+1:1);await run.saving}
     catch(e){rv233Sound.close();run.spin.style.transform='';run.phase=prior;run.alert.textContent='No se guardó el giro. Vuelve a intentarlo.';return}
     finally{run.saving=null}
   }
   if(stage!==run||closing)return;
   run.phase='turning';
   run.turn.setAttribute('aria-disabled','true');
   run.chain=run.last===c.id?run.chain+1:1;run.last=c.id;
   const fx=mode(),duration=fx==='full'?[1500,2000,2500,3500,5000][c.r]:fx==='reduced'?330:0;
   const spin=run.spin,from=spin.style.transform||'rotateY(0deg)';
   spin.style.transform='';run.el.style.setProperty('--rc',A.colors[c.r]);
   run.el.classList.remove('rc-piled');run.combo.innerHTML='';run.next.textContent='';
   run.msg.innerHTML='<small>✦</small>';
   spin.insertAdjacentHTML('beforeend',`<span class="rc-back">${A.front(c)}</span>`);
   run.el.classList.add('rc-lit');
   rv233Sound.play(c.r,duration,run.chain);
   if(fx==='full'){
     burst(run,c,duration);
     const turns=c.r<2?180:c.r<4?540:900;
     const frame=(angle,z,y,s,offset)=>({transform:`rotateZ(${z*dir}deg) translateY(${y}px) rotateY(${angle*dir}deg) scale(${s})`,offset});
     spin.animate([{transform:from,offset:0},frame(27,-6,-15,.9,.17),frame(turns-117,5,-22,.92,.45),frame(turns+9,-1,2,1.052,.69),frame(turns,0,0,1,1)],{duration,easing:'cubic-bezier(.28,.05,.2,1)',fill:'forwards'});
     if(c.r>=3)spin.lastElementChild.animate([{filter:'brightness(1)'},{filter:'brightness(1.95)',offset:.29},{filter:'brightness(1)'}],{delay:duration*.21,duration:duration*.49});
   }else{
     spin.firstElementChild.remove();spin.lastElementChild.className='rc-front';
     if(duration)spin.animate([{opacity:.1},{opacity:1}],{duration});
   }
   const finish=()=>{
     if(stage!==run||closing)return;
     spin.getAnimations().forEach(a=>a.cancel());
     if(spin.children.length===2)spin.firstElementChild.remove();
     spin.firstElementChild.className='rc-front';
     run.effects.textContent='';
     const data=C.counts().owned.get(c.id),next=!run.replay&&C.pending()[0],again=next?.id===c.id;
     run.phase=again?'again':'done';
     const line=run.replay?'Repetición':data.n===1?'Nuevo coleccionable':'Ejemplar recogido · ×'+data.n;
     run.msg.innerHTML=`<small>${line}</small><h2>${esc(c.name)}</h2>`;
     run.turn.setAttribute('aria-label',c.name+(again?' · Gira otra vez':''));
     if(again){
       run.turn.removeAttribute('aria-disabled');
       run.combo.innerHTML=`<strong>Gira otra vez</strong>${run.chain>1?' <b>×'+run.chain+'</b>':''}`;
       run.combo.style.setProperty('--power',Math.min(1.3,.96+run.chain*.045));
       if(fx==='full')run.combo.animate([{transform:'translateY(14px) scale(.5)',opacity:0},{transform:'translateY(-2px) scale(1.08)'},{transform:'none',opacity:1}],{duration:460});
       run.next.innerHTML=btn('close','Recoger después','link-btn');
     }else{
       if(run.chain>1)run.combo.innerHTML='<b>×'+run.chain+'</b>';
       run.next.innerHTML=run.replay?btn('close','Volver al cromo','btn'):next?btn('next','Siguiente','btn')+btn('close','Recoger después','link-btn'):btn('close','Listo','btn')+btn('open','Ver álbum','link-btn');
       if(document.activeElement===run.turn)run.next.querySelector('button').focus({preventScroll:true});
     }
   };
   if(duration)run.timer=setTimeout(finish,duration);else finish();
 }
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake()});
 document.addEventListener('input',e=>{if(e.target.dataset.rcFilter==='term'){filter.term=e.target.value;limit=30;refresh()}});
 document.addEventListener('change',async e=>{
   const t=e.target,k=t.dataset.rcFilter,p=t.dataset.rcPref;
   if(k&&k!=='term'){filter[k]=t.value;limit=30;refresh()}
   if(!['order','size','fx'].includes(p))return;
   const value=t.value;
   try{await C.update(s=>{s[p]=value});if(p!=='fx')refresh()}
   catch{t.value=C.state()[p];toast('No se guardó la preferencia.')}
 });
 document.addEventListener('click',async e=>{
   const b=e.target.closest('[data-rc]');if(!b||closing)return;
   const a=b.dataset.rc,id=Number(b.dataset.card);
   if(a==='album')openAlbum();
   if(a==='lobby'){active=false;render();window.scrollTo(0,0)}
   if(a==='collect')show();
   if(a==='reset'){filter=filters();limit=30;render()}
   if(a==='more'){limit+=30;refresh()}
   if(a==='detail')detail(id);
   if(a==='close')dismiss();
   if(a==='open')dismiss('album');
   if(a==='next'&&stage?.phase==='done')ready(stage);
   if(a==='replay'&&C.counts().owned.has(id)){await dismiss();show(id)}
   if(a==='backup')rvDownloadLegacy('rview-before-cards-232').catch(()=>toast('No se pudo recuperar la copia.'));
   if(a==='fav'||a==='pin'){
     const k=a==='fav'?'favorites':'display',el=dialog;
     b.disabled=true;
     try{
       await C.update(s=>{
         if(s[k].includes(id))s[k]=s[k].filter(v=>v!==id);
         else if(k!=='display'||s[k].length<5)s[k]=[...s[k],id];
       });
       if(active)render();if(dialog===el)detail(id);
     }catch{b.disabled=false;el.querySelector('.rc-alert').textContent='No se pudo guardar el cambio.'}
   }
 });
 window.addEventListener('keydown',e=>{
   if(dialog&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();dismiss()}
   else if(active&&e.key==='Escape'&&!document.querySelector('.h3-dialog[open],.h3-cinema[open]')&&$('#modal-layer').hidden&&!e.target.matches('input,select')){leave();render();window.scrollTo(0,0)}
 },true);
 return {wake,leave,stats,record,openAlbum};
})();
globalThis.rvAlbum=rvAlbum;

