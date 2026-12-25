// Traduit le catalogue avec Ollama, sur cette machine. Interruption et reprise possibles à tout moment.
// node scripts/translate.ts [noms|etapes] [minutes]
import { appendFileSync, existsSync, readFileSync } from 'node:fs'
import type { CatalogRecipe } from '../core/catalog.ts'
const mode = process.argv[2] ?? 'noms', until = Date.now() + Number(process.argv[3] ?? 600) * 60000, model = process.env.MODELE ?? 'gemma4'
const OUT = 'data/catalog/traductions.jsonl'
const rows = readFileSync('data/catalog/recettes.jsonl', 'utf8').trim().split('\n').map(l => JSON.parse(l) as CatalogRecipe)
const done = existsSync(OUT) ? readFileSync(OUT, 'utf8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l)) : []
const has = new Set(done.filter(d => mode === 'noms' ? d.name : d.steps).map(d => d.id))
const savoury = new Set(['main', 'soup', 'side', 'salad'])
const rank = (r: CatalogRecipe) => (savoury.has(r.type) ? 0 : 4) + (r.lang === 'en' ? 0 : 2) + (r.cuisine === 'polish' ? 1 : 0)
const todo = rows.filter(r => !has.has(r.id)).sort((a, b) => rank(a) - rank(b))
export async function translate(texts: string[], lang: string, what: string): Promise<string[] | null> {
  const n = texts.length, res = await fetch('http://127.0.0.1:11434/api/generate', { method: 'POST', signal: AbortSignal.timeout(240000), body: JSON.stringify({ model, stream: false, think: false, options: { temperature: 0.1 }, format: { type: 'array', items: { type: 'string' }, minItems: n, maxItems: n },
    prompt: `Tu traduis des recettes ${lang === 'pl' ? 'du polonais' : 'de l’anglais'} vers un français de cuisine naturel. ${what} Garde les nombres et les unités. Convertis les °F en °C. N’ajoute rien. Réponds par un tableau JSON de ${n} chaînes, dans le même ordre.\n${JSON.stringify(texts)}` }) })
  const j = await res.json() as { response?: string; error?: string }
  if (j.error) throw new Error(j.error)
  try { const a = JSON.parse(j.response!); return Array.isArray(a) && a.length === n && a.every(x => typeof x === 'string' && x.trim()) ? a : null } catch { return null }
}
let ok = 0, bad = 0
console.log(`${todo.length} à faire (${mode})`)
if (mode === 'noms') for (const lang of ['en', 'pl']) { const xs = todo.filter(r => r.lang === lang)
  for (let i = 0; i < xs.length && Date.now() < until; i += 20) { const b = xs.slice(i, i + 20), t = await translate(b.map(r => r.name.replace(/\s*\(.*\)$/, '')), lang, 'Ce sont des titres de plats, courts, avec une majuscule initiale seulement.')
    if (t) { appendFileSync(OUT, b.map((r, k) => JSON.stringify({ id: r.id, name: t[k]!.trim() })).join('\n') + '\n'); ok += b.length } else bad += b.length
    if (i % 200 === 0) console.log(ok, 'faits,', bad, 'échecs') } }
else for (const r of todo) { if (Date.now() > until) break
  const t = await translate(r.steps, r.stepsLang, 'Ce sont les étapes d’une recette.')
  if (t) { appendFileSync(OUT, JSON.stringify({ id: r.id, steps: t }) + '\n'); ok++ } else bad++
  if (ok % 20 === 0) console.log(ok, 'faites,', bad, 'échecs') }
console.log(`Terminé : ${ok} traduites, ${bad} échecs.`)
