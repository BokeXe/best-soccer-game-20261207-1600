// Squads: seven-a-side rosters, formation homes and kickoff placement.
import { TEAMS } from './config.js';

const ROSTER = [
  { role: 'GK', number: 1, name: 'Maren', homeX: -49, homeY: 0, skin: '#f2c49b', hair: '#3a2415' },
  { role: 'DF', number: 4, name: 'Siv', homeX: -34, homeY: -13, skin: '#8a5a3b', hair: '#120d0a' },
  { role: 'DF', number: 5, name: 'Tomas', homeX: -34, homeY: 13, skin: '#f7d7b5', hair: '#7a4a1f' },
  { role: 'MF', number: 8, name: 'Lio', homeX: -16, homeY: -16, skin: '#c68642', hair: '#1d130c' },
  { role: 'MF', number: 10, name: 'Asta', homeX: -13, homeY: 8, skin: '#f2c49b', hair: '#d9a441' },
  { role: 'FW', number: 9, name: 'Rune', homeX: -4, homeY: -7, skin: '#6b4423', hair: '#0d0d0d' },
  { role: 'FW', number: 11, name: 'Nila', homeX: -4, homeY: 12, skin: '#e8b08a', hair: '#4a2113' },
];
const RIVAL_NAMES = ['Vega', 'Oskar', 'Iris', 'Kian', 'Sanna', 'Elio', 'Mira'];

export function createSquads() {
  const players = [];
  TEAMS.forEach((team, teamIndex) => {
    ROSTER.forEach((slot, slotIndex) => {
      const mirror = team.attackDir;
      players.push({
        id: teamIndex * 7 + slotIndex,
        team: teamIndex,
        role: slot.role,
        number: slot.number,
        name: teamIndex === 0 ? slot.name : RIVAL_NAMES[slotIndex],
        homeX: slot.homeX * mirror,
        homeY: slot.homeY * (teamIndex === 0 ? 1 : -1),
        x: slot.homeX * mirror,
        y: slot.homeY,
        vx: 0, vy: 0,
        faceX: mirror, faceY: 0,
        stamina: 100,
        runPhase: slotIndex * 1.7,
        dive: 0,
        diveDir: 0,
        lunge: 0,
        skin: slot.skin,
        hair: slot.hair,
        targetX: slot.homeX * mirror,
        targetY: slot.homeY,
        decisionTimer: slotIndex * 0.13,
      });
    });
  });
  return players;
}

export function resetKickoffPositions(players, kickingTeam) {
  for (const p of players) {
    p.x = p.homeX;
    p.y = p.homeY;
    p.vx = 0; p.vy = 0; p.dive = 0; p.lunge = 0;
    p.faceX = TEAMS[p.team].attackDir;
    p.faceY = 0;
    p.targetX = p.x; p.targetY = p.y;
  }
  const taker = players[kickingTeam * 7 + 5];
  taker.x = -1.6 * TEAMS[kickingTeam].attackDir;
  taker.y = 0;
  return taker;
}

export function teamPlayers(players, teamIndex) {
  return players.filter((p) => p.team === teamIndex);
}
export function goalkeeperOf(players, teamIndex) {
  return players[teamIndex * 7];
}
export function nearestPlayer(players, point, filter) {
  let best = null;
  let bestDist = Infinity;
  for (const p of players) {
    if (filter && !filter(p)) continue;
    const d = Math.hypot(p.x - point.x, p.y - point.y);
    if (d < bestDist) { bestDist = d; best = p; }
  }
  return best;
}
