const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema({
    tournamentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Tournament',
        required: [true, 'Le tournoi est requis']
    },

    matchNumber: {
        type: Number,
        required: true
    },

    round: {
        number: {
            type: Number,
            required: true
        },
        name: {
            type: String,
            required: true
        },
        stage: {
            type: String,
            enum: ['group', 'knockout'],
            default: 'knockout'
        }
    },

    group: {
        type: String,
        default: null
    },

    homeTeam: {
        teamId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Team'
        },
        name: String,
        logo: String
    },

    awayTeam: {
        teamId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Team'
        },
        name: String,
        logo: String
    },

    schedule: {
        date: {
            type: Date,
            required: [true, 'La date du match est requise']
        },
        time: String,
        venue: String,
        field: String
    },

    score: {
        home: {
            type: Number,
            default: null,
            min: [0, 'Le score ne peut pas être négatif']
        },
        away: {
            type: Number,
            default: null,
            min: [0, 'Le score ne peut pas être négatif']
        },
        halfTime: {
            home: Number,
            away: Number
        },
        penalties: {
            home: Number,
            away: Number
        }
    },

    events: [{
        type: {
            type: String,
            enum: ['goal', 'own_goal', 'penalty_goal', 'penalty_missed', 'yellow_card', 'red_card', 'substitution', 'injury'],
            required: true
        },
        minute: {
            type: Number,
            required: true,
            min: [0, 'La minute ne peut pas être négative']
        },
        playerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        playerName: {
            type: String,
            required: true
        },
        teamId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Team'
        },
        details: String,
        // Pour les substitutions
        playerOutId: mongoose.Schema.Types.ObjectId,
        playerOutName: String
    }],

    officials: {
        referee: String,
        assistant1: String,
        assistant2: String,
        fourthOfficial: String
    },

    winner: {
        teamId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Team'
        },
        byForfeit: {
            type: Boolean,
            default: false
        },
        byPenalties: {
            type: Boolean,
            default: false
        }
    },

    nextMatch: {
        matchId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Match'
        },
        position: {
            type: String,
            enum: ['home', 'away']
        }
    },

    previousMatches: {
        home: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Match'
        },
        away: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Match'
        }
    },

    status: {
        type: String,
        enum: {
            values: ['scheduled', 'in_progress', 'half_time', 'completed', 'postponed', 'cancelled'],
            message: 'Statut invalide'
        },
        default: 'scheduled'
    },

    notes: String,

    metadata: {
        createdAt: {
            type: Date,
            default: Date.now
        },
        updatedAt: {
            type: Date,
            default: Date.now
        },
        updatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        }
    }
}, {
    timestamps: { createdAt: 'metadata.createdAt', updatedAt: 'metadata.updatedAt' }
});

// Index
matchSchema.index({ tournamentId: 1 });
matchSchema.index({ 'schedule.date': 1 });
matchSchema.index({ status: 1 });
matchSchema.index({ 'homeTeam.teamId': 1 });
matchSchema.index({ 'awayTeam.teamId': 1 });
matchSchema.index({ tournamentId: 1, 'round.number': 1, matchNumber: 1 });

// Virtuel pour vérifier si le match est terminé
matchSchema.virtual('isCompleted').get(function () {
    return this.status === 'completed';
});

// Virtuel pour obtenir le résultat
matchSchema.virtual('result').get(function () {
    if (this.score.home === null || this.score.away === null) return null;

    if (this.score.home > this.score.away) return 'home';
    if (this.score.away > this.score.home) return 'away';
    return 'draw';
});

// Méthode pour mettre à jour le score
matchSchema.methods.updateScore = function (homeScore, awayScore, userId) {
    this.score.home = homeScore;
    this.score.away = awayScore;
    this.metadata.updatedBy = userId;

    // Déterminer le gagnant
    if (this.round.stage === 'knockout') {
        // En phase éliminatoire, on a besoin d'un gagnant
        if (homeScore > awayScore) {
            this.winner = { teamId: this.homeTeam.teamId };
        } else if (awayScore > homeScore) {
            this.winner = { teamId: this.awayTeam.teamId };
        }
        // Si égalité, les tirs au but doivent être ajoutés séparément
    }

    return this;
};

// Méthode pour finaliser le match
matchSchema.methods.finalize = function () {
    this.status = 'completed';
    return this;
};

// Méthode pour ajouter un événement
matchSchema.methods.addEvent = function (eventData) {
    this.events.push({
        ...eventData,
        _id: new mongoose.Types.ObjectId()
    });

    // Mettre à jour le score si c'est un but
    if (['goal', 'penalty_goal'].includes(eventData.type)) {
        if (eventData.teamId.equals(this.homeTeam.teamId)) {
            this.score.home = (this.score.home || 0) + 1;
        } else {
            this.score.away = (this.score.away || 0) + 1;
        }
    }

    // But contre son camp
    if (eventData.type === 'own_goal') {
        if (eventData.teamId.equals(this.homeTeam.teamId)) {
            this.score.away = (this.score.away || 0) + 1;
        } else {
            this.score.home = (this.score.home || 0) + 1;
        }
    }

    return this;
};

const Match = mongoose.model('Match', matchSchema);

module.exports = Match;
