import { lookup } from 'node:dns'
import http from 'node:http'
import https from 'node:https'
import { BlockList, isIP } from 'node:net'
import { createBrotliDecompress, createGunzip, createInflate } from 'node:zlib'
const priv = new BlockList()
for (const [a, p] of [['0.0.0.0',8],['10.0.0.0',8],['100.64.0.0',10],['127.0.0.0',8],['169.254.0.0',16],['172.16.0.0',12],['192.0.0.0',24],['192.168.0.0',16],['198.18.0.0',15],['224.0.0.0',3]] as const) priv.addSubnet(a, p)
for (const [a, p] of [['::',127],['fc00::',7],['fe80::',10],['ff00::',8]] as const) priv.addSubnet(a, p, 'ipv6')
export const isPrivate = (ip: string) => { const m = ip.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i)?.[1]; return m ? priv.check(m) : priv.check(ip, isIP(ip) === 6 ? 'ipv6' : 'ipv4') }
export class ImportError extends Error {}
const MAX = 4_000_000
function get(url: URL, hops = 0): Promise<string> {
  if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new ImportError('L’adresse doit commencer par http:// ou https://.')
  const host = url.hostname.replace(/^\[|\]$/g, '')
  if (isIP(host) && isPrivate(host)) throw new ImportError('Cette adresse désigne ton réseau local. Colle l’adresse d’un site public.')
  return new Promise((ok, ko) => {
    const req = (url.protocol === 'https:' ? https : http).get(url, { timeout: 12000, headers: { 'user-agent': 'Mozilla/5.0 (compatible; RecipeImport/1.0)', accept: 'text/html', 'accept-encoding': 'gzip, br, deflate' },
      // Vérifié au moment de la connexion : un nom ne peut pas mener au réseau local.
      lookup: (h, o, cb) => lookup(h, { ...o, all: true }, (e, as) => { if (e) return cb(e, '', 4); if (as.some(a => isPrivate(a.address))) return cb(new ImportError('Cette adresse mène à ton réseau local.'), '', 4); if ((o as { all?: boolean }).all) (cb as unknown as (e: null, a: typeof as) => void)(null, as); else cb(null, as[0]!.address, as[0]!.family) }) }, res => {
      const c = res.statusCode ?? 0
      if (c >= 300 && c < 400 && res.headers.location) { res.resume(); if (hops > 4) return ko(new ImportError('Trop de redirections.')); try { get(new URL(res.headers.location, url), hops + 1).then(ok, ko) } catch (e) { ko(e) } return }
      if (c !== 200) { res.resume(); return ko(new ImportError(`Le site a refusé la page (code ${c}). Copie la recette à la main.`)) }
      const enc = res.headers['content-encoding'], body = enc === 'gzip' ? res.pipe(createGunzip()) : enc === 'br' ? res.pipe(createBrotliDecompress()) : enc === 'deflate' ? res.pipe(createInflate()) : res
      const parts: Buffer[] = []; let n = 0
      body.on('data', (d: Buffer) => { n += d.length; if (n > MAX) { req.destroy(); ko(new ImportError('Cette page est trop lourde.')) } else parts.push(d) }); body.on('end', () => ok(Buffer.concat(parts).toString('utf8'))); body.on('error', ko)
    })
    req.on('timeout', () => req.destroy(new ImportError('Le site met trop de temps à répondre.'))); req.on('error', ko)
  })
}
const ENT: Record<string, string> = { amp:'&', lt:'<', gt:'>', quot:'"', apos:"'", nbsp:' ', eacute:'é', egrave:'è', ecirc:'ê', agrave:'à', acirc:'â', ccedil:'ç', ocirc:'ô', icirc:'î', ucirc:'û', ugrave:'ù', oelig:'œ', deg:'°', frac12:'½', frac14:'¼', frac34:'¾', rsquo:'’' }
const point = (n: number) => n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : ''
export const clean = (s: unknown) => String(s ?? '').replace(/<[^>]*>/g, ' ').replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (m, d, h, n) => d ? point(Number(d)) : h ? point(parseInt(h, 16)) : ENT[n] ?? m).replace(/\s+/g, ' ').trim()
type J = Record<string, unknown>
const arr = (x: unknown): unknown[] => Array.isArray(x) ? x : x === undefined || x === null ? [] : [x]
function find(x: unknown, depth = 0): J | null { if (depth > 6) return null; for (const n of arr(x)) { if (!n || typeof n !== 'object') continue; const o = n as J; if (arr(o['@type']).some(t => String(t).toLowerCase() === 'recipe')) return o; for (const k of ['@graph','mainEntity','itemListElement','item']) { const r = find(o[k], depth + 1); if (r) return r } } return null }
const steps = (x: unknown): string[] => arr(x).flatMap((s): string[] => typeof s === 'string' ? s.split(/\n+|<\/(?:p|li)>|<br\s*\/?>/i).map(clean) : s && typeof s === 'object' ? (s as J).itemListElement ? steps((s as J).itemListElement) : [clean((s as J).text ?? (s as J).name)] : []).filter(Boolean)
export function parseRecipe(html: string) {
  for (const m of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    let j: unknown; try { j = JSON.parse(m[1]!.replace(/^\s*<!--|-->\s*$/g, '').replace(/[\u0000-\u001f]+/g, ' ')) } catch { continue }
    const r = find(j); if (!r) continue
    const ingredients = arr(r.recipeIngredient ?? r.ingredients).map(clean).filter(Boolean).slice(0, 80), st = steps(r.recipeInstructions).slice(0, 80)
    if (!ingredients.length) continue
    return { name: clean(r.name) || 'Recette importée', serves: Math.min(50, Math.max(1, Number(String(arr(r.recipeYield).join(' ')).match(/\d+/)?.[0] ?? 4))), ingredients, steps: st }
  }
  throw new ImportError('Aucune recette lisible sur cette page. Tu peux la saisir à la main.')
}
export async function importUrl(raw: string) {
  let u: URL; try { u = new URL(raw.trim()) } catch { throw new ImportError('Cette adresse n’est pas valide.') }
  return { ...parseRecipe(await get(u)), url: u.href }
}
