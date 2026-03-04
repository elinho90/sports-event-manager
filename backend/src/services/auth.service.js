const jwt = require('jsonwebtoken');
const config = require('../config/env');
const { User } = require('../models');
const { ApiError } = require('../middleware');

class AuthService {
    /**
     * Inscription d'un nouvel utilisateur
     */
    async register(userData) {
        const { email, password, firstName, lastName, phone, role } = userData;

        // Vérifier si l'email existe déjà
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            throw ApiError.conflict('Un compte avec cet email existe déjà');
        }

        // Créer l'utilisateur
        const user = new User({
            email,
            password,
            profile: {
                firstName,
                lastName,
                phone
            },
            role: role || 'participant'
        });

        await user.save();

        // Générer les tokens
        const tokens = this.generateTokens(user);

        // Sauvegarder le refresh token
        user.refreshToken = tokens.refreshToken;
        await user.save();

        return {
            user: user.toJSON(),
            ...tokens
        };
    }

    /**
     * Connexion d'un utilisateur
     */
    async login(email, password) {
        // Récupérer l'utilisateur avec le mot de passe
        const user = await User.findByEmailWithPassword(email);

        if (!user) {
            throw ApiError.unauthorized('Email ou mot de passe incorrect');
        }

        if (!user.metadata.isActive) {
            throw ApiError.unauthorized('Compte désactivé');
        }

        // Vérifier le mot de passe
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            throw ApiError.unauthorized('Email ou mot de passe incorrect');
        }

        // Mettre à jour la dernière connexion
        user.metadata.lastLogin = new Date();

        // Générer les tokens
        const tokens = this.generateTokens(user);

        // Sauvegarder le refresh token
        user.refreshToken = tokens.refreshToken;
        await user.save();

        return {
            user: user.toJSON(),
            ...tokens
        };
    }

    /**
     * Déconnexion
     */
    async logout(userId) {
        await User.findByIdAndUpdate(userId, {
            refreshToken: null
        });

        return { message: 'Déconnexion réussie' };
    }

    /**
     * Rafraîchir le token
     */
    async refreshToken(refreshToken) {
        try {
            const decoded = jwt.verify(refreshToken, config.jwt.refreshSecret);

            const user = await User.findById(decoded.userId).select('+refreshToken');

            if (!user || user.refreshToken !== refreshToken) {
                throw ApiError.unauthorized('Token de rafraîchissement invalide');
            }

            if (!user.metadata.isActive) {
                throw ApiError.unauthorized('Compte désactivé');
            }

            // Générer de nouveaux tokens
            const tokens = this.generateTokens(user);

            // Mettre à jour le refresh token
            user.refreshToken = tokens.refreshToken;
            await user.save();

            return tokens;
        } catch (error) {
            if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
                throw ApiError.unauthorized('Token de rafraîchissement invalide ou expiré');
            }
            throw error;
        }
    }

    /**
     * Changer le mot de passe
     */
    async changePassword(userId, currentPassword, newPassword) {
        const user = await User.findById(userId).select('+password');

        if (!user) {
            throw ApiError.notFound('Utilisateur non trouvé');
        }

        const isMatch = await user.comparePassword(currentPassword);
        if (!isMatch) {
            throw ApiError.badRequest('Mot de passe actuel incorrect');
        }

        user.password = newPassword;
        await user.save();

        return { message: 'Mot de passe modifié avec succès' };
    }

    /**
     * Générer les tokens JWT
     */
    generateTokens(user) {
        const payload = {
            userId: user._id,
            email: user.email,
            role: user.role
        };

        const accessToken = jwt.sign(payload, config.jwt.secret, {
            expiresIn: config.jwt.expiresIn
        });

        const refreshToken = jwt.sign(
            { userId: user._id },
            config.jwt.refreshSecret,
            { expiresIn: config.jwt.refreshExpiresIn }
        );

        return {
            accessToken,
            refreshToken,
            expiresIn: config.jwt.expiresIn
        };
    }
}

module.exports = new AuthService();
