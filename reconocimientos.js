'use strict';
// Los originales se relacionan por distinctionId. Las fichas mantienen su propio id y orden.
globalThis.rvRecognition=(()=>{
 const families=['merit','quality','actor-quality'];
 const labels={'merit':'Vis de Mérito',quality:'Cualidades de personajes','actor-quality':'Cualidades de actores'};
 const title=f=>f==='merit'?'mérito':'cualidad';
 const def=(id,s=store)=>s.distinctions?.find(d=>d.id===id);
 const usages=(id,s=store)=>rvDistAssignments(s).filter(x=>x.q.distinctionId===id);
 const count=n=>n===1?'1 asignación':n+' asignaciones';
 const baseColor=f=>f==='merit'?'#e7b3ff':'#c8a7f6';
 const defaults=f=>({name:'',description:'',iconType:f==='merit'?'default':'svg',iconValue:f==='merit'?'':'award',color:baseColor(f)});
 const chip=q=>`<span class="merit-chip rc32-chip" style="--merit-color:${rvDistColor(q.color)};${rv29Contrast(q.color)}">${meritIconMarkup(q,18)}<span>${esc(q.name||'Nueva distinción')}</span></span>`;
 const btn=(op,text,cls='outline',attrs='')=>`<button type="button" data-r32="${op}" class="btn small ${cls}" ${attrs}>${text}</button>`;
 function scopes(s){
  const list=[];
  for(const e of s.entries)list.push({o:e,key:['work',e.id],name:e.title,merit:true});
  for(const c of s.characters){
   list.push({o:c,key:['global',c.id],name:c.name+' · global'});
   for(const w of c.workQualities||[])list.push({o:w,key:['appearance',c.id,w.entryId],name:c.name+' · '+(s.entries.find(x=>x.id===w.entryId)?.title||'Obra')});
  }
  for(const a of s.actorMeta||[])list.push({o:a,key:['actor',a.id],name:a.name+' · actor'});
  for(const t of s.customTops)for(const m of t.members)list.push({o:m,key:['top',t.id,m.id],name:t.name+' · '+(s===store?rvMemberInfo(t,m).name:'Top personal')});
  return list;
 }
 function detach(s,id,dest){
  for(const {o,merit} of scopes(s)){
   const prop=merit?'meritCustom':'qualityCustom',order=merit?'meritOrder':'qualities';
   const matches=(o[prop]||[]).filter(q=>q.distinctionId===id);if(!matches.length)continue;
   if(dest){for(const q of matches)Object.assign(q,{distinctionId:dest.id,name:dest.name,description:dest.description});continue}
   const keys=new Set(matches.map(q=>'custom:'+q.id));
   o[prop]=o[prop].filter(q=>q.distinctionId!==id);
   o[order]=(o[order]||[]).filter(k=>!keys.has(k));
  }
  s.distinctions=s.distinctions.filter(d=>d.id!==id);
 }
 function revise(s,d,props){
  const old=def(d.id,s);
  if(!old){s.distinctions.push({...d});return}
  if(old.family!==d.family)throw Error('Comprueba el tipo de distinción.');
  Object.assign(old,props);
  for(const {q} of usages(d.id,s))Object.assign(q,{name:old.name,description:old.description});
 }
 // Solo se clonan las tablas de asignaciones. Las imágenes mantienen su referencia.
 function draft(lib){
  const copy=o=>({...o,qualityCustom:(o.qualityCustom||[]).map(q=>({...q})),qualities:[...o.qualities||[]]});
  return {distinctions:(lib.distinctions||[]).map(d=>({...d})),
   entries:lib.entries.map(e=>({...e,meritCustom:(e.meritCustom||[]).map(q=>({...q}))})),
   characters:lib.characters.map(c=>({...copy(c),workQualities:(c.workQualities||[]).map(copy)})),
   actorMeta:(lib.actorMeta||[]).map(copy),
   customTops:lib.customTops.map(t=>({...t,members:t.members.map(copy)}))};
 }
 async function commit(mutate,appearance=false){
  const lib=store;await rvCards.idle();
  if(lib!==store)throw Error('Cambió la biblioteca. Vuelve a abrir esta ficha.');
  const next=draft(lib);
  mutate(next);rvDistSync(next);
  if(appearance){
   // Un cambio de diseño no evalúa premios ni abre una edición histórica.
   await rvCinema.write(()=>({extra:next}));
  }else{
   const previous=Object.fromEntries(Object.keys(next).map(k=>[k,lib[k]]));
   Object.assign(lib,next);
   try{await saveStore()}catch(err){Object.assign(lib,previous);throw err}
  }
  if(UI.detail)UI.detail=byId(UI.detail.id)||UI.detail;
 }
 const dialog=document.createElement('dialog');
 dialog.id='rc32';dialog.setAttribute('aria-labelledby','rc32-title');document.body.append(dialog);
 const find=q=>dialog.querySelector(q);
 let session=null;
 function begin(options){
  if(session)return;
  session={...options,focus:document.activeElement,lib:store,query:'',filter:'all'};
  dialog.innerHTML=`<div class="rc32-shell"><header><div><div class="eyebrow"></div><h2 id="rc32-title"></h2></div>${btn('close','×','ghost','aria-label="Cerrar"')}</header><section class="rc32-body"></section><footer><div class="rc32-message" role="status"></div><div class="actions"></div></footer></div>`;
  dialog.showModal();return session;
 }
 function page(kind,kicker,heading,content,actions='',note=''){
  session.page=kind;dialog.dataset.page=kind;
  find('.eyebrow').textContent=kicker;find('h2').textContent=heading;
  find('.rc32-body').innerHTML=content;find('.rc32-body').scrollTop=0;
  find('footer .actions').innerHTML=actions;message(note);
 }
 function message(t,error=false){const el=find('.rc32-message');if(el){el.textContent=t;el.classList.toggle('error',error)}}
 function close(){
  if(!session||session.busy)return;
  const old=session;session=null;dialog.close();dialog.replaceChildren();
  if(old.focus?.isConnected)old.focus.focus({preventScroll:true});
 }
 const cancel=()=>btn('back',session.manager?'Volver':'Cancelar');
 function back(){if(session.manager&&session.page!=='manager')manager();else close()}
 const match=(d,v)=>{const label=rv217LibraryTerms([d.name,d.description,d.iconValue].join(' '));return rv217LibraryTerms(v).split(/\s+/).every(k=>label.includes(k))};
 const searchBox=(val='')=>`<label class="rc32-search">${svg('search',16)}<input type="search" placeholder="Buscar por nombre o descripción" value="${esc(val)}" aria-label="Buscar distinción"></label>`;
 function manager(){
  const s=session;
  const counts=new Map();
  for(const {q} of rvDistAssignments(store))counts.set(q.distinctionId,1+(counts.get(q.distinctionId)||0));
  s.counts=counts;s.existing=null;
  page('manager','Ajustes','Distinciones personalizadas',
   `<div class="rc32-tools">${searchBox(s.query)}<select aria-label="Tipo de distinción" id="rc32-filter">${['all',...families].map(f=>`<option value="${f}" ${s.filter===f?'selected':''}>${labels[f]||'Todas'}</option>`).join('')}</select>${btn('new',svg('plus',15)+' Crear','primary')}</div><div class="rc32-list"></div>`,
   btn('recover','Recuperar aspecto')+btn('close','Listo'), 'Solo el nombre y la descripción se comparten. Cada ficha conserva su color y símbolo.');
  list();
 }
 function list(){
  const s=session,defs=rvDistCatalog().filter(d=>match(d,s.query)&&(s.filter==='all'||s.filter===d.family));
  find('.rc32-list').innerHTML=families.map(f=>{
   const rows=defs.filter(d=>d.family===f);if(!rows.length)return '';
   return `<h3>${labels[f]} <small>${rows.length}</small></h3>${rows.map(d=>`<div class="rc32-row" data-key="${esc(d.id)}"><div>${chip(d)}${d.description?`<small>${esc(d.description)}</small>`:''}</div><span>${count(s.counts.get(d.id)||0)}</span><div class="actions">${btn('edit','Editar')}${btn('delete','Eliminar','ghost danger')}</div></div>`).join('')}`;
  }).join('')||'<p class="small-text">No hay distinciones que coincidan.</p>';
 }
 function locations(d){
  const hits=[];
  for(const {o,name,merit} of scopes(store)){
   const n=(o[merit?'meritCustom':'qualityCustom']||[]).filter(q=>q.distinctionId===d.id).length;
   if(n)hits.push(esc(name)+(n>1?' ×'+n:''));
  }
  return hits.length?`<details class="rc32-locations"><summary>Ver dónde se usa</summary><ul>${hits.map(n=>`<li>${n}</li>`).join('')}</ul></details>`:'';
 }
 // Comparación local por propietario y asignación. No se importa la biblioteca de origen.
 const backupKeys=[
   ['metadata-31','Antes de actualizar los metadatos'],['import','Antes de importar'],
   ['fix-3','Antes de rectificar'],['clear-3','Antes de vaciar'],
   ['3','Antes de Legado'],['cards-232','Antes de los cromos'],
   ['qualities-2.28','Antes de las cualidades por obra'],['tops-v2','Antes de los Tops']
 ];
 function styleIndex(lib){
   const map=new Map();
   for(const {o,name,key,merit} of scopes(lib)){
     if(key.some(x=>x==null||x===''))continue;
     for(const q of o[merit?'meritCustom':'qualityCustom']||[]){
       if(!q.id)continue;
       const k=JSON.stringify([...key,q.id]);
       map.set(k,map.has(k)?null:{q,name,family:merit?'merit':key[0]==='actor'?'actor-quality':'quality'});
     }
   }
   return map;
 }
 const styleOf=q=>({color:q.color,iconType:q.iconType,iconValue:q.iconValue});
 const stamp=q=>JSON.stringify([q.distinctionId,q.name,q.description,styleOf(q)]);
 function compare(raw){
   const old=styleIndex(rv3.verify(raw)),matches=[];
   for(const [k,item] of styleIndex(store)){
     const past=old.get(k);
     if(!past||!item||item.family!==past.family)continue;
     const {q,name,family}=item,ref=past.q;
     if(q.distinctionId!==ref.distinctionId&&rvDistKey(family,q)!==rvDistKey(family,ref))continue;
     const style=styleOf(rvDistDefinition(ref,family,ref.distinctionId));
     const changed=style.color.toLowerCase()!==q.color.toLowerCase()||style.iconType!==q.iconType||style.iconValue!==q.iconValue;
     if(changed)matches.push({k,q,name,stamp:stamp(q),style});
   }
   return matches;
 }
 function recover(){
   session.matches=[];
   page('recover','Ajustes · Distinciones','Recuperar aspecto',
     `<p>Compara una copia anterior con tu biblioteca. Solo se recuperan el color y el símbolo de las asignaciones que elijas.</p>
     <label class="rc32-field">Copia JSON de RViw<input id="rc34-file" type="file" accept=".json,application/json"></label>
     <div class="rc32-tools"><select id="rc34-key" aria-label="Copia interna">${backupKeys.map(([k,t])=>`<option value="${k}">${t}</option>`).join('')}</select>${btn('internal','Comparar copia interna')}</div>
     <div class="rc34-compare"></div>`,cancel()+btn('restore','Recuperar selección','primary','disabled'));
 }
 function resetCompare(s){
   s.matches=[];find('.rc34-compare').replaceChildren();find('[data-r32=restore]').disabled=true;
   message('Buscando coincidencias…');return s.request=Symbol();
 }
 function showCompare(s,id,raw){
   if(session!==s||s.page!=='recover'||id!==s.request)return;
   if(!raw)throw Error('No hay una copia de ese momento en este navegador. Puedes probar otra o abrir un JSON.');
   const matches=s.matches=compare(raw);
   find('.rc34-compare').innerHTML=matches.map(({name,q,style},n)=>`<label>
    <input type="checkbox" value="${n}"><span>${esc(name)}</span>${chip(q)}<small>→</small>${chip({...q,...style})}</label>`).join('');
   message(matches.length?matches.length+' con cambios. A la izquierda ves el aspecto actual y a la derecha el anterior.':'Sin diferencias recuperables para las mismas asignaciones.');
   find('.rc34-compare').onchange=()=>{find('[data-r32=restore]').disabled=!find('.rc34-compare input:checked')};
 }
 async function fromFile(s,file){
   const id=resetCompare(s);
   const raw=JSON.parse(await file.text());showCompare(s,id,raw);
 }
 async function fromInternal(s){
   const id=resetCompare(s),key='rview-before-'+find('#rc34-key').value;
   let raw;
   if(rvStorageMode==='fallback')raw=JSON.parse(localStorage.getItem(key)||'null');
   else{
     const db=await getDb();
     raw=await new Promise((ok,bad)=>{
       const req=db.transaction('settings').objectStore('settings').get(key);
       req.onsuccess=()=>ok(req.result);req.onerror=()=>bad(req.error);
     });
   }
   showCompare(s,id,raw);
 }
 async function restoreStyles(s){
   const selected=[...dialog.querySelectorAll('.rc34-compare input:checked')].map(el=>s.matches[Number(el.value)]);
   if(!selected.length||!confirm('¿Recuperar el color y el símbolo de '+count(selected.length)+'?'))return;
   await write(s,model=>{
     const index=styleIndex(model);
     for(const item of selected){
       const q=index.get(item.k)?.q;
       if(!q||stamp(q)!==item.stamp)throw Error('La asignación cambió. Vuelve a comparar la copia.');
       Object.assign(q,item.style);
     }
   },true);
 }
 function deletion(d){
  const n=usages(d.id).length;session.existing=d;session.total=n;
  page('delete',labels[d.family],'Eliminar de la biblioteca',`<div class="rc32-confirm">${chip(d)}<p>${n?'Se quitará de '+count(n)+' y se eliminará su original.':'Esta distinción no tiene asignaciones.'} Se conservarán las notas, los Vis y el resto de las distinciones.</p>${locations(d)}<p>Si solo quieres quitarla de una ficha, usa «Quitar» en esa ficha.</p></div>`,cancel()+btn('destroy',n?'Eliminar de todas':'Eliminar original','danger'));
 }
 const svgNames=['Medalla','Estrella','Corazón','Música','Teatro','Mente','Comedia','Apertura','Llama','Corona','Escudo','Paleta','Trofeo','Vis','Capas','Película','Ojo','Reloj','Marca','Lápiz'];
 function editor(family,d=null,local=null,create=false){
  const s=session;s.family=family;s.existing=d;s.local=local;s.initial={...defaults(family),...d,...local};
  const v=s.initial,merit=family==='merit',linked=!!d,global=linked&&!!s.manager;

  s.color=v.color;s.type=v.iconType;s.value=v.iconValue;s.touch={};

  const picked=s.type==='emoji'?s.value:'';
  const choices=`<div class="rc32-icons">${CUSTOM_SVG_ICONS.map((x,i)=>btn('icon',svg(x,18),'ghost',`data-val="${x}" title="${svgNames[i]}" aria-label="${svgNames[i]}"`)).join('')}</div>`;
  const legend=s.where||labels[family];
  page('editor',legend,linked?(global?'Editar ':'Reutilizar ')+title(family):'Crear '+title(family),
   `<form id="rc32-form">
    ${create&&s.manager?`<label class="rc32-field">Tipo<select id="rc32-family">${families.map(f=>`<option value="${f}" ${f===family?'selected':''}>${labels[f]}</option>`).join('')}</select></label>`:''}
    ${!s.manager?`<div class="rc32-choice">${linked?`<b class="rc34-local">Solo esta ficha</b>`:'<b>Nueva distinción</b>'}${btn('library',svg('layers',15)+' Elegir existente')}${linked?btn('blank','Crear otra','ghost'):''}</div>`:''}
    <div class="rc32-grid"><div class="rc32-fields">
     <label class="rc32-field">Nombre<input name="label" required maxlength="${merit?24:36}" value="${esc(v.name)}" placeholder="${merit?'Cine puro':'Presencia escénica'}" autocomplete="off"></label>
     <label class="rc32-field">Descripción <textarea name="description" rows="3" maxlength="${merit?200:250}" placeholder="Qué quieres destacar">${esc(v.description)}</textarea></label>
     <details class="rc34-color"><summary><i style="background:${v.color}"></i>Color <b>${v.color}</b></summary>
       ${qualityColorControl(v.color,'color',merit?'mérito':'cualidad')}</details>
     <div class="rc32-preview"><small>Vista previa</small><div aria-live="polite"></div></div>
    </div><div class="rc32-fields"><div><b>Símbolo</b>${choices}</div>
    <label class="rc32-field">Emoji<input name="emoji" maxlength="24" placeholder="Escribe o pega un emoji" autocomplete="off" value="${esc(picked)}"></label>
    <div class="rc32-icons emojis">${CUSTOM_EMOJI_CHOICES.slice(0,20).map(x=>btn('emoji',x,'ghost',`data-val="${x}"`)).join('')}</div>
    <p class="small-text">El último símbolo o emoji que elijas se verá en la ficha.</p></div></div>
    ${linked?locations(d):''}
    ${s.manager&&linked?`<details class="rc32-locations"><summary>Vincular a otra distinción</summary><p class="small-text">Cada ficha mantendrá el color y el símbolo que tiene ahora.</p><div class="rc32-tools"><select aria-label="Distinción de destino" id="rc32-merge"><option value="">Elige un original</option>${rvDistOptions(family,'',d.id)}</select>${btn('merge','Vincular')}</div></details>`:''}</form>`,
    cancel()+btn('save',s.form?'Aplicar al borrador':linked&&global?'Guardar cambios':'Guardar','primary'));
  initPicker();scope();preview();
  if(!linked&&!create)find('[name=label]').focus({preventScroll:true});
 }
 function scope(){
  const s=session,local=!!s.existing&&!s.manager;
  for(const q of ['label','description'])find('[name='+q+']').readOnly=local;
  message(local?'El color y el símbolo son de esta ficha. Para cambiar el nombre o la descripción, ve a Ajustes.':s.existing?'El nombre y la descripción se comparten. El aspecto se usará solo en asignaciones nuevas.':s.form?'Confirma después con «Guardar Vis de Mérito».':'');
 }
 function preview(){
  const s=session,kind=s.type,value=s.value;
  const name=find('[name=label]').value.trim()||'Tu '+title(s.family);
  find('.rc32-preview div').innerHTML=chip({name,color:s.color,iconType:kind,iconValue:value});
  for(const b of dialog.querySelectorAll('[data-val]')){
   const r=b.dataset.r32;
   b.setAttribute('aria-pressed',String(r==='color'?s.color.toLowerCase()===b.dataset.val.toLowerCase():r==='emoji'?kind==='emoji'&&value===b.dataset.val:kind!=='emoji'&&(value||'award')===b.dataset.val));
  }
 }
 function initPicker(){
  const shell=find('.quality-color-shell'),field=find('.quality-color-picker');
  qualityColorPickerOpen(shell);
  shell.querySelector('.quality-color-trigger').remove();
  field.querySelector('.quality-color-actions').remove();
  field.querySelector('.quality-color-hex').name='hex';
  field.onAlbumColor=hex=>{
    if(session.color.toUpperCase()!==hex)session.touch.color=true;
    session.color=hex;find('[name=color]').value=hex;
    find('.rc34-color summary i').style.background=hex;
    find('.rc34-color summary b').textContent=hex;
    preview();
  };
  field.addEventListener('input',rvPickerInput);
  field.addEventListener('keydown',rvPickerKeys);
  field.addEventListener('click',ev=>{
    const swatch=ev.target.closest('.quality-color-preset');if(!swatch)return;
    field._hsv=qualityColorRgbToHsv(qualityColorHexToRgb(swatch.dataset.color));
    qualityColorPickerSync(field);
  });
 }




 function chooseIcon(value,emoji){
  const s=session;
  s.type=emoji?'emoji':'svg';s.value=value;s.touch.icon=true;
  find('[name=emoji]').value=emoji?value:'';
  find('[name=emoji]').setCustomValidity('');
  preview();
 }
 function catalog(){
  const s=session;
  s.returnHTML={values:[...dialog.querySelectorAll('[name]')].map(el=>[el.name,el.value]),touch:{...s.touch},type:s.type,value:s.value};
  page('catalog',labels[s.family],'Elegir existente',`${searchBox()}<div class="rc32-catalog"></div>`,btn('toedit','Volver'));
  showCatalog('');find('input').focus();
 }
 function showCatalog(query){
  const s=session,rows=rvDistCatalog(s.family).filter(d=>match(d,query));
  find('.rc32-catalog').innerHTML=rows.map(d=>`<button type="button" data-r32="use" data-key="${esc(d.id)}">${chip(d)}<small>${esc(d.description||'')}</small></button>`).join('')||'<p class="small-text">Sin coincidencias.</p>';
 }
 function resume(){
  const s=session,r=s.returnHTML;editor(s.family,s.existing,s.local);
  for(const [k,v] of r.values)find('[name='+k+']').value=v;
  const field=find('.quality-color-picker');field._hsv=qualityColorRgbToHsv(qualityColorHexToRgb(find('[name=color]').value));qualityColorPickerSync(field);
  s.color=find('[name=color]').value;s.value=r.value;s.type=r.type;s.touch=r.touch;scope();preview();
 }

 function result(){
  const s=session,merit=s.family==='merit',d=s.existing,local=!!d&&!s.manager,form=find('#rc32-form');
  const name=form.elements.label.value.trim(),description=form.elements.description.value.trim();
  if(!name){form.elements.label.focus();throw Error('Escribe un nombre.')}
  if(!/^#?[a-f\d]{6}$/i.test(form.elements.hex.value))throw Error('Usa un color hexadecimal de seis cifras.');
  const pasted=form.elements.emoji.value.trim(),emoji=oneEmoji(pasted);
  if(pasted&&!emoji){form.elements.emoji.focus();throw Error('Usa un solo emoji válido o elige un símbolo.')}
  if(pasted){s.type='emoji';s.value=emoji}
  const row={name:local?d.name:name,description:local?d.description:description,color:s.color,iconType:s.type,iconValue:s.value};
  const id=d?.id||s.draft?.d.id||uuid();
  if(!d&&rvDistCatalog(s.family).some(x=>rvDistKey(s.family,x)===rvDistKey(s.family,row))){
   throw Error(s.manager?'Ya existe. Edítala desde la lista o cambia su descripción.':'Ya existe. Pulsa «Elegir existente» para reutilizarla o cambia su descripción.');
  }
  const original=rvDistDefinition(row,s.family,id),props={};
  if(!local&&d){
   if(name!==d.name)props.name=name;
   if(description!==d.description)props.description=description;
   if(s.touch.color)props.color=s.color;
   if(s.touch.icon){props.iconType=original.iconType;props.iconValue=original.iconValue}
  }
  const q={...original,id:s.useID||uuid(),distinctionId:id};delete q.family;
  return {d:original,q,props,local};
 }
 function qualityOwner(s,model,edit=false){
  if(s.actor){
   let a=model.actorMeta.find(x=>x.id===s.id);
   if(!a&&edit){
    a={id:s.id,name:s.where,starred:false,poster:'',posterView:{mode:'cover',zoom:100,x:50,y:50},qualities:[],qualityCustom:[]};model.actorMeta.push(a);
   }
   return a;
  }
  if(s.top)return model.customTops.find(t=>t.id===s.top)?.members.find(m=>m.id===s.id);
  const c=model.characters.find(x=>x.id===s.id);
  return c&&(edit?rv228QualityEdit(c,s.work):rv228QualityView(c,s.work));
 }
 function openQuality(b){
  const op=b.dataset.action,actor=b.dataset.actor==='true',t=op.startsWith('rv-quality-')?rvTop():null;
  const id=t?UI.rvMemberId:actor?UI.rvActorId:UI.characterId;
  const where=t?t.name:actor?rvActor(id)?.name:characterById(id)?.name;
  if(!id||!where)return;
  const work=t||actor?null:UI.rvCharacterWork||null;
  const s=begin({actor,top:t?.id,id,work,where:where+(work?' · '+byId(work)?.title:'')});
  const owner=qualityOwner(s,store),q=owner?.qualityCustom?.find(q=>q.id===b.dataset.id);
  s.useID=q?.id;s.used=q;
  editor(actor?'actor-quality':'quality',q&&def(q.distinctionId),q);
 }
 function openMerit(form,row){
  const i=+row.dataset.customRow,x=name=>form.elements['custom'+name+i].value;
  const q=row.hidden?null:{id:x('Id'),distinctionId:x('Dist'),name:x('Name'),description:x('Description'),color:x('Color'),iconType:x('IconType'),iconValue:x('IconValue')};
  const s=begin({form,row,i,useID:q?.id,used:q,draft:row._rc32,where:byId(form.dataset.entryId)?.title});
  editor('merit',q&&def(q.distinctionId),q);
  if(q&&s.draft){

   s.touch={color:!!s.draft.props.color,icon:!!s.draft.props.iconType};
  }
 }
 function stageMerit(s,r){
  const {form,row,i}=s;
  const other=rv227MeritRows(form).find(el=>el!==row&&form.elements['customDist'+el.dataset.customRow].value===r.d.id);
  if(other&&s.used?.distinctionId!==r.d.id)throw Error('Ya tienes ese mérito en esta obra.');
  row._rc32=r;row.hidden=false;
  for(const k of ['id','name','description','iconType','iconValue','color','distinctionId']){
   const input=k==='distinctionId'?'Dist':k[0].toUpperCase()+k.slice(1);
   form.elements['custom'+input+i].value=r.q[k];
  }
  updateMeritForm();close();
 }
 async function saveMerits(form){
  if(form._rvBusy)return;
  const fixed=$$('input[name=fixed]:checked',form).map(x=>x.value),rows=rv227MeritRows(form);
  if(fixed.length>3||rows.length>meritCapacity(fixed)){toast('Quita un mérito antes de guardar.');return}
  form._rvBusy=true;form.inert=true;
  try{
   const id=form.dataset.entryId;
   const list=rows.map(el=>{
    const i=el.dataset.customRow,get=k=>form.elements['custom'+k+i].value;
    return {id:get('Id'),distinctionId:get('Dist'),name:get('Name'),description:get('Description'),iconType:get('IconType'),iconValue:get('IconValue'),color:get('Color')};
   });
   const keys=[...fixed.map(x=>'fixed:'+x),...list.map(q=>'custom:'+q.id)];
   const order=[...new Set([...(form._meritOrder||[]).filter(k=>keys.includes(k)),...keys])];
   const old=byId(id);
   const simple=JSON.stringify(old.meritOrder||[])===JSON.stringify(order)&&JSON.stringify(old.meritFixed||[])===JSON.stringify(fixed)&&old.meritCustom?.length===list.length&&list.every((q,i)=>q.distinctionId===old.meritCustom[i].distinctionId&&q.name===old.meritCustom[i].name);
   await commit(model=>{
    const e=model.entries.find(x=>x.id===id);
    if(!e)throw Error('No se encontró la obra.');
    e.meritFixed=cleanMeritFixed(fixed);e.meritCustom=cleanMeritCustom(list);e.meritOrder=order;
    if(!simple)e.updatedAt=ISO();
    for(const row of rows)if(row._rc32){const {d,props}=row._rc32;revise(model,d,props)}
   },simple);
   render();UI.detailEdit=false;renderDetailModal();toast('Vis de Mérito guardados.');
  }catch(e){toast(e.message)}finally{form.inert=false;form._rvBusy=false}
 }
 async function write(s,mutate,appearance){
  if(s.lib!==store)throw Error('Vuelve a abrir esta ficha.');
  s.busy=true;dialog.inert=true;
  const top=$('#modal-layer .modal')?.scrollTop;
  try{await commit(mutate,appearance)}finally{s.busy=false;dialog.inert=false}
  render();
  if(s.manager){manager();message('Cambios guardados.');return}
  close();
  if(s.top){const t=rvTop();rvMemberProfile(t,rvMember(t,s.id))}
  else if(s.actor)rvActorProfile(s.id);
  else renderCharacterProfile(s.id);
  const modal=$('#modal-layer .modal');if(modal&&top)modal.scrollTop=top;
  toast('Distinción guardada.');
 }
 async function save(s){
  const r=result();
  if(s.form){stageMerit(s,r);return}
  const same=s.used&&s.existing&&s.used.distinctionId===r.d.id;
  const styleOnly=(s.manager||same)&&!(s.family==='merit'&&r.props.name);
  await write(s,model=>{
   revise(model,r.d,r.props);
   if(s.manager)return;
   const o=qualityOwner(s,model,true);
   if(!o)throw Error('No se encontró la ficha.');
   if(o.qualityCustom?.some(q=>q.distinctionId===r.d.id&&q.id!==r.q.id)&&s.used?.distinctionId!==r.d.id)throw Error('Ya existe esta cualidad en la ficha.');
   const q=cleanCharacterCustom([r.q])[0];
   o.qualityCustom??=[];const i=o.qualityCustom.findIndex(x=>x.id===q.id);
   if(i<0)o.qualityCustom.push(q);else o.qualityCustom[i]=q;
   if(!same)o.qualities=[...new Set([...(o.qualities||[]),'custom:'+q.id])];
  },!!styleOnly);
 }
 async function action(b){
  const s=session;if(!s||s.busy)return;
  const op=b.dataset.r32,id=b.closest('[data-key]')?.dataset.key;
  switch(op){
   case 'close':close();break;
   case 'back':back();break;
   case 'new':editor(s.filter==='all'?'merit':s.filter,null,null,true);break;
   case 'blank':s.draft=null;editor(s.family);break;
   case 'edit':{const d=def(id);editor(d.family,d);break}
   case 'delete':deletion(def(id));break;
   case 'destroy':{
    const d=s.existing;
    if(s.total!==usages(d.id).length){deletion(d);return}
    if(s.total&&!confirm('¿Eliminar «'+d.name+'» de '+count(s.total)+' y de la biblioteca?'))return;
    await write(s,m=>detach(m,d.id),!s.total);break;
   }
   case 'merge':{
    const d=s.existing,dest=def(find('#rc32-merge').value);
    if(!dest||dest.family!==d.family||d.id===dest.id)throw Error('Elige un destino de la misma categoría.');
    if(!confirm('¿Vincular las '+count(usages(d.id).length)+' de «'+d.name+'» con «'+dest.name+'»?'))return;
    await write(s,m=>detach(m,d.id,dest),d.family!=='merit');break;
   }
   case 'recover':recover();break;
   case 'internal':await fromInternal(s);break;
   case 'restore':await restoreStyles(s);break;
   case 'emoji':chooseIcon(b.dataset.val,true);break;
   case 'icon':chooseIcon(b.dataset.val,false);break;
   case 'library':catalog();break;
   case 'use':s.draft=null;editor(s.family,def(id));break;
   case 'toedit':resume();break;
   case 'save':await save(s);break;
  }
 }
 function fail(e){message(e.message||'No se pudo guardar. Vuelve a intentarlo.',true)}
 // Captura antes de los controladores antiguos para dejar intacta la ficha bajo el editor.
 window.addEventListener('click',event=>{
  const b=event.target.closest('button');if(!b||b.disabled||session)return;
  const a=b.dataset.action||'';
  const setup=b.hasAttribute('data-rv-dist-manage');
  const q=['edit-custom-quality','new-custom-quality','rv-quality-new','rv-quality-edit'].includes(a);
  const merit=['rv227-merit-edit','rv227-merit-add','rv227-merit-remove'].includes(a);
  if(!q&&!merit&&!setup)return;
  event.preventDefault();event.stopImmediatePropagation();
  if(setup){begin({manager:true});manager();return}
  if(q){openQuality(b);return}
  const form=b.closest('#merits-form');
  const row=a==='rv227-merit-add'?$$('[data-custom-row]',form).find(x=>x.hidden):b.closest('[data-custom-row]');
  if(!row)return;
  if(a==='rv227-merit-remove'){
   row._rc32=null;row.hidden=true;updateMeritForm();toast('Retirado del borrador. El original se conserva.');return;
  }
  openMerit(form,row);
 },true);
 window.addEventListener('submit',ev=>{
  if(ev.target.id==='merits-form'){ev.preventDefault();ev.stopImmediatePropagation();saveMerits(ev.target)}
 },true);
 window.addEventListener('keydown',e=>{
  if(!session||e.key!=='Escape')return;
  e.preventDefault();e.stopImmediatePropagation();
  if(session.page==='catalog')resume();else back();
 },true);
 dialog.addEventListener('cancel',ev=>{ev.preventDefault();back()});
 dialog.addEventListener('click',e=>{
  e.stopPropagation();const b=e.target.closest('[data-r32]');
  if(b)action(b).catch(fail);
 });
 dialog.addEventListener('submit',e=>{e.preventDefault();e.stopPropagation();if(!session.busy)save(session).catch(fail)});
 dialog.addEventListener('keydown',e=>{
  e.stopPropagation();
  if(e.key==='Enter'&&e.target.tagName==='INPUT'&&session.page==='editor'&&!e.isComposing){e.preventDefault();if(!session.busy)save(session).catch(fail)}
 });
 dialog.addEventListener('change',e=>{
  e.stopPropagation();const el=e.target;
  if(el.id==='rc32-filter'){session.filter=el.value;list()}
  if(el.id==='rc32-family')editor(el.value,null,null,true);
  if(el.id==='rc34-file'&&el.files[0])fromFile(session,el.files[0]).catch(fail);
 });
 dialog.addEventListener('input',e=>{
  e.stopPropagation();const el=e.target;
  if(session.page==='manager'){if(el.type==='search'){session.query=el.value;list()}return}
  if(session.page==='catalog'){if(el.type==='search')showCatalog(el.value);return}
  if(session.page!=='editor')return;
  if(el.closest('.quality-color-picker'))return;
  if(el.name==='emoji'){
   const val=oneEmoji(el.value);
   session.touch.icon=true;session.type=val?'emoji':'svg';session.value=val||'award';
   el.setCustomValidity(el.value.trim()&&!val?'Introduce un solo emoji.':'');
  }
  preview();
 });
 return {version:'3.4',draft,revise,detach,scopes};
})();

