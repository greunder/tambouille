import { expect, test } from 'vitest'
import { RECIPES } from '../data/recipes/index.ts'
test('au moins 60 recettes, identifiants uniques, un tiers végétariennes', () => {
  expect(RECIPES.length).toBeGreaterThanOrEqual(60)
  expect(new Set(RECIPES.map(r => r.id)).size).toBe(RECIPES.length)
  expect(RECIPES.filter(r => r.diet === 'vegetarien' || r.diet === 'vegan').length * 3).toBeGreaterThanOrEqual(RECIPES.length)
})
test('étapes : dépendances antérieures, four avec température', () => {
  for (const r of RECIPES) for (const s of r.steps) {
    expect(s.after.every(d => d < s.id), r.id).toBe(true)
    if (s.res === 'four') expect(s.temp, r.id).toBeGreaterThan(100)
  }
})
test('allergènes et régimes dérivés', () => {
  const g = (id: string) => RECIPES.find(r => r.id === id)!
  expect(g('tofu-cacahuete').allergens).toEqual(expect.arrayContaining(['soja', 'arachide', 'gluten']))
  expect(g('dahl-corail').diet).toBe('vegan')
  expect(g('curry-patate-douce').diet).toBe('pescetarien')
  expect(g('saucisse-lentilles').pork).toBe(true)
  expect(g('houmous-assiette').allergens).toContain('sesame')
})
test('coût par portion plausible', () => { for (const r of RECIPES) { expect(r.costPerServing, r.id).toBeGreaterThan(0.4); expect(r.costPerServing, r.id).toBeLessThan(6) } })
