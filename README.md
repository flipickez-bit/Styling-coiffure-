# Styling Coiffure : site du salon

Site statique, sans dépendance, sans cookie. Contenu servi : le dossier `docs/`.

1. Modifier `salon.config.json` (horaires, tarifs, téléphone, domaine, réseaux, mentions légales).
2. `node build.mjs` puis `node test.mjs`.
3. Publier `docs/` (Hostinger : copier son contenu dans `public_html` ; GitHub Pages : branche + dossier `/docs`).

- Textes et structure : `build.mjs`. Styles et script : `src/`. Ne pas modifier `docs/*.html` à la main.
- Congés : ajouter les dates dans `fermeturesExceptionnelles` (`"2027-08-10"`), le site affiche « Fermé » tout seul.
- Analyse des concurrents et plan de référencement : `SEO.md`.
