import { ALLERGEN_LABEL, type Recipe } from '../core/types.ts'
import { fmtMin, qtyOf } from '../core/text.ts'
import { gestures, scaleText } from '../core/steps.ts'
import { Trailer } from './live.tsx'
import { useS } from './store.ts'
import { refusals } from '../core/menu.ts'
export const DIET = { vegan: 'Vegan', vegetarien: 'Végétarien', pescetarien: 'Avec poisson', omnivore: 'Avec viande' }
export const dietOf = (r: Recipe) => r.approx && r.diet === 'omnivore' ? 'Viande ou poisson possible' : DIET[r.diet]
export const activeMin = (r: Recipe) => r.steps.reduce((a, s) => a + (s.active ? s.min : 0), 0)
export function RecipeBody({ r, portions }: { r: Recipe; portions?: number }) {
  const s = useS(), k = (portions ?? r.serves) / r.serves, no = refusals(r, s.profile)
  return <div className="fiche"><div className="stack"><Trailer r={r} />
    <p>{fmtMin(activeMin(r))} de préparation{r.approx ? ' (temps approximatifs)' : ''}. {dietOf(r)}.</p>
    {no.length > 0 && <p className="err">Cette recette ne respecte pas tes réglages ({no.join(', ')}).</p>}
    <div className={r.approx ? 'warn' : 'note'}><strong>{r.approx ? 'Allergènes à vérifier. ' : 'Allergènes. '}</strong>{r.allergens.length ? `${r.approx ? 'Repérés : ' : ''}${r.allergens.map(a => ALLERGEN_LABEL[a]).join(', ')}.` : r.approx ? 'Aucun repéré automatiquement, mais relis la liste.' : 'Aucun des 14 majeurs dans la liste. Vérifie toujours les étiquettes.'}</div></div>
    <div className="stack">
    <section className="stack"><h3>Pour {portions ?? r.serves} parts</h3><div>{r.lines.map((l, i) => <div className="ing" key={i}><span>{l.key}{l.note ? ` (${l.note})` : ''}</span><strong>{qtyOf(l.key, l.qty === null ? null : l.qty * k, l.unit)}</strong></div>)}</div></section>
    <details><summary>Lire toutes les étapes</summary><ol>{r.steps.flatMap(x => gestures(scaleText(x.text, k)).map((g, i) => <li key={`${x.id}/${i}`}>{g}{!x.active && !r.approx && <strong> {fmtMin(x.min)}{x.temp ? `, ${x.temp} °C` : ''}</strong>}</li>))}</ol></details>
    <details><summary>Conserver et réchauffer</summary><p>{r.fridgeDays} jours au frigo{r.freezeMonths ? `, ${r.freezeMonths} mois au congélateur` : ''}. {r.reheat}</p></details>
    {r.credit && <p className="small">Source : {r.url ? <a href={r.url} target="_blank" rel="noreferrer">{r.credit}</a> : r.credit}{r.license ? `, licence ${r.license}` : ''}.{r.license ? ' Modifiée : ingrédients traduits, mise en forme et durées adaptées.' : ''}{r.machine ? ' Titre ou étapes traduits automatiquement.' : ''}</p>}</div></div>
}
