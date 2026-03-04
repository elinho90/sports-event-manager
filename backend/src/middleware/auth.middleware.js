const jwt = require('jsonwebtoken');
const config = require('../config/env');
const { User } = require('../models');

/**
 * Middleware d'authentification JWT
 * Vérifie le token et attache l'utilisateur à la requête
 */
const authenticate = async (req, res, next) => {
    try {
        // Récupérer le token du header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'Accès non autorisé. Token manquant.'
            });
        }

        const token = authHeader.split(' ')[1];

        // Vérifier le token
        const decoded = jwt.verify(token, config.jwt.secret);

        // Récupérer l'utilisateur
        const user = await User.findById(decoded.userId);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Utilisateur non trouvé.'
            });
        }

        if (!user.metadata.isActive) {
            return res.status(401).json({
                success: false,
                message: 'Compte désactivé.'
            });
        }

        // Attacher l'utilisateur à la requête
        req.user = user;
        req.token = token;

        next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({
                success: false,
                message: 'Token invalide.'
            });
        }

        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: 'Token expiré.',
                code: 'TOKEN_EXPIRED'
            });
        }

        next(error);
    }
};

/**
 * Middleware optionnel d'authentification
 * N'échoue pas si pas de token, mais attache l'utilisateur si présent
 */
const optionalAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return next();
        }

        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, config.jwt.secret);
        const user = await User.findById(decoded.userId);

        if (user && user.metadata.isActive) {
            req.user = user;
            req.token = token;
        }

        next();
    } catch (error) {
        // Ignorer les erreurs de token pour l'auth optionnelle
        next();
    }
};

module.exports = {
    authenticate,
    optionalAuth
};
