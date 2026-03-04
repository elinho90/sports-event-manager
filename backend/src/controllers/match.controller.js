const { Match, Tournament } = require('../models');
const { ApiError } = require('../middleware');
const { tournamentService } = require('../services');

class MatchController {
    /**
     * GET /api/matches
     */
    async getAll(req, res, next) {
        try {
            const {
                page = 1,
                limit = 10,
                tournamentId,
                status,
                teamId,
                startDate,
                endDate
            } = req.query;

            const query = {};
            if (tournamentId) query.tournamentId = tournamentId;
            if (status) query.status = status;
            if (teamId) {
                query.$or = [
                    { 'homeTeam.teamId': teamId },
                    { 'awayTeam.teamId': teamId }
                ];
            }
            if (startDate || endDate) {
                query['schedule.date'] = {};
                if (startDate) query['schedule.date'].$gte = new Date(startDate);
                if (endDate) query['schedule.date'].$lte = new Date(endDate);
            }

            const skip = (parseInt(page) - 1) * parseInt(limit);

            const [matches, total] = await Promise.all([
                Match.find(query)
                    .populate('tournamentId', 'name')
                    .sort({ 'schedule.date': 1, matchNumber: 1 })
                    .skip(skip)
                    .limit(parseInt(limit)),
                Match.countDocuments(query)
            ]);

            res.json({
                success: true,
                data: matches,
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total,
                    pages: Math.ceil(total / parseInt(limit))
                }
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * GET /api/matches/:id
     */
    async getById(req, res, next) {
        try {
            const match = await Match.findById(req.params.id)
                .populate('tournamentId', 'name sport')
                .populate('homeTeam.teamId', 'name code logo')
                .populate('awayTeam.teamId', 'name code logo');

            if (!match) {
                throw ApiError.notFound('Match non trouvé');
            }

            res.json({
                success: true,
                data: match
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * PUT /api/matches/:id
     */
    async update(req, res, next) {
        try {
            const { schedule, officials, notes } = req.body;

            const updateData = {};
            if (schedule) updateData.schedule = schedule;
            if (officials) updateData.officials = officials;
            if (notes !== undefined) updateData.notes = notes;
            updateData['metadata.updatedBy'] = req.user._id;

            const match = await Match.findByIdAndUpdate(
                req.params.id,
                { $set: updateData },
                { new: true, runValidators: true }
            );

            if (!match) {
                throw ApiError.notFound('Match non trouvé');
            }

            res.json({
                success: true,
                message: 'Match mis à jour',
                data: match
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * PUT /api/matches/:id/score
     */
    async updateScore(req, res, next) {
        try {
            const { home, away, halfTime, penalties, status } = req.body;

            const match = await Match.findById(req.params.id);

            if (!match) {
                throw ApiError.notFound('Match non trouvé');
            }

            // Mettre à jour le score
            match.score.home = home;
            match.score.away = away;

            if (halfTime) {
                match.score.halfTime = halfTime;
            }

            if (penalties) {
                match.score.penalties = penalties;
                // Déterminer le gagnant par penalties
                if (penalties.home > penalties.away) {
                    match.winner = { teamId: match.homeTeam.teamId, byPenalties: true };
                } else if (penalties.away > penalties.home) {
                    match.winner = { teamId: match.awayTeam.teamId, byPenalties: true };
                }
            } else if (match.round.stage === 'knockout') {
                // Déterminer le gagnant pour les matchs éliminatoires
                if (home > away) {
                    match.winner = { teamId: match.homeTeam.teamId };
                } else if (away > home) {
                    match.winner = { teamId: match.awayTeam.teamId };
                }
            }

            if (status) {
                match.status = status;
            }

            match.metadata.updatedBy = req.user._id;

            await match.save();

            // Si le match est terminé, propager le gagnant au match suivant
            if (match.status === 'completed' && match.nextMatch?.matchId) {
                await this.propagateWinner(match);
            }

            // Recalculer les classements si c'est un match de poule
            if (match.round.stage === 'group' && match.status === 'completed') {
                await tournamentService.calculateStandings(match.tournamentId);
            }

            res.json({
                success: true,
                message: 'Score mis à jour',
                data: match
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Propager le gagnant au match suivant
     */
    async propagateWinner(match) {
        if (!match.winner?.teamId || !match.nextMatch?.matchId) return;

        const nextMatch = await Match.findById(match.nextMatch.matchId);
        if (!nextMatch) return;

        const winnerTeam = match.homeTeam.teamId.equals(match.winner.teamId)
            ? match.homeTeam
            : match.awayTeam;

        if (match.nextMatch.position === 'home') {
            nextMatch.homeTeam = {
                teamId: winnerTeam.teamId,
                name: winnerTeam.name,
                logo: winnerTeam.logo
            };
        } else {
            nextMatch.awayTeam = {
                teamId: winnerTeam.teamId,
                name: winnerTeam.name,
                logo: winnerTeam.logo
            };
        }

        await nextMatch.save();
    }

    /**
     * POST /api/matches/:id/events
     */
    async addEvent(req, res, next) {
        try {
            const { type, minute, playerId, playerName, teamId, details, playerOutId, playerOutName } = req.body;

            const match = await Match.findById(req.params.id);

            if (!match) {
                throw ApiError.notFound('Match non trouvé');
            }

            match.addEvent({
                type,
                minute,
                playerId,
                playerName,
                teamId,
                details,
                playerOutId,
                playerOutName
            });

            match.metadata.updatedBy = req.user._id;

            await match.save();

            res.json({
                success: true,
                message: 'Événement ajouté',
                data: match
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * DELETE /api/matches/:id/events/:eventId
     */
    async removeEvent(req, res, next) {
        try {
            const { id, eventId } = req.params;

            const match = await Match.findById(id);

            if (!match) {
                throw ApiError.notFound('Match non trouvé');
            }

            const event = match.events.id(eventId);

            if (!event) {
                throw ApiError.notFound('Événement non trouvé');
            }

            // Ajuster le score si c'était un but
            if (['goal', 'penalty_goal'].includes(event.type)) {
                if (event.teamId.equals(match.homeTeam.teamId)) {
                    match.score.home = Math.max(0, (match.score.home || 0) - 1);
                } else {
                    match.score.away = Math.max(0, (match.score.away || 0) - 1);
                }
            }

            if (event.type === 'own_goal') {
                if (event.teamId.equals(match.homeTeam.teamId)) {
                    match.score.away = Math.max(0, (match.score.away || 0) - 1);
                } else {
                    match.score.home = Math.max(0, (match.score.home || 0) - 1);
                }
            }

            match.events.pull(eventId);
            match.metadata.updatedBy = req.user._id;

            await match.save();

            res.json({
                success: true,
                message: 'Événement supprimé',
                data: match
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * PUT /api/matches/:id/status
     */
    async updateStatus(req, res, next) {
        try {
            const { status } = req.body;

            const match = await Match.findByIdAndUpdate(
                req.params.id,
                {
                    status,
                    'metadata.updatedBy': req.user._id
                },
                { new: true }
            );

            if (!match) {
                throw ApiError.notFound('Match non trouvé');
            }

            res.json({
                success: true,
                message: 'Statut du match mis à jour',
                data: match
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * GET /api/tournaments/:tournamentId/matches
     */
    async getByTournament(req, res, next) {
        try {
            const { tournamentId } = req.params;
            const { round, group, status } = req.query;

            const query = { tournamentId };
            if (round) query['round.number'] = parseInt(round);
            if (group) query.group = group;
            if (status) query.status = status;

            const matches = await Match.find(query)
                .sort({ 'round.number': 1, group: 1, matchNumber: 1 });

            res.json({
                success: true,
                data: matches
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new MatchController();
