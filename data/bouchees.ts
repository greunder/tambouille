import { derive, parseLines } from '../core/recipe.ts'
import type { Allergen, Diet, Line } from '../core/types.ts'
export interface Bite { id: string; name: string; lines: Line[]; when: 'veille' | '1 h avant' | 'dernier moment'; steps: string[]; oven?: boolean; blender?: boolean; allergens: Allergen[]; diet: Diet; pork: boolean }
const b = (id: string, name: string, when: Bite['when'], ing: string, steps: string, o: { oven?: boolean; blender?: boolean } = {}): Bite => { const lines = parseLines(ing), d = derive(lines); return { id, name, when, lines, steps: steps.split(' / '), ...o, allergens: d.allergens, diet: d.diet, pork: d.pork } }
/** Quantités pour six personnes, avec deux autres bouchées. */
export const BITES: Bite[] = [
b('radis-beurre', 'Radis et beurre au citron', 'dernier moment', '400 g radis; 80 g beurre; 1 citron; sel', 'Mélange le beurre mou, le zeste de citron et le sel. / Sers avec les radis bien froids.'),
b('houmous-betterave', 'Houmous de betterave', 'veille', '400 g pois chiche cuit; 200 g betterave cuite; 40 g tahini; 1 citron; 1 ail; 20 ml huile d\'olive; sel', 'Mixe tout avec un peu d’eau. / Garde au frais dans une boîte fermée.', { blender: true }),
b('pois-chiches-grilles', 'Pois chiches grillés au paprika', '1 h avant', '500 g pois chiche cuit; 25 ml huile d\'olive; 5 g paprika fumé; sel', 'Sèche bien les pois chiches et enrobe-les d’huile et de paprika. / Grille-les 35 min à 200 °C en remuant une fois.', { oven: true }),
b('batonnets-legumes', 'Bâtonnets de légumes, sauce tahini', '1 h avant', '400 g carotte; 1 concombre; 60 g tahini; 1 citron; sel', 'Taille les légumes en bâtonnets. / Fouette tahini, citron et un peu d’eau.'),
b('tartines-chevre', 'Tartines chèvre et miel', 'dernier moment', '1 baguette; 150 g fromage de chèvre; 20 g miel; 2 g thym', 'Tranche la baguette et tartine-la de chèvre. / Ajoute miel et thym.'),
b('feuilletes-olives', 'Torsades aux olives', '1 h avant', '1 pâte feuilletée; 100 g olive noire; 2 g origan; 10 ml huile d\'olive', 'Étale les olives hachées sur la pâte, plie-la et coupe des bandes. / Torsade-les et cuis 18 min à 200 °C.', { oven: true }),
b('tomates-mozza', 'Piques tomate, mozzarella et basilic', '1 h avant', '250 g tomate cerise; 200 g mozzarella; 10 g basilic; 10 ml huile d\'olive', 'Enfile tomate, mozzarella et basilic sur des piques. / Garde au frais et huile au moment de servir.'),
b('guacamole', 'Guacamole minute', 'dernier moment', '3 avocat; 1 citron vert; 1 oignon rouge; 10 g coriandre; sel', 'Écrase les avocats avec le citron vert. / Ajoute oignon et coriandre hachés.'),
b('rillettes-sardine', 'Rillettes de sardine au citron', 'veille', '240 g sardine en boîte; 120 g fromage frais; 1 citron; 8 g ciboulette; poivre', 'Écrase les sardines égouttées avec le fromage frais. / Ajoute citron, ciboulette et poivre. Garde au frais.'),
b('edamames-sesame', 'Edamames au sésame', 'dernier moment', '500 g edamame surgelé; 10 ml huile de sésame; 10 g graine de sésame; sel', 'Cuis les edamames 5 min à l’eau bouillante. / Assaisonne d’huile, de sésame et de sel.'),
b('champignons-farcis', 'Champignons rôtis à l’ail', '1 h avant', '500 g champignon; 3 ail; 15 g persil; 30 ml huile d\'olive; sel', 'Farcis les chapeaux d’ail et de persil huilés. / Cuis 20 min à 200 °C.', { oven: true }),
b('caviar-aubergine', 'Caviar d’aubergine', 'veille', '700 g aubergine; 1 ail; 1 citron; 30 ml huile d\'olive; 3 g cumin; sel', 'Rôtis les aubergines entières 45 min à 200 °C. / Écrase la chair avec ail, citron, huile et cumin. Garde au frais.', { oven: true }),
]
