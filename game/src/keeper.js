// Goalkeepers: angle positioning, reaction dives and shot stopping.
import { PITCH, TEAMS, clampValue } from './config.js';

export function keeperHomeSpot(teamIndex) {
  return { x: -TEAMS[teamIndex].attackDir * (PITCH.halfLength - 2.2), y: 0 };
}
export function updateKeeperPositioning(keeper, ball, dt, difficulty) {
  if (keeper.dive > 0) {
    keeper.dive = Math.max(0, keeper.dive - dt * 1.7);
    keeper.y += keeper.diveDir * 17 * dt * keeper.dive;
    keeper.y = clampValue(keeper.y, -PITCH.goalHalfWidth - 1.5, PITCH.goalHalfWidth + 1.5);
    return;
  }
  const home = keeperHomeSpot(keeper.team);
  const ballThreat = clampValue(1 - Math.abs(ball.x - home.x) / 55, 0, 1);
  const targetY = clampValue(ball.y * (0.35 + ballThreat * 0.55), -PITCH.goalHalfWidth, PITCH.goalHalfWidth);
  const advance = ballThreat * 3.4;
  const targetX = home.x + TEAMS[keeper.team].attackDir * advance;
  const speed = 11 * difficulty.keeperReach;
  keeper.x += clampValue(targetX - keeper.x, -speed * dt, speed * dt);
  keeper.y += clampValue(targetY - keeper.y, -speed * dt, speed * dt);
  keeper.faceX = TEAMS[keeper.team].attackDir;
  keeper.faceY = clampValue((ball.y - keeper.y) * 0.08, -0.6, 0.6);
}
export function keeperTrySave(keeper, ball, difficulty, rng) {
  const speed = Math.hypot(ball.vx, ball.vy);
  if (speed < 9 || ball.z > 3.4) return false;
  const towardGoal = Math.sign(ball.vx) === -TEAMS[keeper.team].attackDir;
  if (!towardGoal) return false;
  const dist = Math.hypot(ball.x - keeper.x, ball.y - keeper.y);
  const reach = (2.5 + keeper.dive * 1.6) * difficulty.keeperReach;
  if (dist > reach) {
    if (dist < reach + 4.5 && keeper.dive <= 0) {
      keeper.dive = 1;
      keeper.diveDir = Math.sign(ball.y - keeper.y) || 1;
    }
    return false;
  }
  const saveChance = clampValue(1.15 - speed / 55, 0.25, 0.92) * difficulty.keeperReach;
  if (rng() > saveChance) {
    keeper.dive = 1;
    keeper.diveDir = Math.sign(ball.y - keeper.y) || 1;
    return false;
  }
  keeper.dive = 1;
  keeper.diveDir = Math.sign(ball.y - keeper.y) || 1;
  return true;
}
export function keeperParryBall(keeper, ball) {
  const side = ball.y >= keeper.y ? 1 : -1;
  ball.vx = TEAMS[keeper.team].attackDir * (10 + Math.random() * 6);
  ball.vy = side * (7 + Math.random() * 7);
  ball.vz = 3.5;
  ball.curl = 0;
  ball.owner = null;
  ball.lastTouchTeam = keeper.team;
}
