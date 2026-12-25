import { expect, test } from 'vitest'
import { RECIPES } from '../data/recipes/index.ts'
import { generateMenu, matches, planWeek, refusals } from '../core/menu.ts'
import { buildShopping } from '../core/shopping.ts'
import { ALLERGENS, DEFAULT_PROFILE, type Profile } from '../core/types.ts'
const P = (o: Partial<Profile>): Profile => ({ ...DEFAULT_PROFILE, ...o }), by = new Map(RECIPES.map(r => [r.id, r]))
test('aucun allergène déclaré ni régime enfreint, sur 200 menus', () => {
  for (let seed = 0; seed < 200; seed++) {
    const p = P({ allergies: [ALLERGENS[seed % 14]!, ALLERGENS[(seed * 5 + 3) % 14]!], diet: (['omnivore', 'vegetarien', 'vegan', 'pescetarien'] as const)[seed % 4]! })
    for (const d of generateMenu(p, RECIPES, { seed, tries: 6 }).dishes) expect(refusals(by.get(d.recipeId)!, p)).toEqual([])
  }
})
test('plats verrouillés gardés et total de repas exact', () => { const m = generateMenu(P({ meals: 9 }), RECIPES, { seed: 3, locked: ['bolognaise'], tries: 10 }); expect(m.dishes[0]).toMatchObject({ recipeId: 'bolognaise', locked: true }); expect(m.dishes.reduce((s, d) => s + d.meals, 0)).toBe(9) })
test('profil trop strict : manque signalé, règles conservées', () => { const p = P({ diet: 'vegan', allergies: ['gluten', 'soja', 'celeri', 'sesame', 'moutarde', 'sulfites'], dislikes: ['tomate', 'oignon', 'ail'] }), m = generateMenu(p, RECIPES, { seed: 1 }); expect(m.warnings.join()).toMatch(/Aucune règle/); for (const d of m.dishes) expect(refusals(by.get(d.recipeId)!, p)).toEqual([]) })
test('sans four, aucun plat au four', () => { for (let seed = 0; seed < 30; seed++) for (const d of generateMenu(P({ oven: false }), RECIPES, { seed, tries: 4 }).dishes) expect(by.get(d.recipeId)!.steps.some(s => s.res === 'four')).toBe(false) })
test('semaine : rien au frigo au-delà de sa durée sans alerte', () => { for (let seed = 0; seed < 40; seed++) { const p = P({ meals: 10 }), m = generateMenu(p, RECIPES, { seed, tries: 6 }), w = planWeek(m.dishes, by, p); expect(w.length).toBe(10); for (const s of w) if (!s.frozen && !s.tooLate) expect(s.day).toBeLessThanOrEqual(by.get(s.recipeId)!.fridgeDays) } })
test('aliment refusé : mots entiers, pluriels compris', () => { expect(matches('champignon', 'Champignons')).toBe(true); expect(matches('volaille', 'ail')).toBe(false); expect(matches('huile d\'olive', 'olive')).toBe(true) })
test('courses : fusion, unités, placard', () => {
  const l = buildShopping([{ lines: [{ key: 'carotte', qty: 500, unit: 'g' }, { key: 'sel', qty: null, unit: 'g' }], factor: 1, from: 'A' }, { lines: [{ key: 'carotte', qty: 0.5, unit: 'kg' }, { key: 'oignon', qty: 1, unit: 'pcs' }], factor: 1.5, from: 'B' }], [{ key: 'carotte', qty: 250 }, { key: 'sel', qty: null }])
  expect(l.find(x => x.name === 'carotte')).toMatchObject({ qty: 1250, toBuy: 1000, covered: false, from: ['A', 'B'] })
  expect(l.find(x => x.name === 'oignon')!.toBuy).toBe(2); expect(l.find(x => x.name === 'sel')!.covered).toBe(true)
})
test('une recette du catalogue n’entre jamais seule dans le menu', () => { const all = RECIPES.map((r, i) => i % 2 ? { ...r, approx: true } : r), ap = new Set(all.filter(r => r.approx).map(r => r.id)); for (let seed = 0; seed < 40; seed++) for (const d of generateMenu(P({}), all, { seed, tries: 4 }).dishes) expect(ap.has(d.recipeId)).toBe(false) })
