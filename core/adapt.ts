import type { Line, Recipe, Step } from './types.ts'
import { catalogAllergens, catalogDiet, type CatalogRecipe } from './catalog.ts'
import { norm } from './text.ts'
import { canonical } from './ingredients.ts'
const UN: Record<string, [string, number]> = { g:['g',1], gr:['g',1], gramme:['g',1], grammes:['g',1], kg:['g',1000], mg:['g',.001], ml:['ml',1], cl:['ml',10], dl:['ml',100], l:['ml',1000], litre:['ml',1000], litres:['ml',1000], 'c. a soupe':['ml',15], 'cuillere a soupe':['ml',15], 'cuilleres a soupe':['ml',15], 'cuil. a soupe':['ml',15], cas:['ml',15], 'c. a cafe':['ml',5], 'cuillere a cafe':['ml',5], 'cuilleres a cafe':['ml',5], 'cuil. a cafe':['ml',5], cac:['ml',5], tsp:['ml',5], teaspoon:['ml',5], teaspoons:['ml',5], tbsp:['ml',15], tablespoon:['ml',15], tablespoons:['ml',15], cup:['ml',240], cups:['ml',240], oz:['g',28.35], ounce:['g',28.35], ounces:['g',28.35], lb:['g',453.6], pound:['g',453.6], pounds:['g',453.6] }
const VF: Record<string, number> = { '½': .5, '¼': .25, '¾': .75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': .125 }
/** « 200 g de farine », « 1 ½ c. à soupe d'huile », « 2 oignons » */
export function parseIngredient(src: string): Line {
  const s = src.replace(/\s+/g, ' ').replace(/^[-•*]\s*/, '').trim()
  const m = s.match(/^(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)|^(\d+(?:[.,]\d+)?)?\s*([½¼¾⅓⅔⅛])|^(\d+(?:[.,]\d+)?)/)
  if (!m) return { key: canonical(s), qty: null, unit: 'pcs' }
  let q = m[3] ? Number(m[1] ?? 0) + Number(m[2]) / Number(m[3]) : m[5] ? Number((m[4] ?? '0').replace(',', '.')) + VF[m[5]]! : Number(m[6]!.replace(',', '.'))
  let rest = s.slice(m[0].length).replace(/^\s*(?:-|–|à|to)\s*\d+(?:[.,]\d+)?/, '').trim(), unit = 'pcs'
  const n = norm(rest)
  const u = Object.keys(UN).sort((a, b) => b.length - a.length).find(k => n === k || n.startsWith(k) && /^[\s.(]/.test(n.slice(k.length)))
  if (u) { rest = rest.slice(u.length).replace(/^\.?\s*/, ''); unit = UN[u]![0]; q *= UN[u]![1] }
  rest = rest.replace(/^(?:de la |de l['’]|du |des |de |d['’]|of )/i, '').trim()
  return { key: canonical(rest || s), qty: Number.isFinite(q) ? Math.round(q * 100) / 100 : null, unit }
}
const OVEN = /\boven|\bbak(e|ing)\b|\broast|\bfour\b|enfourn|piekarnik|\bpiec\b|\bpiecz/, HOB = /boil|simmer|\bfry|saut|skillet|saucepan|\bpan\b|stew|melt|bouill|mijot|casserole|poele|revenir|fondre|gotow|gotuj|smaz|dusi|patel/
export function minutesIn(t: string): number {
  let max = 0
  for (const m of norm(t).matchAll(/(\d+(?:[.,]\d+)?)(?:\s*(?:-|–|a|to|do)\s*(\d+(?:[.,]\d+)?))?\s*(h\b|hours?|heures?|godzin\w*|min\w*)/g)) { const v = Number((m[2] ?? m[1])!.replace(',', '.')); max = Math.max(max, /^m/.test(m[3]!) ? v : v * 60) }
  return Math.min(max, 480)
}
/** Étapes estimées à partir du texte, toujours dans l'ordre. */
export function guessSteps(texts: string[]): Step[] {
  return texts.map((text, id): Step => {
    const n = norm(text), m = minutesIn(text), passive = m >= 8, oven = passive && OVEN.test(n), hob = !oven && HOB.test(n)
    const c = n.match(/(\d{2,3})\s*(?:°|º|degres|degrees|stopni)?\s*c\b/), f = n.match(/(\d{3})\s*(?:°|º|degrees)?\s*f\b/)
    const temp = c ? Number(c[1]) : f ? Math.round((Number(f[1]) - 32) / 1.8 / 5) * 5 : 180
    return { id, text, min: passive ? Math.round(m) : Math.max(3, Math.round(m) || Math.min(10, 3 + Math.round(text.length / 60))), active: !passive, ...(oven ? { res: 'four' as const, temp } : hob ? { res: 'plaque' as const } : {}), after: id ? [id - 1] : [] }
  })
}
const LONG = /brais|simmer|stew|bak(e|ing)|roast|slow|until tender|soft|chill|cool|refrigerat|\brise\b|rest\b|marinat|soak|cook|mijot|cuire|cuisson|repos|refroid|dus(i|z)|gotuj|piecz|odstaw|marynu/
/** La durée totale connue dépasse celle des étapes : le reste va à la cuisson la plus probable. */
export function stretch(steps: Step[], total: number): Step[] {
  const gap = Math.min(480, total) - steps.reduce((a, s) => a + s.min, 0); if (gap < 8 || !steps.length) return steps
  const at = steps.find(s => !s.active) ?? steps.find(s => LONG.test(norm(s.text))) ?? steps[steps.length - 1]!, n = norm(at.text)
  return steps.map(s => s.id !== at.id ? s : { ...s, min: s.min + gap, active: false, ...(s.res ? {} : OVEN.test(n) ? { res: 'four' as const, temp: 180 } : /chill|cool|refrig|rise|rest\b|marin|soak|repos|refroid|odstaw/.test(n) ? {} : { res: 'plaque' as const }) })
}
const METRIC: Record<string, [string, number]> = { kg:['g',1000], l:['ml',1000], tsp:['ml',5], tbsp:['ml',15], g:['g',1], ml:['ml',1] }
export function fromCatalog(r: CatalogRecipe): Recipe {
  const d = catalogDiet(r)
  return { id: `cat-${r.id}`, name: r.name, desc: '', cuisine: r.cuisine, serves: Math.max(1, r.serves), lines: r.source === 'based.cooking' ? r.lines.map(l => parseIngredient(l.name)) : r.lines.map(l => { const u = METRIC[l.unit]; return { key: canonical(l.name), qty: l.qty === null ? null : l.qty * (u?.[1] ?? 1), unit: u?.[0] ?? 'pcs', ...(l.note ? { note: l.note } : {}) } }),
    steps: stretch(guessSteps(r.steps), r.cook === null ? 0 : (r.prep ?? 0) + r.cook), seasons: ['printemps','ete','automne','hiver'], fridgeDays: 2, freezeMonths: 0, reheat: 'Réchauffe jusqu’à ce que le plat soit fumant à cœur.', tags: [], allergens: catalogAllergens(r), ...d, costPerServing: 0, approx: true, credit: r.credit, url: r.url, license: r.license, machine: r.machine }
}
export function fromUser(o: { name: string; serves: number; ingredients: string[]; steps: string[]; url?: string }, id: string): Recipe {
  const lines = o.ingredients.map(parseIngredient)
  const c: CatalogRecipe = { id, source: 'perso', lang: 'fr', name: o.name, type: 'main', cuisine: 'perso', serves: o.serves, prep: null, cook: null, tags: [], declared: [], lines: o.ingredients.map(name => ({ name, qty: null, unit: '' })), steps: o.steps, stepsLang: 'fr', machine: false, credit: '', url: o.url ?? '', license: '' }
  return { ...fromCatalog(c), id: `moi-${id}`, lines, credit: o.url ? new URL(o.url).hostname : 'Ta recette' }
}
