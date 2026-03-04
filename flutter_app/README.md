# Sports Event Manager - Application Flutter

Application mobile et web pour la gestion d'événements sportifs développée avec Flutter.

## 🚀 Démarrage Rapide

### Prérequis

- Flutter SDK >= 3.0.0
- Dart SDK >= 3.0.0
- Android Studio / VS Code avec plugins Flutter
- (Pour iOS) Xcode et CocoaPods

### Installation

```bash
# Vérifier l'installation de Flutter
flutter doctor

# Installer les dépendances
flutter pub get

# Générer les fichiers (freezed, json_serializable)
flutter pub run build_runner build --delete-conflicting-outputs
```

### Lancement

```bash
# Mode debug
flutter run

# Mode release
flutter run --release

# Web
flutter run -d chrome

# Spécifier un appareil
flutter run -d <device_id>
```

## 📁 Structure du Projet

```
lib/
├── main.dart                    # Point d'entrée
├── core/
│   ├── constants/               # Constantes (couleurs, strings, endpoints)
│   ├── theme/                   # Configuration du thème
│   └── utils/                   # Utilitaires
├── data/
│   ├── models/                  # Modèles de données
│   ├── repositories/            # Repositories (abstraction données)
│   └── datasources/             # Sources de données (API, local)
├── presentation/
│   ├── blocs/                   # BLoCs (gestion d'état)
│   ├── pages/                   # Pages/Écrans
│   └── widgets/                 # Widgets réutilisables
└── di/                          # Injection de dépendances
```

## 🎨 Fonctionnalités

### Authentification
- ✅ Connexion / Inscription
- ✅ Gestion des rôles (Admin, Organisateur, Participant)
- ✅ Profil utilisateur

### Tournois
- ✅ Liste des tournois avec filtres
- 🔲 Création de tournoi
- 🔲 Détails et bracket
- 🔲 Inscription d'équipe
- 🔲 Gestion des classements

### Équipes
- ✅ Liste des équipes
- 🔲 Création d'équipe
- 🔲 Gestion des membres
- 🔲 Statistiques

### Matchs
- ✅ Liste des matchs (à venir, en direct, terminés)
- 🔲 Détails du match
- 🔲 Mise à jour des scores
- 🔲 Événements (buts, cartons, etc.)

## 🛠️ Technologies

| Technologie | Usage |
|-------------|-------|
| **flutter_bloc** | Gestion d'état |
| **dio** | Requêtes HTTP |
| **go_router** | Navigation |
| **get_it** | Injection de dépendances |
| **freezed** | Immutabilité des modèles |
| **firebase_auth** | Authentification |
| **firebase_messaging** | Notifications push |

## 🎨 Design System

L'application utilise Material Design 3 avec un thème personnalisé supportant les modes clair et sombre.

### Couleurs Principales

- **Primary**: #2563EB (Bleu)
- **Secondary**: #10B981 (Vert)
- **Accent**: #F59E0B (Orange)

### Couleurs par Sport

- Football: Vert
- Basketball: Orange
- Volleyball: Violet
- Tennis: Jaune

## 📱 Responsive Design

L'application est conçue mobile-first et s'adapte aux différentes tailles d'écran :

- **Mobile**: < 650px
- **Tablet**: 650px - 1100px
- **Desktop**: > 1100px

## 🔧 Configuration

### API Backend

Modifier l'URL de l'API dans `lib/core/constants/api_endpoints.dart` :

```dart
static const String baseUrl = 'http://votre-api.com/api';
```

### Firebase

1. Créer un projet Firebase
2. Télécharger les fichiers de configuration :
   - `google-services.json` (Android)
   - `GoogleService-Info.plist` (iOS)
3. Suivre les instructions de configuration Firebase

## 🧪 Tests

```bash
# Tests unitaires
flutter test

# Tests avec couverture
flutter test --coverage

# Tests d'intégration
flutter test integration_test/
```

## 📦 Build

```bash
# Android APK
flutter build apk --release

# Android App Bundle
flutter build appbundle --release

# iOS
flutter build ios --release

# Web
flutter build web --release
```

## 📝 Licence

MIT
