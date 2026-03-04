const express = require('express');
const { body } = require('express-validator');
const { teamController } = require('../controllers');
const { authenticate, isAdmin, isTeamCaptain, optionalAuth, validate } = require('../middleware');

const router = express.Router();

/**
 * @route   GET /api/teams
 * @desc    Liste des équipes
 * @access  Public
 */
router.get('/', optionalAuth, teamController.getAll);

/**
 * @route   GET /api/teams/:id
 * @desc    Détails d'une équipe
 * @access  Public
 */
router.get('/:id', optionalAuth, teamController.getById);

/**
 * @route   GET /api/teams/:id/statistics
 * @desc    Statistiques d'une équipe
 * @access  Public
 */
router.get('/:id/statistics', teamController.getStatistics);

// Routes nécessitant une authentification
router.use(authenticate);

/**
 * @route   POST /api/teams
 * @desc    Créer une équipe
 * @access  Authentifié
 */
router.post(
    '/',
    [
        body('name')
            .trim()
            .notEmpty()
            .withMessage('Le nom de l\'équipe est requis')
            .isLength({ max: 100 })
            .withMessage('Le nom ne peut pas dépasser 100 caractères'),
        body('sport')
            .isIn(['football', 'basketball', 'volleyball', 'tennis', 'handball', 'rugby', 'other'])
            .withMessage('Sport invalide'),
        body('contact.email')
            .optional()
            .isEmail()
            .withMessage('Email de contact invalide'),
        validate
    ],
    teamController.create
);

/**
 * @route   PUT /api/teams/:id
 * @desc    Modifier une équipe
 * @access  Capitaine ou Admin
 */
router.put(
    '/:id',
    isTeamCaptain,
    [
        body('name')
            .optional()
            .trim()
            .notEmpty()
            .withMessage('Le nom ne peut pas être vide')
            .isLength({ max: 100 })
            .withMessage('Le nom ne peut pas dépasser 100 caractères'),
        body('logo')
            .optional()
            .isURL()
            .withMessage('URL du logo invalide'),
        validate
    ],
    teamController.update
);

/**
 * @route   DELETE /api/teams/:id
 * @desc    Supprimer une équipe
 * @access  Admin
 */
router.delete('/:id', isAdmin, teamController.delete);

/**
 * @route   POST /api/teams/:id/members
 * @desc    Ajouter un membre
 * @access  Capitaine
 */
router.post(
    '/:id/members',
    isTeamCaptain,
    [
        body('name')
            .trim()
            .notEmpty()
            .withMessage('Le nom du joueur est requis'),
        body('userId')
            .optional()
            .isMongoId()
            .withMessage('ID utilisateur invalide'),
        body('number')
            .optional()
            .isInt({ min: 1, max: 99 })
            .withMessage('Le numéro doit être entre 1 et 99'),
        body('position')
            .optional()
            .trim(),
        validate
    ],
    teamController.addMember
);

/**
 * @route   PUT /api/teams/:id/members/:memberId
 * @desc    Modifier un membre
 * @access  Capitaine
 */
router.put(
    '/:id/members/:memberId',
    isTeamCaptain,
    [
        body('number')
            .optional()
            .isInt({ min: 1, max: 99 })
            .withMessage('Le numéro doit être entre 1 et 99'),
        body('position')
            .optional()
            .trim(),
        body('status')
            .optional()
            .isIn(['active', 'injured', 'suspended'])
            .withMessage('Statut invalide'),
        validate
    ],
    teamController.updateMember
);

/**
 * @route   DELETE /api/teams/:id/members/:memberId
 * @desc    Retirer un membre
 * @access  Capitaine
 */
router.delete('/:id/members/:memberId', isTeamCaptain, teamController.removeMember);

module.exports = router;
