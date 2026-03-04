const { Team, User } = require('../models');
const { ApiError } = require('../middleware');

class TeamController {
    /**
     * GET /api/teams
     */
    async getAll(req, res, next) {
        try {
            const { page = 1, limit = 10, sport, search, isActive } = req.query;

            const query = {};
            if (sport) query.sport = sport;
            if (isActive !== undefined) query['metadata.isActive'] = isActive === 'true';
            if (search) {
                query.$or = [
                    { name: { $regex: search, $options: 'i' } },
                    { code: { $regex: search, $options: 'i' } }
                ];
            }

            const skip = (parseInt(page) - 1) * parseInt(limit);

            const [teams, total] = await Promise.all([
                Team.find(query)
                    .populate('captain.userId', 'profile.firstName profile.lastName email')
                    .sort({ 'metadata.createdAt': -1 })
                    .skip(skip)
                    .limit(parseInt(limit)),
                Team.countDocuments(query)
            ]);

            res.json({
                success: true,
                data: teams,
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total,
                    pages: Math.ceil(total / parseInt(limit))
                }
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * GET /api/teams/:id
     */
    async getById(req, res, next) {
        try {
            const team = await Team.findById(req.params.id)
                .populate('captain.userId', 'profile.firstName profile.lastName email')
                .populate('members.userId', 'profile.firstName profile.lastName email')
                .populate('registrations.tournamentId', 'name status');

            if (!team) {
                throw ApiError.notFound('Équipe non trouvée');
            }

            res.json({
                success: true,
                data: team
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * POST /api/teams
     */
    async create(req, res, next) {
        try {
            const { name, sport, contact } = req.body;

            // Générer un code unique
            const code = await Team.generateUniqueCode(name);

            // L'utilisateur qui crée devient capitaine
            const team = new Team({
                name,
                code,
                sport,
                captain: {
                    userId: req.user._id,
                    name: req.user.getFullName()
                },
                members: [{
                    userId: req.user._id,
                    name: req.user.getFullName(),
                    status: 'active'
                }],
                contact,
                metadata: {
                    createdBy: req.user._id
                }
            });

            await team.save();

            // Ajouter l'équipe aux memberships de l'utilisateur
            await User.findByIdAndUpdate(req.user._id, {
                $push: {
                    teamMemberships: {
                        teamId: team._id,
                        role: 'captain'
                    }
                }
            });

            res.status(201).json({
                success: true,
                message: 'Équipe créée avec succès',
                data: team
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * PUT /api/teams/:id
     */
    async update(req, res, next) {
        try {
            const { name, logo, contact } = req.body;

            const updateData = {};
            if (name) updateData.name = name;
            if (logo) updateData.logo = logo;
            if (contact) updateData.contact = contact;

            const team = await Team.findByIdAndUpdate(
                req.params.id,
                { $set: updateData },
                { new: true, runValidators: true }
            );

            if (!team) {
                throw ApiError.notFound('Équipe non trouvée');
            }

            res.json({
                success: true,
                message: 'Équipe mise à jour',
                data: team
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * DELETE /api/teams/:id
     */
    async delete(req, res, next) {
        try {
            const team = await Team.findById(req.params.id);

            if (!team) {
                throw ApiError.notFound('Équipe non trouvée');
            }

            // Vérifier qu'il n'y a pas de tournois en cours
            const activeRegistrations = team.registrations.filter(
                r => ['pending', 'approved'].includes(r.status)
            );

            if (activeRegistrations.length > 0) {
                throw ApiError.badRequest('Impossible de supprimer une équipe inscrite à des tournois');
            }

            // Retirer l'équipe des memberships des utilisateurs
            await User.updateMany(
                { 'teamMemberships.teamId': team._id },
                { $pull: { teamMemberships: { teamId: team._id } } }
            );

            await team.deleteOne();

            res.json({
                success: true,
                message: 'Équipe supprimée'
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * POST /api/teams/:id/members
     */
    async addMember(req, res, next) {
        try {
            const { userId, name, number, position } = req.body;

            const team = await Team.findById(req.params.id);

            if (!team) {
                throw ApiError.notFound('Équipe non trouvée');
            }

            // Vérifier si déjà membre
            if (team.members.some(m => m.userId?.toString() === userId)) {
                throw ApiError.conflict('Cet utilisateur est déjà membre de l\'équipe');
            }

            // Vérifier le numéro de maillot
            if (number && team.members.some(m => m.number === number)) {
                throw ApiError.conflict('Ce numéro de maillot est déjà utilisé');
            }

            // Ajouter le membre
            team.members.push({
                userId: userId || null,
                name,
                number,
                position,
                status: 'active'
            });

            await team.save();

            // Si userId fourni, ajouter l'équipe aux memberships
            if (userId) {
                await User.findByIdAndUpdate(userId, {
                    $push: {
                        teamMemberships: {
                            teamId: team._id,
                            role: 'player'
                        }
                    }
                });
            }

            res.json({
                success: true,
                message: 'Membre ajouté',
                data: team
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * DELETE /api/teams/:id/members/:memberId
     */
    async removeMember(req, res, next) {
        try {
            const { id, memberId } = req.params;

            const team = await Team.findById(id);

            if (!team) {
                throw ApiError.notFound('Équipe non trouvée');
            }

            const member = team.members.id(memberId);

            if (!member) {
                throw ApiError.notFound('Membre non trouvé');
            }

            // Ne pas permettre de retirer le capitaine
            if (member.userId && team.captain.userId.equals(member.userId)) {
                throw ApiError.badRequest('Impossible de retirer le capitaine');
            }

            // Retirer le membre
            team.members.pull(memberId);
            await team.save();

            // Retirer l'équipe des memberships
            if (member.userId) {
                await User.findByIdAndUpdate(member.userId, {
                    $pull: { teamMemberships: { teamId: team._id } }
                });
            }

            res.json({
                success: true,
                message: 'Membre retiré',
                data: team
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * PUT /api/teams/:id/members/:memberId
     */
    async updateMember(req, res, next) {
        try {
            const { id, memberId } = req.params;
            const { number, position, status } = req.body;

            const team = await Team.findById(id);

            if (!team) {
                throw ApiError.notFound('Équipe non trouvée');
            }

            const member = team.members.id(memberId);

            if (!member) {
                throw ApiError.notFound('Membre non trouvé');
            }

            if (number !== undefined) {
                if (team.members.some(m => m.number === number && m._id.toString() !== memberId)) {
                    throw ApiError.conflict('Ce numéro de maillot est déjà utilisé');
                }
                member.number = number;
            }
            if (position !== undefined) member.position = position;
            if (status !== undefined) member.status = status;

            await team.save();

            res.json({
                success: true,
                message: 'Membre mis à jour',
                data: team
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * GET /api/teams/:id/statistics
     */
    async getStatistics(req, res, next) {
        try {
            const team = await Team.findById(req.params.id)
                .select('name code statistics');

            if (!team) {
                throw ApiError.notFound('Équipe non trouvée');
            }

            res.json({
                success: true,
                data: {
                    team: { name: team.name, code: team.code },
                    statistics: team.statistics,
                    goalDifference: team.statistics.goalsFor - team.statistics.goalsAgainst
                }
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new TeamController();
