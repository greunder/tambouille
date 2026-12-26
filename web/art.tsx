import { memo } from 'react'
import { rng } from '../core/text.ts'
import { aliment, mix, sauce, type Forme } from '../core/aliments.ts'
import { film } from '../core/film.ts'
import type { Recipe } from '../core/types.ts'
export type T = { k: string; c: string; /** Couleur de départ quand l'aliment cuit sous nos yeux. */ de?: string; s: Forme }
/** « ~carotte » : déjà cuite. Les noms inconnus de la matrice ne sont pas dessinés plutôt que mal dessinés. */
const lire = (keys: string[]) => keys.filter(Boolean).flatMap(x => { const cuit = x[0] === '~', n = x.replace(/^~|\*.$/g, ''), e = x.slice(-2), a = aliment(n); return a ? [{ a: e === '*r' ? { ...a, forme: 'râpé' as const } : e === '*h' ? { ...a, forme: 'haché' as const } : a, cuit }] : [] })
export const fond = (keys: string[], seuil?: number) => sauce(lire(keys), seuil)
export function traits(keys: string[], chaud = false): T[] { const out: T[] = []; for (const { a, cuit } of lire(keys)) { const c = cuit || chaud ? a.cuit : a.cru; if (a.forme !== 'fond' && !out.some(o => o.c === c && o.s === a.forme)) out.push({ k: a.key, c, s: a.forme, ...(chaud && !cuit && a.cru !== a.cuit ? { de: a.cru } : {}) }) } return out }
/** Un morceau d'aliment. Le contour, tiré de sa propre couleur, le détache de n'importe quel fond. */
export function Bit({ t, z = 1 }: { t: T; z?: number }) {
  const L = '#FFFFFF', o = mix(t.c, '#2B0B18', .45), p = { fill: 'currentColor', stroke: o, strokeWidth: 1.6, strokeLinejoin: 'round' as const }, trait = (d: string, w: number) => <><path d={d} fill="none" stroke={o} strokeWidth={w + 3} strokeLinecap="round" /><path d={d} fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" /></>
  const S: Record<Forme, () => React.ReactNode> = {
    pavé: () => <><rect x="-18" y="-10.5" width="36" height="21" rx="9" {...p} /><path d="M-10 -4.5H7" stroke={L} opacity=".4" strokeWidth="3.5" strokeLinecap="round" /></>,
    haché: () => <><circle cx="-5" cy="2" r="5.5" {...p} /><circle cx="5" cy="3" r="5" {...p} /><circle cy="-4" r="5.5" {...p} /></>,
    râpé: () => <>{['M-10 -5Q-3 -9 4 -5', 'M-4 1Q4 -3 11 1', 'M-11 6Q-4 3 3 7'].map(d => <g key={d}>{trait(d, 2.6)}</g>)}</>,
    dés: () => <><rect x="-9" y="-9" width="18" height="18" rx="3.5" {...p} /><path d="M-5.5 -5.5H5" stroke={L} opacity=".45" strokeWidth="3" strokeLinecap="round" /></>,
    rond: () => <><circle r="11" {...p} /><circle r="6.5" fill={L} opacity=".3" /><g fill={o} opacity=".55"><circle cx="-3" cy="-1" r="1.1" /><circle cx="3" cy="-1" r="1.1" /><circle cy="3.4" r="1.1" /></g></>,
    lamelle: () => trait('M-11 4Q0 -9 11 4', 5.5), bâton: () => trait('M-12 1.5L12 -1.5', 5.5), nouille: () => trait('M-14 0Q-9 -9 -4 0T6 0T15 -2', 3.6),
    feuille: () => <><path d="M-13 0C-7 -10 7 -10 13 0C7 10 -7 10 -13 0Z" {...p} /><path d="M-9 0H9" stroke={L} opacity=".45" strokeWidth="1.8" /></>,
    bouquet: () => <><path d="M-3 3H3L4 13H-4Z" fill={mix(t.c, '#F3F7C9', .6)} stroke={o} strokeWidth="1.4" /><circle cx="-7" r="7" {...p} /><circle cx="7" r="7" {...p} /><circle cy="-5.5" r="8" {...p} /><circle cx="-3" cy="-8" r="2.4" fill={L} opacity=".35" /></>,
    champignon: () => <><path d="M-3.5 0H3.5L4.5 11H-4.5Z" fill={mix(t.c, L, .55)} stroke={o} strokeWidth="1.4" /><path d="M-12 1C-12 -14 12 -14 12 1Q0 5 -12 1Z" {...p} /></>,
    gousse: () => <path d="M-7 5C-9 -3 -2 -9 6 -9C8 0 2 8 -7 5Z" {...p} />,
    olive: () => <><ellipse rx="9" ry="7.5" {...p} /><circle cx="2" r="2.8" fill={mix(t.c, '#FFE9C9', .55)} /></>,
    crevette: () => <><path d="M9 -7A10 10 0 1 0 7 9" fill="none" stroke={o} strokeWidth="9" strokeLinecap="round" /><path d="M9 -7A10 10 0 1 0 7 9" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" /><path d="M-4 -9L-2 -4M-10 -1L-5 0M-5 8L-2 4" stroke={L} opacity=".6" strokeWidth="1.8" /></>,
    œuf: () => <><path d="M-14 1C-15 -8 -5 -12 3 -10C13 -10 16 0 11 7C5 13 -12 12 -14 1Z" fill="#fff" stroke="#C9B9A0" strokeWidth="1.5" /><circle r="5.8" fill="currentColor" stroke={o} strokeWidth="1" /></>,
    pois: () => <><ellipse rx="6.8" ry="5.8" {...p} /><circle cx="-2" cy="-2" r="1.6" fill={L} opacity=".6" /></>,
    grain: () => <><ellipse cx="-4" cy="-2" rx="5.5" ry="2.5" {...p} strokeWidth="1" /><ellipse cx="4" cy="3" rx="5.5" ry="2.5" transform="rotate(35 4 3)" {...p} strokeWidth="1" /></>,
    pâte: () => <><path d="M-13 -5H9L13 5H-9Z" {...p} /><path d="M-8 -1.7H8M-7 1.7H9" stroke={o} opacity=".4" strokeWidth="1.2" /></>,
    couche: () => <rect x="-17" y="-8" width="34" height="16" rx="3" {...p} />, croûte: () => <path d="M-16 -4Q-12 -10 -8 -5Q-4 -10 0 -5Q4 -10 8 -5Q12 -10 16 -4L12 8H-12Z" {...p} />,
    poudre: () => <g fill="currentColor" stroke={o} strokeWidth=".9"><circle cx="-5" cy="1" r="2.6" /><circle cx="1" cy="-4" r="2.2" /><circle cx="5" cy="3" r="2.6" /></g>, fond: () => null,
  }
  return <g className={t.de ? 's-cuire' : undefined} style={{ color: t.c, ...(t.de ? { ['--cru' as string]: t.de } : {}) }} transform={`scale(${z})`}>{S[t.s]()}</g>
}
const NB: Record<Forme, number> = { pavé: 3, haché: 11, râpé: 9, dés: 9, rond: 7, lamelle: 8, bâton: 8, feuille: 7, bouquet: 5, champignon: 6, gousse: 4, olive: 6, crevette: 6, œuf: 3, pois: 14, grain: 0, pâte: 9, nouille: 9, couche: 4, croûte: 0, poudre: 0, fond: 0 }
const ORDRE: Forme[] = ['couche', 'pavé', 'nouille', 'pâte', 'œuf', 'haché', 'râpé', 'dés', 'champignon', 'lamelle', 'bâton', 'rond', 'crevette', 'olive', 'pois', 'bouquet', 'feuille']
export const DishArt = memo(function DishArt({ id, keys }: { id: string; keys: string }) {
  const seed = [...id].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 11), r = rng(seed), U = (a: number, b: number) => a + r() * (b - a), list = keys.split('|')
  const bg = fond(list, .65) ?? '#F7E7C6', cp = `b${seed}`, lie = /chapelure|farine|avoine|yaourt|crème/.test(keys), tous = traits(list).filter(x => (NB[x.s] || x.s === 'grain') && !(x.s === 'œuf' && lie)), solides = tous.filter(x => !['oignon', 'échalote', 'ail', 'gingembre'].includes(x.k)).slice(0, 7), grain = solides.find(x => x.s === 'grain'), split = !!grain && solides.length > 1
  const el: React.ReactNode[] = []; let k = 0
  if (grain) { el.push(<rect key="g" width={split ? 88 : 200} height="150" fill={grain.c} />); for (let i = 0; i < (split ? 34 : 70); i++) { const x = U(6, split ? 84 : 194), y = U(6, 144); el.push(<ellipse key={k++} cx={x} cy={y} rx="5.5" ry="2.3" transform={`rotate(${U(0, 180)} ${x} ${y})`} fill={mix(grain.c, '#6B3A1A', .28)} opacity=".55" />) } }
  const x0 = split ? 102 : 16
  for (const o of solides.filter(x => x.s !== 'grain').sort((a, b) => ORDRE.indexOf(a.s) - ORDRE.indexOf(b.s))) for (let i = 0, n = Math.ceil(NB[o.s] * (split ? .7 : 1)); i < n; i++) { const T = `translate(${U(x0, 184).toFixed(1)} ${U(16, 134).toFixed(1)}) rotate(${U(['bouquet', 'champignon', 'œuf'].includes(o.s) ? -30 : 0, ['bouquet', 'champignon', 'œuf'].includes(o.s) ? 30 : 180).toFixed(0)})`; el.push(<g key={k++} transform={T}><Bit t={o} z={o.s === 'couche' ? 1.6 : o.s === 'pavé' ? 1.25 : .9} /></g>) }
  return <svg className="art" aria-hidden="true" viewBox="0 0 224 174"><defs><clipPath id={cp}><rect width="200" height="150" rx="24" /></clipPath></defs><rect x="2" y="6" width="220" height="168" rx="36" fill="#2B0B18" opacity=".18" /><rect x="2" y="1" width="220" height="168" rx="36" fill="#fff" /><g transform="translate(12 10)" clipPath={`url(#${cp})`}><rect width="200" height="150" fill={bg} /><path d="M0 92C50 70 100 124 200 84V150H0Z" fill="#2B0B18" opacity=".07" />{el}<path d="M0 0H200V11C130 4 60 8 12 14V150H0Z" fill="#2B0B18" opacity=".14" /></g></svg>
})
/** Le plat fini : chaque aliment à la couleur qu'il a en fin de recette. */
export const Art = ({ r }: { r: { id: string; lines: { key: string }[]; steps?: Recipe['steps'] } }) => { const t = r.steps && film(r as Recipe).temps; return <DishArt id={r.id} keys={r.lines.map(l => `${!t || t.has(l.key) ? '~' : ''}${l.key}`).join('|')} /> }
export function Glass({ kind, color }: { kind: 'haut' | 'ballon' | 'bas'; color: string }) {
  const [b, l] = kind === 'haut' ? ['M-34 -150H34L27 0H-27Z', 'M-31 -118H31L26 -6H-26Z'] : kind === 'ballon' ? ['M-46 -150C-56 -84 -30 -58 -5 -54V-10H-30V0H30V-10H5V-54C30 -58 56 -84 46 -150Z', 'M-48 -122C-50 -84 -28 -62 0 -62C28 -62 50 -84 48 -122Z'] : ['M-42 -96H42L36 0H-36Z', 'M-39 -70H39L34 -8H-34Z']
  return <svg aria-hidden="true" viewBox="-60 -170 120 182"><ellipse cy="3" rx="52" ry="8" fill="#24040F" /><path d={b} fill="#fff" opacity=".22" /><path className="liq" d={l} fill={color} /><g transform="translate(0 -88)" fill="#fff" opacity=".45"><g className="ice"><rect x="-22" y="-2" width="20" height="20" rx="4" transform="rotate(-14)" /><rect x="4" y="2" width="19" height="19" rx="4" transform="rotate(12)" /></g></g><path d={kind === 'bas' ? 'M8 -92C16 -118 34 -114 40 -96C28 -86 16 -86 8 -92Z' : 'M8 -142C16 -168 34 -164 40 -146C28 -136 16 -136 8 -142Z'} fill="#3B9157" /><path d={b} fill="none" stroke="#fff" strokeWidth="3" strokeLinejoin="round" /></svg>
}
export const Radis = () => <img src={`${import.meta.env.BASE_URL}radis.svg`} alt="" className="radis" />
