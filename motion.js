'use strict';
// Esta capa no cambia los datos, las notas, los Vis ni los componentes originales.
(() => {
 const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
 const ease='cubic-bezier(.19,.85,.22,1)';
 const animate=(el,frames,opts={})=>{if(!el||reduce()||!el.animate)return;return el.animate(frames,{duration:350,easing:ease,...opts});};
 const enter=(el,delay=0,y=9)=>animate(el,[{opacity:.15,transform:`translateY(${y}px)`},{opacity:1,transform:'none'}],{duration:420,delay,fill:'backwards'});
 // Mantiene el almacenamiento y la biblioteca real de la versión publicada.
 let markerY=null, lastPage=null, lastTop=null, lastCollection=null;
 const syncNav=()=>{
   const nav=$('#sidebar-nav'),active=$('.nav-item.active',nav);if(!active)return;
   const y=active.offsetTop+(active.offsetHeight-17)/2;
   const marker=document.createElement('span');marker.className='motion-nav-indicator';marker.setAttribute('aria-hidden','true');
   marker.style.transform=`translateY(${markerY??y}px)`;nav.append(marker);nav.classList.add('motion-nav-ready');
   if(!reduce()&&markerY!==null&&Math.abs(markerY-y)>1){marker.getBoundingClientRect();marker.style.transform=`translateY(${y}px)`;}else marker.style.transform=`translateY(${y}px)`;
   markerY=y;
 };
 window.addEventListener('resize',()=>{const marker=$('.motion-nav-indicator'),a=$('#sidebar-nav .nav-item.active');if(marker&&a){markerY=a.offsetTop+(a.offsetHeight-17)/2;marker.style.transform=`translateY(${markerY}px)`;}});
 const originalRender=render;
 render=function(...args){
   const page=UI.page,top=page==='top'?`${UI.topType}:${UI.rvTopId||''}`:null,col=UI.collectionId;
   const changed=page!==lastPage||top!==lastTop||col!==lastCollection;
   const variants=new Map($$('[data-rv-rank]').map(row=>[row.dataset.rvRank,{v:row.querySelector('.rv-variant.selected')?.dataset.variant,q:row.querySelector('.character-rank-qualities')?.scrollLeft||0}]));
   originalRender(...args);syncNav();hideTip();
   if(changed){
     const blocks=$$('#main > *');blocks.slice(0,7).forEach((el,i)=>enter(el,Math.min(i,4)*38,12));
     const rows=$$('#main .top-rank,#main .character-rank.rv-rank,#main .rv-top-card,#main .media-grid .media-card').slice(0,9);
     rows.forEach((el,i)=>enter(el,Math.min(i,6)*27,6));
     if(page!==lastPage)enter($('#page-heading'),0,5);
   }else{
     for(const row of $$('[data-rv-rank]')){const old=variants.get(row.dataset.rvRank);if(!old)continue;
       const track=row.querySelector('.character-rank-qualities');if(track){const prior=track.style.scrollBehavior;track.style.scrollBehavior='auto';track.scrollLeft=old.q;track.style.scrollBehavior=prior;}
       const selected=row.querySelector('.rv-variant.selected');
       if(old.v&&selected&&old.v!==selected.dataset.variant){
         animate(row.querySelector('.character-rank-photo'),[{opacity:.3,transform:'perspective(600px) rotateY(-18deg) scale(.94)'},{opacity:1,transform:'none'}],{duration:440});
         animate(row.querySelector('.character-rank-name'),[{opacity:.25,transform:'translateX(9px)'},{opacity:1,transform:'none'}],{duration:300});
         animate(selected,[{transform:'scale(.88)'},{transform:'scale(1.07)',offset:.55},{transform:'scale(1)'}],{duration:420});
       }
     }
   }
   lastPage=page;lastTop=top;lastCollection=col;
 };
 // Cierre de paneles: se conserva una copia puramente visual; la lógica original termina de inmediato.
 function snapshot(node){
   if(!node||reduce())return null;
   const clone=node.cloneNode(true);clone.removeAttribute('id');for(const e of clone.querySelectorAll('[id]'))e.removeAttribute('id');
   clone.classList.add('motion-exit');clone.inert=true;clone.setAttribute('aria-hidden','true');clone.hidden=false;
   clone.querySelectorAll('.modal-opening').forEach(e=>e.classList.remove('modal-opening'));
   const orig=node.querySelector('.modal,.discover-filter-panel'),copy=clone.querySelector('.modal,.discover-filter-panel');
   clone.style.opacity=getComputedStyle(node).opacity;
   if(orig&&copy){const r=orig.getBoundingClientRect();for(const [k,v] of Object.entries({position:'fixed',left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px','max-width':'none','max-height':'none',margin:'0'}))copy.style.setProperty(k,v,'important');copy.style.opacity=getComputedStyle(orig).opacity;copy.style.transform='none';}
   // Preserve the visible phase when closing during an entrance animation.
   const originals=node.querySelectorAll('.rv1-hero,.rv1-merits,.rv1-reviews,.spotlight-section,.modal-body');
   const copies=clone.querySelectorAll('.rv1-hero,.rv1-merits,.rv1-reviews,.spotlight-section,.modal-body');
   originals.forEach((el,i)=>{const st=getComputedStyle(el);if(copies[i]){copies[i].style.opacity=st.opacity;copies[i].style.transform=st.transform;}});
   document.body.append(clone);clone.scrollTop=node.scrollTop;
   if(orig&&copy){copy.scrollTop=orig.scrollTop;const ob=orig.querySelector('.modal-body'),cb=copy.querySelector('.modal-body');if(ob&&cb)cb.scrollTop=ob.scrollTop;}
   return clone;
 }
 function exitSnapshot(clone,selector,transform,duration){
   // Hold the final frame until actual removal; no gap after the fade completes.
   const a=animate(clone,[{opacity:Number(clone.style.opacity||1)},{opacity:0}],{duration,easing:'ease-in',fill:'both'});
   animate(clone.querySelector(selector),[{transform:'none'},{transform}],{duration,easing:'ease-in',fill:'both'});
   if(a)a.finished.then(()=>clone.remove(),()=>clone.remove());else clone.remove();
 }
 const closeOriginal=closeModal;
 closeModal=function(...args){const layer=$('#modal-layer');if(layer.hidden)return closeOriginal(...args);$$('.motion-exit').forEach(x=>x.remove());const clone=!UI.rvCrop?snapshot(layer):null;closeOriginal(...args);hideTip();if(!clone)return;if(!layer.hidden){clone.remove();return;}exitSnapshot(clone,'.modal','translateY(8px) scale(.985)',230);};
 const openOriginal=renderModal;
 function spark(el,gold){if(!el||reduce())return;const r=el.getBoundingClientRect();if(r.width===0)return;const cx=r.left+r.width/2,cy=r.top+r.height/2;
   for(let i=0;i<12;i++){const p=document.createElement('i');p.className='motion-reward-spark';p.setAttribute('aria-hidden','true');p.style.left=`${cx-4}px`;p.style.top=`${cy-4}px`;p.style.setProperty('--spark-color',gold?'#ffda8f':'#d7aeff');document.body.append(p);const angle=i*2.39996,dist=22+(i%4)*12;const a=animate(p,[{opacity:0,transform:'scale(.2)'},{opacity:1,offset:.15},{opacity:0,transform:`translate(${Math.cos(angle)*dist}px,${Math.sin(angle)*dist}px) rotate(100deg) scale(.1)`}],{duration:580,delay:i*11});if(a)a.finished.catch(()=>{}).finally(()=>p.remove());else p.remove();}
 }
 let award=null;
 document.addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(!b)return;const action=b.dataset.action;if(['character-vis','character-work-vis','rv-member-vis','rv-member-star','toggle-character-star','rv-actor-star','rv-interpret-vis'].includes(action)){const picker=b.closest('.rv-vis-picker');award={action,old:Number(picker?.dataset.level||0),time:performance.now(),n:Number(b.dataset.n||0)};}},true);
 renderModal=function(title,content,opts){
   const layer=$('#modal-layer'),wasHidden=layer.hidden,oldTitle=UI.modalId;
   const oldWork=$('[data-rv211-work]',layer)?.dataset.rv211Work;
   $$('.motion-exit').forEach(x=>x.remove());hideTip();openOriginal(title,content,opts);
   const modal=$('.modal',layer);
   if(wasHidden){animate(layer,[{opacity:0},{opacity:1}],{duration:300});animate(modal,[{opacity:0,transform:'translateY(22px) scale(.95)'},{opacity:1,transform:'none'}],{duration:420});$$('.rv1-hero,.rv1-merits,.rv1-reviews,.spotlight-section',modal).slice(0,5).forEach((x,i)=>enter(x,65+i*45,8));}
   else if(oldTitle!==title){enter($('.modal-body',modal),0,8);}
   const work=$('[data-rv211-work]',modal);if(work&&(wasHidden||oldTitle!==title||oldWork!==work.dataset.rv211Work)){enter($('.rv211-cover-stage',work),40,12);$$('.rv1-vis .vis-icon',work).forEach((el,i)=>enter(el,110+i*65,7));$$('.rv1-merits .merit-chip',work).slice(0,12).forEach((el,i)=>enter(el,160+i*35,6));$$('.rv211-season-track i',work).forEach((el,i)=>animate(el,[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{delay:100+Math.min(i,10)*35,duration:550,fill:'backwards'}));}
   if(award&&performance.now()-award.time<2000){const a=award;award=null;const picker=$('.rv-vis-picker',modal);const level=Number(picker?.dataset.level||0);
     if(a.action.includes('star')){const star=$('.character-name-star',modal);if(star){animate(star,[{filter:'brightness(1)'},{filter:'brightness(1.65)',offset:.35},{filter:'brightness(1)'}],{duration:650});spark(star,true);}}
     else if(picker&&level>a.old){const gold=level>10;const changed=$$('.vis-button.on',picker).filter((b,i)=>gold?i>=Math.max(0,a.old-10)&&i<level-10:i>=a.old&&i<level);changed.forEach((b,i)=>{animate(b,[{transform:'scale(.8)',filter:'brightness(1)'},{transform:'scale(1.22)',filter:'brightness(1.9)',offset:.4},{transform:'scale(1)',filter:'brightness(1)'}],{duration:480,delay:i*45});if(i===changed.length-1)spark(b,gold);});}
   }
 };
 const filterOpen=discoverOpenFilters,filterClose=discoverCloseFilters;
 discoverOpenFilters=function(...args){filterOpen(...args);const drawer=$('#discover-drawer');animate(drawer?.querySelector('.discover-shade'),[{opacity:0},{opacity:1}],{duration:250});animate(drawer?.querySelector('.discover-filter-panel'),[{transform:'translateX(100%)'},{transform:'none'}],{duration:390});};
 discoverCloseFilters=function(...args){const d=$('#discover-drawer'),clone=snapshot(d);filterClose(...args);if(clone)exitSnapshot(clone,'.discover-filter-panel','translateX(100%)',260);};
 // Tooltip flotante: mantiene todos los carruseles y no altera su tamaño.
 const tip=document.createElement('div');tip.className='motion-tooltip';tip.id='motion-tooltip';tip.setAttribute('role','tooltip');tip.hidden=true;document.body.append(tip);let owner=null;
 function hideTip(){tip.hidden=true;if(owner)owner.removeAttribute('aria-describedby');owner=null;}
 function showTip(el){const text=el.dataset.motionDescription||el.getAttribute('title')||el.querySelector('.quality-description')?.textContent;if(!text)return;if(owner===el&&!tip.hidden)return;hideTip();owner=el;el.dataset.motionDescription=text;el.removeAttribute('title');el.setAttribute('aria-describedby',tip.id);tip.textContent=text;tip.hidden=false;const r=el.getBoundingClientRect(),t=tip.getBoundingClientRect();tip.style.left=Math.max(8,Math.min(innerWidth-t.width-8,r.left+(r.width-t.width)/2))+'px';tip.style.top=(r.bottom+t.height+12<innerHeight?r.bottom+8:Math.max(8,r.top-t.height-8))+'px';animate(tip,[{opacity:0,transform:'translateY(-3px)'},{opacity:1,transform:'none'}],{duration:150});}
 const target=e=>e.target.closest?.('.character-rank-qualities .character-quality-badge,.top-merits-zone .merit-chip,.media-merits-zone .merit-chip,.timeline-merits-zone .merit-chip');
 document.addEventListener('pointerover',e=>{const el=target(e);if(el&&e.pointerType!=='touch')showTip(el);});document.addEventListener('pointerout',e=>{if(owner&&owner.contains(e.target)&&!owner.contains(e.relatedTarget)&&e.pointerType!=='touch')hideTip();});
 document.addEventListener('focusin',e=>{const el=target(e);if(el)showTip(el);});document.addEventListener('focusout',e=>{if(owner&&!owner.contains(e.relatedTarget))hideTip();});
 document.addEventListener('pointerdown',e=>{const el=target(e);if(el&&e.pointerType==='touch')showTip(el);else if(!el)hideTip();});document.addEventListener('pointermove',e=>{const el=target(e);if(el&&e.pointerType!=='touch')showTip(el);});document.addEventListener('scroll',e=>{if(!owner)return;const r=owner.getBoundingClientRect(),track=owner.closest('.rv-track');if(r.bottom<0||r.top>innerHeight||(track&&(r.right<track.getBoundingClientRect().left||r.left>track.getBoundingClientRect().right))){hideTip();return;}if(e.target===document||e.target.contains?.(owner)){const el=owner;hideTip();showTip(el);}},true);window.addEventListener('resize',hideTip);document.addEventListener('keydown',e=>{if(e.key==='Escape')hideTip();});
})();
