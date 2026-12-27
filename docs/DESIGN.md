# Design — Mon Hôtel (KLAMMAN Hôtel)

Design system de l'application interne (lot 1 et suivants). **Validé par le propriétaire du projet le 26/12/2026** : design, noms des rôles, écran `/app/systeme` réservé à l'administrateur et ordre de la barre latérale (voir décisions DEC-011 à DEC-014 dans [`DECISIONS.md`](DECISIONS.md)).

**Source d'inspiration unique :** `_references/hotel-react` (modèles et documentation externes locaux, non versionnés — licence MIT, © 2026 Danilo Quinelato). Seul le **design** est repris : barre latérale, cartes, plan des chambres, fenêtres modales, badges, écran de connexion, échelle de gris, ombres, jeu d'icônes SVG. **Ne sont pas repris** : les stores (Zustand), les données fictives `mock.ts`, la logique métier (PMS, réservations, tarifs), l'i18n, le site public de réservation, la PWA et les dépendances associées (Formik, Yup, TanStack Table, ApexCharts, i18next).

**Couleurs KLAMMAN Hôtel :** jaune foncé et gris. Aucun code officiel n'ayant été fourni, la palette ci-dessous est une proposition construite autour du jaune foncé, avec le gris froid de la référence.

## 1. Principes

- Interface **en français**, libellés simples, adaptée à des utilisateurs non informaticiens (§4, §13.3).
- Utilisable sur **ordinateur et tablette** : cibles tactiles d'au moins 44 px, tableaux défilants horizontalement si besoin.
- **Jamais la couleur seule** pour distinguer un état : toujours un texte et/ou un symbole (badge avec point + libellé, tuile avec icône + numéro, §4.2, §13.3).
- **États d'écran systématiques** : chargement (squelette ou message), vide (état vide avec action), succès (toast ou confirmation), erreur (encart en français près du champ ou de la zone concernée, bouton « Réessayer »).
- **Confirmation** avant toute action irréversible ou sensible (désactivation de compte, réinitialisation de mot de passe) (§4.2).
- **Protection contre les doubles soumissions** : bouton désactivé + indicateur pendant l'envoi (§4.2, §13.4).
- **Accessibilité** : focus visible, contrastes AA pour le texte, `aria-*` sur les modales, alertes et messages d'erreur.
- Le design ne porte aucune règle métier : les contrôles d'accès et les règles restent côté Laravel (§1.2, §14.1).

## 2. Palette de couleurs

Tous les jetons sont déclarés dans `frontend/src/styles/app.css` (Tailwind CSS 4, bloc `@theme`, décision DEC-010) : chaque jeton `--color-<nom>-<n>` produit les utilitaires `bg-*`, `text-*`, `border-*` correspondants.

### 2.1 Jaune foncé — échelle `brand` (couleur d'identité)

Proposition construite autour de `#B8860B` (jaune foncé / dark goldenrod).

| Jeton | Code | Usage principal |
| --- | --- | --- |
| `brand-25` | `#FDFAF0` | Fond très clair (survol de ligne, zone mise en avant) |
| `brand-50` | `#FBF4DC` | Fond d'élément actif de la barre latérale, fonds teintés |
| `brand-100` | `#F6E7B4` | Bordures d'éléments teintés |
| `brand-200` | `#EDD383` | Accents graphiques clairs |
| `brand-300` | `#E0BA4F` | Accents graphiques |
| `brand-400` | `#CFA022` | Icônes décoratives, indicateurs |
| `brand-500` | `#B8860B` | Couleur d'identité : logo/icône, focus visible, soulignements |
| `brand-600` | `#9C7108` | Icônes et textes sur fond clair (texte large ou gras uniquement) |
| `brand-700` | `#7E5A05` | **Boutons primaires** (fond) et texte d'accent — contraste ≈ 6,3:1 avec le blanc |
| `brand-800` | `#5E4304` | Survol des boutons primaires, texte actif de la barre latérale |
| `brand-900` | `#403002` | Titres sur fond teinté |
| `brand-950` | `#2A1F01` | Rare, textes très foncés |

Règles de contraste retenues :

- Texte blanc sur `brand-700` (boutons, pastille d'identité) : **conforme AA** (≈ 6,3:1). `brand-600` (≈ 4,4:1) n'est pas utilisé pour du texte normal blanc.
- `brand-500` sur blanc : ≈ 3,2:1 → réservé aux icônes, bordures et **anneau de focus** (exigence 3:1 pour les éléments d'interface), jamais pour du texte courant.
- Texte `brand-800` sur `brand-50` : conforme AA.

### 2.2 Gris froid — échelle `gray` (reprise de la référence)

| Jeton | Code | Rôle sémantique |
| --- | --- | --- |
| `gray-25` | `#FCFCFD` | Surface la plus claire |
| `gray-50` | `#F9FAFB` | **Fond de page** |
| `gray-100` | `#F2F4F7` | Bordure subtile, en-tête de tableau, fond désactivé |
| `gray-200` | `#E4E7EC` | **Bordure standard** (cartes, champs, séparateurs) |
| `gray-300` | `#D0D5DD` | Bordure au survol, séparateur fort |
| `gray-400` | `#98A2B3` | Icônes atténuées, texte indicatif (jamais du sens porteur) |
| `gray-500` | `#667085` | **Texte atténué** (≈ 5:1 sur blanc, conforme AA) |
| `gray-600` | `#475467` | Texte secondaire |
| `gray-700` | `#344054` | **Texte courant** |
| `gray-800` | `#1D2939` | Titres secondaires |
| `gray-900` | `#101828` | **Titres**, fond de l'overlay des modales (`gray-900/60`) |
| `gray-950` | `#0C111D` | Rare |

### 2.3 Statuts (repris de la référence)

| Statut | Jetons | Usage |
| --- | --- | --- |
| Succès | `success-50 #ECFDF3`, `success-100 #D1FADF`, `success-500 #12B76A`, `success-700 #027A48` | Badge « Actif », compte activé, API joignable |
| Avertissement | `warning-50 #FFFAEB`, `warning-100 #FEF0C7`, `warning-500 #F79009`, `warning-700 #B54708` | Mot de passe à changer, états à surveiller |
| Erreur | `error-50 #FEF3F2`, `error-100 #FEE4E2`, `error-500 #F04438`, `error-600 #D92D20`, `error-700 #B42318` | Erreurs de champ, compte désactivé, actions destructrices |
| Information | `info-50 #F0F9FF`, `info-500 #0BA5EC`, `info-700 #026AA2` | Messages d'information, rappels |

Règles : badge `soft` = fond `*-50` + texte `*-700` ; badge `solid` = fond `*-600`/`*-700` + texte blanc ; le jaune foncé (`brand`) reste réservé à l'identité et aux actions primaires — l'avertissement utilise l'orange `warning`, visuellement distinct.

### 2.4 Jetons sémantiques (à utiliser dans les composants)

| Jeton | Correspond à | Usage |
| --- | --- | --- |
| `--color-fond` | `gray-50` | Fond de page |
| `--color-surface` | `#FFFFFF` | Cartes, modales, en-tête, barre latérale |
| `--color-bordure` | `gray-200` | Bordures standard |
| `--color-bordure-subtile` | `gray-100` | Séparateurs internes |
| `--color-texte` | `gray-700` | Texte courant |
| `--color-titre` | `gray-900` | Titres |
| `--color-texte-attenue` | `gray-500` | Texte secondaire |
| `--color-primaire` | `brand-700` | Actions primaires, liens |
| `--color-primaire-survol` | `brand-800` | Survol des actions primaires |
| `--color-primaire-clair` | `brand-50` | Élément actif de navigation, fonds teintés |
| `--color-focus` | `brand-500` | Anneau de focus visible (3 px, décalage 2 px) |

Les jetons actuels du lot 0 (`fond`, `surface`, `texte`, `texte-attenue`, `bordure`, `primaire`, `primaire-fonce`, `succes`, `succes-fond`, `erreur`, `erreur-fond`, `focus`) seront remplacés par cette table lors de l'implémentation du lot 1.

## 3. Typographie, rayons, ombres

- **Police : Outfit** (comme la référence), **auto-hébergée** en fichiers `.woff2` locaux (graisses 400, 500, 600, 700, `font-display: swap`), sans appel réseau : l'application doit fonctionner hors ligne (§1.6). Repli : `ui-sans-serif, system-ui, sans-serif`.
- Échelle : titre d'écran 24–30 px (gras 700), titre de carte 16–18 px (600), texte courant 14–16 px, texte secondaire 12–14 px, libellé de section de barre latérale 11 px majuscules (`tracking-wider`).
- **Rayons** : `rounded-lg` (8 px) pour champs et boutons, `rounded-xl` (12 px) pour éléments internes, `rounded-2xl` (16 px) pour cartes, modales et tuiles du plan, `rounded-full` pour badges, avatars et pastilles.
- **Ombres** (reprises de la référence) : `shadow-theme-xs` (éléments plats), `shadow-theme-sm` (cartes), `shadow-theme-md` (survol de tuile, bouton d'identité), `shadow-theme-lg` (menus déroulants), `shadow-theme-xl` (modales).
- **Espacements** : grille de 4 px (échelle Tailwind) ; padding de carte `p-5`/`p-6` ; gouttières de grille `gap-3` à `gap-6`.
- **Thème** : **clair / sombre** depuis DEC-020 (remplace « clair uniquement », DEC-011). Le bouton soleil/lune de l'en-tête bascule la classe `dark` sur `<html>` et le choix est mémorisé dans le navigateur (`localStorage`, clé `mon-hotel-theme`, clair par défaut). Les composants gardent nos jetons ; `app.css` surcharge en mode sombre : `fond #101828`, `surface #1a2231`, `bordure #1f2937`, `bordure-subtile #1d2939`, `texte #d0d5dd`, `titre #f9fafb`, `texte-attenue #98a2b3`, `primaire #7e5a05` (survol `#9c7108`), `primaire-clair rgba(184, 134, 11, 0.18)`, `focus #e0ba4f` ; teintes `brand` claires assombries (`brand-800 #f6e7b4`) ; gris réadapté pour les fonds et textes (`gray-50 #1f2937`, `gray-100 #283548`, `gray-600 #d0d5dd`, `gray-900` noir pour les overlays) ; statuts : fonds 50/100/200 assombris et textes 700 éclaircis (ex. `success-700 #6ce9a6`, `warning-700 #fec84b`, `error-700 #fda29b`, `info-700 #7cd4fd`) ; ombres renforcées. Quelques cas littéraux utilisent la variante `dark:` (`text-error-600 dark:text-error-700`, `dark:hover:bg-error-500`). **Barres de défilement** (DEC-023) : fines (6 px), pouce arrondi, piste et coin transparents, sans flèches ; `#d0d5dd` / `#98a2b3` en clair, `#344054` / `#475467` en sombre (jetons `--color-scrollbar`, `--color-scrollbar-survol`), repli Firefox `scrollbar-width: thin` + `scrollbar-color` ; le défilement reste natif et n'est jamais masqué.

## 4. Mise en page (inspirée de la référence)

### 4.1 Gabarit de l'application interne (`AppLayout`)

```text
┌────────────────┬──────────────────────────────────────────────┐
│  Barre         │  En-tête collant : ☰  Titre d'écran  ☾/☀  Utilisateur ▾ │
│  latérale      ├──────────────────────────────────────────────┤
│  280 px        │                                              │
│  (90 px        │   Contenu : max-w-screen-2xl, p-4 md:p-6     │
│  repliée)      │   Cartes, tableaux, formulaires              │
│                ├──────────────────────────────────────────────┤
│  Sections      │  Pied de page : mention de l'application     │
│  + éléments    │                                              │
└────────────────┴──────────────────────────────────────────────┘
```

- **Barre latérale** : fond `surface`, bordure droite `bordure`. En-tête : icône d'identité **provisoire** (cloche dans un carré `rounded-lg` `bg-primaire` texte blanc) + « KLAMMAN Hôtel ». Groupes de navigation avec libellé de section en majuscules `gray-500` (11 px). Élément de navigation : `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium`, icône 20 px ; **inactif** : texte `gray-600`, survol fond `brand-50` texte `brand-800` ; **actif** : fond `brand-50`, texte `brand-800`, `font-semibold`. Pied : bouton « Déconnexion ».
- **Repli et mobile** : bouton de repli (90 px, icônes seules) sur grand écran ; sous `lg`, la barre devient un tiroir avec overlay `gray-900/50` et fermeture au clic sur l'overlay.
- **En-tête** (DEC-020, inspiré de l'en-tête de la référence) : fond `surface`, bordure basse `bordure`, hauteur ~64 px, collant. À gauche : boutons menu (40×40 px) et titre de l'écran. À droite : bouton de thème rond (40×40 px, bordé, fond `surface`, texte `texte-attenue`) avec icône lune en thème clair et soleil en thème sombre (`aria-label` « Passer en mode sombre » / « Passer en mode clair »), puis le menu utilisateur (nom + rôle masqués sous `lg`, avatar rond à initiales `bg-primaire` texte blanc, chevron) ouvrant **« Mon mot de passe »** et **« Déconnexion »** (élément en `error-600`, `dark:text-error-700`). **Non repris** : « View site », sélecteur de langue, notifications et recherche globale (aucune fonctionnalité correspondante : pas d'entrée morte).
- **Contenu** : fond `fond`, largeur max `max-w-screen-2xl`, marges `p-4 md:p-6 2xl:p-10`. Chaque écran commence par un `PageHeader` (titre + actions éventuelles).
- **Pied de page** : texte `gray-500` 12 px : « KLAMMAN Hôtel — logiciel interne de gestion ».

### 4.2 Écran de connexion (`AuthShell`)

- Plein écran, fond dégradé `from-brand-50 via-white to-brand-100` avec deux formes floutées décoratives (`brand-200/40`, `warning-100/60`), comme la référence.
- Carte centrée `max-w-md` : icône d'identité provisoire (56 px, `brand-700`), titre « Connexion », sous-titre « KLAMMAN Hôtel », puis carte `rounded-2xl border shadow-theme-md p-6 md:p-8` contenant les champs **Nom d'utilisateur** et **Mot de passe** (avec bouton afficher/masquer), le bouton « Se connecter » pleine largeur et un encart d'erreur en français (message générique en cas d'échec, sans révéler si l'identifiant existe).
- Pied : « Accès réservé au personnel de l'établissement. » (aucun lien d'inscription : §2.2).

## 5. Catalogue de composants (inspiré de la référence)

Les composants vivront dans `frontend/src/components/ui/` (génériques) et `frontend/src/components/layout/` (gabarit). Chaque composant est accessible (rôles ARIA, focus) et n'utilise jamais la couleur seule.

### 5.1 Actions

| Composant | Variantes et tailles | Règles |
| --- | --- | --- |
| `Button` | `primary` (fond `primaire`, texte blanc, survol `primaire-survol`), `secondary` (fond `surface`, bordure `bordure`, texte `gray-700`, survol `gray-50`), `ghost` (transparent, survol `gray-100`), `danger` (fond `error-600`, texte blanc, survol `error-700`), variantes d'état `info`, `success`, `warning`, `error` (bordure teinte 500, fond teinte 50, texte teinte 700, survol teinte 100 — bouton de l'état courant d'une chambre, DEC-019) ; tailles `sm` (36 px) et `md` (**44 px minimum**, par défaut) | État `loading` : bouton désactivé + indicateur (anti double-soumission, §13.4) ; icône optionnelle à gauche |
| `IconButton` | 44×44 px, bordure `bordure`, icône 18–20 px, `aria-label` obligatoire | Utilisé dans l'en-tête (menu, fermer) |
| `ActionMenu` | Bouton « … » 44×44 px avec `aria-label` et infobulle (`title`), menu en portail (`role="menu"`), entrées `role="menuitem"` avec icône et libellé texte | Regroupe les actions d'une ligne de tableau (DEC-023) ; fermeture au clic extérieur, par Échap (focus rendu au bouton) ou après le choix ; navigation aux flèches Haut/Bas et Début/Fin |
| `Link` | Style texte `primaire`, souligné au survol ; variante bouton via `Button` | Liens internes React Router |

### 5.2 Formulaires

| Composant | Description | Règles |
| --- | --- | --- |
| `Field` | Enveloppe libellé + champ + aide + erreur | Libellé `text-sm font-medium text-titre` ; erreur sous le champ en `text-sm error-600` ; `aria-invalid` et `aria-describedby` reliés |
| `Input`, `Textarea`, `Select` | Hauteur 44 px, `rounded-lg`, bordure `bordure`, fond `surface` | Focus : anneau `brand-500` ; désactivé : fond `gray-100`, texte `gray-400` ; erreur : bordure `error-500` |
| `PasswordInput` | `Input` + bouton afficher/masquer (œil) | Utilisé pour connexion et changement de mot de passe |
| `Checkbox` | Case 20×20, accent `brand-700` | Utilisée dans la matrice des permissions ; libellé cliquable |
| `SwitchToggle` | Interrupteur actif/inactif | Utilisé pour l'état d'un compte (avec confirmation), toujours accompagné d'un libellé texte |
| `FormError` | Encart `role="alert"`, fond `error-50`, bordure `error-500`, texte `error-700` | Messages en français, jamais de détail technique (§13.1) |

### 5.3 Données et affichage

| Composant | Description | Règles |
| --- | --- | --- |
| `Card` | `rounded-2xl border border-bordure bg-surface shadow-theme-sm p-5 md:p-6` | Conteneur de section ou de formulaire |
| `KpiCard` | Icône 22 px dans un carré 48×48 `rounded-xl` teinté, titre `text-sm` atténué, valeur 30 px gras, indication 12 px, tendance optionnelle | Repris de la référence ; utilisé au tableau de bord (lot 11) et pour les compteurs du plan des chambres |
| `Badge` / `StatusPill` | Variantes `soft` (fond `*-50`, texte `*-700`) et `solid` ; tons `brand`, `success`, `warning`, `error`, `gray` ; point de couleur + texte ; icône optionnelle | Remplace le `StatusBadge` du lot 0 ; toujours un libellé texte |
| `Avatar` | Rond à initiales, fond `primaire`, texte blanc, 40 px | Utilisé dans l'en-tête et les listes d'utilisateurs |
| `PageHeader` | Titre d'écran (24–30 px, gras), sous-titre optionnel, zone d'actions à droite | Un par écran, en tête de contenu |
| `DataTable` | En-tête `gray-50` en majuscules 12 px, lignes séparées par `bordure-subtile`, survol `gray-50`, colonne d'actions à droite, conteneur `overflow-x-auto` | Tri simple optionnel ; état vide via `EmptyState` ; pagination via `Pagination` ; largeur minimale réglable (`minWidth`, `null` pour s'adapter au conteneur) et colonne d'actions collante à droite (`stickyRight`) sur téléphone (DEC-023) |
| `Pagination` | Boutons Précédent/Suivant + « Page X sur Y » + total | Désactive les boutons aux bornes |
| `EmptyState` | Icône atténuée, titre, texte, action optionnelle | Utilisé quand une liste est vide (« Aucun utilisateur », etc.) |
| `Skeleton` | Blocs `animate-pulse` `rounded` `bg-gray-100` | Remplace les écrans pendant le chargement |
| `Toast` / `ToastStack` | Pile en bas à droite, fond `surface`, liseré de statut, fermeture automatique | `role="status"` (succès) ou `role="alert"` (erreur) |
| `Tabs` | Onglets soulignés `brand-700` pour l'onglet actif | Utilisés si un écran a plusieurs vues (ex. audit : événements / détail) |

### 5.4 Surfaces superposées (fenêtres)

| Composant | Description | Règles |
| --- | --- | --- |
| `ModalBase` | Fenêtre rendue dans un portail : overlay `gray-900/60` + `backdrop-blur-sm`, carte `rounded-2xl border shadow-theme-xl`, en-tête (titre, sous-titre, bouton fermer), corps `px-5 py-5`, pied aligné à droite | Tailles `sm` (max-w-sm), `md` (max-w-md), `lg` (max-w-2xl), `xl` (max-w-4xl) ; fermeture par Échap, clic sur l'overlay ou bouton ; `role="dialog"` + `aria-modal="true"` + `aria-labelledby` ; focus placé dans la fenêtre à l'ouverture et rendu à l'élément déclencheur ; corps défilant si nécessaire |
| `ConfirmDialog` | Construit sur `ModalBase` (`sm`) : titre, message, boutons **Annuler** (`secondary`) et **Confirmer** (`danger` ou `primary`) | Obligatoire avant désactivation/réactivation de compte et réinitialisation de mot de passe (§4.2) ; libellé du bouton explicite (« Désactiver le compte ») |
| `Drawer` | Panneau latéral droit (≈ 420 px, pleine hauteur, overlay), en-tête + corps défilant + pied | Prévu pour les détails sans quitter une liste (réservations, clients — lots suivants) |
| `Menu` (menu utilisateur) | Carte `rounded-xl border shadow-theme-lg`, entrées `px-4 py-2 text-sm`, survol `gray-50` | Fermeture au clic extérieur et par Échap ; entrée « Déconnexion » en `error-600` |

### 5.5 Icônes

- `IconBase` : SVG 24×24, `fill="none"`, `stroke="currentColor"`, épaisseur 1,8, tailles 12 à 26 px, comme la référence — **jeu d'icônes interne**, sans dépendance externe.
- Icônes nécessaires au lot 1 : `menu`, `x`, `chevron-down`, `chevron-left`, `chevron-right`, `logout`, `log-in`, `user`, `users`, `shield`, `shield-check`, `lock`, `eye`, `eye-off`, `key`, `check`, `plus`, `edit`, `trash`, `search`, `filter`, `refresh-cw`, `info`, `clock`, `file-text`, `settings`, `concierge-bell` (icône provisoire de l'établissement). Icônes ajoutées au lot 2 : `layout-grid`, `bed`, `broom` (balai), `wrench` (clé à molette), `layers` (en-têtes de catégorie), `tag` (tarifs). Icônes ajoutées avec le thème (DEC-020) : `sun`, `moon`. Icônes ajoutées au lot 3 (DEC-022) : `phone`, `mail`, `calendar`. Icônes ajoutées avec DEC-023 : `more-horizontal`, `ban`, `user-x`. Les autres icônes ne seront ajoutées qu'à l'usage.

## 6. Patterns d'écran (inspirés de la référence)

### 6.1 Plan des chambres — écran du lot 2 (décision DEC-015)

Repris de `RoomMapPage` / `RoomStatusTile` / `StatusLegend` de la référence, adapté aux données réelles (DEC-015 : chaque chambre est identifiée par un **nom** unique, pas par un numéro) :

- **Barre de synthèse** en haut (DEC-018) : une carte (`rounded-2xl border`) avec la **légende à gauche** (`StatusLegend` : points de 12 px + libellé texte, toujours affichée) et les **compteurs à droite** (« Libres : 17 · Occupées : 1 · À nettoyer : 1 · En maintenance : 1 »).
- **Une carte par catégorie** (`rounded-2xl border p-5`) : en-tête `text-sm font-semibold` précédé de l'icône « couches » (`layers`, `text-brand-500`) — « En bas » (Catégorie 1, 10 chambres) et « En haut » (Catégorie 2, 10 chambres) —, sans phrase de description ; tarif de nuit aligné à droite.
- **Grille de tuiles (DEC-017, DEC-018)** : `grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5` (2 colonnes sur téléphone, 5 sur ordinateur). Tuile alignée sur `RoomStatusTile` de la référence : `flex flex-col items-start gap-1 rounded-xl border p-3`, hauteur minimale 64 px (`min-h-16`), **bordure 1 px en teinte 200, fond en teinte 50, texte en teinte 700** de l'état ; **nom en gras** (`text-sm font-bold`, accents et apostrophes respectés : Ouélé, M'Bahiakro, Grand Alépé…), icône de **15 px à droite** (lit : Libre, personnes : Occupée, balai : À nettoyer, clé à molette : En maintenance — DEC-019), **libellé texte de l'état** en 11 px (opacité 80 %) en dessous ; ombre au survol (`shadow-theme-md`), focus visible ; nom accessible « Nom — État ».
- **Quatre états opérationnels du lot 2** (jamais la couleur seule : icône + libellé dans l'infobulle et le panneau, légende à points) : **Libre** `info` (bleu), **Occupée** `success` (vert), **À nettoyer** `warning` (orange), **En maintenance** `error` (rouge) — DEC-019 (corrige l'attribution de DEC-018). Ces couleurs s'appliquent partout : tuiles, légende, compteurs, badge « État actuel » et bouton de l'état courant.
- **Clic sur une tuile** : ouvre une fenêtre (`ModalBase`) rappelant le nom, la catégorie, le tarif de nuit et l'état courant ; changement d'état par boutons icône + libellé, **appliqué en un clic sans confirmation supplémentaire** (deux clics au total depuis la tuile ; action réversible et auditée — DEC-017 ; boutons désactivés sans `rooms.status` ou pour l'état déjà courant) ; le **bouton de l'état courant prend la couleur de cet état** (variante `info`/`success`/`warning`/`error`, DEC-019) au lieu du jaune foncé ; renommage de la chambre **affiché uniquement avec `rooms.manage`** (erreur 422 en français si le nom existe déjà) ; bouton de pied « Fermer la fenêtre », distinct de la croix « Fermer » de l'en-tête.
- **Règle DEC-016** : l'état « Occupée » n'est jamais proposé au choix (il viendra du check-in, lot 4) et une chambre actuellement occupée n'offre aucun changement d'état manuel (options désactivées avec explication).
- **Tarifs par catégorie** (§5.3) : consultables depuis l'écran des chambres (grille Horaire 1h/2h/3h, Repos, Nuit, Séjour 24h pour chaque catégorie).
- **Implémentation : livrée au lot 2** — écran `/app/chambres` (`frontend/src/features/rooms/`), section de navigation « Hôtel → Chambres » (DEC-017).

### 6.3 Clients en cartes, réservations et profil — écrans du lot 3 (DEC-022)

Inspirés de `GuestsPage`/`GuestCard`, `ReservationsPage`/`FilterBar` et de la page de paramètres de la référence, adaptés à nos jetons et à nos données :

- **Clients (`/app/clients`)** : barre de recherche (`rounded-xl border bg-surface p-3`, champ + « Rechercher »), compteur « N clients », **grille de cartes** `grid gap-4 sm:grid-cols-2 xl:grid-cols-3`. Carte (bouton) : `flex w-full items-center gap-4 rounded-2xl border border-bordure bg-surface p-4 shadow-theme-sm transition hover:shadow-theme-md`, `Avatar` à initiales `lg` (56 px), **nom** en gras, ligne secondaire avec icône `phone` + téléphone et icône `bed` + « N réservation(s) », chevron à droite. **Pas de niveaux Gold/Silver.** Clic → fenêtre « Fiche client » (avatar, coordonnées, notes, historique des réservations avec badge de statut, bouton « Modifier »). Pagination en bas.
- **Réservations (`/app/reservations`)** : barre de filtres (recherche référence/client/téléphone, statut, période « Du »/« Au », boutons « Filtrer » et « Réinitialiser ») ; `DataTable` (référence, client, chambre, période compacte, montant estimé ou « À calculer », statut en `Badge` à point, actions) ; sur une réservation **confirmée** : menu « … » (`ActionMenu`) avec « Modifier », « Annuler la réservation » (fenêtre de confirmation avec motif facultatif) et « Marquer non présentée » (`ConfirmDialog`) ; colonnes secondaires (chambre, téléphone, montant estimé) à partir de `xl` et colonne d'actions collante sur téléphone (DEC-023) ; pagination. Statuts : **Confirmée** `info` (bleu), **Arrivée** `success` (vert), **Annulée** `gray`, **Non présentée** `warning` (orange).
- **Formulaire de réservation** (`ModalBase` `lg`) : sections encadrées `rounded-xl border p-3` — **Client** (recherche + liste, bouton « Nouveau client » ouvrant un groupe de création : nom, prénom, téléphone, e-mail → « Créer et sélectionner »), **Dates et heures** (champs `datetime-local` + bouton **« Nuit »** en icône lune : 22:00 le jour choisi ou aujourd'hui → 12:00 le lendemain ; heures modifiables), **Chambre** (seules les chambres `available` de `GET /api/availability` sont proposées ; avertissement de maintenance en encart `warning` ; mention « À calculer » ou montant estimé pour la Nuit), **Notes** (`Textarea`).
- **« Mon profil » (`/app/profil`)** : deux cartes côte à côte (`grid gap-6 xl:grid-cols-2`) — profil (avatar `lg`, nom, identifiant, badges de rôles ; champs **Nom** et **Rôle** désactivés en lecture seule ; **E-mail** et **Téléphone** modifiables ; bouton « Enregistrer le profil ») et mot de passe (mot de passe actuel, nouveau, confirmation ; bouton « Enregistrer le mot de passe »). Bandeau « Changement obligatoire » en première connexion ; écran imposé tant que le mot de passe temporaire n'est pas changé.

### 6.2 États d'écran et retours utilisateur

- **Chargement** : `Skeleton` pour les listes et cartes ; message `role="status"` pour les actions courtes (« Enregistrement… »).
- **Vide** : `EmptyState` avec une action quand elle a du sens (« Créer un utilisateur »).
- **Erreur** : `FormError` près du champ ou de la zone concernée, en français ; pour une erreur réseau/serveur, encart avec bouton « Réessayer » (comme la page « État du système » du lot 0).
- **Succès** : `Toast` (« Compte désactivé », « Permissions enregistrées ») et fermeture de la fenêtre.
- **Actions sensibles** : `ConfirmDialog` puis `Button` en état `loading` ; en cas d'échec, la fenêtre reste ouverte avec le message d'erreur.

## 7. Écrans du lot 1 (maquette fonctionnelle)

Routes : `/connexion` pour la connexion, espace interne sous `/app/...` (décision DEC-014). Le détail des règles (rôles, permissions, audit) est dans DEC-012 et DEC-013.

| Route | Écran | Contenu et actions | Accès |
| --- | --- | --- | --- |
| `/connexion` | Connexion | `AuthShell`, champs Nom d'utilisateur + Mot de passe, erreurs en français, message générique en cas d'échec, limitation des tentatives | Public (redirige vers `/app` si déjà connecté) |
| `/app` | Accueil | Message de bienvenue (nom, rôle(s)), rappel de l'état de la liaison API (`/api/health`), raccourcis vers les écrans autorisés, alerte « mot de passe à changer » le cas échéant | Tout utilisateur connecté |
| `/app/utilisateurs` | Utilisateurs | `DataTable` (colonne Compte regroupant nom, identifiant et e-mail masqué sous `sm`, rôles en badges masqués sous `md`, état Actif/Inactif badge, actions Modifier / Réinitialiser le mot de passe / Désactiver ou Réactiver dans un menu « … », colonne d'actions collante sur téléphone — DEC-023) ; recherche + pagination ; bouton « Nouveau compte » ; fenêtre de création/édition (nom, identifiant, e-mail facultatif, rôles à cocher, mot de passe initial ou réinitialisation) ; activation/désactivation par `ConfirmDialog` | Administrateur uniquement |
| `/app/roles` | Rôles & permissions | Les 6 rôles fixes avec leur libellé ; **matrice de permissions** groupée par module (lignes) × rôles (colonnes), cases à cocher, en-tête de colonnes collant, bouton « Enregistrer » + `ConfirmDialog` rappelant l'impact ; le rôle bar ne propose jamais l'imputation sur chambre (DEC-009) | Administrateur uniquement |
| `/app/audit` | Journal d'audit | `DataTable` paginée : date/heure, utilisateur, action, entité, identifiant ; filtres utilisateur / action / période ; clic sur une ligne → fenêtre de détail (anciennes et nouvelles valeurs) | Administrateur et gérant |
| `/app/profil` | Mon profil | Nom et rôle en **lecture seule** ; e-mail et téléphone **modifiables** (`PATCH /api/profile`) ; **changement du mot de passe** (actuel, nouveau, confirmation ; 10 caractères minimum) sur le même écran ; succès → toast (et retour à l'accueil après changement du mot de passe) ; **écran imposé à la première connexion** ou après réinitialisation par l'administrateur ; l'ancienne route `/app/mot-de-passe` redirige vers `/app/profil` (DEC-022) | Tout utilisateur connecté |
| `/app/systeme` | État du système | Écran du lot 0 déplacé ici (badge « API joignable », détails, bouton « Vérifier à nouveau ») | Administrateur |

**Navigation de la barre latérale** (seuls les écrans livrés sont affichés, sections prêtes pour la suite — décision DEC-014) :

- **Pilotage** : Accueil.
- **Hôtel** : Chambres (lot 2), Réservations et Clients (lot 3) — admin, gérant, réception selon permissions.
- **Administration** : Utilisateurs (admin), Rôles & permissions (admin), Audit (admin, gérant), État du système (admin).
- Pied : Mon profil (menu utilisateur), Déconnexion.
- Les sections Restaurant, Bar, Stocks, Finances, Rapports du §4.1 seront ajoutées à leur lot, sans afficher d'entrée morte.

### 7.1 Écran du lot 2 — Chambres

| Route | Écran | Contenu et actions | Accès |
| --- | --- | --- | --- |
| `/app/chambres` | Chambres | Synthèse par état (Libres, Occupées, À nettoyer, En maintenance — compteurs et légende) ; sections « En bas » et « En haut » avec tarif de nuit ; tuiles des 20 chambres (nom, icône et libellé d'état) ; fenêtre de détail : changement d'état en un clic (sans « Occupée », options désactivées pour une chambre occupée) et renommage si autorisé ; bouton « Tarifs par catégorie » (grille §5.3) | `rooms.view` ; renommage : `rooms.manage` ; changement d'état : `rooms.status` |

### 7.2 Écrans du lot 3

| Route | Écran | Contenu et actions | Accès |
| --- | --- | --- | --- |
| `/app/clients` | Clients | Cartes (initiales, nom, téléphone, nombre de réservations), recherche et pagination ; fiche client avec historique des réservations ; création / modification ; aucun niveau Gold/Silver | `clients.manage` |
| `/app/reservations` | Réservations | Liste filtrable (recherche, statut, période) ; colonnes secondaires (chambre, téléphone, montant estimé) à partir de `xl` ; actions des réservations confirmées (Modifier, Annuler la réservation, Marquer non présentée) dans un menu « … » ; colonne d'actions collante sur téléphone (DEC-023) ; création / modification (bouton « Nuit » 22h → 12h, chambres disponibles seules, client créable dans le formulaire, montant estimé Nuit ou « À calculer ») ; annulation confirmée avec motif facultatif ; non-présentation confirmée | `reservations.manage` |
| `/app/profil` | Mon profil | Nom et rôle en lecture seule, e-mail et téléphone modifiables, changement du mot de passe ; imposé à la première connexion ; `/app/mot-de-passe` redirige vers `/app/profil` | Tout utilisateur connecté |

## 8. Limites et éléments non repris de la référence

- Pas de sélecteur de langue, pas de notifications, pas de recherche globale (le **mode sombre** est disponible depuis DEC-020 : bouton soleil/lune dans l'en-tête, choix mémorisé).
- Pas de page publique de réservation, pas de PWA, pas de graphiques.
- Pas de stores Zustand ni de données fictives importées : les données viennent uniquement de l'API Laravel.
- Les composants listés ci-dessus qui ne servent pas encore (`KpiCard`, `Drawer`) ne seront créés qu'au lot où ils sont utilisés, conformément à la règle « pas de fichiers vides » (§14.3) — le présent document fixe leur apparence pour éviter toute dérive. Les tuiles du plan des chambres ont été créées au lot 2 (`RoomStatusTile`). Les écrans du lot 3 (fiche client, réservation, annulation, profil) utilisent des fenêtres `ModalBase` plutôt qu'un `Drawer`.

## 9. Implémentation prévue (après accord sur ce document)

1. `frontend/src/styles/app.css` : jetons `@theme` (échelles `brand`, `gray`, statuts, alias sémantiques), police Outfit locale (`@font-face` + fichiers `.woff2`), ombres `theme-*`.
2. `frontend/src/components/ui/` : `IconBase`, `Button`, `IconButton`, `Field`/`Input`/`Select`/`PasswordInput`, `Card`, `Badge`, `Avatar`, `PageHeader`, `ModalBase`, `ConfirmDialog`, `DataTable`, `Pagination`, `EmptyState`, `Skeleton`, `Toast`, `Tabs`, `Menu`, `FormError`.
3. `frontend/src/components/layout/` : `AppLayout` (barre latérale + en-tête + contenu + pied), `AuthShell`.
4. `frontend/src/features/` : `auth`, `account`, `users`, `roles`, `audit`, `system` + services API associés.
5. Tests Vitest/RTL par composant et par écran ; tests Feature PHPUnit côté backend pour les règles et permissions.
6. Mise à jour de `docs/RECETTE.md`, `docs/AVANCEMENT.md` et `docs/DESIGN.md` (statut « validé ») après la démonstration du lot 1.

**Statut du document : validé le 26/12/2026 et implémenté au lot 1** (jetons Tailwind, composants, gabarit, écrans `/connexion`, `/app`, `/app/utilisateurs`, `/app/roles`, `/app/audit`, `/app/mot-de-passe`, `/app/systeme`) **puis complété et implémenté au lot 2** pour le plan des chambres et l'écran `/app/chambres` (DEC-015, DEC-016, DEC-017).




