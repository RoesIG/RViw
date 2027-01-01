'use strict';
globalThis.rvFocus=(()=>{
 const C=rvCinema, labels={home:'Inicio',read:'Fichas puntuadas',top:'Tops',album:'Vista rápida',inside:'Página izquierda',quick:'Vista rápida'};
 const defaults={home:55,read:65,top:40,album:25,inside:45};
 const clamp=(v,min=0,max=1)=>Math.min(max,Math.max(min,v));
 const modes=['auto','character','work','manual','none'];
 const levels=n=>Object.fromEntries(Object.entries(defaults).map(([k,v])=>[k,Math.min(100,Math.round(n*v/70/5)*5)]));
 function level(role){
  const k=role==='quick'?'album':role;
  return C.on()?(C.prefs().levels?.[k]??levels(C.intensity())[k]??C.intensity()):0;
 }
 function options(){
  return `<details class="f33-levels"><summary>Intensidad por apartado</summary>${Object.keys(defaults).map(k=>`<label>${labels[k]}<input type="range" data-f33-level="${k}" min="0" max="100" step="5" value="${level(k)}" ${C.on()?'':'disabled'}><output>${level(k)} %</output></label>`).join('')}
  <button class="btn small outline" type="button" data-f33-reset ${C.on()?'':'disabled'}>Restaurar intensidades recomendadas</button></details>`;
 }
 function setting(root,preference){
  for(const t of root.querySelectorAll('[data-f33-level]')){
   const k=t.dataset.f33Level;
   t.disabled=!C.on();t.value=level(k);
   t.oninput=()=>{t.nextElementSibling.textContent=t.value+' %'};t.oninput();
   t.onchange=()=>preference({levels:{...levels(C.intensity()),...C.prefs().levels,[k]:+t.value}});
  }
  const reset=root.querySelector('[data-f33-reset]');
  if(reset){reset.disabled=!C.on();reset.onclick=()=>preference({intensity:70,levels:{...defaults}})}
 }
 const positions=new Map();
 const navkey=()=>UI.page==='top'?'top/'+UI.topType:UI.page==='collection-detail'?'album/'+UI.collectionId:UI.page;
 function remember(page,tab=false){
  if(!tab&&page===UI.page)return;
  const key=navkey(),x=Array.from(document.querySelectorAll('#main .rv-track,#main .rv210-track,#main .rv210-recent-track,#main .top-tabs'),el=>el.scrollLeft);
  positions.set(key,{y:window.scrollY,x});if(positions.size>80)positions.delete(positions.keys().next().value);
 }
 function restore(page){
  const saved=positions.get(navkey());if(!saved){if(page==='top')window.scrollTo(0,0);return}
  const pos=()=>{if(page!==UI.page)return;
   window.scrollTo({top:saved.y,behavior:'instant'});
   document.querySelectorAll('#main .rv-track,#main .rv210-track,#main .rv210-recent-track,#main .top-tabs').forEach((el,i)=>{if(saved.x[i])el.scrollLeft=saved.x[i]});
  };
  pos();
 }
 function sorted(a){return [...(a?.characters||[])].map(c=>({c,points:rv3.values(c).total})).sort((x,y)=>y.points-x.points).map(x=>x.c)}
 function works(a){return [...new Map(sorted(a).flatMap(c=>rvIdentity.works(c)).map(e=>[e.id,e])).values()]}
 function work(e){
  if(!e)return {};
  const d=C.item('work',e.id);
  return {selected:d.back||{url:e.backdrop},e,art:e.poster};
 }
 function resolve(kind,obj,d=C.item(kind,obj.id),inherited=false){
  if(d.source==='none'&&!inherited||d.topHidden&&!inherited)return {};
  const actor=kind==='actor',own=d.source||(d.back?'manual':'auto');
  const cut=d.cuts?.top;
  if(own==='manual'&&C.image(d.back?.url))return {selected:d.back,cut,art:obj.poster};
  if(own==='work'){
   const records=actor?works(obj):rvIdentity.works(obj);
   const entry=records.find(x=>x.id===d.workId);
   if(entry)return {...work(entry),cut};
  }
  if(actor){
   const ordered=sorted(obj);
   const role=(own==='character'&&ordered.find(x=>x.id===d.roleId))||ordered[0];
   if(!role)return {art:obj.poster};
   const picked=resolve('character',role,C.item('character',role.id),true);
   return {...picked,cut:cut||picked.cut,role};
  }
  const e=rvIdentity.works(obj)[0];
  return {...work(e),art:obj.poster||e?.poster,cut};
 }
 function sourceControls(s,box,changed){
  if(!s.actor&&!s.character)return;
  const roles=s.actor?sorted(s.obj):[],data=s.data;
  const mode=data.source||(data.back?'manual':'auto');
  const choices=[['auto','Automático'],...(s.actor&&roles.length?[['character','Personaje']]:[]),...(s.works.length?[['work','Obra']]:[]),['manual','Personalizado'],['none','Sin fondo']];
  const sel=(id,items,value)=>`<select id="${id}" aria-label="${id==='f33-mode'?'Fondo del Top':'Referencia'}">${items.map(([key,label])=>`<option value="${esc(key)}" ${value===key?'selected':''}>${esc(label)}</option>`).join('')}</select>`;
  const detail=mode==='character'?sel('f33-ref',roles.map(c=>[c.id,c.name]),data.roleId):mode==='work'?sel('f33-ref',s.works.map(e=>[e.id,e.title]),data.workId):'';
  const auto=s.actor?roles[0]?.name:rvIdentity.works(s.obj)[0]?.title;
  const note=mode==='none'?'Esta fila conservará su color sin fotografía.':mode==='auto'?'Referencia actual · '+(auto||'Sin interpretación puntuada'):mode==='manual'?'Elige una imagen de la galería o carga una propia.':'Se actualiza al cambiar la imagen de referencia.';
  box.innerHTML=`<div class="f33-pair">${sel('f33-mode',choices,mode)}${detail}</div><small>${esc(note)}</small>`;
  box.onchange=e=>{
   if(!['f33-mode','f33-ref'].includes(e.target.id))return;
   data.source=box.querySelector('#f33-mode').value;
   const ref=box.querySelector('#f33-ref')?.value;
   if(data.source==='character')data.roleId=ref||roles[0]?.id;
   if(data.source==='work'){data.workId=ref||s.works[0]?.id;s.source='w:'+data.workId}
   if(data.cuts)delete data.cuts.top;
   changed();
  };
 }
 // Una selección se mide en fracciones del original, sin almacenar un recorte en la biblioteca.
 function apply(im,r){
  if(!r||!r.w||!r.h)return;
  im.classList.add('f33-cut');
  Object.assign(im.style,{position:'absolute',width:100/r.w+'%',height:100/r.h+'%',maxWidth:'none',maxHeight:'none',left:-100*r.x/r.w+'%',top:-100*r.y/r.h+'%',right:'auto',bottom:'auto',objectFit:'cover',objectPosition:'center',transform:'none'});
 }
 function rect(aspect,source,zoom=1,x=.5,y=.5){
  const w=Math.min(1,aspect/source)/zoom,h=Math.min(1,source/aspect)/zoom;
  return {w,h,x:clamp(x-w/2,0,1-w),y:clamp(y-h/2,0,1-h)};
 }
 const shapes=new Map();
 function target(s,role){
  if(role==='top'){
   const field=s.character||s.actor?'rvRank':'id';
   return Array.from(document.querySelectorAll('#main :is(.rv-rank,.top-rank)')).find(el=>el.dataset[field]===s.id)
  }
  return document.querySelector('.cv-'+role)?.parentElement
 }
 function ratio(s,role){
  if(role==='album')role='inside';
  const fraction=innerWidth<=760?.67:.46;
  const el=target(s,role),w=document.querySelector('#main').clientWidth;
  if(role==='top')return el?el.clientWidth*(innerWidth<=760?.67:.46)/el.clientHeight:shapes.get(s.kind)||Math.max(1,(w-65)*fraction/(s.actor||s.character?108:135));
  const slot=el?.querySelector('.cv-'+role);
  return slot?.clientWidth&&slot?.clientHeight?slot.clientWidth/slot.clientHeight:shapes.get(role)||({home:1.4,read:3.24,quick:innerWidth/innerHeight,inside:.91,album:w/Math.min(960,Math.max(720,innerHeight))})[role];
 }
 function live(s,role,box,im,aspect){
  const real=target(s,role);
  box.replaceChildren();
  if(real&&role==='top'){
   const lane=real.cloneNode(true);
   lane.querySelectorAll('.id32-frame,[data-cv-layer]').forEach(el=>el.remove());
   for(const el of [lane,...lane.querySelectorAll('*')]){
    for(const a of [...el.attributes])if(a.name==='id'||a.name.startsWith('data-')&&a.name!=='data-rv33-src')el.removeAttribute(a.name)
   }
   const preview=document.createElement('div');preview.className='f33-mini top-page';
   preview.append(lane);box.append(preview);
   const w=real.clientWidth,h=real.clientHeight,scale=box.clientWidth/w;
   Object.assign(preview.style,{width:w+'px',height:h+'px',transform:'scale('+scale+')'});
   Object.assign(lane.style,{width:w+'px',height:h+'px',minHeight:h+'px',margin:'0'});
   const area=document.createElement('span');area.className='id32-frame f33-focus';area.append(im);lane.append(area);
   box.style.height=Math.ceil(h*scale)+'px';return
  }
  const a=role==='top'?aspect/(innerWidth<=760?.67:.46):aspect;
  box.style.height=Math.min(innerWidth>740?Math.max(70,Math.min(155,innerHeight*.145)):127,box.clientWidth/a)+'px';
  const title=titleOf(s.obj);
  box.innerHTML=`<span class="f33-canvas"><span class="f33-photo"></span><span class="f33-shade"></span><b>${esc(title)}</b>${s.obj.rating!=null?`<strong>${esc(String(s.obj.rating).replace('.',','))}</strong>`:''}</span>`;
  const card=box.firstChild;
  card.style.width=Math.min(box.clientWidth,box.clientHeight*a)+'px';card.dataset.role=role;
  card.querySelector('.f33-photo').append(im);
 }
 const titleOf=obj=>obj.title||obj.name||'';
 function editor(s,sheet,img,change,rerender){
  const stage=sheet.querySelector('.cv-stage'),body=sheet.querySelector('.cv-controls');
  stage.onpointerdown=null;stage.style.width='';stage.style.aspectRatio='';stage.style.removeProperty('--frame-ratio');
  const previous=sheet.querySelector('.f33-wide-preview');
  stage.classList.add('f33-stage');
  const roles=s.actor||s.character?['top']:s.album?['album','quick','top']:['home','read','top','inside'];
  const role=s.where=roles.includes(s.where)?s.where:roles.includes('top')&&target(s,'top')?'top':roles[0];
  if(role!=='top'||innerWidth<=760||!C.image(img?.url))previous?.remove();
  else previous?.setAttribute('aria-busy','true');
  const data=s.data, own=data.cuts||={};
  body.innerHTML=`<div class="f33-row"><label for="f33-where">Destino</label><select id="f33-where">${roles.map(k=>`<option value="${k}" ${role===k?'selected':''}>${k==='album'?'Página izquierda':labels[k]}</option>`).join('')}</select></div>
   ${role==='top'&&!s.actor&&!s.character?`<label class="cv-tick"><input type="checkbox" id="f33-hide" ${data.topHidden?'checked':''}> Sin fondo en este Top</label>`:''}
   ${img?.url?`<div class="f33-row"><label for="f33-zoom">Zoom</label><input id="f33-zoom" type="range" data-crop="zoom" min="100" max="400" step="1"><output></output></div>
   <div class="f33-tip"><small>Arrastra el área o su esquina. Usa las flechas para afinar.</small><button type="button" class="btn small ghost" id="f33-auto">Restablecer</button></div>
   <div class="f33-live" inert aria-hidden="true"></div>`:''}`;
  body.querySelector('#f33-where').onchange=e=>{s.where=e.target.value;rerender()};
  const hide=body.querySelector('#f33-hide');
  if(hide)hide.onchange=()=>{data.topHidden=hide.checked;change()};
  stage.replaceChildren();
  if(!C.image(img?.url)){stage.textContent=data.source==='none'?'Sin fondo':'Elige una imagen';return}
  const token=s.drawID=(s.drawID||0)+1;
  stage.textContent='Preparando encuadre…';
  const ready=()=>stage.isConnected&&token===s.drawID&&s.tab==='back'&&body.querySelector('#f33-zoom');
  C.load(img.url).then(im=>{
   if(!ready())return;
   stage.replaceChildren(im);im.draggable=false;im.alt='Imagen completa';
   const source=im.naturalWidth/im.naturalHeight;
   stage.style.aspectRatio=source;stage.style.setProperty('--frame-ratio',source);stage.style.width='min(100%, '+Math.max(120,source*Math.min(innerHeight*.29,285))+'px)';
   const box=document.createElement('div');box.className='f33-selector';box.tabIndex=0;box.role='group';
   box.setAttribute('aria-label','Área visible. Arrastra o usa las flechas para mover el encuadre.');
   box.innerHTML='<i></i><b aria-hidden="true"></b>';stage.append(box);
   const copy=im.cloneNode(),sample=body.querySelector('.f33-live'),aspect=ratio(s,role),slider=body.querySelector('#f33-zoom');
   if(role==='top'&&innerWidth>760){
    const wrap=document.createElement('div');wrap.className='f33-wide-preview';
    wrap.innerHTML='<span>Vista previa del Top</span>';wrap.append(sample);
    if(previous?.isConnected)previous.replaceWith(wrap);
    else sheet.querySelector('.cv-content').prepend(wrap)
   }
   live(s,role,sample,copy,aspect);
   const prev=own[role]||(role==='inside'&&own.album)||(role==='top'&&s.autoCut),base=rect(aspect,source);
   let selected=prev?rect(aspect,source,clamp(Math.min(base.w/prev.w,base.h/prev.h),1,4),prev.x+prev.w/2,prev.y+prev.h/2):base;
   function show(save=false){
    const r=selected;
    Object.assign(box.style,{top:100*r.y+'%',left:100*r.x+'%',width:100*r.w+'%',height:100*r.h+'%'});
    apply(copy,r);
    slider.value=Math.round(base.w/r.w*100);slider.nextElementSibling.textContent=slider.value+' %';
    if(save){own[role]={...r};change()}
   }
   const zoom=z=>{selected=rect(aspect,source,clamp(z,1,4),selected.x+selected.w/2,selected.y+selected.h/2);show(true)};
   slider.oninput=()=>zoom(slider.value/100);
   body.querySelector('#f33-auto').onclick=()=>{delete own[role];if(role==='inside')delete own.album;change();rerender()};
   function move(x,y){selected={...selected,x:clamp(x,0,1-selected.w),y:clamp(y,0,1-selected.h)};show(true)}
   box.onkeydown=e=>{
    const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!dir)return;
    e.preventDefault();const delta=e.shiftKey?.025:.003;
    move(selected.x+dir[0]*delta,selected.y+dir[1]*delta);
   };
   stage.onpointerdown=e=>{
    if(e.button!==0)return;
    e.preventDefault();const bounds=stage.getBoundingClientRect();
    const x=(e.clientX-bounds.left)/bounds.width,y=(e.clientY-bounds.top)/bounds.height;
    const scale=e.target.tagName==='B';
    if(!box.contains(e.target))move(x-selected.w/2,y-selected.h/2);
    const initial={...selected};box.focus({preventScroll:true});stage.setPointerCapture(e.pointerId);
    stage.onpointermove=ev=>{
     if(ev.pointerId!==e.pointerId)return;
     const dx=(ev.clientX-e.clientX)/bounds.width,dy=(ev.clientY-e.clientY)/bounds.height;
     if(scale){
      const size=clamp((initial.w+dx)*.7/base.w+(initial.h+dy)*.3/base.h,.25,1);
      selected=rect(aspect,source,1/size,initial.x+base.w*size/2,initial.y+base.h*size/2);show(true);
     }else move(initial.x+dx,initial.y+dy)
    };
    stage.onlostpointercapture=()=>{stage.onpointermove=null};
   };
   show();
  }).catch(()=>{if(ready()){previous?.remove();stage.textContent='Imagen no disponible.'}});
 }


 const palette=new Map();
 async function binding(node,c){
  if(!node||!c)return;
  const o=C.item('collection',c.id);
  node.dataset.f33Finish=o.finish||'auto';
  if(o.ambience===false||o.finish==='classic')return;
  if(o.tint){node.style.setProperty('--binding',o.tint);return}
  const cover=c.cover;
  if(!C.image(cover))return;
  const k=cover.startsWith('data:')?cover.length+cover.slice(-65):cover;
  try{
   if(!palette.has(k)){
    const color=rvIdentity.getTone(await C.load(cover));
    if(!color)return;
    if(palette.size>=32)palette.delete(palette.keys().next().value);palette.set(k,'rgb('+color+')');
   }
   if(node.isConnected)node.style.setProperty('--binding',palette.get(k));
  }catch{}
 }
 function sync(){
  if(UI.page==="ajustes"){rvVault.refresh();const root=document.getElementById("cv-appearance");if(root)setting(root,rvMedia.preference)}
  for(const k of Object.keys(labels))document.documentElement.style.setProperty('--f33-'+k,level(k)/100);
  if(!C.active())return;
  const album=document.querySelector('.rv20-album');
  if(album&&!album.dataset.f33Finish)binding(album,collectionById(UI.collectionId));
  for(const name of ['home','read','album','inside','quick']){
   const el=document.querySelector('.cv-'+name);
   if(el?.clientHeight)shapes.set(name,el.clientWidth/el.clientHeight);
  }
  if(UI.page==='top'){
   const el=document.querySelector('#main .rv-rank,#main .top-rank');
   if(el?.clientHeight)shapes.set(({actors:'actor',characters:'character',collections:'collection'})[UI.topType]||'work',el.clientWidth*(innerWidth<=760?.67:.46)/el.clientHeight);
  }
 }
 return {version:'3.3.1',editor,apply,sourceControls,works,resolve,options,level,levels,setting,remember,restore,rect,binding,sync};
})();

