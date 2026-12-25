import { expect, test } from 'vitest'
import { wheelSwipe } from '../core/wheel.ts'
const run = (w: ReturnType<typeof wheelSwipe>, xs: number[], t0: number, dy = 0) => xs.reduce((a, x, i) => a + w(x, dy, t0 + i * 16).step, 0)
const inertia = [4, 12, 30, 45, 50, ...Array.from({ length: 50 }, (_, i) => 48 * .92 ** i)]
test('un balayage avec élan ne passe qu’une étape', () => {
  expect(run(wheelSwipe(), inertia, 0)).toBe(1)
  expect(run(wheelSwipe(), inertia.map(x => -x), 0)).toBe(-1)
})
test('deux balayages de suite passent deux étapes, même pendant l’élan', () => {
  const w = wheelSwipe(); expect(run(w, inertia.slice(0, 32), 0) + run(w, inertia, 32 * 16)).toBe(2)
})
test('défilement vertical et petit frôlement ne font rien', () => {
  expect(run(wheelSwipe(), inertia, 0, 90)).toBe(0); expect(run(wheelSwipe(), [3, 5, 8, 4], 0)).toBe(0)
})
