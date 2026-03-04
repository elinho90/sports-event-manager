import 'package:equatable/equatable.dart';

/// Modèle utilisateur
class UserModel extends Equatable {
  final String id;
  final String email;
  final UserProfile profile;
  final String role;
  final List<String> permissions;
  final List<TeamMembership> teamMemberships;
  final UserMetadata metadata;

  const UserModel({
    required this.id,
    required this.email,
    required this.profile,
    required this.role,
    this.permissions = const [],
    this.teamMemberships = const [],
    required this.metadata,
  });

  factory UserModel.fromJson(Map<String, dynamic> json) {
    return UserModel(
      id: json['_id'] ?? json['id'] ?? '',
      email: json['email'] ?? '',
      profile: UserProfile.fromJson(json['profile'] ?? {}),
      role: json['role'] ?? 'participant',
      permissions: List<String>.from(json['permissions'] ?? []),
      teamMemberships: (json['teamMemberships'] as List<dynamic>?)
          ?.map((e) => TeamMembership.fromJson(e))
          .toList() ?? [],
      metadata: UserMetadata.fromJson(json['metadata'] ?? {}),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      '_id': id,
      'email': email,
      'profile': profile.toJson(),
      'role': role,
      'permissions': permissions,
      'teamMemberships': teamMemberships.map((e) => e.toJson()).toList(),
      'metadata': metadata.toJson(),
    };
  }

  String get fullName => '${profile.firstName} ${profile.lastName}';

  bool get isAdmin => role == 'admin';
  bool get isOrganizer => role == 'organisateur' || isAdmin;
  bool get isParticipant => role == 'participant';

  UserModel copyWith({
    String? id,
    String? email,
    UserProfile? profile,
    String? role,
    List<String>? permissions,
    List<TeamMembership>? teamMemberships,
    UserMetadata? metadata,
  }) {
    return UserModel(
      id: id ?? this.id,
      email: email ?? this.email,
      profile: profile ?? this.profile,
      role: role ?? this.role,
      permissions: permissions ?? this.permissions,
      teamMemberships: teamMemberships ?? this.teamMemberships,
      metadata: metadata ?? this.metadata,
    );
  }

  @override
  List<Object?> get props => [id, email, profile, role, permissions, teamMemberships, metadata];
}

/// Profil utilisateur
class UserProfile extends Equatable {
  final String firstName;
  final String lastName;
  final String? phone;
  final String? avatar;
  final DateTime? dateOfBirth;
  final String? organizationName;

  const UserProfile({
    required this.firstName,
    required this.lastName,
    this.phone,
    this.avatar,
    this.dateOfBirth,
    this.organizationName,
  });

  factory UserProfile.fromJson(Map<String, dynamic> json) {
    return UserProfile(
      firstName: json['firstName'] ?? '',
      lastName: json['lastName'] ?? '',
      phone: json['phone'],
      avatar: json['avatar'],
      dateOfBirth: json['dateOfBirth'] != null 
          ? DateTime.tryParse(json['dateOfBirth']) 
          : null,
      organizationName: json['organizationName'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'firstName': firstName,
      'lastName': lastName,
      'phone': phone,
      'avatar': avatar,
      'dateOfBirth': dateOfBirth?.toIso8601String(),
      'organizationName': organizationName,
    };
  }

  @override
  List<Object?> get props => [firstName, lastName, phone, avatar, dateOfBirth, organizationName];
}

/// Appartenance à une équipe
class TeamMembership extends Equatable {
  final String teamId;
  final DateTime joinedAt;
  final String role;

  const TeamMembership({
    required this.teamId,
    required this.joinedAt,
    required this.role,
  });

  factory TeamMembership.fromJson(Map<String, dynamic> json) {
    return TeamMembership(
      teamId: json['teamId'] is Map ? json['teamId']['_id'] : json['teamId'] ?? '',
      joinedAt: DateTime.tryParse(json['joinedAt'] ?? '') ?? DateTime.now(),
      role: json['role'] ?? 'player',
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'teamId': teamId,
      'joinedAt': joinedAt.toIso8601String(),
      'role': role,
    };
  }

  @override
  List<Object?> get props => [teamId, joinedAt, role];
}

/// Métadonnées utilisateur
class UserMetadata extends Equatable {
  final DateTime createdAt;
  final DateTime updatedAt;
  final DateTime? lastLogin;
  final bool isActive;
  final bool emailVerified;

  const UserMetadata({
    required this.createdAt,
    required this.updatedAt,
    this.lastLogin,
    this.isActive = true,
    this.emailVerified = false,
  });

  factory UserMetadata.fromJson(Map<String, dynamic> json) {
    return UserMetadata(
      createdAt: DateTime.tryParse(json['createdAt'] ?? '') ?? DateTime.now(),
      updatedAt: DateTime.tryParse(json['updatedAt'] ?? '') ?? DateTime.now(),
      lastLogin: json['lastLogin'] != null ? DateTime.tryParse(json['lastLogin']) : null,
      isActive: json['isActive'] ?? true,
      emailVerified: json['emailVerified'] ?? false,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'createdAt': createdAt.toIso8601String(),
      'updatedAt': updatedAt.toIso8601String(),
      'lastLogin': lastLogin?.toIso8601String(),
      'isActive': isActive,
      'emailVerified': emailVerified,
    };
  }

  @override
  List<Object?> get props => [createdAt, updatedAt, lastLogin, isActive, emailVerified];
}
