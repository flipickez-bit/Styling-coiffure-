// node test.mjs : vérifie l'état ouvert/fermé et le site généré
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
await import('./src/site.js');
const H = [null, ...Array(5).fill(['10:00', '18:00']), null];
const t = (iso, f = []) => globalThis.etatSalon(new Date(iso), H, f).texte;
assert.equal(t('2026-12-23T09:00:00Z'), 'Ouvert, jusqu’à 18h');
assert.equal(t('2026-12-23T08:59:00Z'), 'Fermé, ouvre à 10h');
assert.equal(t('2026-12-23T17:00:00Z'), 'Fermé, ouvre demain à 10h');
assert.equal(t('2026-07-08T08:00:00Z'), 'Ouvert, jusqu’à 18h'); // heure d'été
assert.equal(t('2026-12-26T18:00:00Z'), 'Fermé, ouvre mardi à 10h');
assert.equal(t('2026-12-25T10:00:00Z'), 'Jour férié : appelez avant de venir');
assert.equal(t('2026-12-24T18:00:00Z'), 'Fermé, ouvre samedi à 10h'); // saute Noël
assert.equal(t('2027-05-06T10:00:00Z'), 'Jour férié : appelez avant de venir'); // Ascension 2027
assert.equal(t('2026-12-23T10:00:00Z', ['2026-12-23']), 'Fermé, ouvre demain à 10h');
for (const p of ['index', 'coiffeur-femme-nice', 'coiffeur-homme-nice', 'mentions-legales', '404']) {
  const s = readFileSync(`docs/${p}.html`, 'utf8');
  assert.equal(s.match(/<h1/g).length, 1, p);
  assert.ok(!/undefined|NaN|\[object/.test(s), p);
  assert.ok(s.match(/<title>(.*?)<\/title>/)[1].length <= 75, p + ' titre trop long');
  const ld = s.match(/ld\+json">(.*?)<\/script>/)?.[1];
  if (ld) assert.equal(JSON.parse(ld)['@graph'][0]['@type'], 'HairSalon');
  for (const [, l] of s.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(https:|tel:)/.test(l)) continue;
    const [f, a] = l.split('#');
    assert.ok(!f || existsSync('docs/' + f), `${p} : lien mort ${l}`);
    if (a) assert.ok((f ? readFileSync('docs/' + f, 'utf8') : s).includes(`id="${a}"`), `${p} : ancre ${l}`);
  }
}
console.log('Tests OK');
