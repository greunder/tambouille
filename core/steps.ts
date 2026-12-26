import type { Line, Recipe } from './types.ts'
import { INGREDIENTS } from './ingredients.ts'
import { fmtQty, norm } from './text.ts'
/** Mots trop vagues pour désigner seuls un ingrédient. */
const VAGUE = new Set(['cuit','cuite','frais','fraiche','seche','sec','rouge','blanc','blanche','noir','noire','vert','verte','jaune','surgele','fume','fumee','boite','poudre','moulu','grec','complet','entier','hache','hachee','rape','branche','terre','concasse','concassee','douce','doux','rond','basmati','corail','casse','cerise','ble','huile','jus','graine','pate','sauce','filet','haut','noix','lait','creme','fromage','farine','four','eau'])
const HERBS = /^(persil|coriandre|basilic|menthe|aneth|ciboulette|thym|romarin|origan|laurier|sauge)/
const stem = (w: string): string => w.replace(/(eaux|aux)$/, m => m === 'eaux' ? 'eau' : 'al').replace(/[sx]$/, '')
export const words = (s: string): string[] => norm(s).replace(/[^a-z0-9]+/g, ' ').split(' ').filter(w => w.length > 2 && !['des','les','aux','pour'].includes(w)).map(stem)
/** Pour chaque étape, les ingrédients qui y apparaissent pour la première fois. */
export function stepLines(r: Pick<Recipe, 'lines' | 'steps'>): Map<number, Line[]> {
  const out = new Map<number, Line[]>(r.steps.map(s => [s.id, []])), left = new Set(r.lines), texts = r.steps.map(s => ({ id: s.id, w: new Set(words(s.text)), t: norm(s.text) }))
  const put = (l: Line, id: number) => { out.get(id)!.push(l); left.delete(l) }, first = (l: Line, ok: (x: (typeof texts)[number]) => boolean) => { const x = texts.find(ok); if (x) put(l, x.id) }
  const heads = new Map<string, number>(); for (const l of r.lines) { const h = words(l.key)[0]; if (h) heads.set(h, (heads.get(h) ?? 0) + 1) }
  for (const l of [...left]) if (l.key === 'sel') first(l, x => x.w.has('sel') || /\b(re)?sal(er|ez|ees?)\b|assaisonn/.test(x.t)); else if (l.key === 'poivre') first(l, x => x.w.has('poivre') || /\bpoivr(er|ez|ees?)\b|assaisonn/.test(x.t))
  // 1. Tous les mots ; 2. le nom principal ; 3. un mot distinctif ; 4. un nom de groupe.
  for (const l of [...left]) { const k = words(l.key); if (k.length) first(l, x => k.every(w => x.w.has(w))) }
  for (const l of [...left]) { const h = words(l.key)[0]; if (!h) continue; const twins = r.lines.some(o => o !== l && !left.has(o) && words(o.key)[0] === h); if (!twins || h.length > 4) first(l, x => x.w.has(h)) }
  for (const l of [...left]) { const k = words(l.key).slice(1).filter(w => !VAGUE.has(w)); if (k.length) first(l, x => k.some(w => x.w.has(w))) }
  const group = (l: Line, x: { t: string }) => { const a = INGREDIENTS.get(l.key)?.aisle, h = HERBS.test(norm(l.key))
    return h && /herbe|aromate/.test(x.t) || /^huile/.test(l.key) && /\bhuil(er|ee|ez)/.test(x.t) || /^(butternut|potimarron)/.test(l.key) && /courge/.test(x.t) || /^lasagne/.test(l.key) && /\bpates\b/.test(x.t) || !h && a === 'Épices et condiments' && !['sel','poivre'].includes(l.key) && /epice|assaisonn|sauce|vinaigrette|marinade/.test(x.t) || l.key === 'sel' && /\bsal(er|ez|ees?|e)\b|assaisonn/.test(x.t) || l.key === 'poivre' && /\bpoivr(er|ez|ee|e)\b|assaisonn/.test(x.t) || a === 'Fruits et légumes' && !h && /legume|crudite|garniture/.test(x.t) || /viande|volaille/.test(x.t) && a === 'Boucherie et poisson' || /\bpoisson/.test(x.t) && a === 'Boucherie et poisson' || /fromage/.test(x.t) && /feta|mozzarella|parmesan|cheddar|emmental|halloumi|ricotta/.test(l.key) || /sauce|vinaigrette|marinade/.test(x.t) && /huile|vinaigre|citron|miel|sauce|moutarde|yaourt|tahini/.test(norm(l.key)) }
  for (const l of [...left]) first(l, x => group(l, x))
  // Sel et poivre jamais cités : au dernier geste, à goûter.
  const end = [...r.steps].reverse().find(s => s.active) ?? r.steps[r.steps.length - 1]
  for (const l of [...left]) if (end && (l.key === 'sel' || l.key === 'poivre')) put(l, end.id)
  return out
}
/** Noms qui ressemblent à des infinitifs. */
const NOUNS = 'poivre|beurre|gingembre|concombre|sucre|laurier|cidre|vinaigre|chèvre|cuillère|poudre|matière|poire|verre|reste|entière|première|dernière|autre|ordre|centre|quatre|notre|votre|encore|terre|légère|chapelure|levure|confiture|nature|température'
const END = '(?![a-zà-ÿœ])'
const NEXT = new RegExp(`(?:, puis |, et |, | puis )(?=(?:(?:les? |la |l[’']|y |en |bien )+)?(?!(?:${NOUNS})${END})[a-zà-ÿœ]+(?:er|ir|re)${END})`, 'i')
/** Une action par écran : « Émincer l'ail, puis râper… » devient deux gestes. */
export const gestures = (text: string): string[] => text.normalize('NFC').split(/(?<=[.!])\s+(?=[A-ZÀÉÈÊÎÔÇŒ])/).flatMap(t => {
  const out: string[] = []
  for (let rest = t.trim(); ;) {
    const m = /^(hors|pendant|une fois|sans|dans|à|en) /i.test(rest) ? null : NEXT.exec(rest)
    if (!m || !m.index) { out.push(rest); return out }
    out.push(rest.slice(0, m.index).replace(/[ ,]+$/, '') + '.')
    const r = rest.slice(m.index + m[0].length); rest = r[0]!.toUpperCase() + r.slice(1)
  }
}).filter(Boolean)
/** « Verser 400 ml d'eau » suit le nombre de parts, comme la liste d'ingrédients. */
export function scaleText(text: string, k: number): string {
  if (Math.abs(k - 1) < .01) return text
  return text.replace(/(\d+(?:[.,]\d+)?)\s*(ml|cl|l|g|kg)(?![\wÀ-ÿ’'])/g, (_, n: string, u: string) => {
    const base: Record<string, [string, number]> = { ml: ['ml', 1], cl: ['ml', 10], l: ['ml', 1000], g: ['g', 1], kg: ['g', 1000] }, [b, m] = base[u]!, q = Number(n.replace(',', '.')) * m * k
    return fmtQty(q >= 100 ? Math.round(q / 10) * 10 : Math.round(q), b)
  }).replace(/(\d+) (boulettes|galettes|falafels)/g, (_, n: string, w: string) => `${Math.max(1, Math.round(Number(n) * k))} ${w}`)
}
