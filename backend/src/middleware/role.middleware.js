const { Team, Tournament } = require('../models');

/**
 * Vérifie que l'utilisateur a l'un des rôles autorisés
 */
const checkRole = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Non authentifié'
            });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `Accès refusé. Rôle requis: ${allowedRoles.join(' ou ')}`
            });
        }

        next();
    };
};

/**
 * Vérifie que l'utilisateur est admin
 */
const isAdmin = checkRole('admin');

/**
 * Vérifie que l'utilisateur est organisateur ou admin
 */
const isOrganizer = checkRole('admin', 'organisateur');

/**
 * Vérifie que l'utilisateur est propriétaire de la ressource ou admin
 */
const checkOwnership = (resourceType) => {
    return async (req, res, next) => {
        try {
            const resourceId = req.params.id || req.params.teamId || req.params.tournamentId;

            // Les admins ont toujours accès
            if (req.user.role === 'admin') {
                return next();
            }

            let isOwner = false;

            switch (resourceType) {
                case 'tournament':
                    const tournament = await Tournament.findById(resourceId);
                    if (!tournament) {
                        return res.status(404).json({
                            success: false,
                            message: 'Tournoi non trouvé'
                        });
                    }
                    isOwner = tournament.organizer.userId.toString() === req.user._id.toString();
                    req.resource = tournament;
                    break;

                case 'team':
                    const team = await Team.findById(resourceId);
                    if (!team) {
                        return res.status(404).json({
                            success: false,
                            message: 'Équipe non trouvée'
                        });
                    }
                    isOwner = team.captain.userId.toString() === req.user._id.toString();
                    req.resource = team;
                    break;

                case 'user':
                    isOwner = resourceId === req.user._id.toString();
                    break;

                default:
                    return res.status(500).json({
                        success: false,
                        message: 'Type de ressource non configuré'
                    });
            }

            if (!isOwner) {
                return res.status(403).json({
                    success: false,
                    message: 'Vous n\'êtes pas autorisé à modifier cette ressource'
                });
            }

            next();
        } catch (error) {
            next(error);
        }
    };
};

/**
 * Vérifie que l'utilisateur est capitaine de l'équipe
 */
const isTeamCaptain = async (req, res, next) => {
    try {
        const teamId = req.params.id || req.params.teamId;

        if (req.user.role === 'admin') {
            return next();
        }

        const team = await Team.findById(teamId);

        if (!team) {
            return res.status(404).json({
                success: false,
                message: 'Équipe non trouvée'
            });
        }

        if (team.captain.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Seul le capitaine peut effectuer cette action'
            });
        }

        req.team = team;
        next();
    } catch (error) {
        next(error);
    }
};

/**
 * Vérifie que l'utilisateur est l'organisateur du tournoi
 */
const isTournamentOrganizer = async (req, res, next) => {
    try {
        const tournamentId = req.params.id || req.params.tournamentId;

        if (req.user.role === 'admin') {
            return next();
        }

        const tournament = await Tournament.findById(tournamentId);

        if (!tournament) {
            return res.status(404).json({
                success: false,
                message: 'Tournoi non trouvé'
            });
        }

        if (tournament.organizer.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Seul l\'organisateur peut effectuer cette action'
            });
        }

        req.tournament = tournament;
        next();
    } catch (error) {
        next(error);
    }
};

module.exports = {
    checkRole,
    isAdmin,
    isOrganizer,
    checkOwnership,
    isTeamCaptain,
    isTournamentOrganizer
};
