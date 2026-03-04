/**
 * Script de seed complet pour peupler la base de données
 * Usage: node src/seeds/seed-data.js
 * 
 * Ce script crée:
 * - Des utilisateurs (admin, organisateurs, participants)
 * - Des équipes de football
 * - Des tournois
 * - Des matchs avec scores
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Configuration MongoDB
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/sports_event_manager';

// ============== SCHEMAS ==============
const userSchema = new mongoose.Schema({
    email: { type: String, unique: true, lowercase: true },
    password: String,
    profile: {
        firstName: String,
        lastName: String,
        phone: String,
        avatar: String,
        organizationName: String
    },
    role: { type: String, default: 'participant' },
    permissions: [String],
    teamMemberships: [{
        teamId: mongoose.Schema.Types.ObjectId,
        joinedAt: { type: Date, default: Date.now },
        role: String
    }],
    organizedEvents: [mongoose.Schema.Types.ObjectId],
    metadata: {
        createdAt: { type: Date, default: Date.now },
        updatedAt: { type: Date, default: Date.now },
        isActive: { type: Boolean, default: true },
        emailVerified: { type: Boolean, default: true }
    }
});

const teamSchema = new mongoose.Schema({
    name: String,
    code: { type: String, unique: true, uppercase: true },
    logo: String,
    sport: String,
    captain: {
        userId: mongoose.Schema.Types.ObjectId,
        name: String
    },
    members: [{
        userId: mongoose.Schema.Types.ObjectId,
        name: String,
        number: Number,
        position: String,
        joinedAt: { type: Date, default: Date.now },
        status: { type: String, default: 'active' }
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
    contact: { email: String, phone: String },
    registrations: [],
    metadata: {
        createdAt: { type: Date, default: Date.now },
        updatedAt: { type: Date, default: Date.now },
        createdBy: mongoose.Schema.Types.ObjectId,
        isActive: { type: Boolean, default: true }
    }
});

const tournamentSchema = new mongoose.Schema({
    name: String,
    description: String,
    sport: String,
    format: {
        type: {
            type: String
        },
        groupCount: Number,
        teamsPerGroup: Number,
        qualifyingTeamsPerGroup: Number
    },
    schedule: {
        registrationStart: Date,
        registrationEnd: Date,
        tournamentStart: Date,
        tournamentEnd: Date
    },
    location: {
        venue: String,
        address: String,
        city: String
    },
    organizer: {
        userId: mongoose.Schema.Types.ObjectId,
        organizationName: String
    },
    settings: {
        maxTeams: Number,
        minTeams: Number,
        registrationFee: Number,
        currency: String,
        matchDuration: Number
    },
    teams: [{
        teamId: mongoose.Schema.Types.ObjectId,
        registeredAt: { type: Date, default: Date.now },
        seedNumber: Number,
        groupAssignment: String,
        status: { type: String, default: 'approved' }
    }],
    bracket: { rounds: [] },
    groups: [],
    standings: [],
    prizes: [],
    status: { type: String, default: 'registration_open' },
    metadata: {
        createdAt: { type: Date, default: Date.now },
        updatedAt: { type: Date, default: Date.now },
        isPublic: { type: Boolean, default: true }
    }
});

const matchSchema = new mongoose.Schema({
    tournamentId: mongoose.Schema.Types.ObjectId,
    matchNumber: Number,
    round: {
        number: Number,
        name: String,
        stage: { type: String, default: 'group' }
    },
    group: String,
    homeTeam: {
        teamId: mongoose.Schema.Types.ObjectId,
        name: String,
        logo: String
    },
    awayTeam: {
        teamId: mongoose.Schema.Types.ObjectId,
        name: String,
        logo: String
    },
    schedule: {
        date: Date,
        time: String,
        venue: String,
        field: String
    },
    score: {
        home: Number,
        away: Number
    },
    events: [],
    officials: { referee: String },
    winner: { teamId: mongoose.Schema.Types.ObjectId },
    status: { type: String, default: 'scheduled' },
    metadata: {
        createdAt: { type: Date, default: Date.now },
        updatedAt: { type: Date, default: Date.now }
    }
});

// ============== DONNEES ==============

const usersData = [
    // Admin
    {
        email: 'admin@sportsevent.com',
        password: 'Admin123!',
        profile: { firstName: 'Admin', lastName: 'System', organizationName: 'Sports Event Manager' },
        role: 'admin',
        permissions: ['all']
    },
    // Organisateurs
    {
        email: 'org1@sportsevent.com',
        password: 'Orga123!',
        profile: { firstName: 'Jean', lastName: 'Dupont', phone: '+33612345678', organizationName: 'FC Abidjan Events' },
        role: 'organisateur'
    },
    {
        email: 'org2@sportsevent.com',
        password: 'Orga123!',
        profile: { firstName: 'Marie', lastName: 'Kouassi', phone: '+22507889900', organizationName: 'Sports Côte d\'Ivoire' },
        role: 'organisateur'
    },
    // Capitaines / Participants
    {
        email: 'captain1@email.com',
        password: 'Captain123!',
        profile: { firstName: 'Didier', lastName: 'Drogba', phone: '+22501112233' },
        role: 'participant'
    },
    {
        email: 'captain2@email.com',
        password: 'Captain123!',
        profile: { firstName: 'Yaya', lastName: 'Touré', phone: '+22502223344' },
        role: 'participant'
    },
    {
        email: 'captain3@email.com',
        password: 'Captain123!',
        profile: { firstName: 'Kolo', lastName: 'Touré', phone: '+22503334455' },
        role: 'participant'
    },
    {
        email: 'captain4@email.com',
        password: 'Captain123!',
        profile: { firstName: 'Salomon', lastName: 'Kalou', phone: '+22504445566' },
        role: 'participant'
    },
    {
        email: 'captain5@email.com',
        password: 'Captain123!',
        profile: { firstName: 'Gervinho', lastName: 'Gervais', phone: '+22505556677' },
        role: 'participant'
    },
    {
        email: 'captain6@email.com',
        password: 'Captain123!',
        profile: { firstName: 'Serge', lastName: 'Aurier', phone: '+22506667788' },
        role: 'participant'
    },
    {
        email: 'captain7@email.com',
        password: 'Captain123!',
        profile: { firstName: 'Nicolas', lastName: 'Pépé', phone: '+22507778899' },
        role: 'participant'
    },
    {
        email: 'captain8@email.com',
        password: 'Captain123!',
        profile: { firstName: 'Wilfried', lastName: 'Zaha', phone: '+22508889900' },
        role: 'participant'
    }
];

const teamsData = [
    { name: 'ASEC Mimosas', code: 'ASEC', sport: 'football' },
    { name: 'Africa Sports', code: 'AFSP', sport: 'football' },
    { name: 'Stade d\'Abidjan', code: 'STAB', sport: 'football' },
    { name: 'Racing Club Abidjan', code: 'RCA', sport: 'football' },
    { name: 'Stella Club', code: 'STEL', sport: 'football' },
    { name: 'SOA FC', code: 'SOAF', sport: 'football' },
    { name: 'SC Gagnoa', code: 'SCGA', sport: 'football' },
    { name: 'Issia Wazi', code: 'ISSI', sport: 'football' }
];

const playerNames = [
    ['Boubacar', 'Koné'], ['Mamadou', 'Sanogo'], ['Ibrahima', 'Diallo'], ['Sekou', 'Touré'], ['Ousmane', 'Dembélé'],
    ['Adama', 'Traoré'], ['Cheick', 'Oumar'], ['Moussa', 'Konaté'], ['Lassana', 'Diarra'], ['Bakary', 'Sako'],
    ['Abdoulaye', 'Bamba'], ['Ismaël', 'Bangoura'], ['Fodé', 'Camara'], ['Naby', 'Keïta'], ['Alpha', 'Condé'],
    ['Sadio', 'Mané'], ['Jean', 'Michaël'], ['Franck', 'Kessié'], ['Ibrahim', 'Sangaré'], ['Max', 'Gradel'],
    ['Cyriac', 'Gohi'], ['Habib', 'Beye'], ['Emmanuel', 'Eboué'], ['Aruna', 'Dindane'], ['Bakari', 'Koné']
];

// ============== SEED FUNCTION ==============

async function seed() {
    try {
        console.log('========================================');
        console.log('   SEED DATA - Sports Event Manager');
        console.log('========================================\n');

        console.log('[DB] Connexion a MongoDB...');
        await mongoose.connect(MONGODB_URI);
        console.log('[OK] Connecte a MongoDB\n');

        // Creer les modeles
        const User = mongoose.model('User', userSchema);
        const Team = mongoose.model('Team', teamSchema);
        const Tournament = mongoose.model('Tournament', tournamentSchema);
        const Match = mongoose.model('Match', matchSchema);

        // Nettoyer les anciennes donnees
        console.log('[CLEAN] Suppression des anciennes donnees...');
        await Match.deleteMany({});
        await Tournament.deleteMany({});
        await Team.deleteMany({});
        await User.deleteMany({});
        console.log('[OK] Base de donnees nettoyee\n');

        // ========== CREER LES UTILISATEURS ==========
        console.log('[USERS] Creation des utilisateurs...');
        const createdUsers = [];
        for (const userData of usersData) {
            const salt = await bcrypt.genSalt(12);
            const hashedPassword = await bcrypt.hash(userData.password, salt);
            const user = new User({ ...userData, password: hashedPassword });
            await user.save();
            createdUsers.push(user);
            console.log(`   + ${userData.profile.firstName} ${userData.profile.lastName} (${userData.role})`);
        }
        console.log(`[OK] ${createdUsers.length} utilisateurs crees\n`);

        // ========== CREER LES EQUIPES ==========
        console.log('[TEAMS] Creation des equipes...');
        const createdTeams = [];
        let playerIndex = 0;

        for (let i = 0; i < teamsData.length; i++) {
            const teamData = teamsData[i];
            const captain = createdUsers[3 + i]; // Capitaines commencent a l'index 3

            // Creer les membres de l'equipe
            const members = [];
            for (let j = 0; j < 11; j++) {
                const [firstName, lastName] = playerNames[(playerIndex + j) % playerNames.length];
                members.push({
                    userId: j === 0 ? captain._id : null,
                    name: `${firstName} ${lastName}`,
                    number: j + 1,
                    position: j === 0 ? 'Gardien' : j <= 4 ? 'Defenseur' : j <= 7 ? 'Milieu' : 'Attaquant',
                    status: 'active'
                });
            }
            playerIndex += 11;

            const team = new Team({
                name: teamData.name,
                code: teamData.code,
                sport: teamData.sport,
                captain: {
                    userId: captain._id,
                    name: `${captain.profile.firstName} ${captain.profile.lastName}`
                },
                members: members,
                contact: { email: `contact@${teamData.code.toLowerCase()}.ci` },
                metadata: { createdBy: captain._id }
            });

            await team.save();
            createdTeams.push(team);
            console.log(`   + ${teamData.name} (${teamData.code}) - Capitaine: ${captain.profile.firstName}`);
        }
        console.log(`[OK] ${createdTeams.length} equipes creees\n`);

        // ========== CREER LE TOURNOI ==========
        console.log('[TOURNAMENT] Creation du tournoi...');
        const organizer = createdUsers[1]; // Premier organisateur

        const now = new Date();
        const tournament = new Tournament({
            name: 'Coupe de Cote d\'Ivoire 2026',
            description: 'Tournoi de football inter-clubs de Cote d\'Ivoire. Phase de groupes suivie de matchs a elimination directe.',
            sport: 'football',
            format: {
                type: 'groups_knockout',
                groupCount: 2,
                teamsPerGroup: 4,
                qualifyingTeamsPerGroup: 2
            },
            schedule: {
                registrationStart: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000), // Il y a 30 jours
                registrationEnd: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),   // Il y a 7 jours
                tournamentStart: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),   // Il y a 5 jours
                tournamentEnd: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)     // Dans 30 jours
            },
            location: {
                venue: 'Stade Felix Houphouet-Boigny',
                address: 'Boulevard de la Republique',
                city: 'Abidjan'
            },
            organizer: {
                userId: organizer._id,
                organizationName: organizer.profile.organizationName
            },
            settings: {
                maxTeams: 8,
                minTeams: 4,
                registrationFee: 50000,
                currency: 'XOF',
                matchDuration: 90
            },
            teams: createdTeams.map((team, idx) => ({
                teamId: team._id,
                seedNumber: idx + 1,
                groupAssignment: idx < 4 ? 'A' : 'B',
                status: 'approved'
            })),
            groups: [
                { name: 'Groupe A', teams: createdTeams.slice(0, 4).map(t => t._id) },
                { name: 'Groupe B', teams: createdTeams.slice(4, 8).map(t => t._id) }
            ],
            standings: createdTeams.map((team, idx) => ({
                teamId: team._id,
                group: idx < 4 ? 'A' : 'B',
                position: (idx % 4) + 1,
                points: 0, played: 0, won: 0, drawn: 0, lost: 0,
                goalsFor: 0, goalsAgainst: 0, goalDifference: 0
            })),
            prizes: [
                { position: 1, description: 'Trophee + 5 000 000 XOF', value: 5000000 },
                { position: 2, description: 'Medailles + 2 000 000 XOF', value: 2000000 },
                { position: 3, description: 'Medailles + 1 000 000 XOF', value: 1000000 }
            ],
            status: 'in_progress'
        });

        await tournament.save();
        console.log(`   + ${tournament.name}`);
        console.log(`     - Lieu: ${tournament.location.venue}, ${tournament.location.city}`);
        console.log(`     - Format: ${tournament.format.type}`);
        console.log(`     - ${tournament.teams.length} equipes inscrites`);
        console.log('[OK] Tournoi cree\n');

        // ========== CREER LES MATCHS ==========
        console.log('[MATCHES] Creation des matchs...');
        let matchNumber = 1;
        const createdMatches = [];

        // Matchs de poule - Groupe A
        const groupATeams = createdTeams.slice(0, 4);
        const groupAMatches = [
            [0, 1], [2, 3], // Journee 1
            [0, 2], [1, 3], // Journee 2
            [0, 3], [1, 2]  // Journee 3
        ];

        for (let i = 0; i < groupAMatches.length; i++) {
            const [homeIdx, awayIdx] = groupAMatches[i];
            const homeTeam = groupATeams[homeIdx];
            const awayTeam = groupATeams[awayIdx];
            const matchDate = new Date(now.getTime() - (5 - Math.floor(i / 2)) * 24 * 60 * 60 * 1000);

            // Generer un score aleatoire pour les matchs passes
            const isCompleted = matchDate < now;
            const homeScore = isCompleted ? Math.floor(Math.random() * 4) : null;
            const awayScore = isCompleted ? Math.floor(Math.random() * 4) : null;

            const match = new Match({
                tournamentId: tournament._id,
                matchNumber: matchNumber++,
                round: { number: Math.floor(i / 2) + 1, name: `Journee ${Math.floor(i / 2) + 1}`, stage: 'group' },
                group: 'A',
                homeTeam: { teamId: homeTeam._id, name: homeTeam.name },
                awayTeam: { teamId: awayTeam._id, name: awayTeam.name },
                schedule: { date: matchDate, time: '15:00', venue: tournament.location.venue, field: 'Terrain Principal' },
                score: { home: homeScore, away: awayScore },
                officials: { referee: 'Arbitre Central ' + matchNumber },
                status: isCompleted ? 'completed' : 'scheduled'
            });

            await match.save();
            createdMatches.push(match);

            const scoreText = isCompleted ? `${homeScore} - ${awayScore}` : 'A venir';
            console.log(`   + [Groupe A] ${homeTeam.name} vs ${awayTeam.name}: ${scoreText}`);
        }

        // Matchs de poule - Groupe B
        const groupBTeams = createdTeams.slice(4, 8);
        const groupBMatches = [
            [0, 1], [2, 3],
            [0, 2], [1, 3],
            [0, 3], [1, 2]
        ];

        for (let i = 0; i < groupBMatches.length; i++) {
            const [homeIdx, awayIdx] = groupBMatches[i];
            const homeTeam = groupBTeams[homeIdx];
            const awayTeam = groupBTeams[awayIdx];
            const matchDate = new Date(now.getTime() - (5 - Math.floor(i / 2)) * 24 * 60 * 60 * 1000);

            const isCompleted = matchDate < now;
            const homeScore = isCompleted ? Math.floor(Math.random() * 4) : null;
            const awayScore = isCompleted ? Math.floor(Math.random() * 4) : null;

            const match = new Match({
                tournamentId: tournament._id,
                matchNumber: matchNumber++,
                round: { number: Math.floor(i / 2) + 1, name: `Journee ${Math.floor(i / 2) + 1}`, stage: 'group' },
                group: 'B',
                homeTeam: { teamId: homeTeam._id, name: homeTeam.name },
                awayTeam: { teamId: awayTeam._id, name: awayTeam.name },
                schedule: { date: matchDate, time: '17:00', venue: tournament.location.venue, field: 'Terrain Annexe' },
                score: { home: homeScore, away: awayScore },
                officials: { referee: 'Arbitre Central ' + matchNumber },
                status: isCompleted ? 'completed' : 'scheduled'
            });

            await match.save();
            createdMatches.push(match);

            const scoreText = isCompleted ? `${homeScore} - ${awayScore}` : 'A venir';
            console.log(`   + [Groupe B] ${homeTeam.name} vs ${awayTeam.name}: ${scoreText}`);
        }

        // Matchs de phase finale (demi-finales et finale - a venir)
        const semifinal1 = new Match({
            tournamentId: tournament._id,
            matchNumber: matchNumber++,
            round: { number: 4, name: 'Demi-finale 1', stage: 'knockout' },
            homeTeam: { teamId: groupATeams[0]._id, name: groupATeams[0].name },
            awayTeam: { teamId: groupBTeams[1]._id, name: groupBTeams[1].name },
            schedule: { date: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000), time: '15:00', venue: tournament.location.venue },
            score: { home: null, away: null },
            status: 'scheduled'
        });
        await semifinal1.save();
        createdMatches.push(semifinal1);
        console.log(`   + [Demi-finale] ${groupATeams[0].name} vs ${groupBTeams[1].name}: A venir`);

        const semifinal2 = new Match({
            tournamentId: tournament._id,
            matchNumber: matchNumber++,
            round: { number: 4, name: 'Demi-finale 2', stage: 'knockout' },
            homeTeam: { teamId: groupBTeams[0]._id, name: groupBTeams[0].name },
            awayTeam: { teamId: groupATeams[1]._id, name: groupATeams[1].name },
            schedule: { date: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000), time: '17:00', venue: tournament.location.venue },
            score: { home: null, away: null },
            status: 'scheduled'
        });
        await semifinal2.save();
        createdMatches.push(semifinal2);
        console.log(`   + [Demi-finale] ${groupBTeams[0].name} vs ${groupATeams[1].name}: A venir`);

        const finale = new Match({
            tournamentId: tournament._id,
            matchNumber: matchNumber++,
            round: { number: 5, name: 'Finale', stage: 'knockout' },
            homeTeam: { name: 'Vainqueur Demi-finale 1' },
            awayTeam: { name: 'Vainqueur Demi-finale 2' },
            schedule: { date: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000), time: '16:00', venue: tournament.location.venue },
            score: { home: null, away: null },
            status: 'scheduled'
        });
        await finale.save();
        createdMatches.push(finale);
        console.log(`   + [Finale] TBD vs TBD: A venir`);

        console.log(`[OK] ${createdMatches.length} matchs crees\n`);

        // ========== RESUME ==========
        console.log('========================================');
        console.log('   RESUME DES DONNEES CREEES');
        console.log('========================================');
        console.log(`   Utilisateurs: ${createdUsers.length}`);
        console.log(`   Equipes:      ${createdTeams.length}`);
        console.log(`   Tournois:     1`);
        console.log(`   Matchs:       ${createdMatches.length}`);
        console.log('\n   CREDENTIALS DE CONNEXION:');
        console.log('   ---------------------------');
        console.log('   Admin:');
        console.log('     Email: admin@sportsevent.com');
        console.log('     Pass:  Admin123!');
        console.log('\n   Organisateur:');
        console.log('     Email: org1@sportsevent.com');
        console.log('     Pass:  Orga123!');
        console.log('\n   Capitaine:');
        console.log('     Email: captain1@email.com');
        console.log('     Pass:  Captain123!');
        console.log('========================================\n');

    } catch (error) {
        console.error('[ERROR]', error.message);
        console.error(error.stack);
    } finally {
        await mongoose.disconnect();
        console.log('[DB] Deconnexion de MongoDB');
        process.exit(0);
    }
}

seed();
