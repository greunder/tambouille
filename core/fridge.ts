import type { Portions } from './session.ts'
export interface Box { id: string; recipeId: string; name: string; portions: number; cookedAt: number; place: 'frigo' | 'congélateur'; until: number; fridgeDays: number; freezeMonths: number; reheat: string; thawed?: boolean }
export const DAY = 86400000
const endOfDay = (t: number) => new Date(t).setHours(23, 59, 59, 999)
export const fridgeUntil = (cooked: number, days: number) => endOfDay(new Date(cooked).setDate(new Date(cooked).getDate() + days))
export const freezeUntil = (from: number, months: number) => { const d = new Date(from); d.setMonth(d.getMonth() + months); return endOfDay(d.getTime()) }
export const toBoxes = (ps: Portions[], now: number): Box[] => ps.flatMap(p => {
  const base = { recipeId: p.recipeId, name: p.name, cookedAt: now, fridgeDays: p.fridgeDays, freezeMonths: p.freezeMonths, reheat: p.reheat }, cold = p.portions - p.freeze
  return [...(cold > 0 ? [{ ...base, id: `${p.recipeId}-${now}-f`, portions: cold, place: 'frigo' as const, until: fridgeUntil(now, p.fridgeDays) }] : []), ...(p.freeze > 0 ? [{ ...base, id: `${p.recipeId}-${now}-c`, portions: p.freeze, place: 'congélateur' as const, until: freezeUntil(now, p.freezeMonths) }] : [])]
})
export const boxStatus = (b: Box, now: number): 'dépassé' | 'aujourd’hui' | 'bientôt' | 'bon' => now > b.until ? 'dépassé' : b.place === 'frigo' && b.until - now < DAY ? 'aujourd’hui' : b.place === 'frigo' && b.until - now < 2 * DAY ? 'bientôt' : 'bon'
export const canFreeze = (b: Box, now: number) => b.place === 'frigo' && !b.thawed && b.freezeMonths > 0 && now - b.cookedAt < 2 * DAY
export const freezeBox = (b: Box, now: number): Box => canFreeze(b, now) ? { ...b, place: 'congélateur', until: freezeUntil(now, b.freezeMonths) } : b
/** Une fois décongelé : à finir le lendemain au plus tard, sans recongeler. */
export const thawBox = (b: Box, now: number): Box => ({ ...b, place: 'frigo', thawed: true, until: fridgeUntil(now, 1) })
export const eat = (bs: Box[], id: string, n = 1) => bs.map(b => b.id === id ? { ...b, portions: b.portions - n } : b).filter(b => b.portions > 0)
