/**
 * Script de seed pour créer les utilisateurs initiaux
 * Usage: node src/seeds/seed-admin.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Configuration MongoDB
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/sports_event_manager';

// Utilisateur admin par défaut
const adminUser = {
    email: 'admin@sportsevent.com',
    password: 'Admin123!',
    profile: {
        firstName: 'Admin',
        lastName: 'System'
    },
    role: 'admin',
    permissions: ['all'],
    metadata: {
        isActive: true,
        emailVerified: true
    }
};

// Schéma simplifié pour le seed
const userSchema = new mongoose.Schema({
    email: { type: String, unique: true },
    password: String,
    profile: {
        firstName: String,
        lastName: String,
        phone: String,
        avatar: String
    },
    role: { type: String, default: 'participant' },
    permissions: [String],
    teamMemberships: [],
    organizedEvents: [],
    metadata: {
        createdAt: { type: Date, default: Date.now },
        updatedAt: { type: Date, default: Date.now },
        isActive: { type: Boolean, default: true },
        emailVerified: { type: Boolean, default: false }
    }
});

async function seed() {
    try {
        console.log('🔄 Connexion à MongoDB...');
        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connecté à MongoDB');

        const User = mongoose.model('User', userSchema);

        // Vérifier si l'admin existe déjà
        const existingAdmin = await User.findOne({ email: adminUser.email });

        if (existingAdmin) {
            console.log('⚠️  L\'utilisateur admin existe déjà:', adminUser.email);
            console.log('   Mise à jour du rôle en admin...');
            await User.updateOne(
                { email: adminUser.email },
                { $set: { role: 'admin', permissions: ['all'] } }
            );
            console.log('✅ Rôle mis à jour en admin');
        } else {
            // Hash du mot de passe
            const salt = await bcrypt.genSalt(12);
            const hashedPassword = await bcrypt.hash(adminUser.password, salt);

            // Créer l'admin
            const newAdmin = new User({
                ...adminUser,
                password: hashedPassword
            });

            await newAdmin.save();
            console.log('✅ Utilisateur admin créé avec succès !');
        }

        console.log('\n📋 Informations de connexion admin:');
        console.log('   Email:    ', adminUser.email);
        console.log('   Mot de passe:', adminUser.password);
        console.log('   Rôle:     ', 'admin');

        // Afficher tous les utilisateurs
        const allUsers = await User.find({}, 'email role profile.firstName profile.lastName');
        console.log('\n👥 Utilisateurs dans la base de données:');
        allUsers.forEach(user => {
            console.log(`   - ${user.email} (${user.role}) - ${user.profile?.firstName || ''} ${user.profile?.lastName || ''}`);
        });

    } catch (error) {
        console.error('❌ Erreur:', error.message);
    } finally {
        await mongoose.disconnect();
        console.log('\n🔌 Déconnexion de MongoDB');
        process.exit(0);
    }
}

seed();
