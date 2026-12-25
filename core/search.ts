import { catalogAllergens, catalogDiet, detectAllergens, type CatalogRecipe } from './catalog.ts'
import { matches } from './menu.ts'
import { norm } from './text.ts'
import type { Allergen, Diet } from './types.ts'
export interface Title { id: string; name?: string; steps?: string[] }
export interface Drink { id: string; name: string; alcohol: boolean; lines: { name: string; original: string; amount: string }[]; steps: string[]; credit: string; url: string; license: string }
export interface Query { q?: string; type?: string; cuisine?: string; diet?: Diet; noPork?: boolean; allergies?: Allergen[]; dislikes?: string[]; french?: boolean; page?: number }
export interface DrinkQuery { q?: string; alcohol?: boolean; allergies?: string[]; page?: number }
const RANK = { vegan: 0, vegetarien: 1, pescetarien: 2, omnivore: 3 }
/** Même recherche sur le Mac et dans la version web. */
export function makeCatalog(list: CatalogRecipe[], titles: Title[], drinks: Drink[], save: (t: Title) => void = () => {}) {
  const rows = new Map(list.map(r => [r.id, r]))
  const apply = (t: Title) => { const r = rows.get(t.id); if (r) rows.set(r.id, { ...r, ...(t.name ? { original: r.original ?? r.name, name: t.name } : {}), ...(t.steps ? { steps: t.steps, stepsLang: 'fr' as const } : {}), machine: true }) }
  titles.forEach(apply)
  const meta = new Map([...rows.values()].map(r => [r.id, { al: catalogAllergens(r), ...catalogDiet(r), hay: norm([r.name, r.original ?? '', r.cuisine, ...r.lines.map(l => l.name)].join(' ')) }]))
  return {
    size: rows.size, drinks, all: () => [...rows.values()],
    searchDrinks(o: DrinkQuery) { const w = (o.q ?? '').toLowerCase().trim(), al = o.allergies ?? [], p = o.page ?? 0, words = (d: Drink) => [d.name, ...d.lines.flatMap(l => [l.name, l.original])]
      const h = drinks.filter(d => (o.alcohol || !d.alcohol) && (!w || words(d).join(' ').toLowerCase().includes(w)) && !detectAllergens(words(d)).some(a => al.includes(a))); return { total: h.length, more: (p + 1) * 24 < h.length, items: h.slice(p * 24, (p + 1) * 24) } },
    get(id: string) { const r = rows.get(id); return r ? { ...r, allergens: meta.get(id)!.al, diet: meta.get(id)!.diet, pork: meta.get(id)!.pork } : null },
    search(o: Query) {
      const words = norm(o.q ?? '').split(' ').filter(Boolean), page = Math.max(0, o.page ?? 0), per = 30
      const hits = [...rows.values()].filter(r => { const m = meta.get(r.id)!
        return (!o.type || (o.type === 'salé' ? ['main','soup','side','salad'].includes(r.type) : r.type === o.type)) && (!o.cuisine || r.cuisine === o.cuisine) && (!o.french || r.machine)
          && !m.al.some(a => o.allergies?.includes(a)) && (!o.diet || RANK[m.diet] <= RANK[o.diet]) && !(o.noPork && m.pork)
          && !(o.dislikes ?? []).some(d => d.trim() && [r.name, ...r.lines.map(l => l.name)].some(x => matches(x, d))) && words.every(w => m.hay.includes(w)) })
      const n = (r: CatalogRecipe) => words.length && words.every(w => norm(r.name).includes(w)) ? 0 : 1
      hits.sort((a, b) => n(a) - n(b) || Number(a.stepsLang === 'pl') - Number(b.stepsLang === 'pl') || Number(b.machine) - Number(a.machine) || Number(a.cuisine === 'polish') - Number(b.cuisine === 'polish') || a.name.localeCompare(b.name, 'fr'))
      return { total: hits.length, page, more: (page + 1) * per < hits.length, items: hits.slice(page * per, (page + 1) * per).map(r => ({ id: r.id, name: r.name, original: r.original, cuisine: r.cuisine, type: r.type, minutes: r.prep !== null || r.cook !== null ? (r.prep ?? 0) + (r.cook ?? 0) : null, diet: meta.get(r.id)!.diet, machine: r.machine, lines: r.lines.slice(0, 8).map(l => ({ key: l.name })) })) }
    },
    translated(id: string, t: { name?: string; steps?: string[] }) { save({ id, ...t }); apply({ id, ...t }) },
  }
}
export type Catalog = ReturnType<typeof makeCatalog>
const list = (s?: string | null) => s ? s.split('|').filter(Boolean) : []
export const readQuery = (q: Record<string, string | undefined>): Query => ({ q: q.q, type: q.type, cuisine: q.cuisine, diet: q.diet as Diet | undefined, noPork: q.noPork === '1', allergies: list(q.allergies) as Allergen[], dislikes: list(q.dislikes), french: q.french === '1', page: Number(q.page) || 0 })
export const readDrinks = (q: Record<string, string | undefined>): DrinkQuery => ({ q: q.q, alcohol: q.alcohol === '1', allergies: list(q.allergies), page: Number(q.page) || 0 })
