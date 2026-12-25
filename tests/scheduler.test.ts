import { expect, test } from 'vitest'
import { RECIPES } from '../data/recipes/index.ts'
import { schedule, type Schedule } from '../core/scheduler.ts'
import { rng, shuffle } from '../core/text.ts'
function check(s: Schedule, hobs: number) {
  for (const t of s.tasks) for (const a of t.after) expect(s.tasks.find(x => x.key === a)!.end).toBeLessThanOrEqual(t.start)
  for (let m = 0; m < s.total; m++) {
    const on = s.tasks.filter(t => t.start <= m && m < t.end), oven = on.filter(t => t.res === 'four')
    expect(on.filter(t => t.active).length).toBeLessThanOrEqual(1)
    expect(on.filter(t => t.res === 'plaque').length).toBeLessThanOrEqual(hobs)
    expect(oven.length).toBeLessThanOrEqual(2)
    if (oven.length) expect(Math.max(...oven.map(t => t.temp!)) - Math.min(...oven.map(t => t.temp!))).toBeLessThanOrEqual(10)
  }
}
test('chaque recette seule, avec une seule plaque', () => { for (const recipe of RECIPES) { const s = schedule([{ recipe, factor: 1 }], { hobs: 1, oven: true }); expect(s.tasks.length).toBe(recipe.steps.length); check(s, 1) } })
test('120 sessions de 4 plats, de 1 à 4 plaques', () => { const r = rng(1); for (let i = 0; i < 120; i++) { const hobs = 1 + i % 4; check(schedule(shuffle(RECIPES, r).slice(0, 4).map(recipe => ({ recipe, factor: 1.5 })), { hobs, oven: true }, 4), hobs) } })
test('la session fusionnée est plus courte que les recettes à la suite', () => { const s = schedule(RECIPES.slice(0, 4).map(recipe => ({ recipe, factor: 1 })), { hobs: 3, oven: true }); expect(s.total).toBeLessThan(s.sequential * 0.8) })
test('sans four, une recette au four est refusée clairement', () => { expect(() => schedule([{ recipe: RECIPES.find(r => r.id === 'ratatouille')!, factor: 1 }], { hobs: 2, oven: false })).toThrow(/plaques et le four/) })
