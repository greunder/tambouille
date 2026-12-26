import { expect, test } from 'vitest'
import { aliment, MATRICE, sauce } from '../core/aliments.ts'
import { incoherences } from '../core/coherence.ts'
import { depart, film } from '../core/film.ts'
import { INGREDIENTS } from '../core/ingredients.ts'
import { RECIPES } from '../data/recipes/index.ts'
const r = (id: string) => RECIPES.find(x => x.id === id)!, plans = (id: string, s: number) => film(r(id)).plans.get(s)!
test('chaque ingrédient a sa ligne dans la matrice, avec des couleurs valides', () => {
  expect([...INGREDIENTS.keys()].filter(k => !MATRICE.has(k))).toEqual([])
  for (const a of MATRICE.values()) expect([a.cru, a.cuit].every(c => /^#[0-9A-F]{6}$/i.test(c)), a.key).toBe(true)
})
test('aucune recette ne contredit la matrice', () => { expect(RECIPES.flatMap(x => incoherences(x).map(i => `${x.id} : ${i}`))).toEqual([]) })
test('les incohérences sont bien repérées', () => {
  const x = r('poulet-basquaise')
  expect(incoherences({ ...x, fridgeDays: 6, seasons: ['hiver'], steps: x.steps.map(s => ({ ...s, min: 1 })) }).join()).toMatch(/minutes?|min de cuisson.*|frigo/)
  expect(incoherences({ ...x, seasons: ['hiver'] })).toContain('hors saison : hiver')
  expect(incoherences({ ...x, lines: x.lines.filter(l => l.key !== 'poivron') })).toContain('poivron : cité dans une étape, absent de la liste')
})
test('un aliment passe du cru au cuit', () => {
  expect(plans('poulet-basquaise', 0)[0]!.keys).toEqual(['poivron', 'oignon', 'ail'])
  expect(plans('poulet-basquaise', 3)[0]!.keys).toContain('~cuisse de poulet désossée')
  expect(plans('boulettes-lentilles', 0)[0]!.pot.sort()).toEqual(['eau', 'lentille verte'])
})
test('« petits dés » ne désigne pas les petits pois', () => { expect(plans('riz-cantonais-vege', 1)[0]!.need.map(l => l.key)).toEqual(['carotte', 'oignon']) })
test('dans une cuisson, on ajoute avant de lancer le minuteur', () => { expect(depart(plans('soupe-pois-casses', 2))).toBe(1); expect(depart(plans('boulettes-lentilles', 0))).toBe(0) })
test('le catalogue retrouve la bonne ligne', () => { expect(['red onion', 'ziemniaki', 'coconut milk', 'lime', 'butternut squash', 'olive oil'].map(n => aliment(n)?.key)).toEqual(['oignon rouge', 'pomme de terre', 'lait de coco', 'citron vert', 'butternut', "huile d'olive"]) })
test('une sauce mélange ses couleurs, l’huile seule n’en est pas une', () => { const l = (k: string) => ({ a: MATRICE.get(k)!, cuit: true }); expect(sauce([l("huile d'olive")])).toBeNull(); expect(sauce([l('tomate concassée'), l('crème liquide')])).toMatch(/^#d/) })
test('un geste qui ne nomme pas son aliment est repéré', () => { const x = r('saumon-teriyaki'); expect(incoherences({ ...x, steps: x.steps.map(s => s.id === 1 ? { ...s, text: 'Râper le gingembre, puis le mélanger au soja et au miel. En napper le saumon.' } : s) }).join()).toMatch(/aliment à nommer/) })
test('le gingembre râpé reste râpé, l’eau de cuisson disparaît', () => { expect(plans('saumon-teriyaki', 1)[1]!.keys).toContain('gingembre*r'); expect(plans('saumon-teriyaki', 4)[0]!.pot).not.toContain('~eau') })
