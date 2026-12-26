import { useEffect, useRef, useState } from 'react'
import { copy, euros, go, Icon, plural } from '../ui.tsx'
import { update, useS } from '../store.ts'
import { usePlan } from '../logic.ts'
import { AISLES } from '../../core/shopping.ts'
import { buzz, party } from '../fx.tsx'
import { INGREDIENTS } from '../../core/ingredients.ts'
import { fmtQty, norm, qtyOf } from '../../core/text.ts'
export function Courses() {
  const s = useS(), p = usePlan(), [copied, setCopied] = useState(''), [name, setName] = useState(''), [qty, setQty] = useState(''), [until, setUntil] = useState('')
  const buy = p.lines.filter(l => !l.covered), have = p.lines.filter(l => l.covered), n = buy.filter(l => s.shopping.checked[l.id]).length
  const was = useRef(n); useEffect(() => { if (buy.length > 2 && n === buy.length && was.current === n - 1) party(); was.current = n }, [n, buy.length])
  const tick = (id: string) => { buzz(); const v = !s.shopping.checked[id]; update('shopping', x => ({ ...x, checked: { ...x.checked, [id]: v } })) }
  const text = AISLES.flatMap(a => { const xs = buy.filter(l => l.aisle === a && !s.shopping.checked[l.id]); return xs.length ? [`${a}`, ...xs.map(l => `- ${l.name}${l.toBuy !== null ? ` : ${qtyOf(l.name, l.toBuy, l.unit)}` : ''}`), ''] : [] }).join('\n')
  const unit = INGREDIENTS.get(name.trim())?.unit
  return <><header className="hero green"><h1>{buy.length > 0 && n === buy.length ? 'Tout y est !' : 'Mes courses'}</h1><p>{buy.length ? `${n} sur ${buy.length} dans le panier. Environ ${euros(p.cost)}${p.unpriced ? ', hors recettes du catalogue' : ''}.` : 'Rien à acheter pour le moment.'}</p><div className="bar" style={{ marginTop: 14 }}><i style={{ width: `${buy.length ? n / buy.length * 100 : 0}%` }} /></div></header>
    <div className="body">{!p.lines.length && <div className="stack"><p>Ajoute des plats à ton menu, la liste se remplira toute seule.</p><button type="button" className="btn" onClick={() => go('recettes')}>Choisir mes plats</button></div>}
      <div className="cols">{AISLES.map(a => { const xs = buy.filter(l => l.aisle === a); return xs.length > 0 && <section key={a} style={{ marginBottom: 20 }}><h2 style={{ color: 'var(--greent)' }}>{a}</h2>{xs.map(l => <div className={`item${s.shopping.checked[l.id] ? ' done' : ''}`} key={l.id}><label title={l.from.join(', ')}><input type="checkbox" checked={!!s.shopping.checked[l.id]} onChange={() => tick(l.id)} /><span>{l.name}</span></label><strong>{qtyOf(l.name, l.toBuy, l.unit)}</strong></div>)}</section> })}</div>
      {buy.length > 0 && <div className="row wrap"><button type="button" className="btn soft grow" onClick={() => void copy(text).then(ok => setCopied(ok ? 'Liste copiée' : 'Copie refusée par le navigateur'))}>{copied || 'Copier la liste'}</button></div>}
      <details className="mt"><summary>Mon placard</summary><div className="stack"><p>Ce qui est ici est déduit des courses. Une date aide le vide-frigo à repérer ce qui périme.{have.length ? ` ${plural(have.length, 'ingrédient')} de ton menu déjà là.` : ''}</p>
        <form className="row wrap" onSubmit={e => { e.preventDefault(); if (!name.trim()) return; const it = { key: name.trim(), qty: Number(qty) > 0 ? Number(qty) : null, ...(until ? { until } : {}) }; update('pantry', ps => [...ps.filter(x => norm(x.key) !== norm(it.key)), it]); setName(''); setQty(''); setUntil('') }}>
          <label className="f" style={{ flex: '2 1 200px' }}>Ingrédient<input id="placard-nom" list="ing" value={name} onChange={e => setName(e.target.value)} /></label><datalist id="ing">{[...INGREDIENTS.keys()].map(k => <option key={k} value={k} />)}</datalist><label className="f" style={{ flex: '1 1 130px' }}>{unit === 'g' ? 'Grammes' : unit === 'ml' ? 'Millilitres' : 'Quantité'}<input id="placard-qte" inputMode="decimal" placeholder="à volonté" value={qty} onChange={e => setQty(e.target.value.replace(',', '.'))} /></label><label className="f" style={{ flex: '1 1 150px' }}>À finir avant<input id="placard-date" type="date" value={until} onChange={e => setUntil(e.target.value)} /></label><button className="btn green" style={{ alignSelf: 'end' }}>Ajouter</button></form>
        <div className="two">{s.pantry.map(i => <div className="item" key={i.key}><span className="grow">{i.key}{i.until ? `, avant le ${new Date(`${i.until}T12:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}` : ''}</span><strong>{i.qty === null ? 'à volonté' : fmtQty(i.qty, INGREDIENTS.get(i.key)?.unit ?? 'pcs')}</strong><button type="button" className="round" aria-label={`Retirer ${i.key} du placard`} onClick={() => update('pantry', ps => ps.filter(x => x.key !== i.key))}><Icon n="croix" s={20} /></button></div>)}</div></div></details></div></>
}
