'use strict';
// La línea temporal no contiene carteles. Los cambios son parches sobre los datos que
// explican una posición. El orden en empates se reconstruye a partir del corte anterior.
const rvHistoria=(()=>{
 const DAY=86400000, types=['tv','movie','character','actor'];
 const labels={tv:'Series',movie:'Películas',character:'Personajes',actor:'Actores'};
 const levels=['Bronce','Plata','Oro','Platino','Diamante'];
 const designs={
  dawn:['Primera corona','Inusual',1,[3],'Mantener el primer puesto durante tres días.'],
  reign:['Reinado','Evolutivo',1,[7,15,30,60,90],'Días consecutivos en el primer puesto.'],
  giants:['Entre gigantes','Evolutivo',3,[14,30,60,90,120],'Días consecutivos en el podio.'],
  anchor:['Inamovible','Evolutivo',10,[21,45,90,120,180],'Días consecutivos en el Top 10.'],
  empire:['Dominio','Evolutivo',1,[14,30,60,120,240],'Días acumulados en el primer puesto.'],
  back:['El regreso','Raro',0,[],'Recuperó el primer puesto después de perderlo.'],
  fall:['El destronador','Legendario',0,[],'Terminó un reinado de al menos 90 días.'],
  flash:['Impacto inmediato','Épico',0,[],'Alcanzó el primer puesto como primera impresión.'],
  voyage:['Contra el tiempo','Legendario',0,[],'Volvió al Top 10 tras un año fuera.'],
  promise:['Promesa cumplida','Épico',0,[],'Consolidó la nota sin soltar la corona.'],
  small:['Con lo justo','Raro',0,[],'Llegó a la cima con una sola aparición y al menos un Sublime.']
 };
 const group=k=>k.slice(0,k.indexOf('|')), ref=k=>k.slice(k.indexOf('|')+1);
 function cmp(g,a,b){
  return g==='movie'||g==='tv'? b.s-a.s||b.b-a.b||Number(a.p)-Number(b.p):
        b.total-a.total||a.count-b.count||b.sublime-a.sublime;
 }
 function sorted(g,pairs,prior=[]){
  const pos=new Map(prior.map((k,i)=>[k,i]));
  return pairs.sort(([x,a],[y,b])=>cmp(g,a,b)||(pos.get(x)??1e9)-(pos.get(y)??1e9)||
    a.n.localeCompare(b.n,'es')||x.localeCompare(y));
 }
 function orders(rows,prev={}){
  const lists={tv:[],movie:[],actor:[],character:[]},out={};
  for(const [k,r] of Object.entries(rows)){
   const g=group(k);
   if(g==='list')out[k]=r.items.map(x=>x[0]);
   else if(types.includes(g)&&(g==='movie'||g==='tv'?r.s!=null:r.count>0))lists[g].push([k,r]);
  }
  for(const g of types)out[g]=sorted(g,lists[g],prev[g]).map(x=>x[0]);
  return out;
 }
 function patch(rows,delta){
  for(const [k,data] of delta)if(data===null)delete rows[k];else rows[k]={...rows[k],...data};
 }
 const eq=(a,b)=>a===b||JSON.stringify(a)===JSON.stringify(b);
 function diff(rows,current){
  const out=[];
  for(const [k,r] of Object.entries(current)){
   const before=rows[k],d=before?Object.fromEntries(Object.entries(r).filter(([f,v])=>!eq(v,before[f]))):r;
   if(Object.keys(d).length)out.push([k,d]);
  }
  for(const k of Object.keys(rows))if(!Object.hasOwn(current,k))out.push([k,null]);
  return out;
 }
 function at(h,until=Infinity){
  const rows={...h.base};let rank=orders(rows,h.seed);
  if(until<h.start)return {rows:{},rank:orders({})};
  for(const e of h.events){
   if(e.t>until)break;
   if(!e.d.length)continue;
   patch(rows,e.d);rank=orders(rows,rank);
  }
  return {rows,rank};
 }
 // El historial de premios se puede verificar y volver a calcular sin consultar la hora del equipo.
 function compute(h,end=h.last,prev=null){
  // La caché solo se reutiliza si la lista de acciones es una extensión de la anterior.
  // Nunca se escribe esta proyección en la biblioteca.
  if(prev&&(prev.end>end||prev.base!==h.base||prev.size>h.events.length||prev.tail!==h.events[prev.size-1]))prev=null;
  const rows={...(prev?.rows||h.base)},people=new Map(),wins=prev?prev.wins.slice():[],changes=prev?prev.changes.slice():[],issued=new Set(wins.map(w=>w.key)),catalog=new Map(prev?.catalog);
  if(prev)for(const [key,p] of prev.people)people.set(key,{...p,since:{...p.since},closed:{...p.closed},max:{...p.max}});
  let rank=prev?.rank||{},tick=prev?.end||h.start;
  const mint=(p,id,when,level=1)=>{
   const key=JSON.stringify([p.k,id,level]);
   if(issued.has(key))return;
   issued.add(key);
   wins.push({key,k:p.k,id,level,at:when,n:p.n});
  };
  function settle(t){
   for(const g of types)for(const k of (rank[g]||[]).slice(0,10)){
    const p=people.get(k);if(!p||p.first)continue;
    for(const [id,[,,limit,steps]] of Object.entries(designs)){
     if(!limit||p.rank>limit)continue;
     const start=p.since[limit],old=id==='empire'?p.closed[1]:0;
     steps.forEach((d,i)=>{
      const due=Math.max(p.solid,start+Math.max(0,d*DAY-old));
      if(due<=t)mint(p,id,due,i+1);
     });
    }
   }
  }
  function advance(t,index){
   const next=orders(rows,index<0?h.seed:rank);
   for(const g of new Set([...Object.keys(rank),...Object.keys(next)])){
    const a=rank[g]||[],b=next[g]||[],old=new Map(a.map((k,i)=>[k,i+1])),cur=new Map(b.map((k,i)=>[k,i+1]));
    const ruler=people.get(a[0]),age=ruler?t-ruler.since[1]:0,moved=[];
    const custom=g.startsWith('list|'),members=custom?new Map((rows[g]?.items||[]).map(x=>[x[0],x])):null;
    if(custom&&rows[g])catalog.set(g,rows[g].n);
    for(const k of new Set([...a,...b])){
     const item=custom?{n:members.get(k)?.[1]}:rows[k];
     let p=people.get(k);
     if(!p){p={k,g,n:item?.n,rank:0,best:Infinity,entries:0,exits:0,first:false,solid:t,periods:[],since:{},closed:{1:0,3:0,10:0},max:{1:0,3:0,10:0},crowns:0,returns:0};people.set(k,p)}
     if(item?.n)p.n=item.n;
     const from=old.get(k)||0,to=cur.get(k)||0,first=!!item?.p,provisional=p.first;
     if(to&&(!from||provisional!==first))p.solid=t;
     p.first=first;
     if(from!==to){
      moved.push([k,p.n,from,to]);
      if(prev&&prev.people.get(k)?.periods===p.periods)p.periods=p.periods.slice();
      if(from)p.periods[p.periods.length-1]={...p.periods.at(-1),end:t};
      if(to){
       p.periods.push({pos:to,start:t,index});
       if(!from)p.entries++;
       p.best=Math.min(p.best,to);
      }else p.exits++;
      for(const lim of [1,3,10]){
       const was=from&&from<=lim,is=to&&to<=lim;
       if(was&&!is){
        const span=t-p.since[lim];p.closed[lim]+=span;p.max[lim]=Math.max(p.max[lim],span);delete p.since[lim];
        if(lim===10)p.left=t;
       }
       if(!was&&is){
        p.since[lim]=t;
        if(lim===10&&p.left!=null){p.returns++;if(t-p.left>=365*DAY&&!custom&&!first)mint(p,'voyage',t)}
       }
      }
      p.rank=to;
      if(to===1){
       p.crowns++;
       if(!custom&&!first){
        if(p.crowns>1)mint(p,'back',t,p.comebacks=(p.comebacks||0)+1);
        if(age>=90*DAY)mint(p,'fall',t);
        if(item.count===1&&item.sublime>0)mint(p,'small',t);
       }
      }
     }
     if(!custom&&to===1){
      if(first)mint(p,'flash',t);
      else if(provisional&&from===1)mint(p,'promise',t);
     }
    }
    if(moved.length&&index>=0)changes.push({g,t,index,moved,leader:a[0]!==b[0]?[a[0],b[0],age]:null});
   }
   rank=next;tick=t;
  }
  if(!prev)advance(h.start,-1);
  let size=prev?.size||0;
  for(;size<h.events.length;size++){
   const e=h.events[size];
   if(e.t>end)break;
   if(!e.d.length)continue;
   settle(e.t);patch(rows,e.d);advance(e.t,size);
  }
  settle(Math.max(end,tick));
  for(const p of people.values()){
   p.spans={};p.total={};p.times={};
   for(const lim of [1,3,10]){
    p.spans[lim]=p.since[lim]==null?0:Math.max(0,end-p.since[lim]);
    p.total[lim]=p.closed[lim]+p.spans[lim];
    p.max[lim]=Math.max(p.max[lim],p.spans[lim]);
   }
   for(const x of p.periods)p.times[x.pos]=(p.times[x.pos]||0)+(x.end??end)-x.start;
  }
  return {rows,rank,people,changes,catalog,base:h.base,size,tail:h.events[size-1],wins:wins.sort((a,b)=>a.at-b.at),end};
 }
 function sync(h,now,refresh=false,prev=null){
  const result=compute(h,now,refresh?null:prev);
  const before=new Map(h.awards.map(x=>[x.key,x]));
  const awards=refresh?[]:h.awards.slice();
  for(const w of result.wins){
   const old=before.get(w.key);
   if(!old)awards.push({...w,granted:now,read:false});
   else if(refresh)awards.push({...w,granted:Math.max(old.granted,w.at),read:old.read});
  }
  h.awards=awards.sort((a,b)=>a.at-b.at);h.last=now;
  return result;
 }
 return {DAY,types,labels,levels,designs,group,ref,cmp,sorted,orders,at,compute,eq,diff,sync,patch};
})();
globalThis.rvHistoria=rvHistoria;
