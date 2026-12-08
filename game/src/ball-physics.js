// Ball flight: ground friction, rising shots, curl, posts and goal detection.
import { PITCH, BALL_FRICTION, clampValue } from './config.js';

export function createBall() {
  return {
    x: 0, y: 0, z: 0,
    vx: 0, vy: 0, vz: 0,
    curl: 0,
    owner: null,
    lastTouchTeam: 0,
    trail: [],
    spin: 0,
  };
}

export function kickBall(ball, from, targetX, targetY, speed, rise, curl, teamIndex) {
  const dx = targetX - ball.x;
  const dy = targetY - ball.y;
  const len = Math.hypot(dx, dy) || 1;
  ball.vx = (dx / len) * speed;
  ball.vy = (dy / len) * speed;
  ball.vz = rise;
  ball.curl = curl;
  ball.owner = null;
  ball.lastTouchTeam = teamIndex;
  ball.trail.length = 0;
  if (from) { from.faceX = dx / len; from.faceY = dy / len; }
}

export function stepBallFlight(ball, dt) {
  if (ball.owner) {
    const o = ball.owner;
    ball.x = o.x + o.faceX * 1.35;
    ball.y = o.y + o.faceY * 1.35;
    ball.z = 0; ball.vx = 0; ball.vy = 0; ball.vz = 0;
    ball.trail.length = 0;
    return 'owned';
  }
  ball.trail.push({ x: ball.x, y: ball.y, z: ball.z });
  if (ball.trail.length > 16) ball.trail.shift();
  const speed = Math.hypot(ball.vx, ball.vy);
  if (speed > 0.01 && Math.abs(ball.curl) > 0.01) {
    const bend = ball.curl * dt;
    ball.vx += (-ball.vy / speed) * bend * speed * 0.14;
    ball.vy += (ball.vx / speed) * bend * speed * 0.14;
    ball.curl *= Math.pow(0.35, dt);
  }
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.z += ball.vz * dt;
  ball.vz -= 26 * dt;
  if (ball.z <= 0) {
    ball.z = 0;
    ball.vz = Math.abs(ball.vz) > 4 ? -ball.vz * 0.42 : 0;
  }
  const drag = ball.z > 0.4 ? 0.94 : BALL_FRICTION;
  const keep = Math.pow(drag, dt);
  ball.vx *= keep;
  ball.vy *= keep;
  ball.spin += speed * dt * 0.6;

  // Goalposts: a rising or low ball can clang back into play.
  for (const side of [-1, 1]) {
    for (const postY of [-PITCH.goalHalfWidth, PITCH.goalHalfWidth]) {
      const px = side * PITCH.halfLength;
      if (Math.hypot(ball.x - px, ball.y - postY) < 0.75 && ball.z < 3.4) {
        ball.vx = -ball.vx * 0.55;
        ball.vy += (ball.y > postY ? 3.2 : -3.2);
        ball.x += ball.vx * dt * 2;
        return 'post';
      }
    }
  }
  if (Math.abs(ball.x) > PITCH.halfLength) {
    if (Math.abs(ball.y) <= PITCH.goalHalfWidth && ball.z < 3.2) return 'goal';
    return 'out-end';
  }
  if (Math.abs(ball.y) > PITCH.halfWidth) return 'out-side';
  return 'play';
}

export function ballSpeed(ball) {
  return Math.hypot(ball.vx, ball.vy);
}
export function predictedBallPoint(ball, seconds) {
  return {
    x: clampValue(ball.x + ball.vx * seconds, -PITCH.halfLength, PITCH.halfLength),
    y: clampValue(ball.y + ball.vy * seconds, -PITCH.halfWidth, PITCH.halfWidth),
  };
}
