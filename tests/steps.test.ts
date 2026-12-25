import { counted } from '../core/text.ts'
import { expect, test } from 'vitest'
import { RECIPES } from '../data/recipes/index.ts'
import { gestures, stepLines } from '../core/steps.ts'
test('chaque ingrédient apparaît dans une étape, une seule fois', () => { for (const r of RECIPES) { const all = [...stepLines(r).values()].flat(); expect(new Set(all).size, r.id).toBe(all.length); expect(r.lines.filter(l => !all.includes(l)).map(l => l.key), r.id).toEqual([]) } })
test('un geste par phrase', () => { expect(gestures('Émincer les oignons. Rincer 1,5 l d’eau. Écraser.')).toEqual(['Émincer les oignons.', 'Rincer 1,5 l d’eau.', 'Écraser.']) })
import { scaleText } from '../core/steps.ts'
test('les quantités du texte suivent les parts', () => { expect(scaleText('Verser 400 ml d’eau. Couper en morceaux de 2 cm. Former 20 boulettes.', .5)).toBe('Verser 200 ml d’eau. Couper en morceaux de 2 cm. Former 10 boulettes.'); expect(scaleText('Ajouter 1,5 l d’eau à 180 °C.', 2)).toBe('Ajouter 3 l d’eau à 180 °C.') })
import { mentioned, sceneOf } from '../core/scenes.ts'
test('accorde les quantités et découpe un geste par écran', () => {
  expect([counted('oignon', '2'), counted('oignon', '1'), counted('citron vert', '3'), counted('poireau', '2'), counted('riz', '300 g'), counted('ail', '3 gousses')]).toEqual(['oignons', 'oignon', 'citrons verts', 'poireaux', 'riz', 'ail'])
  expect(gestures('Émincer les oignons, hacher l’ail.')).toEqual(['Émincer les oignons.', 'Hacher l’ail.'])
  expect(gestures('Ajouter lentilles, concentré, thym et poivre.')).toHaveLength(1)
  expect(gestures('Hors du feu, incorporer le fromage.')).toHaveLength(1)
})
test('le premier geste choisit la scène', () => {
  const g = (t: string, res?: 'plaque' | 'four', active = true) => sceneOf(t, { active, ...(res ? { res } : {}) })
  expect([g('Émincer les oignons, hacher l’ail.'), g('Faire revenir oignons dans l’huile, puis ajouter le curry.', 'plaque'), g('Verser lentilles et tomates.', 'plaque'), g('Saler.'), g('Rincer les lentilles.'), g('Mixer avec le lait de coco.'), g('Laisser mijoter.', 'plaque', false), g('Gratiner.', 'four', false), g('Laisser reposer.', undefined, false), g('Former 20 boulettes.'), g('Chop the onion.')]).toEqual(['couper', 'revenir', 'verser', 'saler', 'rincer', 'mixer', 'mijoter', 'four', 'reposer', 'former', 'couper'])
  expect(mentioned('Émincer les oignons et l’ail.', RECIPES[0]!.lines)).toEqual(['oignon', 'ail'])
})
