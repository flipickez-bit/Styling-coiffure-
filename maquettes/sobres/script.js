{
  document.querySelectorAll('[data-i]').forEach(i => { i.src = IMG[i.dataset.i]; });
  let m = 1, p = 'accueil';
  const voir = haut => {
    document.querySelectorAll('.m').forEach(e => { e.hidden = e.id !== 'm' + m; });
    document.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.m === m)));
    document.querySelectorAll('[data-page]').forEach(s => { s.hidden = s.dataset.page !== p; });
    document.querySelectorAll('nav [data-go]').forEach(a => a.dataset.go === p ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    if (haut) scrollTo(0, 0);
    try { history.replaceState(null, '', `#${m}/${p}`); } catch { /* aperçu intégré */ }
  };
  const lire = () => { const k = location.hash.match(/^#(10|[1-9])\/(accueil|femme|homme|salon|contact)$/); if (k) { m = +k[1]; p = k[2]; } };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-m]'), a = e.target.closest('[data-go]');
    if (b) { m = +b.dataset.m; voir(true); b.scrollIntoView({ inline: 'center', block: 'nearest' }); }
    if (a) { e.preventDefault(); p = a.dataset.go; voir(true); }
  });
  addEventListener('hashchange', () => { lire(); voir(true); });
  lire(); voir();
}
