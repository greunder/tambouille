/** Balayage à deux doigts : un geste = un pas, même si le pavé tactile continue sur son élan. */
export function wheelSwipe(limit = 60) {
  let sum = 0, last = -Infinity, fired = -Infinity, low = Infinity, locked = false
  return (dx: number, dy: number, t: number): { step: -1 | 0 | 1; sum: number } => {
    const v = Math.abs(dx)
    if (t - last > 160) { sum = 0; locked = false }
    last = t
    if (locked) {
      low = Math.min(low, v)
      // L'élan ne fait que ralentir : une nette reprise de vitesse est un nouveau geste.
      if (t - fired > 300 && v > low * 2 + 12) { locked = false; sum = 0 } else return { step: 0, sum: 0 }
    }
    if (v <= Math.abs(dy)) return { step: 0, sum }
    sum = Math.sign(dx) === Math.sign(sum) ? sum + dx : dx
    if (Math.abs(sum) < limit) return { step: 0, sum }
    const step = sum > 0 ? 1 : -1; locked = true; fired = t; low = v; sum = 0
    return { step, sum: 0 }
  }
}
