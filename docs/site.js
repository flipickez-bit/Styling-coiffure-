// État ouvert / fermé à l'heure de Nice + repères de la visite. Le site reste complet sans JavaScript.
(() => {
  'use strict';
  const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;

  function feries(a) {
    const g = a % 19, s = Math.floor(a / 100), h = (s - Math.floor(s / 4) - Math.floor((8 * s + 13) / 25) + 19 * g + 15) % 30;
    const i = h - Math.floor(h / 28) * (1 - Math.floor(29 / (h + 1)) * Math.floor((21 - g) / 11));
    const l = i - (a + Math.floor(a / 4) + i + 2 - s + Math.floor(s / 4)) % 7;
    const m = 3 + Math.floor((l + 40) / 44), paques = Date.UTC(a, m - 1, l + 28 - 31 * Math.floor(m / 4));
    return ['01-01', '05-01', '05-08', '07-14', '08-15', '11-01', '11-11', '12-25'].map(x => `${a}-${x}`)
      .concat([1, 39, 50].map(n => iso(new Date(paques + n * 864e5))));
  }

  function etat(maintenant, horaires, fermetures) {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(maintenant).map(x => [x.type, x.value]));
    const jour0 = Date.UTC(+p.year, +p.month - 1, +p.day), heure = `${p.hour}:${p.minute}`;
    const dit = t => t.replace(':', 'h').replace(/^0/, '').replace('h00', 'h');
    const lire = n => {
      const d = new Date(jour0 + n * 864e5), j = (d.getUTCDay() + 6) % 7, s = iso(d);
      return { j, h: fermetures.includes(s) ? null : horaires[j], ferie: feries(d.getUTCFullYear()).includes(s) };
    };
    const a = lire(0);
    if (a.ferie && a.h) return { ouvert: false, j: a.j, texte: 'Jour férié : appelez avant de venir' };
    if (a.h && heure >= a.h[0] && heure < a.h[1]) return { ouvert: true, j: a.j, texte: `Ouvert, jusqu’à ${dit(a.h[1])}` };
    if (a.h && heure < a.h[0]) return { ouvert: false, j: a.j, texte: `Fermé, ouvre à ${dit(a.h[0])}` };
    for (let n = 1; n < 60; n++) {
      const d = lire(n);
      if (d.h && !d.ferie) return { ouvert: false, j: a.j, texte: `Fermé, ouvre ${n === 1 ? 'demain' : JOURS[d.j] + (n > 6 ? ' ' + new Date(jour0 + n * 864e5).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', timeZone: 'UTC' }) : '')} à ${dit(d.h[0])}` };
    }
    return { ouvert: false, j: a.j, texte: 'Fermé pour le moment' };
  }
  if (typeof document === 'undefined') { globalThis.etatSalon = etat; return; }

  const { horaires, fermetures } = document.body.dataset;
  const maj = () => {
    const r = etat(new Date(), JSON.parse(horaires), JSON.parse(fermetures));
    document.querySelectorAll('.etat').forEach(x => { x.textContent = r.texte; x.classList.toggle('ouvert', r.ouvert); x.hidden = false; });
    document.querySelectorAll('[data-jour]').forEach(x => x.classList.toggle('jour', +x.dataset.jour === r.j));
  };
  maj();
  setInterval(maj, 60000);

  const reperes = document.querySelectorAll('[data-p]');
  const montrer = p => reperes.forEach(x => {
    x.classList.toggle('actif', x.dataset.p === p);
    if (x.matches('button')) x.setAttribute('aria-pressed', String(x.dataset.p === p));
  });
  reperes.forEach(x => {
    if (x.matches('button')) x.addEventListener('click', () => {
      montrer(x.dataset.p);
      document.querySelector(`li[data-p="${x.dataset.p}"]`).scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });
    else x.addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse') montrer(x.dataset.p); });
  });
  if (reperes.length) montrer('1');
})();
