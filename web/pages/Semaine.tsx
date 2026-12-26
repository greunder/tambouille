import { useState } from 'react'
import { Art } from '../art.tsx'
import { go, Icon, Modal, plural } from '../ui.tsx'
import { useS } from '../store.ts'
import { newMenu, usePlan } from '../logic.ts'
import { RecipeBody } from '../recipe.tsx'
import { cook, CookNow } from '../cook.tsx'
import { buzz } from '../fx.tsx'
import { schedule } from '../../core/scheduler.ts'
import { fmtMin } from '../../core/text.ts'
/** Le menu : on coche ce qu'on cuisine maintenant, ou on fait tout d'un coup. */
export function Semaine() {
  const s = useS(), p = usePlan(), [open, setOpen] = useState<string | null>(null), [picked, setPicked] = useState<string[]>([]), [err, setErr] = useState('')
  const gear = <a className="round gear" href="#profil" aria-label="Réglages"><Icon n="profil" /></a>, cur = p.items.find(i => i.recipeId === open), sel = p.items.filter(i => picked.includes(i.recipeId)), todo = sel.length ? sel : p.items
  if (!p.items.length) return <div className="center">{gear}<img src={`${import.meta.env.BASE_URL}radis.svg`} alt="" className="radis" /><h1>On cuisine quoi ?</h1><p>Ajoute des plats à ton menu. Tu les cuisineras un par un, ou tous ensemble.</p><button className="btn" type="button" onClick={() => go('recettes')}>Choisir mes plats</button><button className="btn soft" type="button" onClick={() => newMenu(s)}>Choisis pour moi</button></div>
  let time = 0, alone = 0, why = ''
  try { const x = schedule(todo, s.profile, 20); time = x.total; alone = x.sequential } catch (e) { why = (e as Error).message }
  const flip = (id: string) => { buzz(8); setErr(''); setPicked(x => x.includes(id) ? x.filter(y => y !== id) : [...x, id]) }, bad = p.items.filter(i => i.no.length)
  return <><header className="hero"><h1>Mon menu</h1>{gear}<p>{p.items.length > 1 ? 'Coche ce que tu cuisines maintenant, ou fais tout d’un coup.' : 'Ajoute d’autres plats, ou cuisine celui-ci.'}</p></header>
    <div className="body stack">{bad.length > 0 && <p className="err" role="alert">{bad.map(i => `${i.recipe.name} : ${i.no.join(', ')}`).join('. ')}. À retirer, vu tes réglages.</p>}{(why || err) && <p className="err" role="alert">{why || err}</p>}
      <div className="two">{p.items.map(i => { const on = picked.includes(i.recipeId); return <article className="dish pick" key={i.recipeId}><button type="button" className="open" onClick={() => setOpen(i.recipeId)}><Art r={i.recipe} /><span><strong>{i.recipe.name}</strong><span className="small">{plural(i.meals * s.profile.people, 'part')}{i.recipe.approx ? ', allergènes à vérifier' : ''}</span></span></button>{p.items.length > 1 && <button type="button" className="tickbox" role="checkbox" aria-checked={on} aria-label={`Cuisiner ${i.recipe.name}`} onClick={() => flip(i.recipeId)}>{on && <Icon n="ok" s={26} />}</button>}</article> })}</div>
      <button type="button" className="add" onClick={() => go('recettes')}><Icon n="ajout" /> Ajouter un plat</button></div>
    {(!s.session || s.session.finishedAt) && <div className="dock"><button type="button" className="btn grow" disabled={!!why} onClick={() => setErr(cook(s, todo.map(i => ({ r: i.recipe, portions: i.meals * s.profile.people, freeze: p.week.filter(w => w.recipeId === i.recipeId && w.frozen).length * s.profile.people }))))}><span>{todo.length === 1 ? 'Cuisiner ce plat' : sel.length && sel.length < p.items.length ? `Cuisiner ces ${todo.length} plats ensemble` : 'Tout cuisiner ensemble'}{time > 0 && <small>{fmtMin(time)}{todo.length > 1 && alone > time ? ` au lieu de ${fmtMin(alone)}` : ''}</small>}</span></button></div>}
    {cur && <Modal large title={cur.recipe.name} close={() => setOpen(null)}><RecipeBody r={cur.recipe} portions={cur.meals * s.profile.people} /><CookNow r={cur.recipe} done={() => setOpen(null)} /></Modal>}</>
}
