import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:equatable/equatable.dart';
import '../../../data/models/user_model.dart';
import '../../../core/services/api_service.dart';

part 'auth_event.dart';
part 'auth_state.dart';

class AuthBloc extends Bloc<AuthEvent, AuthState> {
  final ApiService _apiService = ApiService();
  
  AuthBloc() : super(AuthInitial()) {
    on<AuthCheckRequested>(_onCheckRequested);
    on<AuthLoginRequested>(_onLoginRequested);
    on<AuthRegisterRequested>(_onRegisterRequested);
    on<AuthLogoutRequested>(_onLogoutRequested);
  }

  Future<void> _onCheckRequested(
    AuthCheckRequested event,
    Emitter<AuthState> emit,
  ) async {
    emit(AuthLoading());
    
    try {
      final userData = await _apiService.getCurrentUser();
      if (userData != null) {
        final user = UserModel.fromJson(userData);
        emit(AuthAuthenticated(user));
      } else {
        emit(AuthUnauthenticated());
      }
    } catch (e) {
      emit(AuthUnauthenticated());
    }
  }

  Future<void> _onLoginRequested(
    AuthLoginRequested event,
    Emitter<AuthState> emit,
  ) async {
    emit(AuthLoading());
    
    try {
      final response = await _apiService.login(event.email, event.password);
      
      if (response['success'] == true && response['data'] != null) {
        final userData = response['data']['user'];
        final user = UserModel.fromJson(userData);
        emit(AuthAuthenticated(user));
      } else {
        emit(AuthError(response['message'] ?? 'Erreur de connexion'));
      }
    } catch (e) {
      String errorMessage = 'Erreur de connexion';
      if (e.toString().contains('401')) {
        errorMessage = 'Email ou mot de passe incorrect';
      } else if (e.toString().contains('connection')) {
        errorMessage = 'Impossible de contacter le serveur';
      }
      emit(AuthError(errorMessage));
    }
  }

  Future<void> _onRegisterRequested(
    AuthRegisterRequested event,
    Emitter<AuthState> emit,
  ) async {
    emit(AuthLoading());
    
    try {
      final response = await _apiService.register(
        email: event.email,
        password: event.password,
        firstName: event.firstName,
        lastName: event.lastName,
        phone: event.phone,
        role: event.role,
      );
      
      if (response['success'] == true && response['data'] != null) {
        final userData = response['data']['user'];
        final user = UserModel.fromJson(userData);
        emit(AuthAuthenticated(user));
      } else {
        emit(AuthError(response['message'] ?? 'Erreur d\'inscription'));
      }
    } catch (e) {
      String errorMessage = 'Erreur d\'inscription';
      if (e.toString().contains('409') || e.toString().contains('exists')) {
        errorMessage = 'Cet email est déjà utilisé';
      }
      emit(AuthError(errorMessage));
    }
  }

  Future<void> _onLogoutRequested(
    AuthLogoutRequested event,
    Emitter<AuthState> emit,
  ) async {
    emit(AuthLoading());
    
    try {
      await _apiService.logout();
      emit(AuthUnauthenticated());
    } catch (e) {
      emit(AuthUnauthenticated());
    }
  }
}
