// Player sprites and ball: readable kits, running legs, numbers and rising-shot shadow.
import { TEAMS, worldToScreen } from './config.js';

export function drawBallTrail(ctx, ball) {
  ball.trail.forEach((point, i) => {
    const pos = worldToScreen(point.x, point.y);
    ctx.globalAlpha = (i / ball.trail.length) * 0.4;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(pos.x, pos.y - point.z * 9, 3 + i * 0.35, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}
export function drawBall(ctx, ball) {
  const pos = worldToScreen(ball.x, ball.y);
  const lift = ball.z * 10;
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath();
  ctx.ellipse(pos.x + lift * 0.35, pos.y + 5, 11 + ball.z * 2.2, 4.5 + ball.z, 0, 0, Math.PI * 2);
  ctx.fill();
  const r = 10 + ball.z * 0.8;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#17365d';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(pos.x, pos.y - lift, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#17365d';
  for (let i = 0; i < 5; i++) {
    const a = ball.spin + i * Math.PI * 2 / 5;
    ctx.beginPath();
    ctx.arc(pos.x + Math.cos(a) * r * 0.58, pos.y - lift + Math.sin(a) * r * 0.58, r * 0.24, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath(); ctx.arc(pos.x, pos.y - lift, r * 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath(); ctx.arc(pos.x - r * 0.35, pos.y - lift - r * 0.4, r * 0.22, 0, Math.PI * 2); ctx.fill();
}

export function drawPlayerSprite(ctx, player, options) {
  const team = TEAMS[player.team];
  const pos = worldToScreen(player.x, player.y);
  const speed = Math.hypot(player.vx, player.vy);
  const stride = Math.sin(player.runPhase) * Math.min(1, speed / 8);
  const bob = Math.abs(Math.sin(player.runPhase)) * Math.min(3, speed * 0.28);
  const diveLean = player.dive > 0 ? player.diveDir * player.dive * 0.9 : 0;
  const kit = player.role === 'GK' ? team.keeperKit : team.kit;
  const kitDark = player.role === 'GK' ? team.keeperTrim : team.kitDark;

  ctx.fillStyle = 'rgba(0,0,0,0.36)';
  ctx.beginPath(); ctx.ellipse(pos.x, pos.y + 4, 17, 6, 0, 0, Math.PI * 2); ctx.fill();
  if (options.controlled) {
    ctx.strokeStyle = '#ffe600';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(pos.x, pos.y + 4, 24, 9, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffe600';
    ctx.beginPath();
    ctx.moveTo(pos.x - 9, pos.y - 58); ctx.lineTo(pos.x + 9, pos.y - 58); ctx.lineTo(pos.x, pos.y - 46);
    ctx.closePath(); ctx.fill();
  }
  if (options.passTarget) {
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.ellipse(pos.x, pos.y + 4, 27, 11, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.save();
  ctx.translate(pos.x, pos.y - bob);
  ctx.rotate(diveLean * 0.55);
  const leanX = Math.max(-4, Math.min(4, player.faceX * 3));
  // Legs with socks and boots, swinging as the player runs.
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    const swing = stride * side * 8;
    ctx.strokeStyle = player.skin;
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(side * 5, -13); ctx.lineTo(side * 6 + swing, -1); ctx.stroke();
    ctx.strokeStyle = team.socks;
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(side * 6 + swing * 0.7, -7); ctx.lineTo(side * 6 + swing, -1); ctx.stroke();
    ctx.fillStyle = '#111827';
    ctx.fillRect(side * 6 + swing - 4, -3, 10, 4);
  }
  // Shorts and striped shirt.
  ctx.fillStyle = team.shorts;
  ctx.fillRect(-11, -24, 22, 13);
  ctx.fillStyle = kit;
  roundRect(ctx, -13 + leanX * 0.3, -43, 26, 22, 6); ctx.fill();
  ctx.fillStyle = kitDark;
  ctx.fillRect(-13 + leanX * 0.3, -36, 26, 5);
  ctx.fillRect(-4 + leanX * 0.3, -43, 8, 22);
  ctx.fillStyle = team.trim;
  ctx.font = '900 14px Arial';
  ctx.textAlign = 'center';
  ctx.fillText(String(player.number), leanX * 0.3, -27);
  // Arms pumping opposite the legs; keeper arms spread for a dive.
  ctx.strokeStyle = player.skin;
  ctx.lineWidth = 5.5;
  const armSwing = player.dive > 0 ? 18 : stride * 6;
  ctx.beginPath(); ctx.moveTo(-12, -39); ctx.lineTo(-19, -27 + armSwing * 0.6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, -39); ctx.lineTo(19, -27 - armSwing * 0.6); ctx.stroke();
  ctx.fillStyle = kit;
  ctx.beginPath(); ctx.arc(-13, -39, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(13, -39, 6, 0, Math.PI * 2); ctx.fill();
  if (player.role === 'GK') {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(-20, -26 + armSwing * 0.6, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(20, -26 - armSwing * 0.6, 5, 0, Math.PI * 2); ctx.fill();
  }
  // Head and hair.
  ctx.fillStyle = player.skin;
  ctx.beginPath(); ctx.arc(leanX, -50, 8.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = player.hair;
  ctx.beginPath(); ctx.arc(leanX, -53.5, 8.5, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(leanX - 8.5, -54, 17, 4);
  ctx.restore();

  if (options.label) {
    ctx.font = '900 17px Arial';
    ctx.textAlign = 'center';
    const w = ctx.measureText(options.label).width + 18;
    ctx.fillStyle = 'rgba(7,20,38,0.82)';
    roundRect(ctx, pos.x - w / 2, pos.y - 86, w, 24, 8); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillText(options.label, pos.x, pos.y - 68);
  }
}
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
