import type { Profile, Recipe, Season } from './types.ts'
import { norm, rng, shuffle } from './text.ts'
import { canCook, schedule } from './scheduler.ts'
export interface MenuDish { recipeId: string; meals: number; locked: boolean }
export interface Slot { day: number; moment: 'midi' | 'soir' | 'repas'; recipeId: string; frozen: boolean; tooLate: boolean }
export interface Menu { dishes: MenuDish[]; warnings: string[]; createdAt: string }
export const seasonOf = (d = new Date()): Season => { const m = d.getMonth(); return m < 2 || m === 11 ? 'hiver' : m < 5 ? 'printemps' : m < 8 ? 'ete' : 'automne' }
const RANK = { vegan: 0, vegetarien: 1, pescetarien: 2, omnivore: 3 }
/** Raisons pour lesquelles une recette ne convient pas ; liste vide si elle convient. */
export function refusals(r: Recipe, p: Profile): string[] {
  const why: string[] = []
  const al = r.allergens.filter(a => p.allergies.includes(a))
  if (al.length) why.push('allergie')
  if (RANK[r.diet] > RANK[p.diet]) why.push('régime')
  if (p.noPork && r.pork) why.push('porc')
  if (p.dislikes.some(d => d.trim() && [r.name, ...r.lines.map(l => l.key)].some(k => matches(k, d)))) why.push('aliment refusé')
  if (!canCook(r, p)) why.push(p.oven ? 'plaques' : 'four')
  if (r.blender && !p.blender) why.push('mixeur')
  return why
}
/** « champignons » trouve « champignon », mais « ail » ne trouve pas « volaille ». */
export function matches(text: string, word: string): boolean {
  const st = (s: string) => norm(s).split(/[^a-z0-9]+/).filter(Boolean).map(w => w.replace(/(?<=\w{3})[sx]$/, ''))
  const t = st(text), w = st(word)
  return w.length > 0 && t.some((_, i) => w.every((x, j) => t[i + j] === x))
}
export const factor = (r: Recipe, meals: number, people: number) => meals * people / r.serves
export const dishCount = (meals: number) => meals <= 3 ? Math.min(2, meals) : meals <= 6 ? 3 : meals <= 10 ? 4 : 5
const spread = (meals: number, n: number) => Array.from({ length: n }, (_, i) => Math.floor(meals / n) + (i < meals % n ? 1 : 0))

export function generateMenu(p: Profile, recipes: Recipe[], o: { seed: number; season?: Season; locked?: string[]; avoid?: string[]; recent?: string[]; tries?: number; now?: Date }): Menu {
  const r = rng(o.seed), season = o.season ?? seasonOf(o.now), ok = recipes.filter(x => !x.approx && !refusals(x, p).length)
  const locked = (o.locked ?? []).filter(id => recipes.some(x => x.id === id)), warnings: string[] = []
  const want = Math.max(dishCount(p.meals), locked.length)
  let pool = ok.filter(x => x.seasons.includes(season) && !locked.includes(x.id) && !(o.avoid ?? []).includes(x.id))
  if (pool.length + locked.length < want) pool = ok.filter(x => !locked.includes(x.id) && !(o.avoid ?? []).includes(x.id))
  if (pool.length + locked.length < want) pool = ok.filter(x => !locked.includes(x.id))
  if (pool.length + locked.length < want) warnings.push(`Seulement ${pool.length + locked.length} recettes de l’app respectent ton profil. Aucune règle n’a été assouplie ; ajoute des plats depuis le catalogue après vérification.`)
  const byId = new Map(recipes.map(x => [x.id, x]))
  let best: { ids: string[]; score: number; total: number; cost: number } | null = null
  for (let i = 0; i < (o.tries ?? 60); i++) {
    const ids = [...locked, ...shuffle(pool, r).slice(0, want - locked.length).map(x => x.id)], rs = ids.map(id => byId.get(id)!)
    if (!rs.length) break
    const share = spread(p.meals, rs.length), total = schedule(rs.map((x, k) => ({ recipe: x, factor: factor(x, share[k]!, p.people) })), p, 1).total
    const cost = rs.reduce((s, x, k) => s + x.costPerServing * share[k]! * p.people, 0)
    const ings = rs.map(x => new Set(x.lines.map(l => l.key))), shared = [...new Set(rs.flatMap(x => x.lines.map(l => l.key)))].filter(k => ings.filter(s => s.has(k)).length > 1).length
    const uniq = <K,>(f: (x: Recipe) => K) => new Set(rs.map(f)).size
    let score = shared * 0.6 + uniq(x => x.cuisine) * 2 + uniq(x => x.diet) - Math.max(0, total - p.sessionMin) * 0.25 - total * 0.01
    score -= rs.filter(x => o.recent?.includes(x.id)).length * 3
    score -= Math.max(0, rs.filter(x => x.tags.includes('soupe')).length - 1) * 4
    if (p.budget !== null) score -= Math.max(0, cost - p.budget) * 1.5
    score -= planWeek(rs.map((x, k) => ({ recipeId: x.id, meals: share[k]!, locked: false })), byId, p).filter(s => s.tooLate).length * 12
    if (!best || score > best.score) best = { ids, score, total, cost }
  }
  const ids = best?.ids ?? [], share = spread(p.meals, Math.max(1, ids.length))
  if (best && best.total > p.sessionMin) warnings.push('La session dépasse le temps que tu t’es fixé. Remplace un plat long ou réduis le nombre de repas.')
  if (best && p.budget !== null && best.cost > p.budget) warnings.push('Le coût estimé dépasse ton budget.')
  return { dishes: ids.map((recipeId, i) => ({ recipeId, meals: share[i]!, locked: locked.includes(recipeId) })), warnings, createdAt: (o.now ?? new Date()).toISOString() }
}
/** Jour 0 : la session. Les plats fragiles passent d'abord ; ce qui dépasse la durée au frigo part au congélateur. */
export function planWeek(dishes: MenuDish[], byId: Map<string, Pick<Recipe, 'fridgeDays' | 'freezeMonths'>>, p: Pick<Profile, 'mealsPerDay' | 'freezer'>): Slot[] {
  const left = new Map(dishes.map(d => [d.recipeId, d.meals])), out: Slot[] = [], n = dishes.reduce((s, d) => s + d.meals, 0)
  let last = ''
  for (let i = 0; i < n; i++) {
    const day = Math.floor(i / p.mealsPerDay) + 1
    const cand = [...left].filter(([, m]) => m > 0).map(([id, m]) => { const r = byId.get(id)!, can = p.freezer && r.freezeMonths > 0
      // Marge avant que la dernière part ne devienne trop vieille.
      return { id, r, can, late: day > r.fridgeDays, slack: r.fridgeDays - day - m / p.mealsPerDay } })
    cand.sort((a, b) => Number(a.late && !a.can) - Number(b.late && !b.can) || Number(a.can) - Number(b.can) || Number(a.id === last) - Number(b.id === last) || a.slack - b.slack || left.get(b.id)! - left.get(a.id)!)
    const c = cand[0]!
    left.set(c.id, left.get(c.id)! - 1); last = c.id
    out.push({ day, moment: p.mealsPerDay === 2 ? (i % 2 ? 'soir' : 'midi') : 'repas', recipeId: c.id, frozen: c.late && c.can, tooLate: c.late && !c.can })
  }
  return out
}
