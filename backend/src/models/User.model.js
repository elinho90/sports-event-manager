const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    firebaseUid: {
        type: String,
        sparse: true,
        unique: true
    },

    email: {
        type: String,
        required: [true, 'L\'email est requis'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Email invalide']
    },

    password: {
        type: String,
        required: [true, 'Le mot de passe est requis'],
        minlength: [6, 'Le mot de passe doit contenir au moins 6 caractères'],
        select: false
    },

    profile: {
        firstName: {
            type: String,
            required: [true, 'Le prénom est requis'],
            trim: true
        },
        lastName: {
            type: String,
            required: [true, 'Le nom est requis'],
            trim: true
        },
        phone: {
            type: String,
            trim: true
        },
        avatar: {
            type: String,
            default: null
        },
        dateOfBirth: Date,
        organizationName: String
    },

    role: {
        type: String,
        enum: {
            values: ['admin', 'organisateur', 'participant'],
            message: 'Le rôle doit être admin, organisateur ou participant'
        },
        default: 'participant'
    },

    permissions: [{
        type: String
    }],

    teamMemberships: [{
        teamId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Team'
        },
        joinedAt: {
            type: Date,
            default: Date.now
        },
        role: {
            type: String,
            enum: ['captain', 'player', 'substitute'],
            default: 'player'
        }
    }],

    organizedEvents: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Tournament'
    }],

    refreshToken: {
        type: String,
        select: false
    },

    metadata: {
        createdAt: {
            type: Date,
            default: Date.now
        },
        updatedAt: {
            type: Date,
            default: Date.now
        },
        lastLogin: Date,
        isActive: {
            type: Boolean,
            default: true
        },
        emailVerified: {
            type: Boolean,
            default: false
        }
    }
}, {
    timestamps: { createdAt: 'metadata.createdAt', updatedAt: 'metadata.updatedAt' }
});

// Index pour la recherche
userSchema.index({ role: 1 });
userSchema.index({ 'profile.firstName': 'text', 'profile.lastName': 'text' });

// Hash du mot de passe avant sauvegarde
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();

    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

// Méthode pour comparer les mots de passe
userSchema.methods.comparePassword = async function (candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

// Méthode pour obtenir le nom complet
userSchema.methods.getFullName = function () {
    return `${this.profile.firstName} ${this.profile.lastName}`;
};

// Méthode pour transformer en JSON (retirer les champs sensibles)
userSchema.methods.toJSON = function () {
    const user = this.toObject();
    delete user.password;
    delete user.refreshToken;
    return user;
};

// Méthode statique pour trouver par email avec mot de passe
userSchema.statics.findByEmailWithPassword = function (email) {
    return this.findOne({ email }).select('+password');
};

const User = mongoose.model('User', userSchema);

module.exports = User;
