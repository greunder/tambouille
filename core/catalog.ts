import type { Allergen } from './types.ts'
import { norm } from './text.ts'
export interface CatalogLine { name: string; qty: number | null; unit: string; note?: string }
export interface CatalogRecipe {
  id: string; source: string; lang: 'en' | 'pl' | 'fr'; name: string; original?: string; type: string; cuisine: string
  serves: number; prep: number | null; cook: number | null; tags: string[]; declared: Allergen[]
  lines: CatalogLine[]; steps: string[]; stepsLang: 'en' | 'pl' | 'fr'; machine: boolean
  credit: string; url: string; license: string; changes?: string
}
/** Mots repérés dans les ingrédients (anglais, français, polonais). Volontairement large : mieux vaut masquer trop. */
const WORDS: Record<Allergen, string> = {
  gluten: 'matzo\\w*|ladyfingers?|sojow\\w*|choux|sponge|flour\\w*|wheat\\w*|\\w*bread\\w*|toasts?|baguettes?|brioche|croissant|pizza|pies?|cakes?|pancakes?|waffles?|crepes?|filo|phyllo|panko|graham|vermicelli|penne|fettuc\\w*|tagliatell\\w*|linguin\\w*|ravioli|malt\\w*|spelt|farro|pasta|spaghetti|noodle|macaroni|lasagn\\w*|barley|rye|oat|semolina|couscous|bulgur|cracker|rusk|crouton|pastry|dough|wafer|beer|soy sauce|seitan|tortilla|biscuit|cookie|bun|roll|dumpling|gnocchi|cereal|farine|ble|pain|pates|chapelure|orge|seigle|avoine|semoule|boulgour|biscotte|biere|sauce soja|feuilletee|mak[aięeio]\\w*|maczn\\w*|bulk\\w*|bulecz\\w*|chleb\\w*|pieczyw\\w*|makaron\\w*|kasz\\w*|jeczmien\\w*|zyt\\w*|pszen\\w*|owsian\\w*|piw\\w*|ciast\\w*|andrut\\w*|wafl\\w*|sucharek|suchark\\w*|kluski|semolin\\w*|grzank\\w*|tortow\\w*|biszkopt\\w*|herbatnik\\w*|krakers\\w*',
  lait: '\\w*milk\\w*|butter\\w*|cream\\w*|creme fraiche|cheese\\w*|gouda|brie|camembert|gruyere|emmental|provolone|pecorino|halloumi|queso|half and half|custard|curd|quark|chocolat\\w*|yogh?urt|parmesan|mozzarella|cheddar|feta|ricotta|mascarpone|ghee|whey|kefir|custard|bechamel|lait|beurre|creme|fromage|yaourt|babeurre|emmental|gruyere|mlek\\w*|mleczn\\w*|masl\\w*|smietan\\w*|ser|sera|serem|serow\\w*|sere[km]\\w*|serk\\w*|sery|twarog\\w*|twaroz\\w*|jogurt\\w*|kefir\\w*|czekolad\\w*|bryndz\\w*|oscyp\\w*',
  oeuf: 'eggs?\\w*|challah|ladyfingers?|sponge|marshmallows?|aioli|mayo\\w*|yolks?|meringue|oeufs?|jajk\\w*|jaj\\w*|zoltk\\w*|bialk\\w*|majonez\\w*',
  poisson: '\\w*fish\\w*|hake|tilapia|bream|snapper|bass|monkfish|plaice|turbot|flounder|roe|surimi|sushi|dashi|fish sauce|nuoc mam|bar|dorade|merlu|colin|sum|suma|dorad\\w*|kawior\\w*|salmon|tuna|trout|cod|carp|pike|anchov\\w*|sardine|herring|mackerel|eel|haddock|halibut|sole|perch|zander|worcestershire|caviar|poisson|saumon|thon|truite|anchois|morue|cabillaud|ryb\\w*|losos\\w*|sledz\\w*|dorsz\\w*|karp\\w*|szczupak\\w*|pstrag\\w*|tunczyk\\w*|sardel\\w*|wegorz\\w*|sandacz\\w*',
  crustaces: 'shrimp|prawn|crab|lobster|crayfish|langoustine|crevette|crabe|homard|krewet\\w*|krab\\w*|rak\\w*|homar\\w*',
  mollusques: 'squid|octopus|mussel|oyster|clam|scallop|snail|cuttlefish|moule|huitre|calamar|poulpe|escargot|malz\\w*|ostryg\\w*|kalmar\\w*|slimak\\w*|osmiornic\\w*',
  soja: 'soy\\w*|sojow\\w*|soya|tofu|tempeh|miso|edamame|soja|soj\\w*',
  arachide: 'peanuts?|olej orzechowy|peanut|groundnut|cacahuete|arachide|orzeszki ziemne|orzeszkow ziemnych|fistaszk\\w*',
  fruits_a_coque: 'almond|walnut|hazelnut|cashew|pecan|pistachio|macadamia|nuts?|marzipan|amaretto|praline|nutella|pesto|amande|noix|noisette|pistache|migdal\\w*|orzech\\w*|orzesz\\w*|pistacj\\w*|marcepan\\w*',
  sesame: 'sesame|tahini|hummus|houmous|sezam\\w*',
  moutarde: 'majonez\\w*|mustard|moutarde|curry|mayonnaise|musztard\\w*|gorczyc\\w*',
  celeri: 'assaisonnement aux legumes|seasoning|celer\\w*|broth|stock|bouillon|soup vegetables|soup greens|vegeta|curry|bulion\\w*|rosol\\w*|wywar\\w*|wloszczyzn\\w*|seler\\w*|warzywko|kostk\\w* rosol\\w*',
  sulfites: 'sun-dried|balsamic\\w*|sherry|marsala|madera|madeira|port|wine|vinegar|vermouth|champagne|prosecco|cider|raisin|sultana|currant|dried apricot|dried fruit|prune|sauerkraut|horseradish|vin|vinaigre|cidre|choucroute|wino|wina|ocet|octu|rodzynk\\w*|sliwki suszone|kapusta kiszona|chrzan\\w*',
  lupin: 'lupin|lupine|lubin\\w*',
}
const RX = Object.entries(WORDS).map(([a, w]) => [a as Allergen, new RegExp(`(^|[^a-z])(${w})(s|es)?(?![a-z])`)] as const)
const FALSE: Partial<Record<Allergen, RegExp>> = {
  lait: /(coconut|almond|oat|soy|rice) (milk|cream)|lait (de coco|d amande)|peanut butter|beurre de cacahuete|cocoa butter|cream of tartar|butter beans?|butternut|mleko kokosowe|mleka kokosowego/g,
  gluten: /(buckwheat|rice|corn|chickpea|almond|coconut|potato) flour|rice noodles?|buckwheat|kasza gryczana|maka (ziemniaczana|kukurydziana|ryzowa)/g,
  fruits_a_coque: /nutmeg|noix de muscade|noix de coco|galka muszkatolowa|doughnuts?|orzeszki ziemne|water chestnuts?/g,
}
export function detectAllergens(names: string[]): Allergen[] {
  const out: Allergen[] = []
  const all = names.map(n => norm(n).replace(/ł/g, 'l'))
  for (const [a, rx] of RX) if (all.some(n => rx.test(FALSE[a] ? n.replace(FALSE[a]!, ' ') : n))) out.push(a)
  return out
}
export const catalogAllergens = (r: CatalogRecipe): Allergen[] => [...new Set([...r.declared, ...detectAllergens([r.name, r.original ?? '', ...r.lines.flatMap(l => [l.name, l.note ?? ''])])])]

const PORK = /\b(pork|ham|bacon|lard|fatback|chorizo|prosciutto|kielbasa|porc|jambon|saindoux|lardons?|wieprz\w*|boczek|boczku|szynk\w*|slonin\w*|smalec|smalcu|kielbas\w*)\b/
const MEAT = /\b(beef|veal|calf|chicken|turkey|duck|goose|lamb|mutton|rabbit|venison|meat|sausages?|liver|gelatine?|boeuf|veau|poulet|canard|viande|foie|gelatine|wolowin\w*|cielec\w*|kurcza\w*|kaczk\w*|indyk\w*|baranin\w*|mies\w*|watrob\w*|krolik\w*|zelatyn\w*|gesi?n?a?)\b/
/** Régime déduit au plus prudent. */
export function catalogDiet(r: CatalogRecipe): { diet: 'omnivore' | 'pescetarien' | 'vegetarien' | 'vegan'; pork: boolean } {
  const t = norm([r.name, r.original ?? '', ...r.lines.map(l => l.name)].join(' ; ')).replace(/ł/g, 'l'), al = catalogAllergens(r)
  const pork = PORK.test(t)
  if (pork || MEAT.test(t)) return { diet: 'omnivore', pork }
  if (al.includes('poisson') || al.includes('crustaces') || al.includes('mollusques')) return { diet: 'pescetarien', pork }
  if (r.tags.includes('vegan') && !al.includes('lait') && !al.includes('oeuf') && !/\b(honey|miel|miod|miodu)\b/.test(t)) return { diet: 'vegan', pork }
  return { diet: r.tags.includes('vegetarian') || r.tags.includes('vegan') ? 'vegetarien' : 'omnivore', pork }
}
