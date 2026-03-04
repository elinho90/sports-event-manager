import 'package:flutter/material.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_strings.dart';
import '../../../core/services/api_service.dart';
import 'create_team_page.dart';

class TeamsListPage extends StatefulWidget {
  const TeamsListPage({super.key});

  @override
  State<TeamsListPage> createState() => _TeamsListPageState();
}

class _TeamsListPageState extends State<TeamsListPage> {
  final ApiService _apiService = ApiService();
  
  List<dynamic> _teams = [];
  bool _isLoading = true;
  String _selectedSport = 'all';

  @override
  void initState() {
    super.initState();
    _loadTeams();
  }

  Future<void> _loadTeams() async {
    setState(() => _isLoading = true);
    
    try {
      final response = await _apiService.getTeams(
        sport: _selectedSport != 'all' ? _selectedSport : null,
      );
      
      if (mounted) {
        setState(() {
          _teams = response['data'] ?? [];
          _isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _teams = [];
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
        title: const Text(AppStrings.teams),
        actions: [
          IconButton(
            icon: const Icon(Icons.search),
            onPressed: () {
              // Navigate to search
            },
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: _loadTeams,
        child: Column(
          children: [
            _buildQuickFilters(),
            Expanded(
              child: _isLoading
                  ? const Center(child: CircularProgressIndicator())
                  : _teams.isEmpty
                      ? _buildEmptyState()
                      : _buildTeamsList(),
            ),
          ],
        ),
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () async {
          final result = await Navigator.of(context).push(
            MaterialPageRoute(builder: (_) => const CreateTeamPage()),
          );
          if (result == true) {
            _loadTeams();
          }
        },
        icon: const Icon(Icons.add),
        label: const Text('Nouvelle équipe'),
      ),
    );
  }

  Widget _buildEmptyState() {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(Icons.groups_outlined, size: 64, color: AppColors.textSecondary),
          const SizedBox(height: 16),
          Text(
            'Aucune équipe trouvée',
            style: TextStyle(color: AppColors.textSecondary, fontSize: 16),
          ),
          const SizedBox(height: 8),
          ElevatedButton(
            onPressed: () async {
              final result = await Navigator.of(context).push(
                MaterialPageRoute(builder: (_) => const CreateTeamPage()),
              );
              if (result == true) {
                _loadTeams();
              }
            },
            child: const Text('Créer une équipe'),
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
              _loadTeams();
            },
          ),
          _FilterChip(
            label: 'Football',
            isSelected: _selectedSport == 'football',
            onTap: () {
              setState(() => _selectedSport = 'football');
              _loadTeams();
            },
            color: AppColors.sportColors['football'],
          ),
          _FilterChip(
            label: 'Basketball',
            isSelected: _selectedSport == 'basketball',
            onTap: () {
              setState(() => _selectedSport = 'basketball');
              _loadTeams();
            },
            color: AppColors.sportColors['basketball'],
          ),
          _FilterChip(
            label: 'Volleyball',
            isSelected: _selectedSport == 'volleyball',
            onTap: () {
              setState(() => _selectedSport = 'volleyball');
              _loadTeams();
            },
            color: AppColors.sportColors['volleyball'],
          ),
        ],
      ),
    );
  }

  Widget _buildTeamsList() {
    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: _teams.length,
      itemBuilder: (context, index) {
        final team = _teams[index];
        return TeamCard(
          name: team['name'] ?? 'Sans nom',
          code: team['code'] ?? '--',
          sport: team['sport'] ?? 'other',
          membersCount: (team['members'] as List?)?.length ?? 0,
          captainName: team['captain']?['name'] ?? '-',
          onTap: () {
            // TODO: Navigation vers les détails
          },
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

class TeamCard extends StatelessWidget {
  final String name;
  final String code;
  final String sport;
  final int membersCount;
  final String captainName;
  final VoidCallback onTap;

  const TeamCard({
    super.key,
    required this.name,
    required this.code,
    required this.sport,
    required this.membersCount,
    required this.captainName,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final sportColor = AppColors.sportColors[sport] ?? AppColors.primary;

    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(16),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Row(
            children: [
              // Logo/Code
              Container(
                width: 56,
                height: 56,
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                    colors: [sportColor, sportColor.withOpacity(0.7)],
                  ),
                  borderRadius: BorderRadius.circular(14),
                ),
                child: Center(
                  child: Text(
                    code.length > 4 ? code.substring(0, 4) : code,
                    style: const TextStyle(
                      color: Colors.white,
                      fontWeight: FontWeight.bold,
                      fontSize: 16,
                    ),
                  ),
                ),
              ),
              const SizedBox(width: 16),
              // Info
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      name,
                      style: Theme.of(context).textTheme.titleMedium?.copyWith(
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const SizedBox(height: 4),
                    Row(
                      children: [
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                          decoration: BoxDecoration(
                            color: sportColor.withOpacity(0.1),
                            borderRadius: BorderRadius.circular(6),
                          ),
                          child: Text(
                            _getSportName(sport),
                            style: TextStyle(
                              color: sportColor,
                              fontSize: 10,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ),
                        const SizedBox(width: 8),
                        Icon(Icons.people_outline, size: 14, color: AppColors.textSecondary),
                        const SizedBox(width: 4),
                        Text(
                          '$membersCount joueurs',
                          style: Theme.of(context).textTheme.bodySmall,
                        ),
                      ],
                    ),
                    const SizedBox(height: 4),
                    Row(
                      children: [
                        Icon(Icons.star_outline, size: 14, color: AppColors.textSecondary),
                        const SizedBox(width: 4),
                        Text(
                          'Capitaine: $captainName',
                          style: Theme.of(context).textTheme.bodySmall,
                        ),
                      ],
                    ),
                  ],
                ),
              ),
              const Icon(Icons.chevron_right),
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
}
