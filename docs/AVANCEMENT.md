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

Le tag Git `lot-0` prévu par DEC-007 **n'a pas encore été créé** : il est laissé au propriétaire du projet.

## Résultats des vérifications au 26/12/2026

| Vérification | Résultat |
| --- | --- |
| Tests backend (`php artisan test`) | 7 tests réussis, 26 assertions |
| Style backend (Pint) | conforme |
| Analyse backend (PHPStan niveau 5) | 0 erreur |
| Format frontend (Prettier) | conforme |
| Lint frontend (ESLint 10) | 0 erreur |
| Tests frontend (Vitest + RTL) | 16 tests réussis (6 fichiers) |
| Build frontend (`tsc -b` + `vite build`) | OK, 104 modules |
| Démonstration de fin de lot | 7 scénarios conformes (dont 1 vérification visuelle à confirmer) |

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

## Questions ouvertes

Aucune question du §24 (Q01 à Q27) n'a été tranchée pendant le lot 0 ; elles restent ouvertes et ne doivent pas être résolues par hypothèse. La question sur Tailwind CSS, apparue à l'étape E3, est close par DEC-010.

Questions utiles avant le lot 1 : **Q15** (nombre de comptes utilisateurs et employés concernés), **Q09** (modes de paiement), **Q19** (nom officiel de l'établissement).

## Prochain lot : lot 1 — Comptes, rôles, permissions, audit

- Périmètre (§20) : comptes, rôles, permissions, journal d'audit.
- Condition de fin : « Accès contrôlés et actions tracées ».
- État : **non commencé** (aucune route de connexion, aucun rôle, aucune table métier à ce jour).
- Prérequis : réponse à Q15 pour les comptes de démonstration ; tag `lot-0` à créer par le propriétaire.

## Pour créer le tag `lot-0` (non exécuté)

```powershell
Set-Location C:\laragon\www\mon-hotel
git tag -a lot-0 -m "Lot 0 - socle technique (E0 a E8)"
git push origin lot-0
```
