const { exportService, dashboardService } = require('../services');

class ExportController {
    /**
     * GET /api/export/tournaments/:id/results
     */
    async exportResults(req, res, next) {
        try {
            const { csv, filename } = await exportService.exportTournamentResults(req.params.id);

            res.setHeader('Content-Type', 'text/csv; charset=utf-8');
            res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
            res.send('\uFEFF' + csv); // BOM pour Excel
        } catch (error) {
            next(error);
        }
    }

    /**
     * GET /api/export/tournaments/:id/standings
     */
    async exportStandings(req, res, next) {
        try {
            const { csv, filename } = await exportService.exportStandings(req.params.id);

            res.setHeader('Content-Type', 'text/csv; charset=utf-8');
            res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
            res.send('\uFEFF' + csv);
        } catch (error) {
            next(error);
        }
    }

    /**
     * GET /api/export/tournaments/:id/teams
     */
    async exportTeams(req, res, next) {
        try {
            const { csv, filename } = await exportService.exportTeams(req.params.id);

            res.setHeader('Content-Type', 'text/csv; charset=utf-8');
            res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
            res.send('\uFEFF' + csv);
        } catch (error) {
            next(error);
        }
    }

    /**
     * GET /api/export/tournaments/:id/players
     */
    async exportPlayerStats(req, res, next) {
        try {
            const { csv, filename } = await exportService.exportPlayerStats(req.params.id);

            res.setHeader('Content-Type', 'text/csv; charset=utf-8');
            res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
            res.send('\uFEFF' + csv);
        } catch (error) {
            next(error);
        }
    }
}

class DashboardController {
    /**
     * GET /api/dashboard/stats
     */
    async getGlobalStats(req, res, next) {
        try {
            const stats = await dashboardService.getGlobalStats();

            res.json({
                success: true,
                data: stats
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * GET /api/dashboard/tournaments/:id
     */
    async getTournamentStats(req, res, next) {
        try {
            const stats = await dashboardService.getTournamentStats(req.params.id);

            if (!stats) {
                return res.status(404).json({
                    success: false,
                    message: 'Tournoi non trouvé'
                });
            }

            res.json({
                success: true,
                data: stats
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * GET /api/dashboard/activity
     */
    async getRecentActivity(req, res, next) {
        try {
            const { limit = 20 } = req.query;
            const activity = await dashboardService.getRecentActivity(parseInt(limit));

            res.json({
                success: true,
                data: activity
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = {
    exportController: new ExportController(),
    dashboardController: new DashboardController()
};
