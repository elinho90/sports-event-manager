require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const config = require('./config/env');
const connectDB = require('./config/database');
const { notFoundHandler, errorHandler } = require('./middleware');
const {
    authRoutes,
    userRoutes,
    teamRoutes,
    tournamentRoutes,
    matchRoutes,
    exportRoutes
} = require('./routes');

// Initialiser Express
const app = express();

// Connexion à MongoDB
connectDB();

// ============ MIDDLEWARES GLOBAUX ============

// Sécurité
app.use(helmet());

// CORS - Autoriser toutes les origines en développement
const corsOptions = config.env === 'development'
    ? {
        origin: true, // Autorise toutes les origines en dev
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization']
    }
    : {
        origin: config.cors.allowedOrigins,
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization']
    };

app.use(cors(corsOptions));

// Parsing du body
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging
if (config.env === 'development') {
    app.use(morgan('dev'));
} else {
    app.use(morgan('combined'));
}

// Rate limiting
const limiter = rateLimit({
    windowMs: config.rateLimit.windowMs,
    max: config.rateLimit.maxRequests,
    message: {
        success: false,
        message: 'Trop de requêtes, veuillez réessayer plus tard.'
    },
    standardHeaders: true,
    legacyHeaders: false
});
app.use('/api', limiter);

// ============ ROUTES ============

// Route de santé
app.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'API Sports Event Manager',
        version: config.apiVersion,
        timestamp: new Date().toISOString()
    });
});

// API Routes
const apiPrefix = `/api/${config.apiVersion}`;

app.use(`${apiPrefix}/auth`, authRoutes);
app.use(`${apiPrefix}/users`, userRoutes);
app.use(`${apiPrefix}/teams`, teamRoutes);
app.use(`${apiPrefix}/tournaments`, tournamentRoutes);
app.use(`${apiPrefix}/matches`, matchRoutes);
app.use(`${apiPrefix}/export`, exportRoutes);
app.use(`${apiPrefix}/dashboard`, exportRoutes); // Dashboard routes sont dans exportRoutes

// Routes sans version pour compatibilité
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/tournaments', tournamentRoutes);
app.use('/api/matches', matchRoutes);
app.use('/api/export', exportRoutes);
app.use('/api/dashboard', exportRoutes);

// ============ GESTION DES ERREURS ============

// 404 Handler
app.use(notFoundHandler);

// Error Handler
app.use(errorHandler);

// ============ DÉMARRAGE DU SERVEUR ============

const PORT = config.port;

const server = app.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   🏆 Sports Event Manager API                             ║
║                                                           ║
║   Environment: ${config.env.padEnd(42)}║
║   Port: ${PORT.toString().padEnd(49)}║
║   API Version: ${config.apiVersion.padEnd(42)}║
║                                                           ║
║   Endpoints:                                              ║
║   - Health:      GET  /health                             ║
║   - Auth:        POST /api/auth/login                     ║
║   - Users:       GET  /api/users                          ║
║   - Teams:       GET  /api/teams                          ║
║   - Tournaments: GET  /api/tournaments                    ║
║   - Matches:     GET  /api/matches                        ║
║   - Export:      GET  /api/export/tournaments/:id/results ║
║   - Dashboard:   GET  /api/dashboard/stats                ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
  `);
});

// Gestion des erreurs non capturées
process.on('unhandledRejection', (err) => {
    console.error('Unhandled Rejection:', err);
    server.close(() => {
        process.exit(1);
    });
});

process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
    process.exit(1);
});

module.exports = app;
