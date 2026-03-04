const { authenticate, optionalAuth } = require('./auth.middleware');
const {
    checkRole,
    isAdmin,
    isOrganizer,
    checkOwnership,
    isTeamCaptain,
    isTournamentOrganizer
} = require('./role.middleware');
const { validate } = require('./validation.middleware');
const { ApiError, notFoundHandler, errorHandler } = require('./error.middleware');

module.exports = {
    // Auth
    authenticate,
    optionalAuth,

    // Roles
    checkRole,
    isAdmin,
    isOrganizer,
    checkOwnership,
    isTeamCaptain,
    isTournamentOrganizer,

    // Validation
    validate,

    // Errors
    ApiError,
    notFoundHandler,
    errorHandler
};
