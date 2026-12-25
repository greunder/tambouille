import { useEffect, useRef, useState } from 'react'
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
export const buzz = (p: number | number[] = 12) => { try { if (navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(p) } catch { /* non géré */ } }
const LEAF = '<path d="M0 0C6 -14 24 -16 32 0C24 14 6 12 0 0Z" fill="#3B9157"/>', RAD = '<path d="M0 -8C-3 -16 -10 -18 -14 -16M0 -8C2 -18 10 -20 14 -15" stroke="#1D5A35" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M0 -9C15 -9 15 9 4 14C2 17 1 22 0 26C-1 22 -2 17 -4 14C-15 9 -15 -9 0 -9Z" fill="#F0386B"/>', BUT = '<rect x="-10" y="-8" width="20" height="16" rx="3" fill="#FFD75E"/>'
/** Pluie de radis, réservée aux vraies réussites. */
export function party() {
  if (calm()) return; buzz([20, 40, 20])
  const box = document.createElement('div'); box.className = 'party'; box.setAttribute('aria-hidden', 'true'); document.body.append(box)
  for (let i = 0; i < 34; i++) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '-34 -34 68 68'); s.innerHTML = [RAD, LEAF, BUT][i % 3]!; const z = 26 + Math.random() * 30; s.style.width = s.style.height = `${z}px`; s.style.left = '50%'; s.style.top = '46%'; box.append(s)
    const a = Math.random() * Math.PI * 2, d = 90 + Math.random() * Math.min(innerWidth, 760) * .5, x = Math.cos(a) * d, y = Math.sin(a) * d * .7 - 130, r = Math.random() * 720 - 360
    s.animate([{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 }, { transform: `translate(${x}px,${y}px) rotate(${r / 2}deg) scale(1)`, opacity: 1, offset: .35, easing: 'cubic-bezier(.4,0,.9,.6)' }, { transform: `translate(${x * 1.25}px,${innerHeight * .75}px) rotate(${r}deg) scale(.9)`, opacity: 0 }], { duration: 1700 + Math.random() * 900, easing: 'cubic-bezier(.1,.8,.3,1)', fill: 'forwards' }) }
  setTimeout(() => box.remove(), 2800)
}
/** Un nombre qui monte jusqu'à sa valeur. */
export function useCount(to: number, ms = 800) { const [v, set] = useState(() => calm() || document.hidden ? to : 0), from = useRef(0); useEffect(() => { if (calm() || document.hidden) { set(to); return } const a = from.current, t0 = performance.now(); let id = 0; const f = (t: number) => { const k = Math.min(1, (t - t0) / ms), e = 1 - (1 - k) ** 3; set(a + (to - a) * e); if (k < 1) id = requestAnimationFrame(f); else from.current = to }; id = requestAnimationFrame(f); const end = setTimeout(() => { from.current = to; set(to) }, ms + 200); return () => { cancelAnimationFrame(id); clearTimeout(end) } }, [to]); return v }
export function Ring({ part, children }: { part: number; children: React.ReactNode }) { const c = 2 * Math.PI * 34; return <div className="ring-t"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34" className="bgc" /><circle cx="40" cy="40" r="34" className="fgc" strokeDasharray={c} strokeDashoffset={c * (1 - Math.max(0, Math.min(1, part)))} transform="rotate(-90 40 40)" /></svg><strong>{children}</strong></div> }
