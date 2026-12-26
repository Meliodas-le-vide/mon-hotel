# Déploiement — Mon Hôtel (lot 0)

Procédure d'installation et de démarrage du socle technique sur un poste de développement Windows (Laragon).
Le déploiement en production n'est pas traité au lot 0 : les questions Q16 (serveur local ou hébergé) et Q17 (matériel et réseau) du §24 du cahier des charges restent ouvertes.

## 1. Prérequis (poste Windows)

| Outil | Version retenue | Référence |
| --- | --- | --- |
| Laragon — PHP | 8.3.38 (extension `zip` activée) | DEC-002 |
| Laragon — MySQL | 8.4.3 (InnoDB, `utf8mb4`) | DEC-002 |
| Node.js | 26.15.1 (repli prévu : Node 22) | DEC-003 |
| npm | 11.21.3 | — |
| Composer | 2.10.3 | — |
| Git | 2.56.1 | — |
| VS Code | — | — |

> Sur ce poste, la commande `php` du PATH pointe vers Herd Lite (PHP 8.5). Le projet utilise **PHP 8.3 de Laragon** : appelez-le explicitement dans les commandes ci-dessous.

```powershell
$php = 'C:\laragon\bin\php\php-8.3.38-Win32-vs16-x64\php.exe'
$composer = 'C:\laragon\bin\composer\composer.phar'
```

Extensions VS Code recommandées : `.vscode/extensions.json` (ESLint, Prettier, Tailwind CSS IntelliSense, Laravel).

## 2. Récupérer le dépôt

```powershell
Set-Location C:\laragon\www
git clone git@github.com:Meliodas-le-vide/mon-hotel.git
Set-Location C:\laragon\www\mon-hotel
```

- `.env` n'est **jamais** versionné (§13.1) : il est recréé à l'étape 4 à partir de `backend/.env.example`.
- `_references/` est ignoré par Git (dossier local de modèles et de documentation externe, non versionné).

## 3. Base de données MySQL

Démarrer MySQL dans Laragon, puis créer les deux bases et l'utilisateur applicatif (une seule fois par poste) avec un mot de passe local fort, par exemple via HeidiSQL ou le client MySQL de Laragon :

```sql
CREATE DATABASE IF NOT EXISTS mon_hotel         CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS mon_hotel_testing CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'mon_hotel'@'localhost' IDENTIFIED BY '<mot de passe local>';
GRANT ALL PRIVILEGES ON mon_hotel.*         TO 'mon_hotel'@'localhost';
GRANT ALL PRIVILEGES ON mon_hotel_testing.* TO 'mon_hotel'@'localhost';
FLUSH PRIVILEGES;
```

- `mon_hotel` : base de développement.
- `mon_hotel_testing` : base des tests PHPUnit (`backend/phpunit.xml`). Les tests ne touchent jamais `mon_hotel`.

## 4. Backend Laravel (API)

```powershell
Set-Location C:\laragon\www\mon-hotel\backend

& $php $composer install
Copy-Item .env.example .env          # uniquement si backend/.env n'existe pas encore
& $php artisan key:generate
# Renseigner DB_PASSWORD dans backend/.env, puis :
& $php artisan migrate
& $php artisan serve --port=8000
```

Variables importantes de `backend/.env` : `APP_NAME` (nom affiché — DEC-006), `APP_TIMEZONE=Africa/Abidjan`, `APP_LOCALE=fr`, `DB_*`, `SESSION_DRIVER=database`, `SANCTUM_STATEFUL_DOMAINS` (doit contenir `localhost:5173`) et `FRONTEND_URL=http://localhost:5173` (origine autorisée par le CORS — DEC-005).

Vérifications rapides : <http://localhost:8000/up> (200) et <http://localhost:8000/api/health> (JSON `status: ok`).

## 5. Frontend React (SPA)

Dans un **second terminal** (le backend doit rester démarré) :

```powershell
Set-Location C:\laragon\www\mon-hotel\frontend

npm install
npm run dev                          # http://localhost:5173
```

Page à ouvrir dans le navigateur : <http://localhost:5173>. Elle affiche l'écran « État du système » avec la carte « ✓ API joignable » lorsque la liaison avec l'API fonctionne.

Variables de `frontend/.env.example` (facultatives, les valeurs par défaut suffisent en développement) : `VITE_APP_NAME` et `VITE_API_PROXY_TARGET` (cible du proxy Vite, `http://localhost:8000` par défaut). Le proxy relaie `/api` et `/sanctum` vers Laravel (DEC-005).

## 6. Vérifier l'installation

| Commande | Résultat attendu au lot 0 |
| --- | --- |
| `& $php artisan test` (backend) | 7 tests réussis, 26 assertions |
| `& $php $composer lint` (backend) | Pint : aucun écart de style |
| `& $php $composer analyse` (backend) | PHPStan niveau 5 : 0 erreur |
| `npm run check` (frontend) | Prettier, ESLint, 16 tests Vitest, build : tout passe |
| <http://localhost:5173> | Écran « État du système » avec « API joignable » |

Les résultats détaillés et la démonstration de fin de lot sont consignés dans [`RECETTE.md`](RECETTE.md) et [`AVANCEMENT.md`](AVANCEMENT.md).

## 7. Arrêt et ports

- Arrêter chaque serveur avec `Ctrl+C` dans son terminal.
- Ports utilisés : `8000` (Laravel) et `5173` (Vite, `strictPort` activé : Vite refuse de démarrer si le port est occupé).
- Vérifier les ports occupés : `Get-NetTCPConnection -LocalPort 8000,5173 -State Listen`.

## 8. Dépannage

| Symptôme | Cause probable | Solution |
| --- | --- | --- |
| `php -v` affiche 8.5 | Herd Lite est premier dans le PATH | Utiliser `C:\laragon\bin\php\php-8.3.38-Win32-vs16-x64\php.exe` |
| Erreur SQLSTATE à `migrate` | MySQL arrêté ou `DB_PASSWORD` erroné | Démarrer MySQL dans Laragon, corriger `backend/.env` |
| Écran « Liaison impossible avec l'API » | Backend arrêté ou sur un autre port | Démarrer `artisan serve --port=8000` ; le proxy Vite renvoie alors 502 |
| CORS refusé | Accès direct à l'API sans passer par le proxy, ou `FRONTEND_URL` différente de l'origine du SPA | Passer par <http://localhost:5173> en développement ; aligner `FRONTEND_URL` |
| `npm run dev` refuse de démarrer | Port 5173 déjà utilisé (`strictPort`) | Libérer le port 5173 |
| `npm install` échoue sous Node 22 | Incompatibilité constatée | DEC-003 prévoit le repli Node 22 ; vérifier les moteurs des paquets (`npm ls`) |

## 9. Production

Hors périmètre du lot 0. Exigences déjà acquises : HTTPS (§13.1), secrets en variables d'environnement, `.env` jamais versionné, build du SPA via `npm run build`, sauvegarde et restauration à documenter au lot 6 (§19, §20). L'architecture de déploiement sera décidée après réponse à Q16 et Q17 (§24).
