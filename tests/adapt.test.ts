import { expect, test } from 'vitest'
import { fromCatalog, fromUser, stretch, guessSteps } from '../core/adapt.ts'
import { loadCatalog } from '../server/catalog.ts'
import { totals, EMPTY } from '../core/progress.ts'
import { schedule } from '../core/scheduler.ts'
import { DEFAULT_PROFILE as D } from '../core/types.ts'
const sum = (s: { min: number }[]) => s.reduce((a, x) => a + x.min, 0)
test('la durée totale connue est respectée', () => { const s = stretch(guessSteps(['Chop the onion.', 'Braise the lamb until tender.']), 105); expect(sum(s)).toBe(105); expect(s[1]).toMatchObject({ active: false, res: 'plaque' }) })
test('tout le catalogue se convertit et se planifie', () => { const c = loadCatalog(); let page = 0, n = 0, more = true; while (more && page < 200) { const r = c.search({ q: '', type: '', cuisine: '', diet: 'omnivore', noPork: false, allergies: [], dislikes: [], french: false, page: page++ } as never) as { items: { id: string }[]; more: boolean }; more = r.more; for (const h of r.items) { const src = c.get(h.id)!, x = fromCatalog(src); n++; expect(x.steps.length, h.id).toBeGreaterThan(0); expect(sum(x.steps)).toBeGreaterThanOrEqual(src.cook === null ? 0 : Math.min(480, (src.prep ?? 0) + src.cook) - 8); if (n % 25 === 0) expect(schedule([{ recipe: x, factor: 1 }], { hobs: 4, oven: true }, 2).total).toBeGreaterThan(0) } } expect(n).toBeGreaterThan(3000) }, 60000)
test('recette perso', () => { const r = fromUser({ name: 'Riz', serves: 2, ingredients: ['200 g de riz'], steps: ['Cuire le riz 12 min'] }, 'x'); expect(r.lines[0]).toMatchObject({ key: 'riz', qty: 200, unit: 'g' }); expect(r.steps[0]!.min).toBe(12); expect(r.approx).toBe(true) })
test('un plat sans prix ne gonfle pas les économies', () => { expect(totals({ ...EMPTY, sessions: [{ at: 0, portions: 4, meals: 2, minutes: 10, cost: 0, priced: 0, recipeIds: [], vegan: 0 }] }, D).savedEur).toBe(0) })
import { canonical } from '../core/ingredients.ts'
test('mêmes ingrédients, même ligne', () => { expect(canonical('citrons')).toBe('citron'); expect(canonical('Poivre noir')).toBe('poivre'); expect(canonical('pommes de terre')).toBe('pomme de terre'); expect(canonical('leg of lamb')).toBe('leg of lamb') })
