import 'package:flutter/material.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_strings.dart';

class MatchesListPage extends StatefulWidget {
  const MatchesListPage({super.key});

  @override
  State<MatchesListPage> createState() => _MatchesListPageState();
}

class _MatchesListPageState extends State<MatchesListPage> with SingleTickerProviderStateMixin {
  late TabController _tabController;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 3, vsync: this);
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text(AppStrings.matches),
        bottom: TabBar(
          controller: _tabController,
          tabs: const [
            Tab(text: 'À venir'),
            Tab(text: 'En direct'),
            Tab(text: 'Terminés'),
          ],
        ),
      ),
      body: TabBarView(
        controller: _tabController,
        children: [
          _MatchesList(status: 'scheduled'),
          _MatchesList(status: 'in_progress'),
          _MatchesList(status: 'completed'),
        ],
      ),
    );
  }
}

class _MatchesList extends StatelessWidget {
  final String status;

  const _MatchesList({required this.status});

  @override
  Widget build(BuildContext context) {
    // TODO: Charger les vrais matchs
    return RefreshIndicator(
      onRefresh: () async {
        // TODO: Rafraîchir
      },
      child: ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: 10,
        itemBuilder: (context, index) {
          return MatchCard(
            tournamentName: 'Tournoi de Football',
            roundName: index % 2 == 0 ? 'Quarts de finale' : 'Demi-finales',
            homeTeam: 'Équipe A',
            awayTeam: 'Équipe B',
            homeScore: status == 'completed' ? index + 1 : (status == 'in_progress' ? index : null),
            awayScore: status == 'completed' ? index : (status == 'in_progress' ? index + 1 : null),
            date: DateTime.now().add(Duration(hours: status == 'scheduled' ? index + 1 : -(index + 1))),
            venue: 'Stade Municipal',
            status: status,
            onTap: () {
              // TODO: Navigation vers les détails
            },
          );
        },
      ),
    );
  }
}

class MatchCard extends StatelessWidget {
  final String tournamentName;
  final String roundName;
  final String homeTeam;
  final String awayTeam;
  final int? homeScore;
  final int? awayScore;
  final DateTime date;
  final String venue;
  final String status;
  final VoidCallback onTap;

  const MatchCard({
    super.key,
    required this.tournamentName,
    required this.roundName,
    required this.homeTeam,
    required this.awayTeam,
    this.homeScore,
    this.awayScore,
    required this.date,
    required this.venue,
    required this.status,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(16),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            children: [
              // Header
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          tournamentName,
                          style: Theme.of(context).textTheme.bodySmall?.copyWith(
                            color: AppColors.primary,
                            fontWeight: FontWeight.w600,
                          ),
                          overflow: TextOverflow.ellipsis,
                        ),
                        Text(
                          roundName,
                          style: Theme.of(context).textTheme.bodySmall,
                        ),
                      ],
                    ),
                  ),
                  _StatusBadge(status: status),
                ],
              ),
              
              const SizedBox(height: 16),
              
              // Score
              Row(
                children: [
                  Expanded(
                    child: _TeamScore(
                      teamName: homeTeam,
                      score: homeScore,
                      isWinner: homeScore != null && awayScore != null && homeScore! > awayScore!,
                      isHome: true,
                    ),
                  ),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                    decoration: BoxDecoration(
                      color: status == 'in_progress' 
                          ? AppColors.error.withOpacity(0.1)
                          : AppColors.primary.withOpacity(0.1),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: status == 'scheduled'
                        ? Text(
                            '${date.hour.toString().padLeft(2, '0')}:${date.minute.toString().padLeft(2, '0')}',
                            style: Theme.of(context).textTheme.titleLarge?.copyWith(
                              fontWeight: FontWeight.bold,
                              color: AppColors.primary,
                            ),
                          )
                        : Text(
                            '${homeScore ?? 0} - ${awayScore ?? 0}',
                            style: Theme.of(context).textTheme.titleLarge?.copyWith(
                              fontWeight: FontWeight.bold,
                              color: status == 'in_progress' ? AppColors.error : AppColors.primary,
                            ),
                          ),
                  ),
                  Expanded(
                    child: _TeamScore(
                      teamName: awayTeam,
                      score: awayScore,
                      isWinner: homeScore != null && awayScore != null && awayScore! > homeScore!,
                      isHome: false,
                    ),
                  ),
                ],
              ),
              
              const SizedBox(height: 16),
              
              // Footer
              Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Icon(
                    Icons.location_on_outlined,
                    size: 14,
                    color: AppColors.textSecondary,
                  ),
                  const SizedBox(width: 4),
                  Text(
                    venue,
                    style: Theme.of(context).textTheme.bodySmall,
                  ),
                  const SizedBox(width: 16),
                  Icon(
                    Icons.calendar_today_outlined,
                    size: 14,
                    color: AppColors.textSecondary,
                  ),
                  const SizedBox(width: 4),
                  Text(
                    _formatDate(date),
                    style: Theme.of(context).textTheme.bodySmall,
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }

  String _formatDate(DateTime date) {
    final months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
    return '${date.day} ${months[date.month - 1]}';
  }
}

class _StatusBadge extends StatelessWidget {
  final String status;

  const _StatusBadge({required this.status});

  @override
  Widget build(BuildContext context) {
    Color color;
    String text;
    
    switch (status) {
      case 'scheduled':
        color = AppColors.info;
        text = 'Programmé';
        break;
      case 'in_progress':
        color = AppColors.error;
        text = 'EN DIRECT';
        break;
      case 'completed':
        color = AppColors.success;
        text = 'Terminé';
        break;
      default:
        color = AppColors.textSecondary;
        text = status;
    }

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
      decoration: BoxDecoration(
        color: color.withOpacity(0.1),
        borderRadius: BorderRadius.circular(6),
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
            const SizedBox(width: 4),
          ],
          Text(
            text,
            style: TextStyle(
              color: color,
              fontSize: 10,
              fontWeight: FontWeight.w600,
            ),
          ),
        ],
      ),
    );
  }
}

class _TeamScore extends StatelessWidget {
  final String teamName;
  final int? score;
  final bool isWinner;
  final bool isHome;

  const _TeamScore({
    required this.teamName,
    required this.score,
    required this.isWinner,
    required this.isHome,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Container(
          width: 50,
          height: 50,
          decoration: BoxDecoration(
            color: isWinner 
                ? AppColors.success.withOpacity(0.1) 
                : AppColors.primary.withOpacity(0.1),
            borderRadius: BorderRadius.circular(12),
          ),
          child: Center(
            child: Text(
              teamName.substring(0, 2).toUpperCase(),
              style: TextStyle(
                color: isWinner ? AppColors.success : AppColors.primary,
                fontWeight: FontWeight.bold,
                fontSize: 16,
              ),
            ),
          ),
        ),
        const SizedBox(height: 8),
        Text(
          teamName,
          style: Theme.of(context).textTheme.bodySmall?.copyWith(
            fontWeight: isWinner ? FontWeight.bold : null,
          ),
          textAlign: TextAlign.center,
          overflow: TextOverflow.ellipsis,
        ),
      ],
    );
  }
}
