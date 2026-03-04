import 'package:flutter/material.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_strings.dart';
import '../../../core/services/api_service.dart';
import 'create_tournament_page.dart';

class TournamentsListPage extends StatefulWidget {
  const TournamentsListPage({super.key});

  @override
  State<TournamentsListPage> createState() => _TournamentsListPageState();
}

class _TournamentsListPageState extends State<TournamentsListPage> {
  final ApiService _apiService = ApiService();
  
  String _selectedSport = 'all';
  String _selectedStatus = 'all';
  List<dynamic> _tournaments = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadTournaments();
  }

  Future<void> _loadTournaments() async {
    setState(() => _isLoading = true);
    
    try {
      final response = await _apiService.getTournaments(
        sport: _selectedSport != 'all' ? _selectedSport : null,
        status: _selectedStatus != 'all' ? _selectedStatus : null,
      );
      
      if (mounted) {
        setState(() {
          _tournaments = response['data'] ?? [];
          _isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _tournaments = [];
          _isLoading = false;
        });
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Erreur de chargement: ${e.toString()}'),
            backgroundColor: AppColors.error,
          ),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text(AppStrings.tournaments),
        actions: [
          IconButton(
            icon: const Icon(Icons.search),
            onPressed: () {
              // Navigate to search
            },
          ),
          IconButton(
            icon: const Icon(Icons.filter_list),
            onPressed: () => _showFilterSheet(context),
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: _loadTournaments,
        child: Column(
          children: [
            _buildQuickFilters(),
            Expanded(
              child: _isLoading
                  ? const Center(child: CircularProgressIndicator())
                  : _tournaments.isEmpty
                      ? _buildEmptyState()
                      : _buildTournamentsList(),
            ),
          ],
        ),
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () async {
          final result = await Navigator.of(context).push(
            MaterialPageRoute(builder: (_) => const CreateTournamentPage()),
          );
          if (result == true) {
            _loadTournaments();
          }
        },
        icon: const Icon(Icons.add),
        label: const Text('Nouveau'),
      ),
    );
  }

  Widget _buildEmptyState() {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(Icons.emoji_events_outlined, size: 64, color: AppColors.textSecondary),
          const SizedBox(height: 16),
          Text(
            'Aucun tournoi trouvé',
            style: TextStyle(color: AppColors.textSecondary, fontSize: 16),
          ),
          const SizedBox(height: 8),
          ElevatedButton(
            onPressed: () async {
              final result = await Navigator.of(context).push(
                MaterialPageRoute(builder: (_) => const CreateTournamentPage()),
              );
              if (result == true) {
                _loadTournaments();
              }
            },
            child: const Text('Créer un tournoi'),
          ),
        ],
      ),
    );
  }

  Widget _buildQuickFilters() {
    return Container(
      height: 50,
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: ListView(
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.symmetric(horizontal: 16),
        children: [
          _FilterChip(
            label: 'Tous',
            isSelected: _selectedSport == 'all',
            onTap: () {
              setState(() => _selectedSport = 'all');
              _loadTournaments();
            },
          ),
          _FilterChip(
            label: 'Football',
            isSelected: _selectedSport == 'football',
            onTap: () {
              setState(() => _selectedSport = 'football');
              _loadTournaments();
            },
            color: AppColors.sportColors['football'],
          ),
          _FilterChip(
            label: 'Basketball',
            isSelected: _selectedSport == 'basketball',
            onTap: () {
              setState(() => _selectedSport = 'basketball');
              _loadTournaments();
            },
            color: AppColors.sportColors['basketball'],
          ),
          _FilterChip(
            label: 'Volleyball',
            isSelected: _selectedSport == 'volleyball',
            onTap: () {
              setState(() => _selectedSport = 'volleyball');
              _loadTournaments();
            },
            color: AppColors.sportColors['volleyball'],
          ),
          _FilterChip(
            label: 'Tennis',
            isSelected: _selectedSport == 'tennis',
            onTap: () {
              setState(() => _selectedSport = 'tennis');
              _loadTournaments();
            },
            color: AppColors.sportColors['tennis'],
          ),
        ],
      ),
    );
  }

  Widget _buildTournamentsList() {
    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: _tournaments.length,
      itemBuilder: (context, index) {
        final tournament = _tournaments[index];
        return TournamentCard(
          name: tournament['name'] ?? 'Sans nom',
          sport: tournament['sport'] ?? 'other',
          status: tournament['status'] ?? 'draft',
          venue: tournament['location']?['venue'] ?? '-',
          city: tournament['location']?['city'] ?? '-',
          date: tournament['schedule']?['startDate'] != null
              ? DateTime.parse(tournament['schedule']['startDate'])
              : DateTime.now(),
          teamsCount: (tournament['registeredTeams'] as List?)?.length ?? 0,
          maxTeams: tournament['settings']?['maxTeams'] ?? 16,
          onTap: () {
            // TODO: Navigation vers les détails
          },
        );
      },
    );
  }

  void _showFilterSheet(BuildContext context) {
    showModalBottomSheet(
      context: context,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (context) {
        return Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text(
                'Filtres',
                style: Theme.of(context).textTheme.headlineSmall,
              ),
              const SizedBox(height: 24),
              Text('Statut', style: Theme.of(context).textTheme.titleMedium),
              const SizedBox(height: 8),
              Wrap(
                spacing: 8,
                children: [
                  ChoiceChip(
                    label: const Text('Tous'),
                    selected: _selectedStatus == 'all',
                    onSelected: (selected) {
                      setState(() => _selectedStatus = 'all');
                      Navigator.pop(context);
                      _loadTournaments();
                    },
                  ),
                  ChoiceChip(
                    label: const Text('Inscriptions'),
                    selected: _selectedStatus == 'registration_open',
                    onSelected: (selected) {
                      setState(() => _selectedStatus = 'registration_open');
                      Navigator.pop(context);
                      _loadTournaments();
                    },
                  ),
                  ChoiceChip(
                    label: const Text('En cours'),
                    selected: _selectedStatus == 'in_progress',
                    onSelected: (selected) {
                      setState(() => _selectedStatus = 'in_progress');
                      Navigator.pop(context);
                      _loadTournaments();
                    },
                  ),
                  ChoiceChip(
                    label: const Text('Terminés'),
                    selected: _selectedStatus == 'completed',
                    onSelected: (selected) {
                      setState(() => _selectedStatus = 'completed');
                      Navigator.pop(context);
                      _loadTournaments();
                    },
                  ),
                ],
              ),
              const SizedBox(height: 24),
              ElevatedButton(
                onPressed: () => Navigator.pop(context),
                child: const Text('Fermer'),
              ),
            ],
          ),
        );
      },
    );
  }
}

class _FilterChip extends StatelessWidget {
  final String label;
  final bool isSelected;
  final VoidCallback onTap;
  final Color? color;

  const _FilterChip({
    required this.label,
    required this.isSelected,
    required this.onTap,
    this.color,
  });

  @override
  Widget build(BuildContext context) {
    final chipColor = color ?? AppColors.primary;
    
    return Padding(
      padding: const EdgeInsets.only(right: 8),
      child: FilterChip(
        label: Text(label),
        selected: isSelected,
        onSelected: (_) => onTap(),
        selectedColor: chipColor.withOpacity(0.2),
        checkmarkColor: chipColor,
        labelStyle: TextStyle(
          color: isSelected ? chipColor : null,
          fontWeight: isSelected ? FontWeight.w600 : null,
        ),
      ),
    );
  }
}

class TournamentCard extends StatelessWidget {
  final String name;
  final String sport;
  final String status;
  final String venue;
  final String city;
  final DateTime date;
  final int teamsCount;
  final int maxTeams;
  final VoidCallback onTap;

  const TournamentCard({
    super.key,
    required this.name,
    required this.sport,
    required this.status,
    required this.venue,
    required this.city,
    required this.date,
    required this.teamsCount,
    required this.maxTeams,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final sportColor = AppColors.sportColors[sport] ?? AppColors.primary;
    final statusColor = AppColors.tournamentStatusColors[status] ?? AppColors.textSecondary;

    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(16),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                    decoration: BoxDecoration(
                      color: sportColor.withOpacity(0.1),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Text(
                      _getSportName(sport),
                      style: TextStyle(
                        color: sportColor,
                        fontSize: 12,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                  const Spacer(),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                    decoration: BoxDecoration(
                      color: statusColor.withOpacity(0.1),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Text(
                      _getStatusName(status),
                      style: TextStyle(
                        color: statusColor,
                        fontSize: 10,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              Text(
                name,
                style: Theme.of(context).textTheme.titleLarge?.copyWith(
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 12),
              Row(
                children: [
                  _InfoItem(
                    icon: Icons.location_on_outlined,
                    text: '$venue, $city',
                  ),
                ],
              ),
              const SizedBox(height: 8),
              Row(
                children: [
                  _InfoItem(
                    icon: Icons.calendar_today_outlined,
                    text: _formatDate(date),
                  ),
                  const SizedBox(width: 16),
                  _InfoItem(
                    icon: Icons.groups_outlined,
                    text: '$teamsCount / $maxTeams équipes',
                  ),
                ],
              ),
              const SizedBox(height: 12),
              ClipRRect(
                borderRadius: BorderRadius.circular(4),
                child: LinearProgressIndicator(
                  value: maxTeams > 0 ? teamsCount / maxTeams : 0,
                  backgroundColor: sportColor.withOpacity(0.1),
                  valueColor: AlwaysStoppedAnimation<Color>(sportColor),
                  minHeight: 6,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  String _getSportName(String sport) {
    switch (sport) {
      case 'football': return 'Football';
      case 'basketball': return 'Basketball';
      case 'volleyball': return 'Volleyball';
      case 'tennis': return 'Tennis';
      case 'handball': return 'Handball';
      case 'rugby': return 'Rugby';
      default: return 'Autre';
    }
  }

  String _getStatusName(String status) {
    switch (status) {
      case 'draft': return 'Brouillon';
      case 'registration_open': return 'Inscriptions';
      case 'registration_closed': return 'Inscriptions fermées';
      case 'in_progress': return 'En cours';
      case 'completed': return 'Terminé';
      case 'cancelled': return 'Annulé';
      default: return status;
    }
  }

  String _formatDate(DateTime date) {
    final months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
    return '${date.day} ${months[date.month - 1]} ${date.year}';
  }
}

class _InfoItem extends StatelessWidget {
  final IconData icon;
  final String text;

  const _InfoItem({
    required this.icon,
    required this.text,
  });

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Icon(icon, size: 16, color: AppColors.textSecondary),
        const SizedBox(width: 4),
        Text(
          text,
          style: Theme.of(context).textTheme.bodySmall,
        ),
      ],
    );
  }
}
