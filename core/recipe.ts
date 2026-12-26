import { INGREDIENTS, lineCost } from './ingredients.ts'
import { saisonsDe } from './aliments.ts'
import type { Allergen, Diet, Line, Recipe, Season, Step } from './types.ts'

/** « 500 g carotte (en rondelles); 2 oignon; sel » */
export function parseLines(src: string): Line[] {
  return src.split(';').map(s => s.trim()).filter(Boolean).map(s => {
    const m = s.match(/^(?:(\d+(?:\.\d+)?)\s*(?:(g|ml)\s+)?)?(.+?)(?:\s*\((.+)\))?$/)!
    const key = m[3]!, ing = INGREDIENTS.get(key)
    if (!ing) throw new Error(`Ingrédient inconnu : ${key}`)
    const unit = (m[2] ?? 'pcs') as Line['unit']
    if (m[1] && unit !== ing.unit) throw new Error(`Unité ${unit} au lieu de ${ing.unit} : ${key}`)
    return { key, qty: m[1] ? Number(m[1]) : null, unit: ing.unit, ...(m[4] ? { note: m[4] } : {}) }
  })
}
/** « A10 | texte », « P25 four@200 | texte », « P12 plaque <0,2 | texte », « <- » : aucune dépendance. A = mains occupées, P = ça cuit tout seul. */
export function parseSteps(src: string): Step[] {
  return src.trim().split('\n').map((l, id) => {
    const m = l.trim().match(/^([AP])(\d+)(?:\s+(plaque|four)(?:@(\d+))?)?(?:\s+<([\d,-]+))?\s*\|\s*(.+)$/)
    if (!m) throw new Error(`Étape illisible : ${l}`)
    const after = m[5] === undefined ? (id ? [id - 1] : []) : m[5] === '-' ? [] : m[5].split(',').map(Number)
    return { id, active: m[1] === 'A', min: Number(m[2]), ...(m[3] ? { res: m[3] as 'plaque' | 'four' } : {}), ...(m[4] ? { temp: Number(m[4]) } : {}), after, text: m[6]! }
  })
}
export function derive(lines: Line[]) {
  const ings = lines.map(l => INGREDIENTS.get(l.key)!), kinds = new Set(ings.map(i => i.kind))
  const diet: Diet = kinds.has('b') || kinds.has('k') ? 'omnivore' : kinds.has('p') ? 'pescetarien' : kinds.has('l') || kinds.has('o') || kinds.has('m') ? 'vegetarien' : 'vegan'
  // La pâte de curry et le pesto contiennent souvent du poisson ou de la présure.
  const fishy = lines.some(l => l.key === 'pâte de curry rouge') && (diet === 'vegan' || diet === 'vegetarien')
  return { allergens: [...new Set(ings.flatMap(i => i.allergens))] as Allergen[], diet: fishy ? 'pescetarien' as Diet : diet, pork: kinds.has('k'), cost: lines.reduce((s, l) => s + lineCost(l.key, l.qty), 0) }
}
export interface Raw { id: string; name: string; desc: string; cuisine: string; serves?: number; ing: string; steps: string; seasons?: Season[]; fridge?: number; freeze?: number; reheat: string; tags?: string[]; blender?: boolean }
const ALL: Season[] = ['printemps','ete','automne','hiver']
/** Saisons annoncées, réduites à celles où tous les produits frais sont au marché. */
const marche = (s: Season[], lines: Line[]) => { const ok = saisonsDe(lines.map(l => l.key)), x = s.filter(q => ok.includes(q)); return x.length ? x : s }
export function make(r: Raw): Recipe {
  try {
    const lines = parseLines(r.ing), d = derive(lines), serves = r.serves ?? 4
    return { id: r.id, name: r.name, desc: r.desc, cuisine: r.cuisine, serves, lines, steps: parseSteps(r.steps), seasons: marche(r.seasons ?? ALL, lines), fridgeDays: r.fridge ?? 3, freezeMonths: r.freeze ?? 0, reheat: r.reheat, tags: r.tags ?? [], ...(r.blender ? { blender: true } : {}), allergens: d.allergens, diet: d.diet, pork: d.pork, costPerServing: d.cost / serves }
  } catch (e) { throw new Error(`${r.id} : ${(e as Error).message}`) }
}
