import { useSyncExternalStore } from 'react'
import { DEFAULT_PROFILE, type Profile, type Recipe } from '../core/types.ts'
import type { MenuDish } from '../core/menu.ts'
import { basicPantry, type PantryItem } from '../core/shopping.ts'
import type { Session } from '../core/session.ts'
import type { Box } from '../core/fridge.ts'
import { EMPTY, type History } from '../core/progress.ts'
import type { Apero } from '../core/apero.ts'
import { RECIPES } from '../data/recipes/index.ts'
export interface State {
  profile: Profile; menu: { dishes: MenuDish[]; warnings: string[]; createdAt: string } | null
  shopping: { checked: Record<string, boolean> }; pantry: PantryItem[]; session: Session | null; fridge: Box[]
  history: History; added: Recipe[]; apero: { bar: string[]; current: Apero | null }; lab: { accepted: string[] }
}
const DEF: State = { profile: DEFAULT_PROFILE, menu: null, shopping: { checked: {} }, pantry: basicPantry(), session: null, fridge: [], history: EMPTY, added: [], apero: { bar: [], current: null }, lab: { accepted: [] } }
type K = keyof State; type Doc = { version: number; value: unknown }
const KEYS = Object.keys(DEF) as K[], srv = {} as Record<K, Doc>, pend = Object.fromEntries(KEYS.map(k => [k, []])) as unknown as Record<K, ((v: never) => unknown)[]>, busy = new Set<K>()
export type Status = 'chargement' | 'code' | 'ok' | 'coupé'
let snap: { state: State; status: Status } = { state: DEF, status: 'chargement' }
const subs = new Set<() => void>(), emit = () => subs.forEach(f => f())
const setStatus = (status: Status) => { if (snap.status !== status) { snap = { ...snap, status }; emit() } }
const base = (k: K) => { const v = srv[k]?.value; return v === null || v === undefined ? DEF[k] : k === 'profile' ? { ...DEF.profile, ...v as Profile } : k === 'history' ? { ...DEF.history, ...v as History } : v }
const local = (k: K) => pend[k].reduce((v, f) => f(v as never), base(k) as unknown)
const refresh = (ks: K[]) => { snap = { ...snap, state: { ...snap.state, ...Object.fromEntries(ks.map(k => [k, local(k)])) } }; emit() }
/** Vrai sur le site public : sans serveur, les données restent dans le navigateur. */
export const WEB = import.meta.env.MODE === 'web'
const call = (url: string, o?: { method?: string; headers?: Record<string, string>; body?: string }): Promise<Response> => WEB ? import('./local.ts').then(m => m.handle(url, o)) : fetch(url, o)
export class ApiError extends Error { status: number; constructor(m: string, s: number) { super(m); this.status = s } }
export async function api<T>(url: string, o?: { method?: string; body?: unknown }): Promise<T> {
  const r = await call(url, { method: o?.method ?? (o?.body ? 'POST' : 'GET'), ...(o?.body ? { headers: { 'content-type': 'application/json' }, body: JSON.stringify(o.body) } : {}) })
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw new ApiError((j as { error?: string }).error ?? 'Tambouille ne répond pas.', r.status)
  return j as T
}
async function flush(k: K) {
  if (busy.has(k)) return; busy.add(k)
  try { while (pend[k].length) {
    const n = pend[k].length, r = await call(`/api/state/${k}`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ version: srv[k]?.version ?? 0, value: local(k) }) })
    // 409 : un autre appareil a écrit. On repart de sa version et on rejoue nos gestes.
    if (r.status === 409) { srv[k] = await r.json() as Doc; refresh([k]); continue }
    if (r.status === 401) { setStatus('code'); return }
    if (!r.ok) throw new Error()
    srv[k] = await r.json() as Doc; pend[k].splice(0, n); setStatus('ok')
  } refresh([k]) } catch { setStatus('coupé'); setTimeout(() => void flush(k), 2500) } finally { busy.delete(k) }
}
/** f doit être pure : elle peut être rejouée sur la version d'un autre appareil. */
export function update<T extends K>(k: T, f: (v: State[T]) => State[T]) { pend[k].push(f as (v: never) => unknown); refresh([k]); void flush(k) }
export async function load() {
  try { const all = await api<Record<K, Doc>>('/api/state'), changed = KEYS.filter(k => !busy.has(k) && !pend[k].length && all[k] && all[k].version !== srv[k]?.version); for (const k of changed) srv[k] = all[k]; if (changed.length || snap.status !== 'ok') { snap = { ...snap, status: 'ok' }; refresh(changed) } }
  catch (e) { setStatus(e instanceof ApiError && e.status === 401 ? 'code' : 'coupé') }
}
void load(); setInterval(() => { if (!document.hidden) void load() }, 4000); document.addEventListener('visibilitychange', () => { if (!document.hidden) void load() })
export const useApp = () => useSyncExternalStore(f => { subs.add(f); return () => subs.delete(f) }, () => snap)
export const useS = () => useApp().state
export const allRecipes = (s: State) => [...RECIPES, ...s.added]
export const byId = (s: State) => new Map(allRecipes(s).map(r => [r.id, r]))
