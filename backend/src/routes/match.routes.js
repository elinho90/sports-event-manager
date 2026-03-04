const express = require('express');
const { body } = require('express-validator');
const { matchController } = require('../controllers');
const { authenticate, isTournamentOrganizer, optionalAuth, validate } = require('../middleware');
const { Tournament } = require('../models');

const router = express.Router();

/**
 * Middleware pour vérifier l'accès organisateur via le match
 */
const matchOrganizerAccess = async (req, res, next) => {
    try {
        const { Match } = require('../models');
        const match = await Match.findById(req.params.id);

        if (!match) {
            return res.status(404).json({
                success: false,
                message: 'Match non trouvé'
            });
        }

        // Stocker le tournamentId pour le middleware isTournamentOrganizer
        req.params.tournamentId = match.tournamentId.toString();

        // Vérifier si admin
        if (req.user.role === 'admin') {
            return next();
        }

        // Vérifier si organisateur du tournoi
        const tournament = await Tournament.findById(match.tournamentId);
        if (tournament && tournament.organizer.userId.toString() === req.user._id.toString()) {
            return next();
        }

        return res.status(403).json({
            success: false,
            message: 'Accès non autorisé'
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   GET /api/matches
 * @desc    Liste des matchs
 * @access  Public
 */
router.get('/', optionalAuth, matchController.getAll);

/**
 * @route   GET /api/matches/:id
 * @desc    Détails d'un match
 * @access  Public
 */
router.get('/:id', optionalAuth, matchController.getById);

// Routes nécessitant une authentification
router.use(authenticate);

/**
 * @route   PUT /api/matches/:id
 * @desc    Modifier un match
 * @access  Organisateur du tournoi
 */
router.put(
    '/:id',
    matchOrganizerAccess,
    [
        body('schedule.date')
            .optional()
            .isISO8601()
            .withMessage('Date invalide'),
        body('schedule.venue')
            .optional()
            .trim(),
        body('officials.referee')
            .optional()
            .trim(),
        validate
    ],
    matchController.update
);

/**
 * @route   PUT /api/matches/:id/score
 * @desc    Mettre à jour le score
 * @access  Organisateur du tournoi
 */
router.put(
    '/:id/score',
    matchOrganizerAccess,
    [
        body('home')
            .isInt({ min: 0 })
            .withMessage('Score domicile invalide'),
        body('away')
            .isInt({ min: 0 })
            .withMessage('Score extérieur invalide'),
        body('halfTime.home')
            .optional()
            .isInt({ min: 0 }),
        body('halfTime.away')
            .optional()
            .isInt({ min: 0 }),
        body('penalties.home')
            .optional()
            .isInt({ min: 0 }),
        body('penalties.away')
            .optional()
            .isInt({ min: 0 }),
        body('status')
            .optional()
            .isIn(['in_progress', 'half_time', 'completed'])
            .withMessage('Statut invalide'),
        validate
    ],
    matchController.updateScore
);

/**
 * @route   POST /api/matches/:id/events
 * @desc    Ajouter un événement
 * @access  Organisateur du tournoi
 */
router.post(
    '/:id/events',
    matchOrganizerAccess,
    [
        body('type')
            .isIn(['goal', 'own_goal', 'penalty_goal', 'penalty_missed', 'yellow_card', 'red_card', 'substitution', 'injury'])
            .withMessage('Type d\'événement invalide'),
        body('minute')
            .isInt({ min: 0 })
            .withMessage('Minute invalide'),
        body('playerName')
            .trim()
            .notEmpty()
            .withMessage('Le nom du joueur est requis'),
        body('teamId')
            .isMongoId()
            .withMessage('ID d\'équipe invalide'),
        validate
    ],
    matchController.addEvent
);

/**
 * @route   DELETE /api/matches/:id/events/:eventId
 * @desc    Supprimer un événement
 * @access  Organisateur du tournoi
 */
router.delete('/:id/events/:eventId', matchOrganizerAccess, matchController.removeEvent);

/**
 * @route   PUT /api/matches/:id/status
 * @desc    Modifier le statut du match
 * @access  Organisateur du tournoi
 */
router.put(
    '/:id/status',
    matchOrganizerAccess,
    [
        body('status')
            .isIn(['scheduled', 'in_progress', 'half_time', 'completed', 'postponed', 'cancelled'])
            .withMessage('Statut invalide'),
        validate
    ],
    matchController.updateStatus
);

module.exports = router;
