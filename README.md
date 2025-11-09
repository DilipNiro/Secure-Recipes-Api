# API Express Sécurisée - Gestion de Recettes

## Thème

Cette API REST sécurisée permet de gérer une base de données de recettes culinaires et d'ingrédients. Elle offre un système d'authentification JWT, un contrôle d'accès basé sur les rôles (RBAC), et des fonctionnalités complètes de CRUD pour les recettes et ingrédients, incluant un système de commentaires.

## Installation

### Prérequis

- Node.js (v18 ou supérieur)
- MongoDB (local ou MongoDB Atlas)
- npm ou yarn

### Étapes d'installation

1. **Cloner le dépôt** (ou naviguer vers le dossier du projet)

   ```bash
   cd my-secure-api
   ```

2. **Installer les dépendances**

   ```bash
   npm install
   ```

3. **Configurer les variables d'environnement**

   Créer un fichier `.env` à la racine du projet avec les variables suivantes :

   ```env
   PORT=4000
   MONGO_URI=mongodb://localhost:27017/my-secure-api
   JWT_SECRET=votre_secret_jwt_super_securise
   CORS_ORIGINS=http://localhost:5173,http://localhost:3000
   ```

   **Note** : Remplacez `votre_secret_jwt_super_securise` par une chaîne aléatoire sécurisée (minimum 32 caractères recommandé).

4. **Démarrer MongoDB**

   Si MongoDB est installé localement :

   ```bash
   # macOS (avec Homebrew)
   brew services start mongodb-community

   # Linux
   sudo systemctl start mongod

   # Windows
   net start MongoDB
   ```

   Ou utilisez MongoDB Atlas pour une instance cloud.

5. **Lancer l'API**

   Mode développement (avec rechargement automatique) :

   ```bash
   npm run dev
   ```

   Mode production :

   ```bash
   npm start
   ```

6. **Vérifier que l'API fonctionne**

   Ouvrir un navigateur ou utiliser curl :

   ```bash
   curl http://localhost:4000/api/status
   ```

   Réponse attendue : `{"status":"ok"}`

## Endpoints

### Authentification

#### `POST /api/auth/register`

Inscription d'un nouvel utilisateur.

**Body** (JSON) :

```json
{
  "email": "user@example.com",
  "password": "motdepasse123",
  "role": "user" // optionnel, par défaut "user"
}
```

**Réponse** (201) :

```json
{
  "id": "507f1f77bcf86cd799439011",
  "email": "user@example.com",
  "role": "user"
}
```

#### `POST /api/auth/login`

Connexion et obtention d'un token JWT.

**Body** (JSON) :

```json
{
  "email": "user@example.com",
  "password": "motdepasse123"
}
```

**Réponse** (200) :

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "Bearer",
  "expires_in": 7200
}
```

### Recettes

#### `GET /api/recipes`

Liste paginée des recettes (public).

**Query parameters** :

- `page` : numéro de page (défaut: 1)
- `limit` : nombre d'éléments par page (défaut: 10, max: 100)
- `sort` : tri par `title` ou `-createdAt` (défaut)
- `q` : recherche par titre (insensible à la casse)

**Exemple** : `GET /api/recipes?page=1&limit=10&q=pasta`

**Réponse** (200) :

```json
{
  "page": 1,
  "limit": 10,
  "total": 25,
  "data": [...]
}
```

#### `GET /api/recipes/:id`

Détails d'une recette (public).

**Réponse** (200) :

```json
{
  "_id": "507f1f77bcf86cd799439011",
  "title": "Salade de tomates",
  "ingredients": [...],
  "steps": ["Couper les tomates", "Assaisonner"],
  "createdBy": {...},
  "comments": [...],
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

#### `POST /api/recipes`

Créer une nouvelle recette (authentification requise).

**Headers** :

```
Authorization: Bearer <token>
Content-Type: application/json
```

**Body** (JSON) :

```json
{
  "title": "Salade de tomates",
  "ingredients": ["507f1f77bcf86cd799439011"],
  "steps": ["Couper les tomates", "Assaisonner"]
}
```

**Réponse** (201) : Recette créée

#### `PUT /api/recipes/:id`

Modifier une recette (authentification requise).

**Headers** :

```
Authorization: Bearer <token>
Content-Type: application/json
```

**Body** (JSON) : Mêmes champs que POST

**Réponse** (200) : Recette mise à jour

#### `DELETE /api/recipes/:id`

Supprimer une recette (admin uniquement).

**Headers** :

```
Authorization: Bearer <token>
```

**Réponse** (204) : Pas de contenu

#### `POST /api/recipes/:id/comments`

Ajouter un commentaire à une recette (authentification requise).

**Headers** :

```
Authorization: Bearer <token>
Content-Type: application/json
```

**Body** (JSON) :

```json
{
  "text": "Super recette !"
}
```

**Réponse** (201) : Recette avec le nouveau commentaire

#### `DELETE /api/recipes/:id/comments/:commentId`

Supprimer un commentaire (admin uniquement).

**Headers** :

```
Authorization: Bearer <token>
```

**Réponse** (204) : Pas de contenu

### Ingrédients

#### `GET /api/ingredients`

Liste paginée des ingrédients (public).

**Query parameters** :

- `page` : numéro de page (défaut: 1)
- `limit` : nombre d'éléments par page (défaut: 10, max: 100)
- `q` : recherche par nom (insensible à la casse)

**Réponse** (200) :

```json
{
  "page": 1,
  "limit": 10,
  "total": 50,
  "data": [...]
}
```

#### `GET /api/ingredients/:id`

Détails d'un ingrédient (public).

**Réponse** (200) :

```json
{
  "_id": "507f1f77bcf86cd799439011",
  "name": "Tomate",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

#### `POST /api/ingredients`

Créer un nouvel ingrédient (authentification requise).

**Headers** :

```
Authorization: Bearer <token>
Content-Type: application/json
```

**Body** (JSON) :

```json
{
  "name": "Tomate"
}
```

**Réponse** (201) : Ingrédient créé

#### `PUT /api/ingredients/:id`

Modifier un ingrédient (authentification requise).

**Headers** :

```
Authorization: Bearer <token>
Content-Type: application/json
```

**Body** (JSON) :

```json
{
  "name": "Tomate cerise"
}
```

**Réponse** (200) : Ingrédient mis à jour

#### `DELETE /api/ingredients/:id`

Supprimer un ingrédient (admin uniquement).

**Headers** :

```
Authorization: Bearer <token>
```

**Réponse** (204) : Pas de contenu

### Santé

#### `GET /api/status`

Vérification de l'état de l'API (public).

**Réponse** (200) :

```json
{
  "status": "ok"
}
```

## Schémas de données

### User

```javascript
{
  email: String (unique, required, indexed),
  password: String (required, hashed avec bcrypt, select: false),
  role: String (enum: ['user', 'admin'], default: 'user'),
  createdAt: Date,
  updatedAt: Date
}
```

### Recipe

```javascript
{
  title: String (required, indexed),
  ingredients: [ObjectId] (références vers Ingredient),
  steps: [String],
  createdBy: ObjectId (required, référence vers User),
  comments: [{
    author: ObjectId (référence vers User),
    text: String (required),
    createdAt: Date,
    updatedAt: Date
  }],
  createdAt: Date,
  updatedAt: Date
}
```

### Ingredient

```javascript
{
  name: String (required, unique, trimmed),
  createdAt: Date,
  updatedAt: Date
}
```

## Utilisation avec Postman

Une collection Postman complète est disponible dans le fichier `TP API Express Sécurisée.postman_collection.json`.

1. Importer la collection dans Postman
2. Configurer la variable `base_url` (par défaut: `http://localhost:4000`)
3. Exécuter les requêtes dans l'ordre :
   - `POST Register` pour créer un compte
   - `POST Login` pour obtenir un token (stocké automatiquement dans `{{token}}`)
   - Utiliser les autres endpoints avec le token

## Technologies utilisées

- **Express.js** : Framework web Node.js
- **MongoDB / Mongoose** : Base de données NoSQL
- **JWT** : Authentification par tokens
- **bcrypt** : Hachage des mots de passe
- **Helmet** : Sécurisation des en-têtes HTTP
- **express-rate-limit** : Limitation du taux de requêtes
- **express-validator** : Validation des données
- **CORS** : Gestion des origines cross-origin
- **Morgan** : Logging des requêtes HTTP

## Structure du projet

```
my-secure-api/
├── src/
│   ├── config/
│   │   └── db.js              # Configuration MongoDB
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── ingredients.controller.js
│   │   └── recipes.controller.js
│   ├── middlewares/
│   │   ├── auth.js            # Middleware JWT
│   │   ├── error.js           # Gestionnaire d'erreurs
│   │   └── roles.js           # Contrôle d'accès RBAC
│   ├── models/
│   │   ├── User.js
│   │   ├── Recipe.js
│   │   └── Ingredient.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── ingredients.routes.js
│   │   └── recipes.routes.js
│   └── server.js              # Point d'entrée
├── .env                       # Variables d'environnement (à créer)
├── package.json
└── README.md
```
