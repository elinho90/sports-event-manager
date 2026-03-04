import 'package:flutter/material.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/services/api_service.dart';

class SearchPage extends StatefulWidget {
  const SearchPage({super.key});

  @override
  State<SearchPage> createState() => _SearchPageState();
}

class _SearchPageState extends State<SearchPage> with SingleTickerProviderStateMixin {
  late TabController _tabController;
  final _searchController = TextEditingController();
  final ApiService _apiService = ApiService();
  
  String _searchQuery = '';
  bool _isLoading = false;
  List<dynamic> _tournaments = [];
  List<dynamic> _teams = [];

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 2, vsync: this);
  }

  @override
  void dispose() {
    _tabController.dispose();
    _searchController.dispose();
    super.dispose();
  }

  void _search(String query) async {
    setState(() {
      _searchQuery = query.toLowerCase();
    });
    
    if (query.length >= 2) {
      setState(() => _isLoading = true);
      
      try {
        final tournamentsResponse = await _apiService.getTournaments(search: query, limit: 10);
        final teamsResponse = await _apiService.getTeams(search: query, limit: 10);
        
        if (mounted) {
          setState(() {
            _tournaments = tournamentsResponse['data'] ?? [];
            _teams = teamsResponse['data'] ?? [];
            _isLoading = false;
          });
        }
      } catch (e) {
        if (mounted) {
          setState(() => _isLoading = false);
        }
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: TextField(
          controller: _searchController,
          autofocus: true,
          decoration: InputDecoration(
            hintText: 'Rechercher...',
            border: InputBorder.none,
            filled: false,
            suffixIcon: _searchQuery.isNotEmpty
                ? IconButton(
                    icon: const Icon(Icons.clear),
                    onPressed: () {
                      _searchController.clear();
                      setState(() {
                        _searchQuery = '';
                        _tournaments = [];
                        _teams = [];
                      });
                    },
                  )
                : null,
          ),
          onChanged: _search,
        ),
        bottom: TabBar(
          controller: _tabController,
          tabs: const [
            Tab(text: 'Tournois'),
            Tab(text: 'Équipes'),
          ],
        ),
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : TabBarView(
              controller: _tabController,
              children: [
                _buildTournamentsTab(),
                _buildTeamsTab(),
              ],
            ),
    );
  }

  Widget _buildTournamentsTab() {
    if (_tournaments.isEmpty) {
      return _buildEmptyState(
        _searchQuery.isEmpty ? 'Tapez pour rechercher' : 'Aucun tournoi trouvé',
        Icons.emoji_events_outlined,
      );
    }

    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: _tournaments.length,
      itemBuilder: (context, index) {
        final tournament = _tournaments[index];
        final sport = tournament['sport'] ?? 'other';
        final sportColor = AppColors.sportColors[sport] ?? AppColors.primary;
        
        return Card(
          margin: const EdgeInsets.only(bottom: 12),
          child: ListTile(
            leading: Container(
              width: 48,
              height: 48,
              decoration: BoxDecoration(
                color: sportColor.withOpacity(0.1),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Icon(Icons.emoji_events, color: sportColor),
            ),
            title: Text(
              tournament['name'] ?? 'Sans nom',
              style: const TextStyle(fontWeight: FontWeight.w600),
            ),
            subtitle: Text(sport.toString().toUpperCase()),
            trailing: Container(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
              decoration: BoxDecoration(
                color: _getStatusColor(tournament['status']).withOpacity(0.1),
                borderRadius: BorderRadius.circular(8),
              ),
              child: Text(
                _getStatusLabel(tournament['status']),
                style: TextStyle(
                  color: _getStatusColor(tournament['status']),
                  fontSize: 10,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ),
            onTap: () {
              // TODO: Navigation vers le détail
            },
          ),
        );
      },
    );
  }

  Widget _buildTeamsTab() {
    if (_teams.isEmpty) {
      return _buildEmptyState(
        _searchQuery.isEmpty ? 'Tapez pour rechercher' : 'Aucune équipe trouvée',
        Icons.groups_outlined,
      );
    }

    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: _teams.length,
      itemBuilder: (context, index) {
        final team = _teams[index];
        final sport = team['sport'] ?? 'other';
        final sportColor = AppColors.sportColors[sport] ?? AppColors.primary;
        
        return Card(
          margin: const EdgeInsets.only(bottom: 12),
          child: ListTile(
            leading: Container(
              width: 48,
              height: 48,
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  colors: [sportColor, sportColor.withOpacity(0.7)],
                ),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Center(
                child: Text(
                  team['code'] ?? '--',
                  style: const TextStyle(
                    color: Colors.white,
                    fontWeight: FontWeight.bold,
                    fontSize: 14,
                  ),
                ),
              ),
            ),
            title: Text(
              team['name'] ?? 'Sans nom',
              style: const TextStyle(fontWeight: FontWeight.w600),
            ),
            subtitle: Text('${(team['members'] as List?)?.length ?? 0} joueurs'),
            trailing: const Icon(Icons.chevron_right),
            onTap: () {
              // TODO: Navigation vers le détail
            },
          ),
        );
      },
    );
  }

  Widget _buildEmptyState(String message, IconData icon) {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(icon, size: 64, color: AppColors.textSecondary),
          const SizedBox(height: 16),
          Text(
            message,
            style: TextStyle(color: AppColors.textSecondary),
          ),
        ],
      ),
    );
  }

  Color _getStatusColor(String? status) {
    return AppColors.tournamentStatusColors[status] ?? AppColors.textSecondary;
  }

  String _getStatusLabel(String? status) {
    switch (status) {
      case 'draft': return 'Brouillon';
      case 'registration_open': return 'Inscriptions';
      case 'in_progress': return 'En cours';
      case 'completed': return 'Terminé';
      default: return status ?? '-';
    }
  }
}
