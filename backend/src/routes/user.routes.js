const express = require('express');
const { body } = require('express-validator');
const { userController } = require('../controllers');
const { authenticate, isAdmin, checkOwnership, validate } = require('../middleware');

const router = express.Router();

// Toutes les routes nécessitent une authentification
router.use(authenticate);

/**
 * @route   GET /api/users
 * @desc    Liste des utilisateurs
 * @access  Admin
 */
router.get('/', isAdmin, userController.getAll);

/**
 * @route   GET /api/users/:id
 * @desc    Détails d'un utilisateur
 * @access  Admin ou propriétaire
 */
router.get('/:id', checkOwnership('user'), userController.getById);

/**
 * @route   PUT /api/users/:id
 * @desc    Modifier un utilisateur
 * @access  Admin ou propriétaire
 */
router.put(
    '/:id',
    checkOwnership('user'),
    [
        body('firstName').optional().trim().notEmpty().withMessage('Le prénom ne peut pas être vide'),
        body('lastName').optional().trim().notEmpty().withMessage('Le nom ne peut pas être vide'),
        body('phone').optional().trim(),
        body('avatar').optional().isURL().withMessage('L\'URL de l\'avatar est invalide'),
        body('dateOfBirth').optional().isISO8601().withMessage('Date de naissance invalide'),
        validate
    ],
    userController.update
);

/**
 * @route   PUT /api/users/:id/role
 * @desc    Modifier le rôle d'un utilisateur
 * @access  Admin
 */
router.put(
    '/:id/role',
    isAdmin,
    [
        body('role')
            .isIn(['admin', 'organisateur', 'participant'])
            .withMessage('Rôle invalide'),
        validate
    ],
    userController.updateRole
);

/**
 * @route   DELETE /api/users/:id
 * @desc    Désactiver un utilisateur
 * @access  Admin
 */
router.delete('/:id', isAdmin, userController.delete);

/**
 * @route   PUT /api/users/:id/activate
 * @desc    Activer un utilisateur
 * @access  Admin
 */
router.put('/:id/activate', isAdmin, userController.activate);

module.exports = router;
