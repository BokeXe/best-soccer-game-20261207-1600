// Team AI: formation support, pressing triggers, marking and rival ball decisions.
import { PITCH, TEAMS, clampValue } from './config.js';
import { nearestPlayer, teamPlayers } from './players.js';

export function opennessScore(player, opponents) {
  let nearest = Infinity;
  for (const opp of opponents) {
    nearest = Math.min(nearest, Math.hypot(player.x - opp.x, player.y - opp.y));
  }
  return nearest;
}
export function bestPassTarget(passer, players, moveVector) {
  const mates = teamPlayers(players, passer.team).filter((p) => p !== passer && p.role !== 'GK');
  const opponents = players.filter((p) => p.team !== passer.team);
  let best = mates[0];
  let bestScore = -Infinity;
  for (const mate of mates) {
    const dx = mate.x - passer.x;
    const dy = mate.y - passer.y;
    const dist = Math.hypot(dx, dy) || 1;
    const facing = moveVector && (moveVector.x || moveVector.y)
      ? (dx / dist) * moveVector.x + (dy / dist) * moveVector.y
      : (dx / dist) * TEAMS[passer.team].attackDir;
    const forward = dx * TEAMS[passer.team].attackDir;
    const openness = Math.min(12, opennessScore(mate, opponents));
    const score = facing * 26 + forward * 0.55 + openness * 1.5 - dist * 0.22;
    if (score > bestScore) { bestScore = score; best = mate; }
  }
  return best;
}
export function throughBallSpace(passer, players) {
  const mates = teamPlayers(players, passer.team).filter((p) => p !== passer && (p.role === 'FW' || p.role === 'MF'));
  let best = mates[0];
  let bestScore = -Infinity;
  for (const mate of mates) {
    const score = mate.x * TEAMS[passer.team].attackDir - Math.abs(mate.y) * 0.3;
    if (score > bestScore) { bestScore = score; best = mate; }
  }
  const dir = TEAMS[passer.team].attackDir;
  return {
    runner: best,
    x: clampValue(best.x + dir * 13, -PITCH.halfLength + 3, PITCH.halfLength - 3),
    y: clampValue(best.y + (best.y > 0 ? -4 : 4), -PITCH.halfWidth + 4, PITCH.halfWidth - 4),
  };
}
export function assignAiTargets(state, difficulty) {
  const { players, ball } = state;
  const ownerTeam = ball.owner ? ball.owner.team : ball.lastTouchTeam;
  for (const teamIndex of [0, 1]) {
    const squad = teamPlayers(players, teamIndex).filter((p) => p.role !== 'GK');
    const dir = TEAMS[teamIndex].attackDir;
    const hasBall = ownerTeam === teamIndex;
    const shiftX = clampValue(ball.x * 0.34, -16, 16);
    const sortedByBall = [...squad].sort((a, b) =>
      Math.hypot(a.x - ball.x, a.y - ball.y) - Math.hypot(b.x - ball.x, b.y - ball.y));
    squad.forEach((p) => {
      if (ball.owner === p) return;
      let tx = p.homeX + shiftX + (hasBall ? dir * 7 : -dir * 4);
      let ty = p.homeY + clampValue(ball.y * 0.22, -7, 7);
      const pressRank = sortedByBall.indexOf(p);
      if (!hasBall && pressRank === 0) { tx = ball.x; ty = ball.y; }
      if (!hasBall && pressRank === 1 && difficulty.aiPress > 0.7) {
        tx = ball.x - dir * 5; ty = ball.y + (p.y > ball.y ? 5 : -5);
      }
      if (hasBall && (p.role === 'FW')) { tx += dir * 9; ty *= 0.82; }
      if (state.pressingTeam === teamIndex && pressRank < 2) { tx = ball.x; ty = ball.y; }
      if (state.passReceiver === p) { tx = state.passTargetX; ty = state.passTargetY; }
      p.targetX = clampValue(tx, -PITCH.halfLength + 1.5, PITCH.halfLength - 1.5);
      p.targetY = clampValue(ty, -PITCH.halfWidth + 1.5, PITCH.halfWidth - 1.5);
    });
  }
}
export function rivalDecision(state, difficulty, rng) {
  const owner = state.ball.owner;
  if (!owner || owner.team !== 1) return null;
  const dir = TEAMS[1].attackDir;
  const goalX = dir * PITCH.halfLength;
  const distToGoal = Math.abs(goalX - owner.x);
  const pressure = nearestPlayer(state.players, owner, (p) => p.team === 0 && p.role !== 'GK');
  const pressureDist = pressure ? Math.hypot(pressure.x - owner.x, pressure.y - owner.y) : 99;
  if (distToGoal < 30 && rng() < 0.75) return { action: 'shoot' };
  if (pressureDist < 7 && rng() < 0.82) return { action: rng() < 0.3 ? 'through' : 'pass' };
  if (rng() < 0.16) return { action: 'pass' };
  return { action: 'dribble', x: goalX, y: clampValue(owner.y * 0.55, -14, 14) };
}
