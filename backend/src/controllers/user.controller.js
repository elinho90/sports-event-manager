const { User } = require('../models');
const { ApiError } = require('../middleware');

class UserController {
    /**
     * GET /api/users
     */
    async getAll(req, res, next) {
        try {
            const { page = 1, limit = 10, role, search, isActive } = req.query;

            const query = {};
            if (role) query.role = role;
            if (isActive !== undefined) query['metadata.isActive'] = isActive === 'true';
            if (search) {
                query.$or = [
                    { 'profile.firstName': { $regex: search, $options: 'i' } },
                    { 'profile.lastName': { $regex: search, $options: 'i' } },
                    { email: { $regex: search, $options: 'i' } }
                ];
            }

            const skip = (parseInt(page) - 1) * parseInt(limit);

            const [users, total] = await Promise.all([
                User.find(query)
                    .select('-password -refreshToken')
                    .sort({ 'metadata.createdAt': -1 })
                    .skip(skip)
                    .limit(parseInt(limit)),
                User.countDocuments(query)
            ]);

            res.json({
                success: true,
                data: users,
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
     * GET /api/users/:id
     */
    async getById(req, res, next) {
        try {
            const user = await User.findById(req.params.id)
                .select('-password -refreshToken')
                .populate('teamMemberships.teamId', 'name code logo');

            if (!user) {
                throw ApiError.notFound('Utilisateur non trouvé');
            }

            res.json({
                success: true,
                data: user
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * PUT /api/users/:id
     */
    async update(req, res, next) {
        try {
            const { firstName, lastName, phone, avatar, dateOfBirth } = req.body;

            const updateData = {};
            if (firstName) updateData['profile.firstName'] = firstName;
            if (lastName) updateData['profile.lastName'] = lastName;
            if (phone) updateData['profile.phone'] = phone;
            if (avatar) updateData['profile.avatar'] = avatar;
            if (dateOfBirth) updateData['profile.dateOfBirth'] = dateOfBirth;

            const user = await User.findByIdAndUpdate(
                req.params.id,
                { $set: updateData },
                { new: true, runValidators: true }
            ).select('-password -refreshToken');

            if (!user) {
                throw ApiError.notFound('Utilisateur non trouvé');
            }

            res.json({
                success: true,
                message: 'Profil mis à jour',
                data: user
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * PUT /api/users/:id/role
     */
    async updateRole(req, res, next) {
        try {
            const { role } = req.body;

            if (!['admin', 'organisateur', 'participant'].includes(role)) {
                throw ApiError.badRequest('Rôle invalide');
            }

            const user = await User.findByIdAndUpdate(
                req.params.id,
                { role },
                { new: true }
            ).select('-password -refreshToken');

            if (!user) {
                throw ApiError.notFound('Utilisateur non trouvé');
            }

            res.json({
                success: true,
                message: 'Rôle mis à jour',
                data: user
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * DELETE /api/users/:id
     */
    async delete(req, res, next) {
        try {
            const user = await User.findById(req.params.id);

            if (!user) {
                throw ApiError.notFound('Utilisateur non trouvé');
            }

            // Soft delete
            user.metadata.isActive = false;
            await user.save();

            res.json({
                success: true,
                message: 'Utilisateur désactivé'
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * PUT /api/users/:id/activate
     */
    async activate(req, res, next) {
        try {
            const user = await User.findByIdAndUpdate(
                req.params.id,
                { 'metadata.isActive': true },
                { new: true }
            ).select('-password -refreshToken');

            if (!user) {
                throw ApiError.notFound('Utilisateur non trouvé');
            }

            res.json({
                success: true,
                message: 'Utilisateur activé',
                data: user
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new UserController();
