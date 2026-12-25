# Tambouille Implementation Plan

> **For agentic workers:** exécution native, avec superpowers:executing-plans. Pas de commit : le dossier n'est pas un dépôt Git et l'utilisateur n'en a pas demandé.

**Goal:** une app locale de batch cooking en français, avec grand catalogue libre, session orchestrée, apéro et labo créatif.

**Architecture:** la logique métier est en fonctions pures dans `core/`, partagée par l'interface et les tests. Le serveur stocke des documents JSON versionnés dans SQLite et sert catalogue, import et IA. L'interface React appelle `core/` directement.

**Tech Stack:** Node 22 (types TS natifs, `node:sqlite`), Fastify, React, Vite, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-25-tambouille-design.md`

## Global Constraints

- Code AGPL-3.0 ; recettes CC BY-SA 4.0 ; crédit et lien source sur chaque fiche du catalogue.
- Le menu automatique utilise uniquement les recettes écrites pour l'app.
- L'app n'écrit jamais « sans danger ». Hors niveau 1 : « allergènes à vérifier ».
- Écoute sur 127.0.0.1 par défaut ; accès téléphone sur activation, avec code.
- Suggestions sans alcool par défaut.
- Aucun appel Internet hors import par URL et scripts de construction.

## Review Focus

1. Une seule plaque ou pas de four : la session se planifie ou le menu écarte le plat, sans blocage (tâche 2, 3).
2. Allergies + régime strict : trop peu de recettes, le menu le dit au lieu de contourner la règle (tâche 2).
3. Deux appareils cochent les courses en même temps : aucune coche perdue (tâche 4).
4. Page fermée en pleine session : les minuteurs reprennent selon l'heure réelle (tâche 3).
5. Import d'une page sans recette ou d'une adresse privée : message clair, rien d'enregistré (tâche 5).

## Tasks

### Task 1: Données et types
**Files:** `core/types.ts`, `core/ingredients.ts`, `core/recipe.ts`, `data/recipes/*.ts`, `tests/data.test.ts`
**Produces:** `Recipe`, `Step {id,text,min,active,res?:'plaque'|'four',temp?,after:number[]}`, `Profile`, `INGREDIENTS`, `RECIPES`
- [ ] Tests : 60 recettes ou plus ; au moins un tiers végétariennes ; tout ingrédient existe dans `INGREDIENTS` ; dépendances valides ; allergènes, régime et coût dérivés des ingrédients.
- [ ] Implémenter, puis `npx vitest run` passe.

### Task 2: Menu et courses
**Files:** `core/menu.ts`, `core/shopping.ts`, `tests/menu.test.ts`, `tests/shopping.test.ts`
**Produces:** `allowed(recipe, profile): string[]` (raisons de refus), `generateMenu(profile, recipes, opts): Menu`, `planWeek(menu)`, `buildShopping(items, pantry): ShoppingLine[]`
- [ ] Tests : aucun allergène déclaré sur 200 graines ; plats verrouillés conservés ; manque signalé dans `menu.warnings` ; sans four, aucun plat au four ; 500 g + 0,5 kg = 1 kg ; placard déduit.

### Task 3: Orchestrateur et frigo
**Files:** `core/scheduler.ts`, `core/session.ts`, `core/fridge.ts`, tests associés
**Produces:** `schedule(dishes, {hobs, oven}): Schedule`, `createSession`, `startTask`, `finishTask`, `addToFridge`, `fridgeStatus`
- [ ] Tests : jamais deux tâches actives simultanées ; plaques et four jamais dépassés, sur toutes les recettes et avec 1 plaque ; deux températures différentes ne partagent pas le four ; dépendances respectées ; reprise selon l'horloge.

### Task 4: Serveur
**Files:** `server/{index,db,access}.ts`, `tests/server.test.ts`
**Produces:** `GET /api/state`, `PUT /api/state/:key {version,value}` (409 si version périmée), `GET /api/export`, `POST /api/import-data`, `POST /api/pair`
- [ ] Tests : 409 sur version périmée ; appareil distant refusé sans code ; hôte inconnu refusé.

### Task 5: Catalogue, traduction, import
**Files:** `scripts/{build-catalog,translate}.ts`, `server/{catalog,import-url,ollama}.ts`, `core/{catalog,parse-ingredient}.ts`, tests associés
**Produces:** `GET /api/catalog?q&type&cuisine&page`, `GET /api/catalog/:id`, `POST /api/import-url`
- [ ] Tests : allergène détecté par ingrédient même non déclaré ; JSON-LD `@graph` lu ; `127.0.0.1` refusé ; page sans recette refusée.

### Task 6: Apéro
**Files:** `data/{cocktails,bites}.ts`, `core/apero.ts`, `tests/apero.test.ts`
**Produces:** `suggestApero(opts)`, `barStatus(cocktails, bar)`, `aperoShopping(apero)`, `aperoCountdown(apero)`
- [ ] Tests : sans alcool par défaut ; 2 cocktails, 1 sans alcool, 3 bouchées ; quantités pour 6 ; allergies respectées ; un ingrédient manquant repéré.

### Task 7: Labo, progrès, interface
**Files:** `core/{lab,progress}.ts`, `data/rescue.ts`, `web/**`
- [ ] Tests : une base donne trois plats ; vide-frigo trie par ingrédients qui périment ; badges.
- [ ] Vérification navigateur : profil, menu, courses, session, frigo, catalogue, apéro, labo ; en mobile et bureau ; console sans erreur.
