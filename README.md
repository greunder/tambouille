# Tambouille

Cuisiner une fois, manger toute la semaine. Choisis tes plats, puis cuisine-les un par un ou tous ensemble, geste par geste. Tout reste sur ton ordinateur : ni compte, ni publicité, ni suivi.

**Essayer en ligne : https://tambouille-app.onrender.com**, sans compte. Tes données restent dans ton navigateur.

## Lancer

Il faut [Node.js](https://nodejs.org) 22.18 ou plus récent.

```bash
npm install
npm start
```

Ouvre ensuite http://localhost:4747. Pour arrêter : `Ctrl + C`. Pour changer de port : `PORT=5000 npm start`.

## Ce que fait l'app

- **Recettes** : touche « + » pour mettre un plat au menu. 62 recettes écrites pour le batch cooking, environ 3 300 recettes libres en plus, et les tiennes (à la main ou par adresse).
- **Menu** : coche un plat, plusieurs, ou aucun pour tout faire, puis « Cuisiner ». Les étapes des plats s'entrelacent selon tes plaques et ton four.
- **Lecteur** : un geste par écran, avec son animation et ses quantités. Balaye l'écran pour avancer ou revenir (les boutons précédent et suivant se réactivent dans Réglages) ; le reste est dans « Options » (lecture à voix haute, toutes les étapes). Les minuteurs sonnent même sur une autre page.
- **Courses** : quantités additionnées et rangées par rayon.

- **Matrice des aliments** : couleur crue et cuite, forme, goût, cuisson, garde et saison de chaque aliment, dans `data/aliments.ts`. Elle colore les animations et contrôle les 62 recettes à chaque test.

L'interface s'adapte au téléphone (barre en bas), à la tablette (rail étroit) et à l'ordinateur (colonne, fiche sur deux colonnes, étapes à côté du lecteur).

Dans Réglages, on trouve aussi l'apéro et les cocktails, les idées de plats, les progrès et le suivi du frigo.

## Ce qu'il faut savoir

- Le menu automatique n'utilise que les 62 recettes de l'app. Celles du catalogue s'ajoutent à la main : leurs durées sont estimées et **leurs allergènes sont à vérifier**.
- Le filtre d'allergies aide, il ne remplace pas la lecture des étiquettes. Les traces ne sont pas prises en compte.
- Les prix sont des estimations, pas des relevés en magasin.
- Une partie du catalogue est encore en anglais ou en polonais. Avec [Ollama](https://ollama.com) et le modèle `gemma4`, l'app traduit une recette à la demande, sur ta machine.

## Sur ton téléphone

Dans Réglages, choisis « Autoriser mon téléphone », ouvre l'adresse affichée sur le même Wi-Fi et tape le code. L'accès est coupé par défaut et à chaque redémarrage. La liaison n'est pas chiffrée : évite les réseaux publics.

## Tes données

Elles sont dans `perso/tambouille.db`, un dossier exclu de Git. Réglages permet de les télécharger et de les restaurer. L'app ne contacte Internet que lorsque tu importes une recette par son adresse.

## Version web

`npm run build:web` crée `dist-web/`, un site sans serveur à déposer sur n'importe quel hébergeur gratuit. Chaque visiteur garde ses données dans son propre navigateur. L'import par adresse, l'IA locale et l'accès du téléphone n'existent que dans la version installée.

## Développer

```bash
npm test          # tests
npm run check     # types
npm run dev       # interface à chaud (lancer aussi npm run serve)
npm run translate -- noms 30    # traduire des titres pendant 30 minutes
```

`core/` contient la logique sans interface, `data/` les recettes, `server/` le serveur local, `web/` l'interface, `scripts/` la construction du catalogue.

## Licences

Code : [AGPL-3.0](LICENSE). Recettes et données : [LICENSE-DATA.md](LICENSE-DATA.md). Provenance : [SOURCES.md](SOURCES.md).
