/* Hrafel Studio. Tek dosya, kutuphane yok. */
(() => {
'use strict';
const root = document.documentElement;
const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
const sakin = matchMedia('(prefers-reduced-motion: reduce)');
const en = () => root.lang === 'en';
const de = (tr, eng) => en() ? eng : tr;
const canli = !navigator.globalPrivacyControl && navigator.doNotTrack !== '1' && !/(?:^|[?&])hrafel_qa=1(?:&|$)/.test(location.search) && /^(www\.)?hrafel\.com$/.test(location.hostname);
const taslak = window.HRAFEL_TASLAK || null;

/* Hrafel sayfa ve olay sayaçları. */
const GC = 'https://kuzgungames.goatcounter.com';
const hrafelYol = path => '/hrafel' + path.replace(/\/$/, '');
window.goatcounter = {...(window.goatcounter || {}), no_onload: false, path: hrafelYol(location.pathname)};
if (canli) {
  const s = document.createElement('script');
  s.async = true; s.src = 'https://gc.zgo.at/count.js'; s.dataset.goatcounter = GC + '/count';
  document.head.append(s);
}
const say = (path, title) => { try { window.goatcounter.count && window.goatcounter.count({path: 'hrafel-' + path, title, event: true}); } catch (e) {} };
let ziyaret = 0;
const ziyaretYaz = () => {
  const k = $('#ziyaret'); if (!k || ziyaret < 1000) return;
  const b = $('b', k); b.textContent = ziyaret.toLocaleString(en() ? 'en-US' : 'tr-TR');
  k.replaceChildren(document.createTextNode(de('Ana sayfa ', 'Homepage opened ')), b, document.createTextNode(de(' kez açıldı', ' times'))); k.hidden = false;
};
if (canli) fetch(GC + '/counter/' + encodeURIComponent('/hrafel') + '.json').then(r => r.ok ? r.json() : Promise.reject())
  .then(d => { ziyaret = parseInt(String(d.count).replace(/\D/g, ''), 10) || 0; ziyaretYaz(); }).catch(() => {});
addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
  const h = a.getAttribute('href');
  if (a.hasAttribute('data-kit')) say('tik-basin-kiti-zip', 'Basin kiti ZIP');
  else if (a.hasAttribute('data-haber')) say('kulube-haber-ver', 'Kulube cikinca haber ver');
  else if (/^\/test\//.test(h)) say('tik-teste-katil', 'Kapali teste katil');
  else if (/^\/kuzgo-not\//.test(h)) say('tik-kuzgo-not', 'Kuzgo Not sayfasi');
  else if (h.startsWith('mailto:')) say('tik-eposta', 'E-posta');
}, true);

let bilTimer = 0;
const bildir = m => {
  let b = $('.bildirim');
  if (!b) { b = document.createElement('p'); b.className = 'bildirim'; b.setAttribute('role', 'status'); document.body.append(b); }
  b.textContent = m; b.hidden = false; clearTimeout(bilTimer); bilTimer = setTimeout(() => b.hidden = true, 2600);
};

/* Acilis: 19:58, 19:59, 20:00. Kulubenin isigi yanar. */
/* Ana sayfa yeniden yüklendiğinde de aynı provayı aç. */
function vardiya(s) {
  const baslat = $('.prova-ac', s);
  if (!baslat || !window.HTMLDialogElement) return;
  const adimlar = [
    [de('“Beni hatırlamadın mı?”', '“Don’t you remember me?”'),
      de('Sürücü B-12’deki arkadaşına geldiğini söylüyor. Plaka listede yok. Arkada iki araç daha bekliyor.', 'The driver says he’s visiting a friend in B-12. His plate isn’t on the list. Two more cars are waiting.'),
      [de('Daireyi dahili hattan ara', 'Call the flat on the intercom'), 1],
      [de('Sırayı bekletmeden bariyeri aç', 'Raise the barrier to keep the line moving'), 2]],
    [de('“Evet, birini bekliyordum.”', '“Yes, I’m expecting someone.”'),
      de('Daire sakini bir taksi çağırmış. Kapıdaki sürücü ise arkadaşını görmeye geldiğini söylemişti.', 'The resident ordered a taxi. The driver at the gate said he was here to see a friend.'),
      [de('Aracı bekleme alanına yönlendir', 'Ask him to pull into the waiting bay'), 3],
      [de('Onay geldi, içeri al', 'That counts as confirmation. Let him in'), 4]],
    [de('Bariyer kapandı.', 'The barrier comes down.'), de('B-12’den telefon geldi. Bekledikleri taksi hâlâ yolda. Şimdi giren aracı bulman gerekiyor.', 'B-12 calls. Their taxi is still on its way. Now you have to find the car you just let in.')],
    [de('Kuyruk dağıldı.', 'The queue clears.'), de('Diğer araçlar geçerken sürücü adresi tekrar kontrol etti. Aradığı B-12 yan sitedeymiş.', 'As the other cars pass, the driver checks the address again. He needs B-12 in the complex next door.')],
    [de('Taksi de kapıda.', 'The taxi arrives too.'), de('İki sürücü de B-12 için geldiğini söylüyor. Hangi aracın beklendiğini netleştirmeden bariyeri açtın.', 'Both drivers say they’re here for B-12. You opened the gate before finding out which one was expected.')]
  ];
  const panel = document.createElement('dialog');
  panel.className = 'prova';
  panel.setAttribute('aria-labelledby', 'prova-baslik');
  panel.setAttribute('aria-describedby', 'prova-metin');
  panel.innerHTML = '<div><small></small><button type="button">×</button></div><h2 tabindex="-1" id="prova-baslik"></h2><p id="prova-metin"></p><div class="kararlar"></div>';
  $('small', panel).textContent = de('Vardiya provası · Örnek senaryo', 'Trial shift · Sample scenario');
  const kapat = $('button', panel);
  kapat.setAttribute('aria-label', de('Kapat', 'Close'));
  kapat.onclick = () => panel.close();
  const secimler = $('.kararlar', panel);
  const muzikDugme = document.createElement('button');
  muzikDugme.type = 'button'; muzikDugme.className = 'prova-muzik';
  panel.append(muzikDugme);
  function ortam(i) {
    provaAdimi = i;
    esle(); radyoYaz();
    muzikDugme.hidden = !muzik || calan() === 'fm';
    muzikDugme.textContent = calan() ? de('Müziği durdur', 'Stop music') : de('Gece müziğini aç', 'Play night theme');
  }
  muzikDugme.onclick = () => {
    if (calan()) sustur();
    else { if (!radyo) radyoKur(); radyo.dataset.calan = 'oto'; }
    ortam(provaAdimi);
  };
  panel.onclose = () => ortam(null);
  function goster(i) {
    ortam(i);
    const [baslik, metin, ...secenekler] = adimlar[i];
    $('h2', panel).textContent = baslik;
    $('p', panel).textContent = metin;
    secimler.replaceChildren();
    if (!secenekler.length) {
      const test = document.createElement('a');
      test.href = '/test/';
      test.textContent = de('Kapalı teste katıl', 'Join the closed test');
      secimler.append(test);
      secenekler.push([de('Başka bir karar dene', 'Try a different choice'), 0]);
    }
    for (const [etiket, sonraki] of secenekler) {
      const b = document.createElement('button');
      b.textContent = etiket;
      b.onclick = () => goster(sonraki);
      secimler.append(b);
    }
    if (!panel.open) panel.showModal();
    $('h2', panel).focus({preventScroll:true});
    panel.scrollTop = 0;
  }
  s.after(panel);
  baslat.hidden = false;
  baslat.onclick = () => {
    if (radyo && calan() !== 'fm' && !radyo.hidden) gizle();
    goster(0);
  };
}

let yagmurDur = null;
const sahne = () => {
  if (yagmurDur) { yagmurDur(); yagmurDur = null; }
  const s = $('.sahne'); if (!s) { root.classList.remove('bekliyor', 'yandi'); return; }
  vardiya(s);
  const saat = $('.saat', s), once = $('[data-once]', s), sonra = $('[data-sonra]', s);
  const bitir = () => { saat.textContent = '20:00'; once.hidden = true; sonra.hidden = false; };
  if (root.classList.contains('bekliyor')) {
    saat.textContent = '19:58'; once.hidden = false; sonra.hidden = true;
    setTimeout(() => { saat.textContent = '19:59'; }, 900);
    setTimeout(() => { bitir(); root.classList.remove('bekliyor'); root.classList.add('yandi'); }, 1800);
    try { sessionStorage.setItem('hrafel-nobet', '1'); } catch (e) {}
  } else bitir();
  let durdu = sakin.matches;
  const c = $('.yagmur', s), x = c.getContext('2d'); let w, h, gor = true, raf = 0, son = 0;
  if (!x) return;
  const compact = matchMedia('(max-width:700px)').matches;
  const damla = Array.from({length: compact ? 48 : 90}, () => ({x: Math.random(), y: Math.random(), v: .8 + Math.random() * .5, l: 9 + Math.random() * 12}));
  const boy = () => { const d = Math.min(compact ? 1.5 : 2, devicePixelRatio || 1); w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); };
  const ciz = t => {
    raf = 0; if (durdu || !gor || document.hidden || !c.isConnected) return;
    if (!w || !h || (compact && t - son < 30)) { raf=requestAnimationFrame(ciz); return; }
    const dt = Math.min(50, t - son); son = t;
    x.clearRect(0, 0, w, h); x.strokeStyle = 'rgba(214,228,250,.2)'; x.lineWidth = 1; x.beginPath();
    for (const p of damla) {
      p.y += p.v * dt * .85 / h; p.x -= p.v * dt * .11 / w;
      if (p.y > 1) { p.y = -.04; p.x = Math.random() * 1.15; }
      x.moveTo(p.x * w, p.y * h); x.lineTo(p.x * w - p.l * .13, p.y * h + p.l);
    }
    x.stroke(); raf = requestAnimationFrame(ciz);
  };
  const git = () => { if (!durdu && !raf) { son = performance.now(); raf = requestAnimationFrame(ciz); } };
  const io = new IntersectionObserver(es => { gor = es[0].isIntersecting; if (gor) git(); }); io.observe(s);
  const gorunur = () => { if (!document.hidden) git(); };
  const anahtar = $('.yagmur-dugme', s);
  if (anahtar) {
    const etiket = () => {
      anahtar.textContent = durdu ? de('Yağmuru aç', 'Start rain') : de('Yağmuru durdur', 'Pause rain');
    };
    anahtar.hidden = false;
    etiket();
    anahtar.onclick = () => {
      durdu = !durdu;
      etiket();
      if (durdu) x.clearRect(0, 0, w, h);
      else git();
    };
  }
  boy(); addEventListener('resize', boy); document.addEventListener('visibilitychange', gorunur); git();
  yagmurDur = () => { gor = false; cancelAnimationFrame(raf); io.disconnect(); removeEventListener('resize', boy); document.removeEventListener('visibilitychange', gorunur); };
};

/* Buyuk goruntu */
let bakis = null, sira = 0, liste = [];
const goster = i => {
  sira = (i + liste.length) % liste.length; const b = liste[sira], im = $('img', bakis);
  im.src = b.dataset.buyuk; im.alt = $('img', b).alt;
  $('p', bakis).textContent = im.alt + '  ' + (sira + 1) + '/' + liste.length;
};
const bakisAc = b => {
  if (!bakis) {
    bakis = document.createElement('dialog'); bakis.className = 'bakis';
    bakis.innerHTML = '<button class="arac kapat" type="button"></button><div class="orta"><img alt=""><p></p></div><div class="yon"><button class="arac" type="button" data-y="-1"></button><button class="arac" type="button" data-y="1"></button></div>';
    document.body.append(bakis);
    bakis.addEventListener('click', e => {
      const y = e.target.closest('[data-y]'); if (y) return goster(sira + +y.dataset.y);
      if (e.target.closest('.kapat') || !e.target.closest('img,p,.yon')) bakis.close();
    });
    bakis.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') goster(sira - 1); if (e.key === 'ArrowRight') goster(sira + 1); });
    let x0 = null;
    bakis.addEventListener('touchstart', e => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, {passive: true});
    bakis.addEventListener('touchend', e => { if (x0 === null) return; const d = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(d) > 50) goster(sira + (d < 0 ? 1 : -1)); });
  }
  $('.kapat', bakis).textContent = de('Kapat', 'Close');
  $('[data-y="-1"]', bakis).textContent = de('Önceki', 'Previous'); $('[data-y="1"]', bakis).textContent = de('Sonraki', 'Next');
  liste = $$('main .goster'); goster(liste.indexOf(b)); bakis.showModal();
};

/* Sahneye bağlı müzik, tek parça veya eski radyo. */
let radyo = null, provaAdimi = null;
const calan = () => radyo?.dataset.calan || '';
const sahneTemasi = () => provaAdimi !== null || /\/kulube\//.test(location.pathname) ? 'gece'
  : /\/kuzgun-games\//.test(location.pathname) ? 'sokak' : 'isik';
const adlar = {isik:'İlk Işık', sokak:'Mahalle Arası', gece:'Son Bariyer'};
const sesYolu = root.dataset.kok + 'audio/';
const muzik = window.HrafelTemalar?.({
  isik:sesYolu+'ilk-isik.mp3', gece:sesYolu+'son-bariyer.mp3',
  sokak:sesYolu+'mahalle-arasi.mp3', oz:sesYolu+'kuzgun-studio.mp3'
}, () => {
  radyo.dataset.calan = ''; radyoYaz();
  const b = $('.prova[open] .prova-muzik');
  if (b) { b.textContent = de('Yüklenemedi · Tekrar dene', 'Could not load · Retry'); return; }
  bildir(de('Müzik açılamadı. Tekrar dene.', "Music unavailable. Try again."));
});
function esle(imza = false) {
  const m = calan();
  if (!muzik || !m || m === 'fm') return;
  muzik.vurgula(m === 'oto' && provaAdimi !== null ? [.72,.92,.46,.32,.55][provaAdimi] : 1);
  muzik.cal(m === 'oto' ? sahneTemasi() : m, imza && m === 'oto');
}
function radyoYaz() {
  $$('.radyo-ac').forEach(b => b.setAttribute('aria-expanded', String(!!radyo && !radyo.hidden)));
  root.classList.toggle('calan', !!calan());
  if (!radyo) return;
  $('h2', radyo).textContent = de('Müzik', 'Music');
  $('.kapat', radyo).textContent = calan() ? de('Durdur', 'Stop') : de('Kapat', 'Close');
  $('.gizle', radyo).textContent = de('Küçült', 'Minimize');
  $('.gizle', radyo).hidden = !calan() || calan() === 'fm';
  $('.ses-ayari', radyo).hidden = calan() === 'fm';
  $('.ses-ayari span', radyo).textContent = de('Ses düzeyi', 'Volume');
  $('.ses-ayari output', radyo).textContent = (muzik?.duzey ?? 0) + '%';
  $('.yapay', radyo).textContent = de('Üç tema OpenAI Sound ile üretildi.', 'Three themes generated with OpenAI Sound.');
  const basliklar = {oto:de('Sahneye göre çal', 'Follow the scene'), ...adlar, oz:de('Stüdyo müziği', 'Studio music')};
  const alt = {oto:adlar[sahneTemasi()], isik:'Hrafel Studio', sokak:de('Kuzgun Oyun','Kuzgun Games'), gece:'Kulübe', oz:de('Arşiv','Archive')};
  for (const [ad, baslik] of Object.entries(basliklar)) {
    const b = $('[data-m='+ad+']', radyo);
    b.disabled = !muzik;
    $('b', b).textContent = baslik;
    $('span', b).textContent = alt[ad];
    b.setAttribute('aria-pressed', String(calan() === ad));
  }
  $('[data-m=fm] span', radyo).textContent = de('YouTube canlı yayını', 'YouTube live stream');
  const n = $('.fm-not', radyo);
  n.replaceChildren(de('Claude FM açıldığında YouTube çerez kullanabilir. ', 'YouTube may use cookies when you start Claude FM. '));
  const a = document.createElement('a'); a.href = 'https://www.youtube.com/watch?v=tRsQsTMvPNg'; a.target = '_blank'; a.rel = 'noopener'; a.textContent = de("YouTube'da aç", 'Open on YouTube'); n.append(a);
}
function sustur() {
  muzik?.dur();
  $('iframe', radyo)?.remove();
  $('[data-m=fm]', radyo).hidden = false;
  radyo.dataset.calan = '';
}
function gizle() {
  radyo.hidden = true; radyoYaz(); $('.radyo-ac')?.focus({preventScroll:true});
}
function radyoKur() {
  radyo = document.createElement('section'); radyo.className = 'radyo'; radyo.setAttribute('aria-labelledby', 'radyo-b'); radyo.hidden = true;
  radyo.innerHTML = '<div class="radyo-ust"><h2 id="radyo-b" tabindex="-1"></h2><button class="arac gizle" type="button"></button><button class="arac kapat" type="button"></button></div><div class="fm-yer"></div><div class="radyo-ic"><div class="radyo-sec"></div><label class="ses-ayari"><span></span><input type="range" min="0" max="100"><output></output></label><p class="yapay"></p><div class="radyo-sec arsiv"><button type="button" data-m="oz"><b></b><span></span></button><button type="button" data-m="fm"><b>Claude FM</b><span></span></button></div><p class="fm-not"></p></div>';
  for (const m of ['oto', ...Object.keys(adlar)]) {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.m = m; b.innerHTML = '<b></b><span></span>';
    $('.radyo-sec', radyo).append(b);
  }
  const ayar = $('input', radyo);
  ayar.value = muzik?.duzey ?? 0;
  ayar.oninput = () => { muzik?.ayarla(ayar.valueAsNumber); $('output', radyo).textContent = ayar.value + '%'; };
  document.body.append(radyo);
  radyo.addEventListener('click', e => {
    if (e.target.closest('.kapat')) { sustur(); gizle(); return; }
    if (e.target.closest('.gizle')) return gizle();
    const m = e.target.closest('[data-m]'); if (!m) return;
    const ad = m.dataset.m, eski = calan();
    if (ad === eski) sustur();
    else if (ad === 'fm') {
      sustur();
      if (taslak) { bildir(de('Önizlemede yayın kapalı.', 'Stream unavailable in preview.')); radyoYaz(); return; }
      const f = document.createElement('iframe');
      f.title = 'Claude FM, YouTube'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      f.src = 'https://www.youtube-nocookie.com/embed/tRsQsTMvPNg?autoplay=1&playsinline=1&rel=0';
      $('.fm-yer', radyo).append(f); m.hidden = true; radyo.dataset.calan = 'fm';
    } else {
      if (eski === 'fm') sustur();
      radyo.dataset.calan = ad;
      esle(!eski);
    }
    radyoYaz();
  });
  radyo.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (calan() === 'fm') sustur(); gizle(); }
  });
}

/* Dokunuslar */
const kuzgoSoz = {
  tr: ['Selam! Ben Kuzgo.', 'Nöbet bende, sen rahat ol.', 'Kimsenin bakmadığı yere bakarım.', "Kulübe'nin kapalı testine katıldın mı?", 'Gece uyumam, izlerim.', 'Bir sonraki bölümde görüşürüz!'],
  en: ["Hi! I'm Kuzgo.", "I'm on watch, you relax.", 'I look where no one else does.', 'Have you joined the Kulübe closed test?', "I don't sleep at night. I watch.", 'See you in the next episode!']};
let soz = 0;
const menuKapat = () => { const m = $('.menu'), b = $('.menu-ac'); if (m) { m.classList.remove('acik-menu'); b.setAttribute('aria-expanded', 'false'); } };
document.addEventListener('click', e => {
  const t = e.target; let b;
  if ((b = t.closest('.menu-ac'))) { const a = $('.menu').classList.toggle('acik-menu'); b.setAttribute('aria-expanded', String(a)); return; }
  if (t.closest('.radyo-ac')) { if (!radyo) radyoKur(); else if (!radyo.hidden && calan() !== 'fm') return gizle(); radyo.hidden = false; radyoYaz(); $('h2', radyo).focus({preventScroll: true}); return; }
  if ((b = t.closest('.goster'))) return bakisAc(b);
  if ((b = t.closest('[data-kopya]'))) {
    const m = $('#' + b.dataset.kopya).innerText;
    const ok = () => bildir(de('Metin kopyalandı.', 'Text copied.')), no = () => bildir(de('Kopyalanamadı. Metni seçip kopyala.', "Couldn't copy. Select the text instead."));
    try { navigator.clipboard.writeText(m).then(ok, no); } catch (h) { no(); }
    return;
  }
  if ((b = t.closest('.kuzgo-kus'))) {
    const l = kuzgoSoz[en() ? 'en' : 'tr']; soz = (soz + 1) % l.length; $('.balon').textContent = l[soz];
    b.classList.remove('zipla'); void b.offsetWidth; b.classList.add('zipla', 'goz'); setTimeout(() => b.classList.remove('goz'), 150); return;
  }
  if ((b = t.closest('[data-dil]'))) { try { localStorage.setItem('kg-lang', b.dataset.dil); } catch (h) {} }
  if (t.closest('.menu a')) menuKapat();
});
addEventListener('keydown', e => { if (e.key === 'Escape' && $('.acik-menu')) { menuKapat(); $('.menu-ac').focus(); } });

/* Muzik calarken sayfa degisimi: yalniz icerik degisir, oynatici ekranda kalir. */
const yerlestir = (yeni, hash) => {
  root.lang = yeni.lang; document.title = yeni.title;
  document.body.className = yeni.sinif;
  for (const s of ['.ust', 'main', '.alt-serit']) $(s).replaceWith(document.importNode(yeni.dok.querySelector(s), true));
  const c = $('link[rel=canonical]'); if (c && yeni.canon) c.href = yeni.canon;
  const meta = 'meta[name="description"],meta[property^="og:"],meta[name^="twitter:"],link[hreflang],script[type="application/ld+json"]';
  $$(meta, document.head).forEach(el => el.remove());
  $$(meta, yeni.dok.head).forEach(el => document.head.append(document.importNode(el, true)));
  $('.dil-oneri')?.remove();
  const oneri = yeni.dok.querySelector('.dil-oneri');
  if (oneri) $('.ust').before(document.importNode(oneri, true));
  hazirla();
  window.dispatchEvent(new Event('hrafel-page'));
  const h = hash && document.getElementById(hash);
  if (h) h.scrollIntoView(); else { scrollTo({top: 0, behavior: 'instant'}); }
  const o = $('main'); o.tabIndex = -1; o.focus({preventScroll: true});
};
const getir = async yol => {
  const r = await fetch(yol); if (!r.ok) throw 0;
  const d = new DOMParser().parseFromString(await r.text(), 'text/html');
  if (!d.querySelector('.ust') || !d.querySelector('.alt-serit')) throw 0;
  const k = d.querySelector('link[rel=canonical]');
  return {dok: d, lang: d.documentElement.lang, title: d.title, sinif: d.body.className, canon: k && k.href};
};
if (!taslak) {
  document.addEventListener('click', e => {
    if (!calan() || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]'); if (!a || a.target || a.hasAttribute('download')) return;
    const u = new URL(a.href); if (u.origin !== location.origin || /\.\w+$/.test(u.pathname) || /^\/(test|kuzgo-not|istatistik)\//.test(u.pathname)) return;
    if (u.pathname === location.pathname && u.hash) return;
    e.preventDefault();
    getir(u.pathname).then(y => {
      history.pushState({}, '', u.pathname + u.hash); yerlestir(y, u.hash.slice(1));
      try { window.goatcounter.count && window.goatcounter.count({path: hrafelYol(u.pathname)}); } catch (h) {}
    }).catch(() => { location.href = a.href; });
  });
  let yol0 = location.pathname;
  addEventListener('popstate', () => {
    if (location.pathname === yol0) return; yol0 = location.pathname;
    if (!calan()) return location.reload();
    getir(location.pathname).then(y => yerlestir(y, location.hash.slice(1))).catch(() => location.reload());
  });
  const ps = history.pushState.bind(history); history.pushState = (...a) => { ps(...a); yol0 = location.pathname; };
}

const hazirla = () => {
  provaAdimi = null; sahne(); ziyaretYaz(); esle(); radyoYaz();
  const o = $('.dil-oneri'); // Turkce sayfaya yabanci dilli tarayiciyla gelene Ingilizcesini goster
  if (o) { let k = null; try { k = localStorage.getItem('kg-lang'); } catch (e) {} o.hidden = !!k || /^tr/i.test(navigator.language || 'tr'); }
};
window.HRAFEL = {yerlestir, bildir, $, $$};
hazirla();
})();
