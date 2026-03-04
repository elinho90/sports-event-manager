const mongoose = require('mongoose');

const teamSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Le nom de l\'équipe est requis'],
        trim: true,
        maxlength: [100, 'Le nom ne peut pas dépasser 100 caractères']
    },

    code: {
        type: String,
        required: [true, 'Le code d\'équipe est requis'],
        unique: true,
        uppercase: true,
        trim: true,
        maxlength: [10, 'Le code ne peut pas dépasser 10 caractères']
    },

    logo: {
        type: String,
        default: null
    },

    sport: {
        type: String,
        required: [true, 'Le sport est requis'],
        enum: {
            values: ['football', 'basketball', 'volleyball', 'tennis', 'handball', 'rugby', 'other'],
            message: 'Sport non supporté'
        }
    },

    captain: {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Le capitaine est requis']
        },
        name: {
            type: String,
            required: true
        }
    },

    members: [{
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        name: {
            type: String,
            required: true
        },
        number: {
            type: Number,
            min: [1, 'Le numéro doit être au moins 1'],
            max: [99, 'Le numéro ne peut pas dépasser 99']
        },
        position: String,
        joinedAt: {
            type: Date,
            default: Date.now
        },
        status: {
            type: String,
            enum: ['active', 'injured', 'suspended'],
            default: 'active'
        }
    }],

    statistics: {
        matchesPlayed: { type: Number, default: 0 },
        wins: { type: Number, default: 0 },
        draws: { type: Number, default: 0 },
        losses: { type: Number, default: 0 },
        goalsFor: { type: Number, default: 0 },
        goalsAgainst: { type: Number, default: 0 },
        points: { type: Number, default: 0 }
    },

    contact: {
        email: {
            type: String,
            trim: true,
            lowercase: true
        },
        phone: String,
        address: String
    },

    registrations: [{
        tournamentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Tournament'
        },
        registeredAt: {
            type: Date,
            default: Date.now
        },
        status: {
            type: String,
            enum: ['pending', 'approved', 'rejected'],
            default: 'pending'
        },
        paymentStatus: {
            type: String,
            enum: ['pending', 'paid', 'refunded'],
            default: 'pending'
        }
    }],

    metadata: {
        createdAt: {
            type: Date,
            default: Date.now
        },
        updatedAt: {
            type: Date,
            default: Date.now
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        isActive: {
            type: Boolean,
            default: true
        }
    }
}, {
    timestamps: { createdAt: 'metadata.createdAt', updatedAt: 'metadata.updatedAt' }
});

// Index
teamSchema.index({ sport: 1 });
teamSchema.index({ 'captain.userId': 1 });
teamSchema.index({ name: 'text' });

// Virtuel pour calculer la différence de buts
teamSchema.virtual('statistics.goalDifference').get(function () {
    return this.statistics.goalsFor - this.statistics.goalsAgainst;
});

// Méthode pour vérifier si un utilisateur est membre
teamSchema.methods.isMember = function (userId) {
    return this.members.some(m => m.userId.equals(userId));
};

// Méthode pour vérifier si un utilisateur est capitaine
teamSchema.methods.isCaptain = function (userId) {
    return this.captain.userId.equals(userId);
};

// Méthode statique pour générer un code unique
teamSchema.statics.generateUniqueCode = async function (baseName) {
    const base = baseName.substring(0, 4).toUpperCase().replace(/[^A-Z]/g, '');
    let code = base;
    let counter = 1;

    while (await this.findOne({ code })) {
        code = `${base}${counter}`;
        counter++;
    }

    return code;
};

const Team = mongoose.model('Team', teamSchema);

module.exports = Team;
