import 'package:dio/dio.dart';
import '../constants/api_endpoints.dart';

/// Service HTTP simple pour les appels API
class ApiService {
  static final ApiService _instance = ApiService._internal();
  factory ApiService() => _instance;
  
  late final Dio _dio;
  String? _accessToken;

  ApiService._internal() {
    _dio = Dio(BaseOptions(
      baseUrl: ApiEndpoints.baseUrl,
      connectTimeout: const Duration(seconds: 30),
      receiveTimeout: const Duration(seconds: 30),
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    ));

    _dio.interceptors.add(InterceptorsWrapper(
      onRequest: (options, handler) {
        if (_accessToken != null) {
          options.headers['Authorization'] = 'Bearer $_accessToken';
        }
        return handler.next(options);
      },
      onError: (error, handler) {
        print('API Error: ${error.message}');
        return handler.next(error);
      },
    ));
  }

  void setToken(String? token) {
    _accessToken = token;
  }

  // ==================== AUTH ====================
  
  Future<Map<String, dynamic>> login(String email, String password) async {
    final response = await _dio.post(ApiEndpoints.login, data: {
      'email': email,
      'password': password,
    });
    if (response.data['data'] != null) {
      _accessToken = response.data['data']['accessToken'];
    }
    return response.data;
  }

  Future<Map<String, dynamic>> register({
    required String email,
    required String password,
    required String firstName,
    required String lastName,
    String? phone,
    String role = 'participant',
  }) async {
    final response = await _dio.post(ApiEndpoints.register, data: {
      'email': email,
      'password': password,
      'firstName': firstName,
      'lastName': lastName,
      if (phone != null) 'phone': phone,
      'role': role,
    });
    if (response.data['data'] != null) {
      _accessToken = response.data['data']['accessToken'];
    }
    return response.data;
  }

  Future<void> logout() async {
    try {
      await _dio.post(ApiEndpoints.logout);
    } catch (e) {
      // Ignore logout errors
    } finally {
      _accessToken = null;
    }
  }

  Future<Map<String, dynamic>?> getCurrentUser() async {
    try {
      final response = await _dio.get(ApiEndpoints.me);
      return response.data['data'];
    } catch (e) {
      return null;
    }
  }

  // ==================== TOURNAMENTS ====================

  Future<Map<String, dynamic>> getTournaments({
    int page = 1,
    int limit = 10,
    String? sport,
    String? status,
    String? search,
  }) async {
    final response = await _dio.get(ApiEndpoints.tournaments, queryParameters: {
      'page': page,
      'limit': limit,
      if (sport != null && sport != 'all') 'sport': sport,
      if (status != null && status != 'all') 'status': status,
      if (search != null && search.isNotEmpty) 'search': search,
    });
    return response.data;
  }

  Future<Map<String, dynamic>> getTournament(String id) async {
    final response = await _dio.get(ApiEndpoints.tournament(id));
    return response.data['data'];
  }

  Future<Map<String, dynamic>> createTournament(Map<String, dynamic> data) async {
    final response = await _dio.post(ApiEndpoints.tournaments, data: data);
    return response.data['data'];
  }

  Future<Map<String, dynamic>> updateTournament(String id, Map<String, dynamic> data) async {
    final response = await _dio.put(ApiEndpoints.tournament(id), data: data);
    return response.data['data'];
  }

  Future<void> deleteTournament(String id) async {
    await _dio.delete(ApiEndpoints.tournament(id));
  }

  Future<Map<String, dynamic>> registerTeam(String tournamentId, String teamId) async {
    final response = await _dio.post(ApiEndpoints.tournamentRegister(tournamentId), data: {
      'teamId': teamId,
    });
    return response.data['data'];
  }

  Future<void> generateBracket(String tournamentId) async {
    await _dio.post(ApiEndpoints.generateBracket(tournamentId));
  }

  Future<List<dynamic>> getStandings(String tournamentId) async {
    final response = await _dio.get(ApiEndpoints.tournamentStandings(tournamentId));
    return response.data['data'] ?? [];
  }

  // ==================== TEAMS ====================

  Future<Map<String, dynamic>> getTeams({
    int page = 1,
    int limit = 10,
    String? sport,
    String? search,
  }) async {
    final response = await _dio.get(ApiEndpoints.teams, queryParameters: {
      'page': page,
      'limit': limit,
      if (sport != null && sport != 'all') 'sport': sport,
      if (search != null && search.isNotEmpty) 'search': search,
    });
    return response.data;
  }

  Future<Map<String, dynamic>> getTeam(String id) async {
    final response = await _dio.get(ApiEndpoints.team(id));
    return response.data['data'];
  }

  Future<Map<String, dynamic>> createTeam(Map<String, dynamic> data) async {
    final response = await _dio.post(ApiEndpoints.teams, data: data);
    return response.data['data'];
  }

  Future<Map<String, dynamic>> updateTeam(String id, Map<String, dynamic> data) async {
    final response = await _dio.put(ApiEndpoints.team(id), data: data);
    return response.data['data'];
  }

  Future<void> deleteTeam(String id) async {
    await _dio.delete(ApiEndpoints.team(id));
  }

  Future<Map<String, dynamic>> addTeamMember(String teamId, Map<String, dynamic> memberData) async {
    final response = await _dio.post(ApiEndpoints.teamMembers(teamId), data: memberData);
    return response.data['data'];
  }

  Future<void> removeTeamMember(String teamId, String memberId) async {
    await _dio.delete(ApiEndpoints.teamMember(teamId, memberId));
  }

  // ==================== MATCHES ====================

  Future<Map<String, dynamic>> getMatches({
    int page = 1,
    int limit = 10,
    String? status,
    String? tournamentId,
  }) async {
    final response = await _dio.get(ApiEndpoints.matches, queryParameters: {
      'page': page,
      'limit': limit,
      if (status != null && status != 'all') 'status': status,
      if (tournamentId != null) 'tournamentId': tournamentId,
    });
    return response.data;
  }

  Future<Map<String, dynamic>> getMatch(String id) async {
    final response = await _dio.get(ApiEndpoints.match(id));
    return response.data['data'];
  }

  Future<Map<String, dynamic>> updateMatchScore(String id, Map<String, dynamic> scoreData) async {
    final response = await _dio.put(ApiEndpoints.matchScore(id), data: scoreData);
    return response.data['data'];
  }

  Future<Map<String, dynamic>> addMatchEvent(String matchId, Map<String, dynamic> eventData) async {
    final response = await _dio.post(ApiEndpoints.matchEvents(matchId), data: eventData);
    return response.data['data'];
  }

  // ==================== SEARCH ====================

  Future<Map<String, dynamic>> search(String query) async {
    final tournamentsResponse = await getTournaments(search: query, limit: 5);
    final teamsResponse = await getTeams(search: query, limit: 5);
    
    return {
      'tournaments': tournamentsResponse['data'] ?? [],
      'teams': teamsResponse['data'] ?? [],
    };
  }
}
