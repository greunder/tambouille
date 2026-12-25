import { norm } from './text.ts'
import type { Aisle, Allergen, Ingredient, Kind, Unit } from './types.ts'
// nom | unité | prix (€/kg, €/l ou €/pièce) | type | allergènes
// Prix : estimations de supermarché en France, destinées à comparer les menus.
const T: Record<Aisle, string> = {
'Fruits et légumes': `
oignon|pcs|0.3|v
oignon rouge|pcs|0.4|v
échalote|pcs|0.25|v
ail|pcs|0.08|v
gingembre|g|7|v
carotte|g|1.6|v
pomme de terre|g|1.7|v
patate douce|g|2.9|v
courgette|g|2.8|v
aubergine|g|3|v
poivron|pcs|0.9|v
tomate|g|3.2|v
tomate cerise|g|6|v
brocoli|g|3.2|v
chou-fleur|g|2.6|v
chou blanc|g|1.8|v
chou rouge|g|2|v
chou kale|g|5|v
épinard frais|g|7|v
poireau|g|2.8|v
butternut|g|2.3|v
potimarron|g|2.7|v
champignon|g|6|v
céleri branche|g|3|v|celeri
fenouil|g|3.2|v
betterave cuite|g|3.5|v
concombre|pcs|1.1|v
avocat|pcs|1.2|v
salade|pcs|1.3|v
endive|g|3|v
panais|g|3.2|v
haricot vert|g|5|v
citron|pcs|0.5|v
citron vert|pcs|0.5|v
orange|pcs|0.6|v
pamplemousse|pcs|1.1|v
pomme|pcs|0.5|v
poire|pcs|0.6|v
ananas|pcs|2.8|v
mangue|pcs|2|v
concombre mini|pcs|0.6|v
persil|g|18|v
coriandre|g|22|v
basilic|g|28|v
menthe|g|22|v
aneth|g|28|v
ciboulette|g|28|v
romarin|g|25|v
thym|g|22|v
piment frais|pcs|0.4|v
fraise|g|9|v
framboise|g|16|v
radis|g|5|v
raisin|g|5|v`,
'Boucherie et poisson': `
cuisse de poulet désossée|g|11|b
blanc de poulet|g|13|b
bœuf haché|g|13|b
bœuf à braiser|g|15|b
dinde hachée|g|11|b
épaule d'agneau|g|18|b
échine de porc|g|9.5|k
saucisse de Toulouse|g|11|k
lardons|g|10|k|
chorizo|g|14|k|lait
jambon cru|g|24|k
saumon|g|24|p|poisson
cabillaud|g|20|p|poisson
crevette cuite|g|19|p|crustaces,sulfites
truite fumée|g|34|p|poisson
moules décortiquées|g|12|p|mollusques`,
'Crèmerie et œufs': `
œuf|pcs|0.35|o|oeuf
beurre|g|10|l|lait
lait|ml|1.2|l|lait
crème liquide|ml|4.5|l|lait
crème épaisse|g|5|l|lait
yaourt grec|g|4.5|l|lait
feta|g|12|l|lait
mozzarella|g|9|l|lait
parmesan|g|22|l|lait
emmental râpé|g|10|l|lait
cheddar|g|13|l|lait
fromage de chèvre|g|15|l|lait
fromage frais|g|8|l|lait
ricotta|g|7|l|lait
halloumi|g|17|l|lait
tofu ferme|g|9|v|soja
tofu fumé|g|13|v|soja
tempeh|g|15|v|soja
pâte brisée|pcs|1.5|v|gluten
pâte feuilletée|pcs|1.7|v|gluten`,
'Épicerie': `
riz basmati|g|3|v
riz rond|g|2.6|v
riz complet|g|3.4|v
pâtes|g|1.8|v|gluten
lasagnes sèches|g|3.2|v|gluten
nouilles de riz|g|5|v
nouilles de blé|g|4.5|v|gluten
semoule|g|2.2|v|gluten
boulgour|g|3|v|gluten
quinoa|g|7|v
polenta|g|2.8|v
orge perlé|g|3.5|v|gluten
sarrasin|g|5|v
lentille corail|g|4.2|v
lentille verte|g|4|v
pois cassé|g|3.2|v
pois chiche cuit|g|3|v
haricot rouge cuit|g|3|v
haricot blanc cuit|g|3|v
haricot noir cuit|g|3.6|v
tomate concassée|g|2|v
concentré de tomate|g|6|v
lait de coco|ml|5|v
maïs|g|4|v
olive noire|g|10|v
olive verte|g|9|v
câpre|g|18|v|sulfites
tomate séchée|g|18|v|sulfites
thon en boîte|g|12|p|poisson
sardine en boîte|g|12|p|poisson
anchois|g|30|p|poisson
cacahuète|g|8|v|arachide
beurre de cacahuète|g|8|v|arachide
noix de cajou|g|16|v|fruits_a_coque
amande|g|15|v|fruits_a_coque
noix|g|16|v|fruits_a_coque
raisin sec|g|8|v|sulfites
abricot sec|g|12|v|sulfites
pruneau|g|9|v
farine|g|1.2|v|gluten
fécule de maïs|g|4|v
chapelure|g|4|v|gluten
sucre|g|1.6|v
flocon d'avoine|g|2.5|v|gluten
bouillon de légumes|pcs|0.2|v|celeri,gluten
lait d'amande|ml|2.2|v|fruits_a_coque
crème d'avoine|ml|5|v|gluten
graine de courge|g|13|v
polenta instantanée|g|3|v
cornichon|g|9|v|moutarde,sulfites`,
'Épices et condiments': `
huile d'olive|ml|9|v
huile neutre|ml|3|v
huile de sésame|ml|16|v|sesame
sel|g|1|v
poivre|g|30|v
cumin|g|30|v
paprika|g|30|v
paprika fumé|g|40|v
curry|g|30|v|moutarde,celeri
curcuma|g|28|v
cannelle|g|30|v
ras el hanout|g|32|v
garam masala|g|34|v
piment en poudre|g|34|v
origan|g|40|v
herbes de Provence|g|30|v
laurier|pcs|0.08|v
noix de muscade|g|60|v
coriandre moulue|g|32|v
sauce soja|ml|9|v|soja,gluten
miso|g|18|v|soja
pâte de curry rouge|g|18|v|crustaces,poisson
harissa|g|10|v
moutarde|g|5|v|moutarde,sulfites
vinaigre|ml|3|v|sulfites
vinaigre balsamique|ml|8|v|sulfites
tahini|g|13|v|sesame
graine de sésame|g|14|v|sesame
miel|g|13|m
sauce poisson|ml|10|p|poisson
sriracha|ml|11|v
pesto|g|13|l|lait,fruits_a_coque
sirop de sucre|ml|5|v
sirop de grenadine|ml|5|v
sirop de gingembre|ml|11|v
bitter aromatique|ml|60|v
sel fin aux herbes|g|8|v|celeri
tabasco|ml|50|v|`,
'Surgelés': `
épinard surgelé|g|3.2|v
petit pois surgelé|g|3.4|v
edamame surgelé|g|8|v|soja
haricot vert surgelé|g|3|v
fruits rouges surgelés|g|8|v
glaçon|g|1|v`,
'Boulangerie': `
pain de mie|g|3.5|v|gluten
pain de campagne|g|4.5|v|gluten
tortilla de blé|pcs|0.35|v|gluten
pain pita|pcs|0.45|v|gluten
baguette|pcs|1.1|v|gluten
cracker|g|9|v|gluten`,
'Boissons': `
eau gazeuse|ml|0.7|v
tonic|ml|2|v
ginger beer|ml|4|v
limonade|ml|1.2|v
jus d'orange|ml|2.5|v
jus d'ananas|ml|2.5|v
jus de tomate|ml|2.5|v
jus de pomme|ml|2|v
jus de pamplemousse|ml|2.8|v
jus de cranberry|ml|2.8|v
thé noir|pcs|0.08|v
café fort|ml|3|v
vin blanc sec|ml|7|v|sulfites
vin rouge|ml|7|v|sulfites
gin|ml|22|v
rhum blanc|ml|18|v
rhum ambré|ml|24|v
vodka|ml|18|v
tequila|ml|26|v
whisky|ml|28|v
triple sec|ml|20|v
apéritif amer rouge|ml|19|v
apéritif orange amer|ml|15|v
vermouth rouge|ml|11|v|sulfites
vermouth blanc|ml|11|v|sulfites
prosecco|ml|11|v|sulfites
liqueur de café|ml|20|v
crème de cassis|ml|16|v
liqueur de sureau|ml|24|v
cognac|ml|42|v`,
}
export const ALCOHOLS = new Set(['vin blanc sec','vin rouge','gin','rhum blanc','rhum ambré','vodka','tequila','whisky','triple sec','apéritif amer rouge','apéritif orange amer','vermouth rouge','vermouth blanc','prosecco','liqueur de café','crème de cassis','liqueur de sureau','cognac','bitter aromatique'])
export const INGREDIENTS = new Map<string, Ingredient>()
for (const [aisle, block] of Object.entries(T)) for (const l of block.trim().split('\n')) {
  const [key, unit, price, kind, al] = l.split('|')
  INGREDIENTS.set(key!, { key: key!, aisle: aisle as Aisle, unit: unit as Unit, price: Number(price), kind: kind as Kind, allergens: (al ? al.split(',') : []) as Allergen[], alcohol: ALCOHOLS.has(key!) || undefined })
}
/** Produits de fond de placard, supposés présents tant qu'on ne les retire pas. */
export const BASICS = ['sel','poivre','huile d\'olive','huile neutre','vinaigre','sucre']
export const lineCost = (key: string, qty: number | null) => { const i = INGREDIENTS.get(key); return !i || qty === null ? 0 : i.unit === 'pcs' ? qty * i.price : qty * i.price / 1000 }

const SAME: Record<string, string> = { 'poivre noir': 'poivre', 'sel fin': 'sel', 'gros sel': 'sel', 'sel de mer': 'sel', 'gousse d\'ail': 'ail', 'gousses d\'ail': 'ail', 'huile vegetale': 'huile neutre', 'huile de tournesol': 'huile neutre', 'huile de colza': 'huile neutre', 'sucre en poudre': 'sucre', 'sucre blanc': 'sucre' }
let index: Map<string, string> | null = null
/** « Citrons » et « citron » doivent tomber sur la même ligne de courses. */
export function canonical(name: string): string {
  index ??= new Map([...INGREDIENTS.keys()].map(k => [norm(k), k]))
  const n = norm(name), one = n.split(' ').map(w => w.length > 3 ? w.replace(/[sx]$/, '') : w).join(' ')
  return index.get(n) ?? index.get(norm(SAME[n] ?? '')) ?? index.get(one) ?? name
}
