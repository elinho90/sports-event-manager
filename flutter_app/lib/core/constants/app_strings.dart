/// Chaînes de caractères de l'application
class AppStrings {
  AppStrings._();

  // Application
  static const String appName = 'Sports Event Manager';
  static const String appSlogan = 'Gérez vos tournois facilement';

  // Auth
  static const String login = 'Connexion';
  static const String register = 'Inscription';
  static const String logout = 'Déconnexion';
  static const String email = 'Email';
  static const String password = 'Mot de passe';
  static const String confirmPassword = 'Confirmer le mot de passe';
  static const String firstName = 'Prénom';
  static const String lastName = 'Nom';
  static const String phone = 'Téléphone';
  static const String forgotPassword = 'Mot de passe oublié ?';
  static const String noAccount = 'Pas encore de compte ?';
  static const String hasAccount = 'Déjà un compte ?';
  static const String createAccount = 'Créer un compte';

  // Navigation
  static const String home = 'Accueil';
  static const String tournaments = 'Tournois';
  static const String teams = 'Équipes';
  static const String matches = 'Matchs';
  static const String profile = 'Profil';
  static const String settings = 'Paramètres';
  static const String dashboard = 'Tableau de bord';

  // Tournaments
  static const String createTournament = 'Créer un tournoi';
  static const String editTournament = 'Modifier le tournoi';
  static const String tournamentDetails = 'Détails du tournoi';
  static const String registrationOpen = 'Inscriptions ouvertes';
  static const String registrationClosed = 'Inscriptions fermées';
  static const String inProgress = 'En cours';
  static const String completed = 'Terminé';
  static const String cancelled = 'Annulé';
  static const String registerTeam = 'Inscrire une équipe';
  static const String generateBracket = 'Générer le tableau';
  static const String standings = 'Classement';
  static const String bracket = 'Tableau';

  // Teams
  static const String createTeam = 'Créer une équipe';
  static const String editTeam = 'Modifier l\'équipe';
  static const String teamDetails = 'Détails de l\'équipe';
  static const String addMember = 'Ajouter un joueur';
  static const String members = 'Joueurs';
  static const String captain = 'Capitaine';

  // Matches
  static const String matchDetails = 'Détails du match';
  static const String updateScore = 'Mettre à jour le score';
  static const String scheduled = 'Programmé';
  static const String live = 'En direct';
  static const String finished = 'Terminé';
  static const String postponed = 'Reporté';

  // Sports
  static const String football = 'Football';
  static const String basketball = 'Basketball';
  static const String volleyball = 'Volleyball';
  static const String tennis = 'Tennis';
  static const String handball = 'Handball';
  static const String rugby = 'Rugby';
  static const String other = 'Autre';

  // Formats
  static const String elimination = 'Élimination directe';
  static const String roundRobin = 'Poules';
  static const String groupsKnockout = 'Groupes + Élimination';
  static const String swiss = 'Système suisse';

  // Actions
  static const String save = 'Enregistrer';
  static const String cancel = 'Annuler';
  static const String delete = 'Supprimer';
  static const String edit = 'Modifier';
  static const String view = 'Voir';
  static const String search = 'Rechercher';
  static const String filter = 'Filtrer';
  static const String refresh = 'Actualiser';
  static const String share = 'Partager';
  static const String export = 'Exporter';

  // Messages
  static const String loading = 'Chargement...';
  static const String noData = 'Aucune donnée disponible';
  static const String error = 'Une erreur est survenue';
  static const String success = 'Opération réussie';
  static const String confirm = 'Êtes-vous sûr ?';
  static const String confirmDelete = 'Voulez-vous vraiment supprimer ?';

  // Validation
  static const String required = 'Ce champ est requis';
  static const String invalidEmail = 'Email invalide';
  static const String passwordTooShort = 'Le mot de passe doit contenir au moins 6 caractères';
  static const String passwordsDoNotMatch = 'Les mots de passe ne correspondent pas';
}
