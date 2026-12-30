// Optional aggregate metrics. Event names match the HRAFEL OS traffic importer.
(() => {
  'use strict';
  const blocked = () => navigator.globalPrivacyControl || navigator.doNotTrack === '1';
  if (blocked() || !/^(www\.)?hrafel\.com$/.test(location.hostname) ||
      new URLSearchParams(location.search).get('hrafel_qa') === '1') return;
  const key = 'hrafel.analysis.v1';
  const paths = new Set('home en kulube en_kulube kuzgun-games en_kuzgun-games studyo en_studio gunluk en_journal basin en_press destek en_support gizlilik en_privacy sartlar en_terms test kuzgo-not'.split(' '));
  const route = () => location.pathname.replace(/^\/|\/$/g,'').replaceAll('/','_') || 'home';
  if (!paths.has(route())) return;
  const source = () => {
    const tag = new URLSearchParams(location.search).get('utm_source')?.toLowerCase();
    if (tag) return ['google','bing','instagram','facebook','tiktok','youtube','reddit','discord','email'].includes(tag) ? tag : 'campaign';
    if (!document.referrer) return 'unknown';
    try {
      const h = new URL(document.referrer).hostname.replace(/^www\./,'');
      const names = {'hrafel.com':'internal','kuzgungames.com.tr':'kuzgun','google.com':'google','google.com.tr':'google','youtu.be':'youtube'};
      for (const n of ['youtube','bing','instagram','facebook','tiktok','reddit','discord']) names[n+'.com']=n;
      for (const [host,name] of Object.entries(names)) if (h===host || h.endsWith('.'+host)) return name;
    } catch {}
    return 'other';
  };
  let enabled=false, timer, page, channel, last, input, active, depth;
  const reset = via => {
    page=route(); channel=via; last=input=performance.now(); active=depth=0;
  };
  function count(action) {
    if (!enabled || blocked() || !paths.has(page) || document.hidden) return;
    const path='os-hrafel-'+page+'--'+action+'--via-'+channel;
    try { window.goatcounter?.count?.({path,title:path,referrer:'',event:true}); } catch {}
  }
  function tick() {
    if (page!==route()) return reset('internal');
    const now=performance.now(), previous=active;
    if (!document.hidden && document.hasFocus() && now-input<=30000) active+=Math.min(1500,now-last);
    last=now;
    for (const n of [10,30,60,120,300,600]) if(previous<n*1000 && active>=n*1000) count('sec-'+n);
  }
  function interact(e) {
    if (!enabled || blocked() || !e.isTrusted || document.hidden) return;
    tick(); input=last;
    if (e.type==='scroll') {
      const height=document.documentElement.scrollHeight-innerHeight;
      if (height>0) for (const n of [25,50,75,90]) if (depth<n && 100*scrollY>=n*height) { depth=n; count('scroll-'+n); }
    }
    if (e.type!=='click') return;
    const link=e.target.closest?.('a[href],button[data-buyuk]');
    if (!link) return;
    const slot=link.closest('footer')?'footer':link.closest('header')?'header':link.closest('.sahne,.bas')?'hero':link.closest('article')?'card':'end';
    let action;
    if (link.hasAttribute('data-buyuk')) action='gallery';
    else if (link.hasAttribute('data-kit')) action='download';
    else if (page==='test' && ['b1','b2','b3'].includes(link.id)) action=({b1:'group',b2:'join',b3:'store'})[link.id];
    else {
      const dest=new URL(link.href,location.href), host=dest.hostname.replace(/^www\./,'');
      if (host==='hrafel.com') {
        const to=dest.pathname.replace(/^\/|\/$/g,'').replaceAll('/','_') || 'home';
        if (paths.has(to) && to!==page) action='to-hrafel-'+to;
      } else if(host==='kuzgungames.com.tr') action='play';
      else if(host==='docs.google.com') action='form';
      else if(host==='instagram.com') action='instagram';
      else if(host==='youtube.com') action='youtube';
    }
    if(action) count(action+'-at-'+slot);
  }
  const toggle=document.createElement('button'), dialog=document.createElement('dialog');
  const title=document.createElement('strong'), info=document.createElement('p');
  const yes=document.createElement('button'), no=document.createElement('button');
  toggle.type=yes.type=no.type='button';
  dialog.setAttribute('aria-labelledby','analytics-title'); title.id='analytics-title';
  dialog.style.cssText='box-sizing:border-box;margin:auto;padding:22px;width:min(92vw,420px);max-height:85vh;overflow:auto;background:#10192c;color:white;border:1px solid #54617a;border-radius:16px;font:16px/1.55 system-ui';
  info.style.margin='12px 0';
  for(const b of [yes,no]) b.style.cssText='width:100%;min-height:44px;margin-top:8px;border-radius:8px;background:#233650;color:white;border:1px solid #8292ac;font:inherit;cursor:pointer';
  toggle.style.cssText='display:block;margin:12px auto 0;min-height:44px;color:inherit;background:none;border:none;text-decoration:underline;font:15px system-ui;cursor:pointer';
  dialog.append(title,info,no,yes);
  document.body.append(dialog);
  function place() {
    const en=document.documentElement.lang==='en';
    toggle.textContent=en?'Analytics preferences':'Analiz tercihi';
    title.textContent=en?'Optional analytics':'İsteğe bağlı analiz';
    info.textContent=en?'Allow GoatCounter to measure active time thresholds, scroll depth, referral channel and link positions? Basic counts continue either way. You can change your choice on this device at any time.':'GoatCounter ile aktif süre eşiklerini, kaydırma oranını, geliş kanalını ve bağlantıların sayfadaki konumunu ölçmemize izin verir misin? Temel sayımlar devam eder. Bu cihazdaki tercihini dilediğin zaman değiştirebilirsin.';
    yes.textContent=en?'Allow':'İzin ver'; no.textContent=en?'Decline':'İzin verme';
    if(!toggle.isConnected) (document.querySelector('footer')||document.querySelector('main')).append(toggle);
  }
  const events=['click','keydown','pointerdown','scroll','wheel','touchstart'];
  function apply(value) {
    enabled=value==='yes' && !blocked();
    clearInterval(timer);
    toggle.setAttribute('aria-pressed',String(enabled));
    for (const type of events) {
      window.removeEventListener(type,interact,true);
      if(enabled) window.addEventListener(type,interact,{capture:true,passive:true});
    }
    if(enabled) {reset(source());timer=setInterval(tick,1000);}
  }
  function choose(value) {
    try {localStorage.setItem(key,value);} catch {}
    apply(value); dialog.close();
  }
  yes.onclick=()=>choose('yes'); no.onclick=()=>choose('no');
  toggle.onclick=()=>dialog.showModal();
  window.addEventListener('storage',e=>{if(e.key===key||e.key===null)apply(e.newValue);});
  document.addEventListener('visibilitychange',()=>{last=performance.now();});
  new MutationObserver(place).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  window.addEventListener('hrafel-page',()=>{place();if(enabled) reset('internal');});
  place();
  try {apply(localStorage.getItem(key));} catch {apply(null);}
})();