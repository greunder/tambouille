import { useEffect, useMemo, useState } from 'react'
import { Art } from '../art.tsx'
import { api, update, useS, WEB } from '../store.ts'
import { go, Icon, Modal, plural, useAsync } from '../ui.tsx'
import { RECIPES } from '../../data/recipes/index.ts'
import { refusals } from '../../core/menu.ts'
import { fmtMin, norm } from '../../core/text.ts'
import { fromCatalog, fromUser } from '../../core/adapt.ts'
import type { CatalogRecipe } from '../../core/catalog.ts'
import type { Recipe } from '../../core/types.ts'
import { activeMin, RecipeBody } from '../recipe.tsx'
import { CookNow } from '../cook.tsx'
import { buzz } from '../fx.tsx'
import { addToMenu, editMenu } from '../logic.ts'
interface Hit { id: string; name: string; original?: string; cuisine: string; type: string; minutes: number | null; diet: Recipe['diet']; machine: boolean; lines: { key: string }[] }
export function Recettes() {
  const s = useS(), p = s.profile, [q, setQ] = useState(''), [all, setAll] = useState(false), [hits, setHits] = useState<Hit[]>([]), [more, setMore] = useState(false), [page, setPage] = useState(0), [open, setOpen] = useState<Recipe | null>(null), [raw, setRaw] = useState<CatalogRecipe | null>(null), [form, setForm] = useState(false), [ai, setAi] = useState(false), a = useAsync(), t = useAsync()
  useEffect(() => { void api<{ ready: boolean }>('/api/ai').then(x => setAi(x.ready), () => {}) }, [])
  const on = (id: string) => !!s.menu?.dishes.some(d => d.recipeId === id), n = s.menu?.dishes.length ?? 0, wide = all || q.trim().length > 1
  const own = useMemo(() => { const words = norm(q).split(' '), mine = s.added.filter(r => r.id.startsWith('moi-')); return [...mine, ...RECIPES.filter(r => !refusals(r, p).length)].filter(r => words.every(w => norm([r.name, r.cuisine, ...r.tags, ...r.lines.map(l => l.key)].join(' ')).includes(w))) }, [q, p, s.added])
  const query = `q=${encodeURIComponent(q)}&type=${q.trim() ? '' : encodeURIComponent('salé')}&cuisine=&diet=${p.diet}&noPork=${p.noPork ? 1 : 0}&allergies=${p.allergies.join('|')}&dislikes=${encodeURIComponent(p.dislikes.join('|'))}`
  const fetchPage = (k: number) => api<{ items: Hit[]; total: number; more: boolean }>(`/api/catalog?${query}&page=${k}`)
  useEffect(() => { if (!wide) { setHits([]); return } let live = true; const h = setTimeout(() => void a.run(async () => { const r = await fetchPage(0); if (live) { setHits(r.items); setMore(r.more); setPage(0) } }), 250); return () => { live = false; clearTimeout(h) } }, [query, wide])
  const show = (h: Hit) => void a.run(async () => { const r = await api<CatalogRecipe>(`/api/catalog/${h.id}`); setRaw(r); setOpen(fromCatalog(r)) }), close = () => { setOpen(null); setRaw(null); t.setError('') }
  const flip = (r: Recipe) => { buzz(8); if (on(r.id)) editMenu(ds => ds.filter(d => d.recipeId !== r.id)); else addToMenu(r) }
  return <><header className="hero"><h1>Choisis tes plats</h1><input id="recherche" type="search" aria-label="Chercher un plat ou un ingrédient" placeholder="Un plat, un ingrédient" value={q} onChange={e => setQ(e.target.value)} /></header>
    <div className="body stack">{a.error && <p className="err" role="alert">{a.error}</p>}
      <div className="grid">{own.map(r => <div className="card" key={r.id}><button type="button" className="tile" onClick={() => setOpen(r)}><Art r={r} /><strong>{r.name}</strong><span>{fmtMin(activeMin(r))} de préparation</span></button><button type="button" className="plus" aria-pressed={on(r.id)} aria-label={on(r.id) ? `Retirer ${r.name} du menu` : `Ajouter ${r.name} au menu`} onClick={() => flip(r)}><Icon n={on(r.id) ? 'ok' : 'ajout'} /></button></div>)}</div>
      {wide && hits.length > 0 && <><h2>Dans le grand catalogue</h2><p className="small">Recettes libres du monde entier. Allergènes et temps à vérifier.</p><div className="grid">{hits.map(h => <button type="button" className="tile" key={h.id} onClick={() => show(h)}><Art r={h} /><strong>{h.name}</strong>{on(h.id) && <span>Au menu</span>}</button>)}</div>{more && <button type="button" className="btn soft" disabled={a.busy} onClick={() => void a.run(async () => { const r = await fetchPage(page + 1); setHits(x => [...x, ...r.items]); setPage(page + 1); setMore(r.more) })}>Voir plus</button>}</>}
      {wide && !a.busy && !a.error && !own.length && !hits.length && <p>Aucune recette ne correspond. Essaie un mot plus court.</p>}
      {!wide && <button type="button" className="add" onClick={() => setAll(true)}><Icon n="recettes" /> Voir 3 300 recettes de plus</button>}<button type="button" className="add" onClick={() => setForm(true)}><Icon n="ajout" /> Ajouter ma recette</button></div>
    {n > 0 && <div className="dock"><button type="button" className="btn grow" onClick={() => go('semaine')}>Voir mon menu ({plural(n, 'plat')})</button></div>}
    {open && <Modal large title={open.name} close={close}><RecipeBody r={open} />{raw && raw.stepsLang !== 'fr' && <div className="note stack"><p>Les étapes sont en {raw.stepsLang === 'pl' ? 'polonais' : 'anglais'}.{ai ? ' La traduction se fait sur ton Mac et prend environ une minute.' : WEB ? ' Ton navigateur peut les traduire.' : ' Lance Ollama avec gemma4 pour les traduire ici.'}</p>{ai && <button type="button" className="btn green sm" disabled={t.busy} onClick={() => void t.run(async () => { const r = await api<CatalogRecipe>(`/api/ai/translate/${raw.id}`, { method: 'POST' }); const f = fromCatalog(r); setRaw(r); setOpen(f); if (on(f.id)) update('added', xs => xs.map(x => x.id === f.id ? f : x)) })}>{t.busy ? 'Traduction en cours…' : 'Traduire les étapes'}</button>}{t.error && <p role="alert">{t.error}</p>}</div>}
      {open.id.startsWith('moi-') && <button type="button" className="line-btn" onClick={() => { const id = open.id; if (!confirm('Supprimer cette recette ?')) return; editMenu(ds => ds.filter(d => d.recipeId !== id)); update('added', x => x.filter(r => r.id !== id)); close() }}>Supprimer ma recette<Icon n="croix" /></button>}
      <CookNow r={open} done={close} /></Modal>}
    {form && <Add close={() => setForm(false)} done={r => { setForm(false); setOpen(r) }} />}</>
}
export function saveMine(o: Parameters<typeof fromUser>[0]) { const r = fromUser(o, crypto.getRandomValues(new Uint32Array(2)).join('')); update('added', x => x.some(y => y.id === r.id) ? x : [...x, r]); update('history', h => ({ ...h, imported: h.imported + 1 })); return r }
function Add({ close, done }: { close: () => void; done: (r: Recipe) => void }) {
  const [url, setUrl] = useState(''), [from, setFrom] = useState(''), [name, setName] = useState(''), [n, setN] = useState('4'), [ing, setIng] = useState(''), [st, setSt] = useState(''), a = useAsync(), ls = (x: string) => x.split('\n').map(l => l.trim()).filter(Boolean)
  return <Modal title="Ajouter une recette" close={close}>{!WEB && <form className="row wrap" onSubmit={e => { e.preventDefault(); void a.run(async () => { const r = await api<{ name: string; serves: number; ingredients: string[]; steps: string[]; url: string }>('/api/import-url', { body: { url } }); setName(r.name); setN(String(r.serves)); setIng(r.ingredients.join('\n')); setSt(r.steps.join('\n')); setFrom(r.url) }) }}><label className="f grow">Adresse d’une recette<input id="url" type="url" placeholder="https://" value={url} onChange={e => setUrl(e.target.value)} /></label><button className="btn green" style={{ alignSelf: 'end' }} disabled={a.busy || !url}>{a.busy ? 'Lecture…' : 'Importer'}</button></form>}{a.error && <p className="err" role="alert">{a.error}</p>}
    {!WEB && <p>Relis avant d’enregistrer, ou écris la recette toi-même.</p>}<form className="stack" onSubmit={e => { e.preventDefault(); done(saveMine({ name: name.trim(), serves: Math.max(1, Number(n) || 4), ingredients: ls(ing), steps: ls(st), ...(from ? { url: from } : {}) })) }}><label className="f">Nom<input id="nom" required value={name} onChange={e => setName(e.target.value)} /></label><label className="f">Nombre de parts<input id="parts" inputMode="numeric" value={n} onChange={e => setN(e.target.value)} /></label><label className="f">Ingrédients, un par ligne<textarea id="ingredients" required rows={6} placeholder={'200 g de riz\n2 oignons'} value={ing} onChange={e => setIng(e.target.value)} /></label><label className="f">Étapes, une par ligne<textarea id="etapes" required rows={6} placeholder="Cuire le riz 12 min" value={st} onChange={e => setSt(e.target.value)} /></label><button className="btn">Enregistrer ma recette</button></form></Modal>
}
