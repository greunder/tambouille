import type { Raw } from '../../core/recipe.ts'
const micro = 'Micro-ondes 2 à 3 min avec un trait d’eau, à couvert. Remuer à mi-temps. Servir bien chaud à cœur.'
const poele = 'Poêle 5 min à feu moyen avec un trait d’eau, ou micro-ondes 2 à 3 min. Servir bien chaud à cœur.'
const four = 'Four 15 min à 180 °C, ou micro-ondes 3 min. Servir bien chaud à cœur.'
export default [
{ id:'dahl-corail', name:'Dahl de lentilles corail au coco', desc:'Crémeux, épicé doucement, encore meilleur le lendemain.', cuisine:'Inde', reheat:micro, freeze:3, tags:['base','rapide'],
  ing:'300 g lentille corail; 2 oignon; 3 ail; 20 g gingembre; 400 ml lait de coco; 400 g tomate concassée; 6 g curry; 3 g cumin; 15 ml huile neutre; sel; 15 g coriandre',
  steps:`A8 | Émincer les oignons, hacher l’ail et le gingembre. Rincer les lentilles.
A5 plaque | Faire revenir oignons, ail et gingembre dans l’huile, puis ajouter le curry et le cumin.
A2 plaque | Verser lentilles, tomates, lait de coco et 400 ml d’eau. Saler.
P20 plaque | Laisser mijoter à feu doux jusqu’à ce que les lentilles se défassent.
A2 | Goûter, ajuster le sel et parsemer de coriandre.` },
{ id:'chili-haricots', name:'Chili aux deux haricots', desc:'Un chili sans viande, fumé et épais.', cuisine:'Mexique', reheat:micro, freeze:3, tags:['base'],
  ing:'400 g haricot rouge cuit; 400 g haricot noir cuit; 800 g tomate concassée; 2 oignon; 2 poivron; 3 ail; 200 g maïs; 6 g paprika fumé; 5 g cumin; 1 g piment en poudre; 15 ml huile d\'olive; sel',
  steps:`A10 | Couper oignons et poivrons en dés, hacher l’ail.
A7 plaque | Faire revenir oignons et poivrons dans l’huile, puis ajouter l’ail et les épices.
A3 plaque | Ajouter tomates, haricots égouttés et maïs. Saler.
P30 plaque | Laisser mijoter à demi couvert.
A2 | Écraser une louche de haricots pour épaissir, puis mélanger.` },
{ id:'curry-pois-chiches', name:'Curry de pois chiches et épinards', desc:'Le plat de placard qui dépanne.', cuisine:'Inde', reheat:micro, freeze:3, tags:['rapide','base'],
  ing:'800 g pois chiche cuit; 400 g épinard surgelé; 400 g tomate concassée; 200 ml lait de coco; 2 oignon; 3 ail; 15 g gingembre; 6 g garam masala; 3 g curcuma; 15 ml huile neutre; sel',
  steps:`A7 | Émincer les oignons, hacher l’ail et le gingembre.
A6 plaque | Faire dorer oignons, ail et gingembre dans l’huile avec les épices.
A2 plaque | Ajouter tomates, pois chiches égouttés, coco et épinards. Saler.
P18 plaque | Laisser mijoter à feu doux.` },
{ id:'lasagnes-epinards', name:'Lasagnes épinards et ricotta', desc:'Fondantes, faciles à portionner.', cuisine:'Italie', serves:6, reheat:four, freeze:2, tags:['réconfort'],
  ing:'250 g lasagnes sèches; 800 g épinard surgelé; 500 g ricotta; 800 g tomate concassée; 2 ail; 150 g mozzarella; 60 g parmesan; 1 g noix de muscade; 15 ml huile d\'olive; sel; poivre',
  steps:`P10 plaque | Faire décongeler les épinards à feu doux, à couvert.
A5 | Presser les épinards, puis mélanger épinards, ricotta, muscade, sel et poivre.
A4 plaque <- | Faire revenir l’ail dans l’huile, puis verser les tomates.
P12 plaque | Laisser réduire la sauce tomate.
A10 <1,3 | Monter les couches de sauce, pâtes et épinards. Finir par la mozzarella et le parmesan.
P35 four@190 | Enfourner jusqu’à ce que le dessus soit doré.
P10 | Laisser reposer avant de couper.` },
{ id:'legumes-rotis-pois-chiches', name:'Plaque de légumes rôtis et pois chiches', desc:'Une plaque, un four, presque rien à faire.', cuisine:'Méditerranée', reheat:four, tags:['base','facile'],
  ing:'600 g patate douce; 400 g carotte; 1 oignon rouge; 400 g pois chiche cuit; 5 g cumin; 4 g paprika; 40 ml huile d\'olive; sel; 60 g tahini; 1 citron',
  steps:`A12 | Couper les légumes en morceaux de 2 cm.
A3 | Mélanger légumes, pois chiches égouttés, huile et épices sur une plaque. Saler.
P35 four@200 | Rôtir en remuant une fois.
A4 <1 | Fouetter le tahini, le jus de citron et un peu d’eau. Garder la sauce à part.` },
{ id:'ratatouille', name:'Ratatouille au four', desc:'Les légumes d’été, sans surveiller la cocotte.', cuisine:'France', seasons:['ete','automne'], reheat:poele, freeze:3, tags:['base'],
  ing:'500 g aubergine; 500 g courgette; 2 poivron; 600 g tomate; 2 oignon; 4 ail; 50 ml huile d\'olive; 4 g herbes de Provence; sel; poivre',
  steps:`A15 | Couper tous les légumes en dés de 2 cm.
A3 | Mélanger les légumes dans un plat avec l’huile, l’ail et les herbes.
P50 four@190 | Cuire en remuant à mi-cuisson.
A2 | Mélanger, goûter et rectifier l’assaisonnement.` },
{ id:'parmentier-lentilles', name:'Parmentier de lentilles', desc:'Purée dorée et lentilles mijotées.', cuisine:'France', serves:6, seasons:['automne','hiver'], reheat:four, freeze:2, tags:['réconfort'],
  ing:'1000 g pomme de terre; 300 g lentille verte; 200 g carotte; 2 oignon; 30 g concentré de tomate; 100 ml lait; 40 g beurre; 60 g emmental râpé; 2 g thym; 15 ml huile d\'olive; sel; poivre',
  steps:`A12 | Éplucher et couper les pommes de terre. Couper carottes et oignons en petits dés.
P20 plaque | Cuire les pommes de terre à l’eau salée.
A5 plaque <0 | Faire revenir carottes et oignons dans l’huile, puis ajouter lentilles, concentré, thym et 750 ml d’eau.
P28 plaque | Laisser mijoter les lentilles.
A6 <1 | Écraser les pommes de terre avec le lait et le beurre. Poivrer.
A4 <3,4 | Étaler les lentilles puis la purée dans un plat. Couvrir de fromage.
P20 four@200 | Gratiner.` },
{ id:'risotto-orge', name:'Orge crémeux aux champignons', desc:'Comme un risotto, mais il se réchauffe très bien.', cuisine:'Italie', seasons:['automne','hiver','printemps'], reheat:poele, freeze:2, tags:['réconfort'],
  ing:'300 g orge perlé; 500 g champignon; 2 échalote; 2 ail; 1 bouillon de légumes; 60 g parmesan; 80 g fromage frais; 15 ml huile d\'olive; 10 g persil; poivre',
  steps:`A8 | Trancher les champignons, émincer les échalotes et l’ail.
A8 plaque | Dorer les champignons dans l’huile, puis ajouter échalotes et ail.
A2 plaque | Ajouter l’orge, le bouillon et 1 l d’eau.
P32 plaque | Laisser mijoter jusqu’à ce que l’orge soit tendre.
A3 | Hors du feu, incorporer le fromage frais, le parmesan et le persil. Poivrer.` },
{ id:'tofu-cacahuete', name:'Tofu croustillant sauce cacahuète', desc:'Riz, brocoli et une sauce dont on ne laisse rien.', cuisine:'Asie du Sud-Est', fridge:2, freeze:1, reheat:micro, tags:['protéiné'],
  ing:'400 g tofu ferme; 280 g riz basmati; 500 g brocoli; 100 g beurre de cacahuète; 45 ml sauce soja; 1 citron vert; 10 g gingembre; 20 g fécule de maïs; 30 ml huile neutre',
  steps:`A8 | Presser le tofu, puis couper le tofu en cubes. Détailler le brocoli. Râper le gingembre.
P12 plaque <- | Cuire le riz, puis étaler le riz pour le refroidir vite.
A3 <0 | Enrober le tofu de fécule et d’huile sur une plaque.
P25 four@200 | Cuire le tofu et sa fécule jusqu’à ce qu’ils soient dorés.
P5 plaque <0 | Cuire le brocoli à la vapeur.
A4 <2 | Fouetter beurre de cacahuète, soja, citron vert, gingembre et un peu d’eau chaude.` },
{ id:'gratin-chou-fleur', name:'Gratin de chou-fleur au cheddar', desc:'Sauce béchamel et croûte bien dorée.', cuisine:'Royaume-Uni', seasons:['automne','hiver','printemps'], reheat:four, tags:['réconfort'],
  ing:'1000 g chou-fleur; 40 g beurre; 40 g farine; 500 ml lait; 140 g cheddar; 8 g moutarde; 1 g noix de muscade; sel; poivre',
  steps:`A6 | Détailler le chou-fleur en bouquets.
P8 plaque | Cuire le chou-fleur à la vapeur.
A9 plaque <0 | Faire fondre le beurre, ajouter la farine puis le lait en fouettant jusqu’à épaississement.
A2 | Ajouter la moutarde, la muscade et les deux tiers du cheddar. Saler et poivrer.
A3 <1,3 | Napper le chou-fleur et couvrir du reste de fromage.
P22 four@200 | Gratiner.` },
{ id:'chakchouka', name:'Base chakchouka', desc:'La sauce se prépare d’avance, les œufs au dernier moment.', cuisine:'Maghreb', reheat:'Réchauffer la sauce 5 min à la poêle, y casser les œufs et couvrir 6 min, jusqu’à ce qu’ils soient bien cuits.', freeze:3, tags:['base','rapide'],
  ing:'800 g tomate concassée; 3 poivron; 2 oignon; 3 ail; 8 œuf (à ajouter le jour même); 4 g cumin; 4 g paprika; 5 g harissa; 20 ml huile d\'olive; sel',
  steps:`A9 | Émincer poivrons et oignons, hacher l’ail.
A8 plaque | Faire fondre poivrons, oignons et ail dans l’huile avec les épices.
A1 plaque | Ajouter les tomates et la harissa. Saler.
P20 plaque | Laisser réduire. Garder les œufs crus pour le jour du repas.` },
{ id:'mac-butternut', name:'Pâtes sauce butternut', desc:'Une sauce orange, onctueuse et sans crème.', cuisine:'États-Unis', seasons:['automne','hiver'], reheat:micro, blender:true, freeze:2, tags:['réconfort','enfants'],
  ing:'400 g pâtes; 700 g butternut; 1 oignon; 2 ail; 80 g cheddar; 80 g fromage frais; 5 g moutarde; 15 ml huile d\'olive; sel; poivre',
  steps:`A8 | Éplucher et couper la courge, l’oignon et l’ail.
P18 plaque | Cuire courge, oignon et ail à l’eau salée.
P9 plaque <- | Cuire les pâtes al dente. Garder un verre d’eau de cuisson.
A4 <1 | Mixer la courge avec les fromages, la moutarde et un peu d’eau de cuisson et l’huile. Poivrer.
A2 <2,3 | Mélanger les pâtes et la sauce.` },
{ id:'boulettes-lentilles', name:'Boulettes de lentilles à la tomate', desc:'Moelleuses, elles se congèlent sans problème.', cuisine:'Italie', reheat:poele, freeze:3, blender:true, tags:['protéiné'],
  ing:'250 g lentille verte; 80 g flocon d\'avoine; 1 œuf; 1 oignon; 3 ail; 40 g parmesan; 800 g tomate concassée; 3 g origan; 30 ml huile d\'olive; sel; poivre',
  steps:`P25 plaque | Cuire les lentilles, puis égoutter les lentilles.
A5 <- | Hacher l’oignon et l’ail.
A8 <0,1 | Mixer grossièrement lentilles, avoine, œuf, parmesan et la moitié de l’oignon. Saler et poivrer. Former 20 boulettes.
P20 four@200 | Cuire les boulettes sur une plaque huilée.
A3 plaque <1 | Faire revenir le reste d’oignon et l’ail, puis verser les tomates et l’origan.
P15 plaque | Laisser réduire la sauce.
A1 <3,5 | Ajouter les boulettes à la sauce.` },
{ id:'moussaka-vege', name:'Moussaka aux lentilles', desc:'Aubergines rôties, lentilles et yaourt gratiné.', cuisine:'Grèce', serves:6, seasons:['ete','automne'], reheat:four, freeze:2, tags:['réconfort'],
  ing:'900 g aubergine; 250 g lentille verte; 800 g tomate concassée; 2 oignon; 3 ail; 400 g yaourt grec; 2 œuf; 80 g feta; 2 g cannelle; 3 g origan; 40 ml huile d\'olive; sel',
  steps:`A7 | Trancher les aubergines, puis huiler et saler les tranches d’aubergine. Émincer les oignons et l’ail.
P25 four@200 | Rôtir les aubergines.
A5 plaque <0 | Faire revenir oignons et ail, puis ajouter lentilles, tomates, cannelle, origan et 400 ml d’eau.
P30 plaque | Laisser mijoter.
A3 <0 | Battre yaourt, œufs et feta émiettée.
A5 <1,3,4 | Alterner aubergines et lentilles, puis napper de yaourt.
P30 four@180 | Cuire jusqu’à ce que le dessus soit pris et doré.` },
{ id:'nouilles-sesame', name:'Nouilles au sésame et légumes croquants', desc:'Bonnes froides, prêtes à emporter.', cuisine:'Chine', reheat:'Se mange froid. Sortir 10 min avant et mélanger.', tags:['froid','rapide'],
  ing:'350 g nouilles de blé; 300 g carotte; 300 g chou rouge; 200 g edamame surgelé; 60 g tahini; 45 ml sauce soja; 15 ml huile de sésame; 15 ml vinaigre; 10 g gingembre; 15 g graine de sésame',
  steps:`P5 plaque | Cuire les nouilles et les edamames, puis rincer nouilles et edamames à l’eau froide.
A9 <- | Râper les carottes et le gingembre, émincer finement le chou.
A4 | Fouetter tahini, soja, huile de sésame, vinaigre et gingembre.
A3 <0,2 | Tout mélanger et parsemer de sésame.` },
{ id:'curry-patate-douce', name:'Curry thaï patate douce et tofu', desc:'Coco, piment doux et tofu fondant.', cuisine:'Thaïlande', reheat:micro, freeze:2, tags:['rapide'],
  ing:'700 g patate douce; 300 g tofu ferme; 400 ml lait de coco; 40 g pâte de curry rouge; 200 g petit pois surgelé; 1 oignon; 1 citron vert; 15 ml huile neutre; 10 g coriandre',
  steps:`A9 | Couper patates douces et tofu en cubes, émincer l’oignon.
A4 plaque | Faire revenir l’oignon et la pâte de curry dans l’huile.
A1 plaque | Ajouter coco, patates douces, tofu et 200 ml d’eau.
P18 plaque | Laisser mijoter.
A2 | Ajouter les petits pois encore gelés, le citron vert et la coriandre. Attendre que les petits pois soient chauds.` },
{ id:'enchiladas-haricots', name:'Enchiladas aux haricots noirs', desc:'Tortillas farcies, sauce tomate fumée.', cuisine:'Mexique', serves:4, reheat:four, freeze:2, tags:['réconfort','enfants'],
  ing:'8 tortilla de blé; 500 g haricot noir cuit; 200 g maïs; 600 g tomate concassée; 1 oignon; 2 ail; 120 g cheddar; 5 g paprika fumé; 4 g cumin; 15 ml huile d\'olive; sel',
  steps:`A5 | Hacher l’oignon et l’ail.
A4 plaque | Faire revenir oignon et ail dans l’huile avec les épices, puis ajouter les tomates.
P12 plaque | Laisser réduire la sauce.
A3 <0 | Égoutter les haricots, puis écraser grossièrement les haricots avec le maïs et un tiers du cheddar. Saler.
A8 <2,3 | Farcir et rouler les tortillas, ranger les tortillas dans un plat, napper de sauce et de fromage.
P20 four@200 | Gratiner.` },
{ id:'poivrons-farcis-quinoa', name:'Poivrons farcis au quinoa', desc:'Quinoa, feta et olives dans un poivron rôti.', cuisine:'Grèce', seasons:['ete','automne'], reheat:four, tags:['froid'],
  ing:'4 poivron; 200 g quinoa; 150 g feta; 200 g tomate cerise; 60 g olive noire; 15 g persil; 1 citron; 30 ml huile d\'olive; poivre',
  steps:`P15 plaque | Rincer le quinoa, puis cuire le quinoa.
A10 <- | Couper et épépiner les poivrons. Couper les tomates et les olives, hacher le persil.
A5 <0,1 | Mélanger le quinoa, la feta, les légumes, le citron et l’huile. Poivrer. Farcir les poivrons.
P35 four@190 | Cuire jusqu’à ce que les poivrons soient tendres.` },
{ id:'galettes-courgette', name:'Galettes de courgette et feta', desc:'À glisser dans une pita ou à côté d’une salade.', cuisine:'Grèce', seasons:['printemps','ete'], reheat:'Four 8 min à 200 °C pour retrouver le croustillant.', freeze:2, tags:['froid','enfants'],
  ing:'800 g courgette; 150 g feta; 2 œuf; 120 g farine; 15 g menthe; 1 oignon rouge; 30 ml huile d\'olive; sel; poivre; 200 g yaourt grec',
  steps:`A6 | Râper les courgettes, puis saler légèrement les courgettes. Hacher l’oignon et la menthe.
P10 | Laisser dégorger les courgettes dans une passoire.
A6 | Bien presser les courgettes, puis mélanger courgettes, feta, œufs, farine, menthe et oignon. Poivrer.
A3 | Former 12 galettes sur une plaque huilée.
P25 four@200 | Cuire en les retournant à mi-cuisson. Servir avec le yaourt.` },
{ id:'mijote-haricots-blancs', name:'Haricots blancs au chou kale et tomate séchée', desc:'Un mijoté vegan qui tient au corps.', cuisine:'Italie', seasons:['automne','hiver','printemps'], reheat:micro, freeze:3, tags:['rapide'],
  ing:'800 g haricot blanc cuit; 200 g chou kale; 80 g tomate séchée; 2 oignon; 4 ail; 400 g tomate concassée; 2 g romarin; 25 ml huile d\'olive; sel; poivre',
  steps:`A8 | Émincer oignons et ail, couper les tomates séchées. Retirer les côtes du chou et couper les feuilles.
A5 plaque | Faire revenir oignons et ail dans l’huile.
A2 plaque | Ajouter haricots égouttés, tomates concassées, romarin et 200 ml d’eau.
P15 plaque | Laisser mijoter.
A3 plaque | Ajouter le chou et mélanger jusqu’à ce qu’il tombe. Saler et poivrer.` },
] satisfies Raw[]
