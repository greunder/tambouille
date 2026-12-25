import Fastify, { type FastifyRequest } from 'fastify'
import fastifyStatic from '@fastify/static'
import { existsSync } from 'node:fs'
import { createServer, type Server } from 'node:http'
import { randomBytes, randomInt, timingSafeEqual } from 'node:crypto'
import { networkInterfaces } from 'node:os'
import { fileURLToPath } from 'node:url'
import { KEYS, type Db } from './db.ts'
import type { Catalog } from './catalog.ts'
import { readDrinks, readQuery } from '../core/search.ts'
import { ImportError, importUrl } from './import-url.ts'
import { aiReady, idea, translateSteps } from './ollama.ts'
import { detectAllergens } from '../core/catalog.ts'
import { ALLERGENS, ALLERGEN_LABEL, type Allergen } from '../core/types.ts'
const LOOP = new Set(['127.0.0.1','::1','::ffff:127.0.0.1']), same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b))
export const lanIps = () => Object.values(networkInterfaces()).flat().filter(i => i && !i.internal && i.family === 'IPv4').map(i => i!.address)
export function buildApp(db: Db, catalog: Catalog, port = 4747) {
  const app = Fastify({ bodyLimit: 8_000_000 }), code = () => String(randomInt(0, 1_000_000)).padStart(6, '0')
  let lan: Server | null = null, pin = code(), fails = 0, blockedUntil = 0
  const token = db.secret('token') ?? (() => { const t = randomBytes(32).toString('hex'); db.setSecret('token', t); return t })()
  const local = (r: FastifyRequest) => LOOP.has(r.socket.remoteAddress ?? '')
  app.addHook('onRequest', async (req, rep) => {
    // Un site tiers ne doit pas pouvoir piloter l'app par le navigateur.
    const host = (req.headers.host ?? '').replace(/:\d+$/, ''), okHost = ['localhost','127.0.0.1','[::1]'].includes(host) || (lan !== null && lanIps().includes(host))
    if (!okHost) return rep.code(403).send({ error: 'Adresse non reconnue.' })
    const o = req.headers.origin; if (o) { let h = ''; try { h = new URL(o).hostname } catch { /* origine opaque */ } if (h !== host && !(local(req) && ['localhost','127.0.0.1'].includes(h))) return rep.code(403).send({ error: 'Origine refusée.' }) }
    if (local(req) || !req.url.startsWith('/api/') || req.url === '/api/pair') return
    const t = req.headers.cookie?.match(/(?:^|;\s*)tambouille=([\da-f]+)/)?.[1]
    if (!t || !same(t, token)) return rep.code(401).send({ error: 'Entre le code affiché sur le Mac.' })
  })
  app.setErrorHandler((e: Error & { statusCode?: number }, _r, rep) => rep.code(e instanceof ImportError ? 422 : e.statusCode ?? 500).send({ error: e.message }))
  app.get('/api/state', async () => db.all())
  app.put<{ Params: { key: string }; Body: { version: number; value: unknown } }>('/api/state/:key', async (req, rep) => {
    if (!(KEYS as readonly string[]).includes(req.params.key) || !Number.isInteger(req.body?.version) || req.body.value === undefined) return rep.code(400).send({ error: 'Demande invalide.' })
    return db.put(req.params.key, req.body.version, req.body.value) ?? rep.code(409).send(db.get(req.params.key))
  })
  app.get('/api/export', async (_r, rep) => rep.header('content-disposition', 'attachment; filename="tambouille-sauvegarde.json"').send({ app: 'tambouille', format: 1, exportedAt: new Date().toISOString(), data: Object.fromEntries(KEYS.map(k => [k, db.get(k).value])) }))
  app.post<{ Body: { app?: string; format?: number; data?: Record<string, unknown> } }>('/api/import-data', async (req, rep) => { const b = req.body; if (b?.app !== 'tambouille' || b.format !== 1 || !b.data || typeof b.data !== 'object') return rep.code(400).send({ error: 'Ce fichier n’est pas une sauvegarde Tambouille.' }); db.restore(b.data); return db.all() })
  app.get<{ Querystring: Record<string, string> }>('/api/catalog', async req => catalog.search(readQuery(req.query)))
  app.get<{ Params: { id: string } }>('/api/catalog/:id', async (req, rep) => catalog.get(req.params.id) ?? rep.code(404).send({ error: 'Recette introuvable.' }))
  app.get<{ Querystring: Record<string, string> }>('/api/drinks', async req => catalog.searchDrinks(readDrinks(req.query)))
  app.post<{ Body: { url: string } }>('/api/import-url', async req => importUrl(String(req.body?.url ?? '')))
  app.get('/api/ai', async () => ({ ready: await aiReady() }))
  app.post<{ Params: { id: string } }>('/api/ai/translate/:id', async (req, rep) => { const r = catalog.get(req.params.id); if (!r) return rep.code(404).send({ error: 'Recette introuvable.' }); if (r.stepsLang !== 'fr') { const s = await translateSteps(r.steps, r.stepsLang); catalog.translated(r.id, { steps: s }) } return catalog.get(r.id) })
  app.post<{ Body: { kind: 'plat' | 'cocktail'; context: string } }>('/api/ai/idea', async (req, rep) => {
    const p = db.get('profile').value as { diet?: string; allergies?: Allergen[]; dislikes?: string[]; noPork?: boolean; alcohol?: boolean } | null, al = (p?.allergies ?? []).filter(a => ALLERGENS.includes(a)), kind = req.body?.kind === 'cocktail' ? 'cocktail' : 'plat'
    const rules = [`régime ${p?.diet ?? 'omnivore'}`, al.length ? `aucun de ces allergènes : ${al.map(a => ALLERGEN_LABEL[a]).join(', ')}` : '', p?.noPork ? 'sans porc' : '', p?.dislikes?.length ? `sans ${p.dislikes.join(', ')}` : '', kind === 'plat' || !p?.alcohol ? 'sans alcool' : 'une seule dose d’alcool au maximum'].filter(Boolean).join(' ; ')
    const r = await idea(kind, String(req.body?.context ?? '').slice(0, 300), rules)
    // L'IA peut se tromper : on revérifie avant d'afficher.
    if (detectAllergens([r.nom, ...r.ingredients]).some(a => al.includes(a))) return rep.code(422).send({ error: 'L’idée contenait un de tes allergènes. Elle a été écartée, relance.' })
    const plain = (t: string) => t.replace(/\*\*|__/g, '').trim()
    return { nom: plain(r.nom), pitch: plain(r.pitch), ingredients: r.ingredients.map(plain), etapes: r.etapes.map(plain) }
  })
  const lanInfo = () => ({ on: lan !== null, pin: lan ? pin : null, urls: lan ? lanIps().map(i => `http://${i}:${port + 1}`) : [] })
  app.get('/api/lan', async (req, rep) => local(req) ? lanInfo() : rep.code(403).send({ error: 'Réglage réservé au Mac.' }))
  app.post<{ Body: { on: boolean } }>('/api/lan', async (req, rep) => { if (!local(req)) return rep.code(403).send({ error: 'Réglage réservé au Mac.' }); await setLan(req.body?.on === true); return lanInfo() })
  app.post<{ Body: { pin: string } }>('/api/pair', async (req, rep) => {
    if (!lan || Date.now() < blockedUntil) return rep.code(429).send({ error: 'Trop d’essais. Attends une minute, un nouveau code est affiché sur le Mac.' })
    if (!same(String(req.body?.pin ?? ''), pin)) { if (++fails >= 5) { fails = 0; pin = code(); blockedUntil = Date.now() + 60000 } return rep.code(401).send({ error: 'Code incorrect.' }) }
    fails = 0; pin = code(); return rep.header('set-cookie', `tambouille=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=31536000`).send({ ok: true })
  })
  async function setLan(on: boolean) { if (on && !lan) { await app.ready(); const s = createServer((q, r) => app.routing(q, r)); await new Promise<void>((ok, ko) => { s.once('error', ko); s.listen(port + 1, '0.0.0.0', ok) }); lan = s; pin = code() } else if (!on && lan) { const s = lan; lan = null; s.closeAllConnections(); await new Promise(r => s.close(r)) } }
  app.addHook('onClose', async () => { await setLan(false) })
  const dist = fileURLToPath(new URL('../dist', import.meta.url))
  if (existsSync(dist)) app.register(fastifyStatic, { root: dist })
  return app
}
