// Génère le site statique dans docs/ depuis salon.config.json. Aucune dépendance.
import { readFileSync, writeFileSync, copyFileSync, rmSync } from 'node:fs';
const c = JSON.parse(readFileSync(new URL('salon.config.json', import.meta.url)));
const out = (f, t) => writeFileSync(new URL('docs/' + f, import.meta.url), t.replace(/\n{2,}(?=<)/g, '\n'));
const e = s => String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

// --- Contrôles : mieux vaut un build qui échoue qu'une info fausse en ligne
const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
const EN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
for (const [j, h] of Object.entries(c.horaires)) {
  if (!JOURS.includes(j)) throw Error(`Jour inconnu : ${j}`);
  if (!Array.isArray(h) || h.length !== 2 || !h.every(x => /^\d\d:\d\d$/.test(x)) || h[0] >= h[1]) throw Error(`Horaires invalides : ${j}`);
}
for (const k of ['url', 'ficheGoogle', 'reservationEnLigne', 'instagram', 'facebook']) if (c[k] && !/^https:\/\//.test(c[k])) throw Error(`${k} doit commencer par https://`);
for (const d of c.fermeturesExceptionnelles) if (!/^\d{4}-\d\d-\d\d$/.test(d)) throw Error(`Date invalide : ${d} (format AAAA-MM-JJ)`);
if (!/^0\d( \d\d){4}$/.test(c.telephone)) throw Error('Téléphone attendu : 04 00 00 00 00');

const base = c.url.replace(/\/$/, '');
const intl = '+33' + c.telephone.replace(/\s/g, '').slice(1);
const adresse = `${c.rue}, ${c.codePostal} ${c.ville}`;
const maps = c.ficheGoogle || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`${c.nom}, ${adresse}`);
const h = t => t.replace(':', 'h').replace(/^0/, '').replace('h00', 'h');
// Espaces insécables : pas de « ? » seul en début de ligne
const insecables = s => s.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
const cap = s => s[0].toUpperCase() + s.slice(1);

// Regroupe les jours qui se suivent avec le même horaire
const groupes = [];
JOURS.forEach((j, i) => {
  const v = c.horaires[j]?.join('-') || '', g = groupes.at(-1);
  g && g.v === v ? g.fin = i : groupes.push({ v, deb: i, fin: i });
});
const nomG = g => g.deb === g.fin ? `le ${JOURS[g.deb]}` : `du ${JOURS[g.deb]} au ${JOURS[g.fin]}`;
const heuresG = g => g.v.split('-').map(h).join(' à ').replace(/^/, 'de ');
const horairesTexte = groupes.filter(g => g.v).map(g => `${nomG(g)}, ${heuresG(g)}`).join(' ; ');
const fermes = JOURS.filter(j => !c.horaires[j]);
const listeHoraires = JOURS.map((j, i) => `<li data-jour="${i}"><span>${cap(j)}</span><span>${c.horaires[j] ? c.horaires[j].map(h).join(' – ') : 'Fermé'}</span></li>`).join('');

const faq = [
  ['Où se trouve Styling Coiffure à Nice ?', `Le salon est au ${adresse}, dans le secteur Arénas – Cassin, à l’ouest de Nice. On le reconnaît à sa devanture noire et à son enseigne en lettres claires.`],
  ['Quels sont les horaires du salon ?', `Le salon est ouvert ${horairesTexte}. Il est fermé ${fermes.map(j => 'le ' + j).join(' et ')}. Un jour férié ou pendant les vacances, mieux vaut appeler avant de venir.`],
  ['Comment prendre rendez-vous ?', c.reservationEnLigne ? `En ligne ou par téléphone au ${c.telephone}.` : `Par téléphone au ${c.telephone}, aux heures d’ouverture. Dites ce que vous souhaitez et si vous avez les cheveux longs ou épais : le bon temps vous sera réservé.`],
  ['Le salon coiffe-t-il les hommes et les enfants ?', 'Oui. Styling Coiffure est un salon mixte : femmes, hommes et enfants.'],
  ['Quels sont les tarifs ?', Object.values(c.tarifs).some(t => Array.isArray(t) && t.length) ? 'Les tarifs sont détaillés sur les pages Femme et Homme de ce site, et affichés au salon.' : `Les tarifs sont affichés au salon. Pour un prix selon votre longueur et la prestation voulue, appelez le ${c.telephone}.`],
  ['Peut-on acheter des produits coiffants sur place ?', 'Oui. Une étagère de soins et de produits coiffants est en vente au comptoir, dont des soins L’Oréal Professionnel.'],
];

const salonLd = {
  '@type': 'HairSalon', '@id': base + '/#salon', name: c.nom, foundingDate: String(c.depuis), telephone: intl,
  description: `Salon de coiffure mixte à Nice ouest depuis ${c.depuis} : femme, homme et enfant.`,
  address: { '@type': 'PostalAddress', streetAddress: c.rue, postalCode: c.codePostal, addressLocality: c.ville, addressRegion: 'Provence-Alpes-Côte d’Azur', addressCountry: 'FR' },
  geo: { '@type': 'GeoCoordinates', latitude: c.gps[0], longitude: c.gps[1] },
  areaServed: { '@type': 'City', name: 'Nice' }, hasMap: maps,
  openingHoursSpecification: groupes.filter(g => g.v).map(g => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: EN.slice(g.deb, g.fin + 1), opens: g.v.split('-')[0], closes: g.v.split('-')[1] })),
  ...(base && { url: base + '/', image: ['facade-l', 'salon-l', 'fauteuil-l'].map(i => `${base}/img/${i}.webp`) }),
  ...([c.ficheGoogle, c.instagram, c.facebook].some(Boolean) && { sameAs: [c.ficheGoogle, c.instagram, c.facebook].filter(Boolean) }),
};

const pic = (n, alt, w, ht, sizes, eager) => `<img src="img/${n}-l.webp" srcset="img/${n}-s.webp 480w, img/${n}-l.webp ${w}w" sizes="${sizes}" width="${w}" height="${ht}" alt="${e(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>`;
const appel = (cl = '') => `<a class="btn ${cl}" href="tel:${intl}">Appeler le ${c.telephone}</a>`;
const resa = c.reservationEnLigne ? `<a class="btn clair" href="${e(c.reservationEnLigne)}" rel="noopener">Réserver en ligne</a>` : '';
const itineraire = (cl = 'lien') => `<a class="${cl}" href="${e(maps)}" target="_blank" rel="noopener">Itinéraire</a>`;

function page(f, { titre, desc, corps, ld = [], noindex, accueil }) {
  const u = base && `${base}/${f === 'index.html' ? '' : f}`;
  const graph = [salonLd, ...ld];
  const nav = [['coiffeur-femme-nice.html', 'Femme'], ['coiffeur-homme-nice.html', 'Homme'], ['index.html#visite', 'Le salon'], ['index.html#venir', 'Venir']];
  out(f, `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'">
<title>${e(titre)}</title>
<meta name="description" content="${e(desc)}">
<meta name="robots" content="${noindex ? 'noindex' : 'index, follow, max-image-preview:large'}">
<meta name="theme-color" content="#17181b">
${u && !noindex ? `<link rel="canonical" href="${u}">\n<meta property="og:url" content="${u}">\n<meta property="og:image" content="${base}/img/partage.jpg">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta name="twitter:card" content="summary_large_image">` : ''}
<meta property="og:type" content="website">
<meta property="og:locale" content="fr_FR">
<meta property="og:site_name" content="${e(c.nom)}">
<meta property="og:title" content="${e(titre)}">
<meta property="og:description" content="${e(desc)}">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="preload" href="fonts/caprasimo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="style.css">
<script src="site.js" defer></script>
${noindex ? '' : `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`}
</head>
<body data-horaires="${e(JSON.stringify(JOURS.map(j => c.horaires[j] || null)))}" data-fermetures="${e(JSON.stringify(c.fermeturesExceptionnelles))}">
<a class="saut" href="#contenu">Aller au contenu</a>
<header class="haut">
${accueil ? '' : `<a class="marque" href="index.html">${e(c.nom)}</a>`}
<nav aria-label="Principale">${nav.map(([l, t]) => `<a href="${accueil ? l.replace('index.html', '') : l}"${l === f ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
</header>
<main id="contenu">
${insecables(corps)}
</main>
<footer>
<div><p class="marque">${e(c.nom)}</p><p>Coiffeur à Nice depuis ${c.depuis}</p></div>
<address>${e(c.rue)}<br>${c.codePostal} ${e(c.ville)}<br><a href="tel:${intl}">${c.telephone}</a></address>
<nav aria-label="Pied de page">${nav.slice(0, 2).map(([l, t]) => `<a href="${l}">Coiffeur ${t.toLowerCase()}</a>`).join('')}${c.instagram ? `<a href="${e(c.instagram)}" rel="noopener">Instagram</a>` : ''}${c.facebook ? `<a href="${e(c.facebook)}" rel="noopener">Facebook</a>` : ''}<a href="mentions-legales.html">Mentions légales</a></nav>
</footer>
<nav class="barre" aria-label="Contact rapide"><a href="tel:${intl}">Appeler</a>${itineraire('')}</nav>
</body>
</html>
`);
}

const venir = `<section class="venir" id="venir">
<div class="cadre">
<div><h2>Venir au salon</h2>
<p class="adresse">${e(c.rue)}<br>${c.codePostal} ${e(c.ville)}</p>
<p>Secteur Arénas – Cassin, à l’ouest de Nice. Le nom est écrit en grand au-dessus de la porte. Si elle est fermée, sonnez.</p>
<div class="actions">${appel('clair')}${itineraire()}<a class="lien" href="styling-coiffure.vcf" download>Ajouter à mes contacts</a></div></div>
${pic('facade', 'Devanture noire du salon avec l’enseigne Styling Coiffure, Since 1966, éclairée le soir', 1452, 1431, '(max-width: 760px) 92vw, 34vw')}
<div><h3>Horaires</h3><p class="etat" hidden></p><ul class="horaires">${listeHoraires}</ul></div>
</div></section>`;

const tarifs = k => {
  const l = c.tarifs[k];
  return l.length ? `<dl class="tarifs">${l.map(t => `<div><dt>${e(t.nom)}</dt><dd>${e(t.prix)}</dd></div>`).join('')}</dl>` : `<p>Les tarifs sont affichés au salon. Au téléphone, donnez votre longueur et ce que vous voulez faire : vous aurez un prix avant de venir.</p>`;
};
const offres = (nom, desc, k) => ({ '@type': 'Service', name: nom, serviceType: nom, description: desc, areaServed: { '@type': 'City', name: 'Nice' }, provider: { '@id': base + '/#salon' },
  ...(c.tarifs[k].length && { hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Tarifs', itemListElement: c.tarifs[k].map(t => ({ '@type': 'Offer', name: t.nom, description: t.prix })) } }) });

page('index.html', {
  accueil: true,
  titre: `Coiffeur à Nice ouest (06200) | ${c.nom}, depuis ${c.depuis}`,
  desc: `Salon de coiffure femme, homme et enfant au ${c.rue}, Nice. Ouvert ${horairesTexte}. Rendez-vous au ${c.telephone}.`,
  ld: [{ '@type': 'WebSite', name: c.nom, inLanguage: 'fr', ...(base && { url: base + '/' }) },
    { '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }],
  corps: `<section class="devanture">
<h1><span class="enseigne"><span>Styling</span> <span>Coiffure</span></span><span class="since" lang="en">Since ${c.depuis}</span></h1>
<div class="vitrine">
<div class="porte">
<p class="etat" hidden></p>
<p class="intro">Salon de coiffure femme, homme et enfant, à Nice ouest.</p>
<div class="actions">${appel('clair')}${resa}${itineraire()}</div>
<p class="pratique">${e(c.rue)}, ${c.codePostal} ${e(c.ville)}<br>${cap(horairesTexte)}</p>
</div>
<div class="verre">${pic('vitrine', 'La porte vitrée du salon Styling Coiffure le soir, avec vue sur les fauteuils bleus et le sapin', 640, 836, '(max-width: 760px) 100vw, 50vw', true)}</div>
</div>
</section>

<section class="metiers">
<div class="cadre">
<h2>Toute la famille au même fauteuil</h2>
<div class="trio">
<article><h3><a href="coiffeur-femme-nice.html">Femme</a></h3><p>Coupe, brushing, couleur, mise en plis sous casque, chignon.</p></article>
<article><h3><a href="coiffeur-homme-nice.html">Homme</a></h3><p>Coupe aux ciseaux ou à la tondeuse, contours nets, coiffage.</p></article>
<article><h3>Enfant</h3><p>Une coupe simple, au calme. Prévenez de l’âge en prenant rendez-vous.</p></article>
</div>
</div></section>

<section class="visite" id="visite">
<div class="cadre">
<div class="plan">${pic('salon', 'Intérieur du salon : trois fauteuils en velours bleu face aux miroirs, casques séchoirs et sol en marbre gris', 794, 1310, '(max-width: 760px) 92vw, 44vw')}
<button class="point p1" type="button" aria-label="1, la porte" data-p="1">1</button><button class="point p2" type="button" aria-label="2, les casques" data-p="2">2</button><button class="point p3" type="button" aria-label="3, les miroirs" data-p="3">3</button><button class="point p4" type="button" aria-label="4, les fauteuils" data-p="4">4</button></div>
<div><h2>Entrez, faites le tour</h2>
<p>L’enseigne le dit : le salon est là depuis ${c.depuis}. À l’intérieur : murs clairs, menuiseries noires, marbre gris et velours bleu.</p>
<ol class="reperes">
<li data-p="1"><h3>La porte</h3><p>Vitrée, côté rue. Sonnez si elle est fermée.</p></li>
<li data-p="2"><h3>Les casques</h3><p>Pour une mise en plis qui tient, le séchage se fait assis, à chaleur régulière.</p></li>
<li data-p="3"><h3>Les miroirs</h3><p>Un par place. C’est là qu’on parle de votre coupe, avant le premier coup de ciseaux.</p></li>
<li data-p="4"><h3>Les fauteuils</h3><p>Velours bleu, dossier enveloppant. Installez-vous.</p></li>
</ol></div>
</div></section>

<section class="comptoir">
<div class="cadre">
<div><h2>Au comptoir</h2><p>Soins, shampoings et produits coiffants sont en vente sur l’étagère de l’entrée, dont Absolut Repair Molecular et Metal Detox de L’Oréal Professionnel.</p><p>Vous hésitez ? Demandez lequel convient à vos cheveux pendant qu’on s’occupe de vous.</p></div>
${pic('produits', 'Étagères noires garnies de soins et produits coiffants, avec les tarifs encadrés', 645, 696, '(max-width: 760px) 100vw, 46vw')}
</div></section>

<section class="faq"><div class="cadre"><h2>Questions fréquentes</h2><div>${faq.map(([q, a]) => `<details><summary><h3>${e(q)}</h3></summary><p>${e(a)}</p></details>`).join('')}</div></div></section>
${venir}`,
});

const fil = (f, nom) => ({ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Accueil', item: base + '/' }, { '@type': 'ListItem', position: 2, name: nom, item: `${base}/${f}` }] });
const service = (f, { titre, desc, h1, intro, k, img, blocs, nom }) => page(f, {
  titre, desc, ld: [offres(nom, desc, k), ...(base ? [fil(f, nom)] : [])],
  corps: `<section class="tete"><div class="cadre"><div><h1>${h1}</h1><p class="intro">${intro}</p><div class="actions">${appel('clair')}${resa}${itineraire()}</div></div>${img}</div></section>
<section class="blocs"><div class="cadre">${blocs.map(([t, p]) => `<article><h2>${t}</h2><p>${p}</p></article>`).join('')}</div></section>
<section class="prix"><div class="cadre"><h2>Tarifs ${k}</h2><div>${tarifs(k)}${k === 'homme' && c.tarifs.enfant.length ? `<h3>Enfant</h3>${tarifs('enfant')}` : ''}</div></div></section>
${venir}`,
});
service('coiffeur-femme-nice.html', {
  nom: 'Coiffure femme', k: 'femme',
  titre: `Coiffeur femme à Nice 06200 : coupe, couleur, brushing | ${c.nom}`,
  desc: `Coupe, couleur, brushing et mise en plis femme au ${c.rue}, Nice ouest. Rendez-vous au ${c.telephone}.`,
  h1: 'Coiffeur femme à Nice ouest', intro: 'Une coupe qui se recoiffe facilement chez vous, une couleur choisie ensemble, un brushing pour le week-end.',
  img: pic('salon', 'Fauteuils bleus, miroirs et casques séchoirs du salon', 794, 1310, '(max-width: 760px) 92vw, 40vw', true),
  blocs: [['Coupe', 'Venez avec une ou deux photos, et dites combien de temps vous passez à vous coiffer le matin. C’est ce qui décide d’une bonne coupe. Pour garder la forme, comptez un passage toutes les six à huit semaines sur cheveux courts, tous les trois mois sur cheveux longs.'],
    ['Couleur', 'Couvrir les premiers blancs, réchauffer ou éclaircir : signalez vos colorations récentes, même faites à la maison, car elles changent le résultat. Un test d’allergie est à faire 48 heures avant une coloration : demandez-le en prenant rendez-vous.'],
    ['Brushing et mise en plis', 'Le brushing donne du mouvement et du lisse. La mise en plis, séchée sous casque, tient plus longtemps et convient bien aux cheveux fins ou courts.'],
    ['Chignon et occasions', 'Pour un mariage ou une fête, appelez dès que la date est connue et prévoyez un essai. Le jour même, venez les cheveux lavés de la veille : les épingles tiennent mieux.']],
});
service('coiffeur-homme-nice.html', {
  nom: 'Coiffure homme', k: 'homme',
  titre: `Coiffeur homme à Nice 06200 : coupe ciseaux, tondeuse | ${c.nom}`,
  desc: `Coupe homme aux ciseaux ou à la tondeuse au ${c.rue}, Nice ouest. Ouvert ${horairesTexte}. ${c.telephone}.`,
  h1: 'Coiffeur homme à Nice ouest', intro: 'Une coupe nette, dans un vrai fauteuil de barbier, sans avoir à traverser la ville.',
  img: pic('fauteuil', 'Client installé dans un fauteuil de barbier noir et chromé, sous une cape rayée', 726, 479, '(max-width: 760px) 92vw, 46vw', true),
  blocs: [['Aux ciseaux', 'Pour garder de la longueur et du mouvement. Une photo d’une coupe que vous avez aimée aide plus qu’une longue explication.'],
    ['À la tondeuse', 'Côtés courts, dégradé, contours propres. Si vous connaissez votre hauteur de sabot, dites-le : on repart de là.'],
    ['Garder la coupe', 'Un court se rafraîchit toutes les trois à quatre semaines, un mi-long toutes les six à huit. Les cires et gels du salon sont en vente au comptoir.'],
    ['Et pour les enfants', 'Père et fils peuvent venir ensemble : demandez deux créneaux à la suite en appelant.']],
});

const L = c.legal, vide = '<mark>À compléter avant la mise en ligne</mark>';
page('mentions-legales.html', { titre: `Mentions légales | ${c.nom}`, desc: `Mentions légales du site ${c.nom}.`, noindex: true,
  corps: `<section class="texte"><div class="cadre"><h1>Mentions légales</h1>
<h2>Éditeur</h2><p>${e(c.nom)}${L.formeJuridique ? ', ' + e(L.formeJuridique) : ''}<br>${e(adresse)}<br>SIREN : ${e(L.siren) || vide}<br>Téléphone : ${c.telephone}${L.email ? `<br>${e(L.email)}` : ''}</p>
<p>Forme juridique et capital : ${e(L.formeJuridique) || vide}</p><p>Directeur ou directrice de la publication : ${e(L.directeurPublication) || vide}</p>
<h2>Hébergeur</h2><p>${e(L.hebergeur) || vide}</p>
<h2>Données personnelles</h2><p>Ce site n’a ni formulaire, ni cookie, ni outil de mesure d’audience. Les polices et images sont servies par le site lui-même. Le lien « Itinéraire » ouvre Google Maps, qui applique ses propres règles.</p>
<h2>Crédits</h2><p>Photographies : ${e(c.nom)}. Reproduction soumise à autorisation.</p></div></section>` });
page('404.html', { titre: `Page introuvable | ${c.nom}`, desc: 'Page introuvable.', noindex: true,
  corps: `<section class="texte"><div class="cadre"><h1>Cette page n’existe pas</h1><p>Le salon, lui, est toujours au ${e(adresse)}.</p><div class="actions"><a class="btn" href="index.html">Revenir à l’accueil</a></div></div></section>` });

for (const f of ['style.css', 'site.js', 'favicon.svg']) copyFileSync(new URL('src/' + f, import.meta.url), new URL('docs/' + f, import.meta.url));
out('.nojekyll', '');
out('styling-coiffure.vcf', ['BEGIN:VCARD', 'VERSION:3.0', `N:;${c.nom};;;`, `FN:${c.nom}`, `ORG:${c.nom}`, `TEL;TYPE=WORK,VOICE:${intl}`, `ADR;TYPE=WORK:;;${c.rue};${c.ville};;${c.codePostal};France`, ...(base ? [`URL:${base}/`] : []), `NOTE:Ouvert ${horairesTexte.replace(/([,;])/g, '\\$1')}`, 'END:VCARD', ''].join('\r\n'));
out('llms.txt', `# ${c.nom}

> Salon de coiffure mixte (femme, homme, enfant) à Nice ouest, enseigne présente depuis ${c.depuis}.

- Adresse : ${adresse}, France (secteur Arénas – Cassin)
- Téléphone et rendez-vous : ${c.telephone}
- Horaires : ${horairesTexte}. Fermé ${fermes.join(' et ')}.
- À ne pas confondre avec « Styling C » (rue du Congrès) ni « Styl Coiffure » (avenue de la Californie), deux autres salons niçois.

## Pages

- [Accueil](${base ? base + '/' : 'index.html'}) : présentation, horaires, questions fréquentes
- [Coiffure femme](${base ? base + '/' : ''}coiffeur-femme-nice.html) : coupe, couleur, brushing, mise en plis, chignon
- [Coiffure homme](${base ? base + '/' : ''}coiffeur-homme-nice.html) : ciseaux, tondeuse, enfants

## Questions fréquentes

${faq.map(([q, a]) => `### ${q}\n${a}`).join('\n\n')}
`);
out('robots.txt', `User-agent: *\nAllow: /\n${base ? `\nSitemap: ${base}/sitemap.xml\n` : ''}`);
if (base) out('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', 'coiffeur-femme-nice.html', 'coiffeur-homme-nice.html'].map(p => `<url><loc>${base}/${p}</loc></url>`).join('\n')}\n</urlset>\n`);
else { rmSync(new URL('docs/sitemap.xml', import.meta.url), { force: true }); console.warn('⚠ url vide : ni canonical, ni sitemap, ni image de partage.'); }
for (const k of ['siren', 'formeJuridique', 'directeurPublication', 'hebergeur']) if (!L[k]) console.warn(`⚠ legal.${k} à compléter`);
for (const k of ['femme', 'homme', 'enfant']) if (!c.tarifs[k].length) console.warn(`⚠ tarifs.${k} vides`);
console.log('Site généré dans docs/');
