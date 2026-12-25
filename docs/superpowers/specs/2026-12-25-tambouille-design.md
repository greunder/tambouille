# Tambouille (nom provisoire) : document de conception

Date : 25 décembre 2026. Statut : à valider.

## Intention

Une app de batch cooking personnelle, qui tourne chez soi, inspirée des principes de Basta, avec **plus de recettes** et **entièrement open source**. S'y ajoutent un labo créatif et un module apéro avec cocktails.

## Objectifs

1. Passer d'un profil à une semaine de repas prêts : menu, courses, session guidée, frigo.
2. Donner accès à un grand catalogue libre, et pouvoir y ajouter ses propres recettes.
3. Fusionner plusieurs recettes en une seule session de cuisine réaliste.
4. Proposer un apéro complet : cocktails, versions sans alcool, bouchées, courses.
5. Pouvoir publier le dépôt sans problème de licence.

## Ce qu'on ne fait pas

- Pas de compte en ligne, d'abonnement, de publicité ni de télémétrie.
- Pas d'app App Store ou Play Store : c'est une app web, ajoutable à l'écran d'accueil.
- Pas de conseil médical ni de suivi calorique dans cette version.
- Aucune reprise du nom, des textes, des images ou du design de Basta.

**Ce serait raté si** l'app affichait des milliers de recettes mais proposait des menus incohérents, ou si elle présentait comme sûre une recette dont les allergènes n'ont pas été vérifiés.

## Approches étudiées

| Approche | Pour | Contre |
|---|---|---|
| **A. Nouvelle app, catalogue à deux niveaux (choisie)** | Session de cuisine fiable et grand choix | Deux niveaux de qualité à rendre visibles |
| B. Partir de Mealie | Recettes, planning et courses déjà faits | Base lourde, batch cooking greffé après coup |
| C. 150 recettes soignées seulement | Qualité homogène | Ne répond pas à l'envie d'avoir plus de recettes |

## Les recettes

### Niveau 1 : recettes batch (environ 60)

Écrites pour l'app, en français. Chaque étape indique sa durée, si elle est active ou passive, le matériel occupé et les étapes dont elle dépend. Chaque recette indique allergènes, régimes, saison, coût estimé, conservation au frigo et au congélateur, et réchauffage. **Le menu automatique utilise uniquement ce niveau.**

### Niveau 2 : catalogue libre

Source principale : Open Recipe Corpus (CC BY-SA 4.0). Mesures faites le 25 décembre 2026 :

- 3 013 recettes, dont **1 504 plats salés** (plats, soupes, accompagnements, salades). Le reste est surtout composé de desserts, conserves et sauces.
- **2 263 recettes sont polonaises.** Parmi les plats salés, 389 viennent d'autres cuisines.
- 1 561 recettes existent en anglais. Les autres sont seulement en polonais.
- 938 plats salés sur 1 504 ont un temps de cuisson renseigné.

Pour varier, on ajoute based.cooking (environ 440 recettes, Unlicense). Le catalogue s'ouvre par défaut sur les plats salés. L'utilisateur peut ajouter ces recettes à son menu. Leurs étapes sont alors traitées dans l'ordre, avec une mention « temps approximatifs ».

Wikilivres en français est reporté : ses pages demandent un tri manuel.

### Traduction

- Les ingrédients passent par un glossaire (environ 2 000 noms anglais différents).
- Les titres et les étapes sont traduits par un script qui utilise Ollama et le modèle `gemma4`, déjà installés sur ce Mac. Rien n'est envoyé en ligne.
- Le script peut être interrompu et repris. Il commence par les plats salés disponibles en anglais (813).
- Une recette non traduite reste consultable dans sa langue. Une recette traduite porte la mention « traduction automatique ».

### Import personnel

Depuis une URL (données schema.org `Recipe` de la page) ou par saisie manuelle. Les recettes importées restent dans la base personnelle et ne sont **jamais** ajoutées au dépôt public.

## Fonctions

### Le parcours principal

1. **Profil** : nombre de personnes, repas par semaine, régime, allergies, aliments refusés, matériel (plaques, four, mixeur), temps de session, budget.
2. **Menu** : généré selon le profil, la saison, la variété et les ingrédients communs. Chaque plat peut être verrouillé, remplacé ou retiré.
3. **Courses** : quantités fusionnées, rayons, placard déduit, cases à cocher, partage en texte.
4. **Session guidée (« chef d'orchestre »)** : une seule timeline pour tous les plats. Une personne fait une seule tâche active à la fois ; les tâches passives se chevauchent dans la limite des plaques et du four. Minuteurs multiples, pause, reprise après fermeture. La durée annoncée est celle calculée, jamais « 1 h » par principe.
5. **Frigo** : portions restantes, date limite, réchauffage, congélation, alertes à consommer bientôt.
6. **Progrès** : temps et argent économisés, avec un calcul visible et modifiable, plus des badges.

### Labo créatif

- **Une base, trois plats** : une base cuisinée devient trois repas différents.
- **Roulette de saveurs** : tire une cuisine, un ingrédient et une texture, puis propose les recettes les plus proches.
- **Ingrédient mystère** : un défi hebdomadaire avec badge.
- **SOS plat raté** : trop salé, trop épicé, trop liquide, trop acide, fade, brûlé. Conseils écrits à l'avance.
- **Vide-frigo** : recettes classées selon les ingrédients disponibles, en priorité ceux qui périment.
- **Étiquettes** : planche imprimable avec plat, date, durée et réchauffage.

### Apéro

- Choix du nombre d'invités, de l'ambiance (frais, amer, fruité, épicé), des alcools disponibles et du niveau d'alcool, y compris **zéro alcool**.
- L'app propose 2 cocktails, 1 version sans alcool et 3 bouchées. Chaque élément peut être remplacé.
- **Mon bar** : liste des bouteilles possédées, avec les cocktails faisables tout de suite et ceux où il manque un seul ingrédient.
- Quantités converties en cl et multipliées pour les invités, glaçons compris. Tout s'ajoute à la liste de courses.
- Un compte à rebours indique quoi préparer la veille, 1 h avant et au dernier moment.
- Contenu : une quinzaine de cocktails et mocktails et une dizaine de bouchées écrits en français, plus le catalogue Open Drinks (756 fichiers, licence MIT) après conversion et tri.
- Les suggestions sont sans alcool par défaut. L'alcool s'active dans le profil par une déclaration de majorité.

### IA facultative

Si Ollama tourne, l'app peut proposer une variante de recette ou un cocktail inventé, avec la mention « idée non testée ». Sans IA, toutes les autres fonctions marchent.

## Allergies

- Si une allergie est renseignée, le menu automatique et l'apéro automatique n'utilisent que des recettes écrites pour l'app.
- Dans le catalogue, une recette est masquée si l'allergène est déclaré **ou** détecté dans les ingrédients.
- Toute autre recette du catalogue affiche « allergènes à vérifier ». L'app n'écrit jamais « sans danger ».

## Technique

- **Langage** : TypeScript partout. **Interface** : React et Vite. **Serveur** : Node 22 et Fastify. **Données** : SQLite, dans un seul fichier local facile à sauvegarder.
- La logique (menu, courses, timeline, apéro, allergènes) est isolée de l'interface et testée séparément.
- `npm start` lance l'app sur le Mac. L'accès depuis le téléphone est désactivé par défaut ; une fois activé, il demande un code affiché sur le Mac.
- **Limite connue** : en Wi-Fi local sans HTTPS, le téléphone ne permet ni le mode hors ligne ni le maintien de l'écran allumé. Les minuteurs sonnent tant que la page est ouverte.
- Export et import de toutes les données personnelles en JSON.

## Design

Mobile d'abord, utilisable avec les mains occupées : gros boutons, texte lisible à un mètre, thème clair et sombre. Identité propre, inspirée d'un carnet de cuisine et de tickets de commande. Sans photo libre disponible, les recettes ont une illustration générée par le code, pas une fausse photo.

## Licences

- Code : AGPL-3.0.
- Recettes écrites pour l'app et recettes dérivées du corpus : CC BY-SA 4.0. Auteur, source et modifications sont affichés sur chaque fiche issue du corpus.
- based.cooking : Unlicense. Open Drinks : MIT, avec mention conservée.
- Un fichier `SOURCES.md` récapitule tout. Aucun code des projets étudiés n'est copié.

## Ordre de construction

1. Socle, profil, recettes batch, menu et courses.
2. Chef d'orchestre et frigo.
3. Catalogue libre, traduction et import.
4. Apéro.
5. Labo créatif, étiquettes, badges et IA facultative.

Chaque étape donne une app utilisable.

## C'est réussi quand

- On va du profil à une liste de courses sans saisir de recette.
- Une session de 4 plats n'utilise jamais plus de plaques ou de fours que le profil n'en déclare.
- Un profil allergique ne reçoit jamais automatiquement une recette contenant l'allergène déclaré.
- Un apéro pour 6 personnes produit des quantités et des courses cohérentes, avec ou sans alcool.
- L'app marche sans Internet sur le Mac une fois installée, hors import par URL.

## Laissé au constructeur

Détail des écrans, schéma de base, choix des 60 recettes (au moins un tiers végétariennes), règles exactes des badges et pondération du menu.
