import type { Profile } from './types.ts'
export interface Done { at: number; portions: number; meals: number; minutes: number; cost: number; recipeIds: string[]; vegan: number; priced?: number }
export interface History { sessions: Done[]; eaten: number; aperos: number; imported: number; mysteries: string[] }
export const EMPTY: History = { sessions: [], eaten: 0, aperos: 0, imported: 0, mysteries: [] }
/** Calcul affiché tel quel dans l'app. Jamais négatif. */
export function totals(h: History, p: Pick<Profile, 'refMealPrice' | 'refCookMin'>) {
  const s = h.sessions, portions = s.reduce((a, x) => a + x.portions, 0), meals = s.reduce((a, x) => a + x.meals, 0), minutes = s.reduce((a, x) => a + x.minutes, 0), cost = s.reduce((a, x) => a + x.cost, 0), priced = s.reduce((a, x) => a + (x.priced ?? x.portions), 0)
  return { priced, portions, meals, minutes, cost, savedMin: Math.max(0, meals * p.refCookMin - minutes), savedEur: Math.max(0, priced * p.refMealPrice - cost) }
}
export function badges(h: History, p: Pick<Profile, 'refMealPrice' | 'refCookMin'>) {
  const t = totals(h, p), n = h.sessions.length, ids = new Set(h.sessions.flatMap(s => s.recipeIds)).size
  const b = (id: string, name: string, how: string, have: number, goal: number) => ({ id, name, how, have: Math.min(have, goal), goal, won: have >= goal })
  return [b('premiere','Première fournée','Termine une session',n,1), b('habitude','L’habitude est prise','Termine quatre sessions',n,4), b('chef','Chef de brigade','Termine douze sessions',n,12), b('zero','Zéro gâchis','Mange vingt parts préparées',h.eaten,20), b('curieux','Palais curieux','Cuisine quinze recettes différentes',ids,15), b('vert','Main verte','Prépare huit plats vegan',h.sessions.reduce((a, s) => a + s.vegan, 0),8), b('temps','Soirées libres','Gagne dix heures',Math.floor(t.savedMin / 60),10), b('tirelire','Tirelire','Économise cent euros',Math.floor(t.savedEur),100), b('mystere','Goût du risque','Relève trois défis mystère',h.mysteries.length,3), b('hote','Maître de l’apéro','Organise deux apéros',h.aperos,2), b('carnet','Carnet perso','Ajoute trois recettes à toi',h.imported,3)]
}
