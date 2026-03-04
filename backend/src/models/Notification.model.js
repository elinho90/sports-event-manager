const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    type: {
        type: String,
        required: true,
        enum: [
            'match_reminder',
            'match_started',
            'score_update',
            'match_completed',
            'registration_approved',
            'registration_rejected',
            'team_invitation',
            'tournament_update',
            'system'
        ]
    },

    title: {
        type: String,
        required: true,
        maxlength: 200
    },

    body: {
        type: String,
        required: true,
        maxlength: 500
    },

    data: {
        tournamentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Tournament'
        },
        matchId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Match'
        },
        teamId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Team'
        },
        actionUrl: String,
        extra: mongoose.Schema.Types.Mixed
    },

    delivery: {
        push: {
            type: Boolean,
            default: true
        },
        email: {
            type: Boolean,
            default: false
        },
        inApp: {
            type: Boolean,
            default: true
        }
    },

    status: {
        read: {
            type: Boolean,
            default: false
        },
        readAt: Date,
        sent: {
            type: Boolean,
            default: false
        },
        sentAt: Date,
        pushDelivered: Boolean,
        emailDelivered: Boolean
    },

    metadata: {
        createdAt: {
            type: Date,
            default: Date.now
        },
        expiresAt: Date
    }
}, {
    timestamps: { createdAt: 'metadata.createdAt' }
});

// Index
notificationSchema.index({ userId: 1, 'status.read': 1 });
notificationSchema.index({ userId: 1, 'metadata.createdAt': -1 });
notificationSchema.index({ 'metadata.expiresAt': 1 }, { expireAfterSeconds: 0 });

// Méthode pour marquer comme lu
notificationSchema.methods.markAsRead = function () {
    this.status.read = true;
    this.status.readAt = new Date();
    return this;
};

// Méthode statique pour marquer plusieurs comme lues
notificationSchema.statics.markManyAsRead = function (userId, notificationIds) {
    return this.updateMany(
        { userId, _id: { $in: notificationIds } },
        { $set: { 'status.read': true, 'status.readAt': new Date() } }
    );
};

// Méthode statique pour obtenir le nombre de non-lues
notificationSchema.statics.getUnreadCount = function (userId) {
    return this.countDocuments({ userId, 'status.read': false });
};

const Notification = mongoose.model('Notification', notificationSchema);

module.exports = Notification;
