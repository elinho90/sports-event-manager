const mongoose = require('mongoose');

const tournamentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Le nom du tournoi est requis'],
        trim: true,
        maxlength: [200, 'Le nom ne peut pas dépasser 200 caractères']
    },

    description: {
        type: String,
        maxlength: [2000, 'La description ne peut pas dépasser 2000 caractères']
    },

    sport: {
        type: String,
        required: [true, 'Le sport est requis'],
        enum: ['football', 'basketball', 'volleyball', 'tennis', 'handball', 'rugby', 'other']
    },

    format: {
        type: {
            type: String,
            required: [true, 'Le format du tournoi est requis'],
            enum: {
                values: ['elimination', 'round_robin', 'groups_knockout', 'swiss'],
                message: 'Format non supporté'
            }
        },
        groupCount: {
            type: Number,
            min: [2, 'Minimum 2 groupes'],
            max: [16, 'Maximum 16 groupes']
        },
        teamsPerGroup: {
            type: Number,
            min: [2, 'Minimum 2 équipes par groupe']
        },
        qualifyingTeamsPerGroup: {
            type: Number,
            min: [1, 'Minimum 1 équipe qualifiée par groupe']
        }
    },

    schedule: {
        registrationStart: {
            type: Date,
            required: [true, 'La date de début d\'inscription est requise']
        },
        registrationEnd: {
            type: Date,
            required: [true, 'La date de fin d\'inscription est requise']
        },
        tournamentStart: {
            type: Date,
            required: [true, 'La date de début du tournoi est requise']
        },
        tournamentEnd: {
            type: Date,
            required: [true, 'La date de fin du tournoi est requise']
        }
    },

    location: {
        venue: {
            type: String,
            required: [true, 'Le lieu est requis']
        },
        address: String,
        city: {
            type: String,
            required: [true, 'La ville est requise']
        },
        coordinates: {
            lat: Number,
            lng: Number
        }
    },

    organizer: {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        organizationName: String
    },

    settings: {
        maxTeams: {
            type: Number,
            required: [true, 'Le nombre maximum d\'équipes est requis'],
            min: [2, 'Minimum 2 équipes'],
            max: [128, 'Maximum 128 équipes']
        },
        minTeams: {
            type: Number,
            default: 2,
            min: [2, 'Minimum 2 équipes']
        },
        registrationFee: {
            type: Number,
            default: 0,
            min: [0, 'Les frais ne peuvent pas être négatifs']
        },
        currency: {
            type: String,
            default: 'EUR'
        },
        matchDuration: {
            type: Number,
            default: 90
        },
        breakDuration: {
            type: Number,
            default: 15
        }
    },

    teams: [{
        teamId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Team'
        },
        registeredAt: {
            type: Date,
            default: Date.now
        },
        seedNumber: Number,
        groupAssignment: String,
        status: {
            type: String,
            enum: ['pending', 'approved', 'rejected'],
            default: 'pending'
        }
    }],

    bracket: {
        rounds: [{
            roundNumber: Number,
            roundName: String,
            matches: [{
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Match'
            }]
        }]
    },

    groups: [{
        name: String,
        teams: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Team'
        }]
    }],

    standings: [{
        teamId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Team'
        },
        group: String,
        position: Number,
        points: { type: Number, default: 0 },
        played: { type: Number, default: 0 },
        won: { type: Number, default: 0 },
        drawn: { type: Number, default: 0 },
        lost: { type: Number, default: 0 },
        goalsFor: { type: Number, default: 0 },
        goalsAgainst: { type: Number, default: 0 },
        goalDifference: { type: Number, default: 0 }
    }],

    prizes: [{
        position: {
            type: Number,
            required: true
        },
        description: String,
        value: Number
    }],

    status: {
        type: String,
        enum: {
            values: ['draft', 'registration_open', 'registration_closed', 'in_progress', 'completed', 'cancelled'],
            message: 'Statut invalide'
        },
        default: 'draft'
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
        isPublic: {
            type: Boolean,
            default: true
        }
    }
}, {
    timestamps: { createdAt: 'metadata.createdAt', updatedAt: 'metadata.updatedAt' }
});

// Index
tournamentSchema.index({ status: 1 });
tournamentSchema.index({ sport: 1, status: 1 });
tournamentSchema.index({ 'schedule.tournamentStart': 1 });
tournamentSchema.index({ 'organizer.userId': 1 });
tournamentSchema.index({ name: 'text', description: 'text' });

// Validation personnalisée pour les dates
tournamentSchema.pre('validate', function (next) {
    if (this.schedule.registrationEnd <= this.schedule.registrationStart) {
        this.invalidate('schedule.registrationEnd', 'La fin d\'inscription doit être après le début');
    }
    if (this.schedule.tournamentStart < this.schedule.registrationEnd) {
        this.invalidate('schedule.tournamentStart', 'Le tournoi doit commencer après la fin des inscriptions');
    }
    if (this.schedule.tournamentEnd <= this.schedule.tournamentStart) {
        this.invalidate('schedule.tournamentEnd', 'La fin du tournoi doit être après le début');
    }
    next();
});

// Méthode pour vérifier si les inscriptions sont ouvertes
tournamentSchema.methods.isRegistrationOpen = function () {
    const now = new Date();
    return this.status === 'registration_open' &&
        now >= this.schedule.registrationStart &&
        now <= this.schedule.registrationEnd;
};

// Méthode pour obtenir le nombre d'équipes approuvées
tournamentSchema.methods.getApprovedTeamsCount = function () {
    return this.teams.filter(t => t.status === 'approved').length;
};

// Méthode pour vérifier si une équipe est inscrite
tournamentSchema.methods.hasTeam = function (teamId) {
    return this.teams.some(t => t.teamId.equals(teamId));
};

const Tournament = mongoose.model('Tournament', tournamentSchema);

module.exports = Tournament;
