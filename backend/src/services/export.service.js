const { Parser } = require('json2csv');
const { Tournament, Match, Team } = require('../models');
const { ApiError } = require('../middleware');

class ExportService {
    /**
     * Export des résultats du tournoi en CSV
     */
    async exportTournamentResults(tournamentId) {
        const tournament = await Tournament.findById(tournamentId);

        if (!tournament) {
            throw ApiError.notFound('Tournoi non trouvé');
        }

        const matches = await Match.find({ tournamentId })
            .populate('homeTeam.teamId', 'name')
            .populate('awayTeam.teamId', 'name')
            .sort({ 'round.number': 1, matchNumber: 1 });

        const matchesData = matches.map(match => ({
            match_number: match.matchNumber,
            round: match.round.name,
            group: match.group || '-',
            date: match.schedule.date ? match.schedule.date.toISOString().split('T')[0] : '-',
            home_team: match.homeTeam?.name || 'TBD',
            home_score: match.score?.home ?? '-',
            away_score: match.score?.away ?? '-',
            away_team: match.awayTeam?.name || 'TBD',
            status: this.translateStatus(match.status),
            venue: match.schedule?.venue || '-'
        }));

        const fields = [
            { label: 'N° Match', value: 'match_number' },
            { label: 'Tour', value: 'round' },
            { label: 'Groupe', value: 'group' },
            { label: 'Date', value: 'date' },
            { label: 'Équipe Domicile', value: 'home_team' },
            { label: 'Score Dom.', value: 'home_score' },
            { label: 'Score Ext.', value: 'away_score' },
            { label: 'Équipe Extérieur', value: 'away_team' },
            { label: 'Statut', value: 'status' },
            { label: 'Lieu', value: 'venue' }
        ];

        const parser = new Parser({ fields, delimiter: ';' });
        return {
            csv: parser.parse(matchesData),
            filename: `resultats_${tournament.name.replace(/\s+/g, '_')}_${Date.now()}.csv`
        };
    }

    /**
     * Export du classement en CSV
     */
    async exportStandings(tournamentId) {
        const tournament = await Tournament.findById(tournamentId)
            .populate('standings.teamId', 'name code');

        if (!tournament) {
            throw ApiError.notFound('Tournoi non trouvé');
        }

        const standingsData = tournament.standings.map((s, index) => ({
            position: s.position || index + 1,
            team_name: s.teamId?.name || 'N/A',
            team_code: s.teamId?.code || 'N/A',
            group: s.group || '-',
            played: s.played,
            won: s.won,
            drawn: s.drawn,
            lost: s.lost,
            goals_for: s.goalsFor,
            goals_against: s.goalsAgainst,
            goal_difference: s.goalDifference,
            points: s.points
        }));

        const fields = [
            { label: 'Position', value: 'position' },
            { label: 'Équipe', value: 'team_name' },
            { label: 'Code', value: 'team_code' },
            { label: 'Groupe', value: 'group' },
            { label: 'J', value: 'played' },
            { label: 'G', value: 'won' },
            { label: 'N', value: 'drawn' },
            { label: 'P', value: 'lost' },
            { label: 'BP', value: 'goals_for' },
            { label: 'BC', value: 'goals_against' },
            { label: 'Diff', value: 'goal_difference' },
            { label: 'Pts', value: 'points' }
        ];

        const parser = new Parser({ fields, delimiter: ';' });
        return {
            csv: parser.parse(standingsData),
            filename: `classement_${tournament.name.replace(/\s+/g, '_')}_${Date.now()}.csv`
        };
    }

    /**
     * Export des équipes inscrites en CSV
     */
    async exportTeams(tournamentId) {
        const tournament = await Tournament.findById(tournamentId)
            .populate({
                path: 'teams.teamId',
                populate: { path: 'captain.userId', select: 'profile.firstName profile.lastName email' }
            });

        if (!tournament) {
            throw ApiError.notFound('Tournoi non trouvé');
        }

        const teamsData = tournament.teams.map(registration => {
            const team = registration.teamId;
            return {
                team_name: team?.name || 'N/A',
                team_code: team?.code || 'N/A',
                sport: team?.sport || '-',
                captain_name: team?.captain?.name || 'N/A',
                members_count: team?.members?.length || 0,
                registration_date: registration.registeredAt?.toISOString().split('T')[0] || '-',
                group: registration.groupAssignment || '-',
                status: this.translateRegistrationStatus(registration.status),
                contact_email: team?.contact?.email || '-',
                contact_phone: team?.contact?.phone || '-'
            };
        });

        const fields = [
            { label: 'Nom Équipe', value: 'team_name' },
            { label: 'Code', value: 'team_code' },
            { label: 'Sport', value: 'sport' },
            { label: 'Capitaine', value: 'captain_name' },
            { label: 'Nb Joueurs', value: 'members_count' },
            { label: 'Date Inscription', value: 'registration_date' },
            { label: 'Groupe', value: 'group' },
            { label: 'Statut', value: 'status' },
            { label: 'Email', value: 'contact_email' },
            { label: 'Téléphone', value: 'contact_phone' }
        ];

        const parser = new Parser({ fields, delimiter: ';' });
        return {
            csv: parser.parse(teamsData),
            filename: `equipes_${tournament.name.replace(/\s+/g, '_')}_${Date.now()}.csv`
        };
    }

    /**
     * Export des statistiques des joueurs
     */
    async exportPlayerStats(tournamentId) {
        const matches = await Match.find({
            tournamentId,
            status: 'completed'
        });

        // Agréger les statistiques par joueur
        const playerStats = {};

        matches.forEach(match => {
            match.events.forEach(event => {
                const playerId = event.playerId?.toString() || event.playerName;

                if (!playerStats[playerId]) {
                    playerStats[playerId] = {
                        name: event.playerName,
                        goals: 0,
                        own_goals: 0,
                        yellow_cards: 0,
                        red_cards: 0,
                        matches: new Set()
                    };
                }

                playerStats[playerId].matches.add(match._id.toString());

                switch (event.type) {
                    case 'goal':
                    case 'penalty_goal':
                        playerStats[playerId].goals++;
                        break;
                    case 'own_goal':
                        playerStats[playerId].own_goals++;
                        break;
                    case 'yellow_card':
                        playerStats[playerId].yellow_cards++;
                        break;
                    case 'red_card':
                        playerStats[playerId].red_cards++;
                        break;
                }
            });
        });

        const statsData = Object.values(playerStats)
            .map(p => ({
                player_name: p.name,
                matches_played: p.matches.size,
                goals: p.goals,
                own_goals: p.own_goals,
                yellow_cards: p.yellow_cards,
                red_cards: p.red_cards
            }))
            .sort((a, b) => b.goals - a.goals);

        const fields = [
            { label: 'Joueur', value: 'player_name' },
            { label: 'Matchs', value: 'matches_played' },
            { label: 'Buts', value: 'goals' },
            { label: 'CSC', value: 'own_goals' },
            { label: 'Cartons Jaunes', value: 'yellow_cards' },
            { label: 'Cartons Rouges', value: 'red_cards' }
        ];

        const parser = new Parser({ fields, delimiter: ';' });
        return {
            csv: parser.parse(statsData),
            filename: `statistiques_joueurs_${Date.now()}.csv`
        };
    }

    // Helpers
    translateStatus(status) {
        const translations = {
            scheduled: 'Programmé',
            in_progress: 'En cours',
            half_time: 'Mi-temps',
            completed: 'Terminé',
            postponed: 'Reporté',
            cancelled: 'Annulé'
        };
        return translations[status] || status;
    }

    translateRegistrationStatus(status) {
        const translations = {
            pending: 'En attente',
            approved: 'Approuvée',
            rejected: 'Rejetée'
        };
        return translations[status] || status;
    }
}

module.exports = new ExportService();
