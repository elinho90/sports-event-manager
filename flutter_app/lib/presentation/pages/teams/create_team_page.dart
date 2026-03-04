import 'package:flutter/material.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/services/api_service.dart';

class CreateTeamPage extends StatefulWidget {
  const CreateTeamPage({super.key});

  @override
  State<CreateTeamPage> createState() => _CreateTeamPageState();
}

class _CreateTeamPageState extends State<CreateTeamPage> {
  final _formKey = GlobalKey<FormState>();
  final _nameController = TextEditingController();
  final _codeController = TextEditingController();
  final _emailController = TextEditingController();
  final _phoneController = TextEditingController();
  
  final ApiService _apiService = ApiService();
  
  String _selectedSport = 'football';
  bool _isLoading = false;

  final List<Map<String, String>> _sports = [
    {'value': 'football', 'label': 'Football'},
    {'value': 'basketball', 'label': 'Basketball'},
    {'value': 'volleyball', 'label': 'Volleyball'},
    {'value': 'tennis', 'label': 'Tennis'},
    {'value': 'handball', 'label': 'Handball'},
    {'value': 'rugby', 'label': 'Rugby'},
  ];

  @override
  void dispose() {
    _nameController.dispose();
    _codeController.dispose();
    _emailController.dispose();
    _phoneController.dispose();
    super.dispose();
  }

  void _generateCode() {
    final name = _nameController.text.trim();
    if (name.isNotEmpty) {
      final code = name.substring(0, name.length >= 4 ? 4 : name.length).toUpperCase();
      setState(() {
        _codeController.text = code;
      });
    }
  }

  void _createTeam() async {
    if (_formKey.currentState!.validate()) {
      setState(() => _isLoading = true);
      
      try {
        final teamData = {
          'name': _nameController.text.trim(),
          'code': _codeController.text.trim().toUpperCase(),
          'sport': _selectedSport,
          'contact': {
            'email': _emailController.text.trim(),
            'phone': _phoneController.text.trim(),
          },
        };
        
        await _apiService.createTeam(teamData);
        
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(
              content: Text('Équipe créée avec succès !'),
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
        title: const Text('Nouvelle Équipe'),
      ),
      body: Form(
        key: _formKey,
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            // Nom de l'équipe
            TextFormField(
              controller: _nameController,
              decoration: const InputDecoration(
                labelText: 'Nom de l\'équipe *',
                prefixIcon: Icon(Icons.groups_outlined),
              ),
              onChanged: (_) => _generateCode(),
              validator: (value) {
                if (value == null || value.isEmpty) {
                  return 'Le nom est requis';
                }
                return null;
              },
            ),
            const SizedBox(height: 16),
            
            // Code
            TextFormField(
              controller: _codeController,
              decoration: InputDecoration(
                labelText: 'Code (4 caractères max) *',
                prefixIcon: const Icon(Icons.tag),
                suffixIcon: IconButton(
                  icon: const Icon(Icons.refresh),
                  onPressed: _generateCode,
                  tooltip: 'Générer automatiquement',
                ),
              ),
              textCapitalization: TextCapitalization.characters,
              maxLength: 10,
              validator: (value) {
                if (value == null || value.isEmpty) {
                  return 'Le code est requis';
                }
                return null;
              },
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
            const SizedBox(height: 24),
            
            // Contact
            Text('Contact (optionnel)', style: Theme.of(context).textTheme.titleMedium),
            const SizedBox(height: 12),
            TextFormField(
              controller: _emailController,
              decoration: const InputDecoration(
                labelText: 'Email',
                prefixIcon: Icon(Icons.email_outlined),
              ),
              keyboardType: TextInputType.emailAddress,
            ),
            const SizedBox(height: 16),
            TextFormField(
              controller: _phoneController,
              decoration: const InputDecoration(
                labelText: 'Téléphone',
                prefixIcon: Icon(Icons.phone_outlined),
              ),
              keyboardType: TextInputType.phone,
            ),
            const SizedBox(height: 32),
            
            // Bouton Créer
            ElevatedButton(
              onPressed: _isLoading ? null : _createTeam,
              child: _isLoading
                  ? const SizedBox(
                      height: 20,
                      width: 20,
                      child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                    )
                  : const Text('Créer l\'équipe'),
            ),
            
            const SizedBox(height: 16),
            
            // Info
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Icon(Icons.info_outline, color: AppColors.info),
                        const SizedBox(width: 8),
                        Text(
                          'Information',
                          style: Theme.of(context).textTheme.titleSmall?.copyWith(
                            color: AppColors.info,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    Text(
                      'Vous serez automatiquement désigné comme capitaine de cette équipe. '
                      'Vous pourrez ensuite ajouter des membres.',
                      style: Theme.of(context).textTheme.bodySmall,
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
