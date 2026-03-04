import 'package:dio/dio.dart';
import '../../core/utils/api_client.dart';
import '../../core/constants/api_endpoints.dart';
import '../models/tournament_model.dart';

/// Repository pour les tournois
class TournamentRepository {
  final Dio _dio = ApiClient.instance.dio;

  /// Récupérer la liste des tournois
  Future<PaginatedResult<TournamentModel>> getTournaments({
    int page = 1,
    int limit = 10,
    String? sport,
    String? status,
    String? search,
    DateTime? startDate,
    DateTime? endDate,
  }) async {
    try {
      final response = await _dio.get(
        ApiEndpoints.tournaments,
        queryParameters: {
          'page': page,
          'limit': limit,
          if (sport != null) 'sport': sport,
          if (status != null) 'status': status,
          if (search != null) 'search': search,
          if (startDate != null) 'startDate': startDate.toIso8601String(),
          if (endDate != null) 'endDate': endDate.toIso8601String(),
        },
      );

      return PaginatedResult.fromJson(
        response.data,
        (json) => TournamentModel.fromJson(json),
      );
    } on DioException catch (e) {
      throw ApiException.fromDioError(e);
    }
  }

  /// Récupérer un tournoi par ID
  Future<TournamentModel> getTournament(String id) async {
    try {
      final response = await _dio.get(ApiEndpoints.tournament(id));
      return TournamentModel.fromJson(response.data['data']);
    } on DioException catch (e) {
      throw ApiException.fromDioError(e);
    }
  }

  /// Créer un tournoi
  Future<TournamentModel> createTournament(Map<String, dynamic> data) async {
    try {
      final response = await _dio.post(ApiEndpoints.tournaments, data: data);
      return TournamentModel.fromJson(response.data['data']);
    } on DioException catch (e) {
      throw ApiException.fromDioError(e);
    }
  }

  /// Mettre à jour un tournoi
  Future<TournamentModel> updateTournament(
    String id,
    Map<String, dynamic> data,
  ) async {
    try {
      final response = await _dio.put(ApiEndpoints.tournament(id), data: data);
      return TournamentModel.fromJson(response.data['data']);
    } on DioException catch (e) {
      throw ApiException.fromDioError(e);
    }
  }

  /// Supprimer un tournoi
  Future<void> deleteTournament(String id) async {
    try {
      await _dio.delete(ApiEndpoints.tournament(id));
    } on DioException catch (e) {
      throw ApiException.fromDioError(e);
    }
  }

  /// Inscrire une équipe
  Future<TournamentModel> registerTeam(String tournamentId, String teamId) async {
    try {
      final response = await _dio.post(
        ApiEndpoints.tournamentRegister(tournamentId),
        data: {'teamId': teamId},
      );
      return TournamentModel.fromJson(response.data['data']);
    } on DioException catch (e) {
      throw ApiException.fromDioError(e);
    }
  }

  /// Valider une inscription
  Future<TournamentModel> updateRegistration(
    String tournamentId,
    String teamId,
    String status,
  ) async {
    try {
      final response = await _dio.put(
        ApiEndpoints.tournamentRegistration(tournamentId, teamId),
        data: {'status': status},
      );
      return TournamentModel.fromJson(response.data['data']);
    } on DioException catch (e) {
      throw ApiException.fromDioError(e);
    }
  }

  /// Générer le bracket
  Future<void> generateBracket(String tournamentId) async {
    try {
      await _dio.post(ApiEndpoints.generateBracket(tournamentId));
    } on DioException catch (e) {
      throw ApiException.fromDioError(e);
    }
  }

  /// Récupérer les classements
  Future<List<Standing>> getStandings(String tournamentId) async {
    try {
      final response = await _dio.get(
        ApiEndpoints.tournamentStandings(tournamentId),
      );
      return (response.data['data'] as List)
          .map((e) => Standing.fromJson(e))
          .toList();
    } on DioException catch (e) {
      throw ApiException.fromDioError(e);
    }
  }
}

/// Résultat paginé
class PaginatedResult<T> {
  final List<T> data;
  final PaginationInfo pagination;

  PaginatedResult({
    required this.data,
    required this.pagination,
  });

  factory PaginatedResult.fromJson(
    Map<String, dynamic> json,
    T Function(Map<String, dynamic>) fromJson,
  ) {
    return PaginatedResult(
      data: (json['data'] as List)
          .map((e) => fromJson(e as Map<String, dynamic>))
          .toList(),
      pagination: PaginationInfo.fromJson(json['pagination'] ?? {}),
    );
  }

  bool get hasMore => pagination.page < pagination.pages;
}

class PaginationInfo {
  final int page;
  final int limit;
  final int total;
  final int pages;

  PaginationInfo({
    required this.page,
    required this.limit,
    required this.total,
    required this.pages,
  });

  factory PaginationInfo.fromJson(Map<String, dynamic> json) {
    return PaginationInfo(
      page: json['page'] ?? 1,
      limit: json['limit'] ?? 10,
      total: json['total'] ?? 0,
      pages: json['pages'] ?? 1,
    );
  }
}
