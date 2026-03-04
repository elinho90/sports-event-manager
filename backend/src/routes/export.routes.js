const express = require('express');
const { exportController, dashboardController } = require('../controllers');
const { authenticate, isAdmin, isTournamentOrganizer } = require('../middleware');

const router = express.Router();

// Toutes les routes nécessitent une authentification
router.use(authenticate);

// ============ EXPORT ROUTES ============

/**
 * @route   GET /api/export/tournaments/:id/results
 * @desc    Export CSV des résultats
 * @access  Organisateur du tournoi ou Admin
 */
router.get('/tournaments/:id/results', isTournamentOrganizer, exportController.exportResults);

/**
 * @route   GET /api/export/tournaments/:id/standings
 * @desc    Export CSV du classement
 * @access  Organisateur du tournoi ou Admin
 */
router.get('/tournaments/:id/standings', isTournamentOrganizer, exportController.exportStandings);

/**
 * @route   GET /api/export/tournaments/:id/teams
 * @desc    Export CSV des équipes
 * @access  Organisateur du tournoi ou Admin
 */
router.get('/tournaments/:id/teams', isTournamentOrganizer, exportController.exportTeams);

/**
 * @route   GET /api/export/tournaments/:id/players
 * @desc    Export CSV des statistiques joueurs
 * @access  Organisateur du tournoi ou Admin
 */
router.get('/tournaments/:id/players', isTournamentOrganizer, exportController.exportPlayerStats);

// ============ DASHBOARD ROUTES ============

/**
 * @route   GET /api/dashboard/stats
 * @desc    Statistiques globales
 * @access  Admin
 */
router.get('/stats', isAdmin, dashboardController.getGlobalStats);

/**
 * @route   GET /api/dashboard/tournaments/:id
 * @desc    Statistiques d'un tournoi
 * @access  Organisateur du tournoi ou Admin
 */
router.get('/tournaments/:id', isTournamentOrganizer, dashboardController.getTournamentStats);

/**
 * @route   GET /api/dashboard/activity
 * @desc    Activité récente
 * @access  Admin
 */
router.get('/activity', isAdmin, dashboardController.getRecentActivity);

module.exports = router;
