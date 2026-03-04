# Sports Event Manager - Backend API

API REST pour la gestion d'événements sportifs développée avec Node.js, Express et MongoDB.

## 🚀 Démarrage Rapide

### Prérequis

- Node.js >= 18.0.0
- MongoDB (local ou Atlas)
- npm ou yarn

### Installation

```bash
# Installer les dépendances
npm install

# Copier le fichier d'environnement
cp .env.example .env

# Éditer les variables d'environnement
# Configurer MONGODB_URI, JWT_SECRET, etc.
```

### Lancement

```bash
# Mode développement (avec hot reload)
npm run dev

# Mode production
npm start
```

L'API sera accessible sur `http://localhost:3000`

## 📚 Documentation API

### Authentification

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | `/api/auth/register` | Inscription |
| POST | `/api/auth/login` | Connexion |
| POST | `/api/auth/logout` | Déconnexion |
| POST | `/api/auth/refresh-token` | Rafraîchir le token |
| GET | `/api/auth/me` | Profil utilisateur |

### Utilisateurs

| Méthode | Endpoint | Description | Accès |
|---------|----------|-------------|-------|
| GET | `/api/users` | Liste utilisateurs | Admin |
| GET | `/api/users/:id` | Détails utilisateur | Admin/Self |
| PUT | `/api/users/:id` | Modifier utilisateur | Admin/Self |
| PUT | `/api/users/:id/role` | Modifier rôle | Admin |
| DELETE | `/api/users/:id` | Désactiver utilisateur | Admin |

### Équipes

| Méthode | Endpoint | Description | Accès |
|---------|----------|-------------|-------|
| GET | `/api/teams` | Liste équipes | Public |
| POST | `/api/teams` | Créer équipe | Authentifié |
| GET | `/api/teams/:id` | Détails équipe | Public |
| PUT | `/api/teams/:id` | Modifier équipe | Capitaine |
| POST | `/api/teams/:id/members` | Ajouter membre | Capitaine |
| DELETE | `/api/teams/:id/members/:memberId` | Retirer membre | Capitaine |

### Tournois

| Méthode | Endpoint | Description | Accès |
|---------|----------|-------------|-------|
| GET | `/api/tournaments` | Liste tournois | Public |
| POST | `/api/tournaments` | Créer tournoi | Organisateur |
| GET | `/api/tournaments/:id` | Détails tournoi | Public |
| PUT | `/api/tournaments/:id` | Modifier tournoi | Organisateur |
| POST | `/api/tournaments/:id/register` | Inscrire équipe | Capitaine |
| PUT | `/api/tournaments/:id/registrations/:teamId` | Valider inscription | Organisateur |
| POST | `/api/tournaments/:id/generate-bracket` | Générer tableau | Organisateur |
| GET | `/api/tournaments/:id/standings` | Classements | Public |

### Matchs

| Méthode | Endpoint | Description | Accès |
|---------|----------|-------------|-------|
| GET | `/api/matches` | Liste matchs | Public |
| GET | `/api/matches/:id` | Détails match | Public |
| PUT | `/api/matches/:id/score` | Mettre à jour score | Organisateur |
| POST | `/api/matches/:id/events` | Ajouter événement | Organisateur |

### Export & Dashboard

| Méthode | Endpoint | Description | Accès |
|---------|----------|-------------|-------|
| GET | `/api/export/tournaments/:id/results` | Export CSV résultats | Organisateur |
| GET | `/api/export/tournaments/:id/standings` | Export CSV classement | Organisateur |
| GET | `/api/export/tournaments/:id/teams` | Export CSV équipes | Organisateur |
| GET | `/api/dashboard/stats` | Stats globales | Admin |
| GET | `/api/dashboard/activity` | Activité récente | Admin |

## 🔐 Authentification

L'API utilise JWT (JSON Web Tokens) pour l'authentification.

```bash
# Header d'authentification
Authorization: Bearer <access_token>
```

### Rôles

- **admin** : Accès total à toutes les ressources
- **organisateur** : Peut créer et gérer des tournois
- **participant** : Peut créer des équipes et s'inscrire aux tournois

## 📁 Structure du Projet

```
backend/
├── src/
│   ├── config/         # Configuration (DB, env)
│   ├── middleware/     # Auth, validation, erreurs
│   ├── models/         # Schémas Mongoose
│   ├── routes/         # Définition des routes
│   ├── controllers/    # Logique des endpoints
│   ├── services/       # Logique métier
│   └── app.js          # Point d'entrée
├── tests/              # Tests unitaires/intégration
├── .env                # Variables d'environnement
└── package.json
```

## 🧪 Tests

```bash
# Exécuter les tests
npm test

# Tests avec couverture
npm run test:coverage
```

## 🐳 Docker

```bash
# Build
docker build -t sports-event-api .

# Run
docker run -p 3000:3000 --env-file .env sports-event-api
```

## 📝 Licence

MIT
