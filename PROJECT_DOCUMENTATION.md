# Documentation Complète du Projet Sports Event Manager

## 1. 📋 Vue d'ensemble du Projet

**Sports Event Manager** est une solution complète de gestion de tournois et d'événements sportifs. Elle permet aux organisations sportives de gérer leurs compétitions de A à Z, depuis l'inscription des équipes jusqu'à la publication des résultats finaux, via une application mobile/web intuitive et un backend performant.

---

## 2. 📝 Spécifications Fonctionnelles

Cette section détaille les fonctionnalités et règles métier du système.

### 2.1 Gestion des Utilisateurs

* **Inscription & Authentification** : Création de compte via email/mot de passe avec authentification sécurisée par Token JWT.
* **Gestion de Profil** : Modification des informations personnelles (avatar, nom).
* **Rôles & Permissions** :
  * **Admin** : Accès global, gestion des utilisateurs.
  * **Organisateur** : Création de tournois, validation des inscriptions, saisie des scores.
  * **Participant** : Création d'équipe, inscription aux tournois, consultation des résultats.

### 2.2 Gestion des Tournois

* **Création de Tournoi** : Configuration du nom, du sport, des dates, du lieu et du format.
* **Formats et Règles Métier** :
  * **Championnat (Round Robin)** :
    * Toutes les équipes s'affrontent.
    * **Calcul des points** : Victoire = **3 pts**, Nul = **1 pt**, Défaite = **0 pt**.
    * **Départage** : 1. Points, 2. Différence de buts générale, 3. Buts marqués.
  * **Élimination Directe** :
    * Arbre classique (1/8 -> 1/4 -> 1/2 -> Finale).
    * *Note* : Pas de match pour la 3ème place généré automatiquement.
  * **Système Suisse** :
    * Premier tour généré aléatoirement (avec gestion des têtes de série).
  * **Poules + Phase Finale** : Phase de groupes suivie d'un arbre éliminatoire.
* **Sports** : Le système de scoring est générique (Score A vs Score B) et s'adapte à tous les sports (Football, Basket, etc.).

### 2.3 Cas d'Utilisation (Vue Globale)

![Diagramme de Cas d'Utilisation](docs/diagrams/use_case.png)
*(Note: Si l'image ne s'affiche pas, voir le fichier source `docs/diagrams/use_case.mmd`)*

---

## 3. 🏗️ Spécifications Techniques

### 3.1 Architecture Système

Le système suit une architecture **Client-Serveur** RESTfull.

### 3.2 Backend (Node.js)

* **Core** : Node.js avec framework **Express.js**.
* **Base de Données** : **MongoDB** avec Mongoose (ODM).
* **Sécurité Avancée** :
  * **Rate Limiting** : Protection contre les abus via `express-rate-limit`.
  * **Headers** : Sécurisation HTTP via `helmet`.
  * **CORS** : Configuration stricte en production.
  * **Auth** : JWT (JSON Web Tokens) avec hachage bcrypt pour les mots de passe.
* **Temps Réel** : Actuellement simulé via **Polling** (pas de WebSockets/Socket.io implémentés).
* **Tests** : Stack **Jest** + **Supertest** pour les tests d'intégration API.

### 3.3 Frontend (Flutter)

* **Architecture** : Clean Architecture (Presentation / Domain / Data) avec BLoC pattern.
* **Design System** :
  * **Theme** : Material Design 3.
  * **Typographie** : Police **Poppins** (via Google Fonts).
  * **UX** : Animations de chargement type "Skeleton" avec la librairie `shimmer`.
* **Tests** : `flutter_test` (Unit/Widget), `mockito` pour les mocks, et `bloc_test`.

---

## 4. 🎨 Document de Conception

### 4.1 Modèle de Données (MCD)

Le schéma de base de données MongoDB est structuré comme suit :

![MCD / ERD Diagram](docs/diagrams/mcd.png)

Principales Entités :

* **Tournament** : Contient les règles, le format, et le tableau (bracket).
* **Match** : Liaison entre deux équipes, un score et un statut.
* **User/Team** : Gestion des identités et des compositions d'équipe.

### 4.2 Flux de Données : Création de Tournoi

Ce diagramme illustre les interactions pour la création et le lancement d'un tournoi :

![Séquence Création Tournoi](docs/diagrams/sequence_tournament.png)

---

## 5. 🚀 Guide d'Installation & Démarrage

### Prérequis

* Node.js (v18+)
* Flutter SDK (v3.0+)
* MongoDB (Local ou Atlas)

### Installation Backend

```bash
cd backend
npm install
npm run dev
```

### Installation Frontend

```bash
cd flutter_app
flutter pub get
flutter run
```

---

## 6. 📚 Documentation API Rapide

| Endpoint | Méthode | Description | Accès |
|----------|---------|-------------|-------|
| `/auth/login` | POST | Récupération du Token | Public |
| `/tournaments` | GET | Liste des tournois | Public |
| `/tournaments` | POST | Nouveau tournoi | Organisateur |
| `/matches/:id/score`| PUT | Mise à jour score | Organisateur |
