import { useMemo, useState } from 'react'
import { Bit } from '../art.tsx'
import { Chips, go, Icon } from '../ui.tsx'
import { MATRICE, mix, type Aliment } from '../../core/aliments.ts'
import { norm } from '../../core/text.ts'
const SAISON = { printemps: 'printemps', ete: 'été', automne: 'automne', hiver: 'hiver' }
const cuisson = (a: Aliment) => a.min && a.max ? `${a.min} à ${a.max} min` : a.min ? `${a.min} min au moins` : a.max ? `${a.max} min au plus` : a.cuire ? 'à cuire' : 'cru ou cuit'
const Apercu = ({ a, c }: { a: Aliment; c: string }) => <svg viewBox="-20 -16 40 32" aria-hidden="true">{a.forme === 'fond' ? <path d="M0 -13C8 -3 10 2 10 5A10 9 0 0 1 -10 5C-10 2 -8 -3 0 -13Z" fill={c} stroke={mix(c, '#2B0B18', .45)} strokeWidth="1.6" /> : <Bit t={{ k: a.key, c, s: a.forme }} />}</svg>
/** Tout ce que l'app sait de chaque aliment : c'est ce qui colore les animations et contrôle les recettes. */
export function Aliments() {
  const [q, setQ] = useState(''), [f, setF] = useState(''), tous = useMemo(() => [...MATRICE.values()].filter(a => a.key !== 'eau'), []), familles = useMemo(() => [...new Set(tous.map(a => a.famille))], [tous])
  const xs = tous.filter(a => (f ? a.famille === f : q.trim() || a.famille !== 'boisson') && norm(a.key).includes(norm(q)))
  return <><header className="hero butter"><h1>Les aliments</h1><p>Leur couleur crue et cuite, leur goût, leur cuisson et leur garde. Les animations et les recettes s’appuient dessus.</p><input id="aliment" type="search" aria-label="Chercher un aliment" placeholder="Chercher un aliment" value={q} onChange={e => setQ(e.target.value)} /></header>
    <div className="body stack"><button type="button" className="add" onClick={() => go('profil')}><Icon n="retour" /> Réglages</button><div className="defile"><Chips label="Famille" value={f} set={setF} items={[['', 'Tous'], ...familles.map(x => [x, x[0]!.toUpperCase() + x.slice(1)] as [string, string])]} /></div>
      {xs.length ? <table className="matrice"><thead><tr><th>Aliment</th><th>Cru, puis cuit</th><th>Famille</th><th>Goût</th><th>Cuisson</th><th>Au frigo</th><th>Congélation</th><th>Saison</th></tr></thead><tbody>{xs.map(a => <tr key={a.key}><th scope="row">{a.key}</th><td className="teintes"><Apercu a={a} c={a.cru} />{a.cru !== a.cuit && <><Icon n="droite" s={16} /><Apercu a={a} c={a.cuit} /></>}</td><td data-t="Famille">{a.famille}</td><td data-t="Goût">{a.gout}</td><td data-t="Cuisson">{cuisson(a)}</td><td data-t="Au frigo">{a.frigo > 8 ? 'se garde' : `${a.frigo} j`}</td><td data-t="Congélation">{a.congele ? 'oui' : 'non'}</td><td data-t="Saison">{a.saisons.length ? a.saisons.map(s => SAISON[s]).join(', ') : 'toute l’année'}</td></tr>)}</tbody></table> : <p>Aucun aliment ne correspond.</p>}
      <p className="small">Repères de cuisine courants, donnés à titre indicatif. « Au frigo » compte les jours une fois le plat cuisiné.</p></div></>
}
