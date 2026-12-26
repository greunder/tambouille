export const ALLERGENS = ['gluten','lait','oeuf','poisson','crustaces','mollusques','soja','arachide','fruits_a_coque','sesame','moutarde','celeri','sulfites','lupin'] as const
export type Allergen = typeof ALLERGENS[number]
export const ALLERGEN_LABEL: Record<Allergen, string> = { gluten:'Gluten', lait:'Lait', oeuf:'Œuf', poisson:'Poisson', crustaces:'Crustacés', mollusques:'Mollusques', soja:'Soja', arachide:'Arachide', fruits_a_coque:'Fruits à coque', sesame:'Sésame', moutarde:'Moutarde', celeri:'Céleri', sulfites:'Sulfites', lupin:'Lupin' }

export type Diet = 'omnivore' | 'pescetarien' | 'vegetarien' | 'vegan'
/** v végétal, l laitage, o œuf, m miel, p poisson et fruits de mer, k porc, b autre viande */
export type Kind = 'v' | 'l' | 'o' | 'm' | 'p' | 'k' | 'b'
export type Unit = 'g' | 'ml' | 'pcs'
export type Aisle = 'Fruits et légumes' | 'Boucherie et poisson' | 'Crèmerie et œufs' | 'Épicerie' | 'Épices et condiments' | 'Surgelés' | 'Boulangerie' | 'Boissons'

export interface Ingredient { key: string; aisle: Aisle; unit: Unit; price: number; allergens: Allergen[]; kind: Kind; alcohol?: boolean }
/** qty null : à convenance */
export interface Line { key: string; qty: number | null; unit: string; note?: string }
export type Resource = 'plaque' | 'four'
export interface Step { id: number; text: string; min: number; active: boolean; res?: Resource; temp?: number; after: number[] }
export type Season = 'printemps' | 'ete' | 'automne' | 'hiver'

export interface Recipe {
  id: string; name: string; desc: string; cuisine: string; serves: number
  lines: Line[]; steps: Step[]; seasons: Season[]
  fridgeDays: number; freezeMonths: number; reheat: string
  tags: string[]; blender?: boolean
  allergens: Allergen[]; diet: Diet; pork: boolean; costPerServing: number
  /** Recette du catalogue ou importée : temps estimés, allergènes à vérifier. */
  approx?: boolean; credit?: string; url?: string; license?: string; machine?: boolean
}
export interface Profile {
  done: boolean; people: number; meals: number; mealsPerDay: 1 | 2
  diet: Diet; noPork: boolean; allergies: Allergen[]; dislikes: string[]
  hobs: number; oven: boolean; blender: boolean; freezer: boolean
  sessionMin: number; budget: number | null; alcohol: boolean
  /** Boutons précédent et suivant dans le lecteur, en plus du balayage. */
  navButtons: boolean
  refMealPrice: number; refCookMin: number
}
export const DEFAULT_PROFILE: Profile = { done:false, people:2, meals:8, mealsPerDay:2, diet:'omnivore', noPork:false, allergies:[], dislikes:[], hobs:3, oven:true, blender:true, freezer:true, sessionMin:120, budget:null, alcohol:false, navButtons:false, refMealPrice:9, refCookMin:35 }
