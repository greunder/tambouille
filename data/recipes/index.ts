import { make } from '../../core/recipe.ts'
import a from './plats-vege.ts'
import b from './plats-viande-poisson.ts'
import c from './soupes-salades-bases.ts'
import type { Recipe } from '../../core/types.ts'
export const RECIPES: Recipe[] = [...a, ...b, ...c].map(make)
