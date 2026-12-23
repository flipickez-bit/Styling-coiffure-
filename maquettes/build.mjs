// Assemble les 5 maquettes dans un seul fichier : maquettes.html
import { readFileSync, writeFileSync } from 'node:fs';
const U = f => new URL(f, import.meta.url), b64 = f => readFileSync(U(f)).toString('base64');
const c = JSON.parse(readFileSync(U('../salon.config.json')));
const tel = 'tel:+33' + c.telephone.replace(/\s/g, '').slice(1);
const maps = 'https://www.google.com/maps/search/?api=1&amp;query=' + encodeURIComponent(`${c.nom}, ${c.rue}, ${c.codePostal} ${c.ville}`);
const PAGES = [['accueil', 'Accueil'], ['femme', 'Femme'], ['homme', 'Homme'], ['salon', 'Le salon'], ['contact', 'Contact']];
const ALT = { salon: 'Le salon : fauteuils en velours bleu, casques et miroirs', velours: 'Trois fauteuils en velours bleu sur le marbre gris', casque: 'Casque séchoir devant un miroir noir', miroir: 'Miroir rond noir sur mur patiné', chariot: 'Chariot noir avec ciseaux et peignes', tableau: 'Tableau noir aux touches claires', sacs: 'Sachets cadeaux sur l’étagère du comptoir', serretete: 'Serre-têtes ornés sur leur présentoir', produits: 'Lampe globe et étagères de soins', fauteuil: 'Fauteuil de barbier et cape rayée', facade: 'Devanture noire du salon, le soir', vitrine: 'Porte vitrée du salon' };
const img = (n, cl = '') => `<img data-i="${n}" class="${cl}" alt="${ALT[n]}">`;
const go = (p, t, cl = '') => `<a href="#" data-go="${p}" class="${cl}">${t}</a>`;
const nav = (ids = PAGES.map(p => p[0])) => ids.map(i => go(i, PAGES.find(p => p[0] === i)[1])).join('');
const F = [['Coupe', 'Pensée pour se recoiffer facilement chez vous.'], ['Couleur', 'Couvrir, réchauffer ou éclaircir, après en avoir parlé.'], ['Brushing', 'Du mouvement, du lisse, de la tenue.'], ['Mise en plis', 'Séchée sous casque, elle dure plus longtemps.'], ['Chignon', 'Mariage ou fête, avec un essai avant.']];
const H = [['Aux ciseaux', 'Pour garder de la longueur et du mouvement.'], ['À la tondeuse', 'Côtés courts, dégradé, contours propres.'], ['Coiffage', 'Le bon produit, et le geste pour le refaire.'], ['Enfant', 'Une coupe simple, au calme.']];
const ul = (l, f) => l.map(([n, d], i) => f(n, d, i)).join('');
const prix = '<span class="px">prix à venir</span>';
const jours = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
const heures = `<dl class="heures">${jours.map(j => `<div><dt>${j[0].toUpperCase() + j.slice(1)}</dt><dd>${c.horaires[j] ? '10h – 18h' : 'Fermé'}</dd></div>`).join('')}</dl>`;
const appel = `<a class="bt" href="${tel}">Prendre rendez-vous</a>`, num = `<a class="num" href="${tel}">${c.telephone}</a>`;
const iti = `<a class="ln" href="${maps}" target="_blank" rel="noopener">Itinéraire</a>`;
const adr = `${c.rue}<br>${c.codePostal} ${c.ville}`;
const pied = `<footer><p><b>${c.nom}</b><br>Coiffeur à Nice depuis ${c.depuis}</p><p>${adr}</p><p>${num}<br>Du mardi au samedi, 10h – 18h</p></footer>`;

// Hasard reproductible pour les motifs dessinés
let g = 7; const R = () => (g = g * 16807 % 2147483647) / 2147483647;
const marbre = (H, N, cl) => {
  let s = '';
  // Veines longues et presque parallèles, finement brisées, bordées d'un voile clair
  for (let i = 0; i < N; i++) {
    let x = -300 + R() * 1500, y = -120 + R() * H; const pente = (i % 5 ? .42 : -.55) + (R() - .5) * .3, fort = i % 6 === 0;
    let d = `M${x | 0} ${y | 0}`; const n = 30 + R() * 50 | 0;
    for (let k = 0; k < n; k++) { const a = pente + (R() - .5) * 1.5, l = 6 + R() * 20; x += Math.cos(a) * l; y += Math.sin(a) * l; d += `L${x.toFixed(1)} ${y.toFixed(1)}`; }
    if (fort) s += `<path d="${d}" stroke-width="70" opacity=".018"/>`;
    s += `<path d="${d}" stroke-width="${(fort ? 1.6 + R() : .4 + R() * .6).toFixed(1)}" opacity="${(fort ? .4 : .14 + R() * .25).toFixed(2)}"/>`;
  }
  return `<svg class="${cl}" viewBox="0 0 1600 ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="#e9dfd0" stroke-linejoin="round">${s}</g></svg>`;
};
const veines = marbre(900, 30, 'veines'), sol = marbre(4200, 120, 'sol');
// Miroir en arche : cadre noir, éclat du verre, et reflet dans le marbre poli
const arc = (n, reflet) => `<span class="arc${reflet ? ' refl' : ''}"><i>${img(n)}</i>${reflet ? `<i class="bas" aria-hidden="true"><img data-i="${n}" alt=""></i>` : ''}</span>`;
// Les plis de la cape rayée : des lignes parallèles déformées par trois plis
const cape = (() => {
  let s = '';
  for (let i = -8; i < 64; i++) {
    let d = '';
    for (let x = 0; x <= 1000; x += 20) {
      const u = x / 1000, y = i * 15 + 95 * Math.sin(u * 5.2 + i * .035) * (.35 + u) + 34 * Math.sin(u * 13 + i * .09) * u + u * 120;
      d += (x ? 'L' : 'M') + x + ' ' + y.toFixed(1);
    }
    s += `<path d="${d}"/>`;
  }
  return `<svg class="cape" viewBox="0 0 1000 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="#1a1a1c" stroke-width="4.2">${s}</g></svg>`;
})();

const M = [
  { nom: 'Marbre', note: 'Le sol du salon. Sombre, feutré, façon maison de luxe.',
    tete: `<header><nav>${nav(['femme', 'homme'])}</nav>${go('accueil', 'Styling Coiffure', 'logo')}<nav>${nav(['salon', 'contact'])}</nav></header>`,
    p: {
      accueil: `<div class="hero">${veines}<h1><span>Styling</span><span>Coiffure</span></h1><div class="im">${img('salon')}</div><p class="l">Femme, homme, enfant.<br>Nice ouest, depuis ${c.depuis}.</p><div class="r">${appel}</div></div>
<div class="duo">${go('femme', img('casque') + '<span>Femme</span>')}${go('homme', img('fauteuil') + '<span>Homme</span>')}</div>
<div class="mot"><p>Un salon de quartier, tenu comme une belle adresse.</p>${go('salon', 'Découvrir le salon', 'ln')}</div>`,
      femme: `<div class="ti">${veines}<h1>Femme</h1></div><div class="carte"><div class="im">${img('casque')}</div><ul>${ul(F, (n, d) => `<li><h2>${n}</h2>${prix}<p>${d}</p></li>`)}</ul></div><div class="mot">${appel}</div>`,
      homme: `<div class="ti">${veines}<h1>Homme</h1></div><div class="carte inv"><div class="im">${img('chariot')}</div><ul>${ul(H, (n, d) => `<li><h2>${n}</h2>${prix}<p>${d}</p></li>`)}</ul></div><div class="mot">${appel}</div>`,
      salon: `<div class="ti">${veines}<h1>Le salon</h1></div><div class="mur">${['velours', 'produits', 'miroir', 'serretete', 'facade'].map(n => `<figure>${img(n)}</figure>`).join('')}<p>Marbre gris, menuiseries noires, velours bleu. L’enseigne annonce ${c.depuis}.</p></div>`,
      contact: `<div class="ti haut">${veines}<h1>${num}</h1><p>${adr}</p>${iti}</div><div class="cont">${heures}<div class="im">${img('facade')}</div></div>`,
    } },
  { nom: 'Miroir', note: 'Les miroirs en arche posés sur le marbre du salon.',
    tete: `${sol}<header><nav>${nav(['femme', 'homme'])}</nav>${go('accueil', 'Styling Coiffure', 'logo')}<nav>${nav(['salon', 'contact'])}</nav></header>`,
    p: {
      accueil: `<div class="hero"><h1>Prenez place face au miroir</h1><p>Salon de coiffure femme, homme et enfant à Nice ouest, depuis ${c.depuis}.</p>${appel}<div class="rang">${arc('produits', 1)}${arc('salon', 1)}${arc('velours', 1)}</div></div>
<div class="choix">${go('femme', arc('casque') + '<h2>Femme</h2><p>Coupe, couleur, brushing, mise en plis, chignon</p>')}${go('homme', arc('fauteuil') + '<h2>Homme</h2><p>Ciseaux, tondeuse, coiffage, enfant</p>')}</div>
<div class="fin"><h2>${adr}</h2><p>Du mardi au samedi, de 10h à 18h</p>${iti}</div>`,
      femme: `<div class="serv">${arc('casque')}<div><h1>Femme</h1><p class="ch">Venez avec une photo, ou juste une idée.</p><ul>${ul(F, (n, d) => `<li><h2>${n}</h2>${prix}<p>${d}</p></li>`)}</ul>${appel}</div></div>`,
      homme: `<div class="serv">${arc('fauteuil')}<div><h1>Homme</h1><p class="ch">Une coupe nette, dans un vrai fauteuil de barbier.</p><ul>${ul(H, (n, d) => `<li><h2>${n}</h2>${prix}<p>${d}</p></li>`)}</ul>${appel}</div></div>`,
      salon: `<div class="hero"><h1>Le salon</h1><p>Du marbre gris, du velours bleu, un miroir par place et la lumière d’une grosse lampe globe.</p><div class="rang quatre">${arc('miroir', 1)}${arc('produits', 1)}${arc('velours', 1)}${arc('serretete', 1)}</div></div>`,
      contact: `<div class="serv">${arc('vitrine')}<div><h1>${num}</h1><p class="ch">${adr}<br>Porte fermée ? Sonnez.</p>${iti}${heures}</div></div>`,
    } },
  { nom: 'Velours', note: 'Le bleu des fauteuils, les grosses lettres de la porte. Franc, moderne.',
    tete: `<header>${go('accueil', 'Styling Coiffure', 'logo')}<nav>${nav(['femme', 'homme', 'salon', 'contact'])}</nav></header>`,
    p: {
      accueil: `<div class="hero"><div class="im">${img('velours')}</div><p>Femme, homme, enfant.<br>Nice ouest.<br>Since ${c.depuis}.</p>${appel}<h1>Coiffure</h1></div>
<div class="bento">${go('femme', '<b>Femme</b>' + img('casque'), 'a')}${go('homme', '<b>Homme</b>' + img('fauteuil'), 'b')}<div class="c"><b>Mardi – samedi</b><span>10h – 18h</span></div>${go('salon', '<b>Le salon</b>' + img('salon'), 'd')}${go('contact', `<b>84</b><span>rue Auguste Pégurier</span>`, 'e')}</div>`,
      femme: `<div class="big"><h1>Femme</h1><ul>${ul(F, (n, d) => `<li><h2>${n}</h2><p>${d}</p>${prix}</li>`)}</ul></div><div class="bande">${img('casque')}${img('serretete')}${img('produits')}</div>`,
      homme: `<div class="big clair"><h1>Homme</h1><ul>${ul(H, (n, d) => `<li><h2>${n}</h2><p>${d}</p>${prix}</li>`)}</ul></div><div class="bande">${img('fauteuil')}${img('chariot')}${img('facade')}</div>`,
      salon: `<div class="plein">${img('salon')}<h1>Depuis<br>${c.depuis}</h1></div><div class="txt"><p>Du velours bleu, du marbre gris, du noir partout ailleurs. Installez-vous.</p>${appel}</div><div class="bande">${img('miroir')}${img('produits')}${img('tableau')}</div>`,
      contact: `<div class="appel"><h1>Appelez</h1>${num}<div><p>${adr}<br>${iti}</p>${heures}</div></div>`,
    } },
  { nom: 'Cape', note: 'La cape rayée. Blanc, graphique, précis comme une coupe.',
    tete: `<header>${go('accueil', 'Styling Coiffure', 'logo')}<nav>${nav(['femme', 'homme', 'salon', 'contact'])}</nav><a class="bt" href="${tel}">Appeler</a></header>`,
    p: {
      accueil: `<div class="hero">${cape}<div class="et"><h1>Styling Coiffure</h1><p>Salon femme, homme et enfant à Nice ouest, depuis ${c.depuis}.</p>${appel}</div></div>
<div class="trois">${go('femme', img('casque') + '<h2>Femme</h2>')}${go('homme', img('fauteuil') + '<h2>Homme</h2>')}${go('salon', img('miroir') + '<h2>Le salon</h2>')}</div>`,
      femme: `<div class="tt"><h1>Femme</h1><p>Dites combien de temps vous passez à vous coiffer le matin : c’est ce qui décide d’une bonne coupe.</p></div><div class="gr"><table>${ul(F, (n, d) => `<tr><th>${n}</th><td>${d}</td><td>${prix}</td></tr>`)}</table>${img('casque')}</div>`,
      homme: `<div class="tt"><h1>Homme</h1><p>Vous connaissez votre hauteur de sabot ? Dites-le : on repart de là.</p></div><div class="gr"><table>${ul(H, (n, d) => `<tr><th>${n}</th><td>${d}</td><td>${prix}</td></tr>`)}</table>${img('fauteuil')}</div>`,
      salon: `<div class="tt"><h1>Le salon</h1><p>Noir, blanc, marbre. Et trois fauteuils bleus face aux miroirs.</p></div><div class="grille">${['salon', 'velours', 'miroir', 'chariot', 'produits', 'sacs'].map(n => `<figure>${img(n)}<figcaption>${{ salon: 'Les places', velours: 'Le velours', miroir: 'Le miroir rond', chariot: 'Les outils', produits: 'Les soins', sacs: 'Les cadeaux' }[n]}</figcaption></figure>`).join('')}</div>`,
      contact: `<div class="co"><div class="et"><h1>Contact</h1>${num}<p>${adr}</p>${iti}${heures}</div>${cape}</div>`,
    } },
  { nom: 'Galerie', note: 'Les tableaux noirs du mur. Le salon présenté comme une expo.',
    tete: `<header>${go('accueil', 'Styling Coiffure', 'logo')}<nav>${nav(['femme', 'homme', 'salon', 'contact'])}</nav></header>`,
    p: {
      accueil: `<div class="hero"><canvas aria-hidden="true"></canvas><div class="cartel"><h1>Styling Coiffure</h1><p>Femme, homme, enfant<br>Nice ouest, depuis ${c.depuis}</p>${appel}</div></div>
<div class="expo" tabindex="0" role="region" aria-label="Galerie, défile sur le côté">${[['velours', 'Trois fauteuils', 'Velours bleu, acier noir', 'salon'], ['casque', 'Mise en plis', 'Casque, chaleur régulière', 'femme'], ['fauteuil', 'Coupe en cours', 'Cape rayée, ciseaux', 'homme'], ['serretete', 'Serre-têtes', 'Au comptoir', 'salon'], ['miroir', 'Miroir rond', 'Mur patiné', 'salon']].map(([i, t, d, p]) => go(p, `${img(i)}<span class="cartel"><b>${t}</b>${d}</span>`)).join('')}</div>`,
      femme: `<div class="salle"><figure>${img('casque')}</figure><div><h1>Femme</h1><ul>${ul(F, (n, d) => `<li class="cartel"><b>${n}</b><p>${d}</p>${prix}</li>`)}</ul>${appel}</div></div>`,
      homme: `<div class="salle"><figure>${img('chariot')}</figure><div><h1>Homme</h1><ul>${ul(H, (n, d) => `<li class="cartel"><b>${n}</b><p>${d}</p>${prix}</li>`)}</ul>${appel}</div></div>`,
      salon: `<div class="accro"><h1>Le salon</h1>${[['salon', 'La grande salle', 'Marbre gris, miroirs noirs'], ['tableau', 'Sans titre', 'Touches claires sur fond noir'], ['produits', 'La lampe globe', 'Au-dessus du comptoir'], ['facade', 'La devanture', `Lettres crème, ${c.depuis}`]].map(([i, t, d]) => `<figure>${img(i)}<figcaption class="cartel"><b>${t}</b>${d}</figcaption></figure>`).join('')}</div>`,
      contact: `<div class="info"><canvas aria-hidden="true"></canvas><div><h1>Horaires et accès</h1>${heures}<div class="cartel"><b>${c.nom}</b>${adr}<br>${num}<br>${iti}</div></div></div>`,
    } },
];

const noms = ['salon', 'velours', 'casque', 'miroir', 'chariot', 'tableau', 'sacs', 'serretete', 'produits', 'fauteuil', 'facade', 'vitrine'].filter(n => M.some(m => Object.values(m.p).join('').includes(`data-i="${n}"`)));
const polices = [['Bodoni', 'bodoni', '400 900'], ['Tenor', 'tenor', '400'], ['Anton', 'anton', '400'], ['Schibsted', 'schibsted', '400 900'], ['Outfit', 'outfit', '100 900'], ['Hanken', 'hanken', '100 900']]
  .map(([n, f, w]) => `@font-face{font-family:${n};font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${b64(`fonts/${f}.woff2`)}) format("woff2")}`).join('');
const insec = s => s.replace(/ ([?!:;»])/g, '\u00a0$1');
writeFileSync(U('maquettes.html'), `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="robots" content="noindex">
<title>Maquettes Styling Coiffure</title><style>${polices}${readFileSync(U('style.css'), 'utf8')}</style></head><body>
<div class="choisir" role="group" aria-label="Choisir une maquette">${M.map((m, i) => `<button type="button" data-m="${i + 1}"><b>${i + 1}</b> ${m.nom}</button>`).join('')}</div>
${M.map((m, i) => `<div class="m m${i + 1}" id="m${i + 1}"${i ? ' hidden' : ''}>${m.tete}<main>${PAGES.map(([p]) => `<section class="pg ${p}" data-page="${p}"${p === 'accueil' ? '' : ' hidden'}>${insec(m.p[p])}</section>`).join('\n')}</main>${pied}</div>`).join('\n')}
<script>const IMG=${JSON.stringify(Object.fromEntries(noms.map(n => [n, 'data:image/webp;base64,' + b64(`img/${n}.webp`)])))};
${readFileSync(U('script.js'), 'utf8')}</script></body></html>`);
console.log('maquettes.html :', noms.length, 'images');
