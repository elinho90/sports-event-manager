import 'package:flutter/material.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_strings.dart';
import '../../../core/services/api_service.dart';

class CreateTournamentPage extends StatefulWidget {
  const CreateTournamentPage({super.key});

  @override
  State<CreateTournamentPage> createState() => _CreateTournamentPageState();
}

class _CreateTournamentPageState extends State<CreateTournamentPage> {
  final _formKey = GlobalKey<FormState>();
  final _nameController = TextEditingController();
  final _descriptionController = TextEditingController();
  final _venueController = TextEditingController();
  final _cityController = TextEditingController();
  final _maxTeamsController = TextEditingController(text: '16');
  final _minPlayersController = TextEditingController(text: '5');
  final _maxPlayersController = TextEditingController(text: '15');
  
  final ApiService _apiService = ApiService();
  
  String _selectedSport = 'football';
  String _selectedFormat = 'single_elimination';
  DateTime _startDate = DateTime.now().add(const Duration(days: 7));
  DateTime _endDate = DateTime.now().add(const Duration(days: 14));
  bool _isLoading = false;

  final List<Map<String, String>> _sports = [
    {'value': 'football', 'label': 'Football'},
    {'value': 'basketball', 'label': 'Basketball'},
    {'value': 'volleyball', 'label': 'Volleyball'},
    {'value': 'tennis', 'label': 'Tennis'},
    {'value': 'handball', 'label': 'Handball'},
    {'value': 'rugby', 'label': 'Rugby'},
  ];

  final List<Map<String, String>> _formats = [
    {'value': 'single_elimination', 'label': 'Élimination directe'},
    {'value': 'round_robin', 'label': 'Poules (Round Robin)'},
    {'value': 'groups_knockout', 'label': 'Groupes + Élimination'},
    {'value': 'swiss', 'label': 'Système Suisse'},
  ];

  @override
  void dispose() {
    _nameController.dispose();
    _descriptionController.dispose();
    _venueController.dispose();
    _cityController.dispose();
    _maxTeamsController.dispose();
    _minPlayersController.dispose();
    _maxPlayersController.dispose();
    super.dispose();
  }

  Future<void> _selectDate(BuildContext context, bool isStart) async {
    final DateTime? picked = await showDatePicker(
      context: context,
      initialDate: isStart ? _startDate : _endDate,
      firstDate: DateTime.now(),
      lastDate: DateTime.now().add(const Duration(days: 365)),
    );
    if (picked != null) {
      setState(() {
        if (isStart) {
          _startDate = picked;
          if (_endDate.isBefore(_startDate)) {
            _endDate = _startDate.add(const Duration(days: 1));
          }
        } else {
          _endDate = picked;
        }
      });
    }
  }

  void _createTournament() async {
    if (_formKey.currentState!.validate()) {
      setState(() => _isLoading = true);
      
      try {
        final tournamentData = {
          'name': _nameController.text.trim(),
          'description': _descriptionController.text.trim(),
          'sport': _selectedSport,
          'format': {'type': _selectedFormat},
          'schedule': {
            'startDate': _startDate.toIso8601String(),
            'endDate': _endDate.toIso8601String(),
          },
          'location': {
            'venue': _venueController.text.trim(),
            'city': _cityController.text.trim(),
          },
          'settings': {
            'maxTeams': int.parse(_maxTeamsController.text),
            'minPlayersPerTeam': int.parse(_minPlayersController.text),
            'maxPlayersPerTeam': int.parse(_maxPlayersController.text),
          },
        };
        
        await _apiService.createTournament(tournamentData);
        
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(
              content: Text('Tournoi créé avec succès !'),
              backgroundColor: AppColors.success,
            ),
          );
          Navigator.of(context).pop(true);
        }
      } catch (e) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: Text('Erreur: ${e.toString()}'),
              backgroundColor: AppColors.error,
            ),
          );
        }
      } finally {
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
        title: const Text('Nouveau Tournoi'),
      ),
      body: Form(
        key: _formKey,
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            // Nom du tournoi
            TextFormField(
              controller: _nameController,
              decoration: const InputDecoration(
                labelText: 'Nom du tournoi *',
                prefixIcon: Icon(Icons.emoji_events_outlined),
              ),
              validator: (value) {
                if (value == null || value.isEmpty) {
                  return 'Le nom est requis';
                }
                return null;
              },
            ),
            const SizedBox(height: 16),
            
            // Description
            TextFormField(
              controller: _descriptionController,
              decoration: const InputDecoration(
                labelText: 'Description',
                prefixIcon: Icon(Icons.description_outlined),
              ),
              maxLines: 3,
            ),
            const SizedBox(height: 16),
            
            // Sport
            DropdownButtonFormField<String>(
              value: _selectedSport,
              decoration: const InputDecoration(
                labelText: 'Sport *',
                prefixIcon: Icon(Icons.sports_soccer_outlined),
              ),
              items: _sports.map((sport) {
                return DropdownMenuItem(
                  value: sport['value'],
                  child: Text(sport['label']!),
                );
              }).toList(),
              onChanged: (value) {
                if (value != null) {
                  setState(() => _selectedSport = value);
                }
              },
            ),
            const SizedBox(height: 16),
            
            // Format
            DropdownButtonFormField<String>(
              value: _selectedFormat,
              decoration: const InputDecoration(
                labelText: 'Format *',
                prefixIcon: Icon(Icons.format_list_numbered_outlined),
              ),
              items: _formats.map((format) {
                return DropdownMenuItem(
                  value: format['value'],
                  child: Text(format['label']!),
                );
              }).toList(),
              onChanged: (value) {
                if (value != null) {
                  setState(() => _selectedFormat = value);
                }
              },
            ),
            const SizedBox(height: 24),
            
            // Dates
            Text('Dates', style: Theme.of(context).textTheme.titleMedium),
            const SizedBox(height: 12),
            Row(
              children: [
                Expanded(
                  child: InkWell(
                    onTap: () => _selectDate(context, true),
                    child: InputDecorator(
                      decoration: const InputDecoration(
                        labelText: 'Date de début',
                        prefixIcon: Icon(Icons.calendar_today_outlined),
                      ),
                      child: Text(_formatDate(_startDate)),
                    ),
                  ),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: InkWell(
                    onTap: () => _selectDate(context, false),
                    child: InputDecorator(
                      decoration: const InputDecoration(
                        labelText: 'Date de fin',
                        prefixIcon: Icon(Icons.calendar_today_outlined),
                      ),
                      child: Text(_formatDate(_endDate)),
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 24),
            
            // Lieu
            Text('Lieu', style: Theme.of(context).textTheme.titleMedium),
            const SizedBox(height: 12),
            TextFormField(
              controller: _venueController,
              decoration: const InputDecoration(
                labelText: 'Nom du lieu *',
                prefixIcon: Icon(Icons.stadium_outlined),
              ),
              validator: (value) {
                if (value == null || value.isEmpty) {
                  return 'Le lieu est requis';
                }
                return null;
              },
            ),
            const SizedBox(height: 16),
            TextFormField(
              controller: _cityController,
              decoration: const InputDecoration(
                labelText: 'Ville *',
                prefixIcon: Icon(Icons.location_city_outlined),
              ),
              validator: (value) {
                if (value == null || value.isEmpty) {
                  return 'La ville est requise';
                }
                return null;
              },
            ),
            const SizedBox(height: 24),
            
            // Paramètres
            Text('Paramètres', style: Theme.of(context).textTheme.titleMedium),
            const SizedBox(height: 12),
            Row(
              children: [
                Expanded(
                  child: TextFormField(
                    controller: _maxTeamsController,
                    decoration: const InputDecoration(
                      labelText: 'Max équipes',
                      prefixIcon: Icon(Icons.groups_outlined),
                    ),
                    keyboardType: TextInputType.number,
                    validator: (value) {
                      if (value == null || value.isEmpty) {
                        return 'Requis';
                      }
                      final number = int.tryParse(value);
                      if (number == null || number < 2) {
                        return 'Min 2';
                      }
                      return null;
                    },
                  ),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: TextFormField(
                    controller: _minPlayersController,
                    decoration: const InputDecoration(
                      labelText: 'Min joueurs',
                      prefixIcon: Icon(Icons.person_outline),
                    ),
                    keyboardType: TextInputType.number,
                  ),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: TextFormField(
                    controller: _maxPlayersController,
                    decoration: const InputDecoration(
                      labelText: 'Max joueurs',
                      prefixIcon: Icon(Icons.person_outline),
                    ),
                    keyboardType: TextInputType.number,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 32),
            
            // Bouton Créer
            ElevatedButton(
              onPressed: _isLoading ? null : _createTournament,
              child: _isLoading
                  ? const SizedBox(
                      height: 20,
                      width: 20,
                      child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                    )
                  : const Text('Créer le tournoi'),
            ),
          ],
        ),
      ),
    );
  }

  String _formatDate(DateTime date) {
    final months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
    return '${date.day} ${months[date.month - 1]} ${date.year}';
  }
}
