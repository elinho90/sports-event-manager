import 'package:dio/dio.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import '../constants/api_endpoints.dart';

/// Client API configuré avec Dio
class ApiClient {
  static ApiClient? _instance;
  late final Dio dio;
  late final FlutterSecureStorage _storage;

  static const String _accessTokenKey = 'access_token';
  static const String _refreshTokenKey = 'refresh_token';

  ApiClient._() {
    _storage = const FlutterSecureStorage();
    dio = Dio(BaseOptions(
      baseUrl: ApiEndpoints.baseUrl,
      connectTimeout: const Duration(seconds: 30),
      receiveTimeout: const Duration(seconds: 30),
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    ));

    _setupInterceptors();
  }

  static ApiClient get instance {
    _instance ??= ApiClient._();
    return _instance!;
  }

  void _setupInterceptors() {
    dio.interceptors.add(InterceptorsWrapper(
      onRequest: (options, handler) async {
        // Ajouter le token si disponible
        final token = await _storage.read(key: _accessTokenKey);
        if (token != null) {
          options.headers['Authorization'] = 'Bearer $token';
        }
        return handler.next(options);
      },
      onError: (error, handler) async {
        // Gérer l'expiration du token
        if (error.response?.statusCode == 401) {
          try {
            final refreshed = await _refreshToken();
            if (refreshed) {
              // Réessayer la requête
              final opts = error.requestOptions;
              final token = await _storage.read(key: _accessTokenKey);
              opts.headers['Authorization'] = 'Bearer $token';
              final response = await dio.fetch(opts);
              return handler.resolve(response);
            }
          } catch (e) {
            // Échec du refresh, déconnecter l'utilisateur
            await clearTokens();
          }
        }
        return handler.next(error);
      },
    ));

    // Logger en mode debug
    dio.interceptors.add(LogInterceptor(
      requestBody: true,
      responseBody: true,
      error: true,
    ));
  }

  Future<bool> _refreshToken() async {
    try {
      final refreshToken = await _storage.read(key: _refreshTokenKey);
      if (refreshToken == null) return false;

      final response = await Dio().post(
        '${ApiEndpoints.baseUrl}${ApiEndpoints.refreshToken}',
        data: {'refreshToken': refreshToken},
      );

      if (response.statusCode == 200 && response.data['success'] == true) {
        await saveTokens(
          accessToken: response.data['data']['accessToken'],
          refreshToken: response.data['data']['refreshToken'],
        );
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  }

  /// Sauvegarder les tokens
  Future<void> saveTokens({
    required String accessToken,
    required String refreshToken,
  }) async {
    await _storage.write(key: _accessTokenKey, value: accessToken);
    await _storage.write(key: _refreshTokenKey, value: refreshToken);
  }

  /// Supprimer les tokens
  Future<void> clearTokens() async {
    await _storage.delete(key: _accessTokenKey);
    await _storage.delete(key: _refreshTokenKey);
  }

  /// Vérifier si l'utilisateur est connecté
  Future<bool> hasToken() async {
    final token = await _storage.read(key: _accessTokenKey);
    return token != null;
  }
}

/// Extension pour simplifier les réponses API
extension DioResponseExtension on Response {
  bool get isSuccess => statusCode != null && statusCode! >= 200 && statusCode! < 300;
  
  T? getData<T>(T Function(Map<String, dynamic>) fromJson) {
    if (isSuccess && data != null && data['data'] != null) {
      return fromJson(data['data']);
    }
    return null;
  }
  
  List<T> getDataList<T>(T Function(Map<String, dynamic>) fromJson) {
    if (isSuccess && data != null && data['data'] != null) {
      return (data['data'] as List)
          .map((e) => fromJson(e as Map<String, dynamic>))
          .toList();
    }
    return [];
  }
  
  String? get errorMessage {
    if (data != null && data['message'] != null) {
      return data['message'];
    }
    return null;
  }
}

/// Exception API personnalisée
class ApiException implements Exception {
  final String message;
  final int? statusCode;
  final dynamic errors;

  ApiException({
    required this.message,
    this.statusCode,
    this.errors,
  });

  factory ApiException.fromDioError(DioException error) {
    String message = 'Une erreur est survenue';
    int? statusCode = error.response?.statusCode;
    dynamic errors;

    if (error.response?.data != null) {
      final data = error.response!.data;
      if (data is Map) {
        message = data['message'] ?? message;
        errors = data['errors'];
      }
    } else {
      switch (error.type) {
        case DioExceptionType.connectionTimeout:
        case DioExceptionType.sendTimeout:
        case DioExceptionType.receiveTimeout:
          message = 'Délai de connexion dépassé';
          break;
        case DioExceptionType.connectionError:
          message = 'Erreur de connexion au serveur';
          break;
        case DioExceptionType.cancel:
          message = 'Requête annulée';
          break;
        default:
          message = error.message ?? message;
      }
    }

    return ApiException(
      message: message,
      statusCode: statusCode,
      errors: errors,
    );
  }

  @override
  String toString() => message;
}
