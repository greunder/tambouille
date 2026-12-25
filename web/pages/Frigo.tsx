import { useState } from 'react'
import { createPortal } from 'react-dom'
import { DishArt } from '../art.tsx'
import { go, plural } from '../ui.tsx'
import { byId, update, useS } from '../store.ts'
import { boxStatus, canFreeze, eat, freezeBox, thawBox, type Box } from '../../core/fridge.ts'
import { buzz } from '../fx.tsx'
import { BASES } from '../../data/secours.ts'
const day = (t: number) => new Date(t).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
export function Frigo() {
  const s = useS(), now = Date.now(), m = byId(s), [sel, setSel] = useState<string | null>(null)
  const sorted = [...s.fridge].sort((a, b) => a.until - b.until), cold = sorted.filter(b => b.place === 'frigo'), ice = sorted.filter(b => b.place === 'congélateur'), cur = s.fridge.find(b => b.id === sel) ?? cold[0] ?? ice[0], good = s.fridge.filter(b => boxStatus(b, now) !== 'dépassé'), n = good.reduce((a, b) => a + b.portions, 0), st = cur && boxStatus(cur, now), first = cold.find(b => boxStatus(b, now) !== 'dépassé'), base = cur && BASES.find(b => b.recipeId === cur.recipeId)
  const keys = (b: Box) => m.get(b.recipeId)?.lines.map(l => l.key).join('|') ?? b.name, map = (f: (b: Box) => Box) => { const id = cur!.id; update('fridge', bs => bs.map(b => b.id === id ? f(b) : b)) }
  const shelf = (bs: Box[]) => <div className="shelf">{bs.map(b => { const x = boxStatus(b, now); return <button type="button" className="boxb" key={b.id} aria-pressed={cur?.id === b.id} onClick={() => setSel(b.id)}><div key={b.portions} className="pop"><DishArt id={b.recipeId} keys={keys(b)} /></div><strong>{b.name}</strong><span>{plural(b.portions, 'part')}</span><span className={x === 'bon' ? '' : 'late'}>{x === 'dépassé' ? 'Date dépassée' : x === 'aujourd’hui' ? 'À finir aujourd’hui' : x === 'bientôt' ? 'À finir demain' : b.place === 'frigo' ? `Jusqu’à ${new Date(b.until).toLocaleDateString('fr-FR', { weekday: 'long' })}` : 'Congelé'}</span></button> })}</div>
  if (!s.fridge.length) return <div className="center"><h1>Ton frigo est vide</h1><p>Après une session, tes boîtes arrivent ici avec leur date et leur mode de réchauffage.</p><button type="button" className="btn" onClick={() => go('semaine')}>Préparer une session</button></div>
  return <><header className="hero butter"><h1>{plural(n, 'part prête', 'parts prêtes')}</h1><p>{first ? `Commence par : ${first.name}.` : 'Tout est au congélateur.'}</p></header><div className="body two">
    <div className="fridge">{cold.length > 0 && shelf(cold)}{ice.length > 0 && <><h3 style={{ padding: '12px 16px 0' }}>Congélateur</h3>{shelf(ice)}</>}</div>
    {cur && <div className="stack" style={{ marginTop: 14 }}><section className="detail stack"><h2>{cur.name}</h2>{st === 'dépassé' ? <p><strong>La date est dépassée. Ne la mange pas, même si elle sent bon.</strong></p> : <><p><strong>{cur.place === 'frigo' ? 'À manger avant la fin du' : 'Meilleur avant le'} {day(cur.until)}.</strong></p><p>{cur.reheat}</p></>}
      {st === 'dépassé' ? <button type="button" className="btn" onClick={() => { const id = cur.id; update('fridge', bs => bs.filter(b => b.id !== id)) }}>Jeter et vider la boîte</button> : <div className="row wrap">{cur.place === 'frigo' ? <button type="button" className="btn grow" onClick={() => { buzz(); const id = cur.id; update('fridge', bs => eat(bs, id)); update('history', h => ({ ...h, eaten: h.eaten + 1 })) }}>Manger une part</button> : <button type="button" className="btn grow" onClick={() => map(b => thawBox(b, now))}>Décongeler au frigo</button>}{canFreeze(cur, now) && <button type="button" className="btn green grow" onClick={() => map(b => freezeBox(b, now))}>Congeler</button>}</div>}</section>
      {base && st !== 'dépassé' && <section className="stack"><h2>Envie de le changer ?</h2><ul className="stack" style={{ margin: 0, paddingLeft: '1.2em', gap: 6 }}>{base.ideas.map(i => <li key={i.name}><strong>{i.name}.</strong> {i.how}</li>)}</ul></section>}
      <button type="button" className="btn soft" onClick={() => window.print()}>Imprimer les étiquettes</button></div>}</div>
    {createPortal(<div className="labels">{good.map(b => <div key={b.id}><strong>{b.name}</strong>Cuisiné le {day(b.cookedAt)}<br />{b.place === 'frigo' ? 'À manger avant la fin du' : 'Congelé, meilleur avant le'} {day(b.until)}<br />{plural(b.portions, 'part')}. {b.reheat}</div>)}</div>, document.body)}</>
}
