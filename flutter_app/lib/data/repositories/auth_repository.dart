import 'package:dio/dio.dart';
import '../../core/utils/api_client.dart';
import '../../core/constants/api_endpoints.dart';
import '../models/user_model.dart';

/// Repository pour l'authentification
class AuthRepository {
  final Dio _dio = ApiClient.instance.dio;
  final ApiClient _apiClient = ApiClient.instance;

  /// Inscription
  Future<AuthResult> register({
    required String email,
    required String password,
    required String firstName,
    required String lastName,
    String? phone,
    String role = 'participant',
  }) async {
    try {
      final response = await _dio.post(
        ApiEndpoints.register,
        data: {
          'email': email,
          'password': password,
          'firstName': firstName,
          'lastName': lastName,
          if (phone != null) 'phone': phone,
          'role': role,
        },
      );

      final data = response.data['data'];
      await _apiClient.saveTokens(
        accessToken: data['accessToken'],
        refreshToken: data['refreshToken'],
      );

      return AuthResult(
        user: UserModel.fromJson(data['user']),
        accessToken: data['accessToken'],
        refreshToken: data['refreshToken'],
      );
    } on DioException catch (e) {
      throw ApiException.fromDioError(e);
    }
  }

  /// Connexion
  Future<AuthResult> login({
    required String email,
    required String password,
  }) async {
    try {
      final response = await _dio.post(
        ApiEndpoints.login,
        data: {
          'email': email,
          'password': password,
        },
      );

      final data = response.data['data'];
      await _apiClient.saveTokens(
        accessToken: data['accessToken'],
        refreshToken: data['refreshToken'],
      );

      return AuthResult(
        user: UserModel.fromJson(data['user']),
        accessToken: data['accessToken'],
        refreshToken: data['refreshToken'],
      );
    } on DioException catch (e) {
      throw ApiException.fromDioError(e);
    }
  }

  /// Déconnexion
  Future<void> logout() async {
    try {
      await _dio.post(ApiEndpoints.logout);
    } catch (e) {
      // Ignorer les erreurs de déconnexion
    } finally {
      await _apiClient.clearTokens();
    }
  }

  /// Obtenir l'utilisateur courant
  Future<UserModel?> getCurrentUser() async {
    try {
      final hasToken = await _apiClient.hasToken();
      if (!hasToken) return null;

      final response = await _dio.get(ApiEndpoints.me);
      return UserModel.fromJson(response.data['data']);
    } on DioException {
      return null;
    }
  }

  /// Changer le mot de passe
  Future<void> changePassword({
    required String currentPassword,
    required String newPassword,
  }) async {
    try {
      await _dio.put(
        ApiEndpoints.changePassword,
        data: {
          'currentPassword': currentPassword,
          'newPassword': newPassword,
        },
      );
    } on DioException catch (e) {
      throw ApiException.fromDioError(e);
    }
  }

  /// Mettre à jour le profil
  Future<UserModel> updateProfile({
    String? firstName,
    String? lastName,
    String? phone,
    String? avatar,
  }) async {
    try {
      final response = await _dio.put(
        ApiEndpoints.me,
        data: {
          if (firstName != null) 'firstName': firstName,
          if (lastName != null) 'lastName': lastName,
          if (phone != null) 'phone': phone,
          if (avatar != null) 'avatar': avatar,
        },
      );

      return UserModel.fromJson(response.data['data']);
    } on DioException catch (e) {
      throw ApiException.fromDioError(e);
    }
  }
}

/// Résultat d'authentification
class AuthResult {
  final UserModel user;
  final String accessToken;
  final String refreshToken;

  AuthResult({
    required this.user,
    required this.accessToken,
    required this.refreshToken,
  });
}
