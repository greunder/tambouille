import type { Profile, Recipe } from './types.ts'
import { refusals } from './menu.ts'
import { norm } from './text.ts'
import { MYSTERY } from '../data/secours.ts'
export const TEXTURES: Record<string, (r: Recipe) => boolean> = { croustillant: r => r.steps.some(s => s.res === 'four' && s.min <= 35), fondant: r => r.steps.some(s => !s.active && s.min >= 25), croquant: r => r.tags.includes('froid'), doudou: r => r.tags.includes('réconfort') || r.tags.includes('soupe') }
export interface Spin { cuisine: string; ingredient: string; texture: string }
/** Les plus proches d'abord, uniquement parmi ce qui respecte le profil. */
export function closest(s: Spin, recipes: Recipe[], p: Profile, n = 3): Recipe[] {
  const score = (r: Recipe) => (r.lines.some(l => l.key === s.ingredient) ? 3 : 0) + (r.cuisine === s.cuisine ? 2 : 0) + (TEXTURES[s.texture]?.(r) ? 1 : 0)
  return recipes.filter(r => !refusals(r, p).length && score(r) > 0).sort((a, b) => score(b) - score(a)).slice(0, n)
}
export function spin(recipes: Recipe[], p: Profile, r: () => number): Spin | null {
  const ok = recipes.filter(x => !refusals(x, p).length); if (!ok.length) return null
  const pick = <T,>(xs: T[]) => xs[Math.floor(r() * xs.length)]!
  const minor = new Set(['sel','poivre','huile d\'olive','huile neutre','ail','oignon','sucre','laurier','thym'])
  return { cuisine: pick([...new Set(ok.map(x => x.cuisine))]), ingredient: pick([...new Set(ok.flatMap(x => x.lines.map(l => l.key)))].filter(k => !minor.has(k))), texture: pick(Object.keys(TEXTURES)) }
}
export const weekKey = (d: Date) => { const t = new Date(d.getFullYear(), d.getMonth(), d.getDate()); t.setDate(t.getDate() + 3 - (t.getDay() + 6) % 7); const y = t.getFullYear(), f = new Date(y, 0, 4); return `${y}-S${1 + Math.round(((t.getTime() - f.getTime()) / 86400000 - 3 + (f.getDay() + 6) % 7) / 7)}` }
export function mystery(d: Date, recipes: Recipe[], p: Profile): { week: string; key: string; recipes: Recipe[] } | null {
  const week = weekKey(d), h = [...week].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7)
  for (let i = 0; i < MYSTERY.length; i++) { const key = MYSTERY[(h + i) % MYSTERY.length]!, rs = recipes.filter(r => r.lines.some(l => l.key === key) && !refusals(r, p).length); if (rs.length) return { week, key, recipes: rs.slice(0, 3) } }
  return null
}
export interface Leftover { recipe: Recipe; have: string[]; lack: string[]; urgent: number }
/** Vide-frigo : ce qui périme compte double. */
export function useUp(have: { key: string; until?: string }[], recipes: Recipe[], p: Profile, today: string): Leftover[] {
  const limit = new Date(`${today}T12:00`); limit.setDate(limit.getDate() + 3)
  const soon = new Set(have.filter(h => h.until && new Date(`${h.until}T12:00`) <= limit).map(h => norm(h.key))), all = new Set(have.map(h => norm(h.key)))
  return recipes.filter(r => !refusals(r, p).length).map(r => { const ks = r.lines.filter(l => l.qty !== null).map(l => l.key), h = ks.filter(k => all.has(norm(k))); return { recipe: r, have: h, lack: ks.filter(k => !all.has(norm(k))), urgent: h.filter(k => soon.has(norm(k))).length } }).filter(x => x.have.length)
    .sort((a, b) => (b.have.length + b.urgent * 2) - (a.have.length + a.urgent * 2) || a.lack.length - b.lack.length).slice(0, 8)
}
