import type { Line, Resource } from './types.ts'
import { norm } from './text.ts'
import { words } from './steps.ts'
export type Scene = 'couper' | 'raper' | 'revenir' | 'verser' | 'saler' | 'mijoter' | 'four' | 'melanger' | 'mixer' | 'ecraser' | 'rincer' | 'former' | 'couches' | 'napper' | 'reposer'
const VERBS: [Scene, RegExp][] = [
  ['couper', /eminc|hach|\bcoup|tranch|taill|detaill|epluch|cisel|preleve|epepin|effeuill|effiloch|denoyaut|\bchop|slic|\bcut|dice|dicing|peel|trim|minc|krok|krój|kroj|pokro|obier/],
  ['raper', /\brap(er|ez|e)\b|\bgrat(e|ing)\b|zetrz|zetrzyj/],
  ['revenir', /reven|\bdor(er|ez|e)\b|saisi|poel|\bsuer|\bsaut(er|ez|e)\b|caramel|\bfry|frying|brown|saute|sear|smaz|podsmaz/],
  ['mixer', /\bmix(er|ez)\b|mixeur|blend|puree until|zmiksuj|miksuj/],
  ['ecraser', /ecras|press(er|ez)|\bmash|crush|squeez|ugniat/],
  ['rincer', /rinc|\blav(er|ez)|egoutt|essor|rinse|drain|\bwash|odced|oplucz|umyj/],
  ['former', /\bform(er|ez)|faconn|roul(er|ez)|boulett|farci|shape|roll|knead|petri|ulep|formuj/],
  ['napper', /\bnapp(er|ez)\b/],
  ['couches', /finir par|\bpos(er|ez)\b|etal|monter|garni|fonc(er|ez)|dispos|couvrir (de|du)|altern|badigeon|rang(er|ez)|repart|spread|layer|arrange|top with|uloz|rozloz/],
  ['saler', /\bsal(er|ez)\b|poivr(er|ez)|parsem|assaisonn|gout(er|ez)|saupoudr|season|sprinkl|\bsalt\b|dopraw|posyp/],
  ['verser', /\bvers(er|ez)|remet(tre|tez)|finir (au|a) |ajout|mouill|incorpor|delay|deglac|\badd|pour|stir in|dodaj|wlej|wsyp/],
  ['melanger', /melang|fouett|batt(re|ez)|enrob|remu|egren|\blier|\bmix\b|whisk|stir|combin|beat|toss|wymiesz|miesz|ubij/],
  ['four', /enfourn|gratin|roti|\bau four|\bbak(e|ing)|roast|piecz|piekar/],
  ['mijoter', /mijot|redui|bouill|poch(er|ez)|\bcui(re|sez)|fond(re|ez)|confire|chauff|decongel|simmer|\bboil|\bcook|stew|brais|gotuj|dus/],
  ['reposer', /repos|reserv|^couvrir$|refroidi|degorg|gard(er|ez)|\bfiger|marin|laiss|chill|cool|\brest\b|refrigerat|odstaw|ostud/],
]
/** Le premier verbe du geste décide ; à défaut, la plaque, le four ou l'attente. */
export function sceneOf(text: string, step: { active: boolean; res?: Resource }): Scene {
  if (!step.active) return step.res === 'four' ? 'four' : step.res === 'plaque' ? 'mijoter' : 'reposer'
  const n = norm(text).replace(/\.$/, ''); let best: Scene | null = null, at = Infinity
  for (const [s, r] of VERBS) { const i = n.search(r); if (i >= 0 && i < at) { at = i; best = s } }
  return best ?? (step.res === 'plaque' ? 'revenir' : step.res === 'four' ? 'four' : 'melanger')
}
/** Les ingrédients nommés dans un geste, pour dessiner les bons. */
export function mentioned(text: string, lines: Line[]): string[] { const w = new Set(words(text)); return lines.filter(l => words(l.key).slice(0, 2).some((k, i) => w.has(k) && (i === 0 || k.length > 4))).map(l => l.key) }
