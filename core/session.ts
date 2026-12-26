import type { Schedule, Task } from './scheduler.ts'
export interface RunTask extends Task { status: 'attente' | 'cours' | 'fini'; startedAt?: number; endedAt?: number; extra: number }
export interface Portions { recipeId: string; name: string; portions: number; fridgeDays: number; freezeMonths: number; reheat: string; freeze: number }
export interface Session { id: string; createdAt: number; startedAt?: number; pausedAt?: number; finishedAt?: number; planned: number; hobs: number; tasks: RunTask[]; portions: Portions[]; solo?: boolean }
export const createSession = (s: Schedule, portions: Portions[], hobs: number, now: number): Session => ({ id: String(now), createdAt: now, planned: s.total, hobs, portions, tasks: s.tasks.map(t => ({ ...t, status: 'attente', extra: 0 })) })
const edit = (s: Session, key: string, f: (t: RunTask) => RunTask): Session => ({ ...s, tasks: s.tasks.map(t => t.key === key ? f(t) : t) })
export const startTask = (s: Session, key: string, now: number): Session => ({ ...edit(s, key, t => t.status === 'attente' ? { ...t, status: 'cours', startedAt: now } : t), startedAt: s.startedAt ?? now })
export const finishTask = (s: Session, key: string, now: number): Session => { const n = edit(s, key, t => ({ ...t, status: 'fini', endedAt: now })); return n.tasks.every(t => t.status === 'fini') ? { ...n, finishedAt: now } : n }
export const reopenTask = (s: Session, key: string): Session => { const { finishedAt: _, ...rest } = edit(s, key, ({ startedAt: _a, endedAt: _b, ...t }) => ({ ...t, status: 'attente', extra: 0 })); return rest }
export const addTime = (s: Session, key: string, min: number, now = 0): Session => edit(s, key, t => { const left = remaining(t, now); return { ...t, extra: t.extra + min * 60 + (now && left < 0 ? -left : 0) } })
/** Secondes restantes, calculées sur l'horloge : fermer la page ne décale rien. */
export const remaining = (t: RunTask, now: number) => t.startedAt === undefined ? t.min * 60 : Math.round(t.min * 60 + t.extra - (now - t.startedAt) / 1000)
/** La pause suspend les gestes. Ce qui cuit continue vraiment de cuire. */
export const pause = (s: Session, now: number): Session => ({ ...s, pausedAt: now })
export const resume = (s: Session, now: number): Session => { const d = now - (s.pausedAt ?? now), { pausedAt: _, ...r } = s; return { ...r, tasks: s.tasks.map(t => t.status === 'cours' && t.active ? { ...t, startedAt: t.startedAt! + d } : t) } }
/** L'ordre où l'on cuisine : ce qui est lancé, l'étape à l'écran, puis la suite prévue. Un riz qui cuit seul fait passer d'autres étapes devant. */
export const inOrder = (ts: RunTask[], cur?: string): RunTask[] => { const rang = (t: RunTask) => t.startedAt !== undefined ? 0 : t.key === cur ? 1 : 2
  return [...ts].sort((a, b) => rang(a) - rang(b) || (a.startedAt ?? 0) - (b.startedAt ?? 0) || a.start - b.start || Number(a.active) - Number(b.active) || a.step - b.step) }
export function nextTasks(s: Session): { ready: RunTask[]; running: RunTask[] } {
  const done = new Set(s.tasks.filter(t => t.status === 'fini').map(t => t.key)), running = s.tasks.filter(t => t.status === 'cours')
  const hob = running.filter(t => t.res === 'plaque').length, oven = running.filter(t => t.res === 'four')
  const ready = s.tasks.filter(t => t.status === 'attente' && t.after.every(a => done.has(a))
    && (t.res !== 'plaque' || hob < s.hobs) && (t.res !== 'four' || oven.length < 2 && oven.every(o => Math.abs(o.temp! - t.temp!) <= 10)))
  return { ready: ready.sort((a, b) => a.start - b.start || Number(a.active) - Number(b.active)), running }
}
