'use strict';
// Efectos de síntesis local. El contexto solo se abre como consecuencia de un giro.
const rv233Sound=(()=>{
 let context=null,playing=null,releaseTimer;
 const preference=()=>rvCards.state().audio||{enabled:true,volume:32};
 function release(){
   clearTimeout(releaseTimer);
   const ctx=context;context=null;
   if(ctx&&ctx.state!=='closed')try{ctx.close().catch(()=>{})}catch{}
 }
 function stop(){
   const pass=playing;playing=null;
   if(!pass)return;
   const now=pass.ctx.currentTime;
   try{
     pass.gain.gain.cancelScheduledValues(now);
     pass.gain.gain.setTargetAtTime(0,now,.009);
     for(const node of pass.nodes)node.stop(now+.045);
   }catch{}
 }
 function close(){stop();clearTimeout(releaseTimer);releaseTimer=setTimeout(release,70)}
 function prepare(){
   const {enabled,volume}=preference();
   if(!enabled||!volume||document.hidden)return;
   try{
     const Type=window.AudioContext||window.webkitAudioContext;
     if(!Type)return;
     clearTimeout(releaseTimer);
     if(!context||context.state==='closed')context=new Type({latencyHint:'interactive'});
     if(context.state==='suspended')context.resume().catch(()=>{});
     releaseTimer=setTimeout(release,10000);
   }catch{release()}
 }
 function play(rank,milliseconds,chain){
   const ctx=context,{enabled,volume}=preference();
   if(!ctx||!enabled||volume===0||document.hidden)return close();
   try{
     stop();clearTimeout(releaseTimer);
     const level=Math.max(0,Math.min(4,rank)),fast=milliseconds<500;
     const seconds=milliseconds/1000,span=fast ? (seconds ? .32 : .24) : seconds;
     const when=ctx.currentTime+.012;
     const impact=fast?span*.18:seconds*.32;
     const master=ctx.createGain(),nodes=[];
     playing={gain:master,ctx,nodes};
     master.gain.value=(volume/100)**1.25*(1+Math.min(5,Math.max(0,chain-1))*.045);
     master.connect(ctx.destination);
     function sound(source,output,offset,attack,length,amplitude){
       const at=when+offset,end=at+length,env=ctx.createGain();
       env.gain.setValueAtTime(0,at);
       env.gain.linearRampToValueAtTime(amplitude,at+Math.min(attack,length*.55));
       env.gain.exponentialRampToValueAtTime(.00005,end-.005);
       env.gain.linearRampToValueAtTime(0,end);
       output.connect(env);env.connect(master);
       source.start(at);source.stop(end+.005);nodes.push(source);
     }
     function tone(startHz,endHz,offset,duration,amp,attack=.006){
       const src=ctx.createOscillator(),at=when+offset;
       src.type='sine';src.frequency.setValueAtTime(startHz,at);src.frequency.exponentialRampToValueAtTime(endHz,at+duration*.82);
       sound(src,src,offset,attack,duration,amp);
     }
     function air(from,to,offset,length,amp,attack){
       const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
       const sample=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*length),ctx.sampleRate),data=sample.getChannelData(0);
       for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
       src.buffer=sample;filter.type='bandpass';filter.Q.value=.78;
       filter.frequency.setValueAtTime(from,when+offset);
       filter.frequency.exponentialRampToValueAtTime(to,when+offset+length*.88);
       src.connect(filter);sound(src,filter,offset,attack,length,amp);
     }
     // Una fricción de papel acompaña el giro. El resto entra al aparecer la cara del cromo.
     air(580,3100,0,fast ? .067 : .19,.24,.032);
     if(!fast){
       air(180+level*40,1160+level*515,.045,impact+.05,.18+.035*level,impact*.72);
       if(level>=2)tone(230,level===4?1130:770,.06,impact,.076,impact*.53);
       if(level===4){
         tone(47,145,0,impact+.09,.22,impact*.72);
         air(270,4300,impact*.41,impact*.68,.21,impact*.29);
       }
     }
     const tail=fast?span*.74:Math.min(span-impact-.02,[.28,.62,.97,1.53,2.45][level]);
     tone(390+level*40,105,impact,.082,.25,.002);
     air(4400,1160,impact,.06,.18,.003);
     if(level>0){
       const pitch=[0,1390,1040,733,880][level]*(1+Math.min(chain-1,5)*.006);
       tone(pitch,pitch*.999,impact,tail,.14);
       tone(pitch*2.013,pitch*2.008,impact+.006,tail*.6,.058);
     }
     if(level>=2)tone(1570,1572,impact+.018,tail*.72,.064);
     if(level>=3){
       tone(142,63,impact,tail*.82,.26,.018);
       tone(310,308,impact,tail,.096,.02);
       if(!fast)air(2800,6400,impact,tail*.86,.064,.135);
     }
     if(level===4){
       tone(56,47,impact,tail,.14,.048);
       tone(2211,2208,impact+.008,tail*.84,.033,.034);
       if(!fast)air(4600,890,impact+.16,tail*.9,.09,.19);
     }
     if(chain>1)tone(1930,1925,impact+.012,tail*.77,.018+.008*Math.min(chain,5));
     releaseTimer=setTimeout(()=>{playing=null;release()},Math.ceil(1000*(impact+tail+.25)));
   }catch{close()} // El audio nunca bloquea el guardado o el giro.
 }
 window.addEventListener('pagehide',()=>{stop();release()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)close()});
 function settings(){
   const {enabled,volume}=preference();
   return `<div class="rv233-sound">
    <label><input type="checkbox" data-rc-sound ${enabled?'checked':''}><span>Sonido al revelar cromos</span></label>
    <label>Volumen <input type="range" data-rc-volume min="0" max="100" step="1" value="${volume}" ${enabled?'':'disabled'}><output>${volume} %</output></label>
   </div>`;
 }
 document.addEventListener('input',e=>{
   if(e.target.matches('[data-rc-volume]'))e.target.nextElementSibling.textContent=e.target.value+' %';
 });
 document.addEventListener('change',async e=>{
   const t=e.target;if(!t.matches('[data-rc-volume],[data-rc-sound]'))return;
   const panel=t.closest('.rv233-sound'),switcher=$('[data-rc-sound]',panel),slider=$('[data-rc-volume]',panel);
   const enabled=switcher.checked,volume=Number(slider.value);
   slider.disabled=!enabled;
   if(!enabled||!volume)close();
   try{await rvCards.update(album=>{album.audio={enabled,volume}})}
   catch{
     const saved=preference();switcher.checked=saved.enabled;slider.disabled=!saved.enabled;slider.value=saved.volume;
     slider.nextElementSibling.textContent=saved.volume+' %';toast('No se guardó el ajuste de sonido.');
   }
 });
 return {prepare,play,close,settings};
})();
