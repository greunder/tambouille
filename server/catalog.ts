import { appendFileSync, existsSync, readFileSync } from 'node:fs'
import type { CatalogRecipe } from '../core/catalog.ts'
import { makeCatalog, type Drink, type Title } from '../core/search.ts'
export type { Catalog, Drink, Query } from '../core/search.ts'
const DIR = new URL('../data/catalog/', import.meta.url), T = new URL('traductions.jsonl', DIR)
const read = <X,>(f: string): X[] => { const u = new URL(f, DIR); return existsSync(u) ? readFileSync(u, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l) as X) : [] }
export const loadCatalog = () => makeCatalog(read<CatalogRecipe>('recettes.jsonl'), read<Title>('traductions.jsonl'), read<Drink>('boissons.jsonl'), t => appendFileSync(T, JSON.stringify(t) + '\n'))
