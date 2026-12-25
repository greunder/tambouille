export const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/œ/g, 'oe').replace(/['’]/g, ' ').replace(/\s+/g, ' ').trim()
/** Générateur pseudo-aléatoire reproductible. */
export function rng(seed: number) {
  let a = seed >>> 0
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}
export const shuffle = <T,>(xs: readonly T[], r: () => number): T[] => { const a = [...xs]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!] } return a }
const frac: [number, string][] = [[0.25,'¼'],[0.5,'½'],[0.75,'¾']]
export function fmtQty(q: number | null, unit: string): string {
  if (q === null) return ''
  if (unit === 'g' || unit === 'ml') {
    if (q >= 1000) return `${(q / 1000).toLocaleString('fr-FR', { maximumFractionDigits: 2 })} ${unit === 'g' ? 'kg' : 'l'}`
    return `${q < 10 ? Math.round(q * 10) / 10 : Math.round(q)} ${unit}`.replace('.', ',')
  }
  const r = Math.round(q * 4) / 4, w = Math.floor(r), f = frac.find(x => x[0] === r - w)?.[1] ?? ''
  if (r === 0) return '¼'
  return w ? `${w}${f ? ' ' + f : ''}` : f
}
export const fmtMin = (m: number) => m < 60 ? `${Math.round(m)} min` : `${Math.floor(m / 60)} h${Math.round(m % 60) ? ' ' + String(Math.round(m % 60)).padStart(2, '0') : ''}`

const WORD: Record<string, string> = { ail: 'gousse', laurier: 'feuille' }
/** Quantité d'un ingrédient précis : « 4 gousses » pour l'ail. */
export function qtyOf(key: string, q: number | null, unit: string): string { const t = fmtQty(q, unit), w = WORD[key]; return q !== null && w && (unit === 'pcs' || !unit) ? `${t} ${w}${q >= 2 ? 's' : ''}` : t }

/** « 2 oignon » devient « 2 oignons ». Ne touche pas aux grammes ni aux gousses. */
export function counted(key: string, qty: string): string {
  if (!/^\d+([,.]\d+)?$/.test(qty) || Number(qty.replace(',', '.')) < 2) return key
  const ws = key.split(' '), stop = ws.findIndex(w => /^(de|du|des|à|au|aux|en|d’.*|d'.*)$/.test(w))
  return ws.map((w, i) => (stop >= 0 && i >= stop) || /[sxz]$/.test(w) ? w : /(eau|chou)$/.test(w) ? w + 'x' : w + 's').join(' ')
}
