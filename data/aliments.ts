// La matrice des aliments : une ligne par aliment, une colonne par caractéristique.
// nom | couleur crue | couleur cuite (= si elle ne change pas) | forme | famille | goût | cuisson | préparation | frigo | congélation | saisons | mots
// - cuisson : « ! » = ne se mange pas cru ; « 20-30 » = minutes au total, l'un des deux nombres peut manquer.
// - préparation : c = à couper, râper ou écraser ; e = à égoutter.
// - frigo : jours de garde une fois le plat cuisiné. congélation : o supporte, n s'abîme.
// - saisons : p printemps, e été, a automne, h hiver ; vide = toute l'année.
// - mots : façon de le nommer dans une étape, sans accent, quand son premier mot ne suffit pas.
// Couleurs et durées : repères de cuisine courants, à ajuster ici et nulle part ailleurs.
export const ALIMENTS = `
eau|#CBE7F2|#E3DBB0|fond|liquide|neutre|||9|o||\\beau\\b|bouillant
oignon|#F3E3BE|#DFA955|lamelle|aromate|soufré||c|4|o||
oignon rouge|#B0508C|#94476F|lamelle|aromate|soufré||c|4|o||oignons?
échalote|#E3B8B4|#C98F63|lamelle|aromate|soufré||c|4|o||
ail|#FBF3DF|#E8C77E|gousse|aromate|soufré||c|4|o||\\bail\\b
gingembre|#E6CB87|#D0A24F|dés|aromate|piquant||c|4|o||
carotte|#F47C20|#E8751A|rond|légume|sucré|||4|o||
pomme de terre|#F6E3A1|#EFC863|dés|féculent|neutre|!15-|c|3|o||pommes? de terre
patate douce|#F08A4B|#E2702B|dés|féculent|sucré|!15-|c|4|o|ahp|patates?
courgette|#B9D77C|#9DBB57|rond|légume|neutre||c|3|o|pea|courgettes?
aubergine|#5A2A5E|#8A6240|dés|légume|amer|!15-|c|3|o|ea|
poivron|#E5352B|#C9402A|lamelle|légume|sucré||c|4|o|ea|
tomate|#E8392B|#CE3B22|rond|légume|acide||c|3|o|pea|tomates?(?! sech)
tomate cerise|#EE3F2F|#D2402A|rond|légume|acide||c|3|n|pea|tomates?
brocoli|#4C9A45|#2F7F3C|bouquet|légume|amer|3-28|c|3|o|eah|
chou-fleur|#FBF4E1|#F1DDB0|bouquet|légume|soufré||c|3|o|ahp|chou.fleur|bouquets
chou blanc|#DDE9BE|#CFD494|feuille|légume|soufré||c|4|o|ahp|\\bchoux?\\b
chou rouge|#7F2C7A|#6C3480|feuille|légume|soufré||c|4|o|ahp|\\bchoux?\\b
chou kale|#3F7D3A|#2E5F2F|feuille|légume|amer|3-20|c|3|o|ahp|\\bchoux?\\b|kale
épinard frais|#3E9447|#2B6B35|feuille|légume|amer|||3|o|pa|epinards?
poireau|#A8CE7C|#92B461|rond|légume|soufré||c|3|o|ahp|
butternut|#F2A046|#E58A22|dés|légume|sucré|!12-|c|4|o|ah|butternut|courges?\\b
potimarron|#EE7A24|#DE6A18|dés|légume|sucré|!15-|c|4|o|ah|potimarron|courges?\\b
champignon|#E3CFB1|#A87B4F|champignon|légume|umami|!5-|c|3|o||
céleri branche|#C6DE93|#B0C274|dés|légume|amer||c|4|o||celeri
fenouil|#E4EFC6|#D3D59A|lamelle|légume|anisé||c|4|o|ea|
betterave cuite|#8E1748|=|dés|légume|terreux||c|3|n||betteraves?
concombre|#BFE08F|=|rond|légume|frais||c|3|n|pea|
concombre mini|#BFE08F|=|rond|légume|frais||c|3|n|pea|
avocat|#C6D66B|=|dés|fruit|gras||c|1|n||
salade|#8CC152|=|feuille|légume|frais||c|3|n||\\b(la|une) salade\\b
endive|#F4F1C4|#DCC98A|feuille|légume|amer||c|3|o|ahp|
panais|#F5E7C4|#E6C988|dés|légume|sucré|!12-|c|4|o|ah|
haricot vert|#5FA845|#4B8536|bâton|légume|végétal|!7-|c|3|o|ea|haricots?(?! (blanc|noir|rouge))
citron|#FFDE3B|#F2C832|rond|fruit|acide|||4|o||
citron vert|#9CCB3B|#8DAE3A|rond|fruit|acide|||4|o||citrons?
orange|#FF9A1F|#EE8A17|rond|fruit|acide|||4|o|hp|
pamplemousse|#F77E66|=|rond|fruit|amer|||4|n|hp|
pomme|#F3EBB4|#E2B85C|dés|fruit|sucré||c|3|n||\\bpommes?\\b(?! de terre)
poire|#EBEBAF|#DCC07A|dés|fruit|sucré||c|3|n|ah|\\bpoires?\\b
ananas|#FFD64F|#F0B93A|dés|fruit|acide||c|3|o||
mangue|#FFB22E|#F09E22|dés|fruit|sucré||c|2|o||
persil|#3FA047|#3A7A38|feuille|herbe|frais|||4|o||
coriandre|#4DA84B|#437F3B|feuille|herbe|frais|||4|o||coriandre(?! moulue)
basilic|#2F9A45|#3A6F36|feuille|herbe|frais|||3|o|pea|
menthe|#39AA68|#3E7D50|feuille|herbe|frais|||4|o||
aneth|#6DA83E|#5E8A3A|feuille|herbe|anisé|||3|o||
ciboulette|#4F9F3D|#4A7C36|bâton|herbe|soufré|||3|o||
romarin|#5E7F55|#55694A|feuille|herbe|résineux|||4|o||
thym|#7C9160|#6E7A4E|feuille|herbe|résineux|||4|o||\\bthym\\b
piment frais|#D92A1C|#B93522|lamelle|aromate|piquant||c|4|o||piments?
fraise|#E8283F|#C22B42|rond|fruit|sucré|||1|o|pe|
framboise|#E0305F|#B92A52|pois|fruit|acide|||1|o|e|
radis|#EA3A72|#D98BA3|rond|légume|piquant|||2|n|pe|
raisin|#8FA83B|=|pois|fruit|sucré|||3|n|a|
cuisse de poulet désossée|#F3B7A6|#C9813F|pavé|viande|umami|!18-|| 3|o||poulet
blanc de poulet|#F7C9B8|#DDA468|pavé|viande|umami|!12-35|| 3|o||poulet
bœuf haché|#C2362F|#6F412B|haché|viande|umami|!8-|| 3|o||boeuf
bœuf à braiser|#A82A2A|#69381F|pavé|viande|umami|!90-|| 3|o||boeuf
dinde hachée|#EFB3A3|#C08A5A|haché|viande|umami|!12-|| 3|o||\\bdinde
épaule d'agneau|#BC3F3B|#7A4226|pavé|viande|umami|!75-|| 3|o||agneau
échine de porc|#EC9A8E|#B26A35|pavé|viande|umami|!30-|| 3|o||\\bporc
saucisse de Toulouse|#DE8273|#9E4F2E|rond|viande|gras|!15-|| 3|o||
lardons|#E88D83|#B24A2E|dés|viande|fumé|!4-|| 3|o||
chorizo|#C2341F|#A92E17|rond|viande|fumé|||3|o||
jambon cru|#C9434A|#A2453B|feuille|viande|salé|||3|o||jambon
saumon|#F9855A|#F2A07C|pavé|poisson|gras|!8-20|| 2|o||
cabillaud|#F3EDE6|#FBF8F0|pavé|poisson|iodé|!8-|| 2|o||cabillaud
crevette cuite|#FF9068|#F98157|crevette|poisson|iodé|0-6|| 2|o||crevettes?
truite fumée|#F27C55|=|feuille|poisson|fumé|||2|n||truite
moules décortiquées|#F2A541|#E08E2F|pois|poisson|iodé|0-6|| 1|o||\\bmoules\\b
œuf|#FFC21F|#FFD04A|œuf|œuf|umami|!6-|| 3|o||oeufs?
beurre|#FFE680|#F5D05A|fond|matière grasse|gras|||4|o||\\bbeurre\\b(?! de cacah)
lait|#FDFAF2|#FBF0D8|fond|laitage|doux|||3|o||\\blait\\b(?! de coco)
crème liquide|#FFFAEB|#FBEFD0|fond|laitage|gras|||3|o||cremes?\\b
crème épaisse|#FFF8E4|#FBEFD0|fond|laitage|gras|||3|o||cremes?\\b
yaourt grec|#FFFDF6|#FBF3DF|fond|laitage|acide|||3|o||yaourts?
feta|#FFFDF5|#FBEFCF|dés|laitage|salé|||3|o||
mozzarella|#FFFEF8|#FBE6AE|dés|laitage|doux|||3|o||
parmesan|#F7E3A1|#E9BE5C|poudre|laitage|umami|||4|o||
emmental râpé|#FBE698|#EDB64A|bâton|laitage|doux|||4|o||emmental
cheddar|#FFB03A|#F39A25|dés|laitage|umami|||4|o||
fromage de chèvre|#FFFDF2|#F9E8BF|rond|laitage|acide|||3|n||\\bchevre\\b
fromage frais|#FFFCF3|#FBF0D3|fond|laitage|acide|||3|o||fromages?( frais)?\\b
ricotta|#FFFDF4|#FBF2D9|fond|laitage|doux|||3|o||
halloumi|#FFF6D8|#E3A548|pavé|laitage|salé|||3|o||
tofu ferme|#FFF7DF|#E8B763|dés|protéine végétale|neutre|||3|o||tofu
tofu fumé|#D9A066|#C08446|dés|protéine végétale|fumé|||3|o||tofu
tempeh|#E5CDA0|#B9793B|dés|protéine végétale|umami|!8-|| 3|o||
pâte brisée|#F4DDAA|#DDA554|croûte|pain et pâte|neutre|!20-|| 3|o||\\bpate\\b
pâte feuilletée|#F8E6B8|#E0A94F|croûte|pain et pâte|gras|!20-|| 3|o||\\bpate\\b
riz basmati|#FFFDF4|#FFF8E2|grain|féculent|neutre|!10-22||2|o||\\briz\\b
riz rond|#FFFEF8|#FFFAEA|grain|féculent|neutre|!13-25||2|o||\\briz\\b
riz complet|#D6AE74|#CDA468|grain|féculent|noisette|!28-45||2|o||\\briz\\b
pâtes|#F3D06B|#F8DE8E|pâte|féculent|neutre|!7-32||3|o||\\bpates\\b
lasagnes sèches|#F3D06B|#F5D883|couche|féculent|neutre|!25-||3|o||lasagnes?|\\bpates\\b
nouilles de riz|#FBF7EC|#FFFBF1|nouille|féculent|neutre|!3-8||3|n||nouilles?
nouilles de blé|#F2D683|#F7DF9B|nouille|féculent|neutre|!3-10||3|n||nouilles?
semoule|#F3D27A|#F6DD97|grain|féculent|neutre|||3|o||
boulgour|#C99B55|#D9B06C|grain|féculent|noisette|!8-15||3|o||
quinoa|#E9D9AE|#EFE0B6|grain|féculent|noisette|!12-||3|o||
polenta|#FFCB45|#F7BF3E|grain|féculent|doux|!5-||3|o||
polenta instantanée|#FFCB45|#F7BF3E|dés|féculent|doux|!3-||3|o||polenta
orge perlé|#E8D3A2|#E2CB96|grain|féculent|noisette|!25-45||3|o||\\borge\\b
sarrasin|#A9835A|#97714A|grain|féculent|noisette|!10-20||3|o||
lentille corail|#F58A4A|#F0A53C|fond|légumineuse|terreux|!12-||4|o||
lentille verte|#6F7A3C|#6E5B34|pois|légumineuse|terreux|!20-||4|o||
pois cassé|#93B54B|#8AA046|pois|légumineuse|terreux|!40-||4|o||\\bpois\\b(?! chich)
pois chiche cuit|#E7BE74|#DDA94F|pois|légumineuse|noisette||e|3|o||pois chiches?
haricot rouge cuit|#8C2230|#741C28|pois|légumineuse|terreux||e|3|o||haricots?(?! (verts?|noirs?|blancs?))
haricot blanc cuit|#FBF1DA|#F2E2BD|pois|légumineuse|doux||e|3|o||haricots?(?! (verts?|noirs?|rouges?))
haricot noir cuit|#3B2230|#33202B|pois|légumineuse|terreux||e|3|o||haricots?(?! (verts?|rouges?|blancs?))
tomate concassée|#DC3524|#C43A20|fond|légume|acide|||4|o||tomates?(?! sech)
concentré de tomate|#B3261A|#A32A19|fond|condiment|umami|||4|o||concentre
lait de coco|#FFFFFF|#FBF6EA|fond|liquide|doux|||3|o||(lait de )?\\bcoco\\b
maïs|#FFD02E|#F9C22A|pois|légume|sucré|||3|o||\\bmais\\b
olive noire|#3A3040|=|olive|légume|salé|||4|o||
olive verte|#8E9B3A|#7E8636|olive|légume|salé|||4|o||
câpre|#6B7F3A|=|pois|condiment|salé|||4|n||
tomate séchée|#A62B1F|#92291C|lamelle|légume|umami||c|4|o||tomates? sechees?|\\btomates\\b
thon en boîte|#E3B9A0|#D8AE94|haché|poisson|iodé||e|3|o||\\bthon\\b
sardine en boîte|#A9B4BC|#B3A89A|pavé|poisson|iodé|||2|o||
anchois|#8C5A45|=|bâton|poisson|salé|||3|o||
cacahuète|#D9A25B|#C98B43|pois|fruit sec|noisette|||4|o||cacahuetes?
beurre de cacahuète|#C98D4B|#BD8040|fond|fruit sec|noisette|||4|o||beurre de cacah
noix de cajou|#F0DCB0|#DDB877|pois|fruit sec|doux|||4|o||cajou
amande|#D69C62|#C0803F|pois|fruit sec|doux|||4|o||
noix|#B98350|#A06E3C|pois|fruit sec|amer|||4|o||\\bnoix\\b(?! de)
raisin sec|#7A4526|#8A5630|pois|fruit sec|sucré|||4|o||raisins?
abricot sec|#EE8E2C|#D97C22|rond|fruit sec|sucré|||4|o||abricots?
pruneau|#3E2230|#4A2833|rond|fruit sec|sucré|||4|o||
farine|#FBF6EA|#F0DDB2|poudre|féculent|neutre|!3-||4|o||
fécule de maïs|#FFFFFF|#F4EBD4|poudre|féculent|neutre|!2-||4|o||fecule
chapelure|#E2B873|#C98C3E|poudre|pain et pâte|neutre|||3|o||
sucre|#FFFFFF|#B5651D|poudre|sucré|sucré|||9|o||\\bsucre\\b
flocon d'avoine|#EBD7AE|#D9BB82|poudre|féculent|noisette|||4|o||avoine
bouillon de légumes|#D9A93F|#D9B357|fond|liquide|umami|||4|o||bouillon
lait d'amande|#FBF5E8|=|fond|liquide|doux|||3|o||lait d amande
crème d'avoine|#F7EEDC|#F1E2C4|fond|liquide|doux|||3|o||cremes?\\b
graine de courge|#6F8F45|#6E7B3A|pois|fruit sec|noisette|||4|o||graines?
cornichon|#7F9A3C|=|bâton|condiment|acide|||4|n||
huile d'olive|#D9C23A|#D2B435|fond|matière grasse|gras|||9|o||\\bhuil(es?|er|ees?|ez)\\b(?! de sesame)
huile neutre|#F6DF7A|#EED062|fond|matière grasse|gras|||9|o||\\bhuil(es?|er|ees?|ez)\\b(?! de sesame)
huile de sésame|#B9782F|#A96B28|fond|matière grasse|noisette|||9|o||(huile de )?\\bsesame\\b
sel|#FFFFFF|=|poudre|assaisonnement|salé|||9|o||\\bsel\\b|\\bsal(er|ez|ees?)\\b|assaisonn
poivre|#3B3234|=|poudre|assaisonnement|piquant|||9|o||\\bpoivr(e|er|ez|ees?)\\b|assaisonn
cumin|#A9793D|#94672F|poudre|épice|chaud|||9|o||
paprika|#D2401F|#BD3A1C|poudre|épice|doux|||9|o||
paprika fumé|#B0321A|#9E2E18|poudre|épice|fumé|||9|o||paprika
curry|#E3A021|#D6921E|poudre|épice|chaud|||9|o||\\bcurry\\b
curcuma|#F2A60D|#E89C0C|poudre|épice|amer|||9|o||
cannelle|#9A5A2B|#8A4F25|poudre|épice|chaud|||9|o||
ras el hanout|#B8742C|#A56526|poudre|épice|chaud|||9|o||ras el hanout
garam masala|#8F5B2E|#80512A|poudre|épice|chaud|||9|o||garam
piment en poudre|#C22B14|#AE2A14|poudre|épice|piquant|||9|o||piment
origan|#7D8C4A|#6F7A40|feuille|herbe|résineux|||9|o||
herbes de Provence|#87915A|#767D4B|feuille|herbe|résineux|||9|o||\\bherbes\\b
laurier|#5F7F43|#5D6E3C|feuille|herbe|résineux|||9|o||
noix de muscade|#93613A|#855733|poudre|épice|chaud|||9|o||muscade
coriandre moulue|#B99A5B|#A88849|poudre|épice|chaud|||9|o||coriandre moulue
sauce soja|#4A2412|#54290F|fond|condiment|umami|||9|o||\\bsoja\\b
miso|#C58A3E|#B67C34|fond|condiment|umami|||9|o||\\bmiso\\b
pâte de curry rouge|#C6321E|#B83A20|fond|condiment|piquant|||4|o||pate de curry
harissa|#C02A16|#AC2C17|fond|condiment|piquant|||9|o||
moutarde|#E5B52B|#D8A828|fond|condiment|piquant|||9|o||
vinaigre|#F0E2BE|#EAD9AE|fond|condiment|acide|||9|o||
vinaigre balsamique|#4B1E1E|#552322|fond|condiment|acide|||9|o||vinaigre
tahini|#E2C48F|#D6B47A|fond|condiment|noisette|||9|o||
graine de sésame|#F6E7BE|#E5C57F|poudre|fruit sec|noisette|||9|o||(?<!huile de )\\bsesame\\b
miel|#F2A91C|#DE9718|fond|sucré|sucré|||9|o||\\bmiel\\b
sauce poisson|#B9702B|#A86427|fond|condiment|umami|||9|o||sauce poisson
sriracha|#D5301A|#C22E19|fond|condiment|piquant|||9|o||
pesto|#6E9B34|#66862F|fond|condiment|frais|||3|o||
sirop de sucre|#F5EBCF|=|fond|sucré|sucré|||9|o||sirop
sirop de grenadine|#D3203F|=|fond|sucré|sucré|||9|o||grenadine
sirop de gingembre|#E3BE72|=|fond|sucré|piquant|||9|o||sirop
bitter aromatique|#7A2A18|=|fond|boisson|amer|||9|o||bitter
sel fin aux herbes|#E9EFD8|=|poudre|assaisonnement|salé|||9|o||\\bsel\\b
tabasco|#D43A1E|=|fond|condiment|piquant|||9|o||
épinard surgelé|#3B8A42|#2B6B35|feuille|légume|amer|3-|| 3|o||epinards?
petit pois surgelé|#74BE46|#6BA83F|pois|légume|sucré|2-30|| 3|o||petits? pois
edamame surgelé|#8CC653|#7DB548|pois|légumineuse|végétal|!4-15|| 3|o||edamames?
haricot vert surgelé|#5FA845|#4B8536|bâton|légume|végétal|!7-|| 3|o||haricots?(?! (blanc|noir|rouge))
fruits rouges surgelés|#A81F4B|#8E1C43|pois|fruit|acide|||2|o||fruits rouges
glaçon|#DCF1F8|=|dés|liquide|neutre|||9|o||
pain de mie|#F6E4BB|#D9A65B|pavé|pain et pâte|neutre|||2|o||\\bpain
pain de campagne|#D7A668|#B97F3C|pavé|pain et pâte|neutre|||2|o||\\bpain
tortilla de blé|#F5E3B9|#E2B66C|couche|pain et pâte|neutre|||3|o||
pain pita|#F1DDB0|#DDB06A|couche|pain et pâte|neutre|||2|o||\\bpita|\\bpain
baguette|#DDA65A|#C98C40|pavé|pain et pâte|neutre|||1|o||
cracker|#E4B56C|=|dés|pain et pâte|salé|||9|n||
eau gazeuse|#DDF0F6|=|fond|boisson|neutre|||2|n||
tonic|#E6F2F4|=|fond|boisson|amer|||2|n||
ginger beer|#EAD9A6|=|fond|boisson|piquant|||2|n||
limonade|#F3F2C2|=|fond|boisson|acide|||2|n||
jus d'orange|#FFA21F|=|fond|boisson|acide|||2|o||jus
jus d'ananas|#FBD44C|=|fond|boisson|acide|||2|o||jus
jus de tomate|#CF3423|=|fond|boisson|umami|||2|o||jus
jus de pomme|#E8B64A|=|fond|boisson|sucré|||2|o||jus
jus de pamplemousse|#F58B70|=|fond|boisson|amer|||2|o||jus
jus de cranberry|#B81D3B|=|fond|boisson|acide|||2|o||jus
thé noir|#A5521E|=|fond|boisson|amer|||2|o||\\bthe\\b
café fort|#3A2015|=|fond|boisson|amer|||2|o||cafe
vin blanc sec|#F0E3A0|=|fond|boisson|acide|||4|o||\\bvin\\b
vin rouge|#6E1330|#5E1B2B|fond|boisson|tannique|||4|o||\\bvin\\b
gin|#F1F6F6|=|fond|boisson|amer|||9|n||
rhum blanc|#F5F6EE|=|fond|boisson|sucré|||9|n||
rhum ambré|#B8641E|=|fond|boisson|sucré|||9|n||
vodka|#F3F7F8|=|fond|boisson|neutre|||9|n||
tequila|#F4EFD2|=|fond|boisson|végétal|||9|n||
whisky|#C77A21|=|fond|boisson|fumé|||9|n||
triple sec|#F9EFD6|=|fond|boisson|sucré|||9|n||
apéritif amer rouge|#D11F2A|=|fond|boisson|amer|||9|n||
apéritif orange amer|#F2591F|=|fond|boisson|amer|||9|n||
vermouth rouge|#8A2A1E|=|fond|boisson|amer|||9|n||
vermouth blanc|#EFE3AC|=|fond|boisson|amer|||9|n||
prosecco|#F3E39B|=|fond|boisson|acide|||1|n||
liqueur de café|#3E2118|=|fond|boisson|sucré|||9|n||
crème de cassis|#5B1033|=|fond|boisson|sucré|||9|n||
liqueur de sureau|#EFE7A8|=|fond|boisson|sucré|||9|n||
cognac|#B5651D|=|fond|boisson|tannique|||9|n||`
