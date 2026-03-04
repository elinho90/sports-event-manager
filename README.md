# Sports Event Manager

Application complète de gestion d'événements sportifs avec backend Node.js et frontend Flutter.

## 📋 Description

Plateforme web et mobile permettant :
- L'inscription et la gestion des équipes
- La création et gestion de tournois
- Le suivi des matchs, scores et classements
- La génération dynamique de tableaux de tournois
- L'export des résultats en CSV

## 🏗️ Architecture

```
sports-event-manager/
├── backend/                 # API Node.js + Express + MongoDB
│   ├── src/
│   │   ├── config/         # Configuration (DB, env)
│   │   ├── middleware/     # Auth, validation, erreurs
│   │   ├── models/         # Schémas Mongoose
│   │   ├── routes/         # Routes API
│   │   ├── controllers/    # Logique des endpoints
│   │   ├── services/       # Logique métier
│   │   └── app.js          # Point d'entrée
│   └── package.json
│
└── flutter_app/            # Application Flutter
    ├── lib/
    │   ├── core/           # Constants, theme, utils
    │   ├── data/           # Models, repositories
    │   └── presentation/   # BLoCs, pages, widgets
    └── pubspec.yaml
```

## 🚀 Démarrage Rapide

### Backend

```bash
cd backend

# Installer les dépendances
npm install

# Configurer l'environnement
cp .env.example .env
# Éditer .env avec vos paramètres

# Lancer en développement
npm run dev
```

### Flutter

```bash
cd flutter_app

# Installer les dépendances
flutter pub get

# Lancer l'application
flutter run
```

## 🛠️ Technologies

| Couche | Technologies |
|--------|-------------|
| **Backend** | Node.js, Express, MongoDB, JWT |
| **Frontend** | Flutter, BLoC, Dio |
| **Auth** | Firebase Authentication |
| **Notifications** | Firebase Cloud Messaging |

## 👥 Rôles

- **Admin** : Accès total à toutes les fonctionnalités
- **Organisateur** : Création et gestion de tournois
- **Participant** : Inscription aux tournois, gestion d'équipes

## 📊 Formats de Tournois

- Élimination directe
- Poules (Round Robin)
- Groupes + Élimination
- Système Suisse

## 📝 Documentation

- [Backend README](./backend/README.md)
- [Flutter README](./flutter_app/README.md)



