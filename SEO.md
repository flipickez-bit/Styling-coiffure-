# Référencement de Styling Coiffure (décembre 2026)

## Limites de l'analyse

Google, Planity, PagesJaunes et Fresha n'étaient pas ouvrables depuis l'environnement de travail. L'analyse repose sur des résumés de résultats de recherche, pas sur la lecture des pages ni sur un relevé de positions Google. La note et les avis de la fiche Google n'ont pas été vus.

## Constats

| Acteur | Ce qui ressort | Réponse du site |
|---|---|---|
| Annuaires (Planity, PagesJaunes, Fresha) | Occupent les recherches « coiffeur Nice » et par quartier | Viser « Nice ouest », « 06200 », Arénas – Cassin, avec de vraies informations de salon |
| Arenas Coiffure (455 Prom. des Anglais) | 5/5, de 36 à 64 avis Planity selon la page ; pas de réservation en ligne | Demander des avis Google régulièrement ; appel en un geste |
| HairNice (centre) | Site propre avec tarifs affichés (balayage 50 €, couleur homme 30 €) | Grille de tarifs prête : la remplir est la priorité |
| Nathalie Calderini (Nice est) | Site propre, coloriste Meilleur Ouvrier de France | Ne pas l'affronter sur « coloriste Nice » ; jouer proximité et ancienneté |
| Styling C (rue du Congrès) | Nom presque identique, 5/5 sur environ 225 avis Planity | Lever la confusion : nom complet, adresse, téléphone, 1966 partout |
| Styl Coiffure (av. de la Californie) | Nom proche, même code postal | Idem |

## Fait dans le site

- Une page par intention : accueil (marque + Nice ouest), femme, homme. Pas de pages « quartier » copiées-collées, que Google sanctionne.
- Données structurées : `HairSalon`, horaires, coordonnées GPS, `Service`, `FAQPage`, fil d'Ariane. Pas de note dans le code : Google n'affiche pas d'étoiles pour les avis qu'un commerce publie sur lui-même.
- GEO (réponses des IA) : faits courts et citables, FAQ en texte visible, `llms.txt`, robots ouverts à tous. `llms.txt` est un bonus : son effet n'est pas prouvé.
- Site léger : pas de cookie ni de script externe, images WebP.

## À faire, par ordre d'effet

1. **Fiche Google** : catégorie « Salon de coiffure », lien vers le site, tarifs, photos récentes, horaires de fêtes. C'est elle qui fait apparaître le salon sur la carte.
2. **Avis** : demander à chaque client content, avec un QR code au comptoir. Répondre à tous.
3. **Tarifs** : remplir `salon.config.json`.
4. **Domaine** : le réserver, remplir `url`, relancer le build, puis envoyer `sitemap.xml` dans Google Search Console et Bing Webmaster Tools.
5. **Même nom, adresse, téléphone partout** : PagesJaunes et un autre annuaire semblent encore lister le salon au nom de l'ancienne exploitante, dont l'entreprise est radiée. À réclamer et corriger.
6. **Photos** : en ajouter hors Noël, et des coupes réalisées, avec l'accord écrit des personnes visibles.

Aucune position n'est garantie : la distance du client et les avis pèsent lourd dans le classement local.

## Sources

- Fiche FNC : https://www.fnc.fr/salons-de-coiffure/06088-nice/bgjabhjcighjcdifhad.htm (adresse, téléphone, horaires)
- Ville Pratique : https://www.villepratique.fr/coiffeurs/nice-06000/styling-coiffure (horaires)
- Registre des entreprises : https://annuaire-entreprises.data.gouv.fr (ancien SIREN 343 707 329 radié : ne pas l'utiliser)
- Géoplateforme IGN : https://data.geopf.fr/geocodage (coordonnées GPS)
- Arenas Coiffure : https://www.planity.com/arenas-coiffure-06200-nice-yyx
- Styling C : https://www.planity.com/styling-c-06000-nice
- HairNice : https://www.hair-nice.fr/ ; Nathalie Calderini : https://www.nathaliecalderini.com/
