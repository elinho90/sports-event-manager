/// Configuration des endpoints API
class ApiEndpoints {
  ApiEndpoints._();

  // Base URL - À configurer selon l'environnement
  static const String baseUrl = 'http://localhost:3000/api';
  
  // Auth
  static const String login = '/auth/login';
  static const String register = '/auth/register';
  static const String logout = '/auth/logout';
  static const String refreshToken = '/auth/refresh-token';
  static const String me = '/auth/me';
  static const String changePassword = '/auth/change-password';

  // Users
  static const String users = '/users';
  static String user(String id) => '/users/$id';
  static String userRole(String id) => '/users/$id/role';

  // Teams
  static const String teams = '/teams';
  static String team(String id) => '/teams/$id';
  static String teamMembers(String id) => '/teams/$id/members';
  static String teamMember(String teamId, String memberId) => '/teams/$teamId/members/$memberId';
  static String teamStatistics(String id) => '/teams/$id/statistics';

  // Tournaments
  static const String tournaments = '/tournaments';
  static String tournament(String id) => '/tournaments/$id';
  static String tournamentRegister(String id) => '/tournaments/$id/register';
  static String tournamentRegistration(String tournamentId, String teamId) => 
      '/tournaments/$tournamentId/registrations/$teamId';
  static String generateBracket(String id) => '/tournaments/$id/generate-bracket';
  static String tournamentStandings(String id) => '/tournaments/$id/standings';
  static String tournamentBracket(String id) => '/tournaments/$id/bracket';
  static String tournamentStatus(String id) => '/tournaments/$id/status';

  // Matches
  static const String matches = '/matches';
  static String match(String id) => '/matches/$id';
  static String matchScore(String id) => '/matches/$id/score';
  static String matchEvents(String id) => '/matches/$id/events';
  static String matchEvent(String matchId, String eventId) => '/matches/$matchId/events/$eventId';
  static String matchStatus(String id) => '/matches/$id/status';
  static String tournamentMatches(String tournamentId) => '/tournaments/$tournamentId/matches';

  // Export
  static String exportResults(String tournamentId) => '/export/tournaments/$tournamentId/results';
  static String exportStandings(String tournamentId) => '/export/tournaments/$tournamentId/standings';
  static String exportTeams(String tournamentId) => '/export/tournaments/$tournamentId/teams';
  static String exportPlayers(String tournamentId) => '/export/tournaments/$tournamentId/players';

  // Dashboard
  static const String dashboardStats = '/dashboard/stats';
  static String dashboardTournament(String id) => '/dashboard/tournaments/$id';
  static const String dashboardActivity = '/dashboard/activity';
}
