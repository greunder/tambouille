// Construit data/catalog/*.jsonl à partir des sources libres placées dans .cache (voir SOURCES.md).
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import type { Allergen } from '../core/types.ts'
import type { CatalogLine, CatalogRecipe } from '../core/catalog.ts'
const C = '.cache', jl = (f: string) => readFileSync(f, 'utf8').trim().split('\n').map(l => JSON.parse(l))
const gloss = new Map(readFileSync('data/catalog/glossaire.txt', 'utf8').trim().split('|').map(p => p.split('=') as [string, string]))
export const fr = (n: string) => gloss.get(n.toLowerCase().trim()) ?? n
const AL: Record<string, Allergen> = { gluten:'gluten', wheat:'gluten', milk:'lait', dairy:'lait', lactose:'lait', egg:'oeuf', eggs:'oeuf', fish:'poisson', crustaceans:'crustaces', shellfish:'crustaces', molluscs:'mollusques', soy:'soja', soybeans:'soja', soya:'soja', peanut:'arachide', peanuts:'arachide', nuts:'fruits_a_coque', tree_nuts:'fruits_a_coque', sesame:'sesame', mustard:'moutarde', celery:'celeri', sulphites:'sulfites', sulfites:'sulfites', lupin:'lupin' }
// Anciennes recettes contenant des produits à ne pas proposer.
const BANNED = /potassium nitrate|saltpet|saletr|bitter almond|gorzki\w* migda|migda\w* gorzk|calf's brain|móżdż|raw milk cheese|absinthe oil|tansy|wrotycz|spirytus salicyl|salicyl/i
const out: CatalogRecipe[] = [], unknown = new Set<string>(); let banned = 0
const en = new Map(jl(`${C}/corpus/en.jsonl`).map(x => [x.id, x])), pl = new Map(jl(`${C}/corpus/pl.jsonl`).map(x => [x.id, x]))
for (const r of jl(`${C}/corpus/recipes.jsonl`)) {
  const t = en.get(r.id) ?? pl.get(r.id), lang = en.has(r.id) ? 'en' : 'pl'
  if (!t) continue
  if (BANNED.test(JSON.stringify([t, pl.get(r.id)]))) { banned++; continue }
  for (const a of r.allergens) if (!AL[a]) unknown.add(a)
  out.push({ id: r.id.replace(/[^\w-]/g, '-'), source: 'Open Recipe Corpus', lang, name: t.name, type: r.dish_type ?? 'other', cuisine: r.cuisine ?? 'other', serves: r.servings ?? 4, prep: r.time_min?.prep ?? null, cook: r.time_min?.cook ?? null, tags: r.tags, declared: [...new Set(r.allergens.map((a: string) => AL[a]).filter(Boolean))] as Allergen[],
    lines: t.ingredients.map((i: { name: string; note?: string }, k: number): CatalogLine => ({ name: lang === 'en' ? fr(i.name) : i.name, qty: r.ingredients[k]?.qty ?? null, unit: r.ingredients[k]?.unit ?? '', ...(i.note ? { note: i.note } : {}) })),
    steps: t.steps, stepsLang: lang, machine: false, credit: r.provenance.attribution, url: r.provenance.url, license: r.provenance.license, changes: r.provenance.changes })
}
const TYPES: [RegExp, string][] = [[/soup|stew|chili/, 'soup'], [/salad/, 'salad'], [/cake|pie/, 'cake'], [/cookie/, 'cookie'], [/dessert|sweet/, 'dessert'], [/sauce|dip|spread|condiment/, 'sauce'], [/drink|smoothie/, 'drink'], [/bread/, 'bread'], [/breakfast/, 'breakfast'], [/side/, 'side'], [/snack/, 'snack']]
const CUIS = ['italian','french','spanish','greek','american','mexican','indian','chinese','japanese','german','british','thai','korean','swiss','swedish','russian','hungarian','turkish','moroccan','vietnamese','brazilian','cajun','austrian','dutch']
for (const f of readdirSync(`${C}/based/content`).filter(f => f.endsWith('.md') && !f.startsWith('_'))) {
  const s = readFileSync(`${C}/based/content/${f}`, 'utf8'), [, head = '', ...rest] = s.split(/^---\s*$/m), body = rest.join('---')
  const name = head.match(/title:\s*"?(.+?)"?\s*$/m)?.[1], tags = (head.match(/tags:\s*\[(.*)\]/)?.[1] ?? '').replace(/['"]/g, '').split(',').map(t => t.trim().toLowerCase()).filter(Boolean)
  const sect = (h: RegExp) => { const p = body.split(/^##+\s+/m).find(x => h.test(x.split('\n')[0]!)); return p?.split('\n').slice(1).join('\n') ?? '' }
  const clean = (x: string) => x.replace(/!\[.*?\]\(.*?\)/g, '').replace(/\[(.*?)\]\(.*?\)/g, '$1').replace(/[*_`]/g, '').trim()
  const ing = sect(/ingredient/i).split('\n').filter(l => /^\s*[-*]\s/.test(l)).map(l => clean(l.replace(/^\s*[-*]\s+/, ''))).filter(Boolean)
  const steps = sect(/direction|instruction|method|preparation/i).split(/\n(?=\s*\d+[.)]|\s*[-*]\s)/).map(l => clean(l.replace(/^\s*(\d+[.)]|[-*])\s*/, '')).replace(/\s+/g, ' ')).filter(Boolean)
  if (!name || ing.length < 2 || !steps.length || BANNED.test(s)) continue
  const mins = (re: RegExp) => { const v = body.match(re)?.[1]; if (!v) return null; const h = v.match(/([\d.]+)\s*h/i), m = v.match(/(\d+)\s*(?:-\s*\d+\s*)?m/i); return (h ? Number(h[1]) * 60 : 0) + (m ? Number(m[1]) : 0) || null }
  const tg = tags.join(' '), lines = ing.map((l): CatalogLine => { const g = l.match(/(\d+)\s*(g|ml)\b/); return { name: l, qty: null, unit: '', ...(g ? {} : {}) } })
  const cz = CUIS.find(c => tg.includes(c))
  out.push({ id: `based-${f.slice(0, -3)}`, source: 'based.cooking', lang: 'en', name, type: TYPES.find(([r]) => r.test(tg))?.[1] ?? 'main', cuisine: cz ?? 'other', serves: Number(body.match(/Servings?:\s*(\d+)/i)?.[1] ?? 4), prep: mins(/Prep time:\s*(.+)/i), cook: mins(/Cook(?:ing)? time:\s*(.+)/i), tags: [], declared: [], lines, steps, stepsLang: 'en', machine: false, credit: `${head.match(/author:\s*"?(.+?)"?\s*$/m)?.[1] ?? 'Contributeurs'}, based.cooking`, url: `https://based.cooking/${f.slice(0, -3)}/`, license: 'Unlicense' })
}
writeFileSync('data/catalog/recettes.jsonl', out.map(r => JSON.stringify(r)).join('\n') + '\n')

const UN: [RegExp, number][] = [[/^(fl\.? ?oz|fluid ounces?|oz\.?|ounces?)$/, 3], [/^ml$|millil/, .1], [/^cl$|centil/, 1], [/^(tsp|teaspoons?)$/, .5], [/^(tbsp|tablespoons?|table spoons?)$/, 1.5], [/^cups?$/, 24], [/^shots?$/, 4], [/^(l|liters?|litres?)$/, 100]]
const ALC = /vodka|gin\b|rum\b|tequila|mezcal|whisk|bourbon|scotch|brandy|cognac|vermouth|liqueur|schnapps|triple sec|cointreau|curaç?cao|campari|aperol|champagne|prosecco|wine|beer(?<!ginger beer)|cider|absinthe|amaretto|baileys|irish cream|kahl|sake|soju|cacha|pisco|sambuca|jägermeister|jagermeister|chartreuse|port\b|sherry|bitters|spirit|everclear|moonshine|limoncello|frangelico|chambord|galliano|lager|stout|ale\b(?<!ginger ale)|pimm|ouzo|raki|arak|st\.? germain|maraschino liq|grand marnier|midori|malibu|cava\b|sour mix.*alc|advocaat|drambuie|benedictine|b[ée]n[ée]dictine|fernet|cynar|lillet|hennessy|jack daniel|captain morgan|bacardi|smirnoff|tuaca|punsch|aquavit/i
const drinks = []; let skipped = 0
for (const f of readdirSync(`${C}/drinks/src/recipes`).filter(f => f.endsWith('.json'))) {
  const d = JSON.parse(readFileSync(`${C}/drinks/src/recipes/${f}`, 'utf8')), raw = (d.ingredients ?? []).filter((i: { ingredient?: string }) => i.ingredient?.trim())
  const steps = (Array.isArray(d.directions) ? d.directions : [d.directions]).filter((x: unknown): x is string => typeof x === 'string' && !!x.trim())
  if (!d.name || raw.length < 2 || !steps.length || /raw egg|everclear|absinthe oil|dry ice|cannabis|cbd|nitrogen/i.test(JSON.stringify(d))) { skipped++; continue }
  const names = raw.map((i: { ingredient: string }) => i.ingredient.trim())
  drinks.push({ id: `od-${f.slice(0, -5)}`, name: d.name.trim(), alcohol: ALC.test([d.name, ...names, ...(d.keywords ?? [])].join(' ; ')), lines: raw.map((i: { ingredient: string; quantity?: unknown; measure?: string }) => {
    const m = (i.measure ?? '').toLowerCase().trim(), q = String(i.quantity ?? '').trim(), fr1 = q.match(/^(?:(\d+)\s+)?(\d+)\/(\d+)$/), n = fr1 ? Number(fr1[1] ?? 0) + Number(fr1[2]) / Number(fr1[3]) : /^[\d.]+$/.test(q) ? Number(q) : null, u = UN.find(([r]) => r.test(m))
    return { name: fr(i.ingredient.trim()), original: i.ingredient.trim(), amount: n !== null && u ? `${(Math.round(n * u[1] * 4) / 4).toLocaleString('fr-FR')} cl` : [q, m.replace(/^dash(es)?$/, 'trait').replace(/^slices?$/, 'tranche').replace(/^pinch$/, 'pincée').replace(/^parts?$/, 'part')].filter(Boolean).join(' ') }
  }), steps, credit: `${d.github ?? 'Contributeurs'}, Open Drinks`, url: `https://github.com/alfg/opendrinks/blob/master/src/recipes/${f}`, license: 'MIT' })
}
writeFileSync('data/catalog/boissons.jsonl', drinks.map(r => JSON.stringify(r)).join('\n') + '\n')
const L = out.flatMap(r => r.source === 'based.cooking' ? [] : r.lines)
console.log({ recettes: out.length, based: out.filter(r => r.source === 'based.cooking').length, ecartees: banned, boissons: drinks.length, sansAlcool: drinks.filter(d => !d.alcohol).length, boissonsEcartees: skipped, allergenesInconnus: [...unknown] })
