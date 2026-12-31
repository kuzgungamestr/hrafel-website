/* Yalnızca dinleyici başlatır. Sayfa geçişleri tek ses çıkışını paylaşır. */
window.HrafelTemalar = function (dosyalar, hata, sinirlar) {
  'use strict';
  const anahtar = 'hrafel-muzik-duzeyi';
  let duzey = 42, ortam, cikis, akis, istek = 0, hedef = '', vurgu = 1;
  const bellek = new Map();
  try {
    const son = localStorage.getItem(anahtar);
    if (son !== null && +son >= 0 && +son <= 100) duzey = +son;
  } catch {}
  function seviye() {
    if (cikis) cikis.gain.setTargetAtTime(duzey / 100 * vurgu, ortam.currentTime, .045);
  }
  function yukle(ad) {
    if (!bellek.has(ad)) {
      const is = fetch(dosyalar[ad]).then(r => {
        if (!r.ok) throw Error('audio');
        return r.arrayBuffer();
      }).then(b => ortam.decodeAudioData(b)).catch(e => { bellek.delete(ad); throw e; });
      bellek.set(ad, is);
    }
    return bellek.get(ad);
  }
  function bitir(sure) {
    if (!akis) return;
    const t = ortam.currentTime;
    for (const [ses, kanal] of akis) {
      const g = kanal.gain;
      if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(t);
      else { const v = g.value; g.cancelScheduledValues(t); g.setValueAtTime(v, t); }
      g.linearRampToValueAtTime(0, t + sure);
      ses.stop(t + sure);
    }
    akis = null;
  }
  function dur() { istek++; hedef = ''; bitir(.08); }
  async function cal(ad, imza = false) {
    if (hedef === ad) return;
    hedef = ad;
    const no = ++istek;
    try {
      if (!ortam) {
        ortam = new (window.AudioContext || window.webkitAudioContext)();
        cikis = ortam.createGain();
        cikis.gain.value = duzey / 100 * vurgu;
        cikis.connect(ortam.destination);
      }
      const [parca, giris] = await Promise.all([
        yukle(ad), imza && ad !== 'isik' ? yukle('isik') : null, ortam.resume()
      ]);
      if (no !== istek) return;
      const gecis = akis ? .65 : .025;
      bitir(gecis);
      akis = [];
      const simdi = ortam.currentTime;
      function basla(tampon, zaman, dongu) {
        const s = ortam.createBufferSource(), k = ortam.createGain();
        s.buffer = tampon; s.loop = dongu;
        const sinir = dongu && sinirlar?.[ad];
        if (sinir && sinir[1] <= tampon.duration) [s.loopStart, s.loopEnd] = sinir;
        s.connect(k); k.connect(cikis);
        k.gain.setValueAtTime(0, zaman);
        k.gain.linearRampToValueAtTime(1, zaman + gecis);
        s.onended = () => { s.disconnect(); k.disconnect(); };
        s.start(zaman, s.loopStart);
        akis.push([s, k]);
        if (!dongu) {
          k.gain.setValueAtTime(1, zaman + 2);
          k.gain.linearRampToValueAtTime(0, zaman + 3.25);
          s.stop(zaman + 3.25);
        }
      }
      if (giris) basla(giris, simdi, false);
      basla(parca, simdi + (giris ? 2.7 : 0), true);
      if (document.hidden) ortam.suspend().catch(() => {});
    } catch {
      if (no === istek) { dur(); hata(); }
    }
  }
  function gorunur() {
    if (!ortam) return;
    if (document.hidden || !hedef) ortam.suspend().catch(() => {});
    else ortam.resume().catch(() => { dur(); hata(); });
  }
  document.addEventListener('visibilitychange', gorunur);
  window.addEventListener('pagehide', () => ortam?.suspend().catch(() => {}));
  window.addEventListener('pageshow', gorunur);
  return {cal, dur, get duzey() { return duzey; },
    ayarla(n) {
      duzey = Math.max(0, Math.min(100, n));
      seviye();
      try { localStorage.setItem(anahtar, String(duzey)); } catch {}
    },
    vurgula(n) { vurgu = n; seviye(); }
  };
};
