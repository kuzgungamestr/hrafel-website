(() => {
 'use strict';
 const root=document.documentElement;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const lang=()=>root.lang==='en'?'en':'tr';
 // Local visitor time, no permission or location service required.
 function setTime(){
   const h=new Date().getHours();
   root.dataset.studioTime=h>=5&&h<9?'dawn':h>=9&&h<17?'day':h>=17&&h<21?'dusk':'night';
 }
 setTime();setInterval(setTime,60000);
 // Original, 48-second instrumental loop. Never plays without visitor action.
 const sound=document.querySelector('.ambient-toggle');
 let audio=null,master=null,source=null,enabled=false,busy=false,audioFailed=false;
 function syncSound(){
   sound.setAttribute('aria-pressed',String(enabled));
   sound.setAttribute('aria-busy',String(busy));
   sound.querySelector('.tr').textContent=busy?'Yükleniyor':audioFailed?'Tekrar dene':enabled?'Müziği kapat':'Müzik';
   sound.querySelector('.en').textContent=busy?'Loading':audioFailed?'Retry music':enabled?'Mute music':'Music';
   sound.setAttribute('aria-label',lang()==='en'?(audioFailed?'Retry music':enabled?'Mute music':'Enable music'):(audioFailed?'Müziği tekrar dene':enabled?'Müziği kapat':'Müziği aç'));
   sound.title=sound.getAttribute('aria-label');
 }
 async function ensureAudio(){
   const Audio=window.AudioContext||window.webkitAudioContext;
   if(!Audio)throw new Error('Audio unavailable');
   if(!audio||audio.state==='closed'){
     audio=new Audio();master=audio.createGain();master.gain.value=0;master.connect(audio.destination);source=null;
   }
   // Resume immediately inside user gesture, before network/decode awaits (including iOS).
   await audio.resume();
   if(!source){
     const response=await fetch('audio/kuzgun-studio.mp3');
     if(!response.ok)throw new Error('Music unavailable');
     const buffer=await audio.decodeAudioData(await response.arrayBuffer());
     source=audio.createBufferSource();source.buffer=buffer;source.loop=true;source.connect(master);source.start();
   }
 }
 function fade(to){if(!audio||!master)return;const t=audio.currentTime;master.gain.cancelScheduledValues(t);master.gain.setTargetAtTime(to,t,.22);}
 async function toggle(){
   if(busy)return;busy=true;audioFailed=false;syncSound();
   try{
     if(enabled){enabled=false;fade(0);const current=audio;setTimeout(()=>{if(!enabled&&!busy&&audio===current)current?.suspend().catch(()=>{});},900);}
     else{await ensureAudio();enabled=true;fade(document.hidden?0:.55);}
   }catch(e){
     enabled=false;audioFailed=true;fade(0);
     if(audio){try{await audio.close();}catch(_){}}
     audio=null;master=null;source=null;
   }finally{busy=false;syncSound();}
 }
 if(sound){sound.addEventListener('click',toggle);syncSound();new MutationObserver(syncSound).observe(root,{attributes:true,attributeFilter:['lang']});document.addEventListener('visibilitychange',()=>{if(audio&&enabled)fade(document.hidden?0:.55);});}
 // Inline mascot notes with context-specific dialogue, accessible by keyboard and touch.
 const messages={
  vision:{tr:['Her hikâye bir ayrıntıyla başlar.','Bazen en iyi fikirler, fark edilmeyen şeylerde gizlidir.','Bir oyunun dünyasını kurmadan önce insanı anlamak gerekir.'],en:['Every story starts with a detail.','Sometimes the best ideas hide in overlooked things.','Before building a game world, understand the people in it.']},
  game:{tr:['Kulübe, stüdyonun ilk oyunu. Bugünlük nöbet sende.','Gündüz ve gece vardiyalarının hikâyesi başka.','Kapalı test sayfasından bize katılabilirsin.'],en:['Kulübe is our first game. Over to you for this shift.','Day and night shifts tell different stories.','You can join us through the closed test page.']},
  archive:{tr:['Bu arşivde stüdyonun gerçek izleri var.','Her ekran görüntüsünün arkasında bir sürü karar var.','Yeni bir şey üretince arşivimiz de büyüyecek.'],en:['This archive holds real traces of the studio.','There are many decisions behind every screenshot.','This archive will grow as we create new things.']}
 };
 const notes=[['vizyon','vision'],['kulube','game'],['arsiv','archive']];
 const appear='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('arrive');appear.unobserve(e.target)}}),{threshold:.2}):null;
 notes.forEach(([id,key])=>{
   const section=document.getElementById(id);if(!section)return;
   const note=document.createElement('div');note.className='kz-context';note.dataset.topic=key;
   note.innerHTML='<button type="button" aria-label="Kuzgo ile konuş / Talk to Kuzgo"><span class="context-rig"><img src="img/kuzgo-mini.webp?v=2" width="86" height="140" alt="" loading="lazy"><img class="blink" src="img/kuzgo-mini-blink.webp?v=1" width="86" height="140" alt="" loading="lazy"></span></button><div class="kz-context-copy"><b>Kuzgo</b><p aria-live="polite"><span class="tr"></span><span class="en"></span></p><span class="context-next"><span class="tr">Kuzgo\'ya dokun</span><span class="en">Tap Kuzgo</span></span></div>';
   const rig=note.querySelector('.context-rig'),button=note.querySelector('button');let i=0;
   const render=()=>{note.querySelector('p .tr').textContent=messages[key].tr[i];note.querySelector('p .en').textContent=messages[key].en[i]};
   render();button.addEventListener('click',()=>{i=(i+1)%messages[key].tr.length;render();if(!reduced.matches){rig.classList.remove('react');void rig.offsetWidth;rig.classList.add('react','blinking');setTimeout(()=>rig.classList.remove('blinking'),160);setTimeout(()=>rig.classList.remove('react'),600);}});
   section.append(note);appear?.observe(note);
 });
 // Two small opt-in discoveries, deliberately not a game or points system.
 document.querySelectorAll('[data-discovery]').forEach(b=>{
   const panel=document.getElementById(b.getAttribute('aria-controls'));if(!panel)return;
   b.addEventListener('click',()=>{const open=panel.hidden;panel.hidden=!open;b.classList.toggle('found',open);b.setAttribute('aria-expanded',String(open));if(open&&!reduced.matches&&b.animate)b.animate([{transform:'rotate(-8deg)'},{transform:'rotate(8deg)'},{transform:'rotate(0deg)'}],{duration:400});});
 });
})();
