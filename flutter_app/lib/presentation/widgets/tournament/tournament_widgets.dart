import 'package:flutter/material.dart';
import '../../../core/constants/app_colors.dart';
import '../../../data/models/tournament_model.dart';

/// Widget de classement
class StandingsTable extends StatelessWidget {
  final List<Standing> standings;
  final String? highlightTeamId;

  const StandingsTable({
    super.key,
    required this.standings,
    this.highlightTeamId,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Column(
        children: [
          // Header
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
            decoration: BoxDecoration(
              color: AppColors.primary.withOpacity(0.1),
              borderRadius: const BorderRadius.vertical(top: Radius.circular(16)),
            ),
            child: Row(
              children: [
                const SizedBox(width: 30, child: Text('#', style: TextStyle(fontWeight: FontWeight.bold))),
                const Expanded(flex: 3, child: Text('Équipe', style: TextStyle(fontWeight: FontWeight.bold))),
                _headerCell('J'),
                _headerCell('G'),
                _headerCell('N'),
                _headerCell('P'),
                _headerCell('Diff'),
                _headerCell('Pts', highlight: true),
              ],
            ),
          ),
          // Rows
          ...standings.asMap().entries.map((entry) {
            final index = entry.key;
            final standing = entry.value;
            final isHighlighted = standing.teamId == highlightTeamId;

            return Container(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
              decoration: BoxDecoration(
                color: isHighlighted
                    ? AppColors.primary.withOpacity(0.05)
                    : (index.isEven ? Colors.transparent : Colors.grey.withOpacity(0.03)),
                border: isHighlighted
                    ? Border.all(color: AppColors.primary, width: 2)
                    : null,
              ),
              child: Row(
                children: [
                  SizedBox(
                    width: 30,
                    child: _positionBadge(standing.position),
                  ),
                  Expanded(
                    flex: 3,
                    child: Text(
                      'Équipe ${standing.teamId.substring(0, 4)}',
                      style: TextStyle(
                        fontWeight: isHighlighted ? FontWeight.bold : null,
                      ),
                      overflow: TextOverflow.ellipsis,
                    ),
                  ),
                  _dataCell('${standing.played}'),
                  _dataCell('${standing.won}', color: AppColors.success),
                  _dataCell('${standing.drawn}'),
                  _dataCell('${standing.lost}', color: AppColors.error),
                  _dataCell(
                    '${standing.goalDifference > 0 ? '+' : ''}${standing.goalDifference}',
                    color: standing.goalDifference > 0
                        ? AppColors.success
                        : (standing.goalDifference < 0 ? AppColors.error : null),
                  ),
                  _dataCell(
                    '${standing.points}',
                    fontWeight: FontWeight.bold,
                    color: AppColors.primary,
                  ),
                ],
              ),
            );
          }),
        ],
      ),
    );
  }

  Widget _headerCell(String text, {bool highlight = false}) {
    return SizedBox(
      width: 35,
      child: Text(
        text,
        style: TextStyle(
          fontWeight: FontWeight.bold,
          color: highlight ? AppColors.primary : null,
        ),
        textAlign: TextAlign.center,
      ),
    );
  }

  Widget _dataCell(String text, {Color? color, FontWeight? fontWeight}) {
    return SizedBox(
      width: 35,
      child: Text(
        text,
        style: TextStyle(
          color: color,
          fontWeight: fontWeight,
        ),
        textAlign: TextAlign.center,
      ),
    );
  }

  Widget _positionBadge(int position) {
    Color bgColor;
    Color textColor = Colors.white;

    switch (position) {
      case 1:
        bgColor = const Color(0xFFFFD700); // Or
        textColor = Colors.black;
        break;
      case 2:
        bgColor = const Color(0xFFC0C0C0); // Argent
        textColor = Colors.black;
        break;
      case 3:
        bgColor = const Color(0xFFCD7F32); // Bronze
        break;
      default:
        return Text(
          '$position',
          style: const TextStyle(fontWeight: FontWeight.w500),
        );
    }

    return Container(
      width: 24,
      height: 24,
      decoration: BoxDecoration(
        color: bgColor,
        shape: BoxShape.circle,
      ),
      child: Center(
        child: Text(
          '$position',
          style: TextStyle(
            color: textColor,
            fontSize: 12,
            fontWeight: FontWeight.bold,
          ),
        ),
      ),
    );
  }
}

/// Widget de bracket de tournoi
class TournamentBracket extends StatelessWidget {
  final TournamentBracket bracketData;

  const TournamentBracket({
    super.key,
    required this.bracketData,
  });

  @override
  Widget build(BuildContext context) {
    // TODO: Implémenter l'affichage du bracket
    return const Center(
      child: Text('Bracket à implémenter'),
    );
  }
}

/// Carte de statistiques du tournoi
class TournamentStatsCard extends StatelessWidget {
  final String title;
  final List<TournamentStat> stats;

  const TournamentStatsCard({
    super.key,
    required this.title,
    required this.stats,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              title,
              style: Theme.of(context).textTheme.titleMedium?.copyWith(
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 16),
            ...stats.map((stat) => Padding(
              padding: const EdgeInsets.only(bottom: 12),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Row(
                    children: [
                      Icon(stat.icon, size: 20, color: stat.color ?? AppColors.textSecondary),
                      const SizedBox(width: 8),
                      Text(stat.label),
                    ],
                  ),
                  Text(
                    stat.value,
                    style: TextStyle(
                      fontWeight: FontWeight.bold,
                      color: stat.color,
                    ),
                  ),
                ],
              ),
            )),
          ],
        ),
      ),
    );
  }
}

class TournamentStat {
  final IconData icon;
  final String label;
  final String value;
  final Color? color;

  const TournamentStat({
    required this.icon,
    required this.label,
    required this.value,
    this.color,
  });
}

/// Badge de sport
class SportBadge extends StatelessWidget {
  final String sport;
  final bool large;

  const SportBadge({
    super.key,
    required this.sport,
    this.large = false,
  });

  @override
  Widget build(BuildContext context) {
    final color = AppColors.sportColors[sport] ?? AppColors.primary;

    return Container(
      padding: EdgeInsets.symmetric(
        horizontal: large ? 12 : 8,
        vertical: large ? 6 : 4,
      ),
      decoration: BoxDecoration(
        color: color.withOpacity(0.1),
        borderRadius: BorderRadius.circular(large ? 12 : 8),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(
            _getSportIcon(sport),
            size: large ? 18 : 14,
            color: color,
          ),
          const SizedBox(width: 6),
          Text(
            _getSportName(sport),
            style: TextStyle(
              color: color,
              fontSize: large ? 14 : 12,
              fontWeight: FontWeight.w600,
            ),
          ),
        ],
      ),
    );
  }

  IconData _getSportIcon(String sport) {
    switch (sport) {
      case 'football':
        return Icons.sports_soccer;
      case 'basketball':
        return Icons.sports_basketball;
      case 'volleyball':
        return Icons.sports_volleyball;
      case 'tennis':
        return Icons.sports_tennis;
      case 'handball':
        return Icons.sports_handball;
      case 'rugby':
        return Icons.sports_rugby;
      default:
        return Icons.sports;
    }
  }

  String _getSportName(String sport) {
    switch (sport) {
      case 'football':
        return 'Football';
      case 'basketball':
        return 'Basketball';
      case 'volleyball':
        return 'Volleyball';
      case 'tennis':
        return 'Tennis';
      case 'handball':
        return 'Handball';
      case 'rugby':
        return 'Rugby';
      default:
        return 'Autre';
    }
  }
}

/// Badge de statut du tournoi
class TournamentStatusBadge extends StatelessWidget {
  final String status;

  const TournamentStatusBadge({
    super.key,
    required this.status,
  });

  @override
  Widget build(BuildContext context) {
    final color = AppColors.tournamentStatusColors[status] ?? AppColors.textSecondary;

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: color.withOpacity(0.1),
        borderRadius: BorderRadius.circular(20),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          if (status == 'in_progress') ...[
            Container(
              width: 8,
              height: 8,
              decoration: BoxDecoration(
                color: color,
                shape: BoxShape.circle,
              ),
            ),
            const SizedBox(width: 6),
          ],
          Text(
            _getStatusName(status),
            style: TextStyle(
              color: color,
              fontSize: 11,
              fontWeight: FontWeight.w600,
            ),
          ),
        ],
      ),
    );
  }

  String _getStatusName(String status) {
    switch (status) {
      case 'draft':
        return 'Brouillon';
      case 'registration_open':
        return 'Inscriptions ouvertes';
      case 'registration_closed':
        return 'Inscriptions fermées';
      case 'in_progress':
        return 'En cours';
      case 'completed':
        return 'Terminé';
      case 'cancelled':
        return 'Annulé';
      default:
        return status;
    }
  }
}
