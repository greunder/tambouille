import type { Recipe } from './types.ts'
import { aliment, MATRICE, saisonsDe } from './aliments.ts'
import { depart, film } from './film.ts'
import { norm } from './text.ts'
/** Grammes par part, avant cuisson : au-delà, la quantité est sans doute fausse. */
const PORTION: [string, (k: string, f: string) => boolean, number, number][] = [
  ['féculents secs', k => /^(riz|pates|nouille|semoule|boulgour|quinoa|polenta|orge|sarrasin)/.test(k), 20, 100],
  ['viande ou poisson', (_, f) => f === 'viande' || f === 'poisson', 25, 210],
  ['légumineuses sèches', k => /^(lentille|pois casse)/.test(k), 40, 110],
]
const GROUPE = /\b(legumes?|epices?|herbes?|aromates?|sauce|puree|viande|poisson|fromages?|crudites?)\b/
/** Confronte une recette à la matrice des aliments. Liste vide : rien à redire. */
export function incoherences(r: Recipe): string[] {
  const f = film(r), out: string[] = [], keys = r.lines.map(l => l.key), texte = norm(r.steps.map(s => s.text).join(' ')), plans = [...f.plans.values()].flat(), rappel = norm(r.reheat)
  for (const l of r.lines) {
    const a = aliment(l.key); if (!a) { out.push(`${l.key} : absent de la matrice`); continue }
    const t = f.temps.get(l.key) ?? 0, plus = /le jour meme/.test(norm(l.note ?? '')), n = texte.replace(/[^a-z0-9]+/g, ' ')
    if (f.oublies.includes(l.key)) out.push(`${l.key} : jamais cité dans les étapes`)
    if ((l.key === 'sel' || l.key === 'poivre') && !a.mots.test(n)) out.push(`${l.key} : jamais cité dans les étapes`)
    if (a.cuire && !plus && !t && !/eau bouillante/.test(texte)) out.push(`${l.key} : jamais cuit`)
    if (a.min && t && a.cuire && !plus && t < a.min) out.push(`${l.key} : ${t} min de cuisson, il en faut ${a.min}`)
    if (a.max !== null && t > a.max) out.push(`${l.key} : ${t} min de cuisson, ${a.max} suffisent`)
    if (a.couper && !f.coupes.has(l.key) && !/entier/.test(texte)) out.push(`${l.key} : jamais coupé`)
    if (a.egoutter && !plans.some(p => /egoutt|rinc/.test(norm(p.text)) && p.keys.some(k => k.replace(/^~|\*.$/g, '') === l.key))) out.push(`${l.key} : à égoutter`)
    if (r.fridgeDays > a.frigo && !plus) out.push(`${l.key} : ${r.fridgeDays} jours au frigo, ${a.frigo} au plus`)
    if (r.freezeMonths && !a.congele && !new RegExp(`sans [^.]*${norm(l.key).split(' ')[0]}`).test(rappel)) out.push(`${l.key} : supporte mal la congélation`)
  }
  // Chaque geste s'affiche seul : « le mélanger » ne dit plus de quoi on parle.
  for (const p of plans) if (/^(les?|la|y|en) [a-z]+(er|ir|re)\b|^l[’'][a-z]+(er|ir|re)\b/.test(norm(p.text))) out.push(`« ${p.text} » : aliment à nommer`)
  // Le geste qui lance le minuteur doit cuire ou attendre.
  for (const s of r.steps) if (!s.active) { const ps = f.plans.get(s.id)!; if (!['mijoter', 'four', 'reposer'].includes(ps[depart(ps)]!.scene)) out.push(`étape ${s.id + 1} : aucun geste ne lance le minuteur`) }
  for (const s of r.seasons) if (!saisonsDe(keys).includes(s)) out.push(`hors saison : ${s}`)
  // Un aliment cité dans une étape mais absent de la liste de courses.
  for (const p of plans) {
    let n = norm(p.text).replace(/[^a-z0-9]+/g, ' ')
    for (const l of r.lines) n = n.replace(new RegExp(aliment(l.key)?.mots ?? '$^', 'g'), ' ')
    n = n.replace(new RegExp(GROUPE, 'g'), ' ')
    for (const a of MATRICE.values()) if (a.key !== 'eau' && a.famille !== 'boisson' && a.mots.test(n)) out.push(`${a.key} : cité dans une étape, absent de la liste`)
  }
  for (const [nom, ok, min, max] of PORTION) { const g = r.lines.filter(l => { const a = aliment(l.key); return a && l.unit === 'g' && ok(norm(l.key), a.famille) }).reduce((s, l) => s + (l.qty ?? 0), 0) / r.serves; if (g && (g < min || g > max)) out.push(`${nom} : ${Math.round(g)} g par part`) }
  return [...new Set(out)]
}
