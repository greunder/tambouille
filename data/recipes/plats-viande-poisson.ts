import type { Raw } from '../../core/recipe.ts'
const micro = 'Micro-ondes 2 à 3 min avec un trait d’eau, à couvert. Remuer à mi-temps. Servir fumant à cœur.'
const casserole = 'Casserole 8 min à feu doux, à couvert, ou micro-ondes 3 min. Servir fumant à cœur.'
const four = 'Four 15 min à 180 °C, ou micro-ondes 3 min. Servir fumant à cœur.'
export default [
{ id:'poulet-basquaise', name:'Poulet basquaise', desc:'Poivrons fondants et sauce tomate.', cuisine:'France', reheat:casserole, freeze:3, tags:['protéiné'],
  ing:'700 g cuisse de poulet désossée; 3 poivron; 2 oignon; 3 ail; 800 g tomate concassée; 4 g paprika; 2 laurier; 25 ml huile d\'olive; sel; poivre',
  steps:`A10 | Émincer poivrons, oignons et ail.
A8 plaque <- | Saler et poivrer le poulet. Dorer le poulet dans l’huile, puis réserver le poulet.
A6 plaque <0,1 | Faire revenir les légumes dans la même cocotte.
A2 plaque | Ajouter tomates, paprika, laurier et poulet.
P35 plaque | Laisser mijoter à couvert, jusqu’à ce que le poulet soit cuit à cœur.` },
{ id:'poulet-tikka', name:'Poulet façon tikka masala', desc:'Yaourt, tomate et épices douces.', cuisine:'Inde', reheat:casserole, freeze:2, tags:['protéiné'],
  ing:'700 g cuisse de poulet désossée; 200 g yaourt grec; 600 g tomate concassée; 100 ml crème liquide; 2 oignon; 3 ail; 20 g gingembre; 8 g garam masala; 4 g paprika; 20 ml huile neutre; sel',
  steps:`A8 | Couper le poulet, puis enrober le poulet de yaourt, de sel et de la moitié des épices.
A6 | Se laver les mains et la planche. Émincer oignons, ail et gingembre.
A6 plaque | Faire dorer oignons, ail et gingembre dans l’huile avec le reste des épices.
A5 plaque <0,2 | Ajouter le poulet et le saisir.
P20 plaque | Ajouter les tomates et laisser mijoter.
A2 | Hors du feu, incorporer la crème.` },
{ id:'bolognaise', name:'Bolognaise mijotée', desc:'La base à toujours avoir au congélateur.', cuisine:'Italie', serves:6, reheat:casserole, freeze:3, tags:['base','enfants'],
  ing:'600 g bœuf haché; 2 oignon; 200 g carotte; 100 g céleri branche; 3 ail; 800 g tomate concassée; 60 g concentré de tomate; 2 laurier; 25 ml huile d\'olive; sel; poivre',
  steps:`A10 | Couper très finement oignons, carottes, céleri et ail.
A6 plaque | Faire suer les légumes dans l’huile.
A7 plaque | Ajouter le bœuf et le faire dorer en l’émiettant.
A2 plaque | Ajouter tomates, concentré, laurier et un verre d’eau. Saler et poivrer.
P45 plaque | Laisser mijoter à feu très doux.` },
{ id:'boeuf-carottes', name:'Bœuf carottes', desc:'Un plat de cocotte qui se bonifie chaque jour.', cuisine:'France', serves:6, seasons:['automne','hiver'], reheat:casserole, freeze:3, tags:['réconfort','protéiné'],
  ing:'900 g bœuf à braiser; 1000 g carotte; 2 oignon; 3 ail; 30 g concentré de tomate; 20 g farine; 2 laurier; 3 g thym; 25 ml huile neutre; sel; poivre',
  steps:`A9 | Couper les carottes en rondelles, émincer les oignons et hacher l’ail.
A9 plaque <- | Dorer le bœuf dans l’huile, en deux fois.
A4 plaque <0,1 | Ajouter oignons, ail et farine, mélanger, puis mouiller avec 700 ml d’eau. Ajouter le concentré, le laurier et le thym. Saler et poivrer.
P60 plaque | Laisser mijoter à couvert.
A1 plaque | Ajouter les carottes.
P45 plaque | Poursuivre jusqu’à ce que la viande soit fondante.` },
{ id:'hachis-parmentier', name:'Hachis parmentier', desc:'Le classique du dimanche, portionné pour la semaine.', cuisine:'France', serves:6, seasons:['automne','hiver','printemps'], reheat:four, freeze:2, tags:['réconfort','enfants'],
  ing:'1200 g pomme de terre; 600 g bœuf haché; 2 oignon; 2 ail; 30 g concentré de tomate; 150 ml lait; 40 g beurre; 60 g emmental râpé; 15 ml huile d\'olive; 10 g persil; sel; poivre',
  steps:`A12 | Éplucher et couper les pommes de terre. Émincer oignons et ail.
P20 plaque | Cuire les pommes de terre à l’eau salée.
A10 plaque <0 | Faire revenir oignons, ail et bœuf dans l’huile, puis ajouter le concentré et le persil.
A6 <1 | Écraser les pommes de terre avec le lait et le beurre. Poivrer.
A4 <2,3 | Étaler la viande, puis la purée et le fromage.
P20 four@200 | Gratiner.` },
{ id:'boulettes-dinde', name:'Boulettes de dinde, boulgour et yaourt citronné', desc:'Des boulettes au four, une sauce fraîche.', cuisine:'Turquie', reheat:'Boulettes et boulgour : micro-ondes 2 min 30. Garder la sauce froide.', freeze:2, tags:['protéiné'],
  ing:'600 g dinde hachée; 1 oignon; 2 ail; 50 g chapelure; 1 œuf; 15 g persil; 4 g cumin; 250 g boulgour; 250 g yaourt grec; 1 citron; 25 ml huile d\'olive; sel; poivre',
  steps:`P12 plaque | Cuire le boulgour à l’eau salée.
A10 <- | Hacher oignon, ail et persil. Mélanger dinde, oignon, ail, persil, chapelure, œuf et cumin. Saler et poivrer. Former 20 boulettes.
P18 four@200 | Cuire les boulettes dans l’huile, jusqu’à ce qu’elles soient cuites à cœur.
A3 <1 | Mélanger yaourt, citron et sel.` },
{ id:'poulet-citron-olives', name:'Poulet au citron et aux olives', desc:'Un tajine simplifié, cuit en cocotte.', cuisine:'Maroc', reheat:casserole, freeze:2, tags:['protéiné'],
  ing:'800 g cuisse de poulet désossée; 2 citron; 120 g olive verte; 3 oignon; 3 ail; 6 g ras el hanout; 3 g curcuma; 15 g coriandre; 30 ml huile d\'olive; poivre',
  steps:`A8 | Émincer les oignons, hacher l’ail, trancher un citron.
A8 plaque <- | Dorer le poulet dans l’huile.
A4 plaque <0,1 | Ajouter oignons, ail et épices, puis 300 ml d’eau. Poivrer seulement, car les olives salent déjà.
P25 plaque | Laisser mijoter à couvert.
A2 plaque | Ajouter olives, tranches et jus de citron.
P10 plaque | Finir la cuisson à découvert, puis ajouter la coriandre.` },
{ id:'porc-caramel', name:'Porc au caramel et gingembre', desc:'Laqué, salé-sucré, sur un riz tout simple.', cuisine:'Vietnam', fridge:2, freeze:1, reheat:micro, tags:['protéiné'],
  ing:'700 g échine de porc; 280 g riz basmati; 60 g sucre; 40 ml sauce poisson; 3 échalote; 3 ail; 20 g gingembre; 300 g haricot vert surgelé; poivre',
  steps:`A9 | Couper le porc en cubes. Émincer échalotes, ail et gingembre.
A6 plaque | Faire un caramel avec le sucre, puis enrober le porc de caramel.
A2 plaque | Ajouter aromates, sauce poisson et 250 ml d’eau. Poivrer.
P35 plaque | Laisser mijoter jusqu’à ce que la sauce nappe.
P12 plaque <- | Cuire le riz, puis étaler le riz pour le refroidir vite.
P8 plaque <- | Cuire les haricots verts à l’eau.` },
{ id:'saucisse-lentilles', name:'Saucisses aux lentilles', desc:'Un bistrot en boîte.', cuisine:'France', seasons:['automne','hiver','printemps'], reheat:casserole, freeze:2, tags:['réconfort'],
  ing:'600 g saucisse de Toulouse; 320 g lentille verte; 200 g carotte; 2 oignon; 2 ail; 2 laurier; 15 g moutarde; 10 ml huile neutre; poivre',
  steps:`A8 | Couper carottes et oignons en petits dés, hacher l’ail.
A7 plaque <- | Dorer les saucisses dans l’huile, puis réserver les saucisses.
A4 plaque <0,1 | Faire suer les légumes, puis ajouter lentilles, laurier et 900 ml d’eau.
P15 plaque | Laisser mijoter.
A1 plaque | Remettre les saucisses.
P15 plaque | Finir la cuisson, puis lier avec la moutarde et poivrer.` },
{ id:'agneau-abricots', name:'Agneau aux abricots et amandes', desc:'Mijoté doux et parfumé, avec sa semoule.', cuisine:'Maroc', serves:6, seasons:['automne','hiver','printemps'], reheat:casserole, freeze:3, tags:['réconfort'],
  ing:'900 g épaule d\'agneau; 150 g abricot sec; 60 g amande; 2 oignon; 3 ail; 6 g ras el hanout; 2 g cannelle; 350 g semoule; 30 ml huile d\'olive; sel; poivre',
  steps:`A7 | Émincer oignons et ail.
A9 plaque <- | Dorer l’agneau dans l’huile, en deux fois.
A3 plaque <0,1 | Ajouter oignons, ail, épices et 600 ml d’eau. Saler et poivrer.
P70 plaque | Laisser mijoter à couvert.
A1 plaque | Ajouter les abricots.
P20 plaque | Poursuivre jusqu’à ce que la viande soit fondante.
A3 <3 | Verser de l’eau bouillante sur la semoule, couvrir, puis égrener.
A1 <5 | Parsemer d’amandes.` },
{ id:'jambalaya', name:'Riz façon jambalaya', desc:'Riz, poulet et chorizo dans une seule cocotte.', cuisine:'États-Unis', fridge:2, freeze:1, reheat:micro, tags:['une cocotte'],
  ing:'300 g riz complet; 400 g cuisse de poulet désossée; 120 g chorizo; 2 poivron; 100 g céleri branche; 1 oignon; 3 ail; 400 g tomate concassée; 4 g paprika fumé; 1 g piment en poudre; sel',
  steps:`A11 | Couper légumes, poulet et chorizo en dés, la viande en dernier.
A7 plaque | Dorer le chorizo et le poulet sans matière grasse.
A4 plaque | Ajouter légumes et épices.
A2 plaque | Ajouter riz, tomates et 650 ml d’eau. Saler.
P35 plaque | Couvrir et cuire à feu doux sans remuer.
A3 | Égrener, puis étaler pour refroidir vite.` },
{ id:'poulet-roti-legumes', name:'Poulet rôti sur sa plaque de légumes d’hiver', desc:'Tout cuit ensemble au four.', cuisine:'France', seasons:['automne','hiver'], reheat:four, freeze:1, tags:['facile','protéiné'],
  ing:'800 g cuisse de poulet désossée; 500 g pomme de terre; 300 g panais; 300 g carotte; 2 oignon rouge; 15 g moutarde; 3 g thym; 40 ml huile d\'olive; sel; poivre',
  steps:`A12 | Couper les légumes en morceaux de 2 cm.
A4 | Huiler les légumes sur une plaque, saler et poivrer, puis poser le poulet badigeonné de moutarde et de thym.
P40 four@200 | Rôtir, jusqu’à ce que le poulet soit cuit à cœur.` },
{ id:'burrito-bowl', name:'Bol burrito au bœuf', desc:'Riz au citron vert, bœuf épicé, haricots et maïs.', cuisine:'Mexique', fridge:2, freeze:1, reheat:`${micro} Congeler sans les tomates.`, tags:['protéiné'],
  ing:'400 g bœuf haché; 280 g riz basmati; 400 g haricot noir cuit; 200 g maïs; 300 g tomate cerise; 1 oignon rouge; 1 citron vert; 5 g cumin; 5 g paprika fumé; 10 ml huile neutre; sel',
  steps:`P12 plaque | Cuire le riz, puis étaler le riz pour le refroidir vite.
A7 <- | Émincer l’oignon et couper les tomates.
A9 plaque | Faire revenir oignon et bœuf dans l’huile avec les épices, puis ajouter haricots égouttés et maïs. Saler.
A3 <0,2 | Assaisonner le riz de citron vert et répartir. Garder les tomates à part.` },
{ id:'saumon-teriyaki', name:'Saumon laqué, riz et edamames', desc:'Pour les deux premiers jours de la semaine.', cuisine:'Japon', fridge:2, reheat:'Micro-ondes 2 min à puissance moyenne, à couvert. Servir bien chaud à cœur.', tags:['protéiné'],
  ing:'500 g saumon; 280 g riz rond; 300 g edamame surgelé; 50 ml sauce soja; 25 g miel; 10 g gingembre; 10 g graine de sésame',
  steps:`P15 plaque | Cuire le riz, puis étaler le riz pour le refroidir vite.
A4 <- | Râper le gingembre, puis mélanger soja, miel et gingembre râpé. Napper le saumon de cette sauce, sur une plaque.
P14 four@200 | Cuire le saumon jusqu’à ce qu’il se défasse.
P5 plaque <- | Cuire les edamames.
A2 <0,2,3 | Répartir riz, saumon et edamames, puis parsemer de sésame.` },
{ id:'brandade-cabillaud', name:'Parmentier de cabillaud', desc:'Purée à l’ail et poisson effeuillé.', cuisine:'France', fridge:2, reheat:four, freeze:1, tags:['réconfort'],
  ing:'900 g pomme de terre; 500 g cabillaud; 4 ail; 200 ml lait; 40 ml huile d\'olive; 30 g chapelure; 10 g persil; sel; poivre',
  steps:`A9 | Éplucher et couper les pommes de terre et l’ail.
P20 plaque | Cuire pommes de terre et ail à l’eau salée.
P9 plaque <- | Pocher le poisson dans le lait à feu doux.
A7 <1,2 | Écraser les pommes de terre avec l’huile et le lait, puis incorporer le poisson effeuillé sans arêtes. Poivrer.
A2 | Verser dans un plat, couvrir de chapelure et de persil.
P18 four@200 | Gratiner.` },
{ id:'curry-crevettes', name:'Curry de crevettes au coco', desc:'Prêt en vingt minutes, à manger en premier.', cuisine:'Thaïlande', fridge:2, reheat:'Casserole 5 min à feu doux. Servir bien chaud à cœur.', tags:['rapide'],
  ing:'400 g crevette cuite; 400 ml lait de coco; 35 g pâte de curry rouge; 2 poivron; 1 oignon; 200 g petit pois surgelé; 1 citron vert; 15 ml huile neutre; 10 g basilic',
  steps:`A7 | Émincer poivrons et oignon.
A6 plaque | Faire revenir poivrons et oignon dans l’huile avec la pâte de curry.
P10 plaque | Ajouter le lait de coco et laisser mijoter.
A4 plaque | Ajouter petits pois et crevettes, juste le temps de bien les chauffer. Finir au citron vert et au basilic.` },
{ id:'pates-sardine', name:'Pâtes aux sardines, citron et chapelure', desc:'Le placard, version sicilienne.', cuisine:'Italie', fridge:2, reheat:'Poêle 4 min avec un trait d’eau. Servir bien chaud à cœur.', tags:['rapide'],
  ing:'400 g pâtes; 250 g sardine en boîte; 40 g raisin sec; 40 g chapelure; 1 citron; 3 ail; 15 g persil; 30 ml huile d\'olive; poivre',
  steps:`P10 plaque | Cuire les pâtes al dente.
A4 <- | Hacher l’ail et le persil, prélever le zeste du citron.
A5 plaque | Dorer la chapelure et l’ail dans l’huile.
A3 <0,2 | Mélanger pâtes, sardines, raisins, citron et persil. Poivrer. Garder la chapelure à part.` },
{ id:'gratin-pates-thon', name:'Gratin de pâtes au thon', desc:'Simple, familial, efficace.', cuisine:'France', serves:6, fridge:3, reheat:four, freeze:1, tags:['enfants','réconfort'],
  ing:'400 g pâtes; 320 g thon en boîte; 400 g tomate concassée; 200 g fromage frais; 1 oignon; 200 g petit pois surgelé; 100 g emmental râpé; 10 ml huile d\'olive; sel; poivre',
  steps:`P8 plaque | Cuire les pâtes en les gardant très fermes.
A4 <- | Émincer l’oignon.
A6 plaque | Faire revenir l’oignon dans l’huile, puis ajouter tomates, petits pois, fromage frais et thon égoutté. Saler et poivrer.
A3 <0,2 | Mélanger pâtes et sauce dans un plat, puis couvrir d’emmental.
P20 four@200 | Gratiner.` },
{ id:'chou-farci-deconstruit', name:'Chou farci à la cocotte, sans farcir', desc:'Tout le goût, sans le pliage.', cuisine:'France', fridge:2, seasons:['automne','hiver'], reheat:casserole, freeze:2, tags:['une cocotte'],
  ing:'800 g chou blanc; 500 g bœuf haché; 120 g riz complet; 2 oignon; 2 ail; 800 g tomate concassée; 4 g paprika; 20 ml huile neutre; sel; poivre',
  steps:`A9 | Émincer le chou, les oignons et l’ail.
A9 plaque | Dorer le bœuf et les oignons dans l’huile.
A3 plaque | Ajouter chou, riz, tomates, paprika et 400 ml d’eau. Saler et poivrer.
P40 plaque | Couvrir et laisser mijoter.` },
{ id:'quiche-lardons-poireaux', name:'Quiche poireaux et lardons', desc:'Froide, tiède, ou à partager à l’apéro.', cuisine:'France', serves:6, seasons:['automne','hiver','printemps'], reheat:'Four 12 min à 180 °C, ou froide.', freeze:1, tags:['froid'],
  ing:'1 pâte brisée; 600 g poireau; 150 g lardons; 4 œuf; 200 ml crème liquide; 100 ml lait; 60 g emmental râpé; poivre',
  steps:`A6 | Laver les poireaux, puis émincer les poireaux.
A4 plaque <- | Dorer les lardons.
P12 plaque <0,1 | Ajouter les poireaux et les laisser fondre à couvert.
A4 <0 | Battre œufs, crème et lait. Poivrer. Foncer un moule avec la pâte.
A2 <2,3 | Garnir la pâte et couvrir de fromage.
P35 four@190 | Cuire jusqu’à ce que le centre soit pris.` },
] satisfies Raw[]
