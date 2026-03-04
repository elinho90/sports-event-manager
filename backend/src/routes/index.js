const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');
const teamRoutes = require('./team.routes');
const tournamentRoutes = require('./tournament.routes');
const matchRoutes = require('./match.routes');
const exportRoutes = require('./export.routes');

module.exports = {
    authRoutes,
    userRoutes,
    teamRoutes,
    tournamentRoutes,
    matchRoutes,
    exportRoutes
};
