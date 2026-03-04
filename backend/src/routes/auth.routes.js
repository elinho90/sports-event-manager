const express = require('express');
const { body } = require('express-validator');
const { authController } = require('../controllers');
const { authenticate, validate } = require('../middleware');

const router = express.Router();

/**
 * @route   POST /api/auth/register
 * @desc    Inscription d'un nouvel utilisateur
 * @access  Public
 */
router.post(
    '/register',
    [
        body('email')
            .isEmail()
            .withMessage('Email invalide')
            .normalizeEmail(),
        body('password')
            .isLength({ min: 6 })
            .withMessage('Le mot de passe doit contenir au moins 6 caractères'),
        body('firstName')
            .trim()
            .notEmpty()
            .withMessage('Le prénom est requis'),
        body('lastName')
            .trim()
            .notEmpty()
            .withMessage('Le nom est requis'),
        body('role')
            .optional()
            .isIn(['participant', 'organisateur'])
            .withMessage('Rôle invalide'),
        validate
    ],
    authController.register
);

/**
 * @route   POST /api/auth/login
 * @desc    Connexion utilisateur
 * @access  Public
 */
router.post(
    '/login',
    [
        body('email')
            .isEmail()
            .withMessage('Email invalide')
            .normalizeEmail(),
        body('password')
            .notEmpty()
            .withMessage('Le mot de passe est requis'),
        validate
    ],
    authController.login
);

/**
 * @route   POST /api/auth/logout
 * @desc    Déconnexion
 * @access  Private
 */
router.post('/logout', authenticate, authController.logout);

/**
 * @route   POST /api/auth/refresh-token
 * @desc    Rafraîchir le token
 * @access  Public
 */
router.post(
    '/refresh-token',
    [
        body('refreshToken')
            .notEmpty()
            .withMessage('Le refresh token est requis'),
        validate
    ],
    authController.refreshToken
);

/**
 * @route   PUT /api/auth/change-password
 * @desc    Changer le mot de passe
 * @access  Private
 */
router.put(
    '/change-password',
    authenticate,
    [
        body('currentPassword')
            .notEmpty()
            .withMessage('Le mot de passe actuel est requis'),
        body('newPassword')
            .isLength({ min: 6 })
            .withMessage('Le nouveau mot de passe doit contenir au moins 6 caractères'),
        validate
    ],
    authController.changePassword
);

/**
 * @route   GET /api/auth/me
 * @desc    Obtenir le profil de l'utilisateur connecté
 * @access  Private
 */
router.get('/me', authenticate, authController.getMe);

module.exports = router;
