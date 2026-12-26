# Avancement — Mon Hôtel

Journal d'avancement du projet, tenu à chaque étape (§23.2 du cahier des charges). Référence fonctionnelle : [cahier des charges V1.2](Cahier_des_charges_Hotel_V1_2.md). Décisions : [DECISIONS.md](DECISIONS.md).

## Lot 0 — Initialisation du socle : **terminé le 26/12/2026**

| Étape | Contenu | Statut | Commit |
| --- | --- | --- | --- |
| E0 | Poste de travail : MySQL, PHP 8.3, SSH GitHub | Fait | — |
| E1 | Dépôt Git : `.gitignore`, `.gitattributes`, README, premier commit | Fait | `a65f61e` |
| E2 | Backend Laravel 13, Sanctum, CORS, MySQL, tests de santé | Fait | `cc5d5cb` |
| E3 | Frontend React 19 + Vite 8 + TypeScript | Fait | `8d9302e` |
| E4 | Liaison API ↔ SPA : proxy Vite, client HTTP, tests de fumée | Fait | `8d9302e` |
| E5 | Qualité et tests : Tailwind CSS (DEC-010), ESLint/Prettier/Vitest, Pint/PHPStan/PHPUnit, script `npm run check` | Fait | commit de clôture du lot 0 |
| E6 | Documentation de socle : `ARCHITECTURE`, `API`, `MODELE_DONNEES`, `DEPLOIEMENT`, `RECETTE`, `AVANCEMENT` | Fait | commit de clôture du lot 0 |
| E8 | Démonstration de fin de lot : scénarios LOT0-01 à LOT0-14 | Fait (voir [`RECETTE.md`](RECETTE.md)) | commit de clôture du lot 0 |

Le tag Git `lot-0` prévu par DEC-007 a été créé et poussé le 26/12/2026 sur le commit de clôture `d013daf`, après vérification que tous les tests, le lint, l'analyse et le build passent.

## Résultats des vérifications au 26/12/2026 (lot 1 terminé)

| Vérification | Résultat |
| --- | --- |
| Tests backend (`php artisan test`) | **52 tests réussis, 373 assertions** (7 lot 0 + 45 lot 1) |
| Style backend (Pint) | conforme |
| Analyse backend (PHPStan niveau 5) | 0 erreur |
| Format frontend (Prettier) | conforme |
| Lint frontend (ESLint 10) | 0 erreur |
| Tests frontend (Vitest + RTL) | **35 tests réussis (11 fichiers)** |
| Build frontend (`tsc -b` + `vite build`) | OK, 142 modules (police Outfit locale incluse) |
| Démonstration de fin de lot 0 | 7 scénarios conformes (dont 1 vérification visuelle à confirmer) |
| Démonstration backend lot 1 | 10 scénarios conformes (L1-01 à L1-10), voir [`RECETTE.md`](RECETTE.md) §5 |
| Démonstration frontend lot 1 | 8 scénarios d'intégration conformes (L1-15 à L1-22), voir [`RECETTE.md`](RECETTE.md) §6 |

## Décisions prises

| Réf. | Décision | Date |
| --- | --- | --- |
| DEC-001 | TypeScript pour le frontend | 26/12/2026 |
| DEC-002 | PHP 8.3 et MySQL 8.4 de Laragon | 26/12/2026 |
| DEC-003 | Node 26 (repli Node 22) | 26/12/2026 |
| DEC-004 | Monorepo `backend/` + `frontend/` + `docs/` | 26/12/2026 |
| DEC-005 | Sanctum dès le lot 0 + proxy Vite | 26/12/2026 |
| DEC-006 | Nom affiché « KLANMAN Hôtel » (provisoire) | 26/12/2026 |
| DEC-007 | Organisation Git (tag `lot-0` à la clôture) | 26/12/2026 |
| DEC-008 | Périmètre du lot 0 | 26/12/2026 |
| DEC-009 | Bar : aucune imputation sur chambre | 26/12/2026 |
| DEC-010 | Tailwind CSS 4 pour les styles du SPA | 26/12/2026 |
| DEC-011 | Identité visuelle : palette jaune foncé + gris froid, icône provisoire, thème clair, Outfit locale | 26/12/2026 |
| DEC-012 | Comptes et authentification : identifiant court, 6 rôles fixes, permissions par rôle, gestion par l'admin | 26/12/2026 |
| DEC-013 | Journal d'audit du lot 1 : comptes, rôles/permissions, connexions (succès et échecs), sans secret | 26/12/2026 |
| DEC-014 | Frontend du lot 1 : routes `/connexion` + `/app/...`, 7 écrans, aucune bibliothèque lourde | 26/12/2026 |

## Questions ouvertes

Aucune question du §24 (Q01 à Q27) n'a été tranchée pendant le lot 0 ; elles restent ouvertes et ne doivent pas être résolues par hypothèse. La question sur Tailwind CSS, apparue à l'étape E3, est close par DEC-010.

Questions utiles pour la suite : **Q15** (nombre de comptes utilisateurs et employés concernés), **Q09** (modes de paiement), **Q19** (nom officiel de l'établissement).

## Lot 1 — Comptes, rôles, permissions, audit : **terminé le 26/12/2026**

- Périmètre (§20) : comptes, rôles, permissions, journal d'audit.
- Condition de fin : « Accès contrôlés et actions tracées ».
- **Cadrage : terminé** le 26/12/2026 — réponses du propriétaire tracées dans DEC-011 à DEC-014.
- **Design : validé** le 26/12/2026 par le propriétaire du projet (palette jaune foncé + gris froid, composants, noms des rôles, écran `/app/systeme` réservé à l'admin, ordre de la barre latérale) — voir [`DESIGN.md`](DESIGN.md).
- **Backend : terminé** le 26/12/2026 :
  - migrations : `users` (identifiant court, `is_active`, `must_change_password`, e-mail facultatif), `roles`, `permissions`, `role_permission`, `user_role`, `audit_logs` ;
  - modèles, services (`AuditService`, `UserAccountService`, `RolePermissionService`), Gate par permissions granulaires, middlewares `account.active`, `password.changed`, `AssignRequestId` ;
  - API : `/api/login`, `/api/logout`, `/api/me`, `/api/password`, `/api/users` (+ activation, désactivation, réinitialisation), `/api/roles`, `/api/permissions`, `/api/roles/{role}/permissions`, `/api/audit-logs` — contrats dans [`API.md`](API.md) ;
  - seeders : 6 rôles fixes, 17 permissions (matrice §2.3, DEC-009), comptes de démonstration locaux lus dans `backend/.env` (jamais versionnés) ;
  - sécurité : 5 tentatives par minute, mot de passe 10 caractères + changement obligatoire, sessions révoquées, garde-fous dernier administrateur, audit en lecture seule sans secret, garde-fou DEC-009 sur les permissions du rôle bar ;
  - tests : 45 tests du lot 1 (52 au total, 373 assertions), Pint et PHPStan au vert, démonstration L1-01 à L1-10 conforme ([`RECETTE.md`](RECETTE.md) §5).
- **Frontend : terminé** le 26/12/2026 :
  - jetons Tailwind complets (échelles `brand`, `gray`, statuts, alias sémantiques, ombres) et police Outfit auto-hébergée (`src/assets/fonts`) ;
  - composants `components/ui` : `IconBase`, `Button`, `IconButton`, `Field`, `Input`, `PasswordInput`, `Select`, `Checkbox`, `Card`, `Badge`, `Avatar`, `PageHeader`, `FormError`, `Skeleton`, `EmptyState`, `ModalBase`, `ConfirmDialog`, `DataTable`, `Pagination`, `ToastProvider` ;
  - gabarit `AppLayout` (barre latérale 280/90 px, menu utilisateur, déconnexion), `AuthShell` (connexion) ;
  - services API : `client` (CSRF `X-XSRF-TOKEN`, erreurs de champ typées), `auth`, `users`, `roles`, `audit`, `health` ;
  - session et gardes : `AuthProvider`, `RequireAuth` (redirection connexion, mot de passe temporaire imposé), `RequirePermission`, `RequireAdmin` ;
  - écrans : `/connexion`, `/app` (accueil), `/app/utilisateurs` (liste, recherche, création/édition, activation/désactivation avec confirmation, réinitialisation), `/app/roles` (matrice à cocher avec cases verrouillées), `/app/audit` (filtres action/période/utilisateur, détail en fenêtre), `/app/mot-de-passe`, `/app/systeme` (admin) ;
  - tests : 35 tests Vitest/RTL (11 fichiers) dont tests d'intégration des 7 écrans et des gardes ; Prettier, ESLint et build au vert.
- Prérequis restants : Q15 pour les comptes réels (les comptes de démonstration sont fictifs et locaux, voir DEC-012).

## Tag `lot-0` (créé)

```powershell
Set-Location C:\laragon\www\mon-hotel
git tag -a lot-0 d013daf -m "Lot 0 - socle technique (E0 a E8)"
git push origin lot-0
```

Exécuté le 26/12/2026 après vérification : frontend 16 tests + build, backend 7 tests / 26 assertions, Pint et PHPStan sans erreur.
