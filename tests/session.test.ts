import { expect, test } from 'vitest'
import { RECIPES } from '../data/recipes/index.ts'
import { schedule } from '../core/scheduler.ts'
import { addTime, createSession, finishTask, inOrder, nextTasks, pause, remaining, resume, startTask } from '../core/session.ts'
import { boxStatus, canFreeze, DAY, eat, thawBox, toBoxes } from '../core/fridge.ts'
const mk = (n: number, hobs: number) => createSession(schedule(RECIPES.slice(0, n).map(recipe => ({ recipe, factor: 1 })), { hobs, oven: true }), [], hobs, 0)
test('une session se termine toujours, même avec une plaque', () => { let s = mk(4, 1), now = 0, guard = 0; while (!s.finishedAt && guard++ < 500) { const { ready, running } = nextTasks(s); now += 60000; const t = ready[0]; s = t ? startTask(s, t.key, now) : finishTask(s, running[0]!.key, now); if (t?.active) s = finishTask(s, t.key, now) } expect(s.finishedAt).toBeGreaterThan(0) })
test('minuteur selon l’horloge après fermeture', () => { let s = startTask(mk(1, 2), '0:0', 1000); s = JSON.parse(JSON.stringify(s)); expect(remaining(s.tasks[0]!, 1000 + 120000)).toBe(s.tasks[0]!.min * 60 - 120) })
test('dépassé puis +5 min : il reste 5 min', () => { const s = startTask(mk(1, 2), '0:0', 0), late = (s.tasks[0]!.min + 3) * 60000; expect(remaining(addTime(s, '0:0', 5, late).tasks[0]!, late)).toBe(300) })
test('la pause arrête les gestes, pas la cuisson', () => { let s = startTask(mk(1, 2), '0:0', 0); s = startTask(s, '0:3', 0); const r = resume(pause(s, 60000), 660000); expect(remaining(r.tasks.find(t => t.key === '0:0')!, 660000)).toBe(r.tasks[0]!.min * 60 - 60); expect(remaining(r.tasks.find(t => t.key === '0:3')!, 660000)).toBe(20 * 60 - 660) })
test('frigo', () => {
  const now = new Date('2026-12-25T18:00').getTime(), b = toBoxes([{ recipeId: 'x', name: 'X', portions: 6, freeze: 2, fridgeDays: 3, freezeMonths: 2, reheat: '' }], now)
  expect(b.map(x => [x.place, x.portions])).toEqual([['frigo', 4], ['congélateur', 2]])
  expect(boxStatus(b[0]!, now + 3 * DAY)).toBe('aujourd’hui'); expect(boxStatus(b[0]!, now + 4 * DAY)).toBe('dépassé')
  expect(canFreeze(b[0]!, now + 3 * DAY)).toBe(false); expect(canFreeze(thawBox(b[1]!, now), now)).toBe(false); expect(eat(b, b[1]!.id, 2).length).toBe(1)
})
test('les étapes suivent l’ordre de la cuisine, sans trou', () => { for (const recipe of RECIPES) { let s = createSession(schedule([{ recipe, factor: 1 }], { hobs: 2, oven: true }), [], 2, 0), now = 0, vu = 0; for (let i = 0; i < 200 && !s.finishedAt; i++) { now += 1000; const { ready, running } = nextTasks(s), t = ready[0]; if (!t) { s = finishTask(s, running[0]!.key, now); continue } const o = inOrder(s.tasks, t.key), n = o.findIndex(x => x.key === t.key); expect(n, recipe.id).toBe(vu++); expect(o.slice(0, n).every(x => x.startedAt !== undefined), recipe.id).toBe(true); s = startTask(s, t.key, now); if (t.active) s = finishTask(s, t.key, now) } expect(vu, recipe.id).toBe(s.tasks.length) } })
