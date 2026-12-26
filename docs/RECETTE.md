# Recette — Mon Hôtel (lot 0)

Recette et démonstration de fin de lot 0 (étape E8). Tous les scénarios ci-dessous ont été exécutés le **26/12/2026** sur le poste de développement (Windows, Laragon).

## 1. Environnement de recette

| Élément | Version |
| --- | --- |
| PHP (Laragon) | 8.3.38 |
| Laravel / Sanctum | 13.49.0 / 4.5 |
| MySQL | 8.4.3 (`mon_hotel`, `mon_hotel_testing`) |
| Node.js / npm | 26.15.1 / 11.21.3 |
| React / React Router / Vite / TypeScript | 19.3.1 / 8.5.5 / 8.4.6 / 6.0.3 |
| Tailwind CSS / plugin Vite / Prettier plugin | 4.3.5 / 4.3.5 / 0.8.1 |
| ESLint / Prettier / Vitest / React Testing Library | 10.17.0 / 3.10.3 / 5.1.2 / 16.3.3 |
| Composer / Git | 2.10.3 / 2.56.1 |

## 2. Démonstration de fin de lot (étape E8)

Backend démarré avec `artisan serve --port=8000`, frontend avec `npm run dev` (port 5173).

| Réf. | Scénario | Manipulation | Résultat attendu | Résultat observé | Statut |
| --- | --- | --- | --- | --- | --- |
| LOT0-01 | Santé Laravel | `GET http://localhost:8000/up` | 200 | 200 | Conforme |
| LOT0-02 | Santé de l'API | `GET http://localhost:8000/api/health` | 200, JSON `status: ok` | 200 — `{"application":"KLANMAN Hôtel","status":"ok","timezone":"Africa/Abidjan","timestamp":"2026-12-26T12:47:44+00:00"}` | Conforme |
| LOT0-03 | SPA servi par Vite | `GET http://localhost:5173/` | 200, `lang="fr"`, `<div id="root">`, script `src/main.tsx` | 200, `lang=fr` vrai, `#root` présent, script présent | Conforme |
| LOT0-04 | Liaison SPA → API par le proxy | `GET http://localhost:5173/api/health` | 200, même JSON que LOT0-02 | 200, JSON identique (même horodatage) | Conforme |
| LOT0-05 | Route CSRF Sanctum par le proxy | `GET http://localhost:5173/sanctum/csrf-cookie` | 204 | 204 | Conforme |
| LOT0-06 | Backend arrêté | Arrêter Laravel, puis `GET http://localhost:5173/api/health` | Erreur de proxy, écran « Liaison impossible avec l'API » + bouton « Réessayer » | Proxy : **502** ; l'écran d'erreur et le bouton « Réessayer » sont vérifiés par `HealthPage.test.tsx` (2 tests) | Conforme (vérification visuelle à confirmer dans le navigateur) |
| LOT0-07 | Page inconnue | Ouvrir `/ecran-inexistant` dans le SPA | Page « Page introuvable » avec lien de retour | Vérifié par `App.test.tsx` (3 tests) | Conforme |

## 3. Vérifications automatisées

| Réf. | Commande | Résultat observé | Statut |
| --- | --- | --- | --- |
| LOT0-08 | `& $php artisan test` (backend) | 7 tests réussis, 26 assertions (HealthTest, SpaLinkTest, ExampleTest) | Conforme |
| LOT0-09 | `& $php $composer lint` (Pint) | Aucun écart de style | Conforme |
| LOT0-10 | `& $php $composer analyse` (PHPStan niveau 5) | 0 erreur | Conforme |
| LOT0-11 | `npm run check` → `format:check` | « All matched files use Prettier code style! » | Conforme |
| LOT0-12 | `npm run check` → `lint` (ESLint) | 0 erreur, 0 avertissement | Conforme |
| LOT0-13 | `npm run check` → `test` (Vitest) | 16 tests réussis sur 6 fichiers (`client`, `health`, `date`, `StatusBadge`, `HealthPage`, `App`) | Conforme |
| LOT0-14 | `npm run check` → `build` | `tsc -b` + `vite build` : 104 modules ; `index.html` 0,50 kB, CSS 9,62 kB, JS 319,90 kB (gzip 101,20 kB) | Conforme |

Détail des tests automatisés :

- **Backend (7)** : `/up` répond 200 ; `/api/health` répond en JSON avec la structure attendue ; origine du SPA autorisée avec `Access-Control-Allow-Credentials: true` ; préflight `OPTIONS` accepté ; origine tierce non autorisée ; route `/sanctum/csrf-cookie` disponible (204 + cookie `XSRF-TOKEN`) ; page d'accueil Laravel par défaut.
- **Frontend (16)** : client HTTP (en-têtes et `credentials: include`, en-tête JSON si corps, API injoignable, 5xx sans détail technique, message 422 conservé, 204) ; appel `/api/health` ; formatage de date français ; badge d'état (symbole + texte, tons) ; page « État du système » (chargement → succès, erreur → « Réessayer ») ; routage (gabarit, page introuvable, retour à l'accueil).

## 4. Limites de la recette du lot 0

- Aucun test de navigateur automatisé (pas d'outil E2E choisi à ce jour) : la démonstration visuelle de la page <http://localhost:5173> reste à confirmer par le propriétaire du projet.
- Aucune donnée métier, aucun paiement, aucune facture : la recette fonctionnelle par scénarios commence au lot 1 (§21 du cahier des charges).
- La production (HTTPS, serveur, sauvegardes) n'est pas couverte : Q16, Q17 et Q18 restent ouvertes.
- Le tag Git `lot-0` a été créé et poussé le 26/12/2026 sur le commit de clôture `d013daf` (DEC-007).
