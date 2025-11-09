# Mesures de Sécurité Implémentées

Ce document décrit toutes les mesures de sécurité mises en place dans l'API et fournit des preuves de test via la collection Postman.

## 1. Authentification JWT (JSON Web Tokens)

### Implémentation

- **Bibliothèque** : `jsonwebtoken`
- **Durée de vie** : 2 heures (7200 secondes)
- **Algorithme** : HS256 (par défaut)
- **Stockage** : Le token est transmis via l'en-tête `Authorization: Bearer <token>`

**Code** : `src/middlewares/auth.js`

- Vérification du format Bearer
- Validation et décodage du token
- Extraction de l'ID utilisateur et du rôle

### Preuve de test

**Collection Postman** : `🔑 POST Login (sets {{token}})`

- ✅ Génération d'un token valide après authentification
- ✅ Stockage automatique dans la variable `{{token}}`

**Tests de sécurité** :

- ❌ `POST Ingredient SANS token (401)` → Retourne 401 Unauthorized
- ❌ `POST Ingredient avec token INVALIDE (401)` → Retourne 401 Unauthorized
- ❌ `PUT Ingredient avec token INVALIDE (401)` → Retourne 401 Unauthorized

## 2. Hachage des mots de passe avec bcrypt

### Implémentation

- **Bibliothèque** : `bcrypt` (version 6.0.0)
- **Rounds de salage** : 10
- **Stockage** : Le mot de passe n'est jamais renvoyé dans les réponses (champ `select: false` dans le modèle User)

**Code** : `src/controllers/auth.controller.js`

```javascript
const hash = await bcrypt.hash(password, 10);
```

### Preuve de test

**Collection Postman** : `👤 POST Register`

- ✅ Le mot de passe est haché avant stockage
- ✅ Le champ `password` n'apparaît jamais dans les réponses (seuls `id`, `email`, `role` sont retournés)

## 3. Validation des données d'entrée

### Implémentation

- **Bibliothèque** : `express-validator`
- **Validation des emails** : Format email valide requis
- **Validation des mots de passe** : Minimum 8 caractères
- **Validation des rôles** : Uniquement `'user'` ou `'admin'`
- **Validation des noms** : Minimum 2 caractères, trim automatique

**Code** : Routes dans `src/routes/*.routes.js`

### Preuves de test

**Collection Postman** :

- ❌ `POST Register email invalide (422)` → Retourne 422 avec erreurs de validation
- ❌ `POST Register password trop court (422)` → Retourne 422 (minimum 8 caractères requis)
- ❌ `POST Login email invalide (422)` → Retourne 422
- ❌ `POST Ingredient name invalide (422)` → Retourne 422 (minimum 2 caractères)
- ❌ `POST Ingredient name vide (422)` → Retourne 422
- ❌ `POST Recipe title invalide (422)` → Retourne 422 (minimum 2 caractères)
- ❌ `POST Recipe title manquant (422)` → Retourne 422

## 4. Contrôle d'accès basé sur les rôles (RBAC)

### Implémentation

- **Rôles disponibles** : `user` (par défaut) et `admin`
- **Middleware** : `src/middlewares/roles.js`
- **Protection des endpoints** :
  - Suppression d'ingrédients : Admin uniquement
  - Suppression de recettes : Admin uniquement
  - Suppression de commentaires : Admin uniquement

**Code** : `src/middlewares/roles.js`

```javascript
export const requireRole = (role) => (req, res, next) => {
  if (!req.user || req.user.role !== role)
    return res.status(403).json({ error: "Forbidden" });
  next();
};
```

### Preuves de test

**Collection Postman** :

- ❌ `DELETE Ingredient avec token USER (403)` → Retourne 403 Forbidden
- ❌ `DELETE Recipe avec token USER (403)` → Retourne 403 Forbidden

**Scénario de test** :

1. Créer un utilisateur avec le rôle `user` via `POST Register User`
2. Se connecter avec cet utilisateur via `POST Login User` (token stocké dans `{{user_token}}`)
3. Tenter de supprimer un ingrédient ou une recette → 403 Forbidden

## 5. Rate Limiting (Limitation du taux de requêtes)

### Implémentation

- **Bibliothèque** : `express-rate-limit`
- **Limite globale** : 100 requêtes par minute (fenêtre de 60 secondes)
- **Limite spécifique sur `/api/auth/login`** : 10 requêtes par 15 minutes

**Code** : `src/server.js`

```javascript
// Rate limiting global
app.use(rateLimit({ windowMs: 60_000, max: 100 }));

// Limite ciblée sur /auth/login
app.use("/api/auth/login", rateLimit({ windowMs: 15 * 60_000, max: 10 }));
```

### Preuve de test

**Collection Postman** : `⚠️ Rate Limit: Spam Login (429)`

- ✅ Après 11+ tentatives de login en moins de 15 minutes, retourne 429 Too Many Requests
- ✅ Le test Postman vérifie que le code de statut est 200 ou 429

**Instructions de test** :

1. Exécuter la requête `POST /api/auth/login` 11 fois de suite
2. La 11ème requête et suivantes retournent 429

## 6. Sécurisation des en-têtes HTTP avec Helmet

### Implémentation

- **Bibliothèque** : `helmet`
- **Protection** : Configuration par défaut de Helmet qui inclut :
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: SAMEORIGIN`
  - `X-XSS-Protection: 1; mode=block`
  - `Strict-Transport-Security` (si HTTPS)
  - Désactivation de l'en-tête `X-Powered-By`

**Code** : `src/server.js`

```javascript
app.use(helmet());
```

### Preuve de test

**Vérification manuelle** :

```bash
curl -I http://localhost:4000/api/status
```

Les en-têtes de sécurité doivent être présents dans la réponse.

## 7. CORS (Cross-Origin Resource Sharing) strict

### Implémentation

- **Bibliothèque** : `cors`
- **Configuration** : Liste d'origines autorisées via variable d'environnement `CORS_ORIGINS`
- **Par défaut** : `http://localhost:5173` (Vite)
- **Credentials** : Activés pour permettre l'envoi de cookies/tokens

**Code** : `src/server.js`

```javascript
const allowed = (process.env.CORS_ORIGINS || "").split(",").filter(Boolean);
app.use(
  cors({
    origin: allowed.length ? allowed : ["http://localhost:5173"],
    credentials: true,
  })
);
```

### Preuve de test

**Test avec requête cross-origin** :

- ✅ Les requêtes depuis les origines autorisées sont acceptées
- ❌ Les requêtes depuis des origines non autorisées sont bloquées

## 8. Gestion centralisée des erreurs

### Implémentation

- **Middleware** : `src/middlewares/error.js`
- **Fonctionnalités** :
  - Capture de toutes les erreurs non gérées
  - Logging des erreurs dans la console
  - Réponses d'erreur standardisées
  - Codes de statut HTTP appropriés

**Code** : `src/middlewares/error.js`

```javascript
export function errorHandler(err, req, res, next) {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({ error: err.message || "Server error" });
}
```

### Preuve de test

Toutes les erreurs retournent un format JSON cohérent :

```json
{
  "error": "Message d'erreur descriptif"
}
```

## 9. Protection contre les injections NoSQL

### Implémentation

- **Mongoose** : Utilisation de Mongoose qui protège contre les injections NoSQL
- **Validation des ObjectId** : Mongoose valide automatiquement les formats d'ID
- **Requêtes paramétrées** : Toutes les requêtes utilisent les méthodes Mongoose (pas de requêtes brutes)

### Preuve de test

**Collection Postman** :

- ❌ Requête avec un ID invalide retourne 404 ou erreur de validation
- ✅ Les ObjectId sont validés automatiquement par Mongoose

## 10. Logging des requêtes HTTP

### Implémentation

- **Bibliothèque** : `morgan`
- **Format** : `dev` (format de développement avec couleurs)
- **Utilité** : Surveillance et débogage des requêtes

**Code** : `src/server.js`

```javascript
app.use(morgan("dev"));
```

### Preuve de test

Toutes les requêtes sont loggées dans la console avec :

- Méthode HTTP
- URL
- Code de statut
- Temps de réponse

## 11. Endpoints publics vs protégés

### Implémentation

- **Endpoints publics** (sans authentification) :

  - `GET /api/status`
  - `GET /api/recipes` (liste)
  - `GET /api/recipes/:id` (détails)
  - `GET /api/ingredients` (liste)
  - `GET /api/ingredients/:id` (détails)

- **Endpoints protégés** (authentification requise) :

  - `POST /api/recipes`
  - `PUT /api/recipes/:id`
  - `POST /api/recipes/:id/comments`
  - `POST /api/ingredients`
  - `PUT /api/ingredients/:id`

- **Endpoints admin uniquement** :
  - `DELETE /api/recipes/:id`
  - `DELETE /api/recipes/:id/comments/:commentId`
  - `DELETE /api/ingredients/:id`

### Preuve de test

**Collection Postman** :

- ✅ `GET Recipes SANS token` → Fonctionne (endpoint public)
- ❌ `POST Ingredient SANS token (401)` → Retourne 401 Unauthorized
- ❌ `DELETE Ingredient avec token USER (403)` → Retourne 403 Forbidden (admin requis)

## Instructions pour tester la sécurité

1. **Importer la collection Postman** : `TP API Express Sécurisée.postman_collection.json`

2. **Configurer la variable** : `base_url = http://localhost:4000`

3. **Exécuter les tests dans l'ordre** :

   - D'abord les tests de sécurité (dossier "Tests de Sécurité")
   - Ensuite les opérations CRUD normales

4. **Vérifier les codes de statut** :
   - 200/201 : Succès
   - 401 : Non authentifié
   - 403 : Accès interdit (rôle insuffisant)
   - 422 : Erreur de validation
   - 429 : Rate limit dépassé
