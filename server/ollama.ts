// IA facultative : uniquement Ollama, sur cette machine.
const URL_ = 'http://127.0.0.1:11434', MODEL = process.env.MODELE ?? 'gemma4'
export async function aiReady(): Promise<boolean> { try { const r = await fetch(`${URL_}/api/tags`, { signal: AbortSignal.timeout(1500) }); return ((await r.json()) as { models?: { name: string }[] }).models?.some(m => m.name.startsWith(MODEL)) ?? false } catch { return false } }
export async function ask<T>(prompt: string, format: unknown, temperature = .1): Promise<T> {
  const r = await fetch(`${URL_}/api/generate`, { method: 'POST', signal: AbortSignal.timeout(180000), body: JSON.stringify({ model: MODEL, stream: false, think: false, prompt, format, options: { temperature } }) })
  const j = await r.json() as { response?: string; error?: string }
  if (!r.ok || j.error) throw new Error(j.error ?? 'Ollama ne répond pas.')
  return JSON.parse(j.response!) as T
}
export async function translateSteps(texts: string[], lang: string): Promise<string[]> {
  const n = texts.length, a = await ask<string[]>(`Tu traduis les étapes d’une recette ${lang === 'pl' ? 'du polonais' : 'de l’anglais'} vers un français de cuisine naturel. Garde les nombres et les unités, convertis les °F en °C, n’ajoute rien. Réponds par un tableau JSON de ${n} chaînes, dans le même ordre.\n${JSON.stringify(texts)}`, { type: 'array', items: { type: 'string' }, minItems: n, maxItems: n })
  if (!Array.isArray(a) || a.length !== n || !a.every(x => typeof x === 'string' && x.trim())) throw new Error('Traduction incomplète, rien n’a été enregistré.')
  return a
}
export interface Idea { nom: string; pitch: string; ingredients: string[]; etapes: string[] }
export const idea = (kind: 'plat' | 'cocktail', context: string, rules: string) => ask<Idea>(`Invente ${kind === 'plat' ? 'une variante de plat pour quatre personnes, adaptée au batch cooking' : 'un cocktail simple pour un verre'}, en français. Contraintes impératives : ${rules}. Point de départ : ${context}. Quantités métriques. Cuisson complète des viandes, volailles, poissons et œufs. 4 à 8 ingrédients, 3 à 6 étapes courtes.`, { type: 'object', required: ['nom','pitch','ingredients','etapes'], properties: { nom: { type: 'string' }, pitch: { type: 'string' }, ingredients: { type: 'array', items: { type: 'string' } }, etapes: { type: 'array', items: { type: 'string' } } } }, .8)
