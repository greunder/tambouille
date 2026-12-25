import type { Profile } from './types.ts'
import { INGREDIENTS } from './ingredients.ts'
import { derive } from './recipe.ts'
import { matches } from './menu.ts'
import { rng, shuffle } from './text.ts'
import type { Need, PantryItem } from './shopping.ts'
import { COCKTAILS, type Cocktail, type Mood } from '../data/cocktails.ts'
import { BITES, type Bite } from '../data/bouchees.ts'
export interface Apero { guests: number; mood: Mood | null; alcohol: 0 | 1 | 2; cocktails: string[]; soft: string; bites: string[]; inShopping?: boolean; seed: number }
const RANK = { vegan: 0, vegetarien: 1, pescetarien: 2, omnivore: 3 }
const byId = <T extends { id: string }>(xs: T[]) => new Map(xs.map(x => [x.id, x]))
export const COCKTAIL = byId(COCKTAILS), BITE = byId(BITES)
type P = Pick<Profile, 'allergies' | 'diet' | 'noPork' | 'dislikes' | 'oven' | 'blender' | 'alcohol'>
const fine = (x: { name: string; lines: Cocktail['lines'] }, p: P) => { const d = derive(x.lines); return !d.allergens.some(a => p.allergies.includes(a)) && RANK[d.diet] <= RANK[p.diet] && !(p.noPork && d.pork) && !p.dislikes.some(w => w.trim() && [x.name, ...x.lines.map(l => l.key)].some(k => matches(k, w))) }
export const okCocktail = (c: Cocktail, p: P, max: number) => c.alcohol <= (p.alcohol ? max : 0) && fine(c, p)
export const okBite = (b: Bite, p: P) => fine(b, p) && (!b.oven || p.oven) && (!b.blender || p.blender)
const bottles = (c: Cocktail) => c.lines.filter(l => INGREDIENTS.get(l.key)!.aisle === 'Boissons' || /^sirop/.test(l.key)).map(l => l.key)
/** Bouteilles manquantes ; le frais et les glaçons s'achètent de toute façon. */
export const missing = (c: Cocktail, bar: string[]) => bottles(c).filter(k => !bar.includes(k))
export const BAR = [...new Set(COCKTAILS.flatMap(bottles))].sort((a, b) => a.localeCompare(b, 'fr'))
export function barStatus(cs: Cocktail[], bar: string[]) { return { now: cs.filter(c => !missing(c, bar).length), almost: cs.filter(c => missing(c, bar).length === 1).map(c => ({ cocktail: c, lacks: missing(c, bar)[0]! })) } }
export function suggestApero(o: { guests: number; mood: Mood | null; alcohol: 0 | 1 | 2; bar: string[]; seed: number }, p: P): Apero {
  const r = rng(o.seed), score = (c: Cocktail) => (o.mood === c.mood ? 4 : 0) - missing(c, o.bar).length + (o.alcohol && p.alcohol && c.alcohol ? 2 : 0)
  const pool = shuffle(COCKTAILS.filter(c => okCocktail(c, p, o.alcohol)), r).sort((a, b) => score(b) - score(a)), softs = pool.filter(c => c.alcohol === 0)
  const soft = softs[0]?.id ?? '', cocktails = pool.filter(c => c.id !== soft).slice(0, 2).map(c => c.id)
  // Un seul plat au four par défaut, et si possible des moments de préparation différents.
  const bites: Bite[] = []; for (const b of shuffle(BITES.filter(b => okBite(b, p)), r).sort((a, b) => Number(!!a.oven) - Number(!!b.oven) || 0)) { if (bites.length === 3) break; if (!bites.some(x => x.when === b.when)) bites.push(b) }
  for (const b of shuffle(BITES.filter(b => okBite(b, p)), r)) { if (bites.length === 3) break; if (!bites.includes(b)) bites.push(b) }
  return { guests: o.guests, mood: o.mood, alcohol: p.alcohol ? o.alcohol : 0, cocktails, soft, bites: bites.map(b => b.id), seed: o.seed }
}
/** Deux verres par personne, répartis entre les boissons proposées. */
export const glasses = (a: Apero) => { const n = [...a.cocktails, a.soft].filter(Boolean).length; return n ? Math.ceil(a.guests * 2 / n) : 0 }
export function aperoNeeds(a: Apero): Need[] {
  return [...[...a.cocktails, a.soft].flatMap(id => { const c = COCKTAIL.get(id); return c ? [{ lines: c.lines, factor: glasses(a), from: c.name }] : [] }), ...a.bites.flatMap(id => { const b = BITE.get(id); return b ? [{ lines: b.lines, factor: a.guests / 6, from: b.name }] : [] })]
}
export const barPantry = (bar: string[]): PantryItem[] => bar.map(key => ({ key, qty: null }))
export function countdown(a: Apero): { when: string; what: string[] }[] {
  const bs = a.bites.map(id => BITE.get(id)!).filter(Boolean), cs = [...a.cocktails, a.soft].map(id => COCKTAIL.get(id)!).filter(Boolean)
  return [{ when: 'La veille', what: [...bs.filter(b => b.when === 'veille').map(b => b.name), ...cs.flatMap(c => c.ahead ? [`${c.name} : ${c.ahead}`] : []), 'Mets les bouteilles au frais et vérifie les glaçons.'] }, { when: 'Une heure avant', what: [...bs.filter(b => b.when === '1 h avant').map(b => b.name), 'Sors les verres, coupe les agrumes et prépare une carafe d’eau.'] }, { when: 'Au dernier moment', what: [...bs.filter(b => b.when === 'dernier moment').map(b => b.name), 'Ajoute glaçons, bulles et herbes.'] }]
}
