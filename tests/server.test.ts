import { afterAll, expect, test } from 'vitest'
import { buildApp } from '../server/app.ts'
import { openDb } from '../server/db.ts'
import { loadCatalog } from '../server/catalog.ts'
import { importUrl, isPrivate, parseRecipe } from '../server/import-url.ts'
import { detectAllergens } from '../core/catalog.ts'
import { fromCatalog, parseIngredient } from '../core/adapt.ts'
import { canCook, schedule } from '../core/scheduler.ts'
const cat = loadCatalog(), app = buildApp(openDb(':memory:'), cat), h = { host: 'localhost:4747' }
afterAll(() => app.close())
test('version périmée : 409 avec la valeur actuelle', async () => {
  const put = (version: number, value: unknown) => app.inject({ method: 'PUT', url: '/api/state/fridge', headers: h, payload: { version, value } })
  expect((await put(0, [1])).json().version).toBe(1); const r = await put(0, [2]); expect(r.statusCode).toBe(409); expect(r.json().value).toEqual([1])
})
test('hôte inconnu, origine tierce et appareil sans code refusés', async () => {
  expect((await app.inject({ url: '/api/state', headers: { host: 'pirate.test' } })).statusCode).toBe(403)
  expect((await app.inject({ url: '/api/state', headers: { ...h, origin: 'https://pirate.test' } })).statusCode).toBe(403)
  expect((await app.inject({ url: '/api/state', headers: h, remoteAddress: '192.168.1.9' })).statusCode).toBe(401)
  expect((await app.inject({ url: '/api/lan', headers: h, remoteAddress: '192.168.1.9' })).statusCode).toBe(401)
})
test('sauvegarde étrangère refusée', async () => { expect((await app.inject({ method: 'POST', url: '/api/import-data', headers: h, payload: { a: 1 } })).statusCode).toBe(400) })
test('réseau local refusé à l’import', async () => { for (const i of ['127.0.0.1', '10.1.2.3', '::1', '::ffff:192.168.0.1', '169.254.169.254']) expect(isPrivate(i), i).toBe(true); expect(isPrivate('8.8.8.8')).toBe(false); await expect(importUrl('http://127.0.0.1/x')).rejects.toThrow(/réseau local/); await expect(importUrl('http://localhost:4747/')).rejects.toThrow(/réseau local/); await expect(importUrl('file:///etc/passwd')).rejects.toThrow(/http/) })
test('recette lue dans @graph, page sans recette refusée', () => {
  const r = parseRecipe(`<script type="application/ld+json">{"@graph":[{"@type":"WebPage"},{"@type":["Recipe"],"name":"P&acirc;tes","recipeYield":["6 parts"],"recipeIngredient":["200 g de p&#226;tes"],"recipeInstructions":[{"@type":"HowToSection","itemListElement":[{"text":"Cuire <b>10</b> min"}]}]}]}</script>`)
  expect(r).toEqual({ name: 'Pâtes', serves: 6, ingredients: ['200 g de pâtes'], steps: ['Cuire 10 min'] }); expect(() => parseRecipe('<p>rien</p>')).toThrow(/Aucune recette/)
})
test('ingrédients', () => {
  expect(parseIngredient('200 g de farine')).toEqual({ key: 'farine', qty: 200, unit: 'g' }); expect(parseIngredient('1 ½ c. à soupe d’huile')).toEqual({ key: 'huile', qty: 22.5, unit: 'ml' })
  expect(parseIngredient('2 gousses d’ail')).toMatchObject({ qty: 2, unit: 'pcs' }); expect(parseIngredient('1 pound (500g) spaghetti').unit).toBe('g'); expect(parseIngredient('Sel')).toEqual({ key: 'sel', qty: null, unit: 'pcs' })
})
test('allergènes détectés sans déclaration, pièges évités', () => {
  expect(detectAllergens(['Peanut butter'])).toEqual(['arachide']); expect(detectAllergens(['lait de coco'])).toEqual([]); expect(detectAllergens(['noix de muscade'])).toEqual([]); expect(detectAllergens(['Farine de blé', 'œufs', 'śmietana', 'migdały'])).toEqual(expect.arrayContaining(['gluten', 'oeuf', 'lait', 'fruits_a_coque'])); expect(detectAllergens(['sera białego', 'jajka', 'masła'])).toEqual(expect.arrayContaining(['lait', 'oeuf']))
})
test('catalogue : filtres stricts et recettes planifiables', () => {
  expect(cat.size).toBeGreaterThan(3000); expect(cat.search({ allergies: ['lait'], type: 'salé' }).total).toBeLessThan(cat.search({ type: 'salé' }).total)
  let n = 0; for (let p = 0; p < 8; p++) for (const i of cat.search({ allergies: ['oeuf'], diet: 'vegetarien', page: p }).items) { const r = cat.get(i.id)!; expect(r.allergens).not.toContain('oeuf'); const x = fromCatalog(r); if (canCook(x, { hobs: 1, oven: true })) { schedule([{ recipe: x, factor: 1 }], { hobs: 1, oven: true }); n++ } }
  expect(n).toBeGreaterThan(200)
})
