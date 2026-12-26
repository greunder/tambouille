import type { Raw } from '../../core/recipe.ts'
const soupe = 'Casserole 6 min à feu moyen, ou micro-ondes 3 min. Remuer à mi-temps et servir fumant.'
const froid = 'Se mange froid. Ajouter la sauce au dernier moment.'
const poele = 'Poêle 5 min à feu moyen avec un trait d’eau, ou micro-ondes 2 à 3 min. Servir bien chaud à cœur.'
export default [
{ id:'soupe-pois-casses', name:'Soupe de pois cassés à la menthe', desc:'Épaisse, verte, très économique.', cuisine:'France', seasons:['automne','hiver','printemps'], reheat:soupe, freeze:3, blender:true, tags:['soupe'],
  ing:'400 g pois cassé; 2 oignon; 200 g carotte; 100 g céleri branche; 2 laurier; 10 g menthe; 20 ml huile d\'olive; sel; poivre',
  steps:`A8 | Émincer oignons, carottes et céleri. Rincer les pois cassés.
A5 plaque | Faire suer les légumes dans l’huile.
P45 plaque | Ajouter pois, laurier et 1,5 l d’eau. Laisser mijoter.
A4 | Retirer le laurier, ajouter la menthe et mixer. Saler et poivrer.` },
{ id:'soupe-butternut-coco', name:'Velouté butternut, coco et gingembre', desc:'Doux, avec une pointe de citron vert.', cuisine:'Fusion', seasons:['automne','hiver'], reheat:soupe, freeze:3, blender:true, tags:['soupe'],
  ing:'1200 g butternut; 1 oignon; 20 g gingembre; 400 ml lait de coco; 1 citron vert; 400 g pois chiche cuit; 4 g curry; 15 ml huile neutre; sel',
  steps:`A11 | Éplucher et couper la courge, l’oignon et le gingembre.
A4 plaque | Faire revenir oignon, gingembre et curry dans l’huile.
P22 plaque | Ajouter la courge et 700 ml d’eau. Laisser mijoter.
A4 | Mixer avec le lait de coco et le citron vert. Saler.
A2 plaque | Ajouter les pois chiches égouttés, entiers, et réchauffer.` },
{ id:'minestrone', name:'Minestrone aux haricots blancs', desc:'Une soupe-repas pleine de légumes.', cuisine:'Italie', reheat:soupe, freeze:3, tags:['soupe'],
  ing:'400 g haricot blanc cuit; 200 g carotte; 300 g courgette; 100 g céleri branche; 1 oignon; 3 ail; 400 g tomate concassée; 120 g pâtes; 200 g haricot vert surgelé; 25 ml huile d\'olive; 3 g herbes de Provence; sel',
  steps:`A11 | Couper tous les légumes en petits dés.
A5 plaque | Faire suer les légumes dans l’huile.
P20 plaque | Ajouter tomates, haricots égouttés, herbes et 1,3 l d’eau. Saler. Laisser mijoter.
P9 plaque | Ajouter les pâtes et finir la cuisson.` },
{ id:'soupe-harira', name:'Soupe façon harira', desc:'Lentilles, pois chiches, tomate et épices.', cuisine:'Maroc', seasons:['automne','hiver','printemps'], reheat:soupe, freeze:3, tags:['soupe'],
  ing:'200 g lentille verte; 400 g pois chiche cuit; 800 g tomate concassée; 2 oignon; 100 g céleri branche; 15 g gingembre; 4 g curcuma; 3 g cannelle; 20 g coriandre; 1 citron; 25 ml huile d\'olive; sel; poivre',
  steps:`A8 | Émincer oignons et céleri, hacher gingembre et coriandre.
A6 plaque | Faire revenir oignons, céleri et gingembre dans l’huile avec les épices.
P35 plaque | Ajouter lentilles, tomates et 1,2 l d’eau. Laisser mijoter.
P8 plaque | Ajouter les pois chiches égouttés et chauffer.
A2 | Finir au citron. Saler et poivrer.` },
{ id:'soupe-miso-nouilles', name:'Bocaux de soupe miso aux nouilles', desc:'Il n’y a plus qu’à verser de l’eau bouillante.', cuisine:'Japon', reheat:'Verser 350 ml d’eau bouillante, mélanger, couvrir 5 min.', tags:['rapide','froid'],
  ing:'240 g nouilles de riz; 100 g miso; 300 g tofu fumé; 200 g carotte; 200 g champignon; 60 g épinard frais; 15 g gingembre; 15 ml sauce soja; 20 ml huile neutre',
  steps:`P5 plaque | Cuire les nouilles, puis rincer les nouilles à l’eau froide.
A9 <- | Râper les carottes et le gingembre, émincer les champignons, couper le tofu.
A6 plaque | Bien cuire les champignons dans l’huile.
A2 <1 | Mélanger miso, soja et gingembre.
A5 <0,2,3 | Répartir le miso, puis les épinards et le reste dans des bocaux.` },
{ id:'soupe-poulet-citron', name:'Soupe de poulet au citron et riz', desc:'Le remontant du milieu de semaine.', cuisine:'Grèce', fridge:2, reheat:soupe, freeze:2, tags:['soupe','protéiné'],
  ing:'500 g cuisse de poulet désossée; 120 g riz rond; 250 g carotte; 100 g céleri branche; 1 oignon; 2 citron; 2 laurier; 15 g aneth; 20 ml huile d\'olive; sel; poivre',
  steps:`A8 | Couper les légumes en petits dés.
A5 plaque | Faire suer les légumes dans l’huile.
P25 plaque | Ajouter poulet, laurier et 1,5 l d’eau. Laisser mijoter.
P15 plaque | Ajouter le riz et finir la cuisson.
A5 | Effilocher le poulet, puis ajouter citron et aneth. Saler et poivrer.` },
{ id:'salade-lentilles-betterave', name:'Salade de lentilles, betterave et chèvre', desc:'Terreuse, acidulée, prête à partir au bureau.', cuisine:'France', reheat:froid, tags:['froid','facile'],
  ing:'300 g lentille verte; 500 g betterave cuite; 150 g fromage de chèvre; 50 g noix; 2 échalote; 10 g moutarde; 30 ml vinaigre; 45 ml huile d\'olive; sel; poivre',
  steps:`P25 plaque | Cuire les lentilles, puis égoutter les lentilles.
A7 <- | Couper les betteraves, émincer les échalotes.
A3 | Fouetter moutarde, vinaigre, huile, sel et poivre.
A3 <0,2 | Mélanger lentilles, betteraves et échalotes. Garder chèvre et noix pour le service.` },
{ id:'taboule-boulgour', name:'Taboulé de boulgour très vert', desc:'Beaucoup d’herbes, du citron, du croquant.', cuisine:'Liban', seasons:['printemps','ete'], reheat:froid, tags:['froid'],
  ing:'280 g boulgour; 60 g persil; 30 g menthe; 400 g tomate; 1 concombre; 1 oignon rouge; 2 citron; 400 g pois chiche cuit; 50 ml huile d\'olive; sel',
  steps:`P12 plaque | Cuire le boulgour, puis étaler le boulgour pour le refroidir.
A12 <- | Hacher les herbes, couper tomates, concombre et oignon en petits dés.
A3 <0,1 | Mélanger boulgour, légumes, herbes, pois chiches égouttés, citron, huile et sel.` },
{ id:'salade-quinoa-mexicaine', name:'Salade de quinoa, haricots noirs et maïs', desc:'Colorée, citronnée, légèrement piquante.', cuisine:'Mexique', reheat:froid, tags:['froid','protéiné'],
  ing:'260 g quinoa; 400 g haricot noir cuit; 250 g maïs; 2 poivron; 1 oignon rouge; 2 citron vert; 20 g coriandre; 4 g cumin; 40 ml huile d\'olive; sel',
  steps:`P15 plaque | Rincer le quinoa, puis cuire le quinoa, puis étaler le quinoa pour le refroidir.
A9 <- | Couper poivrons et oignon en petits dés, hacher la coriandre.
A4 <0,1 | Mélanger quinoa, légumes, coriandre, haricots égouttés, maïs, citron vert, cumin, huile et sel.` },
{ id:'salade-pommes-terre-truite', name:'Pommes de terre, truite fumée et aneth', desc:'Une salade nordique et rapide.', cuisine:'Scandinavie', fridge:2, reheat:froid, tags:['froid'],
  ing:'900 g pomme de terre; 250 g truite fumée; 200 g yaourt grec; 20 g aneth; 1 citron; 1 concombre; 1 oignon rouge; 10 g câpre; sel; poivre',
  steps:`P22 plaque | Cuire les pommes de terre entières à l’eau salée.
A6 <- | Couper concombre et oignon, hacher l’aneth.
A2 | Mélanger yaourt, citron, aneth, câpres et poivre.
A5 <0,2 | Couper les pommes de terre refroidies et mélanger. Garder la truite à part.` },
{ id:'wraps-poulet-caesar', name:'Wraps de poulet façon César', desc:'Les éléments sont prêts, on roule le matin même.', cuisine:'États-Unis', reheat:'Se mange froid. Rouler le jour même.', tags:['froid','protéiné'],
  ing:'500 g blanc de poulet; 8 tortilla de blé; 1 salade; 50 g parmesan; 200 g yaourt grec; 15 g moutarde; 1 citron; 1 ail; 15 ml huile d\'olive; sel; poivre',
  steps:`A3 | Huiler et assaisonner le poulet sur une plaque.
P22 four@200 | Cuire le poulet à cœur, puis laisser refroidir le poulet.
A6 <0 | Se laver les mains. Laver la salade, puis émincer la salade.
A3 | Hacher l’ail. Mélanger ail, yaourt, moutarde, citron et parmesan.
A5 <1 | Trancher le poulet et ranger chaque élément à part. Rouler dans les tortillas au moment de manger.` },
{ id:'salade-soba-tofu', name:'Salade de sarrasin, tofu fumé et chou rouge', desc:'Rustique et croquante.', cuisine:'Fusion', reheat:froid, tags:['froid','protéiné'],
  ing:'280 g sarrasin; 300 g tofu fumé; 400 g chou rouge; 2 pomme; 40 g graine de courge; 30 ml vinaigre; 40 ml huile neutre; 10 g moutarde; sel',
  steps:`P14 plaque | Cuire le sarrasin, puis rincer et égoutter le sarrasin.
A9 <- | Émincer le chou, couper pommes et tofu en dés.
A3 | Fouetter vinaigre, huile, moutarde et sel.
A3 <0,2 | Mélanger sarrasin, chou, pommes, tofu et sauce, puis parsemer de graines.` },
{ id:'salade-pates-pesto', name:'Pâtes froides, tomates et mozzarella', desc:'La boîte du midi, version pique-nique.', cuisine:'Italie', seasons:['printemps','ete'], reheat:froid, tags:['froid','enfants','rapide'],
  ing:'380 g pâtes; 90 g pesto; 400 g tomate cerise; 200 g mozzarella; 60 g olive noire; 15 g basilic; 15 ml huile d\'olive',
  steps:`P10 plaque | Cuire les pâtes, puis rincer les pâtes à l’eau froide.
A6 <- | Couper tomates, olives et mozzarella, effeuiller le basilic.
A3 <0,1 | Tout mélanger avec le pesto et un filet d’huile.` },
{ id:'houmous-assiette', name:'Boîtes houmous, falafels au four et crudités', desc:'Une boîte à picorer.', cuisine:'Liban', reheat:'Falafels : four 8 min à 200 °C, ou froids. Congeler sans le concombre ni les carottes.', blender:true, freeze:2, tags:['froid','protéiné'],
  ing:'1000 g pois chiche cuit; 60 g tahini; 2 citron; 3 ail; 1 oignon; 20 g persil; 5 g cumin; 30 g fécule de maïs; 300 g carotte; 1 concombre; 50 ml huile d\'olive; sel',
  steps:`A6 | Égoutter les pois chiches. Mixer la moitié des pois chiches avec tahini, citron, un ail, un peu d’eau et du sel.
A9 | Mixer grossièrement le reste des pois chiches avec oignon, ail, persil, cumin et fécule. Former 16 falafels.
P25 four@200 | Cuire les falafels sur une plaque huilée, en les retournant une fois.
A7 <1 | Tailler carottes et concombre en bâtonnets.` },
{ id:'riz-cantonais-vege', name:'Riz sauté aux œufs et petits pois', desc:'Réglé en vingt minutes.', cuisine:'Chine', fridge:2, freeze:1, reheat:poele, tags:['rapide','enfants'],
  ing:'300 g riz basmati; 4 œuf; 300 g petit pois surgelé; 200 g carotte; 1 oignon; 40 ml sauce soja; 10 ml huile de sésame; 20 ml huile neutre',
  steps:`P12 plaque | Cuire le riz, puis étaler le riz pour le refroidir vite.
A7 <- | Couper carottes et oignon en très petits dés.
A4 plaque | Dorer les œufs battus en omelette bien prise, puis émincer l’omelette.
A8 plaque <0,2 | Sauter les légumes et les petits pois dans l’huile, puis ajouter riz, œufs, soja et sésame.` },
{ id:'polenta-champignons', name:'Polenta rôtie et poêlée de champignons', desc:'Des carrés dorés à réchauffer au four.', cuisine:'Italie', seasons:['automne','hiver','printemps'], reheat:'Four 12 min à 200 °C. Servir bien chaud à cœur.', tags:['facile'],
  ing:'250 g polenta instantanée; 700 g champignon; 3 échalote; 3 ail; 50 g parmesan; 15 g persil; 40 ml huile d\'olive; sel; poivre',
  steps:`A6 plaque | Verser la polenta dans 1 l d’eau bouillante salée et remuer. Ajouter le parmesan.
P15 | Étaler la polenta sur une plaque, puis laisser figer la polenta.
A8 <0 | Émincer champignons, échalotes et ail.
A10 plaque | Poêler les champignons dans l’huile, puis ajouter échalotes, ail et persil. Poivrer.
P22 four@200 <1 | Couper la polenta en carrés, puis rôtir la polenta.` },
{ id:'colombo-legumes', name:'Colombo de légumes', desc:'Courgette, patate douce et coco.', cuisine:'Antilles', reheat:poele, freeze:3, tags:['base'],
  ing:'500 g patate douce; 400 g courgette; 300 g aubergine; 1 oignon; 3 ail; 200 ml lait de coco; 8 g curry; 2 g thym; 1 citron vert; 20 ml huile neutre; sel',
  steps:`A12 | Couper tous les légumes en cubes.
A5 plaque | Faire revenir oignon et ail dans l’huile avec les épices et le thym.
P25 plaque | Ajouter légumes, coco et 200 ml d’eau. Saler. Laisser mijoter.
A1 | Finir au citron vert.` },
{ id:'halloumi-legumes', name:'Halloumi rôti, courgettes et semoule', desc:'Salé, citronné, très vite fait.', cuisine:'Chypre', seasons:['printemps','ete'], reheat:'Micro-ondes 2 min. Servir bien chaud à cœur.', tags:['rapide'],
  ing:'300 g halloumi; 600 g courgette; 2 poivron; 280 g semoule; 1 citron; 15 g menthe; 3 g origan; 35 ml huile d\'olive; poivre',
  steps:`A9 | Couper courgettes, poivrons et halloumi. Huiler courgettes, poivrons et halloumi sur une plaque avec l’origan. Poivrer.
P25 four@200 | Rôtir.
A3 <0 | Verser 300 ml d’eau bouillante sur la semoule et couvrir.
A3 | Égrener, puis ajouter citron et menthe.` },
{ id:'tempeh-sate', name:'Tempeh laqué, chou et riz complet', desc:'Sucré-salé, avec du croquant.', cuisine:'Indonésie', fridge:2, freeze:1, reheat:poele, tags:['protéiné'],
  ing:'400 g tempeh; 280 g riz complet; 500 g chou blanc; 45 ml sauce soja; 20 g sucre; 10 g gingembre; 2 ail; 40 g cacahuète; 25 ml huile neutre',
  steps:`P30 plaque | Cuire le riz, puis étaler le riz pour le refroidir vite.
A8 <- | Couper le tempeh, émincer le chou, hacher ail et gingembre.
A8 plaque | Bien dorer le tempeh dans l’huile, puis laquer le tempeh avec soja, sucre, ail et gingembre.
A5 plaque | Sauter le chou en le gardant croquant.
A2 <0,3 | Répartir riz, tempeh et chou, puis parsemer de cacahuètes.` },
{ id:'tortilla-patates', name:'Tortilla de pommes de terre au four', desc:'En parts, chaude ou froide.', cuisine:'Espagne', serves:6, reheat:'Froide, ou micro-ondes 1 min 30. Servir bien chaud à cœur.', tags:['froid','enfants'],
  ing:'900 g pomme de terre; 2 oignon; 8 œuf; 50 ml huile d\'olive; sel; poivre',
  steps:`A10 | Éplucher et trancher finement pommes de terre et oignons, puis huiler pommes de terre et oignons.
P25 four@200 | Cuire pommes de terre et oignons dans un plat, en remuant une fois.
A3 <0 | Battre les œufs, saler et poivrer.
A2 <1,2 | Verser les œufs sur les pommes de terre.
P20 four@180 | Cuire jusqu’à ce que le centre soit bien pris.` },
{ id:'peperonata-saucisse', name:'Peperonata et haricots blancs', desc:'Des poivrons confits, une base à tout faire.', cuisine:'Italie', seasons:['ete','automne'], reheat:poele, freeze:3, tags:['base'],
  ing:'6 poivron; 3 oignon; 4 ail; 500 g haricot blanc cuit; 400 g tomate concassée; 15 ml vinaigre balsamique; 40 ml huile d\'olive; sel; poivre',
  steps:`A10 | Émincer poivrons, oignons et ail.
A5 plaque | Saisir poivrons, oignons et ail à feu vif dans l’huile.
P30 plaque | Ajouter les tomates, couvrir et laisser confire.
P5 plaque | Ajouter haricots égouttés et vinaigre, puis chauffer. Saler et poivrer.` },
{ id:'potimarron-roti-orge', name:'Potimarron rôti, orge et feta', desc:'Tiède ou froid, avec des herbes.', cuisine:'Fusion', seasons:['automne','hiver'], reheat:'Micro-ondes 2 min, ou froid.', tags:['froid','facile'],
  ing:'900 g potimarron; 250 g orge perlé; 150 g feta; 1 oignon rouge; 40 g graine de courge; 15 g persil; 20 ml vinaigre balsamique; 40 ml huile d\'olive; poivre',
  steps:`P30 plaque | Cuire l’orge, puis égoutter l’orge.
A9 <- | Couper le potimarron et l’oignon, huiler potimarron et oignon sur une plaque.
P30 four@200 | Rôtir.
A4 <0,2 | Mélanger orge, potimarron, oignon, feta, persil, graines et vinaigre. Poivrer.` },
] satisfies Raw[]
