import type { Aisle, Line, Unit } from './types.ts'
import { BASICS, INGREDIENTS, lineCost } from './ingredients.ts'
import { norm } from './text.ts'
export interface Need { lines: { key: string; qty: number | null; unit: string }[]; factor: number; from: string }
export interface ShoppingLine { id: string; name: string; aisle: Aisle | 'À classer'; qty: number | null; unit: string; from: string[]; inPantry: number; toBuy: number | null; covered: boolean; cost: number }
export interface PantryItem { key: string; qty: number | null; until?: string }
const CONV: Record<string, [Unit, number]> = { kg: ['g', 1000], g: ['g', 1], l: ['ml', 1000], cl: ['ml', 10], ml: ['ml', 1], tsp: ['ml', 5], tbsp: ['ml', 15], pcs: ['pcs', 1] }
export const AISLES: ShoppingLine['aisle'][] = ['Fruits et légumes','Boucherie et poisson','Crèmerie et œufs','Épicerie','Épices et condiments','Boulangerie','Surgelés','Boissons','À classer']
export function buildShopping(needs: Need[], pantry: PantryItem[] = []): ShoppingLine[] {
  const m = new Map<string, ShoppingLine>()
  for (const n of needs) for (const l of n.lines) {
    const [unit, k] = CONV[l.unit] ?? [l.unit, 1], id = `${norm(l.key)}|${unit}`, ing = INGREDIENTS.get(l.key)
    if (norm(l.key) === 'eau') continue
    const e = m.get(id) ?? { id, name: l.key, aisle: ing?.aisle ?? 'À classer', qty: null, unit, from: [], inPantry: 0, toBuy: null, covered: false, cost: 0 }
    if (l.qty !== null) e.qty = (e.qty ?? 0) + l.qty * k * n.factor
    if (!e.from.includes(n.from)) e.from.push(n.from)
    m.set(id, e)
  }
  for (const e of m.values()) {
    const p = pantry.find(x => norm(x.key) === norm(e.name))
    if (e.qty !== null && e.unit === 'pcs') e.qty = Math.ceil(e.qty - 1e-6)
    const have = p ? p.qty ?? Infinity : 0
    e.inPantry = have; e.covered = e.qty === null ? !!p : have >= e.qty
    e.toBuy = e.qty === null ? null : Math.max(0, e.qty - have)
    if (e.toBuy !== null && e.unit === 'pcs') e.toBuy = Math.ceil(e.toBuy)
    e.cost = e.covered ? 0 : lineCost(e.name, e.toBuy)
  }
  return [...m.values()].sort((a, b) => AISLES.indexOf(a.aisle) - AISLES.indexOf(b.aisle) || a.name.localeCompare(b.name, 'fr'))
}
export const basicPantry = (): PantryItem[] => BASICS.map(key => ({ key, qty: null }))
export const linesOf = (ls: Line[]) => ls.map(({ key, qty, unit }) => ({ key, qty, unit }))
