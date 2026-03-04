const { Tournament, Match, Team } = require('../models');
const { ApiError } = require('../middleware');

class TournamentService {
    /**
     * Créer un nouveau tournoi
     */
    async create(tournamentData, organizerId) {
        const tournament = new Tournament({
            ...tournamentData,
            organizer: {
                userId: organizerId,
                organizationName: tournamentData.organizationName
            }
        });

        await tournament.save();
        return tournament;
    }

    /**
     * Récupérer tous les tournois avec filtres
     */
    async findAll(filters = {}, pagination = {}) {
        const { sport, status, search, startDate, endDate } = filters;
        const { page = 1, limit = 10, sort = '-metadata.createdAt' } = pagination;

        const query = {};

        if (sport) query.sport = sport;
        if (status) query.status = status;
        if (search) {
            query.$text = { $search: search };
        }
        if (startDate || endDate) {
            query['schedule.tournamentStart'] = {};
            if (startDate) query['schedule.tournamentStart'].$gte = new Date(startDate);
            if (endDate) query['schedule.tournamentStart'].$lte = new Date(endDate);
        }

        const skip = (page - 1) * limit;

        const [tournaments, total] = await Promise.all([
            Tournament.find(query)
                .populate('organizer.userId', 'profile.firstName profile.lastName')
                .sort(sort)
                .skip(skip)
                .limit(limit),
            Tournament.countDocuments(query)
        ]);

        return {
            data: tournaments,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        };
    }

    /**
     * Récupérer un tournoi par ID
     */
    async findById(id) {
        const tournament = await Tournament.findById(id)
            .populate('organizer.userId', 'profile.firstName profile.lastName email')
            .populate('teams.teamId', 'name code logo captain')
            .populate('bracket.rounds.matches');

        if (!tournament) {
            throw ApiError.notFound('Tournoi non trouvé');
        }

        return tournament;
    }

    /**
     * Mettre à jour un tournoi
     */
    async update(id, updateData) {
        const tournament = await Tournament.findByIdAndUpdate(
            id,
            { $set: updateData },
            { new: true, runValidators: true }
        );

        if (!tournament) {
            throw ApiError.notFound('Tournoi non trouvé');
        }

        return tournament;
    }

    /**
     * Supprimer un tournoi
     */
    async delete(id) {
        const tournament = await Tournament.findById(id);

        if (!tournament) {
            throw ApiError.notFound('Tournoi non trouvé');
        }

        // Supprimer tous les matchs associés
        await Match.deleteMany({ tournamentId: id });

        // Retirer les inscriptions des équipes
        await Team.updateMany(
            { 'registrations.tournamentId': id },
            { $pull: { registrations: { tournamentId: id } } }
        );

        await tournament.deleteOne();

        return { message: 'Tournoi supprimé avec succès' };
    }

    /**
     * Inscrire une équipe au tournoi
     */
    async registerTeam(tournamentId, teamId, userId) {
        const tournament = await Tournament.findById(tournamentId);

        if (!tournament) {
            throw ApiError.notFound('Tournoi non trouvé');
        }

        // Vérifier si les inscriptions sont ouvertes
        if (!tournament.isRegistrationOpen()) {
            throw ApiError.badRequest('Les inscriptions ne sont pas ouvertes');
        }

        // Vérifier si l'équipe est déjà inscrite
        if (tournament.hasTeam(teamId)) {
            throw ApiError.conflict('L\'équipe est déjà inscrite à ce tournoi');
        }

        // Vérifier le nombre maximum d'équipes
        if (tournament.teams.length >= tournament.settings.maxTeams) {
            throw ApiError.badRequest('Le nombre maximum d\'équipes est atteint');
        }

        // Vérifier que l'utilisateur est capitaine de l'équipe
        const team = await Team.findById(teamId);
        if (!team) {
            throw ApiError.notFound('Équipe non trouvée');
        }

        if (!team.isCaptain(userId)) {
            throw ApiError.forbidden('Seul le capitaine peut inscrire l\'équipe');
        }

        // Vérifier que le sport correspond
        if (team.sport !== tournament.sport) {
            throw ApiError.badRequest('Le sport de l\'équipe ne correspond pas au tournoi');
        }

        // Ajouter l'inscription
        tournament.teams.push({
            teamId,
            status: 'pending'
        });

        // Ajouter l'inscription côté équipe
        team.registrations.push({
            tournamentId,
            status: 'pending'
        });

        await Promise.all([tournament.save(), team.save()]);

        return tournament;
    }

    /**
     * Valider/Rejeter une inscription
     */
    async updateRegistration(tournamentId, teamId, status) {
        const tournament = await Tournament.findById(tournamentId);

        if (!tournament) {
            throw ApiError.notFound('Tournoi non trouvé');
        }

        const teamIndex = tournament.teams.findIndex(
            t => t.teamId.toString() === teamId
        );

        if (teamIndex === -1) {
            throw ApiError.notFound('Équipe non inscrite à ce tournoi');
        }

        tournament.teams[teamIndex].status = status;

        // Mettre à jour côté équipe aussi
        await Team.updateOne(
            { _id: teamId, 'registrations.tournamentId': tournamentId },
            { $set: { 'registrations.$.status': status } }
        );

        await tournament.save();

        return tournament;
    }

    /**
     * Calculer les classements
     */
    async calculateStandings(tournamentId) {
        const tournament = await Tournament.findById(tournamentId);

        if (!tournament) {
            throw ApiError.notFound('Tournoi non trouvé');
        }

        const matches = await Match.find({
            tournamentId,
            status: 'completed'
        });

        // Initialiser les stats pour chaque équipe approuvée
        const standings = {};

        tournament.teams
            .filter(t => t.status === 'approved')
            .forEach(t => {
                standings[t.teamId.toString()] = {
                    teamId: t.teamId,
                    group: t.groupAssignment || null,
                    points: 0,
                    played: 0,
                    won: 0,
                    drawn: 0,
                    lost: 0,
                    goalsFor: 0,
                    goalsAgainst: 0,
                    goalDifference: 0
                };
            });

        // Calculer les stats à partir des matchs
        matches.forEach(match => {
            if (match.score.home === null || match.score.away === null) return;

            const homeId = match.homeTeam.teamId.toString();
            const awayId = match.awayTeam.teamId.toString();

            if (!standings[homeId] || !standings[awayId]) return;

            // Matchs joués
            standings[homeId].played++;
            standings[awayId].played++;

            // Buts
            standings[homeId].goalsFor += match.score.home;
            standings[homeId].goalsAgainst += match.score.away;
            standings[awayId].goalsFor += match.score.away;
            standings[awayId].goalsAgainst += match.score.home;

            // Résultats
            if (match.score.home > match.score.away) {
                standings[homeId].won++;
                standings[homeId].points += 3;
                standings[awayId].lost++;
            } else if (match.score.away > match.score.home) {
                standings[awayId].won++;
                standings[awayId].points += 3;
                standings[homeId].lost++;
            } else {
                standings[homeId].drawn++;
                standings[awayId].drawn++;
                standings[homeId].points += 1;
                standings[awayId].points += 1;
            }
        });

        // Calculer la différence de buts et trier
        const sortedStandings = Object.values(standings)
            .map(s => ({
                ...s,
                goalDifference: s.goalsFor - s.goalsAgainst
            }))
            .sort((a, b) => {
                // Trier par points, puis différence de buts, puis buts marqués
                if (b.points !== a.points) return b.points - a.points;
                if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
                return b.goalsFor - a.goalsFor;
            })
            .map((s, index) => ({ ...s, position: index + 1 }));

        // Sauvegarder les classements
        tournament.standings = sortedStandings;
        await tournament.save();

        return sortedStandings;
    }
}

module.exports = new TournamentService();
