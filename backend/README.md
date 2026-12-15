# Cap Voyage — Back-end

API REST de Cap Voyage, une agence de voyages en ligne qui propose des formules prêtes à partir. Le back-end expose les données au front-end React et gère la base MySQL.

## Stack

| Rôle | Outil |
|---|---|
| Serveur HTTP | Node.js, Express 4 |
| Base de données | MySQL 8 (driver `mysql2`, pool de connexions) |
| Validation des entrées | Zod |
| Variables d'environnement | dotenv |

## Prérequis

- Node.js 20 ou plus récent
- Un serveur MySQL 8.0.16 ou plus récent (les contraintes `CHECK` sont appliquées à partir de cette version)

## Installation

Toutes les commandes se lancent depuis la racine du dépôt.

1. Installer les dépendances du front et du back en une fois :

   ```bash
   npm install
   ```

2. Créer le fichier `backend/.env` à partir de `backend/.env.sample`, puis renseigner vos accès MySQL. Le fichier `.env` n'est jamais commité ; `.env.sample` doit rester dans le dépôt.

3. Créer la base et ses tables :

   ```bash
   npm run migrate
   ```

   ⚠️ Cette commande supprime la base `DB_NAME` puis la recrée à partir de `backend/database/database.sql`. Toutes les données existantes sont perdues.

4. Lancer le front et le back en mode développement :

   ```bash
   npm run dev
   ```

   L'API répond sur `http://localhost:5000/api`.

## Variables d'environnement

| Variable | Rôle | Exemple |
|---|---|---|
| `APP_PORT` | Port du serveur Express | `5000` |
| `FRONTEND_URL` | Origine autorisée par CORS | `http://localhost:3000` |
| `DB_HOST` | Hôte MySQL | `localhost` |
| `DB_PORT` | Port MySQL | `3306` |
| `DB_USER` | Utilisateur MySQL | `cap_voyage` |
| `DB_PASSWORD` | Mot de passe MySQL | — |
| `DB_NAME` | Nom de la base | `cap_voyage` |

## Structure

```
backend/
├── index.js                  démarre le serveur
├── migrate.js                recrée la base depuis database/database.sql
├── database/
│   ├── client.js             pool de connexions MySQL, unique pour toute l'application
│   └── database.sql          schéma des tables et jeu d'essai
└── src/
    ├── app.js                configuration Express : JSON, CORS, routes, gestion des erreurs
    ├── router.js             toutes les routes de l'API
    ├── controllers/          lecture de la requête, appel du modèle, réponse HTTP
    ├── models/               requêtes SQL, une classe Manager par ressource
    ├── validators/           schémas Zod
    └── middlewares/          validation des entrées et gestion centralisée des erreurs
```

Une requête traverse les couches dans cet ordre :

```
router → authentification → validation (Zod) → contrôleur → modèle (SQL) → MySQL
                                                      ↘ en cas d'erreur : errorHandler
```

Le contrôleur ne contient pas de SQL et le modèle ne connaît pas HTTP.

## API

Toutes les routes sont préfixées par `/api`. Les corps de requête et de réponse sont en JSON.

### Formules

| Méthode | Route | Accès | Succès |
|---|---|---|---|
| GET | `/formules` | public | 200 — formules publiées |
| GET | `/formules/:id` | public | 200 — une formule publiée avec son programme |
| GET | `/admin/formules` | admin | 200 — toutes les formules, brouillons compris |
| GET | `/admin/formules/:id` | admin | 200 — une formule, publiée ou non |
| POST | `/admin/formules` | admin | 201 — formule créée, en-tête `Location` |
| PUT | `/admin/formules/:id` | admin | 200 — formule remplacée entièrement |
| DELETE | `/admin/formules/:id` | admin | 204 — formule supprimée |

Les routes `/admin/*` exigent un utilisateur connecté avec le rôle administrateur (middlewares `verifyToken` et `requireAdmin` de `src/middlewares/auth.js`).

Paramètres de filtre acceptés par `GET /formules` et `GET /admin/formules`, tous facultatifs et combinables :

| Paramètre | Valeurs |
|---|---|
| `region` | `europe`, `afrique`, `asie`, `ameriques`, `oceanie` |
| `paysage` | `plage`, `montagne`, `foret`, `safari`, `ville` |
| `maxPrice` | prix maximum par personne |
| `minDays`, `maxDays` | durée minimale et maximale en jours |
| `sort` | `price_asc`, `price_desc`, `duration_asc`, `duration_desc` |

Exemple : `GET /api/formules?paysage=plage&maxPrice=1500&sort=price_asc`

Corps attendu pour `POST` et `PUT` :

```json
{
  "title": "Cyclades en douceur",
  "description": "Trois îles, des plages calmes et la cuisine grecque.",
  "destinationId": 2,
  "pricePerPerson": 1290,
  "durationDays": 7,
  "flightHours": 3.5,
  "seasonStart": 5,
  "seasonEnd": 9,
  "climate": "chaud",
  "ambiance": "mediterraneenne",
  "cuisine": "locale",
  "familyFriendly": true,
  "isPublished": false,
  "imageUrl": null,
  "paysageIds": [1, 5],
  "etapes": [
    { "dayNumber": 1, "title": "Arrivée à Naxos", "description": "Installation face à la mer." }
  ]
}
```

Règles principales : prix supérieur à 0, mois de saison entre 1 et 12, au moins un paysage et une étape, pas deux étapes le même jour, aucune étape au-delà de `durationDays`. Les champs inconnus sont refusés. `PUT` remplace la formule entière, paysages et étapes compris.

### Codes d'erreur

| Code | Situation |
|---|---|
| 400 | Données invalides, ou référence inexistante (destination, paysage) |
| 401 | Utilisateur non connecté |
| 403 | Utilisateur connecté sans le rôle requis |
| 404 | Ressource introuvable, ou formule non publiée sur une route publique |
| 409 | Suppression impossible : la ressource est utilisée ailleurs (par exemple une formule liée à des demandes de réservation) |
| 500 | Erreur interne du serveur |

Format d'une erreur de validation :

```json
{
  "message": "Données invalides.",
  "errors": [
    { "field": "pricePerPerson", "message": "Too small: expected number to be >0" }
  ]
}
```

## Ajouter une ressource

1. Ajouter les tables dans `database/database.sql`, puis lancer `npm run migrate`.
2. Créer `src/models/XxxManager.js`, qui hérite de `AbstractManager`.
3. L'enregistrer dans `src/models/index.js` :

   ```js
   const XxxManager = require("./XxxManager");

   models.xxx = new XxxManager();
   models.xxx.setDatabase(database);
   ```

4. Créer les schémas Zod dans `src/validators/` et le contrôleur dans `src/controllers/`.
5. Déclarer les routes dans `src/router.js`, avec `validate(...)` avant le contrôleur.

## Sécurité

- Toutes les valeurs envoyées par le client passent par des requêtes paramétrées (`?`). Le tri utilise une liste blanche de colonnes.
- Toutes les entrées sont validées par Zod avant d'atteindre le contrôleur.
- Les erreurs 500 ne renvoient jamais de détail technique au client.
- Les secrets restent dans `backend/.env`, ignoré par Git.

## Utilisateurs Windows

Pour éviter les conflits de fins de ligne :

```bash
git config --global core.autocrlf true
```
