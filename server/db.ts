import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
export const KEYS = ['profile','menu','shopping','pantry','session','fridge','history','added','apero','lab'] as const
export type Doc = { version: number; value: unknown }
export function openDb(path: string) {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true })
  const db = new DatabaseSync(path)
  db.exec('PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS docs(key TEXT PRIMARY KEY, version INTEGER NOT NULL, value TEXT NOT NULL); CREATE TABLE IF NOT EXISTS secrets(key TEXT PRIMARY KEY, value TEXT NOT NULL)')
  const get = (key: string): Doc => { const r = db.prepare('SELECT version, value FROM docs WHERE key=?').get(key) as { version: number; value: string } | undefined; return r ? { version: r.version, value: JSON.parse(r.value) } : { version: 0, value: null } }
  const write = (key: string, version: number, value: unknown) => db.prepare('INSERT INTO docs VALUES(?,?,?) ON CONFLICT(key) DO UPDATE SET version=excluded.version, value=excluded.value').run(key, version, JSON.stringify(value))
  return {
    get, all: () => Object.fromEntries(KEYS.map(k => [k, get(k)])) as Record<string, Doc>,
    /** null si la version est périmée. */
    put(key: string, version: number, value: unknown): Doc | null { const c = get(key); if (c.version !== version) return null; write(key, version + 1, value); return { version: version + 1, value } },
    restore(values: Record<string, unknown>) { db.exec('BEGIN'); try { for (const k of KEYS) if (k in values) write(k, get(k).version + 1, values[k]); db.exec('COMMIT') } catch (e) { db.exec('ROLLBACK'); throw e } },
    secret: (k: string) => (db.prepare('SELECT value FROM secrets WHERE key=?').get(k) as { value: string } | undefined)?.value,
    setSecret: (k: string, v: string) => { db.prepare('INSERT INTO secrets VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run(k, v) },
    close: () => db.close(),
  }
}
export type Db = ReturnType<typeof openDb>
