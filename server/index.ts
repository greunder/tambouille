import { fileURLToPath } from 'node:url'
import { buildApp } from './app.ts'
import { loadCatalog } from './catalog.ts'
import { openDb } from './db.ts'
const port = Number(process.env.PORT ?? 4747)
const app = buildApp(openDb(process.env.TAMBOUILLE_DB ?? fileURLToPath(new URL('../perso/tambouille.db', import.meta.url))), loadCatalog(), port)
await app.listen({ port, host: '127.0.0.1' })
console.log(`Tambouille est prête : http://localhost:${port}`)
for (const s of ['SIGINT', 'SIGTERM'] as const) process.on(s, () => void app.close().then(() => process.exit(0)))
