const { tournamentService, bracketService } = require('../services');

class TournamentController {
    /**
     * GET /api/tournaments
     */
    async getAll(req, res, next) {
        try {
            const { page, limit, sort, sport, status, search, startDate, endDate } = req.query;

            const result = await tournamentService.findAll(
                { sport, status, search, startDate, endDate },
                { page: parseInt(page) || 1, limit: parseInt(limit) || 10, sort }
            );

            res.json({
                success: true,
                ...result
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * GET /api/tournaments/:id
     */
    async getById(req, res, next) {
        try {
            const tournament = await tournamentService.findById(req.params.id);

            res.json({
                success: true,
                data: tournament
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * POST /api/tournaments
     */
    async create(req, res, next) {
        try {
            const tournament = await tournamentService.create(req.body, req.user._id);

            res.status(201).json({
                success: true,
                message: 'Tournoi créé avec succès',
                data: tournament
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * PUT /api/tournaments/:id
     */
    async update(req, res, next) {
        try {
            const tournament = await tournamentService.update(req.params.id, req.body);

            res.json({
                success: true,
                message: 'Tournoi mis à jour',
                data: tournament
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * DELETE /api/tournaments/:id
     */
    async delete(req, res, next) {
        try {
            await tournamentService.delete(req.params.id);

            res.json({
                success: true,
                message: 'Tournoi supprimé'
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * POST /api/tournaments/:id/register
     */
    async registerTeam(req, res, next) {
        try {
            const { teamId } = req.body;
            const tournament = await tournamentService.registerTeam(
                req.params.id,
                teamId,
                req.user._id
            );

            res.json({
                success: true,
                message: 'Inscription enregistrée',
                data: tournament
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * PUT /api/tournaments/:id/registrations/:teamId
     */
    async updateRegistration(req, res, next) {
        try {
            const { status } = req.body;
            const tournament = await tournamentService.updateRegistration(
                req.params.id,
                req.params.teamId,
                status
            );

            res.json({
                success: true,
                message: `Inscription ${status === 'approved' ? 'approuvée' : 'rejetée'}`,
                data: tournament
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * POST /api/tournaments/:id/generate-bracket
     */
    async generateBracket(req, res, next) {
        try {
            const bracket = await bracketService.generate(req.params.id);

            res.json({
                success: true,
                message: 'Tableau généré avec succès',
                data: bracket
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * GET /api/tournaments/:id/standings
     */
    async getStandings(req, res, next) {
        try {
            const standings = await tournamentService.calculateStandings(req.params.id);

            res.json({
                success: true,
                data: standings
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * GET /api/tournaments/:id/bracket
     */
    async getBracket(req, res, next) {
        try {
            const tournament = await tournamentService.findById(req.params.id);

            res.json({
                success: true,
                data: {
                    format: tournament.format,
                    bracket: tournament.bracket,
                    groups: tournament.groups
                }
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * PUT /api/tournaments/:id/status
     */
    async updateStatus(req, res, next) {
        try {
            const { status } = req.body;
            const tournament = await tournamentService.update(req.params.id, { status });

            res.json({
                success: true,
                message: 'Statut mis à jour',
                data: tournament
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new TournamentController();
