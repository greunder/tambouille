/** Fichiers du site public. Lit seulement data/ : jamais perso/. */
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { loadCatalog } from '../server/catalog.ts'
const out = new URL('../dist-web/', import.meta.url), dir = new URL('catalogue/', out), c = loadCatalog()
mkdirSync(dir, { recursive: true })
writeFileSync(new URL('recettes.json', dir), JSON.stringify(c.all())); writeFileSync(new URL('boissons.json', dir), JSON.stringify(c.drinks))
for (const [a, b] of [['LICENSE', 'LICENSE.txt'], ['LICENSE-DATA.md', 'LICENSE-DATA.txt'], ['SOURCES.md', 'SOURCES.txt'], ['data/catalog/LICENSE-opendrinks.txt', 'LICENSE-opendrinks.txt']] as const) copyFileSync(new URL(`../${a}`, import.meta.url), new URL(b, out))
// Règles de sécurité dans la page : elles valent chez tous les hébergeurs.
const page = new URL('index.html', out), csp = "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'"
writeFileSync(page, readFileSync(page, 'utf8').replace('<meta charset="utf-8">', `<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="${csp}">\n<meta name="referrer" content="no-referrer">`))
console.log(`${c.size} recettes, ${c.drinks.length} boissons`)
