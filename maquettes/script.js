{
  document.querySelectorAll('[data-i]').forEach(i => { i.src = IMG[i.dataset.i]; });
  let m = 1, p = 'accueil';
  // Tableau du salon : touches claires peintes sur fond noir, le long d'un léger mouvement
  const peindre = () => document.querySelectorAll(`#m5 canvas`).forEach(c => {
    const w = c.clientWidth, h = c.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
    if (!w || c.dataset.t === w + 'x' + h) return;
    c.dataset.t = w + 'x' + h; c.width = w * d; c.height = h * d;
    const x = c.getContext('2d'); x.scale(d, d); x.fillStyle = '#141416'; x.fillRect(0, 0, w, h); x.lineCap = 'round';
    let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let a = -10; a < h + 10; a += 9) for (let b = -10; b < w + 10; b += 13) {
      const X = b + r() * 6, Y = a + r() * 5 + 16 * Math.sin(b / 130 + a / 210), t = .3 * Math.cos(b / 130 + a / 210) + (r() - .5) * .3, l = 2 + r() * 6;
      x.strokeStyle = `rgba(238,232,218,${.45 + r() * .5})`; x.lineWidth = 1.6 + r() * 2.2;
      x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(t) * l, Y + Math.sin(t) * l); x.stroke();
    }
  });
  const voir = haut => {
    document.querySelectorAll('.m').forEach(e => { e.hidden = e.id !== 'm' + m; });
    document.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.m === m)));
    document.querySelectorAll('[data-page]').forEach(s => { s.hidden = s.dataset.page !== p; });
    document.querySelectorAll('header [data-go]').forEach(a => a.dataset.go === p && !a.matches('.logo') ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    if (haut) scrollTo(0, 0);
    peindre();
    try { history.replaceState(null, '', `#${m}/${p}`); } catch { /* aperçu intégré */ }
  };
  const lire = () => { const k = location.hash.match(/^#([1-5])\/(accueil|femme|homme|salon|contact)$/); if (k) { m = +k[1]; p = k[2]; } };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-m]'), a = e.target.closest('[data-go]');
    if (b) { m = +b.dataset.m; voir(true); b.scrollIntoView({ inline: 'center', block: 'nearest' }); }
    if (a) { e.preventDefault(); p = a.dataset.go; voir(true); }
  });
  addEventListener('hashchange', () => { lire(); voir(true); });
  addEventListener('resize', peindre);
  lire(); voir();
}
