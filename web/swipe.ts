import { useCallback, useRef, useState, type MouseEvent as ME, type PointerEvent as PE } from 'react'
import { wheelSwipe } from '../core/wheel.ts'
/** Balayage horizontal : assez loin, ou assez vite. Le défilement vertical reste au navigateur (touch-action: pan-y). */
export function useSwipe({ next, back, canNext = true, canBack = true }: { next: (dx: number) => void; back: (dx: number) => void; canNext?: boolean; canBack?: boolean }) {
  const [dx, setDx] = useState(0), g = useRef<{ id: number; x: number; y: number; t: number; dx: number; on: boolean } | null>(null), swallow = useRef(false)
  const stop = () => { g.current = null; setDx(0) }
  const now = useRef({ next, back, canNext, canBack }); now.current = { next, back, canNext, canBack }
  // Pavé tactile : écouteur non passif, sinon le navigateur part à la page précédente.
  const off = useRef<(() => void) | null>(null), ref = useCallback((el: HTMLElement | null) => { off.current?.(); off.current = null; if (!el) return
    const w = wheelSwipe(); let rest: ReturnType<typeof setTimeout>
    const f = (e: WheelEvent) => { if (e.ctrlKey || (e.target as HTMLElement).closest('.player dialog')) return; const n = now.current, side = Math.abs(e.deltaX) > Math.abs(e.deltaY), k = e.deltaMode === 1 ? 16 : 1, r = w(e.deltaX * k, e.deltaY * k, e.timeStamp)
      if (side) e.preventDefault(); clearTimeout(rest); rest = setTimeout(() => setDx(0), 120)
      setDx(-r.sum * ((r.sum > 0 ? n.canNext : n.canBack) ? 1 : .2)); if (r.step > 0 && n.canNext) n.next(-r.sum); else if (r.step < 0 && n.canBack) n.back(-r.sum) }
    el.addEventListener('wheel', f, { passive: false }); off.current = () => { clearTimeout(rest); el.removeEventListener('wheel', f) } }, [])
  return { dx, bind: { ref,
    onPointerDown: (e: PE<HTMLElement>) => { swallow.current = false; if (g.current || (e.pointerType === 'mouse' && e.button) || (e.target as HTMLElement).closest('.player dialog')) return; g.current = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, dx: 0, on: false } },
    onPointerMove: (e: PE<HTMLElement>) => { const q = g.current; if (!q || q.id !== e.pointerId) return; const x = e.clientX - q.x, y = e.clientY - q.y
      if (!q.on) { if (Math.abs(x) < 10 && Math.abs(y) < 10) return; if (Math.abs(x) <= Math.abs(y)) { g.current = null; return } q.on = true; e.currentTarget.setPointerCapture(e.pointerId) }
      q.dx = x; setDx((x < 0 ? canNext : canBack) ? x : x * .2) },
    onPointerUp: (e: PE<HTMLElement>) => { const q = g.current; if (!q || q.id !== e.pointerId) return; stop(); if (!q.on) return; swallow.current = true; setTimeout(() => { swallow.current = false }, 50)
      const x = q.dx, fast = Math.abs(x) > 24 && Math.abs(x) / Math.max(1, e.timeStamp - q.t) > .4; if (Math.abs(x) < 60 && !fast) return; if (x < 0) { if (canNext) next(x) } else if (canBack) back(x) },
    onPointerCancel: stop,
    // Un balayage parti d'un bouton ne doit pas l'activer.
    onClickCapture: (e: ME) => { if (swallow.current) { swallow.current = false; e.preventDefault(); e.stopPropagation() } },
  } }
}
