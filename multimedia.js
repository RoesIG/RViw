'use strict';
globalThis.rvMedia=(()=>{
 const C=rvCinema;
 const sheet=document.createElement('dialog');
 sheet.id='cv-panel';sheet.setAttribute('aria-labelledby','cv-title');
 document.body.append(sheet);
 let session;
 const find=q=>sheet.querySelector(q);
 const act=(id,text,cls='outline',attr='')=>`<button type="button" class="btn small ${cls}" data-cv-act="${id}" ${attr}>${text}</button>`;
 const icon=(name,size=16)=>svg(name,size);
 const titleOf=obj=>obj.title||obj.name;
 const fields={poster:'Portada',back:'Fondo',logo:'Logotipo',cover:'Portada',profile:'Retrato',links:'Sagas de TMDB',design:'Acabado'};
 const previousSettings=renderSettings;
 renderSettings=function(){
  const last=rv210Recent(store.entries)[0]||store.entries.find(e=>e.poster);
  const posterURL=last&&C.image(last.poster)&&!last.poster.startsWith('https:')?last.poster:'assets/demo-batman.webp';
  return `<section class="panel cv-settings" id="cv-appearance">
    <div class="cv-options"><h3>Apariencia</h3>
     <div class="cv-modes" role="group" aria-label="Aspecto de RViw">
     ${['cinema','classic'].map((m,i)=>`<button type="button" class="cv-choice" data-cv-mode="${m}" aria-pressed="${C.on()===!i}">
      <span class="cv-example" aria-hidden="true"><img ${rv33Image(posterURL)} alt=""><i></i></span>
      <span>${i?'Modo clásico':'Cinematográfica'}<small>RViw ${i?'3.0':'3.3.2'}</small></span><span class="cv-check">${icon('check',15)}</span></button>`).join('')}</div>
    <p class="small-text" id="cv-mode-note">${modeNote()}</p></div>
    <div class="cv-config"><div class="cv-level"><label for="cv-level">Intensidad general</label><output for="cv-level">${C.intensity()} %</output></div>
    <input id="cv-level" type="range" min="0" max="100" step="5" value="${C.intensity()}" ${C.on()?'':'disabled'}>
    ${globalThis.rvFocus?.options()||''}<label class="cv-tick"><input id="cv-logos" type="checkbox" ${C.prefs().logos===false?'':'checked'} ${C.on()?'':'disabled'}> Mostrar logotipos disponibles</label>
    <div class="cv-scan">${act('metadata','Revisar metadatos de TMDB')}<button type="button" class="link-btn" data-cv-act="backup">Copia anterior</button></div></div>
   </section>`+(globalThis.rvVault?.panel()||'')+previousSettings();
 };
 function modeNote(){
  return C.on()?'Fondos en Inicio, fichas, Tops y álbumes. Ajusta cada imagen desde su ficha.':'Composición de la 3.0. Las imágenes que elegiste siguen guardadas.';
 }
 let saving=false;
 async function preference(delta){
  if(saving)return;
  saving=true;
  const root=$('#cv-appearance');
  root.inert=true;
  try{await C.write(()=>({settings:delta}))}
  catch(err){toast(err.message)}
  finally{
   saving=false;root.inert=false;
   for(const b of $$('[data-cv-mode]',root))b.setAttribute('aria-pressed',String((b.dataset.cvMode==='cinema')===C.on()));
   const slider=$('#cv-level',root),logos=$('#cv-logos',root);
   slider.value=C.intensity();slider.disabled=logos.disabled=!C.on();logos.checked=C.prefs().logos!==false;
   $('output',root).textContent=C.intensity()+' %';$('#cv-mode-note',root).textContent=modeNote();rvFocus.setting(root,preference);C.sync();
  }
 }
 function begin(kind,title,kicker){
  if(session)return;
  const s=session={kind,lib:store,focus:document.activeElement,ctrl:new AbortController(),files:[],busy:false};
  sheet.innerHTML=`<div class="cv-shell"><header><div><div class="eyebrow">${esc(kicker)}</div><h2 id="cv-title">${esc(title)}</h2></div>${act('exit','×','ghost','aria-label="Cerrar"')}</header><div class="cv-body"></div><footer><span class="cv-status" role="status"></span><div class="actions">${act('exit','Cancelar')}${act('save','Guardar cambios','primary','disabled')}</div></footer></div>`;
  sheet.showModal();sheet.classList.toggle('cv-metadata',kind==='meta');
  return s;
 }
 function close(){
  const s=session;if(!s||s.busy)return;
  s.ctrl.abort();s.search?.abort();session=null;sheet.close();sheet.replaceChildren();
  if(s.focus?.isConnected)s.focus.focus({preventScroll:true});
 }
 function message(text,isError=false){
  const el=find('.cv-status');if(!el)return;
  el.textContent=text;el.classList.toggle('cv-error',isError);
 }
 function dirty(s){
  s.changed=true;
  find('[data-cv-act="save"]').disabled=false;
  message('Cambios sin guardar');
 }
 const hint=s=>!C.active()||s.tab==='logo'&&C.prefs().logos===false?'Esa imagen está oculta con tu configuración actual.':'';
 function open(kind,id,memberId){
  const character=kind==='character';
  const obj=character?characterById(id):kind==='actor'?rvActor(id):kind==='collection'?collectionById(id):byId(id);
  if(!obj||session)return;
  const album=kind==='collection',actor=kind==='actor';
  const s=begin(kind,titleOf(obj),character?'Fondo del Top de personajes':album?'Imágenes y sagas':actor?'Retrato y fondo del Top':'Imágenes de la ficha');
  const primary=actor?'profile':album?'cover':'poster';
  const data=C.item(kind,id);
  const cover={url:(album?obj.cover:obj.poster)||'',view:album?collectionCoverView(obj):posterView(obj)};
  if(actor)cover.inherit=!store.actorMeta?.some(a=>a.id===id&&a.poster);
  if(kind==='work')cover.customized=!!obj.posterCustomized;
  const defaults={...data,cuts:structuredClone(data.cuts||{}),links:(data.links||[]).map(l=>({...l}))};
  Object.assign(s,{id,obj,memberId,album,actor,character,primary,tab:character?'back':primary,cover,original:cover,data:defaults,lookups:new Map(),
   tabs:character?['back']:actor?['profile','back']:album?['cover','back','design','links']:['poster','back','logo'],
   source:'',sagas:new Map(),files:[],limit:18,changed:false,results:[],serial:0});
  if(album)s.works=C.members(obj);
  if(character)s.works=rvIdentity.works(obj);
  if(actor)s.works=rvFocus.works(obj);
  shell(s);
  if(album&&C.connected())for(const link of defaults.links.slice(0,3))details(s,link.id).catch(()=>{});
 }
 function shell(s){
  find('.cv-body').innerHTML=`${s.tabs.length>1?`<div class="cv-tabs" role="group" aria-label="Apartados">${s.tabs.map(f=>act('tab',fields[f]+(f==='links'&&s.data.links.length?' · '+s.data.links.length:''),'ghost',`data-field="${f}" aria-pressed="${s.tab===f}"`)).join('')}</div>`:''}<div class="cv-content"></div>`;
  find('.cv-body').scrollTop=0;
  s.serial++;
  if(s.tab==='links')linkPanel(s);else if(s.tab==='design')rvIdentity.design(s,sheet,dirty);else gallery(s);
 }
 function current(s){
  if(s.tab==='back'&&(s.actor||s.character)){
   const picked=rvFocus.resolve(s.kind,s.obj,s.data);
   s.refEntry=picked.e;
   s.autoCut=picked.cut;
   if(s.data.source==='manual')return s.data.back||null;
   return picked.selected?.url?picked.selected:s.data.source==='none'?null:s.resolved?.get(picked.e?.id)||null;
  }
  if(s.tab==='back'&&s.kind==='work'&&!s.data.back&&s.where==='top'&&C.image(s.obj.backdrop))return {url:s.obj.backdrop};
  if(s.tab===s.primary)return s.cover;
  if(s.tab==='logo'&&s.data.text)return null;
  return s.data[s.tab]||s.automatic||null;
 }
 function gallery(s){
  const f=s.tab,wide=f==='back',logo=f==='logo',isMain=f===s.primary;
  s.automatic=wide?{url:s.album?C.collectionSource(s.obj,s.data):s.character?rvIdentity.charImage(s.obj,true)?.url:s.obj.backdrop}:null;
  s.files=[];s.limit=18;
  const sources=s.album||s.character||s.actor&&wide?[...s.data.links.map(l=>['c:'+l.id,'Saga · '+l.name]),...s.works.filter(e=>C.validId(e.tmdbId)||e.poster||e.backdrop||C.item('work',e.id).back).map(e=>['w:'+e.id,'Obra · '+e.title])]:[];
  if(wide&&(s.actor||s.character)&&s.data.source!=='manual'){
   const ref=rvFocus.resolve(s.kind,s.obj,s.data).e;if(ref)s.source='w:'+ref.id;
  }
  if(!sources.some(([x])=>x===s.source))s.source=sources[0]?.[0]||'';
  find('.cv-content').innerHTML=`<div class="cv-workbench">
   <section class="cv-left"><div class="cv-fitbox"><div class="cv-stage ${wide?'cv-wide':logo?'cv-mark':''}"></div></div>
   <div class="cv-controls"></div>
   ${s.album&&wide?`<div class="cv-albummode"><label for="cv-scene">Fondo de la página izquierda</label><select id="cv-scene"><option value="page">Cambia al pasar de obra</option><option value="fixed" ${s.data.fixed?'selected':''}>Fijo para toda la colección</option></select><p class="small-text">La vista rápida usa el fondo de la colección.</p></div>`:''}
   </section>
   <section class="cv-browser"><div class="cv-tools">${act('upload',C.landscape+' Cargar imagen','outline')}<input type="file" accept="image/png,image/jpeg,image/webp" hidden id="cv-file">
   ${act('auto',isMain?'Restaurar original':'Automático','ghost')}${logo?act('text','Solo título','ghost'):''}</div>
   ${wide&&(s.actor||s.character)?'<div class="f33-source"></div>':''}${s.album||s.character||s.actor&&wide?`<div class="cv-source">${sources.length?`<select id="cv-source" aria-label="Origen de las imágenes">${sources.map(([k,t])=>`<option value="${esc(k)}" ${k===s.source?'selected':''}>${esc(t)}</option>`).join('')}</select>`:''}${s.album?act('sagas',s.data.links.length?'Ver sagas':'Vincular saga'):''}</div>`:''}
   <div class="cv-caption" role="status"></div><div id="cv-gallery" tabindex="0" aria-label="Galería de imágenes" class="cv-tiles ${wide||logo?'cv-land':''}"></div>
   <div class="cv-next" hidden>${act('more','Mostrar más','outline','aria-controls="cv-gallery"')}<span class="cv-left-count"></span></div>
   <p class="small-text cv-tip">${esc(!isMain&&hint(s)|| (s.memberId?'Este es el fondo del personaje. También se usa en los Tops personalizados donde elijas esta variante.':s.character?'Automático usa la obra de su interpretación más valorada. Este fondo es independiente de sus retratos.':s.album?'Vincular deja intactos el nombre, las portadas elegidas y el orden de tus obras.':s.actor&&wide?'Selecciona un personaje o una obra como referencia. Al elegir una fotografía concreta se activa Personalizado.':s.actor?'El retrato se aplica al actor. Tus personajes y las imágenes de Legado se conservan.':wide?'Al elegir un fondo fijo también se usará en Inicio, incluso al ver nuevos capítulos.':logo?'Si falta un logotipo legible, la ficha muestra el título escrito.':'El encuadre se conserva en la biblioteca y en las fichas.'))}</p>
   </section></div>`;
  preview(s);populate(s);
 }
 function preview(s){
  s.drawID=(s.drawID||0)+1;
  const f=s.tab,stage=find('.cv-stage'),controls=find('.cv-controls');
  if(f==='back'&&s.kind==='work'&&!s.where&&UI.page==='top')s.where='top';
  const obj=current(s),available=C.image(obj?.url);
  const v=C.view(f,obj?.view),wide=f==='back',logo=f==='logo',auto=f!==s.primary&&!s.data[f]&&!(logo&&s.data.text);
  if(wide){
   const source=find('.f33-source');
   if(source)rvFocus.sourceControls(s,source,()=>{dirty(s);gallery(s)});
   
   for(const el of sheet.querySelectorAll('[data-cv-act="choose"]'))el.setAttribute('aria-pressed',String(s.files[+el.dataset.i]?.url===obj?.url));
   rvFocus.editor(s,sheet,obj,()=>dirty(s),()=>preview(s));return;
  }
  stage.replaceChildren();
  const placeholder=()=>{stage.textContent=logo?titleOf(s.obj):'Sin imagen disponible'};
  if(available){
   const im=document.createElement('img');im.alt='Vista previa';if(rvVault.key(obj.url))im.dataset.rv33Src=obj.url;else im.src=obj.url;
   if(wide||logo)C.frame(im,f,v);else im.style.cssText=posterStyle({posterView:v});
   im.onerror=()=>{if(stage.contains(im))placeholder()};
   stage.append(im);
  }else placeholder();
  const labelText=logo&&s.data.text?'Solo título':auto?'Automático':f===s.primary&&s.cover.url===s.original.url?'Actual':'Selección';
  const label=auto&&wide&&s.obj.type==='tv'?'Automático · serie o capítulo':labelText;
  const control=(key,text,min,max)=>`<label><span>${text}</span><input type="range" min="${min}" max="${max}" data-crop="${key}" value="${v[key]}"><output>${v[key]} %</output></label>`;
  controls.innerHTML=`<div class="cv-crophead"><b>${label}</b>${available?`<select id="cv-fit" aria-label="Encuadre"><option value="contain">Completa</option><option value="cover" ${v.mode==='cover'?'selected':''}>Rellenar</option></select>${act('flip','Invertir','outline',`aria-label="Invertir horizontalmente" title="Invertir horizontalmente" aria-pressed="${!!v.flip}"`)}${act('center','Restablecer','ghost')}`:''}</div>${available?control('zoom','Zoom',50,300)+control('x','Horizontal',0,100)+control('y','Vertical',0,100):''}`;
  for(const el of sheet.querySelectorAll('[data-cv-act="choose"]'))el.setAttribute('aria-pressed',String(s.files[+el.dataset.i]?.url===obj?.url));
 }
 function choose(s,src,view){
  const f=s.tab,val={url:src,view:C.view(f,view)};
  if(f==='back'){
   if(s.actor||s.character)s.data.source='manual';
   if(src!==s.data.back?.url){s.data.cuts={};s.autoCut=null}
  }
  if(f===s.primary){s.cover=val;s.coverChanged=true}
  else{s.data[f]=val;if(f==='logo')delete s.data.text}
  dirty(s);preview(s);
 }
 function adjust(s,prop,v){
  const f=s.tab,img=current(s);if(!img)return;
  const val=Object.assign(C.view(f,img.view),{[prop]:v});
  if(f===s.primary){s.cover={url:img.url,view:val};s.coverChanged=true}
  else s.data[f]={url:img.url,view:val};
  const tag=find('.cv-stage img');
  if(tag){
   if(f==='logo'||f==='back')C.frame(tag,f,val);
   else tag.style.cssText=posterStyle({posterView:val});
  }
  find('.cv-crophead b').textContent='Selección';dirty(s);
 }
 function thumbs(s,msg='',append=false){
  const body=find('.cv-tiles'),f=s.tab;
  const files=s.files.slice(0,s.limit);
  find('.cv-caption').textContent=msg||(s.files.length?s.files.length+(s.files.length===1?' imagen disponible':' imágenes disponibles'):'No hay imágenes para esta selección.');
  if(!append){body.replaceChildren();body.scrollTop=0}
  const first=body.childElementCount,scroll=body.scrollTop,selected=current(s)?.url;
  const html=files.slice(first).map((x,offset)=>{
   const i=first+offset;
   const desc=x.label||[x.iso_639_1?.toUpperCase(),x.width&&x.height?x.width+' × '+x.height:''].filter(Boolean).join(' · ')||fields[f];
   return `<button class="cv-pick" aria-pressed="${x.url===selected}" data-cv-act="choose" data-i="${i}" title="${esc(desc)}" aria-label="${esc(fields[f]+' '+(i+1)+' · '+desc)}"><img ${rv33Image(x.thumb||x.url)} decoding="async" loading="lazy" alt=""><span>${esc(x.label||x.iso_639_1?.toUpperCase()||'')}</span><i>${icon('check',14)}</i></button>`;
  }).join('');
  body.insertAdjacentHTML('beforeend',html);
  const next=find('.cv-next'),left=s.files.length-files.length;
  next.hidden=left===0;
  find('.cv-left-count').textContent=left===1?'Queda 1 imagen':'Quedan '+left+' imágenes';
  find('[data-cv-act=more]').setAttribute('aria-label','Mostrar más · '+left+' pendientes');
  if(append){
   if(!left)body.focus({preventScroll:true});
   body.scrollTop=scroll;
  }
 }
 const unique=files=>[...new Map(files.filter(x=>C.image(x.url)).map(x=>[x.url,x])).values()];
 async function populate(s){
  const serial=++s.serial,f=s.tab;
  const valid=()=>s===session&&s.serial===serial;
  const src=s.source,stillHere=()=>!s.ctrl.signal.aborted&&valid();
  const obj=s.album||s.character||s.actor&&f==='back'?s.works.find(e=>'w:'+e.id===src):s.obj;
  const saga=s.album?s.data.links.find(x=>'c:'+x.id===src):null;
  const person=s.actor&&f==='profile'&&/^tmdb:\d+$/.test(s.id)?Number(s.id.slice(5)):null;
  const saved=saga?saga[f]:(s.album||s.character||s.actor&&f==='back')&&obj?(f==='cover'?obj.poster:C.item('work',obj.id).back?.url||obj.backdrop):'';
  let files=C.image(saved)?[{url:saved,label:'Principal'}]:[];
  s.files=files;
  if(!C.connected()||!saga&&!person&&!C.validId(obj?.tmdbId)){
   thumbs(s,!C.connected()?'Puedes cargar un archivo. Para ver la galería, conecta TMDB en Ajustes.':s.character?'Puedes cargar tu propio fondo.':s.album?'Elige una obra o vincula una saga.':'Puedes usar una imagen propia para esta ficha manual.');
   return;
  }
  thumbs(s,'Buscando imágenes en TMDB…');
  try{
   let data;
   if(saga)data=(await details(s,saga.id)).images;
   else if(person)data=await C.request('person/'+person+'/images',{},s.ctrl.signal);
   else{
    const token=obj.type+'/'+obj.tmdbId;
    if(!s.lookups.has(token)){
     const pending=C.images(obj,s.ctrl.signal);
     s.lookups.set(token,pending);
     pending.catch(()=>s.lookups.delete(token));
    }
    data=await s.lookups.get(token);
   }
   if(!stillHere())return;
   const list=C.ranked(data,f);
   const auto=C.ranked(data,f,true).find(i=>f!=='logo'||['es',null].includes(i.iso_639_1)||obj?.title===obj?.originalTitle);
   if((s.actor||s.character)&&f==='back'&&auto&&obj){s.resolved??=new Map();s.resolved.set(obj.id,auto)}
   if(!s.album&&!s.character&&!s.actor&&auto&&['back','logo'].includes(f))s.automatic=auto;
   if(!s.album&&f==='back'&&s.obj.type==='tv'){
    const ep=rv233Activity(s.obj);
    if(ep?.episode){
     const d=await C.request('tv/'+s.obj.tmdbId+'/season/'+ep.season+'/episode/'+ep.episode+'/images',{include_image_language:'null,es,en'},s.ctrl.signal).catch(()=>null);
     if(!stillHere())return;
     const stills=C.ranked(d,'still').map(i=>({...i,label:'T'+ep.season+' · E'+ep.episode,still:true}));list.unshift(...stills);
    }
   }
   const tiles=list.map(i=>({...i,thumb:C.url(i.file_path,i.still?'w300':person?'w185':f==='back'||f==='logo'?'w300':'w185')}));
   s.files=unique([...files,...tiles]);thumbs(s);preview(s);
  }catch(err){if(stillHere())thumbs(s,'No se pudo consultar la galería. '+err.message)}
 }
 async function upload(s,file){
  if(!file)return;
  const serial=s.serial,field=s.tab;
  if(!['image/webp','image/jpeg','image/png'].includes(file.type)||file.size>20*1024*1024)throw Error('Usa PNG, JPG o WebP de hasta 20 MB.');
  const tmp=URL.createObjectURL(file);
  try{
   const im=await C.load(tmp);
   if(session!==s||serial!==s.serial)return;
   const canvas=document.createElement('canvas'),wide=field==='back',max=wide?1920:field==='logo'?1000:1200;
   const scale=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight));
   canvas.width=Math.max(1,Math.round(im.naturalWidth*scale));canvas.height=Math.max(1,Math.round(im.naturalHeight*scale));
   canvas.getContext('2d').drawImage(im,0,0,canvas.width,canvas.height);
   choose(s,canvas.toDataURL('image/webp',field==='logo'?0.95:0.9));
  }finally{URL.revokeObjectURL(tmp)}
 }

 // El vínculo aporta material gráfico y una referencia bibliográfica. Los slots siguen siendo personales.
 function reference(raw){
  if(!C.validId(raw?.id))return null;
  const id=Number(raw.id);
  return {id,name:String(raw.name||'Colección '+id).slice(0,300),cover:C.url(raw.poster_path,'w500'),back:C.url(raw.backdrop_path)};
 }
 async function details(s,id){
  if(!s.sagas.has(id)){
   const hot=C.request('collection/'+Number(id),{append_to_response:'images',include_image_language:'es,en,null'},s.ctrl.signal).then(raw=>{
    const link=reference(raw);
    if(!link||id!==link.id)throw Error('No se encontró la saga indicada.');
    const images=raw.images||{};
    link.cover||=C.ranked(images,'cover')[0]?.url||'';
    link.back||=C.ranked(images,'back',true)[0]?.url||'';
    return {link,images,parts:(raw.parts||[]).filter(p=>C.validId(p.id))};
   });
   s.sagas.set(id,hot);
   hot.catch(()=>s.sagas.delete(id));
  }
  return s.sagas.get(id);
 }
 function linkPanel(s){
  find('.cv-content').innerHTML=`<div class="cv-links"><div class="cv-suggest">
   <form id="cv-search" class="cv-source"><input type="search" name="name" maxlength="140" value="${esc(s.term??s.obj.name)}" aria-label="Nombre o ID de la saga" placeholder="Nombre o ID de TMDB" required><button class="btn small outline">Buscar</button></form>
   <div class="cv-caption" role="status"></div><div class="cv-results"></div></div>
   <div class="cv-binding"><div class="cv-linked"></div><div class="cv-match"></div></div></div>`;
  linked(s);
  find('.cv-match').textContent='Elige una saga para comparar sus películas con el álbum. Tus obras conservarán su orden.';
  if(s.results.length)renderResults(s);
  else if(!s.attempted&&C.connected())search(s,s.obj.name,true);
  else find('.cv-caption').textContent=C.connected()?'Busca por nombre o ID.':'Conecta TMDB en Ajustes para buscar sagas.';
  if(s.data.links.length)compare(s,s.data.links[0].id);
 }
 function linked(s){
  const list=s.data.links;
  find('.cv-linked').innerHTML=`<h3>${list.length?'Vinculadas a este álbum':'Sin sagas vinculadas'}</h3>${list.map(l=>`<div class="cv-pair">${act('inspect',esc(l.name),'ghost',`data-id="${l.id}"`)}${act('unlink','Desvincular','outline',`data-id="${l.id}"`)}</div>`).join('')}<p class="small-text">${s.obj.kind==='universe'?'Puedes vincular varias sagas. La primera con fondo disponible da imagen al universo.':'Puedes elegir otra saga para reemplazar el vínculo.'} Tus portadas personalizadas se conservan.</p>`;
  find('[data-field="links"]').textContent=fields.links+(list.length?' · '+list.length:'');
 }
 function renderResults(s){
  find('.cv-caption').textContent=s.results.length?'Elige una coincidencia para revisarla.':'Sin resultados. Prueba otro nombre o el ID de la colección.';
  find('.cv-results').innerHTML=s.results.map(l=>`<button class="cv-result" data-cv-act="inspect" data-id="${l.id}" aria-pressed="${s.inspect===l.id}">${l.cover?`<img ${rv33Image(l.cover)} alt="" loading="lazy">`:C.landscape}<span>${esc(l.name)}<small>TMDB · ${l.id}${l.matches?' · En tu álbum':''}</small></span></button>`).join('');
 }
 async function search(s,term,suggest=false){
  s.attempted=true;
  term=term.trim();s.term=term;s.search?.abort();
  const ctl=s.search=new AbortController();
  const live=()=>session===s&&s.tab==='links'&&!ctl.signal.aborted;
  find('.cv-caption').textContent=suggest?'Buscando por nombre y por películas del álbum…':'Buscando en TMDB…';find('.cv-results').replaceChildren();
  const options=new Map();
  function add(v,match=false){
   const ref=reference(v);
   if(ref)options.set(ref.id,{...ref,matches:match||!!options.get(ref.id)?.matches});
  }
  try{
   if(!suggest&&/^\d+$/.test(term)&&C.validId(term)){
    const d=await details(s,+term);options.set(d.link.id,d.link);
   }else{
    const tasks=[C.request('search/collection',{query:term,include_adult:'false'},ctl.signal).then(data=>{for(const l of data.results||[])add(l)})];
    if(suggest){
     const movies=s.works.filter(e=>e.type==='movie'&&C.validId(e.tmdbId));
     // Una muestra repartida evita consultar un universo entero al abrir el panel.
     const sample=movies.length<=5?movies:Array.from({length:5},(_,i)=>movies[Math.round(i*(movies.length-1)/4)]);
     for(const m of sample)tasks.push(C.request('movie/'+m.tmdbId,{},ctl.signal).then(x=>add(x.belongs_to_collection,true)));
    }
    const out=await Promise.allSettled(tasks);
    if(!options.size&&out[0].status==='rejected')throw out[0].reason;
   }
   if(!live())return;
   s.results=[...options.values()].sort((x,y)=>Number(y.matches)-Number(x.matches)||x.name.localeCompare(y.name,'es'));
   renderResults(s);
   if(!suggest&&s.results.length===1)compare(s,s.results[0].id);
  }catch(err){if(live())find('.cv-caption').textContent=err.message}
 }
 async function compare(s,id){
  const target=find('.cv-match');
  s.inspect=id;s.candidate=null;target.textContent='Comprobando las películas…';
  for(const b of sheet.querySelectorAll('.cv-result'))b.setAttribute('aria-pressed',String(+b.dataset.id===id));
  const live=()=>session===s&&s.inspect===id&&target.isConnected;
  try{
   const d=await details(s,id);if(!live())return;
   const {link,parts}=d;s.candidate=d;
   const ids=entries=>new Set(entries.filter(x=>x.type==='movie'&&C.validId(x.tmdbId)).map(x=>Number(x.tmdbId)));
   const own=ids(s.works),all=ids(store.entries);
   const missing=parts.filter(p=>!own.has(Number(p.id)));
   const exists=s.data.links.some(l=>l.id===id),replace=s.obj.kind!=='universe'&&s.data.links.length;
   const pano=link.back||link.cover;
   target.innerHTML=`<div class="cv-sagapic">${pano?`<img ${rv33Image(pano)} alt="">`:''}<strong>${esc(link.name)}</strong></div>
    <div class="cv-pair"><b>${parts.length?(parts.length-missing.length)+' de '+parts.length+' en el álbum':'Sin lista de películas'}</b>${exists?'<span class="cv-badge">Vinculada</span>':act('link',replace?'Cambiar vínculo':'Vincular saga','primary')}</div>
    ${missing.length?`<details class="cv-missing" open><summary>Fuera del álbum · ${missing.length}</summary>${missing.map(p=>`<div><span>${esc(p.title||p.original_title||'Película '+p.id)}</span><small>${all.has(+p.id)?'En tu biblioteca':'Sin registrar'}</small></div>`).join('')}</details>`:''}
    <p class="small-text">Se comparan los identificadores de TMDB. Las fichas manuales pueden quedar fuera de la coincidencia. Vincular una saga deja intactas tus obras.</p>
    ${exists?`<div class="actions">${link.cover?act('saga-cover','Elegir portada'):''}${link.back?act('saga-back','Elegir fondo'):''}</div>`:''}`;
  }catch(err){if(live())target.textContent=err.message}
 }
 function bind(s,id){
  const link=s.candidate?.link;
  if(id){
   s.data.links=s.data.links.filter(l=>l.id!==id);
   if(s.source==='c:'+id)s.source='';
  }else{
   if(!link)return;
   if(s.obj.kind!=='universe')s.data.links=[];
   if(!s.data.links.some(x=>x.id===link.id))s.data.links.push({...link});
   s.source='c:'+link.id;
  }
  linked(s);dirty(s);if(s.inspect)compare(s,s.inspect);
 }
 function selectTab(s,f){
  if(!s.tabs.includes(f))return;
  s.search?.abort();s.tab=f;shell(s);
 }
 function prepare(s,lib){
  const {id,kind,data,album,actor}=s;
  if(lib!==s.lib)throw Error('La biblioteca ha cambiado. Abre de nuevo la ficha.');
  const found=s.character?characterById(id):actor?rvActor(id):album?collectionById(id):byId(id);
  if(!found||!actor&&found!==s.obj)throw Error('La ficha ya no está disponible.');
  const update={};
  {
   const items={...C.prefs(lib).items};
   if(s.coverChanged&&!data.original&&(C.image(s.original.url)||!s.original.url)&&s.cover.url!==s.original.url)data.original=s.original;
   if(data.original?.url===s.cover.url&&JSON.stringify(data.original.view)===JSON.stringify(s.cover.view))delete data.original;
   if(!data.links?.length)delete data.links;
   if(!Object.keys(data.cuts||{}).length)delete data.cuts;
   items[C.key(kind,id)]=data;update.settings={items};
  }
  if(s.coverChanged){
   const photo=s.cover;
   const changes=album?{cover:photo.url,coverView:photo.view}:{poster:actor&&photo.inherit?'':photo.url,posterView:photo.view,...(actor?{}:{posterCustomized:photo.customized??true})};
   const table=actor?'actorMeta':album?'collections':'entries';
   if(actor&&!lib.actorMeta?.some(x=>x.id===id))update.extra={actorMeta:[...lib.actorMeta||[],{id,name:s.obj.name,starred:false,...changes}]};
   else update.rows={[table]:new Map([[id,changes]])};
  }
  return update;
 }
 async function commit(s,build,meta=false){
  if(s.busy||!s.changed)return;
  s.busy=true;sheet.inert=true;message('Guardando…');
  try{
   await C.write(build,meta);
   C.reset();s.busy=false;sheet.inert=false;close();
   if(s.kind==='work'&&UI.posterEditor&&s.coverChanged){UI.posterEditor=false;UI.posterDraft=null}
   const content=$('#modal-layer .modal'),top=content?.scrollTop;
   render();
   if(s.memberId&&rvTop())rvMemberProfile(rvTop(),rvMember(rvTop(),s.memberId));
   else if(s.character)renderCharacterProfile(s.id);
   else if(s.actor)rvActorProfile(s.id);
   else if(s.kind==='work'&&UI.detail?.id===s.id)renderDetailModal();
   const next=$('#modal-layer .modal');if(top&&next)next.scrollTop=top;
   toast(meta?'Metadatos actualizados. Se guardó una copia previa.':'Imágenes guardadas.');
  }catch(err){message(err.message||'No se pudo guardar.',true)}
  finally{s.busy=false;sheet.inert=false}
 }

 // Lista cerrada de metadatos externos. No se escriben título visible, año, notas, temporadas ni fechas de visionado.
 const names={overview:'Sinopsis',originalTitle:'Título original',runtime:'Duración',genres:'Géneros',releaseDate:'Estreno',backdrop:'Fondo de referencia',poster:'Portada ausente'};
 function metadata(){
  const s=begin('meta','Revisar metadatos','Biblioteca · TMDB');
  if(!s)return;
  const works=store.entries.filter(e=>C.validId(e.tmdbId)).sort((a,b)=>a.title.localeCompare(b.title,'es'));
  s.works=works;
  const available=works.length&&C.connected();
  find('.cv-body').innerHTML=`<div class="cv-meta">
    <p class="small-text">Elige las fichas que quieres consultar. Podrás revisar cada cambio antes de guardarlo. Se conservan tus títulos, notas, temporadas, imágenes elegidas y fechas de reproducción.</p>
    ${available?`<div class="cv-source"><select id="cv-scope" aria-label="Fichas que quieres consultar"><option value="all">Todas las vinculadas · ${works.length}</option><option value="movie">Películas</option><option value="tv">Series</option><optgroup label="Una sola ficha">${works.map((e,i)=>`<option value="${i}">${esc(e.title)} ${esc(e.year||'')}</option>`).join('')}</optgroup></select>${act('scan','Consultar','primary')}</div>
    <label class="cv-tick"><input type="checkbox" id="cv-empty" checked> Solo completar datos ausentes</label>`:`<p>${C.connected()?'No hay fichas vinculadas a TMDB.':'Configura la conexión a TMDB en Ajustes para consultar los datos.'}</p>`}
    <div class="cv-report"></div></div>`;
  find('[data-cv-act="save"]').textContent='Aplicar selección';
 }
 function diff(e,raw,missing){
  if(Number(raw.id)!==Number(e.tmdbId))throw Error('La ficha recibida corresponde a otra obra.');
  const src=adaptTmdb(raw,e.type),rows=[];
  for(const [k,name] of Object.entries(names)){
   let value=src[k],old=e[k];
   const set=Array.isArray(old)?old.length>0:!!old;
   if(!value||Array.isArray(value)&&!value.length||missing&&set||k==='poster'&&(set||e.posterCustomized)||k==='backdrop'&&set||JSON.stringify(value)===JSON.stringify(old))continue;
   if(k==='runtime'&&(!Number.isInteger(value)||value<=0))continue;
   if(k==='releaseDate'&&!/^\d{4}-\d{2}-\d{2}$/.test(value))continue;
   if(['backdrop','poster'].includes(k)&&!C.image(value))continue;
   if(k==='originalTitle'||k==='overview')value=String(value).slice(0,k==='overview'?20000:300);
   if(k==='genres')value=value.filter(x=>typeof x==='string'&&x).slice(0,25);
   if(value?.length===0)continue;
   rows.push({e,k,name,value,old});
  }
  return rows;
 }
 function fmt(field,v){
  if(!v||Array.isArray(v)&&!v.length)return 'Sin datos';
  if(['poster','backdrop'].includes(field))return `<img ${rv33Image(v)} alt="Nueva imagen de TMDB" loading="lazy">`;
  return esc(Array.isArray(v)?v.join(', '):String(v)+(field==='runtime'?' min':''));
 }
 function setCount(s){
  const n=sheet.querySelectorAll('[data-edit]:checked').length;
  s.changed=n>0;const save=find('[data-cv-act="save"]');save.disabled=!s.changed;
  save.textContent='Aplicar selección'+(n?' · '+n:'');
 }
 async function scan(s){
  if(s.running){s.scanCtrl.abort();return}
  const scope=find('#cv-scope').value,missing=find('#cv-empty').checked;
  const list=s.works.filter((e,i)=>scope==='all'||scope===e.type||scope===String(i));
  if(!list.length){message('No hay fichas de ese tipo.');return}
  const target=find('.cv-report'),btn=find('[data-cv-act="scan"]');
  const ctl=s.scanCtrl=new AbortController();
  const signal=ctl.signal;
  const errors=[],groups=[];let at=0,done=0,halt=false;
  s.running=true;btn.textContent='Detener';target.replaceChildren();setCount(s);
  find('#cv-scope').disabled=find('#cv-empty').disabled=true;
  const progress=()=>{if(s===session)message(`Consultando ${done} de ${list.length}…`)};
  progress();
  async function work(){
   while(at<list.length&&!halt&&!signal.aborted&&session===s){
    const e=list[at++];
    try{
     const raw=await C.request(e.type+'/'+e.tmdbId,{},signal);
     const changes=diff(e,raw,missing);if(changes.length)groups.push({e,changes});
    }catch(err){
     if(signal.aborted)return;
     if(/token|429|401|403/i.test(err.message)||errors.length>=4&&!groups.length)halt=true;
     errors.push(e.title+' · '+err.message);
    }
    done++;progress();
   }
  }
  await Promise.all([work(),work()]);
  if(session!==s)return;
  s.running=false;btn.textContent='Consultar';find('#cv-scope').disabled=find('#cv-empty').disabled=false;
  if(signal.aborted){message('Consulta cancelada. No se guardaron cambios.');return}
  message(`${done} de ${list.length} revisadas · ${groups.length} con cambios${errors.length?' · '+errors.length+' con error':''}${halt?' · Pausada':''}`);
  s.edits=[];
  target.innerHTML=`${errors.length?`<details class="cv-errors"><summary>No se pudieron consultar ${errors.length} fichas</summary>${errors.map(t=>`<p>${esc(t)}</p>`).join('')}</details>`:''}
   ${groups.length?`<div class="cv-pair"><span>Se guardará una copia previa en este navegador.</span>${act('all','Desmarcar todo','ghost')}</div>`:'<p class="small-text">Sin cambios disponibles para esta selección.</p>'}${groups.sort((a,b)=>a.e.title.localeCompare(b.e.title,'es')).map(({e,changes})=>`<details class="cv-diff" ${groups.length===1?'open':''}><summary>${esc(e.title)} · ${changes.length}</summary>${changes.map(row=>`<label><input type="checkbox" data-edit="${s.edits.push(row)-1}" checked><span><b>${row.name}</b><small>${fmt(row.k,row.old)}</small><span>${fmt(row.k,row.value)}</span></span></label>`).join('')}</details>`).join('')}`;
  setCount(s);
 }
 function apply(s){
  if(s.running)return;
  const picks=Array.from(sheet.querySelectorAll('[data-edit]:checked'),x=>s.edits[+x.dataset.edit]);
  if(!picks.length)return;
  return commit(s,lib=>{
   const map=new Map();
   for(const {e,k,value,old} of picks){
    if(s.lib!==lib||byId(e.id)!==e||e[k]!==old)throw Error('La ficha cambió. Vuelve a consultar antes de aplicar.');
    map.set(e.id,{...map.get(e.id),[k]:value});
   }
   return {rows:{entries:map}};
  },true);
 }
 async function action(s,b){
  const op=b.dataset.cvAct,id=Number(b.dataset.id);
  if(!s||s.busy)return;
  switch(op){
   case 'exit':close();return;
   case 'save':return s.kind==='meta'?apply(s):commit(s,lib=>prepare(s,lib));
   case 'tab':selectTab(s,b.dataset.field);return;
   case 'sagas':selectTab(s,'links');return;
   case 'inspect':return compare(s,id);
   case 'link':bind(s);return;
   case 'unlink':bind(s,id);return;
   case 'saga-cover':case 'saga-back':{
    const f=op==='saga-cover'?'cover':'back';const ref=s.candidate?.link;
    if(ref?.[f]){s.source='c:'+ref.id;selectTab(s,f);choose(s,ref[f])}return;
   }
   case 'choose':{
    const src=s.files[+b.dataset.i]?.url;if(src)choose(s,src);return;
   }
   case 'more':s.limit+=18;thumbs(s,'',true);return;
   case 'flip':{
    const on=!current(s)?.view?.flip;adjust(s,'flip',on);b.setAttribute('aria-pressed',String(on));return;
   }
   case 'center':{
    const v=current(s);if(v?.url)choose(s,v.url,{mode:C.view(s.tab,v.view).mode,x:50,y:50,zoom:100});return;
   }
   case 'auto':
    if(s.tab==='back'){s.data.cuts={};s.autoCut=null;s.data.topHidden=false;if(s.actor||s.character)s.data.source='auto'}
    if(s.tab===s.primary){
     s.cover=s.data.original||s.original;s.coverChanged=true;
    }else{delete s.data[s.tab];if(s.tab==='logo')delete s.data.text}
    dirty(s);preview(s);return;
   case 'text':s.data.text=true;delete s.data.logo;dirty(s);preview(s);return;
   case 'upload':find('#cv-file').click();return;
   case 'scan':return scan(s);
   case 'all':{
    const checks=sheet.querySelectorAll('[data-edit]'),all=[...checks].every(x=>x.checked);
    for(const x of checks)x.checked=!all;b.textContent=all?'Marcar todo':'Desmarcar todo';setCount(s);return;
   }
  }
 }
 document.addEventListener('click',event=>{
  const btn=event.target.closest('button');if(!btn||btn.disabled||session)return;
  if(btn.dataset.cvOpen)open(btn.dataset.cvOpen,btn.dataset.cvId,btn.dataset.cvMember);
  if(btn.dataset.cvMode)preference({mode:btn.dataset.cvMode});
  if(btn.dataset.cvAct==='metadata')metadata();
  if(btn.dataset.cvAct==='backup')rvDownloadLegacy('rview-before-metadata-31').catch(e=>toast(e.message));
 });
 document.addEventListener('input',e=>{if(e.target.id==='cv-level')$('.cv-config output').textContent=e.target.value+' %'});
 document.addEventListener('change',e=>{
  const t=e.target;
  if(t.id==='cv-level')preference({intensity:+t.value,levels:rvFocus.levels(+t.value)});
  if(t.id==='cv-logos')preference({logos:t.checked});
 });
 document.addEventListener('submit',e=>{if(e.target.id==='api-form')C.reset()},true);
 sheet.addEventListener('click',e=>{
  e.stopPropagation();
  const b=e.target.closest('[data-cv-act]');
  if(b)action(session,b).catch(err=>message(err.message,true));
  else if(e.target===sheet)close();
 });
 sheet.addEventListener('submit',e=>{
  e.preventDefault();e.stopPropagation();
  if(e.target.id==='cv-search')search(session,e.target.elements.name.value);
 });
 sheet.addEventListener('error',e=>{
  if(e.target.tagName==='IMG'&&e.target.closest('.cv-sagapic,.cv-result,.cv-report,.cv-tiles')){
   const tile=e.target.closest('.cv-pick');e.target.hidden=true;
   if(tile){tile.disabled=true;tile.title='Imagen no disponible';tile.classList.add('cv-broken')}
  }
 },true);
 sheet.addEventListener('input',e=>{
  const t=e.target;e.stopPropagation();
  if(t.dataset.crop&&session.tab!=='back'){adjust(session,t.dataset.crop,+t.value);t.nextElementSibling.textContent=t.value+' %'}
 });
 sheet.addEventListener('change',e=>{
  e.stopPropagation();const s=session,t=e.target;
  if(t.id==='cv-scene'){s.data.fixed=t.value==='fixed';dirty(s)}
  if(t.id==='cv-source'){s.source=t.value;s.limit=18;populate(s)}
  if(t.id==='cv-fit')adjust(s,'mode',t.value);
  if(t.id==='cv-file'){upload(s,t.files[0]).catch(err=>{if(s===session)message(err.message,true)});t.value=''}
  if(t.hasAttribute('data-edit'))setCount(s);
 });
 sheet.addEventListener('cancel',e=>{e.preventDefault();close()});
 window.addEventListener('keydown',e=>{
  if(session&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close()}
 },true);
 sheet.addEventListener('keydown',e=>e.stopPropagation());
 return {version:'3.3.2',diff,open,preference};
})();
