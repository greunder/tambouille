import type { CatalogRecipe } from '../core/catalog.ts'
import { makeCatalog, readDrinks, readQuery, type Catalog, type Drink } from '../core/search.ts'
/** Version web : pas de serveur. Mêmes adresses que server/app.ts, mais tout vit dans ce navigateur. */
export const KEYS = ['profile', 'menu', 'shopping', 'pantry', 'session', 'fridge', 'history', 'added', 'apero', 'lab']
type Doc = { version: number; value: unknown }
const at = (k: string) => `tambouille/${k}`
const get = (k: string): Doc => { try { const d = JSON.parse(localStorage.getItem(at(k)) ?? 'null') as Doc | null; return d && Number.isInteger(d.version) ? d : { version: 0, value: null } } catch { return { version: 0, value: null } } }
const put = (k: string, version: number, value: unknown): Doc => { const d = { version, value }; localStorage.setItem(at(k), JSON.stringify(d)); return d }
const all = () => Object.fromEntries(KEYS.map(k => [k, get(k)]))
const json = (x: unknown, status = 200) => new Response(JSON.stringify(x), { status, headers: { 'content-type': 'application/json' } }), no = (error: string, status = 404) => json({ error }, status)
let cat: Promise<Catalog> | null = null
const file = async <T,>(f: string): Promise<T> => { const r = await fetch(`${import.meta.env.BASE_URL}catalogue/${f}`); if (!r.ok) throw new Error(); return await r.json() as T }
const catalog = () => cat ??= Promise.all([file<CatalogRecipe[]>('recettes.json'), file<Drink[]>('boissons.json')]).then(([r, d]) => makeCatalog(r, [], d)).catch(e => { cat = null; throw e })
export const backup = () => JSON.stringify({ app: 'tambouille', format: 1, exportedAt: new Date().toISOString(), data: Object.fromEntries(KEYS.map(k => [k, get(k).value])) })
export async function handle(url: string, o: { method?: string; body?: string } = {}): Promise<Response> {
  const u = new URL(url, 'http://x'), p = u.pathname, q = Object.fromEntries(u.searchParams), body = () => JSON.parse(o.body ?? '{}') as Record<string, unknown>
  if (p === '/api/state') return json(all())
  if (p.startsWith('/api/state/')) { const k = p.slice(11), b = body(), c = get(k); if (!KEYS.includes(k)) return no('Demande invalide.', 400); return c.version !== b.version ? json(c, 409) : json(put(k, c.version + 1, b.value)) }
  if (p === '/api/import-data') { const b = body() as { app?: string; format?: number; data?: Record<string, unknown> }; if (b.app !== 'tambouille' || b.format !== 1 || !b.data || typeof b.data !== 'object') return no('Ce fichier n’est pas une sauvegarde Tambouille.', 400); for (const k of KEYS) if (k in b.data) put(k, get(k).version + 1, b.data[k]); return json(all()) }
  if (p === '/api/ai') return json({ ready: false })
  if (p === '/api/catalog' || p.startsWith('/api/catalog/') || p === '/api/drinks') {
    let c: Catalog; try { c = await catalog() } catch { return no('Le catalogue ne se charge pas. Vérifie ta connexion.', 503) }
    if (p === '/api/drinks') return json(c.searchDrinks(readDrinks(q))); if (p === '/api/catalog') return json(c.search(readQuery(q)))
    const r = c.get(decodeURIComponent(p.slice(13))); return r ? json(r) : no('Recette introuvable.')
  }
  return no('Indisponible dans la version web.')
}
