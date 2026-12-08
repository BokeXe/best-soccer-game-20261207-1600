// Crowd energy, flags and goal confetti for the fjord stadium stands.
export function createCrowd() {
  const confetti = [];
  for (let i = 0; i < 220; i++) {
    confetti.push({
      x: Math.random() * 1280,
      y: -Math.random() * 520,
      vx: (Math.random() - 0.5) * 60,
      vy: 70 + Math.random() * 130,
      size: 4 + Math.random() * 7,
      angle: Math.random() * Math.PI,
      colour: ['#ff5a3c', '#00c2c8', '#ffd23f', '#7dffb2', '#ffffff'][i % 5],
    });
  }
  return { energy: 0.35, confetti, confettiOn: false };
}
export function exciteCrowd(crowd, amount) {
  crowd.energy = Math.min(1.4, crowd.energy + amount);
}
export function launchGoalConfetti(crowd) {
  crowd.confettiOn = true;
  crowd.energy = 1.4;
  for (const piece of crowd.confetti) {
    piece.y = -Math.random() * 420;
    piece.x = Math.random() * 1280;
  }
}
export function stepCrowd(crowd, dt, attackingThird) {
  crowd.energy += ((attackingThird ? 0.75 : 0.35) - crowd.energy) * dt * 0.7;
  if (!crowd.confettiOn) return;
  let alive = false;
  for (const piece of crowd.confetti) {
    piece.x += piece.vx * dt + Math.sin(piece.y * 0.05) * 24 * dt;
    piece.y += piece.vy * dt;
    piece.angle += dt * 5;
    if (piece.y < 730) alive = true;
  }
  if (!alive) crowd.confettiOn = false;
}
export function drawConfetti(ctx, crowd) {
  if (!crowd.confettiOn) return;
  for (const piece of crowd.confetti) {
    ctx.save();
    ctx.translate(piece.x, piece.y);
    ctx.rotate(piece.angle);
    ctx.fillStyle = piece.colour;
    ctx.fillRect(-piece.size / 2, -piece.size / 4, piece.size, piece.size / 2);
    ctx.restore();
  }
}
