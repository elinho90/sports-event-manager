const config = require('../config/env');

/**
 * Classe d'erreur personnalisée pour l'API
 */
class ApiError extends Error {
    constructor(statusCode, message, details = null) {
        super(message);
        this.statusCode = statusCode;
        this.details = details;
        this.isOperational = true;

        Error.captureStackTrace(this, this.constructor);
    }

    static badRequest(message, details) {
        return new ApiError(400, message, details);
    }

    static unauthorized(message = 'Non autorisé') {
        return new ApiError(401, message);
    }

    static forbidden(message = 'Accès interdit') {
        return new ApiError(403, message);
    }

    static notFound(message = 'Ressource non trouvée') {
        return new ApiError(404, message);
    }

    static conflict(message, details) {
        return new ApiError(409, message, details);
    }

    static internal(message = 'Erreur interne du serveur') {
        return new ApiError(500, message);
    }
}

/**
 * Middleware de gestion des erreurs 404
 */
const notFoundHandler = (req, res, next) => {
    res.status(404).json({
        success: false,
        message: `Route non trouvée: ${req.method} ${req.originalUrl}`
    });
};

/**
 * Middleware global de gestion des erreurs
 */
const errorHandler = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Erreur interne du serveur';
    let details = err.details || null;

    // Log de l'erreur
    if (config.env === 'development') {
        console.error('Error:', {
            message: err.message,
            stack: err.stack,
            statusCode
        });
    } else {
        console.error('Error:', err.message);
    }

    // Gestion des erreurs Mongoose
    if (err.name === 'CastError') {
        statusCode = 400;
        message = 'ID invalide';
    }

    if (err.name === 'ValidationError') {
        statusCode = 400;
        message = 'Erreur de validation';
        details = Object.values(err.errors).map(e => ({
            field: e.path,
            message: e.message
        }));
    }

    if (err.code === 11000) {
        statusCode = 409;
        const field = Object.keys(err.keyPattern)[0];
        message = `Une entrée avec ce ${field} existe déjà`;
        details = { field, value: err.keyValue[field] };
    }

    // Réponse
    const response = {
        success: false,
        message
    };

    if (details) {
        response.details = details;
    }

    // Stack trace en développement uniquement
    if (config.env === 'development' && err.stack) {
        response.stack = err.stack;
    }

    res.status(statusCode).json(response);
};

module.exports = {
    ApiError,
    notFoundHandler,
    errorHandler
};
