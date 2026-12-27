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
| LOT0-02 | Santé de l'API | `GET http://localhost:8000/api/health` | 200, JSON `status: ok` | 200 — `{"application":"KLAMMAN Hôtel","status":"ok","timezone":"Africa/Abidjan","timestamp":"2026-12-26T12:47:44+00:00"}` | Conforme |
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

## 5. Recette du lot 1 — backend (26/12/2026)

Périmètre vérifié : migrations, rôles, permissions, connexion, mot de passe, audit et tests. Le frontend du lot 1 est couvert à la section 6.

### 5.1 Scénarios exécutés sur la base de développement

Base remise à plat par `migrate:fresh --seed` : 6 rôles, 17 permissions, 0 compte (aucun `DEMO_*_PASSWORD` dans `.env`). Un compte de démonstration `admin` a été créé avec un mot de passe aléatoire non conservé (variable d'environnement temporaire), puis supprimé par une remise à plat après le test.

| Réf. | Scénario | Manipulation | Résultat attendu | Résultat observé | Statut |
| --- | --- | --- | --- | --- | --- |
| L1-01 | Cookie CSRF | `GET /sanctum/csrf-cookie` (Referer du SPA) | 204 | 204 | Conforme |
| L1-02 | Connexion | `POST /api/login` compte `admin` | 200, rôles + permissions | 200 — `user=admin`, `roles=admin`, `must_change_password=true`, 17 permissions | Conforme |
| L1-03 | Session | `GET /api/me` | 200 | 200 | Conforme |
| L1-04 | Mot de passe temporaire | `GET /api/users` avant changement | 403 `password_change_required` | 403 | Conforme |
| L1-05 | Changement de mot de passe | `PUT /api/password` | 204 | 204 | Conforme |
| L1-06 | Accès rétabli | `GET /api/users` | 200 | 200, total = 1 | Conforme |
| L1-07 | Rôles | `GET /api/roles` | 200, 6 rôles | 200, 6 rôles | Conforme |
| L1-08 | Audit | `GET /api/audit-logs` | 200, événements tracés | 200, 2 entrées : `user.password_changed`, `auth.login` | Conforme |
| L1-09 | Déconnexion | `POST /api/logout` | 204 | 204 | Conforme |
| L1-10 | Session fermée | `GET /api/me` après déconnexion | 401 | 401 | Conforme |

Résultats des tests automatisés du lot 1 (PHPUnit, base `mon_hotel_testing`) :

| Réf. | Vérification | Résultat observé | Statut |
| --- | --- | --- | --- |
| L1-11 | `& $php artisan test` | **52 tests réussis, 373 assertions** | Conforme |
| L1-12 | `& $php $composer lint` (Pint) | Aucun écart de style | Conforme |
| L1-13 | `& $php $composer analyse` (PHPStan niveau 5) | 0 erreur | Conforme |
| L1-14 | Frontend (`npm run check`) | 35 tests, Prettier/ESLint conformes, build OK | Conforme |

Détail des tests backend du lot 1 (45 nouveaux tests, en plus des 7 du lot 0) :

- **Authentification (10)** : connexion par identifiant court (casse ignorée, rôles/permissions renvoyés), message générique pour mot de passe incorrect et identifiant inconnu, compte désactivé refusé (403) et audité, limitation à 5 échecs par minute (429 + `Retry-After`), reconnaissance du domaine stateful du SPA, `/api/me` en 401 français, déconnexion (session fermée + audit), compte désactivé bloqué sur l'API (403), 404 français.
- **Mot de passe (6)** : blocage des routes protégées tant que le mot de passe temporaire n'est pas changé (403 `password_change_required`), changement de son propre mot de passe (`must_change_password` retombe, accès rétabli), mot de passe actuel exigé, 10 caractères + confirmation, aucun secret dans l'audit, authentification requise.
- **Comptes (12)** : liste paginée avec rôles, recherche, création avec mot de passe temporaire, validations (identifiant unique, rôles, mot de passe), modification (audit ancien/nouveau), désactivation/réactivation (sessions supprimées), refus d'auto-désactivation, protection du dernier administrateur actif, réinitialisation temporaire + révocation des sessions, refus des autres rôles (403), contrôle granulaire par permission, **serveur avec mot de passe à jour → 403 sur les comptes, les rôles, l'audit et le catalogue des permissions (sans code `password_change_required`)**.
- **Rôles et permissions (8)** : 6 rôles + 17 permissions, matrice initiale conforme au §2.3 et à DEC-009 (bar sans imputation), modification des permissions d'un rôle (audit), code inconnu refusé, garde-fou du rôle administrateur, **garde-fou DEC-009 : le rôle Responsable bar ne peut pas recevoir `restaurant.orders.impute` (422)**, accès réservé à l'administrateur, permission accordée ouvrant l'accès sans changer de rôle.
- **Audit (6)** : accès admin + gérant, refus des autres rôles, filtres action / utilisateur / période, contenu complet sans secret, `X-Request-Id` sur chaque réponse et dans l'entrée, lecture seule (mise à jour refusée).
- **Comptes de démonstration (3)** : aucun compte sans variable d'environnement, un compte par rôle avec le mot de passe de l'environnement, rien en production.

### 5.2 Limites connues du lot 1 backend

- Aucun test de navigateur automatisé (pas d'outil E2E) : la démonstration visuelle des écrans est à confirmer par le propriétaire du projet (voir §6.3).

## 6. Recette du lot 1 — frontend (26/12/2026)

Design system, gabarit, services API, session et 7 écrans livrés conformément à `DESIGN.md` et DEC-014.

### 6.1 Vérifications automatisées

| Réf. | Vérification | Résultat observé | Statut |
| --- | --- | --- | --- |
| L1-15 | `npm run check` → Prettier | Conforme | Conforme |
| L1-16 | `npm run check` → ESLint | 0 erreur | Conforme |
| L1-17 | `npm run check` → Vitest | **35 tests réussis (11 fichiers)** | Conforme |
| L1-18 | `npm run check` → build | 142 modules ; police Outfit locale copiée dans `dist/assets` | Conforme |

Tests frontend (35) :

- **Client API (9)** : cookie de session, en-tête JSON, jeton CSRF `X-XSRF-TOKEN`, API injoignable, 5xx sans détail, erreurs de champ 422, code métier 403, 204, `/sanctum/csrf-cookie`.
- **Badge (2)**, **formatage de date (2)**, **liaison API (1)**, **écran État du système (2)**.
- **Routage et gardes (6)** : redirection visiteur → connexion ; accueil + navigation admin ; mot de passe temporaire imposé ; accès refusé sans lien mort ; page introuvable ; déconnexion → connexion.
- **Connexion (3)** : succès (CSRF + POST + arrivée sur l'accueil), message générique sous le champ, limitation 429.
- **Mon mot de passe (2)** : changement du mot de passe temporaire puis accueil ; erreur renvoyée par l'API.
- **Utilisateurs (3)** : liste avec rôles/états/pagination ; désactivation après confirmation ; création en fenêtre.
- **Rôles & permissions (2)** : matrice avec cases verrouillées (admin, bar DEC-009) ; coche + confirmation + PUT.
- **Journal d'audit (3)** : liste + fenêtre de détail ; filtres action/utilisateur/période ; filtre utilisateur masqué pour le gérant.

### 6.2 Scénarios d'intégration vérifiés (L1-19 à L1-22)

| Réf. | Scénario | Résultat |
| --- | --- | --- |
| L1-19 | Visiteur sur `/app` → redirigé vers `/connexion` | Conforme (test) |
| L1-20 | Connexion réussie → accueil « Bonjour … », lien API, raccourcis selon permissions | Conforme (test) |
| L1-21 | Compte avec mot de passe temporaire → `/app/mot-de-passe` imposé, autres écrans inaccessibles | Conforme (test) |
| L1-22 | Rôle sans permission (serveur) → « Accès refusé », aucun lien d'administration dans la barre latérale | Conforme (test) |

### 6.3 Démonstration visuelle à confirmer par le propriétaire

1. Démarrer le backend (`artisan serve --port=8000`) puis le frontend (`npm run dev`, <http://localhost:5173>).
2. Se connecter avec un compte de démonstration dont le mot de passe est renseigné dans `backend/.env` (voir [`DEPLOIEMENT.md`](DEPLOIEMENT.md) §4.1) : l'écran de connexion s'affiche, puis le changement de mot de passe est imposé.
3. Parcourir les écrans : Accueil, Utilisateurs, Rôles & permissions, Journal d'audit, Mon mot de passe, État du système ; vérifier que la barre latérale n'affiche que les écrans autorisés selon le rôle.
4. Se reconnecter avec un autre rôle (gérant, serveur…) pour vérifier les restrictions d'accès et la présence de `/app/systeme` réservé à l'administrateur.

## 7. Recette du lot 2 — backend et frontend (26/12/2026)

Périmètre vérifié : catégories et grille tarifaire (§5.3), 20 chambres réelles (DEC-015), droits et règles de l'état « Occupée » (DEC-016), audit, puis écran `/app/chambres` et parcours réception en deux clics (DEC-017).

| Réf. | Scénario | Manipulation | Résultat attendu | Résultat observé | Statut |
| --- | --- | --- | --- | --- | --- |
| L2-01 | Base de développement | `migrate` + `db:seed` puis comptages | 6 rôles, 19 permissions, 2 catégories, 12 tarifs, 20 chambres | `roles=6 permissions=19 categories=2 rates=12 rooms=20` | Conforme |
| L2-02 | Chambres réelles | `GET /api/rooms` (réception) | 200, 20 chambres avec noms exacts (accents/apostrophes) | 20 chambres ; Ouélé « En bas » 10 000 FCFA la nuit, M'Bahiakro « En haut » 15 000 FCFA (test) | Conforme (test) |
| L2-03 | Grille tarifaire | `GET /api/room-categories` | 2 catégories × 6 formules du §5.3 | Cat. 1 : 3 000/5 000/8 000/10 000/10 000/15 000 ; Cat. 2 : 5 000/10 000/15 000/15 000/15 000/20 000 (test) | Conforme (test) |
| L2-04 | Accès sans `rooms.view` | `GET /api/rooms` (serveur) | 403 | 403, message de permission | Conforme (test) |
| L2-05 | Modification de fiche | Gérant : `PATCH /api/rooms/{room}` nom → « Daloa Élégant » ; doublon « Ouélé » | 200 + audit `room.updated` ; 422 si nom déjà utilisé | 200 avec accents conservés ; doublon 422 ; réception 403 | Conforme (test) |
| L2-06 | Changement d'état | Réception : `POST /api/rooms/{room}/status` « À nettoyer » | 200 + audit `room.status_updated` | 200 `a_nettoyer` / « À nettoyer » ; serveur 403 | Conforme (test) |
| L2-07 | Règles « Occupée » (DEC-016) | Choix manuel de « Occupée » ; changement d'état d'une chambre occupée | 422 avec messages français, aucun audit | 422 « L'état « Occupée » ne peut pas être choisi manuellement… » ; 422 « Une chambre occupée ne peut pas changer d'état manuellement… » | Conforme (test) |
| L2-08 | Qualité et tests | `& $php artisan test`, Pint, PHPStan | Tout au vert | **69 tests réussis, 498 assertions** ; Pint conforme ; PHPStan 0 erreur | Conforme |

Détail des 17 nouveaux tests backend :

- **Chambres et tarifs (7)** : 20 chambres réelles avec noms exacts (accents et apostrophes, 10 « En bas » + 10 « En haut », état initial Libre, actives) ; grille §5.3 des 2 catégories (montants et libellés) ; liste 200 avec catégorie et tarif de nuit ; catalogue des catégories (6 formules chacune) ; 403 pour serveur, resp. bar et cuisine ; 401 sans session ; seeders idempotents (re-exécution sans effet sur l'existant).
- **Modification et états (10)** : renommage par le gérant avec audit et accents conservés ; refus d'un nom déjà utilisé (422) ; changement de catégorie et d'activation avec audit ; réception refusée sur `PATCH` (403) mais autorisée sur l'état (audit) ; serveur refusé sur l'état (403) ; « Occupée » non choisissable (422, sans audit) ; chambre occupée bloquée pour tout changement manuel (422, sans audit) ; état inconnu refusé (422) et même état sans effet ; gérant et administrateur autorisés sur l'état.

Limite connue : la démonstration visuelle de l'écran des chambres sera faite avec le frontend du lot 2.

### 7.1 Frontend du lot 2 — écran `/app/chambres` (DEC-017)

| Réf. | Scénario | Manipulation | Résultat attendu | Résultat observé | Statut |
| --- | --- | --- | --- | --- | --- |
| L2-09 | Plan des chambres | Ouvrir `/app/chambres` avec un compte réception | 2 sections « En bas » et « En haut », 20 tuiles avec noms exacts, légende à gauche et compteurs à droite, lien « Hôtel → Chambres » | 20 tuiles (« Ouélé — Occupée » en vert `success`, « Daloa — Libre » en bleu `info`, « M'Bahiakro — Libre », « Grand Alépé — Libre »…), légende à gauche (points bleu / vert / orange / rouge) et compteurs à droite 17 / 1 / 1 / 1, navigation « Hôtel » présente (test) ; DEC-018, DEC-019 | Conforme (test) |
| L2-10 | Réception : état en deux clics | Clic sur la tuile « Daloa — Libre » puis bouton « À nettoyer » | `POST /api/rooms/3/status { status: "a_nettoyer" }`, tuile et compteurs à jour, toast, aucun champ de renommage | 2 clics, requête conforme, bouton de l'état courant coloré (Libre en bleu, puis À nettoyer en orange), tuile « Daloa — À nettoyer », compteurs 16 / 2, toast « État de la chambre « Daloa » : À nettoyer. », pas de champ « Nouveau nom » (test) | Conforme (test) |
| L2-11 | Gérant : renommage | Fenêtre d'une chambre → « Nouveau nom » = « Ouélé » puis « Daloa Élégant » | 422 affiché en français, puis `PATCH` réussi, tuile renommée, toast | « La valeur du champ nom est déjà utilisée. » puis tuile « Daloa Élégant — Libre », corps `{ name: "Daloa Élégant" }`, toast « Chambre renommée : « Daloa Élégant ». » (test) | Conforme (test) |
| L2-12 | Chambre occupée (DEC-016) | Fenêtre de « Ouélé — Occupée » | Aucun bouton « Occupée », 3 états manuels désactivés, explication affichée | Message « Chambre occupée : l'état sera mis à jour automatiquement au check-out (lot 4). », boutons Libre / À nettoyer / En maintenance désactivés (test) | Conforme (test) |
| L2-13 | Grille tarifaire | Bouton « Tarifs par catégorie » | Fenêtre avec les 2 catégories et les 6 formules du §5.3 chacune | « En bas » (3 000 à 15 000 FCFA) et « En haut » (5 000 à 20 000 FCFA), 2 × « Séjour 24h », « Repos » 10 000 / 15 000 FCFA (test) | Conforme (test) |
| L2-14 | Accès sans `rooms.view` | Ouvrir `/app/chambres` avec un compte serveur | « Accès refusé », aucun lien « Chambres », aucune section « Hôtel » | « Accès refusé » affiché, ni navigation « Hôtel » ni lien « Chambres » (test) | Conforme (test) |
| L2-15 | Erreur de chargement | API en erreur (500) puis « Réessayer » | Message français puis contenu affiché | « Le serveur a rencontré une erreur. Veuillez réessayer. » puis sections rechargées (test) | Conforme (test) |
| L2-16 | Qualité et build | `npm run check` | Prettier, ESLint, tests, build au vert | **42 tests réussis (12 fichiers)**, Prettier et ESLint conformes, build OK (149 modules) | Conforme |

Détail des 7 nouveaux tests frontend (`frontend/src/features/rooms/RoomsPage.test.tsx`) : les 7 scénarios L2-09 à L2-15 ci-dessus, exécutés avec les fixtures des 20 chambres réelles et de la grille tarifaire.

Vérification visuelle conseillée : ouvrir <http://localhost:5173/app/chambres> avec un compte de démonstration réception ou gérant (mots de passe lus dans votre `backend/.env`), réduire la fenêtre à la largeur d'un téléphone (2 colonnes de tuiles) puis passer en tablette (3–4 colonnes).

### 7.2 Évolutions d'interface après le lot 2 — thème et en-tête (DEC-020, 27/12/2026)

| Réf. | Scénario | Manipulation | Résultat attendu | Résultat observé | Statut |
| --- | --- | --- | --- | --- | --- |
| L2-17 | Mode sombre | Cliquer le bouton lune de l'en-tête | Classe `dark` sur `<html>`, icône soleil, choix mémorisé (`mon-hotel-theme` = `dark`) | Bouton « Passer en mode clair », classe `dark` posée, `localStorage` = `dark` ; retour clair = `light` (test) | Conforme (test) |
| L2-18 | Choix mémorisé | Recharger avec `mon-hotel-theme` = `dark` | Thème sombre appliqué au chargement | Bouton « Passer en mode clair » et classe `dark` présents (test) | Conforme (test) |
| L2-19 | En-tête | Ouvrir un écran interne | Menu, titre, bouton thème, menu utilisateur ; aucun « View site », langue, notification ni recherche | En-tête conforme, éléments exclus absents (test) | Conforme (test) |
| L2-20 | Qualité | `npm run check` | Prettier, ESLint, tests, build au vert | **45 tests réussis (13 fichiers)**, build 152 modules | Conforme |

Vérification visuelle conseillée : sur n'importe quel écran, cliquer le bouton lune dans l'en-tête (le fond passe en sombre, l'icône devient un soleil), recharger la page (le choix est conservé), puis revenir au thème clair.

## 8. Recette du lot 3 — backend (27/12/2026)

Périmètre vérifié : fiches clients, réservations, disponibilité, maintenance, annulation, non-présentation, API « Mon profil » (DEC-021). **Le frontend du lot 3 et les écrans « Clients en cartes » / « Mon profil » restent à livrer.**

| Réf. | Scénario | Manipulation | Résultat attendu | Résultat observé | Statut |
| --- | --- | --- | --- | --- | --- |
| L3-01 | Base de développement | `migrate` puis comptages | `users.phone`, `clients`, `reservations` créées ; 0 client, 0 réservation (aucun client fictif) | Tables créées ; `clients=0 reservations=0 users_phone_col=oui` | Conforme |
| L3-02 | Clients | Création (nom + téléphone), champs facultatifs, modification, recherche, fiche + historique | 201 + audit, 422 si nom/téléphone absents, recherche nom/téléphone, `reservations_count`, 403 sans `clients.manage` | Réponses et audits conformes (tests `ClientsApiTest`) | Conforme (test) |
| L3-03 | Réservation « Nuit » | Arrivée 22h, départ 12h le lendemain | Référence `RES-AAAA-NNNN`, statut `confirmee`, montant estimé = tarif Nuit × nuits (10 000 FCFA cat. 1 ; 30 000 FCFA pour 2 nuits cat. 2), audit | `RES-2026-0001` à 10 000, `RES-2026-0002` à 30 000, audit `reservation.created` (tests) | Conforme (test) |
| L3-04 | Hors formule Nuit | 10h→13h ; 22h→08h | Montant « à calculer » (`estimated_amount = null`) | `null` dans les deux cas (tests) | Conforme (test) |
| L3-05 | Chevauchements et bornes | Même chambre sur période chevauchante ; départ = arrivée suivante ; autre chambre | 422 « Cette chambre n'est pas disponible sur la période choisie. » ; bornes `[arrivée, départ[` respectées ; autre chambre acceptée | Conforme (tests) | Conforme (test) |
| L3-06 | Maintenance | Chambre `en_maintenance` : arrivée le jour même puis date future | 422 « Chambre en maintenance : réservation impossible pour une arrivée aujourd'hui. » ; futur accepté avec `warnings` | Conforme (tests) | Conforme (test) |
| L3-07 | Modification | Déplacement vers chambre occupée, puis décalage possible ; départ ≤ arrivée | Conflit 422, déplacement accepté avec audit `reservation.updated`, dates incohérentes 422 | Conforme (tests) | Conforme (test) |
| L3-08 | Annulation et non-présentation | Annulation avec/sans motif, seconde annulation, modification après annulation, marquage non présenté | Statut `annulee` conservé (ligne, auteur, date, motif) + audit, chambre libérée, 422 sinon ; `non_presentee` + audit `reservation.no_show` | Conforme (tests) | Conforme (test) |
| L3-09 | Disponibilité et liste | `GET /api/availability` (conflit, chambre inactive, maintenance jour même/future, réservation annulée) ; filtres liste (statut, chambre, client, recherche, période) | 19 chambres actives, `available`/`warning` cohérents, filtres et pagination conformes | Conforme (tests `ReservationAvailabilityApiTest`) | Conforme (test) |
| L3-10 | « Mon profil » | `PATCH /api/profile` (e-mail, téléphone), envoi de `name`/`roles`, e-mail invalide ou déjà pris, sans session | 200 + audit `user.profile_updated`, `phone` dans `/api/me` ; 422 lecture seule ; 401 sans session | Conforme (tests `ProfileApiTest`) | Conforme (test) |
| L3-11 | Qualité et tests | `& $php artisan test`, Pint, PHPStan | Tout au vert | **94 tests réussis, 785 assertions** ; Pint conforme ; PHPStan 0 erreur | Conforme |

Détail des 25 nouveaux tests backend : clients (6), profil (4), réservations (9) et disponibilité/liste (6).

## 9. Recette du lot 3 — frontend (27/12/2026, DEC-022)

Périmètre vérifié : clients en cartes, réservations (liste, formulaire, annulation, non-présentation) et « Mon profil », en thème clair et sombre, sur téléphone et tablette.

| Réf. | Scénario | Manipulation | Résultat attendu | Résultat observé | Statut |
| --- | --- | --- | --- | --- | --- |
| L3-12 | Clients en cartes | Ouvrir `/app/clients` (réception) | Cartes avec initiales, nom, téléphone, nombre de réservations ; compteur et pagination ; lien « Hôtel → Clients » | Cartes « Awa Kouassi » (AK, 1 réservation) et « Yao Koffi » (0 réservation), « 2 clients », « 2 éléments — page 1 sur 1 », nav « Hôtel » présente (test) | Conforme (test) |
| L3-13 | Recherche et pagination | Chercher « Kouassi » puis « Suivant » | `search=Kouassi` puis `page=2` transmis à l'API | Paramètres présents dans les appels (test) | Conforme (test) |
| L3-14 | Création d'un client | « Nouveau client » → nom + téléphone → « Créer le client » | `POST /api/clients`, toast, fenêtre fermée, liste rechargée | Corps conforme (`last_name`, `phone`, autres champs nuls), toast « Client créé. » (test) | Conforme (test) |
| L3-15 | Fiche client | Cliquer une carte | Fenêtre « Fiche client » avec coordonnées, historique des réservations et bouton « Modifier » | « RES-2026-0001 · Katiola », badge « Confirmée », passage au formulaire « Modifier le client » (test) | Conforme (test) |
| L3-16 | Formulaire de réservation | Bouton « Nouvelle réservation », saisir une date, cliquer « Nuit » | Arrivée 22:00 le jour choisi, départ 12:00 le lendemain ; seules les chambres disponibles proposées ; avertissement maintenance ; montant estimé Nuit ou « À calculer » | `22:00` → `12:00` J+1 ; « Katiola », « Divo » (avec avertissement) proposées, « Daloa » (indisponible) absente ; « 10 000 FCFA » pour Katiola en Nuit ; `POST` avec `2026-12-28T22:00:00+00:00` (test) | Conforme (test) |
| L3-17 | Client créé dans le formulaire | « Nouveau client » → nom + téléphone → « Créer et sélectionner » | `POST /api/clients`, client sélectionné, groupe refermé, toast | Corps conforme, sélection « Yao Koffi », toast « Client « Yao Koffi » créé et sélectionné. » (test) | Conforme (test) |
| L3-18 | Modification | « Modifier la réservation RES-2026-0001 », ajouter une note, « Enregistrer » | Formulaire prérempli (client, chambre, dates 22:00 → 12:00), `PATCH` conforme, toast | Corps `PATCH` avec note « Lit bébé », toast « Réservation « RES-2026-0001 » modifiée. » (test) | Conforme (test) |
| L3-19 | Annulation et non-présentation | « Annuler la réservation… » puis motif et « Confirmer l'annulation » ; « Marquer… non présentée » puis confirmation | `POST …/cancel` avec motif, toast, fenêtre fermée ; `POST …/no-show` après `ConfirmDialog`, toast | Corps `{ reason: "Client empêché" }`, toasts conformes, actions masquées pour une réservation annulée (tests) | Conforme (test) |
| L3-20 | Mon profil | Ouvrir `/app/profil` | Nom et rôle désactivés ; e-mail et téléphone modifiables ; changement du mot de passe ; redirection de `/app/mot-de-passe` | `PATCH /api/profile` conforme + toast ; erreur 422 affichée ; changement du mot de passe temporaire → accueil ; `/app/mot-de-passe` redirige vers `/app/profil` (tests) | Conforme (test) |
| L3-21 | Qualité et build | `npm run check` | Prettier, ESLint, tests, build au vert | **57 tests réussis (16 fichiers)**, build 165 modules | Conforme |

Vérification visuelle conseillée : avec un compte réception (`backend/.env`), ouvrir `/app/clients` (cartes en clair puis en sombre, réduire la fenêtre à la taille d'un téléphone), `/app/reservations` (créer une réservation avec « Nuit »), puis `/app/profil` via le menu utilisateur.

## 10. Recette de l'évolution d'interface (27/12/2026, DEC-023)

Périmètre vérifié : barres de défilement fines et discrètes en thème clair et sombre, tableaux Utilisateurs et Réservations sans défilement horizontal sur ordinateur, actions regroupées dans un menu « … » et accessibles sur téléphone.

| Réf. | Scénario | Manipulation | Résultat attendu | Résultat observé | Statut |
| --- | --- | --- | --- | --- | --- |
| L3-22 | Barres de défilement | Ouvrir une zone défilante (page, barre latérale, fenêtre, tableau) en thème clair puis sombre | Barre fine sans flèche ni piste, pouce arrondi gris (`#d0d5dd` en clair, `#344054` en sombre) ; le défilement fonctionne | Règles présentes dans le CSS compilé (`@supports selector(::-webkit-scrollbar)`, 6 px, boutons masqués, jetons clair/sombre ; repli Firefox `scrollbar-width: thin`) ; capture Chrome headless conforme en clair et en sombre | Conforme |
| L3-23 | Tableau Utilisateurs | Ouvrir `/app/utilisateurs` à 1024 px puis 1280 px ; ouvrir le menu « … » d'un compte | Aucun défilement horizontal ; actions Modifier, Réinitialiser le mot de passe, Désactiver / Réactiver dans le menu ; infobulle sur le bouton | Mesure Chrome headless sur le CSS compilé : `scrollWidth = clientWidth` à 694 px (1024 px) et 952 px (1280 px) ; menu ouvert, action déclenchée, fermeture par Échap et clic extérieur (test `ActionMenu` + `UsersPage`) | Conforme |
| L3-24 | Tableau Réservations et téléphone | Ouvrir `/app/reservations` à 1024 px, 1280 px puis 375 px ; ouvrir le menu « … » d'une réservation confirmée | Aucun défilement horizontal sur ordinateur ; période compacte, colonnes secondaires à partir de `xl` ; sur téléphone, colonne Actions collante et cliquable | Mesure Chrome headless : `scrollWidth = clientWidth` à 694 px et 952 px ; à 375 px, défilement horizontal du tableau mais colonne Actions visible (`actionsVisible = true`) ; menu Modifier / Annuler la réservation / Marquer non présentée (tests `ReservationsPage` et `ReservationFormModal`) | Conforme |
| L3-25 | Qualité et build | `npm run check` | Prettier, ESLint, tests, build au vert | **62 tests réussis (17 fichiers)**, build 166 modules | Conforme |

Vérification visuelle conseillée : ouvrir `/app/utilisateurs` et `/app/reservations` sur ordinateur (aucune barre horizontale dans les tableaux), ouvrir le menu « … » de chaque ligne, puis réduire la fenêtre à la largeur d'un téléphone (menu « … » toujours atteignable à droite) et basculer en thème sombre pour observer le pouce des barres de défilement.

