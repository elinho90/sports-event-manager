import 'package:equatable/equatable.dart';

/// Modèle Tournoi
class TournamentModel extends Equatable {
  final String id;
  final String name;
  final String? description;
  final String sport;
  final TournamentFormat format;
  final TournamentSchedule schedule;
  final TournamentLocation location;
  final TournamentOrganizer organizer;
  final TournamentSettings settings;
  final List<TournamentTeam> teams;
  final TournamentBracket? bracket;
  final List<TournamentGroup>? groups;
  final List<Standing> standings;
  final List<Prize>? prizes;
  final String status;
  final TournamentMetadata metadata;

  const TournamentModel({
    required this.id,
    required this.name,
    this.description,
    required this.sport,
    required this.format,
    required this.schedule,
    required this.location,
    required this.organizer,
    required this.settings,
    this.teams = const [],
    this.bracket,
    this.groups,
    this.standings = const [],
    this.prizes,
    required this.status,
    required this.metadata,
  });

  factory TournamentModel.fromJson(Map<String, dynamic> json) {
    return TournamentModel(
      id: json['_id'] ?? json['id'] ?? '',
      name: json['name'] ?? '',
      description: json['description'],
      sport: json['sport'] ?? 'other',
      format: TournamentFormat.fromJson(json['format'] ?? {}),
      schedule: TournamentSchedule.fromJson(json['schedule'] ?? {}),
      location: TournamentLocation.fromJson(json['location'] ?? {}),
      organizer: TournamentOrganizer.fromJson(json['organizer'] ?? {}),
      settings: TournamentSettings.fromJson(json['settings'] ?? {}),
      teams: (json['teams'] as List<dynamic>?)
          ?.map((e) => TournamentTeam.fromJson(e))
          .toList() ?? [],
      bracket: json['bracket'] != null ? TournamentBracket.fromJson(json['bracket']) : null,
      groups: (json['groups'] as List<dynamic>?)
          ?.map((e) => TournamentGroup.fromJson(e))
          .toList(),
      standings: (json['standings'] as List<dynamic>?)
          ?.map((e) => Standing.fromJson(e))
          .toList() ?? [],
      prizes: (json['prizes'] as List<dynamic>?)
          ?.map((e) => Prize.fromJson(e))
          .toList(),
      status: json['status'] ?? 'draft',
      metadata: TournamentMetadata.fromJson(json['metadata'] ?? {}),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      '_id': id,
      'name': name,
      'description': description,
      'sport': sport,
      'format': format.toJson(),
      'schedule': schedule.toJson(),
      'location': location.toJson(),
      'organizer': organizer.toJson(),
      'settings': settings.toJson(),
      'teams': teams.map((e) => e.toJson()).toList(),
      'bracket': bracket?.toJson(),
      'groups': groups?.map((e) => e.toJson()).toList(),
      'standings': standings.map((e) => e.toJson()).toList(),
      'prizes': prizes?.map((e) => e.toJson()).toList(),
      'status': status,
      'metadata': metadata.toJson(),
    };
  }

  int get approvedTeamsCount => teams.where((t) => t.status == 'approved').length;
  int get pendingTeamsCount => teams.where((t) => t.status == 'pending').length;

  bool get isRegistrationOpen {
    final now = DateTime.now();
    return status == 'registration_open' &&
           now.isAfter(schedule.registrationStart) &&
           now.isBefore(schedule.registrationEnd);
  }

  @override
  List<Object?> get props => [id, name, sport, format, schedule, location, status];
}

/// Format du tournoi
class TournamentFormat extends Equatable {
  final String type;
  final int? groupCount;
  final int? teamsPerGroup;
  final int? qualifyingTeamsPerGroup;

  const TournamentFormat({
    required this.type,
    this.groupCount,
    this.teamsPerGroup,
    this.qualifyingTeamsPerGroup,
  });

  factory TournamentFormat.fromJson(Map<String, dynamic> json) {
    return TournamentFormat(
      type: json['type'] ?? 'elimination',
      groupCount: json['groupCount'],
      teamsPerGroup: json['teamsPerGroup'],
      qualifyingTeamsPerGroup: json['qualifyingTeamsPerGroup'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'type': type,
      'groupCount': groupCount,
      'teamsPerGroup': teamsPerGroup,
      'qualifyingTeamsPerGroup': qualifyingTeamsPerGroup,
    };
  }

  String get displayName {
    switch (type) {
      case 'elimination':
        return 'Élimination directe';
      case 'round_robin':
        return 'Poules';
      case 'groups_knockout':
        return 'Groupes + Élimination';
      case 'swiss':
        return 'Système suisse';
      default:
        return type;
    }
  }

  @override
  List<Object?> get props => [type, groupCount, teamsPerGroup, qualifyingTeamsPerGroup];
}

/// Planning du tournoi
class TournamentSchedule extends Equatable {
  final DateTime registrationStart;
  final DateTime registrationEnd;
  final DateTime tournamentStart;
  final DateTime tournamentEnd;

  const TournamentSchedule({
    required this.registrationStart,
    required this.registrationEnd,
    required this.tournamentStart,
    required this.tournamentEnd,
  });

  factory TournamentSchedule.fromJson(Map<String, dynamic> json) {
    return TournamentSchedule(
      registrationStart: DateTime.tryParse(json['registrationStart'] ?? '') ?? DateTime.now(),
      registrationEnd: DateTime.tryParse(json['registrationEnd'] ?? '') ?? DateTime.now(),
      tournamentStart: DateTime.tryParse(json['tournamentStart'] ?? '') ?? DateTime.now(),
      tournamentEnd: DateTime.tryParse(json['tournamentEnd'] ?? '') ?? DateTime.now(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'registrationStart': registrationStart.toIso8601String(),
      'registrationEnd': registrationEnd.toIso8601String(),
      'tournamentStart': tournamentStart.toIso8601String(),
      'tournamentEnd': tournamentEnd.toIso8601String(),
    };
  }

  @override
  List<Object?> get props => [registrationStart, registrationEnd, tournamentStart, tournamentEnd];
}

/// Lieu du tournoi
class TournamentLocation extends Equatable {
  final String venue;
  final String? address;
  final String city;
  final Coordinates? coordinates;

  const TournamentLocation({
    required this.venue,
    this.address,
    required this.city,
    this.coordinates,
  });

  factory TournamentLocation.fromJson(Map<String, dynamic> json) {
    return TournamentLocation(
      venue: json['venue'] ?? '',
      address: json['address'],
      city: json['city'] ?? '',
      coordinates: json['coordinates'] != null 
          ? Coordinates.fromJson(json['coordinates']) 
          : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'venue': venue,
      'address': address,
      'city': city,
      'coordinates': coordinates?.toJson(),
    };
  }

  @override
  List<Object?> get props => [venue, address, city, coordinates];
}

class Coordinates extends Equatable {
  final double lat;
  final double lng;

  const Coordinates({required this.lat, required this.lng});

  factory Coordinates.fromJson(Map<String, dynamic> json) {
    return Coordinates(
      lat: (json['lat'] as num?)?.toDouble() ?? 0,
      lng: (json['lng'] as num?)?.toDouble() ?? 0,
    );
  }

  Map<String, dynamic> toJson() => {'lat': lat, 'lng': lng};

  @override
  List<Object?> get props => [lat, lng];
}

/// Organisateur du tournoi
class TournamentOrganizer extends Equatable {
  final String userId;
  final String? organizationName;

  const TournamentOrganizer({
    required this.userId,
    this.organizationName,
  });

  factory TournamentOrganizer.fromJson(Map<String, dynamic> json) {
    return TournamentOrganizer(
      userId: json['userId'] is Map ? json['userId']['_id'] : json['userId'] ?? '',
      organizationName: json['organizationName'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'userId': userId,
      'organizationName': organizationName,
    };
  }

  @override
  List<Object?> get props => [userId, organizationName];
}

/// Paramètres du tournoi
class TournamentSettings extends Equatable {
  final int maxTeams;
  final int minTeams;
  final double registrationFee;
  final String currency;
  final int matchDuration;
  final int breakDuration;

  const TournamentSettings({
    required this.maxTeams,
    this.minTeams = 2,
    this.registrationFee = 0,
    this.currency = 'EUR',
    this.matchDuration = 90,
    this.breakDuration = 15,
  });

  factory TournamentSettings.fromJson(Map<String, dynamic> json) {
    return TournamentSettings(
      maxTeams: json['maxTeams'] ?? 16,
      minTeams: json['minTeams'] ?? 2,
      registrationFee: (json['registrationFee'] as num?)?.toDouble() ?? 0,
      currency: json['currency'] ?? 'EUR',
      matchDuration: json['matchDuration'] ?? 90,
      breakDuration: json['breakDuration'] ?? 15,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'maxTeams': maxTeams,
      'minTeams': minTeams,
      'registrationFee': registrationFee,
      'currency': currency,
      'matchDuration': matchDuration,
      'breakDuration': breakDuration,
    };
  }

  @override
  List<Object?> get props => [maxTeams, minTeams, registrationFee, currency];
}

/// Équipe inscrite au tournoi
class TournamentTeam extends Equatable {
  final String teamId;
  final DateTime registeredAt;
  final int? seedNumber;
  final String? groupAssignment;
  final String status;

  const TournamentTeam({
    required this.teamId,
    required this.registeredAt,
    this.seedNumber,
    this.groupAssignment,
    required this.status,
  });

  factory TournamentTeam.fromJson(Map<String, dynamic> json) {
    return TournamentTeam(
      teamId: json['teamId'] is Map ? json['teamId']['_id'] : json['teamId'] ?? '',
      registeredAt: DateTime.tryParse(json['registeredAt'] ?? '') ?? DateTime.now(),
      seedNumber: json['seedNumber'],
      groupAssignment: json['groupAssignment'],
      status: json['status'] ?? 'pending',
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'teamId': teamId,
      'registeredAt': registeredAt.toIso8601String(),
      'seedNumber': seedNumber,
      'groupAssignment': groupAssignment,
      'status': status,
    };
  }

  @override
  List<Object?> get props => [teamId, registeredAt, seedNumber, groupAssignment, status];
}

/// Bracket du tournoi
class TournamentBracket extends Equatable {
  final List<BracketRound> rounds;

  const TournamentBracket({required this.rounds});

  factory TournamentBracket.fromJson(Map<String, dynamic> json) {
    return TournamentBracket(
      rounds: (json['rounds'] as List<dynamic>?)
          ?.map((e) => BracketRound.fromJson(e))
          .toList() ?? [],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'rounds': rounds.map((e) => e.toJson()).toList(),
    };
  }

  @override
  List<Object?> get props => [rounds];
}

class BracketRound extends Equatable {
  final int roundNumber;
  final String roundName;
  final List<String> matches;

  const BracketRound({
    required this.roundNumber,
    required this.roundName,
    required this.matches,
  });

  factory BracketRound.fromJson(Map<String, dynamic> json) {
    return BracketRound(
      roundNumber: json['roundNumber'] ?? 0,
      roundName: json['roundName'] ?? '',
      matches: (json['matches'] as List<dynamic>?)
          ?.map((e) => e is Map ? e['_id'] ?? '' : e.toString())
          .toList() ?? [],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'roundNumber': roundNumber,
      'roundName': roundName,
      'matches': matches,
    };
  }

  @override
  List<Object?> get props => [roundNumber, roundName, matches];
}

/// Groupe du tournoi
class TournamentGroup extends Equatable {
  final String name;
  final List<String> teams;

  const TournamentGroup({required this.name, required this.teams});

  factory TournamentGroup.fromJson(Map<String, dynamic> json) {
    return TournamentGroup(
      name: json['name'] ?? '',
      teams: (json['teams'] as List<dynamic>?)
          ?.map((e) => e is Map ? e['_id'] ?? '' : e.toString())
          .toList() ?? [],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'name': name,
      'teams': teams,
    };
  }

  @override
  List<Object?> get props => [name, teams];
}

/// Classement
class Standing extends Equatable {
  final String teamId;
  final String? group;
  final int position;
  final int points;
  final int played;
  final int won;
  final int drawn;
  final int lost;
  final int goalsFor;
  final int goalsAgainst;
  final int goalDifference;

  const Standing({
    required this.teamId,
    this.group,
    required this.position,
    required this.points,
    required this.played,
    required this.won,
    required this.drawn,
    required this.lost,
    required this.goalsFor,
    required this.goalsAgainst,
    required this.goalDifference,
  });

  factory Standing.fromJson(Map<String, dynamic> json) {
    return Standing(
      teamId: json['teamId'] is Map ? json['teamId']['_id'] : json['teamId'] ?? '',
      group: json['group'],
      position: json['position'] ?? 0,
      points: json['points'] ?? 0,
      played: json['played'] ?? 0,
      won: json['won'] ?? 0,
      drawn: json['drawn'] ?? 0,
      lost: json['lost'] ?? 0,
      goalsFor: json['goalsFor'] ?? 0,
      goalsAgainst: json['goalsAgainst'] ?? 0,
      goalDifference: json['goalDifference'] ?? 0,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'teamId': teamId,
      'group': group,
      'position': position,
      'points': points,
      'played': played,
      'won': won,
      'drawn': drawn,
      'lost': lost,
      'goalsFor': goalsFor,
      'goalsAgainst': goalsAgainst,
      'goalDifference': goalDifference,
    };
  }

  @override
  List<Object?> get props => [teamId, position, points, played, goalDifference];
}

/// Prix
class Prize extends Equatable {
  final int position;
  final String? description;
  final double? value;

  const Prize({required this.position, this.description, this.value});

  factory Prize.fromJson(Map<String, dynamic> json) {
    return Prize(
      position: json['position'] ?? 0,
      description: json['description'],
      value: (json['value'] as num?)?.toDouble(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'position': position,
      'description': description,
      'value': value,
    };
  }

  @override
  List<Object?> get props => [position, description, value];
}

/// Métadonnées
class TournamentMetadata extends Equatable {
  final DateTime createdAt;
  final DateTime updatedAt;
  final bool isPublic;

  const TournamentMetadata({
    required this.createdAt,
    required this.updatedAt,
    this.isPublic = true,
  });

  factory TournamentMetadata.fromJson(Map<String, dynamic> json) {
    return TournamentMetadata(
      createdAt: DateTime.tryParse(json['createdAt'] ?? '') ?? DateTime.now(),
      updatedAt: DateTime.tryParse(json['updatedAt'] ?? '') ?? DateTime.now(),
      isPublic: json['isPublic'] ?? true,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'createdAt': createdAt.toIso8601String(),
      'updatedAt': updatedAt.toIso8601String(),
      'isPublic': isPublic,
    };
  }

  @override
  List<Object?> get props => [createdAt, updatedAt, isPublic];
}
