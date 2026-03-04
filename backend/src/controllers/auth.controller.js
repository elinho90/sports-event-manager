const { authService } = require('../services');

class AuthController {
    /**
     * POST /api/auth/register
     */
    async register(req, res, next) {
        try {
            const result = await authService.register(req.body);

            res.status(201).json({
                success: true,
                message: 'Inscription réussie',
                data: result
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * POST /api/auth/login
     */
    async login(req, res, next) {
        try {
            const { email, password } = req.body;
            const result = await authService.login(email, password);

            res.json({
                success: true,
                message: 'Connexion réussie',
                data: result
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * POST /api/auth/logout
     */
    async logout(req, res, next) {
        try {
            await authService.logout(req.user._id);

            res.json({
                success: true,
                message: 'Déconnexion réussie'
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * POST /api/auth/refresh-token
     */
    async refreshToken(req, res, next) {
        try {
            const { refreshToken } = req.body;
            const tokens = await authService.refreshToken(refreshToken);

            res.json({
                success: true,
                data: tokens
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * PUT /api/auth/change-password
     */
    async changePassword(req, res, next) {
        try {
            const { currentPassword, newPassword } = req.body;
            await authService.changePassword(req.user._id, currentPassword, newPassword);

            res.json({
                success: true,
                message: 'Mot de passe modifié avec succès'
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * GET /api/auth/me
     */
    async getMe(req, res, next) {
        try {
            res.json({
                success: true,
                data: req.user
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new AuthController();
