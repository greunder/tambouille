import type { Recipe, Resource, Step } from './types.ts'
import { rng } from './text.ts'
export interface Dish { recipe: Pick<Recipe, 'id' | 'name' | 'steps'>; factor: number }
export interface Task { key: string; dish: number; dishName: string; step: number; text: string; active: boolean; res?: Resource; temp?: number; min: number; start: number; end: number; after: string[] }
export interface Schedule { tasks: Task[]; total: number; hands: number; sequential: number }
export interface Kitchen { hobs: number; oven: boolean }
/** Deux plats partagent le four si leurs températures sont proches ; deux niveaux au plus. */
export const OVEN_LEVELS = 2, OVEN_TOLERANCE = 10
export const taskKey = (d: number, s: number) => `${d}:${s}`
/** Les gestes s'allongent avec la quantité, pas la cuisson. */
export const stepMin = (s: Step, factor: number) => s.active ? Math.max(1, Math.round(s.min * (0.5 + 0.5 * Math.max(0.5, factor)))) : s.min
export const canCook = (r: Pick<Recipe, 'steps'>, k: Kitchen) => r.steps.every(s => s.res === 'four' ? k.oven : s.res === 'plaque' ? k.hobs > 0 : true)

function run(dishes: Dish[], k: Kitchen, bias: number[]): Schedule {
  type N = { d: number; s: Step; min: number; tail: number; next: N[] }
  const nodes = dishes.map((x, d) => x.recipe.steps.map((s): N => ({ d, s, min: stepMin(s, x.factor), tail: 0, next: [] })))
  for (const ns of nodes) for (const n of [...ns].reverse()) { n.next = ns.filter(m => m.s.after.includes(n.s.id)); n.tail = n.min + Math.max(0, ...n.next.map(m => m.tail)) }
  const todo = new Set(nodes.flat()), ended = new Map<N, number>(), live: { n: N; end: number }[] = []
  // Une casserole reste sur sa plaque jusqu'à l'étape suivante du même plat.
  const held = new Map<N, N>(), tasks: Task[] = []
  let t = 0, cook = 0
  const ready = (n: N) => n.s.after.every(a => { const e = ended.get(nodes[n.d]![a]!); return e !== undefined && e <= t })
  const fits = (n: N) => {
    if (n.s.res === 'plaque') return held.has(n) || live.filter(l => l.n.s.res === 'plaque').length + held.size < k.hobs
    if (n.s.res === 'four') { const o = live.filter(l => l.n.s.res === 'four'); return k.oven && o.length < OVEN_LEVELS && o.every(l => Math.abs(l.n.s.temp! - n.s.temp!) <= OVEN_TOLERANCE) }
    return true
  }
  const start = (n: N) => { todo.delete(n); held.delete(n); const end = t + n.min; live.push({ n, end }); if (n.s.active) cook = end
    tasks.push({ key: taskKey(n.d, n.s.id), dish: n.d, dishName: dishes[n.d]!.recipe.name, step: n.s.id, text: n.s.text, active: n.s.active, ...(n.s.res ? { res: n.s.res } : {}), ...(n.s.temp ? { temp: n.s.temp } : {}), min: n.min, start: t, end, after: n.s.after.map(a => taskKey(n.d, a)) }) }
  const waited = (n: N) => n.s.after.some(a => nodes[n.d]![a]!.s.res && !nodes[n.d]![a]!.s.active)
  while (todo.size || live.length) {
    for (const passive of [...todo].filter(n => !n.s.active && ready(n)).sort((a, b) => Number(held.has(b)) - Number(held.has(a)) || b.tail - a.tail)) if (fits(passive)) start(passive)
    if (cook <= t) {
      const c = [...todo].filter(n => n.s.active && ready(n) && fits(n)).sort((a, b) => Number(held.has(b)) - Number(held.has(a)) || Number(waited(b)) - Number(waited(a)) || b.tail * bias[b.d]! - a.tail * bias[a.d]!)[0]
      if (c) { start(c); if (c.min > 0) continue }
    }
    if (!live.length) throw new Error('Cette session ne tient pas dans ta cuisine : vérifie le nombre de plaques et le four.')
    t = Math.min(...live.map(l => l.end))
    for (const l of live.filter(l => l.end <= t)) { live.splice(live.indexOf(l), 1); ended.set(l.n, l.end)
      if (l.n.s.res === 'plaque') { const nx = l.n.next.find(m => m.s.res === 'plaque' && m.s.after.length === 1); if (nx && l.n.next.length === 1) held.set(nx, l.n) } }
  }
  return { tasks, total: Math.max(0, ...tasks.map(x => x.end)), hands: tasks.reduce((s, x) => s + (x.active ? x.min : 0), 0), sequential: tasks.reduce((s, x) => s + x.min, 0) }
}
/** Essaie plusieurs ordres et garde la session la plus courte. Toujours le même résultat pour les mêmes plats. */
export function schedule(dishes: Dish[], k: Kitchen, tries = 40): Schedule {
  const r = rng(7); let best = run(dishes, k, dishes.map(() => 1))
  for (let i = 1; i < tries && dishes.length > 1; i++) { const s = run(dishes, k, dishes.map(() => 0.4 + r() * 1.6)); if (s.total < best.total) best = s }
  return best
}
