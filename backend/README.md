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

Toutes les routes sont préfixées par `/api`. Les corps de requête et de réponse sont en JSON, avec des noms de champs en snake_case identiques aux colonnes de la base. Le contrat complet est décrit dans `api-routes.md`.

### Formules

| Méthode | Route | Accès | Succès |
|---|---|---|---|
| GET | `/packages` | public | 200 — formules publiées, format carte |
| GET | `/packages/:id` | public | 200 — une formule publiée, avec destination, paysages et étapes |
| GET | `/admin/packages` | admin | 200 — toutes les formules, brouillons compris |
| GET | `/admin/packages/:id` | admin | 200 — une formule, publiée ou non |
| POST | `/admin/packages` | admin | 201 — formule créée non publiée, en-tête `Location` |
| PUT | `/admin/packages/:id` | admin | 200 — formule remplacée entièrement |
| PATCH | `/admin/packages/:id/publication` | admin | 200 — formule publiée ou dépubliée |
| DELETE | `/admin/packages/:id` | admin | 204 — supprimée, ou 200 — dépubliée si elle a des demandes (RG11) |

Toutes les routes `/admin/*` passent par les middlewares `requireAuth` (`src/middlewares/auth.middleware.js`) et `requireAdmin` (`src/middlewares/admin.middleware.js`), déclarés une seule fois pour tout le groupe.

Paramètres de filtre de `GET /packages`, tous facultatifs et combinables :

| Paramètre | Valeurs |
|---|---|
| `max_price` | prix maximum par personne |
| `min_duration`, `max_duration` | durée minimale et maximale en jours |
| `month` | mois de 1 à 12, compris dans la saison (une saison peut aller de novembre à mars) |
| `landscape` | `plage`, `montagne`, `foret`, `safari`, `ville`, `campagne` |
| `region` | `europe`, `afrique`, `asie`, `ameriques`, `oceanie` |
| `sort` | `price_asc`, `price_desc`, `duration_asc`, `duration_desc` |

`GET /admin/packages` accepte en plus `published=true` ou `published=false`.

Exemple : `GET /api/packages?landscape=plage&max_price=1500&sort=price_asc`

Corps attendu pour `POST` et `PUT` :

```json
{
  "title": "Cyclades en douceur",
  "description": "Trois îles, des plages calmes et la cuisine grecque.",
  "price_per_person": 1290,
  "duration_days": 7,
  "flight_hours": 3.5,
  "season_start": 5,
  "season_end": 9,
  "climate": "chaud",
  "atmosphere": "mediterraneenne",
  "food": "locale",
  "family_friendly": true,
  "package_image": "https://images.example.com/cyclades.jpg",
  "included": "Vols A/R, ferries, hôtels",
  "not_included": "Repas du soir",
  "destination_id": 2,
  "landscape_ids": [1, 5],
  "steps": [
    { "day_number": 1, "step_title": "Arrivée à Naxos", "step_description": "Installation face à la mer." }
  ]
}
```

Règles principales : prix supérieur à 0, mois de saison entre 1 et 12, au moins un paysage et une étape, pas deux étapes le même jour, aucune étape au-delà de `duration_days`. Les champs inconnus sont refusés. `PUT` remplace la formule entière, paysages et étapes compris. La publication ne passe que par la route `PATCH .../publication`, avec le corps `{ "is_published": true }`.

Les montants (`price_per_person`, `flight_hours`) sont renvoyés sous forme de chaîne, par exemple `"1290.00"`, car MySQL stocke un `DECIMAL` exact.

### Codes d'erreur

| Code | Situation |
|---|---|
| 400 | Données invalides, ou corps qui n'est pas un JSON valide |
| 401 | Utilisateur non connecté |
| 403 | Utilisateur connecté sans le rôle administrateur |
| 404 | Ressource introuvable, formule non publiée sur une route publique, ou destination ou paysage inexistant |
| 409 | Conflit avec une donnée existante |
| 500 | Erreur interne du serveur |

Toutes les erreurs ont la même structure ; `details` n'apparaît que pour les erreurs de validation :

```json
{
  "error": {
    "status": 400,
    "message": "Les données envoyées sont invalides.",
    "details": [
      { "field": "price_per_person", "message": "Too small: expected number to be >0" }
    ]
  }
}
```

## Ajouter une ressource

1. Ajouter les tables dans `database/database.sql`, puis lancer `npm run migrate`.
2. Créer `src/models/XxxManager.js`, qui hérite de `AbstractManager`. Les identifiants sont des entiers `INT UNSIGNED AUTO_INCREMENT`, comme dans le template.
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
