import { useState } from 'react'
import { useS, update, type State } from './store.ts'
import { schedule } from '../core/scheduler.ts'
import { createSession } from '../core/session.ts'
import type { Recipe } from '../core/types.ts'
import { addToMenu, editMenu } from './logic.ts'
import { buzz } from './fx.tsx'
import { go, Stepper } from './ui.tsx'
import { wake } from './sound.ts'
export interface Pick { r: Recipe; portions: number; freeze?: number }
/** Une recette ou plusieurs : même lecteur, les étapes s'entrelacent toutes seules. Renvoie une erreur à afficher, ou rien. */
export function cook(s: State, picks: Pick[]): string {
  if (s.session && !s.session.finishedAt && !confirm('Une cuisson est en cours. La remplacer ?')) return ''
  try {
    const plan = schedule(picks.map(({ r, portions }) => ({ recipe: r, factor: portions / r.serves })), s.profile, 60), x = createSession(plan, picks.map(({ r, portions, freeze = 0 }) => ({ recipeId: r.id, name: r.name, portions, freeze, fridgeDays: r.fridgeDays, freezeMonths: r.freezeMonths, reheat: r.reheat })), s.profile.hobs, Date.now())
    wake()
    for (const { r } of picks) if (r.approx) update('added', xs => [...xs.filter(y => y.id !== r.id), r])
    update('session', () => ({ ...x, solo: picks.length === 1 })); go('cuisine'); return ''
  } catch (e) { return (e as Error).message }
}
/** Le bas d'une fiche : combien de parts, au menu, ou tout de suite. */
export function CookNow({ r, done }: { r: Recipe; done?: () => void }) {
  const s = useS(), p = s.profile.people, d = s.menu?.dishes.find(x => x.recipeId === r.id), [own, setOwn] = useState(2), [err, setErr] = useState(''), meals = d?.meals ?? own
  const set = (n: number) => { const m = Math.max(1, Math.round(n / p)); setOwn(m); if (d) editMenu(ds => ds.map(x => x.recipeId === r.id ? { ...x, meals: m } : x)) }
  return <div className="cooknow"><div className="row between"><span>Parts</span><Stepper label="Parts" value={meals * p} min={p} max={8 * p} by={p} set={set} /></div><div className="row"><button type="button" className="btn soft grow" onClick={() => { buzz(); if (d) editMenu(ds => ds.filter(x => x.recipeId !== r.id)); else addToMenu(r, meals); done?.() }}>{d ? 'Retirer du menu' : 'Ajouter au menu'}</button><button type="button" className="btn grow" onClick={() => setErr(cook(s, [{ r, portions: meals * p }]))}>Cuisiner</button></div>{err && <p className="err" role="alert">{err}</p>}</div>
}
