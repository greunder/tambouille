import { useMemo } from 'react'
import { update, useS, byId, allRecipes, type State } from './store.ts'
import { factor, generateMenu, planWeek, refusals, type MenuDish } from '../core/menu.ts'
import { schedule, type Schedule } from '../core/scheduler.ts'
import { buildShopping } from '../core/shopping.ts'
import { aperoNeeds, barPantry } from '../core/apero.ts'
import { fromCatalog } from '../core/adapt.ts'
import type { CatalogRecipe } from '../core/catalog.ts'
import type { Recipe } from '../core/types.ts'
export function usePlan() {
  const s = useS()
  return useMemo(() => {
    const m = byId(s), dishes = (s.menu?.dishes ?? []).filter(d => m.has(d.recipeId)), items = dishes.map(d => ({ ...d, recipe: m.get(d.recipeId)!, factor: factor(m.get(d.recipeId)!, d.meals, s.profile.people), no: refusals(m.get(d.recipeId)!, s.profile) }))
    let sched: Schedule | null = null, error = ''
    try { if (items.length) sched = schedule(items, s.profile, 60) } catch (e) { error = (e as Error).message }
    const week = planWeek(dishes, m, s.profile), menuNeeds = items.map(i => ({ lines: i.recipe.lines, factor: i.factor, from: i.recipe.name }))
    const ap = s.apero.current?.inShopping ? s.apero.current : null
    const lines = buildShopping([...menuNeeds, ...(ap ? aperoNeeds(ap) : [])], [...s.pantry, ...(ap ? barPantry(s.apero.bar).filter(b => !s.pantry.some(p => p.key === b.key)) : [])])
    const menuCost = buildShopping(menuNeeds.filter((_, i) => items[i]!.recipe.costPerServing), s.pantry).reduce((a, l) => a + l.cost, 0)
    return { items, sched, error, week, lines, menuCost, cost: lines.reduce((a, l) => a + l.cost, 0), meals: dishes.reduce((a, d) => a + d.meals, 0), map: m, unpriced: items.some(i => i.recipe.approx) }
  }, [s.menu, s.profile, s.pantry, s.added, s.apero])
}
export type Plan = ReturnType<typeof usePlan>
export function newMenu(s: State) {
  const m0 = byId(s), keep = (s.menu?.dishes ?? []).filter(d => d.locked && m0.has(d.recipeId) && !refusals(m0.get(d.recipeId)!, s.profile).length), recent = [...s.history.sessions.slice(-2).flatMap(x => x.recipeIds), ...(s.menu?.dishes ?? []).map(d => d.recipeId)]
  const m = generateMenu(s.profile, allRecipes(s), { seed: crypto.getRandomValues(new Uint32Array(1))[0]!, locked: keep.map(d => d.recipeId), recent, tries: 120 })
  update('menu', () => m); update('shopping', () => ({ checked: {} }))
}
export const editMenu = (f: (d: MenuDish[]) => MenuDish[]) => update('menu', m => { const b = m ?? { dishes: [], warnings: [], createdAt: '' }; return { ...b, warnings: [], dishes: f(b.dishes) } })
export function addToMenu(r: Recipe, meals = 2) { if (r.approx) update('added', xs => xs.some(x => x.id === r.id) ? xs.map(x => x.id === r.id ? r : x) : [...xs, r]); editMenu(ds => ds.some(d => d.recipeId === r.id) ? ds : [...ds, { recipeId: r.id, meals, locked: true }]) }
export const catalogToRecipe = (c: CatalogRecipe) => fromCatalog(c)
