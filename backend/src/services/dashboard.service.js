const { User, Team, Tournament, Match } = require('../models');

class DashboardService {
    /**
     * Statistiques globales pour le dashboard admin
     */
    async getGlobalStats() {
        const [
            totalUsers,
            totalTeams,
            totalTournaments,
            activeTournaments,
            totalMatches,
            completedMatches
        ] = await Promise.all([
            User.countDocuments({ 'metadata.isActive': true }),
            Team.countDocuments({ 'metadata.isActive': true }),
            Tournament.countDocuments(),
            Tournament.countDocuments({ status: 'in_progress' }),
            Match.countDocuments(),
            Match.countDocuments({ status: 'completed' })
        ]);

        // Répartition par rôle
        const usersByRole = await User.aggregate([
            { $match: { 'metadata.isActive': true } },
            { $group: { _id: '$role', count: { $sum: 1 } } }
        ]);

        // Tournois par sport
        const tournamentsBySport = await Tournament.aggregate([
            { $group: { _id: '$sport', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);

        // Tournois par statut
        const tournamentsByStatus = await Tournament.aggregate([
            { $group: { _id: '$status', count: { $sum: 1 } } }
        ]);

        // Inscriptions récentes (7 derniers jours)
        const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        const recentRegistrations = await User.countDocuments({
            'metadata.createdAt': { $gte: sevenDaysAgo }
        });

        // Matchs des 7 derniers jours
        const recentMatches = await Match.countDocuments({
            'schedule.date': { $gte: sevenDaysAgo }
        });

        return {
            summary: {
                totalUsers,
                totalTeams,
                totalTournaments,
                activeTournaments,
                totalMatches,
                completedMatches,
                matchCompletionRate: totalMatches > 0
                    ? Math.round((completedMatches / totalMatches) * 100)
                    : 0,
                recentRegistrations,
                recentMatches
            },
            distributions: {
                usersByRole: usersByRole.reduce((acc, item) => {
                    acc[item._id] = item.count;
                    return acc;
                }, {}),
                tournamentsBySport: tournamentsBySport.reduce((acc, item) => {
                    acc[item._id || 'other'] = item.count;
                    return acc;
                }, {}),
                tournamentsByStatus: tournamentsByStatus.reduce((acc, item) => {
                    acc[item._id] = item.count;
                    return acc;
                }, {})
            }
        };
    }

    /**
     * Statistiques détaillées d'un tournoi
     */
    async getTournamentStats(tournamentId) {
        const tournament = await Tournament.findById(tournamentId)
            .populate('teams.teamId', 'name');

        if (!tournament) {
            return null;
        }

        // Stats des matchs
        const matchStats = await Match.aggregate([
            { $match: { tournamentId: tournament._id } },
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 },
                    totalHomeGoals: { $sum: { $ifNull: ['$score.home', 0] } },
                    totalAwayGoals: { $sum: { $ifNull: ['$score.away', 0] } }
                }
            }
        ]);

        // Meilleurs buteurs
        const topScorers = await Match.aggregate([
            { $match: { tournamentId: tournament._id, status: 'completed' } },
            { $unwind: '$events' },
            { $match: { 'events.type': { $in: ['goal', 'penalty_goal'] } } },
            {
                $group: {
                    _id: '$events.playerName',
                    goals: { $sum: 1 },
                    teamId: { $first: '$events.teamId' }
                }
            },
            { $sort: { goals: -1 } },
            { $limit: 10 }
        ]);

        // Équipes avec le plus de buts
        const topScoringTeams = await Match.aggregate([
            { $match: { tournamentId: tournament._id, status: 'completed' } },
            {
                $facet: {
                    homeGoals: [
                        { $group: { _id: '$homeTeam.teamId', name: { $first: '$homeTeam.name' }, goals: { $sum: '$score.home' } } }
                    ],
                    awayGoals: [
                        { $group: { _id: '$awayTeam.teamId', name: { $first: '$awayTeam.name' }, goals: { $sum: '$score.away' } } }
                    ]
                }
            }
        ]);

        // Combiner les buts domicile et extérieur
        const teamGoals = {};
        if (topScoringTeams[0]) {
            topScoringTeams[0].homeGoals.forEach(t => {
                if (t._id) {
                    teamGoals[t._id.toString()] = { name: t.name, goals: t.goals };
                }
            });
            topScoringTeams[0].awayGoals.forEach(t => {
                if (t._id) {
                    const key = t._id.toString();
                    if (teamGoals[key]) {
                        teamGoals[key].goals += t.goals;
                    } else {
                        teamGoals[key] = { name: t.name, goals: t.goals };
                    }
                }
            });
        }

        const sortedTeamGoals = Object.values(teamGoals)
            .sort((a, b) => b.goals - a.goals)
            .slice(0, 5);

        // Calculer les totaux
        let totalGoals = 0;
        let completedMatchCount = 0;
        matchStats.forEach(stat => {
            if (stat._id === 'completed') {
                totalGoals = stat.totalHomeGoals + stat.totalAwayGoals;
                completedMatchCount = stat.count;
            }
        });

        return {
            tournament: {
                id: tournament._id,
                name: tournament.name,
                sport: tournament.sport,
                status: tournament.status,
                format: tournament.format.type
            },
            teams: {
                registered: tournament.teams.length,
                approved: tournament.teams.filter(t => t.status === 'approved').length,
                pending: tournament.teams.filter(t => t.status === 'pending').length
            },
            matches: {
                total: matchStats.reduce((sum, s) => sum + s.count, 0),
                byStatus: matchStats.reduce((acc, s) => {
                    acc[s._id] = s.count;
                    return acc;
                }, {})
            },
            goals: {
                total: totalGoals,
                average: completedMatchCount > 0
                    ? (totalGoals / completedMatchCount).toFixed(2)
                    : 0
            },
            topScorers,
            topScoringTeams: sortedTeamGoals
        };
    }

    /**
     * Activité récente
     */
    async getRecentActivity(limit = 20) {
        const [recentMatches, recentTournaments, recentUsers] = await Promise.all([
            Match.find({ status: 'completed' })
                .sort({ 'metadata.updatedAt': -1 })
                .limit(limit)
                .populate('tournamentId', 'name'),
            Tournament.find()
                .sort({ 'metadata.createdAt': -1 })
                .limit(limit)
                .select('name status sport metadata.createdAt'),
            User.find()
                .sort({ 'metadata.createdAt': -1 })
                .limit(limit)
                .select('profile.firstName profile.lastName role metadata.createdAt')
        ]);

        // Fusionner et trier par date
        const activities = [
            ...recentMatches.map(m => ({
                type: 'match_completed',
                date: m.metadata.updatedAt,
                data: {
                    homeTeam: m.homeTeam?.name,
                    awayTeam: m.awayTeam?.name,
                    score: `${m.score?.home} - ${m.score?.away}`,
                    tournament: m.tournamentId?.name
                }
            })),
            ...recentTournaments.map(t => ({
                type: 'tournament_created',
                date: t.metadata.createdAt,
                data: {
                    name: t.name,
                    sport: t.sport,
                    status: t.status
                }
            })),
            ...recentUsers.map(u => ({
                type: 'user_registered',
                date: u.metadata.createdAt,
                data: {
                    name: `${u.profile.firstName} ${u.profile.lastName}`,
                    role: u.role
                }
            }))
        ];

        return activities
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .slice(0, limit);
    }
}

module.exports = new DashboardService();
