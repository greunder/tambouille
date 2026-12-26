import { Component, useEffect, useRef, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/caprasimo/400.css'
import '@fontsource/atkinson-hyperlegible/400.css'
import '@fontsource/atkinson-hyperlegible/700.css'
import './style.css'
import { useApp } from './store.ts'
import { Alarm, MiniPlayer } from './live.tsx'
import { Icon } from './ui.tsx'
import { Semaine } from './pages/Semaine.tsx'
import { Recettes } from './pages/Recettes.tsx'
import { Courses } from './pages/Courses.tsx'
import { Cuisine } from './pages/Cuisine.tsx'
import { Frigo } from './pages/Frigo.tsx'
import { Envies } from './pages/Envies.tsx'
import { Aliments } from './pages/Aliments.tsx'
import { Code, Profil } from './pages/Profil.tsx'
const PAGES = { semaine: ['Menu', Semaine], recettes: ['Recettes', Recettes], courses: ['Courses', Courses], cuisine: ['Cuisine', Cuisine], frigo: ['Frigo', Frigo], envies: ['Envies', Envies], profil: ['Réglages', Profil], aliments: ['Aliments', Aliments] } as const
type Page = keyof typeof PAGES
const here = (): Page => { const h = location.hash.slice(1); return h in PAGES ? h as Page : 'semaine' }
class Guard extends Component<{ children: ReactNode }, { e: Error | null }> { state = { e: null as Error | null }; static getDerivedStateFromError(e: Error) { return { e } } render() { return this.state.e ? <div className="center"><h1>Ça a débordé</h1><p>{this.state.e.message}</p><button className="btn" type="button" onClick={() => location.reload()}>Recharger l’app</button></div> : this.props.children } }
function App() {
  const { state, status } = useApp(), [page, setPage] = useState(here), view = useRef<HTMLElement>(null)
  useEffect(() => { const f = () => { setPage(here()); view.current?.scrollTo(0, 0) }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  if (status === 'chargement') return <div className="center" style={{ height: '100%' }}><h1>Tambouille</h1></div>
  if (status === 'code') return <Code />
  const cur: Page = state.profile.done ? page : 'profil', P = PAGES[cur][1]
  const ses = state.session, live = ses && !ses.finishedAt ? ses : null
  return <div className="shell">{state.profile.done && <nav className="nav" aria-label="Navigation"><span className="logo">Tambouille</span>{(['semaine', 'recettes', 'courses', 'profil'] as Page[]).map(k => <a key={k} href={`#${k}`} className={k === 'profil' ? 'desk' : ''} aria-current={k === (cur === 'aliments' ? 'profil' : cur) ? 'page' : undefined}><Icon n={k} />{PAGES[k][0]}</a>)}</nav>}<div className="stagewrap"><main className="view" ref={view}><Guard key={cur}><P /></Guard></main>{ses && cur !== 'cuisine' && <MiniPlayer ses={ses} />}</div>{live && <Alarm ses={live} />}{status === 'coupé' && <div className="toast" role="status">Connexion perdue. Tes gestes seront enregistrés au retour.</div>}</div>
}
createRoot(document.getElementById('app')!).render(<App />)
