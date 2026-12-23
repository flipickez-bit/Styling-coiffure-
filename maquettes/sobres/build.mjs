// Assemble 10 maquettes sobres dans ../10-maquettes-sobres.html
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
const U = f => new URL(f, import.meta.url), b64 = f => readFileSync(U(f)).toString('base64');
const c = JSON.parse(readFileSync(U('../../salon.config.json')));
const tel = 'tel:+33' + c.telephone.replace(/\s/g, '').slice(1);
const maps = 'https://www.google.com/maps/search/?api=1&amp;query=' + encodeURIComponent(`${c.nom}, ${c.rue}, ${c.codePostal} ${c.ville}`);
const P = { accueil: 'Accueil', femme: 'Femme', homme: 'Homme', salon: 'Le salon', contact: 'Contact' };
const ALT = { places: 'Fauteuils bleus face aux miroirs', salon: 'Intérieur du salon', velours: 'Fauteuils en velours bleu', casque: 'Casque séchoir', miroir: 'Miroir rond noir', etagere: 'Soins et produits en vente au salon', serretete: 'Serre-têtes sur leur présentoir', fauteuil: 'Coupe en cours dans un fauteuil de barbier', enseigne: 'Enseigne du salon', facade: 'Façade du salon' };
const f = (n, cl = '') => `<figure class="${cl}"><img data-i="${n}" alt="${ALT[n]}"></figure>`;
const go = (p, t = P[p], cl = '') => `<a href="#" data-go="${p}" class="${cl}">${t}</a>`;
const nav = (...k) => `<nav>${k.map(x => go(x)).join('')}</nav>`;
const N4 = ['femme', 'homme', 'salon', 'contact'];
const logo = go('accueil', c.nom, 'logo'), bt = `<a class="bt" href="${tel}">Prendre rendez-vous</a>`, num = `<a class="num" href="${tel}">${c.telephone}</a>`;
const iti = `<a class="ln" href="${maps}" target="_blank" rel="noopener">Itinéraire</a>`, adr = `${c.rue}<br>${c.codePostal} ${c.ville}`;
const JO = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
const heures = `<dl class="heures">${JO.map(j => `<div><dt>${j[0].toUpperCase() + j.slice(1)}</dt><dd>${c.horaires[j] ? '10h – 18h' : 'Fermé'}</dd></div>`).join('')}</dl>`;
const L = {
  femme: ['Coupe, couleur et coiffage, selon vos cheveux et vos habitudes.', [['Coupe', 'Conseil, shampoing et coupe'], ['Couleur', 'Coloration, reflets, éclaircissement'], ['Brushing', 'Lisse ou en mouvement'], ['Mise en plis', 'Séchage sous casque'], ['Chignon', 'Mariage et cérémonie']]],
  homme: ['Coupe classique ou moderne, finitions soignées.', [['Coupe ciseaux', 'Cheveux courts ou mi-longs'], ['Coupe tondeuse', 'Dégradé et contours'], ['Coiffage', 'Produit adapté et conseil'], ['Enfant', 'Coupe garçon et fille']]],
};
const liste = k => `<ul class="l">${L[k][1].map(([n, d]) => `<li><h2>${n}</h2><p>${d}</p><span class="px">prix à venir</span></li>`).join('')}</ul>`;
const H1 = '<h1>Salon de coiffure à Nice</h1>', SUB = `<p>Femme, homme et enfant. Depuis ${c.depuis}.</p>`;
const TXT = 'Un salon lumineux aux tons neutres, à l’ouest de Nice. Nous prenons le temps de vous écouter avant de vous coiffer.';
const bloc = (k, fin = '') => `<div class="bl"><h2>${go(k)}</h2><p>${L[k][0]}</p>${fin}</div>`;
const infos = `<div class="infos"><div><h3>Adresse</h3><p>${adr}</p></div><div><h3>Horaires</h3><p>Du mardi au samedi<br>10h – 18h</p></div><div><h3>Rendez-vous</h3><p>${num}</p></div></div>`;
// Pages intérieures : même contenu, mise en page propre à chaque maquette
const sv = (k, i) => `<div class="sv"><div class="t"><h1>${P[k]}</h1><p>${L[k][0]}</p></div>${i ? f(i) : ''}<div class="d">${liste(k)}${bt}</div></div>`;
const sa = (...i) => `<div class="sa"><div class="t"><h1>Le salon</h1><p>${TXT}</p></div>${i.map(n => f(n)).join('')}</div>`;
const ct = i => `<div class="ct"><div class="t"><h1>Contact</h1><p>${num}</p><p>${adr}</p>${iti}</div>${heures}${i ? f(i) : ''}</div>`;
const pages = (accueil, a, b, s, k) => ({ accueil, femme: sv('femme', a), homme: sv('homme', b), salon: sa(...s), contact: ct(k) });

const M = [
  ['Ivoire', `<header>${logo}${nav(...N4)}</header>`, pages(`<div class="he">${H1}${SUB}${bt}</div>${f('places', 'gr')}<div class="duo">${bloc('femme', go('femme', 'Voir les prestations', 'ln'))}${bloc('homme', go('homme', 'Voir les prestations', 'ln'))}</div>${infos}`, '', '', ['casque', 'etagere', 'places'], '')],
  ['Noir', `<header>${logo}${nav(...N4)}</header>`, pages(`<div class="he">${f('places')}<div>${H1}${SUB}${bt}</div></div><div class="tx"><p>${TXT}</p></div><div class="duo">${go('femme', f('casque') + '<h2>Femme</h2>')}${go('homme', f('fauteuil') + '<h2>Homme</h2>')}</div>${infos}`, 'casque', 'fauteuil', ['velours', 'miroir', 'etagere'], 'facade')],
  ['Diptyque', `<header>${logo}${nav(...N4)}</header>`, { accueil: `<div class="dp">${f('salon')}<div>${H1}${SUB}${bt}<div class="men">${bloc('femme')}${bloc('homme')}</div>${infos}</div></div>`, femme: `<div class="dp">${f('casque')}${sv('femme')}</div>`, homme: `<div class="dp">${f('fauteuil')}${sv('homme')}</div>`, salon: `<div class="dp">${f('velours')}${sa('etagere', 'miroir')}</div>`, contact: `<div class="dp">${f('facade')}${ct()}</div>` }],
  ['Lin', `<header>${logo}${nav(...N4)}${num}</header>`, pages(`<div class="he"><div>${H1}${SUB}${bt}</div>${f('velours')}</div>${infos}<div class="duo">${bloc('femme', go('femme', 'Prestations femme', 'ln'))}${bloc('homme', go('homme', 'Prestations homme', 'ln'))}</div>`, '', '', ['places', 'serretete', 'miroir'], 'salon')],
  ['Registre', `<header>${logo}${nav(...N4)}</header>`, pages(`<div class="he">${H1}<div>${SUB}${bt}</div></div>${f("enseigne", "gr")}<div class="ix">${[['femme', L.femme[0]], ['homme', L.homme[0]], ['salon', 'Le lieu, en images.'], ['contact', 'Adresse, horaires et rendez-vous.']].map(([k, t]) => go(k, `<h2>${P[k]}</h2><p>${t}</p><span aria-hidden="true">→</span>`)).join('')}</div>`, 'casque', 'fauteuil', ['places', 'miroir', 'etagere', 'salon'], '')],
  ['Bleu nuit', `<header>${nav('femme', 'homme')}${logo}${nav('salon', 'contact')}</header>`, pages(`<div class="he"><div>${H1}${SUB}${bt}</div>${f('velours')}</div><div class="duo">${bloc('femme', go('femme', 'Découvrir', 'ln'))}${bloc('homme', go('homme', 'Découvrir', 'ln'))}${bloc('femme').replace(/.*/s, `<div class="bl"><h2>${go('salon')}</h2><p>${TXT}</p>${go('salon', 'Découvrir', 'ln')}</div>`)}</div>${infos}`, 'casque', 'fauteuil', ['salon', 'etagere', 'places'], 'facade')],
  ['Carte', `<header>${logo}${nav(...N4)}</header>`, pages(`<div class="he">${H1}${SUB}</div><div class="cd"><h2>Femme</h2>${liste('femme').replaceAll('h2>', 'h3>')}<h2>Homme et enfant</h2>${liste('homme').replaceAll('h2>', 'h3>')}${bt}</div>${infos}`, '', '', ['places', 'casque'], '')],
  ['Panorama', `<header>${logo}${nav(...N4)}<a class="bt" href="${tel}">Appeler</a></header>`, pages(`${f('places', 'gr')}<div class="he">${H1}<div><p>${TXT}</p>${bt}</div></div><div class="duo">${go('femme', f('casque') + '<h2>Femme</h2><p>' + L.femme[0] + '</p>')}${go('homme', f('fauteuil') + '<h2>Homme</h2><p>' + L.homme[0] + '</p>')}${go('salon', f('etagere') + '<h2>Le salon</h2><p>Lieu, soins et produits.</p>')}</div>${infos}`, '', '', ['places', 'casque', 'miroir', 'serretete'], 'enseigne')],
  ['Pierre', `<header>${logo}${nav(...N4)}</header>`, pages(`<div class="he">${f('salon')}<div class="pn">${H1}${SUB}${bt}</div></div><div class="tx"><p>${TXT}</p>${go('salon', 'Le salon', 'ln')}</div><div class="duo">${bloc('femme', go('femme', 'Prestations', 'ln'))}${bloc('homme', go('homme', 'Prestations', 'ln'))}</div>${infos}`, 'casque', 'fauteuil', ['salon', 'places'], 'velours')],
  ['Atelier', `<header>${logo}${nav(...N4)}</header>`, pages(`<div class="he"><div>${H1}${SUB}${bt}</div>${f('salon', 'a')}${f('serretete', 'b')}<p class="q">${TXT}</p></div><div class="duo">${f('fauteuil')}<div>${bloc('femme', go('femme', 'Voir', 'ln'))}${bloc('homme', go('homme', 'Voir', 'ln'))}</div></div>${infos}`, 'casque', 'fauteuil', ['velours', 'miroir', 'etagere'], 'facade')],
];
const pied = `<footer><span>${c.nom}</span><span>${adr.replace('<br>', ', ')}</span><span>${c.telephone}</span></footer>`;
const polices = readdirSync(U('fonts')).map(x => x.replace('.woff2', '')).map(n => `@font-face{font-family:${n};font-weight:100 900;font-display:swap;src:url(data:font/woff2;base64,${b64(`fonts/${n}.woff2`)}) format("woff2")}`).join('');
const imgs = readdirSync(U('img')).map(x => x.replace('.webp', ''));
writeFileSync(U('../10-maquettes-sobres.html'), `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="robots" content="noindex">
<title>10 maquettes Styling Coiffure</title><style>${polices}${readFileSync(U('style.css'), 'utf8')}</style></head><body>
<div class="choisir" role="group" aria-label="Choisir une maquette">${M.map(([n], i) => `<button type="button" data-m="${i + 1}" title="${n}"><b>${i + 1}</b><span> ${n}</span></button>`).join('')}</div>
${M.map(([, h, p], i) => `<div class="m s${i + 1}" id="m${i + 1}"${i ? ' hidden' : ''}>${h}<main>${Object.keys(P).map(k => `<section class="pg ${k}" data-page="${k}"${k === 'accueil' ? '' : ' hidden'}>${p[k]}</section>`).join('\n')}</main>${pied}</div>`).join('\n')}
<script>const IMG=${JSON.stringify(Object.fromEntries(imgs.map(n => [n, 'data:image/webp;base64,' + b64(`img/${n}.webp`)])))};
${readFileSync(U('script.js'), 'utf8')}</script></body></html>`);
console.log('10-maquettes-sobres.html écrit');
