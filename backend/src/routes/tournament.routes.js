const express = require('express');
const { body } = require('express-validator');
const { tournamentController } = require('../controllers');
const { authenticate, isOrganizer, isTournamentOrganizer, optionalAuth, isAdmin, validate } = require('../middleware');

const router = express.Router();

/**
 * @route   GET /api/tournaments
 * @desc    Liste des tournois
 * @access  Public
 */
router.get('/', optionalAuth, tournamentController.getAll);

/**
 * @route   GET /api/tournaments/:id
 * @desc    Détails d'un tournoi
 * @access  Public
 */
router.get('/:id', optionalAuth, tournamentController.getById);

/**
 * @route   GET /api/tournaments/:id/standings
 * @desc    Classements du tournoi
 * @access  Public
 */
router.get('/:id/standings', tournamentController.getStandings);

/**
 * @route   GET /api/tournaments/:id/bracket
 * @desc    Tableau du tournoi
 * @access  Public
 */
router.get('/:id/bracket', tournamentController.getBracket);

// Routes nécessitant une authentification
router.use(authenticate);

/**
 * @route   POST /api/tournaments
 * @desc    Créer un tournoi
 * @access  Organisateur ou Admin
 */
router.post(
    '/',
    isOrganizer,
    [
        body('name')
            .trim()
            .notEmpty()
            .withMessage('Le nom du tournoi est requis')
            .isLength({ max: 200 })
            .withMessage('Le nom ne peut pas dépasser 200 caractères'),
        body('sport')
            .isIn(['football', 'basketball', 'volleyball', 'tennis', 'handball', 'rugby', 'other'])
            .withMessage('Sport invalide'),
        body('format.type')
            .isIn(['elimination', 'round_robin', 'groups_knockout', 'swiss'])
            .withMessage('Format invalide'),
        body('schedule.registrationStart')
            .isISO8601()
            .withMessage('Date de début d\'inscription invalide'),
        body('schedule.registrationEnd')
            .isISO8601()
            .withMessage('Date de fin d\'inscription invalide'),
        body('schedule.tournamentStart')
            .isISO8601()
            .withMessage('Date de début du tournoi invalide'),
        body('schedule.tournamentEnd')
            .isISO8601()
            .withMessage('Date de fin du tournoi invalide'),
        body('location.venue')
            .trim()
            .notEmpty()
            .withMessage('Le lieu est requis'),
        body('location.city')
            .trim()
            .notEmpty()
            .withMessage('La ville est requise'),
        body('settings.maxTeams')
            .isInt({ min: 2, max: 128 })
            .withMessage('Le nombre d\'équipes doit être entre 2 et 128'),
        validate
    ],
    tournamentController.create
);

/**
 * @route   PUT /api/tournaments/:id
 * @desc    Modifier un tournoi
 * @access  Organisateur du tournoi ou Admin
 */
router.put(
    '/:id',
    isTournamentOrganizer,
    [
        body('name')
            .optional()
            .trim()
            .notEmpty()
            .withMessage('Le nom ne peut pas être vide'),
        body('description')
            .optional()
            .isLength({ max: 2000 })
            .withMessage('La description ne peut pas dépasser 2000 caractères'),
        validate
    ],
    tournamentController.update
);

/**
 * @route   DELETE /api/tournaments/:id
 * @desc    Supprimer un tournoi
 * @access  Admin
 */
router.delete('/:id', isAdmin, tournamentController.delete);

/**
 * @route   POST /api/tournaments/:id/register
 * @desc    Inscrire une équipe
 * @access  Authentifié (capitaine)
 */
router.post(
    '/:id/register',
    [
        body('teamId')
            .isMongoId()
            .withMessage('ID d\'équipe invalide'),
        validate
    ],
    tournamentController.registerTeam
);

/**
 * @route   PUT /api/tournaments/:id/registrations/:teamId
 * @desc    Valider/Rejeter une inscription
 * @access  Organisateur du tournoi
 */
router.put(
    '/:id/registrations/:teamId',
    isTournamentOrganizer,
    [
        body('status')
            .isIn(['approved', 'rejected'])
            .withMessage('Statut invalide'),
        validate
    ],
    tournamentController.updateRegistration
);

/**
 * @route   POST /api/tournaments/:id/generate-bracket
 * @desc    Générer le tableau du tournoi
 * @access  Organisateur du tournoi
 */
router.post('/:id/generate-bracket', isTournamentOrganizer, tournamentController.generateBracket);

/**
 * @route   PUT /api/tournaments/:id/status
 * @desc    Modifier le statut du tournoi
 * @access  Organisateur du tournoi
 */
router.put(
    '/:id/status',
    isTournamentOrganizer,
    [
        body('status')
            .isIn(['draft', 'registration_open', 'registration_closed', 'in_progress', 'completed', 'cancelled'])
            .withMessage('Statut invalide'),
        validate
    ],
    tournamentController.updateStatus
);

module.exports = router;
