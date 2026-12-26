# API HTTP — Mon Hôtel (lot 0)

État réel des contrats HTTP à la fin du lot 0. Les routes métier proposées au §16 du cahier des charges seront ajoutées lot par lot, **toujours** protégées par authentification et permissions ; aucune n'existe à ce jour (DEC-008).

## 1. URL de base en développement

| Accès | URL | Usage |
| --- | --- | --- |
| Direct | `http://localhost:8000` | Tests et outils (Postman, curl) |
| Via le proxy Vite | `http://localhost:5173` | Chemin utilisé par le SPA (DEC-005) |

Préfixe API : `/api`. Les réponses sont en JSON UTF-8.

## 2. Conventions

- **En-têtes** : le SPA envoie `Accept: application/json` et `Content-Type: application/json` (si corps) ; `credentials: 'include'` pour le cookie de session Sanctum.
- **Codes usuels** (§16) : 200/201 en succès, 204 sans contenu, 401 non authentifié, 403 interdit, 404 introuvable, 409 conflit métier, 422 validation, 429 limitation.
- **Erreurs** : corps JSON `{ "message": "…" }` ; jamais de trace PHP ni de détail technique (§13.1). Le client du SPA remplace tout message 5xx par un message générique et affiche les messages 4xx en français.
- **CORS** (`backend/config/cors.php`) : chemins `api/*` et `sanctum/csrf-cookie`, origine autorisée `FRONTEND_URL` (défaut `http://localhost:5173`), `supports_credentials = true`, méthodes et en-têtes autorisés `*`. Avec une seule origine autorisée, `fruitcake/php-cors` renvoie toujours cette origine : le navigateur refuse la réponse à une origine tierce car l'en-tête ne correspond pas à la sienne.
- **Session** : Sanctum est configuré dès le lot 0 (`statefulApi()`, `SANCTUM_STATEFUL_DOMAINS`). Les routes `POST /api/login`, `POST /api/logout` et `GET /api/me` arrivent au lot 1.

## 3. Routes existantes

### `GET /up` — santé minimale de l'application

- Réponse : `200`, page de santé Laravel. Utilisée pour vérifier que PHP et Laravel répondent.
- Test : `backend/tests/Feature/HealthTest.php`.

### `GET /api/health` — point de santé de l'API

- Réponse `200` :

```json
{
  "application": "KLANMAN Hôtel",
  "status": "ok",
  "timezone": "Africa/Abidjan",
  "timestamp": "2026-12-26T12:47:44+00:00"
}
```

| Champ | Type | Description |
| --- | --- | --- |
| `application` | chaîne | `APP_NAME` (nom affiché — DEC-006, provisoire) |
| `status` | chaîne | `ok` lorsque l'API répond |
| `timezone` | chaîne | `APP_TIMEZONE` |
| `timestamp` | chaîne | Date et heure ISO 8601 de la réponse |

- Aucune authentification (point de santé), aucune donnée métier.
- Consommée par `frontend/src/services/api/health.ts` et l'écran « État du système ».
- Tests : `HealthTest` (structure et `status`), `SpaLinkTest` (CORS, préflight).

### `GET /sanctum/csrf-cookie` — cookie CSRF pour le SPA

- Réponse `204` sans contenu, avec le cookie `XSRF-TOKEN`.
- Prépare l'authentification par cookie de session Sanctum (DEC-005) ; le SPA l'appellera avant la première connexion (lot 1).
- Test : `SpaLinkTest::test_la_route_csrf_de_sanctum_est_disponible_pour_le_spa`.

## 4. Préflight CORS

Un préflight `OPTIONS` envoyé par l'origine du SPA (avec `Access-Control-Request-Method`) reçoit `204` et les en-têtes `Access-Control-Allow-Origin`, `Access-Control-Allow-Credentials: true` et `Access-Control-Allow-Methods`. Couvert par `SpaLinkTest::test_le_preflight_du_spa_est_accepte`.

## 5. Routes prévues (non implémentées)

Aucune route métier n'est implémentée au lot 0. La liste indicative des contrats futurs figure au §16 du cahier des charges (connexion, chambres, clients, réservations, séjours, commandes, stocks, factures, caisses, rapports, audit, utilisateurs, paramètres). Chaque route sera ajoutée avec : contrôle d'accès et permission, validation, tests Feature, et mise à jour de ce document.

## 6. Tests de contrat existants

| Fichier | Ce qui est vérifié |
| --- | --- |
| `backend/tests/Feature/HealthTest.php` | `/up` répond 200 ; `/api/health` répond 200 avec `application`, `status`, `timezone`, `timestamp` et `status = ok` |
| `backend/tests/Feature/SpaLinkTest.php` | origine du SPA autorisée avec credentials ; préflight accepté ; origine tierce non autorisée ; route CSRF Sanctum disponible |
| `frontend/src/services/api/client.test.ts` | en-têtes et `credentials`, gestion des erreurs 4xx/5xx, 204, API injoignable |
| `frontend/src/services/api/health.test.ts` | appel de `/api/health` sur l'origine du SPA |
