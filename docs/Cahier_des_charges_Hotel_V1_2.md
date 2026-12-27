# Cahier des charges — Logiciel intégré de gestion d'hôtel, restaurant et bar

**Établissement :** KLAMMAN Hôtel *(nom officiel confirmé — DEC-006, 27/12/2026)*  
**Version :** 1.2 (version de démarrage de la V1) — 26 décembre 2026  
**Statut :** Décisions métier communiquées comme validées oralement ; autres points encore à confirmer  
**Destinataire :** Développeur chargé de la réalisation avec un agent IA (Cursor, Antigravity, Claude Code, DeepSeek ou équivalent).

---

## Objet du document

Ce cahier des charges décrit une application web interne destinée à centraliser la gestion d'un établissement comprenant un hôtel, un restaurant et un bar.

Il sert de référence commune au propriétaire, au développeur et aux agents IA utilisés pendant la réalisation. Il décrit le périmètre fonctionnel, les utilisateurs, les parcours métier, les règles de gestion, les données principales, l'architecture technique, les API, les tests et le découpage en lots.

Le développement doit être progressif. Chaque lot doit produire une application exécutable, des tests automatisés, une documentation mise à jour et une démonstration vérifiable.

> **Règle de lecture importante :** les informations confirmées par le propriétaire sont présentées comme des exigences. Les informations encore inconnues sont marquées **À CONFIRMER**. Un agent IA ne doit jamais transformer une hypothèse en règle métier sans validation explicite.

## Démarrage : ce qui peut commencer maintenant

| Travail | Situation |
| --- | --- |
| Lots 0 à 2 (initialisation, comptes, chambres) | Peuvent commencer. Les numéros réels des chambres (Q01) sont saisis avant la mise en service. |
| Clients, réservations, séjours | Peuvent commencer. |
| Tarifs 1h, 2h, 3h et 24h | Peuvent être développés pour un séjour de 24h au plus. |
| Formules « Repos » et « Nuit », dépassement au-delà de 24h | Attendre les réponses à Q02, Q03 et Q20 avant d'automatiser le calcul. |
| FNE | S'inscrire sur la plateforme de test dès le début : la mise en production exige la validation de la DGI (section 9.8). |

## 1. Décision et périmètre

### 1.1 Objectif général

Développer une application web centralisée, en français, pour remplacer la gestion manuelle de l'établissement (cahiers, notes et calculs manuels).

L'application doit permettre au gérant de suivre les trois activités depuis un même système :

- Hôtel : chambres, disponibilités, réservations, séjours, arrivées et départs.
- Restaurant : tables, plats, commandes, préparation et encaissements.
- Bar : boissons, commandes, ventes et stocks.
- Gestion transversale : clients, employés et utilisateurs, stocks, achats, factures, paiements, caisses, dépenses, rapports et journal d'audit.

Les trois activités doivent partager les informations nécessaires, sans mélanger leurs résultats financiers. Le gérant doit pouvoir consulter les recettes de l'hôtel, du restaurant et du bar séparément, ainsi qu'une vue consolidée.

### 1.2 Stack technique imposée

| Composant | Choix |
| --- | --- |
| Frontend | React |
| Outil de build frontend | Vite |
| Backend | Laravel |
| API | API REST JSON Laravel |
| Authentification SPA | Laravel Sanctum |
| Base de données | MySQL |
| Langage frontend | JavaScript ou TypeScript — **À CONFIRMER** |
| Styles | Tailwind CSS — proposition |
| Routage frontend | React Router — proposition |
| Gestion d'état | Context API ou Zustand — à choisir selon les besoins |
| Tests backend | PHPUnit / tests Laravel |
| Tests frontend | Vitest et React Testing Library |
| Gestion de versions | Git |
| Dépôt distant | GitHub ou autre — **À CONFIRMER** |

Le frontend React consomme l'API Laravel. Les règles métier, les calculs, les contrôles d'accès et les écritures financières sont toujours exécutés côté backend. Le frontend ne doit jamais être considéré comme une barrière de sécurité.

### 1.3 Fonctions comprises dans la V1

1. Authentification et gestion des comptes internes.
2. Rôles et permissions.
3. Tableau de bord général et indicateurs par activité.
4. Gestion des catégories et des 20 chambres.
5. Gestion des tarifs hôteliers horaires et à la nuit, selon une grille validée.
6. Gestion des clients.
7. Gestion des réservations, annulations et modifications.
8. Gestion des séjours, check-in, prolongation et check-out.
9. Gestion des 7 tables du restaurant.
10. Gestion des catégories de plats, menus et commandes restaurant.
11. Suivi de l'état de préparation en cuisine.
12. Gestion des boissons et commandes du bar.
13. Gestion des stocks de boissons, ingrédients et autres articles nécessaires, par suivi direct des quantités sans nomenclature de recettes.
14. Enregistrement des mouvements de stock et des achats.
15. Gestion des fournisseurs.
16. Facturation et paiements.
17. Possibilité de régler séparément une consommation ou de l'ajouter à la facture d'un client hébergé.
18. Gestion des caisses et des dépenses.
19. Rapports journaliers et statistiques mensuelles.
20. Journal des opérations sensibles.
21. Sauvegarde et restauration documentées.
22. Certification des factures par l'API FNE de la DGI (section 9.8).

### 1.4 Fonctions exclues de la V1

Sauf décision contraire du propriétaire, les fonctions suivantes ne sont pas incluses dans la première version :

- Gestion multi-établissements.
- Application mobile native.
- Réservation publique en ligne.
- Intégration avec Booking.com, Expedia ou d'autres plateformes de réservation.
- Comptabilité générale complète et déclarations fiscales.
- Gestion complète des salaires et ressources humaines.
- Programme de fidélité et promotions automatisées.
- Envoi automatique de SMS ou de messages WhatsApp.
- Intégration à un terminal de paiement spécifique non encore choisi.
- Déduction automatique du stock d'ingrédients selon des recettes de cuisine : la V1 suit les quantités de produits sans nomenclature de recettes.

Ces fonctions pourront être étudiées dans une V2.

### 1.5 Informations de dimensionnement connues

| Paramètre | Information disponible |
| --- | --- |
| Établissement | Un seul établissement |
| Chambres | 20 |
| Catégories de chambres | 2 |
| Climatisation | Toutes les chambres sont climatisées |
| Tarif de nuit catégorie 1 | 10 000 FCFA |
| Tarif de nuit catégorie 2 | 15 000 FCFA |
| Tables du restaurant | 7 |
| Bar | Un bar |
| Personnel | 6 employés au total selon les informations recueillies |
| Composition connue | 1 réceptionniste et 5 serveurs ; les responsables bar et cuisine font partie de ces 6 personnes |
| Devise | Franc CFA (FCFA / XOF) |
| Langue de l'interface | Français |
| Fuseau horaire métier | Africa/Abidjan |

Le nombre de comptes utilisateurs, le nombre de connexions simultanées, la capacité du serveur et la stratégie de déploiement restent **À CONFIRMER**.

### 1.6 Déploiement et fonctionnement hors ligne

Le mode de déploiement n'est pas encore décidé. Deux scénarios devront être comparés avant la mise en production :

- Application hébergée sur un serveur/VPS et accessible via Internet.
- Application installée sur un serveur local dans l'établissement, accessible depuis le réseau local.

Le choix doit tenir compte de la qualité de la connexion Internet, de l'accès depuis plusieurs postes, de la sécurité, du coût et des sauvegardes.

**Ne pas promettre un fonctionnement hors ligne complet dans la V1** tant qu'une véritable stratégie de synchronisation et de gestion des conflits n'a pas été conçue. Si le serveur est local, les postes du réseau local pourront continuer à utiliser l'application sans accès Internet, mais cela doit être confirmé par un test sur l'installation réelle.

## 2. Utilisateurs, responsabilités et permissions

### 2.1 Profils fonctionnels

Les profils ci-dessous décrivent des responsabilités applicatives. Une même personne peut cumuler plusieurs responsabilités.

| Profil | Responsabilités principales |
| --- | --- |
| Administrateur | Paramètres techniques, comptes, rôles, permissions et configuration générale |
| Gérant / propriétaire | Supervision générale, finances, achats, stocks, rapports et contrôle |
| Réceptionniste | Clients, chambres, réservations, séjours, check-in, check-out et facturation hôtelière |
| Serveur | Commandes restaurant, service, encaissements et opérations autorisées |
| Responsable bar | Gestion des ventes du bar, boissons et suivi du stock du bar |
| Responsable cuisine | Consultation et mise à jour de l'état des commandes à préparer |

Les intitulés définitifs des fonctions et les personnes qui les exercent doivent être confirmés avec le gérant.

### 2.2 Principe de gestion des comptes

- Aucun visiteur ne peut créer librement un compte interne.
- Un administrateur autorisé crée, modifie, désactive et réactive les comptes.
- Chaque utilisateur possède un identifiant de connexion personnel.
- Les mots de passe sont stockés sous forme hachée.
- Un compte désactivé ne peut plus ouvrir de session.
- Les actions sensibles sont attribuées à l'utilisateur connecté.
- Les responsabilités cumulées sont possibles : un employé peut avoir plusieurs rôles ou permissions.

### 2.3 Matrice initiale des permissions

Cette matrice est une proposition de départ à faire valider. Les permissions doivent être vérifiées côté Laravel, et pas seulement en masquant les boutons dans React.

| Action | Admin | Gérant | Réception | Serveur | Resp. bar | Resp. cuisine |
| --- | --- | --- | --- | --- | --- | --- |
| Consulter les chambres | Oui | Oui | Oui | Non | Non | Non |
| Créer/modifier une réservation | Oui | Oui | Oui | Non | Non | Non |
| Effectuer check-in / check-out | Oui | Oui | Oui | Non | Non | Non |
| Modifier les tarifs | Oui | Oui | Non | Non | Non | Non |
| Gérer les clients | Oui | Oui | Oui | Selon besoin | Selon besoin | Non |
| Créer une commande restaurant | Oui | Oui | Non | Oui | Non | Non |
| Mettre à jour la préparation cuisine | Oui | Oui | Non | Non | Non | Oui |
| Enregistrer une vente bar | Oui | Oui | Non | Oui | Oui | Non |
| Imputer une consommation à une chambre | Oui | Oui | Selon autorisation | Selon autorisation | Non | Non |
| Encaisser un paiement | Oui | Oui | Oui | Oui | Oui | Non |
| Gérer les stocks | Oui | Oui | Non | Selon autorisation | Oui pour le bar | Selon autorisation |
| Enregistrer un achat | Oui | Oui | Non | Non | Non | Non |
| Enregistrer une dépense | Oui | Oui | Non | Non | Non | Non |
| Consulter les rapports financiers | Oui | Oui | Non | Non | Non | Non |
| Gérer les utilisateurs | Oui | Non ou limité | Non | Non | Non | Non |
| Consulter le journal d'audit | Oui | Oui | Non | Non | Non | Non |

La matrice doit être ajustée après validation du fonctionnement réel de l'établissement. Les droits doivent être granulaires (ex. `reservation.create`, `invoice.cancel`, `cash_session.close`) plutôt que codés uniquement à partir du nom du rôle.

**Précision (RG018, DEC-009) :** l'imputation d'une consommation sur une chambre ou un séjour est réservée aux profils habilités du restaurant et de la réception ; **aucun profil du bar** n'en dispose. Voir §7.4 et `docs/DECISIONS.md`.

## 3. Parcours métier de référence

### 3.1 Mise en route

1. L'administrateur se connecte.
2. Il vérifie les informations de l'établissement.
3. Il vérifie les catégories de chambres et les tarifs validés.
4. Il vérifie les produits, les plats, les boissons et les stocks initiaux.
5. Il vérifie les comptes et permissions du personnel.
6. Le gérant vérifie que les caisses et les paramètres nécessaires sont prêts.

Les mots de passe, clés et paramètres secrets restent sur le serveur. Ils ne doivent jamais être enregistrés dans le code source ou dans le frontend.

### 3.2 Arrivée d'un client sans réservation

1. Le réceptionniste consulte la disponibilité des chambres.
2. Il sélectionne une chambre disponible.
3. Il recherche le client ou crée sa fiche.
4. Il choisit le mode de tarification applicable.
5. Il confirme les conditions du séjour et le montant ou tarif de référence.
6. Il valide le check-in.
7. Le système crée le séjour et enregistre l'utilisateur responsable.
8. La chambre devient occupée pour la période concernée.

Les tarifs horaires et leurs règles de calcul doivent être validés avant d'automatiser le calcul final.

### 3.3 Arrivée d'un client avec réservation

1. Le réceptionniste recherche la réservation.
2. Il vérifie le client, la chambre et les dates prévues.
3. Il confirme que la chambre est disponible et prête.
4. Il enregistre l'arrivée.
5. La réservation passe à l'état correspondant à une arrivée effectuée.
6. Le séjour est créé et lié à la réservation.

Une réservation peut être annulée. Un acompte n'est pas obligatoire selon le fonctionnement communiqué. Les règles de délai d'annulation et de non-présentation restent à définir.

### 3.4 Prolongation d'un séjour

1. Le réceptionniste recherche le séjour en cours.
2. Il vérifie la disponibilité de la chambre pour la nouvelle période.
3. Il présente au client le coût supplémentaire selon la grille tarifaire validée.
4. Il enregistre la prolongation.
5. Le système conserve l'historique de l'ancienne et de la nouvelle date prévue.

Une prolongation n'est autorisée que si aucune réservation ou occupation incompatible ne bloque la chambre.

### 3.5 Commande au restaurant

1. Le serveur sélectionne une table ou identifie un client.
2. Il crée une commande.
3. Il ajoute un ou plusieurs plats et leurs quantités.
4. Il valide et transmet la commande à la cuisine.
5. Le responsable cuisine consulte la file des commandes.
6. Il met à jour l'état de préparation.
7. Le serveur est informé que la commande est prête.
8. Après le repas, le serveur présente l'addition et encaisse ou impute la consommation à un séjour autorisé.

Le prix appliqué à chaque ligne doit être conservé au moment de la validation de la commande. Une modification ultérieure du prix du plat ne doit pas changer une commande déjà validée.

### 3.6 Vente au bar

1. Le serveur ou le responsable bar sélectionne une ou plusieurs boissons.
2. Il indique les quantités.
3. Le système calcule le montant de la vente.
4. Le paiement est enregistré selon le mode autorisé.
5. Le stock est mis à jour et le mouvement correspondant est historisé.
6. La vente du bar doit être réglée immédiatement : aucune vente à crédit et aucune imputation sur la facture d'une chambre.

**Règle validée : le bar ne vend pas à crédit.** Une vente doit être réglée au moment de l'opération. Le bar ne permet pas de reporter une consommation sur la facture d'un séjour hôtelier.

### 3.7 Facturation d'un client hébergé

Deux modes doivent être possibles :

- **Paiement séparé :** le client règle sa consommation de restaurant ou de bar indépendamment de sa facture d'hôtel.
- **Facturation centralisée :** une consommation autorisée est ajoutée à la facture du séjour du client identifié ; le règlement peut être effectué avec le reste de la facture au départ.

Le système doit empêcher qu'une même commande soit facturée deux fois.

### 3.8 Départ du client

1. Le réceptionniste ouvre le séjour.
2. Il vérifie les consommations imputées.
3. Il consulte le détail de la facture.
4. Il enregistre un ou plusieurs paiements.
5. Il confirme le départ.
6. Le séjour est clôturé.
7. La chambre passe dans un état opérationnel à traiter (par exemple nettoyage), sans être déclarée disponible avant validation.

**Règle validée : le check-out est bloqué tant que la facture du séjour n'est pas entièrement soldée.** Le système conserve le séjour et la facture ouverts, affiche le solde restant et empêche leur clôture. Le client reste identifié comme étant encore présent dans le système jusqu'au règlement complet. Aucun mécanisme de dérogation ne doit être ajouté sans nouvelle validation.

### 3.9 Clôture de caisse

1. L'utilisateur autorisé ouvre une session de caisse.
2. Les encaissements de cette session y sont rattachés.
3. En fin de service, il consulte le total théorique.
4. Il saisit le montant réellement compté.
5. Le système calcule l'écart.
6. Une justification est demandée si un écart existe.
7. La session est clôturée et son historique devient consultable par le gérant.

**Règle validée : une caisse est affectée à chaque poste** (réception/hôtel, restaurant et bar). Chaque caisse possède ses propres sessions d'ouverture et de clôture. Le gérant dispose d'une vue de consolidation regroupant les résultats des différentes caisses, sans fusionner leurs historiques.

## 4. Écrans et comportement de l'interface

L'application React doit proposer une interface en français, claire et adaptée à des utilisateurs qui ne sont pas nécessairement informaticiens.

### 4.1 Navigation principale proposée

| Écran | Contenu et actions |
| --- | --- |
| Connexion | Identifiant, mot de passe, erreurs de connexion |
| Tableau de bord | Résumé des activités et indicateurs autorisés |
| Chambres | Grille des 20 chambres, état opérationnel et disponibilité |
| Réservations | Liste, recherche, création, modification et annulation |
| Séjours | Séjours en cours, check-in, prolongation et check-out |
| Clients | Recherche, fiche client et historique |
| Restaurant - Salle | Vue des 7 tables et commandes associées |
| Restaurant - Commandes | Création, lignes, validation et suivi |
| Cuisine | Commandes à préparer et états de préparation |
| Bar - Ventes | Sélection des boissons, commande et encaissement |
| Bar - Stocks | Boissons, quantités et alertes |
| Produits et menus | Catégories, plats, boissons, prix et disponibilité |
| Stocks | Articles, quantités, mouvements et seuils |
| Fournisseurs | Fiches fournisseurs |
| Achats | Enregistrement et validation des achats |
| Factures | Détail, lignes, paiements et statut |
| Caisses | Sessions, mouvements et clôtures |
| Dépenses | Saisie, catégories et historique |
| Rapports | Résultats journaliers et statistiques mensuelles |
| Utilisateurs | Comptes, rôles et permissions |
| Paramètres | Informations de l'établissement et paramètres métier |
| Audit | Historique des opérations sensibles |

### 4.2 Comportement général

- Prévoir les états chargement, vide, succès et erreur.
- Afficher les erreurs en français, près du champ concerné.
- Demander confirmation avant une action irréversible ou financièrement sensible.
- Ne pas utiliser uniquement la couleur pour distinguer les états.
- Prévoir une pagination des listes.
- Prévoir une recherche par nom, numéro de chambre, numéro de facture ou référence utile.
- Adapter l'interface aux ordinateurs et aux tablettes utilisées par les serveurs.
- Protéger les actions contre les doubles clics et les soumissions répétées.
- Rafraîchir les écrans opérationnels lorsque cela est nécessaire ; la fréquence et le mécanisme seront décidés pendant la conception technique.

## 5. Gestion hôtelière

### 5.1 Chambres et catégories

L'établissement dispose de 20 chambres réparties en deux catégories.

| Catégorie | Description connue | Tarif de référence à la nuit |
| --- | --- | ---: |
| Catégorie 1 | Chambres situées en bas | 10 000 FCFA |
| Catégorie 2 | Chambres situées en haut | 15 000 FCFA |

Toutes les chambres sont climatisées.

Chaque chambre doit posséder au minimum :
- Un identifiant interne.
- Un numéro unique.
- Une catégorie.
- Un étage ou une zone.
- Un état opérationnel.
- Une indication active/inactive.

La liste réelle des numéros de chambres et leur répartition exacte par catégorie doivent être fournies par le gérant.

### 5.2 États et disponibilité

Il faut distinguer deux notions :

**Disponibilité calculée :**
- Disponible sur la période recherchée.
- Réservée sur la période recherchée.
- Occupée sur la période actuelle.

**État opérationnel :**
- Prête.
- À nettoyer.
- En nettoyage.
- En maintenance.
- Hors service.

L'état « occupée » ne doit pas être géré uniquement comme une valeur saisie manuellement : il doit être cohérent avec les séjours actifs. Le système doit empêcher deux séjours incompatibles sur la même chambre.

### 5.3 Grille tarifaire validée

La grille tarifaire ci-dessous a été communiquée comme **validée oralement**. Elle constitue la référence initiale de calcul des séjours. Les montants sont exprimés en FCFA.

**Catégorie 1 — Chambres d'en bas**

| Formule | Durée | Prix |
| --- | --- | ---: |
| Horaire 1h | 1h | 3 000 FCFA |
| Horaire 2h | 2h | 5 000 FCFA |
| Horaire 3h | 3h | 8 000 FCFA |
| Repos | 1 journée | 10 000 FCFA |
| Nuit | Nuit | 10 000 FCFA |
| Séjour | 24h | 15 000 FCFA |

**Catégorie 2 — Chambres d'en haut**

| Formule | Durée | Prix |
| --- | --- | ---: |
| Horaire 1h | 1h | 5 000 FCFA |
| Horaire 2h | 2h | 10 000 FCFA |
| Horaire 3h | 3h | 15 000 FCFA |
| Repos | 1 journée | 15 000 FCFA |
| Nuit | Nuit | 15 000 FCFA |
| Séjour | 24h | 20 000 FCFA |

Les heures de début et de fin de « Repos » et de « Nuit » restent **À CONFIRMER** (Q02, Q03). Elles seront des paramètres modifiables par le gérant, sans valeur supposée dans le code.

#### Règle de bascule automatique — Option C

La règle validée est la **bascule automatique vers le niveau tarifaire supérieur le plus proche** lorsque la durée du séjour dépasse la formule en cours. Le système doit comparer les formules applicables et retenir le niveau supérieur prévu par la grille, sans additionner mécaniquement des heures si une formule supérieure est plus avantageuse pour le client.

Exemple validé pour la catégorie 1 : lorsque le client dépasse 3 heures, le système bascule sur la formule « Repos » à 10 000 FCFA, plutôt que de facturer 3 heures (8 000 FCFA) puis une heure supplémentaire (3 000 FCFA), soit 11 000 FCFA.

Le moteur tarifaire doit conserver la formule initiale, la durée réellement constatée, la formule de bascule appliquée et le montant final afin que le calcul soit explicable et auditable. Les changements de tarif ne doivent pas recalculer rétroactivement les séjours déjà facturés.

#### Règle du séjour 24h

Un séjour de 24 heures commence à l'heure réelle d'arrivée du client. L'échéance des 24 heures est calculée à partir de cet horodatage, et non à partir d'une heure fixe de la journée.

Exemple : pour une arrivée à 14h30, l'échéance des 24 heures est le lendemain à 14h30.

Les formules « Repos (1 journée) » et « Nuit » conservent les libellés et montants ci-dessus. Toute règle horaire complémentaire qui ne figure pas dans cette grille ne doit pas être inventée par l'agent IA ; elle devra faire l'objet d'une décision métier distincte si elle est nécessaire à l'implémentation.

### 5.4 Clients

Une fiche client doit pouvoir contenir :
- Nom et prénom.
- Téléphone.
- Email facultatif.
- Adresse facultative.
- Type et numéro de pièce d'identité si le gérant confirme que ces données sont nécessaires.
- Notes internes.
- Date de création.

Le système doit conserver l'historique des réservations, séjours, factures et paiements associés au client.

Les données personnelles doivent être accessibles uniquement aux utilisateurs autorisés.

### 5.5 Réservations

Le système doit permettre :
- De créer une réservation à l'avance.
- De rechercher les chambres disponibles sur une période.
- D'associer un client à la réservation.
- De définir les dates prévues d'arrivée et de départ.
- De consulter le tarif estimé.
- De modifier une réservation.
- D'annuler une réservation.
- De retrouver l'historique des changements.

Le paiement à l'arrivée est le fonctionnement communiqué. Un acompte n'est pas obligatoire.

**À CONFIRMER :**
- Une réservation peut-elle porter sur plusieurs chambres ?
- Une réservation peut-elle être déplacée vers une autre chambre ?
- Quel délai d'annulation est appliqué ?
- Que faire en cas de client qui ne se présente pas ?
- Une réservation bloque-t-elle automatiquement la chambre dès sa création ou seulement après confirmation ?

### 5.6 Séjours, arrivée et départ

Le système doit gérer :
- L'arrivée avec réservation.
- L'arrivée sans réservation.
- La chambre attribuée.
- La date et l'heure réelles d'arrivée.
- La date de départ prévue.
- La date et l'heure réelles de départ.
- Le type de tarif appliqué.
- Le montant appliqué.
- Les prolongations.
- L'état du séjour.

Une prolongation doit vérifier la disponibilité future de la chambre avant validation.

**Règle validée : le changement de chambre pendant un séjour n'est pas autorisé.** Le séjour conserve la chambre attribuée lors du check-in jusqu'au départ.

## 6. Gestion du restaurant

### 6.1 Tables

Le restaurant possède 7 tables.

Chaque table doit avoir :
- Un numéro.
- Une capacité, si le gérant la fournit.
- Une zone ou un emplacement, si nécessaire.
- Un état d'occupation.
- Un état actif/inactif.

Le nombre de tables propres au bar et leur éventuel partage avec le restaurant sont **À CONFIRMER**. Ne pas réutiliser automatiquement les 7 tables du restaurant pour le bar dans le modèle de données.

### 6.2 Catégories et plats

Le gérant ou l'utilisateur autorisé doit pouvoir :
- Créer et modifier des catégories de plats.
- Ajouter un plat.
- Définir son nom et sa description.
- Définir son prix de vente.
- Activer ou désactiver sa disponibilité.
- Consulter les plats disponibles lors de la prise de commande.

Un plat indisponible ne doit pas pouvoir être ajouté à une nouvelle commande.

### 6.3 Commandes

Le serveur doit pouvoir :
1. Sélectionner une table ou identifier un client extérieur.
2. Créer une commande.
3. Ajouter plusieurs plats.
4. Modifier les quantités avant validation selon les règles retenues.
5. Valider et transmettre la commande en cuisine.
6. Suivre l'état de la commande.
7. Présenter l'addition.
8. Enregistrer le paiement ou demander une imputation autorisée sur une facture de séjour.

Chaque ligne conserve le prix unitaire appliqué au moment de la validation. Une modification du prix du plat ne modifie pas les commandes antérieures.

### 6.4 Cuisine

Le responsable cuisine doit disposer d'un écran qui présente les commandes à préparer.

États proposés :
- En attente.
- En préparation.
- Prête.
- Servie.
- Annulée.

Le passage d'un état à un autre doit être contrôlé. Une commande annulée ou déjà servie ne doit pas être modifiée comme une commande en attente sans procédure spécifique et traçable.

La préparation est décrite comme immédiate selon les informations recueillies ; le détail des étapes et les éventuels tickets cuisine restent à confirmer.

### 6.5 Clients extérieurs et clients hébergés

Le restaurant accepte les clients extérieurs.

Le système doit distinguer :
- Une commande consommée par un client extérieur.
- Une commande consommée par un client hébergé.
- Une commande payée directement.
- Une commande imputée à une facture hôtelière, si les conditions d'identification sont respectées.

Le paiement après le repas est le fonctionnement communiqué. Les modes de paiement acceptés doivent être confirmés.

## 7. Gestion du bar

### 7.1 Catalogue des boissons

Le système doit permettre de gérer :
- Les catégories de boissons.
- Le nom de chaque boisson.
- Le prix de vente.
- La disponibilité.
- L'article de stock correspondant.
- L'unité de gestion.
- Le seuil d'alerte.

### 7.2 Commandes et ventes

Le personnel autorisé doit pouvoir :
- Enregistrer une commande de bar.
- Ajouter plusieurs boissons.
- Définir les quantités.
- Calculer le montant.
- Enregistrer le paiement.
- Associer la vente à un client ou à une table si cette notion est retenue.

**Règle validée (RG018, DEC-009) : le bar ne peut jamais imputer une consommation sur un séjour ni sur une chambre.** L'écran de vente du bar ne propose aucune option « mettre sur la chambre » ou « payer au départ ». L'interdiction s'applique à tous les profils, y compris le responsable bar et le serveur (§7.4, §9.2).

**Règle validée : aucune vente à crédit au bar.** La vente doit être réglée au moment de l'opération. Les moyens de paiement acceptés restent ceux qui seront configurés pour l'établissement ; l'interdiction du crédit ne signifie pas à elle seule que le paiement doit être exclusivement en espèces.

### 7.3 Stock du bar

Chaque vente validée doit produire un mouvement de sortie de stock pour les boissons suivies en stock.

Le système doit :
- Vérifier la quantité disponible avant la validation.
- Empêcher une sortie supérieure au stock disponible, sauf procédure d'ajustement autorisée.
- Enregistrer la quantité sortie, la date, l'utilisateur et la référence de vente.
- Mettre à jour les quantités affichées.
- Alerter lorsque le stock atteint le seuil défini.

### 7.4 Interdiction de crédit et d'imputation sur chambre

Les ventes du bar sont réglées immédiatement. Elles ne peuvent pas être laissées en attente de paiement ni ajoutées à la facture d'un séjour hôtelier. L'écran de vente du bar ne doit donc pas proposer d'option « mettre sur la chambre » ou « payer au départ ».

Cette règle est propre au bar. Elle ne supprime pas la possibilité, prévue pour le restaurant, d'imputer une commande autorisée à la facture d'un client hébergé.

## 8. Gestion des stocks et approvisionnements

### 8.1 Articles de stock

Un article de stock peut représenter :
- Une boisson.
- Un ingrédient de cuisine.
- Un consommable.
- Un autre article suivi par le gérant.

Chaque article possède au minimum :
- Un code ou une référence.
- Un libellé.
- Un type.
- Une unité de mesure.
- Une quantité disponible.
- Un seuil d'alerte.
- Un prix d'achat ou une information de coût si disponible.
- Un état actif/inactif.

Les unités réellement utilisées doivent être définies (unité, bouteille, carton, kilogramme, gramme, litre, etc.).

### 8.2 Mouvements de stock

Les mouvements proposés sont :
- Entrée.
- Sortie.
- Perte ou casse.
- Ajustement d'inventaire.

Chaque mouvement doit conserver :
- L'article concerné.
- La quantité.
- Le type de mouvement.
- La date.
- L'utilisateur responsable.
- Le motif.
- La référence éventuelle à une vente, un achat ou un inventaire.

Un mouvement historique ne doit pas être supprimé silencieusement. Une correction doit créer une opération compensatrice ou un ajustement tracé.

### 8.3 Suivi des ingrédients sans gestion des recettes

**Règle validée : le gérant souhaite suivre les quantités de produits en stock, sans gestion des ingrédients par recette.**

En conséquence :
- Chaque ingrédient ou produit suivi est un article de stock indépendant.
- Le gérant ou un utilisateur autorisé enregistre les entrées, sorties, pertes et corrections de quantité.
- Le système affiche la quantité disponible et le seuil d'alerte, si celui-ci est renseigné.
- La validation d'une commande de plat ne déclenche pas de déduction automatique d'ingrédients.
- Aucune fiche recette, nomenclature de plat ou quantité théorique par portion n'est requise dans la V1.

Les mouvements de stock restent historisés avec leur date, leur quantité, leur motif et l'utilisateur responsable.

### 8.4 Fournisseurs et achats

Le système doit permettre :
- D'enregistrer un fournisseur.
- De modifier ses coordonnées.
- D'enregistrer un achat.
- D'ajouter plusieurs lignes d'articles à un achat.
- De saisir les quantités et prix d'achat.
- De valider l'achat.
- De générer les mouvements d'entrée de stock correspondants.

Un achat validé ne doit pas générer deux fois les mêmes entrées de stock en cas de double clic ou de nouvelle tentative.

## 9. Facturation, paiements et finances

### 9.1 Principes de facturation

La facturation doit permettre de gérer :
- Les prestations d'hébergement.
- Les commandes du restaurant.
- Les ventes du bar.
- Les factures séparées.
- Les factures centralisées pour un client hébergé.

Chaque facture possède un numéro unique, une date, un client ou une désignation de client, des lignes, un montant total, les paiements associés et un statut.

Les prix appliqués à une prestation ou à une commande doivent être conservés dans l'historique. Une modification du catalogue ne doit pas modifier une facture déjà émise.

### 9.2 Deux modes de règlement

**Mode A — Paiement séparé**

La consommation du restaurant ou du bar est réglée séparément de l'hébergement.

**Mode B — Facturation centralisée**

Une commande autorisée du restaurant peut être ajoutée à la facture du séjour d'un client hébergé. **Les ventes du bar sont exclues de la facturation centralisée**, car elles ne sont pas vendues à crédit.

Le système doit garantir qu'une commande ne soit rattachée qu'une seule fois à une facture ou à un règlement.

### 9.3 Paiements

Modes de paiement à prévoir, sous réserve de confirmation :
- Espèces.
- Mobile Money.
- Carte bancaire.
- Autre moyen paramétrable.

Le système doit conserver :
- Le montant payé.
- La date et l'heure.
- Le mode de paiement.
- La référence éventuelle.
- L'utilisateur qui a encaissé.
- La caisse et la session de caisse du poste ayant reçu le paiement.

Les paiements partiels peuvent être enregistrés pour une facture hôtelière ou restaurant lorsque le parcours le permet. Le solde restant est calculé à partir des paiements enregistrés et ne peut pas être saisi librement. Une facture de séjour reste ouverte et le check-out reste bloqué tant que le solde n'est pas nul.

### 9.4 Statuts des factures

Statuts proposés :
- Brouillon.
- Ouverte.
- Partiellement payée.
- Soldée.
- Annulée par procédure tracée.

Une facture financièrement validée ne doit pas être supprimée. Une annulation ou correction doit laisser une trace et conserver l'historique.

### 9.5 Caisses

**Organisation validée : une caisse par poste**, avec une session propre à chaque caisse :
- Caisse réception / hôtel.
- Caisse restaurant.
- Caisse bar.

Chaque poste ouvre et clôture sa propre session. Les paiements et mouvements sont rattachés à la session concernée. Le gérant dispose d'un écran de consolidation qui additionne les résultats des trois caisses sur une période donnée, tout en permettant de consulter séparément chaque poste.

La consolidation est un regroupement de consultation et de rapport : elle ne doit pas fusionner ni effacer les mouvements et historiques propres à chaque caisse.

Pour chaque session de caisse, prévoir si applicable :
- Utilisateur responsable.
- Date et heure d'ouverture.
- Fond initial.
- Encaissements.
- Décaissements autorisés.
- Solde théorique.
- Montant réel compté.
- Écart.
- Justification de l'écart.
- Date et heure de clôture.

### 9.6 Dépenses

Le gérant doit pouvoir enregistrer les dépenses de l'établissement.

Chaque dépense contient :
- Un libellé.
- Une catégorie.
- Un montant.
- Une date.
- Un mode de paiement éventuel.
- Un utilisateur responsable.
- Un justificatif facultatif.
- Une caisse associée si la dépense provient d'une caisse.

Les catégories initiales peuvent comprendre achats, boissons, alimentation, eau, électricité, entretien, maintenance et autres charges. La liste définitive doit être validée.

### 9.7 Indicateurs financiers

Le système doit distinguer clairement :
- Chiffre d'affaires enregistré.
- Encaissements réellement reçus.
- Paiements en attente ou créances.
- Dépenses enregistrées.
- Résultat estimatif calculé à partir des données disponibles.

Ne pas afficher un « bénéfice net » comme une valeur comptable certifiée si toutes les charges ne sont pas enregistrées. Le tableau de bord doit expliquer les bases de calcul.

### 9.8 Facture normalisée électronique (FNE)

Source : DGI, « Procédure d'interfaçage des entreprises par API », mai 2025 (https://www.fne.dgi.gouv.ci/documents/FNE-procedureapi.pdf). Vérifier la version en vigueur et les spécifications à jour auprès de la DGI avant de développer.

**Procédure**
1. Inscrire l'entreprise sur la plateforme de test (http://54.247.95.108).
2. Développer et tester avec des données fictives (l'adresse de test publiée est en HTTP).
3. Envoyer les spécimens (factures FNE et factures du logiciel) à support.fne@dgi.gouv.ci.
4. Après validation, la DGI transmet l'URL de production et donne accès à la clé API.

**API**

| Besoin | Appel |
| --- | --- |
| Certifier une facture de vente | `POST {url}/external/invoices/sign` avec `invoiceType = sale` |
| Émettre un avoir | `POST {url}/external/invoices/{id}/refund` |

Authentification : en-tête `Authorization: Bearer <clé API>`. Format JSON.

**Données à envoyer** (champs principaux) : `invoiceType`, `paymentMethod` (`cash`, `card`, `check`, `mobile-money`, `transfer`, `deferred`), `template` (`B2C`, `B2B`, `B2G`, `B2F`), `isRne` (et `rne` si vrai), `clientCompanyName`, `clientPhone`, `clientEmail`, `pointOfSale`, `establishment`, `items` (`description`, `quantity`, `amount` = **prix unitaire HT**, `taxes` : `TVA`, `TVAB`, `TVAC`, `TVAD`). `clientNcc` est obligatoire en B2B.

**Données à conserver** : référence FNE, lien de vérification (à imprimer en QR code), identifiant de la facture FNE et de chaque ligne (nécessaires pour les avoirs), solde de stickers, date de certification.

**Règles du logiciel**
- Seul le backend Laravel appelle l'API. L'URL et la clé sont dans les variables d'environnement.
- États : à certifier, en cours, certifiée, rejetée, à vérifier.
- Après une coupure ou un délai dépassé, la facture passe à « à vérifier » : pas de renvoi automatique, pour éviter une double certification.
- Une facture certifiée n'est plus modifiable ; la correction passe par un avoir.
- Une alerte apparaît quand le stock de stickers est faible.
- Un simulateur local remplace l'API dans les tests automatisés.

**À CONFIRMER avec la DGI ou le comptable** : régime fiscal et taxes applicables (dont les taxes propres à l'hébergement ou à la restauration) ; les prix affichés sont-ils TTC ; quoi mettre pour un client sans téléphone ou e-mail ; FNE ou reçu normalisé (RNE) pour les ventes courantes du bar ; que faire pendant une coupure d'Internet.

## 10. Tableau de bord et rapports

### 10.1 Tableau de bord

Selon les permissions, le tableau de bord affiche :

**Hôtel**
- Nombre total de chambres.
- Chambres disponibles.
- Chambres occupées.
- Chambres à nettoyer ou en maintenance.
- Réservations à venir.
- Séjours en cours.

**Restaurant**
- Commandes du jour.
- Commandes en préparation.
- Ventes du jour.
- Plats les plus commandés, si les données sont disponibles.

**Bar**
- Ventes du jour.
- Boissons les plus vendues.
- Alertes de stock.

**Finances**
- Recettes du jour par activité.
- Recettes du mois par activité.
- Dépenses enregistrées.
- Paiements reçus.
- Créances et soldes non réglés.

Les indicateurs doivent être cliquables et ouvrir la liste détaillée correspondante.

### 10.2 Rapports journaliers

Le gérant doit pouvoir consulter :
- Recettes de l'hôtel.
- Recettes du restaurant.
- Recettes du bar.
- Total consolidé.
- Dépenses du jour.
- Paiements par mode.
- État des caisses, si plusieurs caisses sont retenues.
- Commandes et ventes réalisées.

### 10.3 Statistiques mensuelles

Prévoir :
- Recettes mensuelles par activité.
- Comparaison des activités.
- Nombre de séjours et taux d'occupation si les données le permettent.
- Commandes restaurant.
- Ventes bar.
- Articles les plus vendus.
- Dépenses par catégorie.
- Évolution des stocks.
- Créances restantes.

Les rapports doivent pouvoir être filtrés par période et exportés en CSV si le gérant le valide.

## 11. Règles de gestion

Les règles ci-dessous intègrent les décisions métier communiquées comme validées oralement. Les autres points encore inconnus sont conservés dans la liste des questions ouvertes.

| Code | Règle |
| --- | --- |
| RG001 | L'établissement géré par la V1 est unique. |
| RG002 | L'hôtel possède 20 chambres. |
| RG003 | Les chambres sont réparties en deux catégories : chambres d'en bas et chambres d'en haut. |
| RG004 | Toutes les chambres sont climatisées. |
| RG005 | Catégorie 1 : horaire 1h = 3 000 FCFA ; 2h = 5 000 FCFA ; 3h = 8 000 FCFA ; repos 1 journée = 10 000 FCFA ; nuit = 10 000 FCFA ; séjour 24h = 15 000 FCFA. |
| RG006 | Catégorie 2 : horaire 1h = 5 000 FCFA ; 2h = 10 000 FCFA ; 3h = 15 000 FCFA ; repos 1 journée = 15 000 FCFA ; nuit = 15 000 FCFA ; séjour 24h = 20 000 FCFA. |
| RG007 | Option C de bascule automatique : au dépassement d'une formule, le tarif passe au niveau supérieur le plus proche prévu par la grille, selon l'exemple validé de la catégorie 1 (dépassement de 3h : formule repos à 10 000 FCFA plutôt que 11 000 FCFA). |
| RG008 | Un séjour 24h court à partir de l'heure réelle d'arrivée du client. |
| RG009 | Une chambre ne peut pas être occupée par deux séjours incompatibles sur une même période. |
| RG010 | Une réservation peut être créée à l'avance et annulée. |
| RG011 | Un acompte n'est pas obligatoire selon le fonctionnement communiqué. |
| RG012 | Un séjour peut être prolongé sous réserve de disponibilité. |
| RG013 | Le changement de chambre pendant un séjour n'est pas autorisé. |
| RG014 | Le restaurant possède 7 tables. |
| RG015 | Les commandes restaurant sont prises par les serveurs et transmises en cuisine. |
| RG016 | Le restaurant accepte les clients extérieurs. |
| RG017 | Le bar vend des boissons et accepte les clients extérieurs. |
| RG018 | Le bar ne vend pas à crédit et ses ventes ne peuvent pas être imputées à une chambre. |
| RG019 | Les stocks de boissons et de produits/ingrédients sont suivis par quantités et mouvements. |
| RG020 | Aucune déduction d'ingrédients par recette ou par plat n'est effectuée automatiquement. |
| RG021 | Les achats validés doivent être historisés et alimenter le stock une seule fois. |
| RG022 | Les recettes quotidiennes doivent être consultables séparément pour l'hôtel, le restaurant et le bar. |
| RG023 | Les dépenses doivent être enregistrées et catégorisées. |
| RG024 | Les consommations restaurant peuvent être réglées séparément ou ajoutées à la facture d'un client hébergé selon autorisation ; les ventes bar restent toujours payées séparément. |
| RG025 | Une imputation restaurant sur séjour doit être rattachée à un client et à un séjour identifiés. |
| RG026 | Les opérations financières et les imputations doivent être traçables. |
| RG027 | Un même employé peut exercer plusieurs responsabilités. |
| RG028 | Les prix d'une commande validée sont conservés dans son historique. |
| RG029 | Le check-out et la clôture de la facture du séjour sont impossibles tant que le solde n'est pas entièrement payé. |
| RG030 | Le client avec un solde hôtelier impayé reste présent dans le système avec son séjour et sa facture non clôturés. |
| RG031 | Une caisse distincte est affectée à chaque poste : réception/hôtel, restaurant et bar ; chaque caisse a ses sessions. |
| RG032 | Le gérant dispose d'une consolidation des résultats des différentes caisses, sans fusion de leurs historiques. |
| RG033 | Les recettes et statistiques mensuelles doivent être consultables par le gérant. |
| RG034 | Les factures sont certifiées par la FNE selon la section 9.8. |
| RG035 | Une facture certifiée se corrige uniquement par un avoir tracé. |


## 12. Exigences fonctionnelles

| Référence | Exigence | Priorité |
| --- | --- | --- |
| EF001 | Authentification des utilisateurs | Haute |
| EF002 | Gestion des rôles et permissions | Haute |
| EF003 | Gestion des catégories de chambres | Haute |
| EF004 | Gestion des 20 chambres | Haute |
| EF005 | Gestion de la grille tarifaire | Haute |
| EF006 | Gestion des clients | Haute |
| EF007 | Gestion des réservations | Haute |
| EF008 | Annulation et modification des réservations | Haute |
| EF009 | Gestion des séjours | Haute |
| EF010 | Check-in et check-out | Haute |
| EF011 | Prolongation d'un séjour | Haute |
| EF012 | Consultation des disponibilités | Haute |
| EF013 | Gestion des 7 tables du restaurant | Haute |
| EF014 | Gestion des catégories et plats | Haute |
| EF015 | Création et suivi des commandes restaurant | Haute |
| EF016 | Écran de suivi cuisine | Haute |
| EF017 | Gestion des boissons et catégories du bar | Haute |
| EF018 | Enregistrement des ventes du bar | Haute |
| EF019 | Gestion des articles de stock | Haute |
| EF020 | Historique des mouvements de stock | Haute |
| EF021 | Gestion des fournisseurs | Moyenne |
| EF022 | Gestion des achats | Haute |
| EF023 | Facturation des prestations et commandes | Haute |
| EF024 | Facturation séparée ou centralisée | Haute |
| EF025 | Enregistrement des paiements | Haute |
| EF026 | Gestion des caisses, selon organisation validée | Haute |
| EF027 | Gestion des dépenses | Haute |
| EF028 | Tableau de bord | Haute |
| EF029 | Rapports journaliers par activité | Haute |
| EF030 | Statistiques mensuelles | Haute |
| EF031 | Journal d'audit | Haute |
| EF032 | Sauvegarde et restauration | Haute |
| EF033 | Certification FNE et avoirs | Haute |

## 13. Exigences non fonctionnelles

### 13.1 Sécurité

- Hacher les mots de passe avec le mécanisme recommandé par Laravel.
- Utiliser Laravel Sanctum pour sécuriser l'accès SPA.
- Appliquer les permissions côté backend.
- Valider toutes les données reçues par l'API.
- Protéger les opérations contre les injections SQL et les attaques XSS.
- Utiliser HTTPS en production.
- Conserver les secrets dans les variables d'environnement.
- Ne jamais committer le fichier `.env`.
- Limiter les tentatives de connexion.
- Journaliser les opérations sensibles.
- Ne pas exposer les erreurs techniques ou traces PHP au navigateur.
- Restreindre l'accès aux données personnelles et financières.

### 13.2 Performance

Objectifs à mesurer sur l'environnement réel :
- Les opérations courantes doivent rester fluides pour le nombre d'utilisateurs simultanés validé.
- Les listes doivent être paginées.
- Les requêtes doivent éviter les chargements inutiles.
- Les tableaux de bord doivent être calculés à partir de requêtes optimisées ou d'agrégats adaptés.
- Les opérations financières critiques doivent privilégier la cohérence plutôt que la vitesse au détriment de l'intégrité.

Les objectifs chiffrés de temps de réponse seront fixés après connaissance du matériel et du réseau disponibles.

### 13.3 Ergonomie et accessibilité

- Interface en français.
- Libellés simples et compréhensibles.
- Adaptation aux ordinateurs et tablettes.
- Boutons suffisamment visibles pour une utilisation tactile.
- Navigation cohérente entre hôtel, restaurant, bar et finances.
- Confirmation pour les actions sensibles.
- États visuels accompagnés d'un texte, pas uniquement d'une couleur.

### 13.4 Fiabilité et intégrité

- Utiliser des transactions SQL pour les opérations composées : check-in, paiement, imputation, validation d'achat, mouvement de stock et clôture de caisse.
- Empêcher les doubles soumissions.
- Ajouter des contraintes uniques et des clés étrangères adaptées.
- Ne pas supprimer physiquement les données financières historiques.
- Conserver les prix appliqués au moment de la vente.
- Vérifier la disponibilité d'une chambre dans une transaction avant de créer un séjour.
- Éviter qu'une commande soit facturée ou déduite du stock plusieurs fois.

### 13.5 Sauvegarde

La stratégie doit être choisie selon le déploiement :
- Sauvegarde régulière de la base MySQL.
- Sauvegarde des fichiers nécessaires.
- Copie sur un support distinct du serveur principal.
- Accès restreint aux sauvegardes.
- Procédure de restauration documentée.
- Test périodique de restauration.

La fréquence, la rétention et le fournisseur cloud sont **À CONFIRMER**.

## 14. Architecture technique

### 14.1 Architecture générale

L'application est séparée en deux parties :

**Frontend React**
- Affiche les écrans.
- Gère les interactions utilisateur.
- Appelle l'API Laravel.
- Présente les erreurs et résultats renvoyés par le backend.
- Ne contient pas les règles financières faisant autorité.

**Backend Laravel**
- Expose l'API REST.
- Authentifie les utilisateurs.
- Vérifie les permissions.
- Valide les données.
- Applique les règles métier.
- Gère les transactions SQL.
- Enregistre l'audit.
- Communique avec MySQL.
- Exécute les traitements asynchrones si nécessaire.

**Base MySQL**
- Stocke les données métier.
- Garantit les relations et contraintes d'intégrité.
- Conserve l'historique financier et opérationnel.

### 14.2 Socle technique proposé

| Composant | Choix |
| --- | --- |
| Backend | Laravel, version stable compatible avec la version PHP du serveur |
| PHP | Version supportée par la version Laravel retenue |
| API | REST JSON |
| Authentification | Laravel Sanctum |
| Frontend | React + Vite |
| Routage | React Router |
| Base de données | MySQL, moteur InnoDB |
| Encodage | utf8mb4 |
| Sessions | Pilote database ou configuration adaptée au déploiement |
| Files d'attente | Pilote database pour commencer, si des traitements asynchrones sont nécessaires |
| Tests backend | PHPUnit |
| Tests frontend | Vitest + React Testing Library |
| Qualité PHP | Laravel Pint ; PHPStan/Larastan selon compatibilité |
| Qualité JS | ESLint et Prettier |
| CSS | Tailwind CSS proposé |
| Graphiques | Recharts ou Chart.js, à choisir |

Les versions exactes doivent être décidées au démarrage, installées puis verrouillées dans `composer.lock` et `package-lock.json`. L'agent IA ne doit pas mettre à jour arbitrairement les dépendances sans vérifier leur compatibilité.

### 14.3 Organisation indicative du backend

```text
app/
├── Actions/
│   ├── Hotel/
│   │   ├── CreateReservation.php
│   │   ├── CheckIn.php
│   │   ├── CheckOut.php
│   │   └── ExtendStay.php
│   ├── Restaurant/
│   │   ├── CreateOrder.php
│   │   └── UpdateKitchenStatus.php
│   ├── Bar/
│   │   └── RecordSale.php
│   ├── Stock/
│   │   ├── RecordStockMovement.php
│   │   └── ValidatePurchase.php
│   └── Finance/
│       ├── RecordPayment.php
│       ├── CreateInvoice.php
│       └── CloseCashSession.php
├── Services/
│   ├── Hotel/
│   │   ├── AvailabilityService.php
│   │   └── TariffService.php
│   ├── Billing/
│   │   └── BillingService.php
│   ├── Stock/
│   │   └── StockService.php
│   └── Audit/
│       └── AuditService.php
├── Enums/
├── Models/
├── Policies/
└── Http/
    ├── Controllers/Api/
    ├── Requests/
    └── Resources/

database/
├── migrations/
├── seeders/
└── factories/

routes/
├── api.php
└── web.php

tests/
├── Feature/
└── Unit/

docs/
├── ARCHITECTURE.md
├── MODELE_DONNEES.md
├── API.md
├── DEPLOIEMENT.md
├── RECETTE.md
├── AVANCEMENT.md
├── GUIDE_UTILISATEUR.md
└── GUIDE_ADMIN.md
```

Cette organisation est indicative. Les classes doivent être créées lorsqu'elles portent une responsabilité réelle ; ne pas produire des fichiers vides uniquement pour reproduire l'arborescence.

### 14.4 Organisation indicative du frontend

```text
src/
├── app/
│   ├── router/
│   └── providers/
├── components/
│   ├── ui/
│   ├── layout/
│   └── shared/
├── features/
│   ├── auth/
│   ├── dashboard/
│   ├── hotel/
│   ├── restaurant/
│   ├── bar/
│   ├── stock/
│   ├── finance/
│   ├── reports/
│   └── administration/
├── services/
│   └── api/
├── hooks/
├── stores/
├── utils/
└── styles/
```

Les composants métier doivent rester organisés par fonctionnalité. Les appels HTTP sont centralisés dans une couche de services.

### 14.5 Flux d'une requête

1. React envoie une requête HTTP à l'API Laravel.
2. Laravel vérifie la session et l'utilisateur.
3. Le middleware et la Policy vérifient les permissions.
4. Une Form Request valide les données.
5. Le contrôleur délègue le traitement à une Action ou un Service.
6. Le backend applique les règles métier dans une transaction si nécessaire.
7. MySQL enregistre les changements.
8. Le backend renvoie une réponse JSON structurée.
9. React met à jour l'écran.

Les calculs de disponibilité, de tarif, de facturation et de stock doivent être centralisés côté backend et réutilisés par les différents écrans.

## 15. Modèle de données conceptuel et logique préliminaire

> **Attention :** cette section est une base de conception, pas un MLD définitif. Les relations, cardinalités et contraintes devront être validées pendant la finalisation du MCD/MLD. Ne pas générer les migrations de production à partir de cette seule liste sans revue.

### 15.1 Administration et sécurité

```text
users
- id
- employee_id (nullable selon décision)
- name
- email (unique)
- password
- is_active
- created_at
- updated_at

roles
- id
- code (unique)
- label
- description

permissions
- id
- code (unique)
- label
- module

user_role
- user_id
- role_id

role_permission
- role_id
- permission_id
```

La relation entre employé et compte utilisateur doit permettre de représenter les personnes qui travaillent dans l'établissement et les comptes qui accèdent réellement au logiciel. La nécessité d'un compte pour chaque employé reste à définir.

### 15.2 Employés et clients

```text
employees
- id
- first_name
- last_name
- phone
- email (nullable)
- hire_date (nullable)
- is_active

clients
- id
- first_name
- last_name
- phone
- email (nullable)
- address (nullable)
- identity_document_type (nullable)
- identity_document_number (nullable)
- notes (nullable)
- created_at
- updated_at
```

Les informations personnelles collectées doivent être limitées aux besoins réels de l'établissement.

### 15.3 Hôtel

```text
room_categories
- id
- code
- name
- description

rooms
- id
- room_category_id
- number (unique)
- floor_or_area
- description (nullable)
- operational_status
- is_active

room_rates
- id
- room_category_id
- rate_type
- duration_value (nullable)
- duration_unit (nullable)
- amount
- valid_from
- valid_until (nullable)

reservations
- id
- client_id
- reference (unique)
- expected_arrival_at
- expected_departure_at
- status
- estimated_amount (nullable)
- notes (nullable)
- created_by

reservation_rooms
- reservation_id
- room_id
- expected_arrival_at (si dates propres à chaque chambre)
- expected_departure_at (si dates propres à chaque chambre)
- applied_rate_snapshot (selon conception finale)

stays
- id
- client_id
- reservation_id (nullable)
- room_id
- actual_arrival_at
- expected_departure_at
- actual_departure_at (nullable)
- applied_rate_id (nullable)
- applied_rate_snapshot
- amount (nullable avant calcul final)
- status
- created_by
```

La possibilité de réserver plusieurs chambres et la nécessité de dates différentes par chambre sont **À CONFIRMER**. Si une réservation ne concerne toujours qu'une chambre, le modèle pourra être simplifié.

La disponibilité doit être calculée à partir des réservations et séjours sur la période demandée. Un simple champ `rooms.status = available` ne suffit pas à garantir l'absence de chevauchement.

### 15.4 Restaurant et bar

```text
service_areas
- id
- code
- name

service_tables
- id
- service_area_id
- number
- capacity (nullable)
- operational_status
- is_active

product_categories
- id
- name
- activity_type
- description (nullable)

products
- id
- product_category_id
- name
- description (nullable)
- sale_price
- product_type
- is_available
- is_active

orders
- id
- reference (unique)
- activity_type
- service_table_id (nullable)
- client_id (nullable)
- stay_id (nullable)
- created_by
- status
- billing_mode
- total_amount
- validated_at (nullable)

order_items
- id
- order_id
- product_id
- quantity
- unit_price_snapshot
- line_total
- preparation_status (nullable)
```

La table `service_tables` doit permettre de distinguer les tables du restaurant et, si nécessaire, celles du bar. Le partage éventuel des tables reste à confirmer.

Les commandes doivent pouvoir représenter les clients extérieurs sans créer artificiellement une fiche client complète à chaque vente. La solution exacte (client anonyme, client ponctuel ou fiche client) sera définie dans le MLD.

### 15.5 Stocks et achats

```text
stock_items
- id
- code (unique)
- name
- item_type
- unit
- alert_threshold
- is_active

stock_movements
- id
- stock_item_id
- movement_type
- quantity
- reason
- reference_type (nullable)
- reference_id (nullable)
- created_by
- created_at

suppliers
- id
- name
- phone
- email (nullable)
- address (nullable)
- notes (nullable)

purchases
- id
- supplier_id (nullable)
- reference
- purchase_date
- status
- total_amount
- created_by

purchase_items
- id
- purchase_id
- stock_item_id
- quantity
- unit_purchase_price
- line_total
```

La quantité actuelle d'un article doit être cohérente avec les mouvements enregistrés. Si une quantité courante est stockée pour accélérer l'affichage, elle doit être mise à jour dans la même transaction que le mouvement.

### 15.6 Facturation et paiements

```text
invoices
- id
- reference (unique)
- client_id (nullable)
- stay_id (nullable)
- issue_date
- status
- total_amount
- created_by

invoice_items
- id
- invoice_id
- source_type
- source_id
- description
- quantity
- unit_price
- line_total

payments
- id
- invoice_id
- amount
- payment_method
- payment_reference (nullable)
- paid_at
- received_by
- cash_session_id (nullable)
- status
```

La structure finale devra garantir qu'une commande ou un séjour ne puisse pas être facturé deux fois. Les relations polymorphes ou tables d'association devront être évaluées pendant le MLD, plutôt que d'ajouter plusieurs clés étrangères nullable sans contrainte.

### 15.7 Caisses et dépenses

```text
cash_registers
- id
- code
- name
- activity_type
- is_active

cash_sessions
- id
- cash_register_id
- opened_by
- opened_at
- opening_amount
- closed_by (nullable)
- closed_at (nullable)
- expected_amount (nullable)
- counted_amount (nullable)
- difference_amount (nullable)
- difference_reason (nullable)
- status

cash_movements
- id
- cash_session_id
- movement_type
- amount
- reference_type (nullable)
- reference_id (nullable)
- reason
- created_by
- created_at

expenses
- id
- category
- label
- amount
- expense_date
- payment_method (nullable)
- cash_session_id (nullable)
- receipt_path (nullable)
- created_by
```

Le MLD doit représenter trois caisses affectées aux postes réception/hôtel, restaurant et bar, chacune avec ses propres sessions. Les rapports doivent permettre une consolidation transversale sans fusionner les historiques.

### 15.8 Journal d'audit et paramètres

```text
audit_logs
- id
- user_id
- action
- entity_type
- entity_id
- old_values (json, nullable)
- new_values (json, nullable)
- request_id (nullable)
- ip_address (nullable)
- created_at

settings
- id
- key (unique)
- value
- value_type
- description
- updated_by (nullable)
- updated_at
```

Les journaux d'audit ne doivent pas contenir de mots de passe, secrets ou données sensibles inutiles.

### 15.9 Contraintes importantes

- Numéro de chambre unique.
- Référence de réservation, commande, facture et achat unique.
- Prix appliqué conservé dans les lignes validées.
- Quantité de stock non négative, sauf autorisation métier explicite.
- Clés étrangères et règles de suppression adaptées à l'historique.
- Pas de chevauchement incompatible des séjours d'une même chambre.
- Pas de double paiement ni de double mouvement de stock à cause d'une répétition de requête.
- Une commande ne peut être facturée qu'une fois.
- Une facture soldée doit avoir un total de paiements cohérent avec son solde.
- Une opération sensible doit laisser une trace d'audit.

### 15.10 FNE

```text
fne_certifications
- id
- invoice_id
- type (sale, refund)
- status
- fne_invoice_id (nullable)
- fne_reference (nullable)
- verification_url (nullable)
- request_payload (json)
- response_payload (json, nullable)
- error_message (nullable)
- certified_at (nullable)
```

Chaque ligne de facture conserve aussi son identifiant FNE et son code de taxe.

## 16. Contrats HTTP de l'API

Les routes suivantes sont une première proposition. Elles seront ajustées après validation du MCD/MLD et des parcours. Toutes les routes métier sont protégées par authentification et permissions.

| Méthode | Route indicative | Action |
| --- | --- | --- |
| POST | `/api/login` | Connexion |
| POST | `/api/logout` | Déconnexion |
| GET | `/api/me` | Utilisateur connecté et permissions |
| GET | `/api/dashboard` | Indicateurs autorisés |
| GET | `/api/rooms` | Liste et disponibilités des chambres |
| POST | `/api/rooms` | Création d'une chambre |
| PATCH | `/api/rooms/{room}` | Modification d'une chambre |
| GET | `/api/room-categories` | Catégories |
| GET/POST | `/api/room-rates` | Consultation et création de tarifs |
| GET/POST | `/api/clients` | Recherche et création de clients |
| GET/PATCH | `/api/clients/{client}` | Fiche client |
| GET/POST | `/api/reservations` | Liste et création de réservations |
| GET/PATCH | `/api/reservations/{reservation}` | Détail et modification |
| POST | `/api/reservations/{reservation}/cancel` | Annulation |
| POST | `/api/reservations/{reservation}/check-in` | Arrivée depuis réservation |
| GET/POST | `/api/stays` | Liste et création d'un séjour direct |
| POST | `/api/stays/{stay}/extend` | Prolongation |
| POST | `/api/stays/{stay}/check-out` | Départ |
| GET | `/api/service-tables` | Tables et état |
| GET/POST | `/api/products` | Catalogue |
| GET/POST | `/api/orders` | Commandes |
| GET/PATCH | `/api/orders/{order}` | Détail et modification autorisée |
| POST | `/api/orders/{order}/validate` | Validation de commande |
| POST | `/api/orders/{order}/kitchen-status` | État cuisine |
| POST | `/api/orders/{order}/assign-to-stay` | Imputation sur séjour |
| GET/POST | `/api/stock-items` | Articles de stock |
| GET/POST | `/api/stock-movements` | Mouvements de stock |
| GET/POST | `/api/suppliers` | Fournisseurs |
| GET/POST | `/api/purchases` | Achats |
| POST | `/api/purchases/{purchase}/validate` | Validation d'achat |
| GET/POST | `/api/invoices` | Factures |
| GET | `/api/invoices/{invoice}` | Détail facture |
| POST | `/api/invoices/{invoice}/payments` | Enregistrer un paiement |
| POST | `/api/invoices/{invoice}/certify` | Certification FNE |
| POST | `/api/invoices/{invoice}/refund` | Avoir FNE |
| GET/POST | `/api/cash-registers` | Caisses |
| POST | `/api/cash-sessions` | Ouvrir une session |
| POST | `/api/cash-sessions/{session}/close` | Clôturer une session |
| GET/POST | `/api/expenses` | Dépenses |
| GET | `/api/reports/daily` | Rapport journalier |
| GET | `/api/reports/monthly` | Rapport mensuel |
| GET | `/api/audit-logs` | Journal d'audit |
| GET/POST | `/api/users` | Gestion des utilisateurs |
| GET/PATCH | `/api/settings` | Paramètres |
| GET | `/up` | Santé minimale de l'application |

Les réponses d'erreur doivent être structurées et ne jamais exposer les traces techniques. Les codes HTTP usuels sont 200/201 en succès, 401 non authentifié, 403 interdit, 404 introuvable, 409 conflit métier, 422 validation et 429 limitation.

## 17. Calculs et règles financières

### 17.1 Calcul de l'hébergement

Le montant final doit être calculé à partir :
- De la chambre et de sa catégorie.
- Du tarif applicable au moment du séjour.
- De la formule choisie.
- De la date et heure réelles d'arrivée.
- De la date et heure réelles de départ.
- Des règles de dépassement validées.

Le système doit conserver un instantané du tarif appliqué afin qu'une modification ultérieure de la grille n'altère pas un séjour déjà commencé ou facturé.

La grille de la section 5.3 et la bascule automatique sont validées. Restent **À CONFIRMER** : les plages de « Repos » et de « Nuit », la tolérance de retard, les arrondis et le calcul au-delà de 24h (Q02, Q03, Q20, Q21). Aucune de ces règles ne doit être supposée.

### 17.2 Calcul d'une commande

Pour chaque ligne :
`montant_ligne = quantité × prix_unitaire_appliqué`

Le total de la commande correspond à la somme des lignes, après application des éventuelles remises autorisées si cette fonctionnalité est validée.

Le prix unitaire appliqué doit être figé à la validation.

### 17.3 Calcul du stock

- Une entrée augmente la quantité disponible.
- Une sortie diminue la quantité disponible.
- Une perte diminue la quantité disponible.
- Un ajustement corrige la quantité à la suite d'un inventaire documenté.

La vente d'une boisson suivie en stock doit déclencher une sortie de stock dans la même opération métier, sans risque de double déduction.

### 17.4 Calcul des factures et paiements

Le total d'une facture est la somme de ses lignes validées, corrigée uniquement par des opérations tracées.

Le total payé est calculé à partir des paiements valides. Le solde est :
`solde_restant = montant_total - montant_paye`

Les règles concernant les paiements partiels, les avances, les créances et les remboursements doivent être confirmées avec le gérant.

## 18. Journal d'audit

Le système doit conserver l'historique des opérations sensibles.

Événements à tracer au minimum :
- Création, modification et annulation d'une réservation.
- Check-in, prolongation et check-out.
- Changement d'état opérationnel d'une chambre.
- Modification d'un tarif.
- Création, validation et annulation d'une commande.
- Imputation d'une commande sur un séjour.
- Validation d'un achat et mouvement de stock.
- Paiement, remboursement ou correction financière.
- Ouverture et clôture d'une caisse.
- Création ou modification d'une dépense.
- Création, désactivation ou modification d'un compte.
- Modification d'un rôle ou d'une permission.
- Modification d'un paramètre sensible.

Chaque événement conserve autant que possible :
- L'utilisateur responsable.
- L'action effectuée.
- L'entité concernée.
- L'identifiant de l'entité.
- La date UTC.
- Les anciennes et nouvelles valeurs utiles.
- Un identifiant de requête pour faciliter le diagnostic.

Un journal d'audit ne doit pas être modifiable par les utilisateurs ordinaires.

## 19. Sauvegarde et restauration

### 19.1 Sauvegarde

La solution devra sauvegarder :
- La base de données MySQL.
- Les fichiers justificatifs ou documents utilisés par l'application.
- Les fichiers de configuration nécessaires, sans exposer les secrets.

La sauvegarde doit être stockée sur un support distinct du serveur principal. Si un stockage cloud est retenu, les identifiants d'accès doivent être conservés côté serveur.

### 19.2 Restauration

Une procédure `docs/DEPLOIEMENT.md` doit expliquer comment :
1. Préparer un serveur de remplacement.
2. Installer les versions requises.
3. Restaurer la base de données.
4. Restaurer les fichiers.
5. Configurer les variables d'environnement.
6. Vérifier l'accès et les opérations principales.

Un test de restauration doit être réalisé avant la mise en production et périodiquement ensuite.

La fréquence, le lieu de stockage, la durée de conservation et le délai maximal de reprise sont **À CONFIRMER**.

## 20. Plan de réalisation par lots

Chaque lot est développé, testé et validé avant le suivant. Le logiciel est mis en service par étapes, en gardant le cahier papier en parallèle au début.

| Étape | Lot | Périmètre | Condition de fin |
| --- | --- | --- | --- |
| 1 | 0 | Initialisation Laravel, React, MySQL, Git | Les applications démarrent et les tests passent |
| 1 | 1 | Comptes, rôles, permissions, audit | Accès contrôlés et actions tracées |
| 1 | 2 | Chambres, états, paramètres | Les 20 chambres sont consultables |
| 1 | 3 | Clients et réservations | Disponibilité, création et annulation testées |
| 1 | 4 | Séjours, check-in, prolongation, tarification | Arrivée et calcul démontrés |
| 1 | 5 | Factures, paiements, caisse réception, check-out, FNE | Départ soldé et facture certifiée en test |
| 1 | 6 | Sauvegarde, restauration, recette de la réception | Mise en service de l'hôtel |
| 2 | 7 | Bar, stock des boissons, caisse bar | Vente encaissée et stock cohérent |
| 3 | 8 | Restaurant, cuisine, caisse restaurant | Parcours serveur → cuisine → service |
| 3 | 9 | Imputation restaurant sur séjour | Aucune double facturation |
| 4 | 10 | Stock général, fournisseurs, achats, dépenses | Mouvements et dépenses vérifiables |
| 4 | 11 | Rapports, tableau de bord, recette finale | Résultats consolidés vérifiés |

Le journal d'audit, les permissions et les sauvegardes s'appliquent à chaque étape. La mise en service avec de vraies factures attend la validation FNE par la DGI.

## 21. Recette et tests attendus

### 21.1 Scénarios hôteliers

| ID | Cas | Résultat attendu |
| --- | --- | --- |
| H01 | Création de deux chambres avec le même numéro | Refus |
| H02 | Consultation de disponibilité sur une période | Résultat cohérent avec réservations et séjours |
| H03 | Check-in sur chambre déjà occupée | Refus avec conflit métier |
| H04 | Check-in sans réservation | Séjour créé si la chambre est disponible |
| H05 | Arrivée à partir d'une réservation | Réservation et séjour correctement liés |
| H06 | Annulation d'une réservation | Statut modifié et historique conservé |
| H07 | Prolongation sans disponibilité future | Refus |
| H08 | Prolongation avec disponibilité | Nouvelle date enregistrée et audit effectué |
| H09 | Check-out | Séjour clôturé et chambre orientée vers le traitement opérationnel |
| H10 | Modification du tarif après création d'un séjour | Le tarif historique appliqué au séjour reste inchangé |

### 21.2 Scénarios restaurant et bar

| ID | Cas | Résultat attendu |
| --- | --- | --- |
| RB01 | Création d'une commande restaurant | Commande et lignes enregistrées |
| RB02 | Envoi en cuisine | Commande visible dans la file cuisine |
| RB03 | Mise à jour de l'état cuisine | État mis à jour et historique conservé |
| RB04 | Modification du prix d'un plat après validation | Le prix de la commande existante reste inchangé |
| RB05 | Commande d'un client extérieur | Commande enregistrée sans séjour |
| RB06 | Vente d'une boisson avec stock suffisant | Vente et sortie de stock enregistrées |
| RB07 | Vente avec stock insuffisant | Refus ou procédure exceptionnelle explicitement autorisée |
| RB08 | Double soumission d'une vente | Une seule vente et une seule sortie de stock |
| RB09 | Imputation sur séjour actif | Consommation rattachée au bon séjour et audit enregistré |
| RB10 | Imputation sur chambre libre ou séjour terminé | Refus |

### 21.3 Scénarios financiers et sécurité

| ID | Cas | Résultat attendu |
| --- | --- | --- |
| F01 | Paiement valide | Paiement enregistré et solde recalculé |
| F02 | Paiement supérieur au solde | Comportement conforme à la règle validée, sinon refus |
| F03 | Paiement répété à cause d'un double clic | Aucun doublon |
| F04 | Facturation séparée | La commande est réglée indépendamment |
| F05 | Facturation centralisée | La commande apparaît une seule fois sur la facture du séjour |
| F06 | Enregistrement d'une dépense | Dépense historisée et visible dans les rapports |
| F07 | Clôture de caisse | Totaux et écarts calculés correctement |
| F08 | Consultation d'un rapport par un utilisateur non autorisé | Accès refusé |
| F09 | Modification d'un tarif par un utilisateur non autorisé | Accès refusé |
| F10 | Opération sensible | Événement d'audit créé |
| F11 | Compte désactivé | Connexion interdite et sessions révoquées selon le mécanisme retenu |
| F12 | Restauration d'une sauvegarde | Données et fichiers restaurés et vérifiés |

### 21.4 Scénarios FNE

| ID | Cas | Résultat attendu |
| --- | --- | --- |
| N01 | Certification d'une facture valide | Référence et QR code enregistrés et imprimables |
| N02 | Données refusées (400) ou clé invalide (401) | Facture non certifiée, erreur lisible |
| N03 | Coupure pendant l'envoi | État « à vérifier », aucun renvoi automatique |
| N04 | Double clic sur « certifier » | Un seul envoi |
| N05 | Avoir partiel | Avoir lié à la facture et aux lignes d'origine |

### 21.5 Critères de validation

Un lot est accepté lorsque :
- Le parcours métier fonctionne de bout en bout.
- Les règles métier du lot sont appliquées côté backend.
- Les permissions sont testées.
- Les tests automatisés passent.
- Les migrations sont reproductibles.
- Les erreurs sont gérées proprement.
- La documentation est mise à jour.
- Une démonstration peut être réalisée sans manipulations manuelles de la base.

La V1 ne peut être déclarée terminée si les opérations financières ou de stock peuvent créer des doublons ou des incohérences.

## 22. Livrables attendus

Le dépôt final doit contenir :
- Le code source Laravel.
- Le code source React.
- Les migrations de base de données.
- Les seeders et données de démonstration fictives.
- Les tests backend et frontend.
- Le fichier `.env.example` sans secret réel.
- Un README de démarrage.
- `docs/ARCHITECTURE.md`.
- `docs/MODELE_DONNEES.md`.
- `docs/API.md`.
- `docs/DEPLOIEMENT.md`.
- `docs/RECETTE.md`.
- `docs/AVANCEMENT.md`.
- Un guide utilisateur.
- Un guide administrateur.
- Un rapport de recette avec les résultats des scénarios critiques.

Les données réelles des clients ne doivent pas être utilisées dans les jeux de démonstration ou les tests automatisés.

## 23. Instructions à respecter par les agents IA

### 23.1 Référence principale

Le présent cahier des charges est la référence fonctionnelle de la V1. Les décisions validées ultérieurement doivent être ajoutées dans un document de décisions, par exemple `docs/DECISIONS.md`, avec :
- La question.
- Les options étudiées.
- La décision retenue.
- La personne qui a validé.
- La date.
- Les sections du cahier des charges concernées.

Un agent IA ne doit pas inventer une règle pour combler un manque.

### 23.2 Travail lot par lot

L'agent IA doit :
1. Lire le cahier des charges en entier.
2. Lire `docs/AVANCEMENT.md` et `docs/DECISIONS.md` avant toute modification.
3. Identifier le lot autorisé.
4. Vérifier les dépendances et le code existant.
5. Proposer un plan avant les changements importants.
6. Modifier uniquement le périmètre demandé.
7. Ajouter les tests correspondant aux règles métier.
8. Exécuter les tests du lot et ceux des lots précédents.
9. Mettre à jour la documentation.
10. Présenter les fichiers modifiés, les commandes exécutées, les résultats et les limites restantes.

### 23.3 Interdictions

- Ne pas développer toute l'application en une seule instruction.
- Ne pas modifier une règle métier sans décision explicite.
- Respecter strictement la grille tarifaire validée de la section 5.3 ; ne pas inventer de plage horaire supplémentaire pour les formules « Nuit » ou « Repos ».
- Ne pas inventer les numéros et la répartition des chambres.
- Ne pas supposer que les tables du bar sont celles du restaurant.
- Ne pas autoriser le crédit au bar, l'imputation d'une vente bar sur une chambre, le check-out avec solde impayé ou le changement de chambre pendant un séjour.
- Ne pas créer de faux paiements ou de fausses recettes dans les données réelles.
- Ne pas supprimer l'historique financier.
- Ne pas contourner les permissions côté backend.
- Ne pas ajouter une technologie lourde sans besoin démontré et validation.
- Ne pas mettre de secrets ou de données personnelles réelles dans Git.
- Ne pas déclarer un lot terminé si les tests ou la démonstration ne passent pas.

### 23.4 Exemple de prompt pour un agent IA

```text
Tu interviens sur le projet de gestion de l'hôtel, du restaurant et du bar.

Avant toute modification :
1. Lis intégralement le cahier des charges.
2. Lis docs/AVANCEMENT.md et docs/DECISIONS.md s'ils existent.
3. Vérifie l'état réel du dépôt et les tests existants.
4. Ne suppose aucune règle métier qui n'est pas validée.

Travaille uniquement sur le lot demandé : [NUMÉRO ET NOM DU LOT].

Respecte :
- Frontend React + Vite.
- Backend Laravel exposant une API JSON.
- MySQL pour la persistance.
- Laravel Sanctum pour l'authentification SPA.
- Les règles de gestion et permissions du cahier des charges.

Avant de coder, présente :
- Les fichiers concernés.
- Les migrations nécessaires.
- Les règles métier à appliquer.
- Les tests à ajouter.
- Les risques et décisions encore ouvertes.

Ensuite, implémente uniquement le périmètre autorisé.
Ajoute les tests backend et frontend nécessaires.
Exécute les tests du lot et vérifie les lots précédents.
Mets à jour docs/AVANCEMENT.md et docs/DECISIONS.md si une décision a été validée.

À la fin, fournis :
- Le résumé des changements.
- La liste des fichiers modifiés.
- Les commandes exécutées.
- Les résultats exacts des tests.
- Les points restant à confirmer.
Ne déclare pas le lot terminé si un test échoue.
```

## 24. Questions encore ouvertes

Les décisions ci-dessous ont été intégrées dans les sections correspondantes et ne sont plus des questions ouvertes : grille tarifaire et bascule automatique, durée du séjour 24h, blocage du check-out en cas d'impayé, caisses par poste avec consolidation, absence de crédit au bar, absence de changement de chambre pendant un séjour et suivi du stock sans recettes.

Les points suivants restent à confirmer avant de figer définitivement le MCD/MLD et les paramètres de production :

| Réf. | Question | Pourquoi c'est important |
| --- | --- | --- |
| Q01 | Quels sont les numéros des 20 chambres et leur catégorie exacte ? | Initialisation des chambres |
| Q02 | Quelle est la durée ou la plage horaire exacte couverte par la formule « Nuit » ? | Calcul et échéance du tarif nuit |
| Q03 | La formule « Repos (1 journée) » correspond-elle à une durée fixe de 24h ou à une plage horaire particulière ? | Calcul de l'échéance du repos |
| Q04 | Une réservation peut-elle porter sur plusieurs chambres ? | Modèle réservation |
| Q05 | Quel est le délai et le processus d'annulation d'une réservation ? | Règles de réservation |
| Q06 | Comment traiter une non-présentation du client ? | Cycle de réservation |
| Q07 | Le bar dispose-t-il de tables distinctes ou partage-t-il les tables du restaurant ? | Modèle des tables et commandes |
| Q08 | Les 7 tables mentionnées sont-elles exclusivement celles du restaurant ? | Configuration de salle |
| Q09 | Quels sont les modes de paiement acceptés par chaque poste ? | Encaissement |
| Q10 | Les paiements partiels sont-ils autorisés pour les factures restaurant et hôtel, hors ventes bar ? | Facturation |
| Q11 | Une commande de bar est-elle encaissée globalement au niveau de la commande ou ligne par ligne ? | Parcours d'encaissement du bar |
| Q12 | Les commandes restaurant et bar sont-elles toujours encaissées par le serveur ou parfois par le responsable de poste ? | Permissions et attribution des encaissements |
| Q13 | Quels sont les seuils d'alerte de stock pour les différents articles ? | Alertes de stock |
| Q14 | Le gérant souhaite-t-il suivre les dettes fournisseurs et les achats non payés ? | Gestion financière |
| Q15 | Combien de comptes utilisateurs sont nécessaires et quels employés doivent en disposer ? | Dimensionnement et permissions |
| Q16 | Le logiciel sera-t-il installé sur un serveur local ou hébergé sur Internet ? | Architecture et accès |
| Q17 | Quel matériel et quel réseau sont disponibles dans l'établissement ? | Déploiement |
| Q18 | Quelle solution de sauvegarde sera utilisée et quelle durée de conservation est souhaitée ? | Continuité d'activité |
| Q19 | Quel est le nom officiel de l'établissement à afficher ? | Identité de l'application |
| Q20 | Que paie un client qui dépasse 24h, ou reste plusieurs nuits ? | Calcul du séjour |
| Q21 | Y a-t-il une tolérance de retard (ex. 10 minutes) avant de passer au tarif supérieur ? | Bascule automatique |
| Q22 | Quel est le régime fiscal de l'hôtel, son NCC, et les prix sont-ils TTC ? | FNE |
| Q23 | Comment les factures ou reçus sont-ils émis aujourd'hui ? | FNE et RNE |
| Q24 | Une boisson servie à table au restaurant peut-elle aller sur la chambre ? | Règle bar et restaurant |
| Q25 | Qui peut annuler une vente, faire une remise ou offrir un article ? | Contrôle contre la fraude |
| Q26 | Un client part sans payer : peut-on libérer la chambre en gardant la dette ouverte ? La règle actuelle bloque le départ. | Disponibilité de la chambre |
| Q27 | Quelle imprimante à tickets et quelle protection contre les coupures de courant ? | Matériel |


## 25. Conclusion

Le logiciel doit fournir un outil unique pour gérer les activités hôtelières, le restaurant et le bar, tout en permettant au gérant de distinguer les résultats de chaque activité.

La priorité est de fiabiliser les opérations quotidiennes : disponibilité des chambres, réservations, séjours, commandes, stocks, factures, paiements, dépenses et rapports.

Le choix technique est fixé pour la V1 : **React pour le frontend, Laravel pour le backend et MySQL pour la base de données**. Le développement sera conduit par lots, avec l'aide éventuelle d'agents IA, mais chaque règle métier devra être comprise, vérifiée et testée.

La grille tarifaire, la bascule automatique, le calcul du séjour 24h, le blocage du départ en cas d'impayé, l'organisation des caisses, l'absence de crédit au bar et le suivi des stocks sans recettes sont intégrés comme décisions validées oralement. Les questions encore ouvertes sont listées à la section 24 et devront être résolues avant de figer les parties correspondantes du modèle de données.

**Fin du document — Cahier des charges V1.2, intégrant les décisions métier validées oralement et la FNE.**
