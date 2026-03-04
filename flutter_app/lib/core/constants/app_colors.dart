import 'package:flutter/material.dart';

/// Couleurs de l'application
class AppColors {
  AppColors._();

  // Couleurs primaires
  static const Color primary = Color(0xFF2563EB);
  static const Color primaryLight = Color(0xFF3B82F6);
  static const Color primaryDark = Color(0xFF1D4ED8);

  // Couleurs secondaires
  static const Color secondary = Color(0xFF10B981);
  static const Color secondaryLight = Color(0xFF34D399);
  static const Color secondaryDark = Color(0xFF059669);

  // Couleurs d'accent
  static const Color accent = Color(0xFFF59E0B);
  static const Color accentLight = Color(0xFFFBBF24);
  static const Color accentDark = Color(0xFFD97706);

  // Couleurs de fond
  static const Color background = Color(0xFFF8FAFC);
  static const Color backgroundDark = Color(0xFF0F172A);
  static const Color surface = Color(0xFFFFFFFF);
  static const Color surfaceDark = Color(0xFF1E293B);

  // Couleurs de texte
  static const Color textPrimary = Color(0xFF1E293B);
  static const Color textSecondary = Color(0xFF64748B);
  static const Color textLight = Color(0xFFF8FAFC);

  // Couleurs d'état
  static const Color success = Color(0xFF22C55E);
  static const Color warning = Color(0xFFF59E0B);
  static const Color error = Color(0xFFEF4444);
  static const Color info = Color(0xFF3B82F6);

  // Couleurs des sports
  static const Map<String, Color> sportColors = {
    'football': Color(0xFF22C55E),
    'basketball': Color(0xFFF97316),
    'volleyball': Color(0xFF8B5CF6),
    'tennis': Color(0xFFEAB308),
    'handball': Color(0xFFEC4899),
    'rugby': Color(0xFF14B8A6),
    'other': Color(0xFF6B7280),
  };

  // Couleurs de statut tournoi
  static const Map<String, Color> tournamentStatusColors = {
    'draft': Color(0xFF6B7280),
    'registration_open': Color(0xFF3B82F6),
    'registration_closed': Color(0xFFF59E0B),
    'in_progress': Color(0xFF22C55E),
    'completed': Color(0xFF8B5CF6),
    'cancelled': Color(0xFFEF4444),
  };

  // Gradients
  static const LinearGradient primaryGradient = LinearGradient(
    colors: [primary, primaryLight],
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
  );

  static const LinearGradient secondaryGradient = LinearGradient(
    colors: [secondary, secondaryLight],
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
  );

  static const LinearGradient darkGradient = LinearGradient(
    colors: [Color(0xFF1E293B), Color(0xFF334155)],
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
  );
}
