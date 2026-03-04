const { Tournament, Match, Team } = require('../models');
const { ApiError } = require('../middleware');

class BracketService {
    /**
     * Génère le tableau du tournoi selon le format
     */
    async generate(tournamentId) {
        const tournament = await Tournament.findById(tournamentId)
            .populate('teams.teamId');

        if (!tournament) {
            throw ApiError.notFound('Tournoi non trouvé');
        }

        const approvedTeams = tournament.teams
            .filter(t => t.status === 'approved')
            .map(t => ({
                teamId: t.teamId._id,
                name: t.teamId.name,
                logo: t.teamId.logo,
                seedNumber: t.seedNumber
            }));

        if (approvedTeams.length < tournament.settings.minTeams) {
            throw ApiError.badRequest(
                `Minimum ${tournament.settings.minTeams} équipes requises. Actuellement: ${approvedTeams.length}`
            );
        }

        let bracket;

        switch (tournament.format.type) {
            case 'elimination':
                bracket = await this.generateSingleElimination(tournament, approvedTeams);
                break;
            case 'round_robin':
                bracket = await this.generateRoundRobin(tournament, approvedTeams);
                break;
            case 'groups_knockout':
                bracket = await this.generateGroupsKnockout(tournament, approvedTeams);
                break;
            case 'swiss':
                bracket = await this.generateSwiss(tournament, approvedTeams);
                break;
            default:
                throw ApiError.badRequest('Format de tournoi non supporté');
        }

        // Mettre à jour le statut du tournoi
        tournament.status = 'in_progress';
        await tournament.save();

        return bracket;
    }

    /**
     * Élimination directe
     */
    async generateSingleElimination(tournament, teams) {
        // Mélanger ou utiliser les seeds
        const sortedTeams = this.shuffleWithSeeds(teams);

        // Calculer le nombre de tours
        const totalRounds = Math.ceil(Math.log2(sortedTeams.length));
        const perfectBracketSize = Math.pow(2, totalRounds);

        // Ajouter des byes si nécessaire
        const teamsWithByes = [...sortedTeams];
        while (teamsWithByes.length < perfectBracketSize) {
            teamsWithByes.push(null); // Bye
        }

        const rounds = [];
        const allMatches = [];
        let matchNumber = 1;

        // Premier tour
        const firstRoundMatches = [];
        for (let i = 0; i < perfectBracketSize / 2; i++) {
            const homeTeam = teamsWithByes[i * 2];
            const awayTeam = teamsWithByes[i * 2 + 1];

            const match = new Match({
                tournamentId: tournament._id,
                matchNumber: matchNumber++,
                round: {
                    number: 1,
                    name: this.getRoundName(totalRounds, 1),
                    stage: 'knockout'
                },
                homeTeam: homeTeam ? {
                    teamId: homeTeam.teamId,
                    name: homeTeam.name,
                    logo: homeTeam.logo
                } : null,
                awayTeam: awayTeam ? {
                    teamId: awayTeam.teamId,
                    name: awayTeam.name,
                    logo: awayTeam.logo
                } : null,
                schedule: {
                    date: tournament.schedule.tournamentStart
                },
                status: (!homeTeam || !awayTeam) ? 'completed' : 'scheduled'
            });

            // Si bye, le gagnant est automatique
            if (!homeTeam && awayTeam) {
                match.winner = { teamId: awayTeam.teamId, byForfeit: true };
            } else if (homeTeam && !awayTeam) {
                match.winner = { teamId: homeTeam.teamId, byForfeit: true };
            }

            await match.save();
            firstRoundMatches.push(match._id);
            allMatches.push(match);
        }

        rounds.push({
            roundNumber: 1,
            roundName: this.getRoundName(totalRounds, 1),
            matches: firstRoundMatches
        });

        // Tours suivants
        for (let round = 2; round <= totalRounds; round++) {
            const matchesInRound = Math.pow(2, totalRounds - round);
            const roundMatches = [];

            for (let i = 0; i < matchesInRound; i++) {
                const match = new Match({
                    tournamentId: tournament._id,
                    matchNumber: matchNumber++,
                    round: {
                        number: round,
                        name: this.getRoundName(totalRounds, round),
                        stage: 'knockout'
                    },
                    homeTeam: null,
                    awayTeam: null,
                    schedule: {
                        date: new Date(tournament.schedule.tournamentStart.getTime() + (round - 1) * 24 * 60 * 60 * 1000)
                    },
                    status: 'scheduled'
                });

                await match.save();
                roundMatches.push(match._id);
                allMatches.push(match);
            }

            rounds.push({
                roundNumber: round,
                roundName: this.getRoundName(totalRounds, round),
                matches: roundMatches
            });
        }

        // Lier les matchs (next match references)
        await this.linkBracketMatches(allMatches, totalRounds);

        // Sauvegarder le bracket
        tournament.bracket = { rounds };
        await tournament.save();

        return {
            format: 'elimination',
            totalRounds,
            totalMatches: allMatches.length,
            rounds
        };
    }

    /**
     * Round Robin (tous contre tous)
     */
    async generateRoundRobin(tournament, teams) {
        const n = teams.length;
        const isOdd = n % 2 !== 0;

        // Ajouter une équipe fictive si impair
        const teamList = isOdd ? [...teams, null] : [...teams];
        const numTeams = teamList.length;
        const numRounds = numTeams - 1;
        const matchesPerRound = numTeams / 2;

        const rounds = [];
        const allMatches = [];
        let matchNumber = 1;

        // Algorithme de Berger
        for (let round = 0; round < numRounds; round++) {
            const roundMatches = [];

            for (let match = 0; match < matchesPerRound; match++) {
                let home = (round + match) % (numTeams - 1);
                let away = (numTeams - 1 - match + round) % (numTeams - 1);

                if (match === 0) {
                    away = numTeams - 1;
                }

                const homeTeam = teamList[home];
                const awayTeam = teamList[away];

                // Ignorer les matchs avec l'équipe fictive (bye)
                if (!homeTeam || !awayTeam) continue;

                const matchDoc = new Match({
                    tournamentId: tournament._id,
                    matchNumber: matchNumber++,
                    round: {
                        number: round + 1,
                        name: `Journée ${round + 1}`,
                        stage: 'group'
                    },
                    homeTeam: {
                        teamId: homeTeam.teamId,
                        name: homeTeam.name,
                        logo: homeTeam.logo
                    },
                    awayTeam: {
                        teamId: awayTeam.teamId,
                        name: awayTeam.name,
                        logo: awayTeam.logo
                    },
                    schedule: {
                        date: new Date(tournament.schedule.tournamentStart.getTime() + round * 24 * 60 * 60 * 1000)
                    },
                    status: 'scheduled'
                });

                await matchDoc.save();
                roundMatches.push(matchDoc._id);
                allMatches.push(matchDoc);
            }

            if (roundMatches.length > 0) {
                rounds.push({
                    roundNumber: round + 1,
                    roundName: `Journée ${round + 1}`,
                    matches: roundMatches
                });
            }
        }

        tournament.bracket = { rounds };
        await tournament.save();

        return {
            format: 'round_robin',
            totalRounds: numRounds,
            totalMatches: allMatches.length,
            rounds
        };
    }

    /**
     * Phase de groupes + élimination
     */
    async generateGroupsKnockout(tournament, teams) {
        const { groupCount, qualifyingTeamsPerGroup } = tournament.format;

        // Distribuer les équipes dans les groupes
        const groups = this.distributeIntoGroups(teams, groupCount);

        // Sauvegarder les groupes
        tournament.groups = groups.map((groupTeams, index) => ({
            name: String.fromCharCode(65 + index),
            teams: groupTeams.map(t => t.teamId)
        }));

        // Mettre à jour l'assignation des groupes
        groups.forEach((groupTeams, groupIndex) => {
            const groupName = String.fromCharCode(65 + groupIndex);
            groupTeams.forEach(team => {
                const teamEntry = tournament.teams.find(
                    t => t.teamId.toString() === team.teamId.toString()
                );
                if (teamEntry) {
                    teamEntry.groupAssignment = groupName;
                }
            });
        });

        const rounds = [];
        const allMatches = [];
        let matchNumber = 1;

        // Générer les matchs de phase de groupe (round-robin par groupe)
        for (let groupIndex = 0; groupIndex < groups.length; groupIndex++) {
            const groupTeams = groups[groupIndex];
            const groupName = String.fromCharCode(65 + groupIndex);
            const n = groupTeams.length;

            for (let round = 0; round < n - 1; round++) {
                for (let i = 0; i < n; i++) {
                    for (let j = i + 1; j < n; j++) {
                        if (round === 0 || (round > 0 && !this.hasMatchBetween(allMatches, groupTeams[i], groupTeams[j]))) {
                            const matchDoc = new Match({
                                tournamentId: tournament._id,
                                matchNumber: matchNumber++,
                                round: {
                                    number: round + 1,
                                    name: `Groupe ${groupName} - J${round + 1}`,
                                    stage: 'group'
                                },
                                group: groupName,
                                homeTeam: {
                                    teamId: groupTeams[i].teamId,
                                    name: groupTeams[i].name,
                                    logo: groupTeams[i].logo
                                },
                                awayTeam: {
                                    teamId: groupTeams[j].teamId,
                                    name: groupTeams[j].name,
                                    logo: groupTeams[j].logo
                                },
                                schedule: {
                                    date: new Date(tournament.schedule.tournamentStart.getTime() + round * 24 * 60 * 60 * 1000)
                                },
                                status: 'scheduled'
                            });

                            await matchDoc.save();
                            allMatches.push(matchDoc);
                        }
                    }
                }
            }
        }

        // Grouper les matchs par round
        const groupedMatches = {};
        allMatches.forEach(m => {
            const key = m.round.name;
            if (!groupedMatches[key]) {
                groupedMatches[key] = [];
            }
            groupedMatches[key].push(m._id);
        });

        Object.entries(groupedMatches).forEach(([name, matches], index) => {
            rounds.push({
                roundNumber: index + 1,
                roundName: name,
                matches
            });
        });

        // TODO: Ajouter les matchs de phase éliminatoire (à générer après la phase de groupes)

        tournament.bracket = { rounds };
        await tournament.save();

        return {
            format: 'groups_knockout',
            groups: groups.length,
            groupPhaseMatches: allMatches.length,
            rounds
        };
    }

    /**
     * Format Suisse
     */
    async generateSwiss(tournament, teams) {
        // Générer seulement le premier round
        // Les rounds suivants sont générés dynamiquement
        const shuffledTeams = this.shuffle(teams);
        const roundMatches = [];
        let matchNumber = 1;

        for (let i = 0; i < shuffledTeams.length; i += 2) {
            const homeTeam = shuffledTeams[i];
            const awayTeam = shuffledTeams[i + 1];

            if (!awayTeam) continue;

            const match = new Match({
                tournamentId: tournament._id,
                matchNumber: matchNumber++,
                round: {
                    number: 1,
                    name: 'Round 1',
                    stage: 'group'
                },
                homeTeam: {
                    teamId: homeTeam.teamId,
                    name: homeTeam.name,
                    logo: homeTeam.logo
                },
                awayTeam: {
                    teamId: awayTeam.teamId,
                    name: awayTeam.name,
                    logo: awayTeam.logo
                },
                schedule: {
                    date: tournament.schedule.tournamentStart
                },
                status: 'scheduled'
            });

            await match.save();
            roundMatches.push(match._id);
        }

        tournament.bracket = {
            rounds: [{
                roundNumber: 1,
                roundName: 'Round 1',
                matches: roundMatches
            }]
        };

        await tournament.save();

        return {
            format: 'swiss',
            totalRounds: Math.ceil(Math.log2(teams.length)),
            roundsGenerated: 1,
            rounds: tournament.bracket.rounds
        };
    }

    // ============ Helpers ============

    getRoundName(totalRounds, currentRound) {
        const remaining = totalRounds - currentRound + 1;
        switch (remaining) {
            case 1: return 'Finale';
            case 2: return 'Demi-finales';
            case 3: return 'Quarts de finale';
            case 4: return 'Huitièmes de finale';
            case 5: return 'Seizièmes de finale';
            default: return `Tour ${currentRound}`;
        }
    }

    shuffle(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    shuffleWithSeeds(teams) {
        // Trier par seed, les non-seedés sont mélangés à la fin
        const seeded = teams.filter(t => t.seedNumber).sort((a, b) => a.seedNumber - b.seedNumber);
        const unseeded = this.shuffle(teams.filter(t => !t.seedNumber));
        return [...seeded, ...unseeded];
    }

    distributeIntoGroups(teams, groupCount) {
        const groups = Array.from({ length: groupCount }, () => []);
        const shuffled = this.shuffle(teams);

        shuffled.forEach((team, index) => {
            groups[index % groupCount].push(team);
        });

        return groups;
    }

    hasMatchBetween(matches, team1, team2) {
        return matches.some(m =>
            (m.homeTeam.teamId.equals(team1.teamId) && m.awayTeam.teamId.equals(team2.teamId)) ||
            (m.homeTeam.teamId.equals(team2.teamId) && m.awayTeam.teamId.equals(team1.teamId))
        );
    }

    async linkBracketMatches(matches, totalRounds) {
        // Structure pour suivre les matchs par round
        const matchesByRound = {};
        matches.forEach(m => {
            if (!matchesByRound[m.round.number]) {
                matchesByRound[m.round.number] = [];
            }
            matchesByRound[m.round.number].push(m);
        });

        // Lier chaque match au match suivant
        for (let round = 1; round < totalRounds; round++) {
            const currentRoundMatches = matchesByRound[round] || [];
            const nextRoundMatches = matchesByRound[round + 1] || [];

            currentRoundMatches.forEach((match, index) => {
                const nextMatchIndex = Math.floor(index / 2);
                const nextMatch = nextRoundMatches[nextMatchIndex];

                if (nextMatch) {
                    match.nextMatch = {
                        matchId: nextMatch._id,
                        position: index % 2 === 0 ? 'home' : 'away'
                    };
                    match.save();
                }
            });
        }
    }
}

module.exports = new BracketService();
