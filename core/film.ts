import type { Line, Recipe } from './types.ts'
import { aliment, type Aliment } from './aliments.ts'
import { mentioned, sceneOf, type Scene } from './scenes.ts'
import { gestures, stepLines } from './steps.ts'
import { norm } from './text.ts'
/** Un plan du film : un geste, sa scène, ce qu'on manipule et ce qu'il y a déjà dans le plat. */
export interface Plan { text: string; scene: Scene; /** Aliments du geste. « ~ » devant : déjà cuit. « *r » ou « *h » derrière : râpé ou haché. */ keys: string[]; /** Contenu du plat pendant le geste. */ pot: string[]; need: Line[]; /** Le geste chauffe. */ chaud: boolean }
export interface Film { plans: Map<number, Plan[]>; /** Minutes de cuisson reçues par chaque aliment. */ temps: Map<string, number>; coupes: Set<string>; sorties: Map<number, string[]>; /** Aliments qu'aucune étape ne nomme. */ oublies: string[] }
const FROMAGE = /feta|mozzarella|parmesan|cheddar|emmental|halloumi|ricotta|fromage/
const GROUPES: [RegExp, (a: Aliment) => boolean][] = [
  [/\blegumes?\b|crudite/, a => (a.famille === 'légume' || a.famille === 'aromate' || /pomme de terre|patate|panais/.test(norm(a.key))) && a.forme !== 'fond' && !/surgele|mais|olive|sechee/.test(norm(a.key))],
  [/\bherbes?\b/, a => a.famille === 'herbe'], [/\bepices?\b/, a => a.famille === 'épice'], [/\baromates?\b/, a => a.famille === 'aromate' || a.famille === 'herbe'],
  [/\bfromages?\b(?! frais)/, a => FROMAGE.test(norm(a.key))], [/\bviandes?\b/, a => a.famille === 'viande'], [/\bpoissons?\b/, a => a.famille === 'poisson' && a.forme !== 'fond'],
]
const AJOUT = /\b(ajout|vers|incorpor|remet|mouill|delay|parsem|finir|lier|napp|couvrir|assaisonn|saler|garnir|gouter|retir|melang|repart)/, TOUT = /\btout\b|\breste\b|\bsauce\b/, PRONOM = /(^|puis |et |pour |a )(bien |d abord )?(les?|la|l|en|y) (?=[a-z]+(er|ir|re)\b)|(er|ir|re) (les?|la) (cuire|fondre)/
const LAISSER = /^(laisser|poursuivre|finir|cuire jusqu|cuire en|rotir|gratiner|enfourner|couvrir|mijoter)/
const FEU: Scene[] = ['mijoter', 'four', 'reposer']
const cache = new WeakMap<object, Film>()
/** Dans une étape qui cuit toute seule : le geste qui lance le minuteur. Ce qui précède se fait avant, ce qui suit se fait après. */
export const depart = (ps: Pick<Plan, 'scene'>[]) => { const i = ps.findIndex(p => FEU.includes(p.scene)); return i < 0 ? 0 : i }
/** Déroule la recette et suit chaque aliment, du cru au cuit. */
export function film(r: Pick<Recipe, 'lines' | 'steps'>): Film {
  const old = cache.get(r); if (old) return old
  const f = tourner(r); cache.set(r, f); return f
}
/** Les aliments d'un geste, nommés un par un ou par famille. */
export function nommes(text: string, lines: Line[], connus: Set<string>): string[] {
  const n = norm(text).replace(/[^a-z0-9]+/g, ' '), out = new Set<string>(), inconnus: Line[] = []
  for (const l of lines) { const a = aliment(l.key); if (a?.key === l.key ? a.mots.test(n) : (inconnus.push(l), false)) out.add(l.key) }
  for (const k of mentioned(text, inconnus)) out.add(k)
  for (const [rx, ok] of GROUPES) if (rx.test(n)) { const g = lines.filter(l => { const a = aliment(l.key); return a && ok(a) }).map(l => l.key), vus = g.filter(k => connus.has(k)); for (const k of vus.length && !/\btous\b/.test(n) ? vus : g) out.add(k) }
  return lines.filter(l => out.has(l.key)).map(l => l.key)
}
function tourner(r: Pick<Recipe, 'lines' | 'steps'>): Film {
  const plans = new Map<number, Plan[]>(), sorties = new Map<number, string[]>(), temps = new Map<string, number>(), coupes = new Set<string>(), cuits = new Set<string>(), connus = new Set<string>(), left = new Set(r.lines)
  const etat = new Map<string, string>(), tag = (k: string) => `${cuits.has(k) ? '~' : ''}${k}${etat.get(k) ?? ''}`
  for (const s of r.steps) {
    const avant = [...new Set(s.after.flatMap(i => sorties.get(i) ?? []))], out: Plan[] = []; let pot = [...avant]
    const parts = gestures(s.text)
    for (const text of parts) {
      const n = norm(text).replace(/[^a-z0-9]+/g, ' ').trim(), geste = sceneOf(text, { active: true, ...(s.res ? { res: s.res } : {}) }), scene = !s.active && parts.length > 1 && !LAISSER.test(n) && ['verser', 'rincer', 'couches', 'napper', 'couper', 'reposer', 'ecraser', 'saler', 'melanger'].includes(geste) ? geste : !s.active && /^laisser (refroidir|reposer|figer)/.test(n) ? 'reposer' : sceneOf(text, s), noms = nommes(text, r.lines, connus), forts = noms.filter(k => aliment(k)?.famille !== 'matière grasse' && aliment(k)?.famille !== 'assaisonnement'), solides = forts.length ? forts : noms.filter(k => k === 'beurre'), tout = !solides.length || TOUT.test(n) || PRONOM.test(n), ajout = AJOUT.test(n) && scene !== 'couper', chaud = !!s.res && !['couper', 'raper', 'rincer', 'reposer'].includes(scene)
      if (s.res) { if (!tout) pot = ajout ? pot.filter(k => cuits.has(k) || k === 'eau') : LAISSER.test(n) || out.length ? pot : [] }
      const deja = pot, eau = /\beau\b|vapeur/.test(n) && !/laver|rincer/.test(n) || !!s.res && scene === 'mijoter' && s.res === 'plaque' && !pot.some(k => aliment(k)?.forme === 'fond' && aliment(k)?.famille !== 'matière grasse') && !noms.some(k => aliment(k)?.forme === 'fond')
      if (eau && !pot.includes('eau')) cuits.delete('eau')
      pot = [...new Set([...noms, ...pot, ...eau ? ['eau'] : []])]
      const vise = scene === 'mijoter' || scene === 'four' ? pot : tout ? [...new Set([...solides, ...deja])] : solides, need = noms.flatMap(k => r.lines.filter(l => l.key === k && left.has(l)))
      out.push({ text, scene, keys: /\bmains\b/.test(n) ? [] : (vise.length ? vise : pot).map(tag), pot: /\bmains\b/.test(n) ? [] : (scene === 'verser' || scene === 'saler' ? [...deja, ...noms.filter(k => aliment(k)?.forme === 'fond'), ...eau ? ['eau'] : []] : scene === 'melanger' && !tout && !s.res ? [...noms, ...eau ? ['eau'] : []] : pot).filter((k, i, a) => a.indexOf(k) === i).map(tag), need, chaud })
      for (const l of need) { left.delete(l); connus.add(l.key) }
      if (['couper', 'raper', 'ecraser', 'mixer'].includes(scene) || /zeste|hach|coup/.test(n)) for (const k of vise.length ? vise : pot) coupes.add(k)
      if (scene === 'raper') for (const k of solides) etat.set(k, '*r')
      if (scene === 'couper') for (const k of solides) { const a = aliment(k); if (a && (a.famille === 'herbe' && /hach/.test(n) || /^(ail|gingembre)$/.test(a.key))) etat.set(k, '*h') }
      if (chaud) for (const k of pot) cuits.add(k)
      // L'eau de cuisson part à l'évier. Celle qu'on mesure ou qu'on garde reste dans le plat.
      if (chaud && eau && !deja.includes('eau') && !/\d (ml|cl|l) d eau|verre d eau|peu d eau/.test(n)) pot = pot.filter(k => k !== 'eau')
    }
    if (s.res) for (const k of pot) temps.set(k, (temps.get(k) ?? 0) + s.min)
    plans.set(s.id, out); sorties.set(s.id, pot)
  }
  const oublies = [...left].map(l => l.key)
  // Recettes importées : ce que la matrice n'a pas reconnu suit l'ancienne règle, mot à mot.
  if (left.size) for (const [id, ls] of stepLines({ lines: [...left], steps: r.steps })) if (ls.length) { const p = plans.get(id)!, by = stepLines({ lines: ls, steps: p.map((x, i) => ({ id: i, text: x.text, min: 1, active: true, after: [] })) }); p.forEach((x, i) => x.need.push(...by.get(i) ?? [])); const seen = new Set([...by.values()].flat()); p[0]?.need.push(...ls.filter(l => !seen.has(l))) }
  return { plans, temps, coupes, sorties, oublies }
}
