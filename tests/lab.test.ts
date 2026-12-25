import { expect, test } from 'vitest'
import { RECIPES } from '../data/recipes/index.ts'
import { BASES } from '../data/secours.ts'
import { closest, mystery, spin, useUp, weekKey } from '../core/lab.ts'
import { badges, EMPTY, totals } from '../core/progress.ts'
import { refusals } from '../core/menu.ts'
import { DEFAULT_PROFILE as D } from '../core/types.ts'
import { rng } from '../core/text.ts'
test('chaque base existe et donne trois plats', () => { for (const b of BASES) { expect(RECIPES.some(r => r.id === b.recipeId), b.recipeId).toBe(true); expect(b.ideas.length).toBe(3) } })
test('roulette et mystère respectent le profil', () => { const p = { ...D, diet: 'vegan' as const, allergies: ['gluten' as const] }, r = rng(4); for (let i = 0; i < 40; i++) for (const x of closest(spin(RECIPES, p, r)!, RECIPES, p)) expect(refusals(x, p)).toEqual([]); const m = mystery(new Date(2026, 11, 25), RECIPES, p)!; expect(m.recipes.length).toBeGreaterThan(0); expect(m.recipes.every(x => !refusals(x, p).length)).toBe(true) })
test('semaine ISO', () => { expect(weekKey(new Date(2026, 11, 25))).toBe('2026-S52'); expect(weekKey(new Date(2027, 0, 1))).toBe('2026-S53') })
test('vide-frigo : ce qui périme passe devant', () => { const u = useUp([{ key: 'butternut', until: '2026-12-26' }, { key: 'pâtes' }], RECIPES, D, '2026-12-25'); expect(u[0]!.recipe.lines.some(l => l.key === 'butternut')).toBe(true); expect(u[0]!.urgent).toBe(1) })
test('progrès jamais négatifs, badge gagné', () => { const h = { ...EMPTY, sessions: [{ at: 0, portions: 1, meals: 1, minutes: 300, cost: 50, recipeIds: ['a'], vegan: 0 }] }; expect(totals(h, D)).toMatchObject({ savedMin: 0, savedEur: 0 }); expect(badges(h, D).find(b => b.id === 'premiere')!.won).toBe(true) })
