import { expect, test } from 'vitest'
import { buildApp, lanIps } from '../server/app.ts'
import { openDb } from '../server/db.ts'
import { loadCatalog } from '../server/catalog.ts'
test.skipIf(!lanIps().length)('téléphone : refusé sans code, accepté après jumelage, bloqué après cinq erreurs', async () => {
  const app = buildApp(openDb(':memory:'), loadCatalog(), 45871), remote = { headers: { host: `${lanIps()[0]}:45872` }, remoteAddress: '192.168.1.9' }
  const on = (await app.inject({ method: 'POST', url: '/api/lan', payload: { on: true } })).json() as { pin: string }
  const pair = (pin: string) => app.inject({ ...remote, method: 'POST', url: '/api/pair', payload: { pin } })
  expect((await app.inject({ ...remote, url: '/api/state' })).statusCode).toBe(401)
  const ok = await pair(on.pin); expect(ok.statusCode).toBe(200)
  const cookie = String(ok.headers['set-cookie']).split(';')[0]!
  expect((await app.inject({ ...remote, headers: { ...remote.headers, cookie }, url: '/api/state' })).statusCode).toBe(200)
  expect((await app.inject({ ...remote, headers: { ...remote.headers, cookie }, url: '/api/lan' })).statusCode).toBe(403)
  expect((await pair(on.pin)).statusCode).toBe(401)
  for (let i = 0; i < 4; i++) await pair('xxxxxx')
  expect((await pair('xxxxxx')).statusCode).toBe(429)
  await app.close()
})
