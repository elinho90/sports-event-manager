const authController = require('./auth.controller');
const userController = require('./user.controller');
const teamController = require('./team.controller');
const tournamentController = require('./tournament.controller');
const matchController = require('./match.controller');
const { exportController, dashboardController } = require('./export.controller');

module.exports = {
    authController,
    userController,
    teamController,
    tournamentController,
    matchController,
    exportController,
    dashboardController
};
